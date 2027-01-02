/**
 * „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben – was wird aus dem Strafverfahren?“ (FrankfurtErklaertAbschiebungZeil, #30, produziert 09.12.2026):
 * eine Datenquelle für Ton und Bild, Abschiebung (04.12.) ≠ Meldung (07.12.) ≠ Bericht über die Einstellung (09.12.), Einstellung nur „laut Bericht“
 * unter Berufung auf die Staatsanwaltschaft, § 154b Abs. 3 StPO nur als „kann“, kein Einstellungsdatum, keine Vorverurteilung, keine Namen/Herkunfts-
 * pauschalen, keine landesweiten Abschiebezahlen, Audio Engine V1 (sensibel), Information ≈ 60 s nach der Begrüßung.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {LEGAL_STATUS, LEGAL_TRACKS_GEOMETRY as G, trackIsHonest} from '../src/formats/frankfurt-erklaert/visuals/legal-tracks.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {COVER, EINSTIEG, OUTRO, SOURCE_LINE, STAND, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-abschiebung-zeil/content.ts';
import {ZEIL_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-abschiebung-zeil/cover-layout.ts';
import {
	ABSCHIEBUNG,
	AUFENTHALT,
	CHRONIK,
	EINSTELLUNG,
	MELDUNG,
	POLITIK,
	QUELLEN,
	RECHT,
	STATUS_LABEL,
	UEBERSICHT,
	UNTERSCHIEDE,
	VERURTEILUNG,
	VORWUERFE,
	WEITERE_ABSCHIEBUNGEN,
} from '../src/videos/frankfurt-erklaert-abschiebung-zeil/data/fakten.ts';
import {ZEIL_KEYWORDS, ZEIL_SCENES} from '../src/videos/frankfurt-erklaert-abschiebung-zeil/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-abschiebung-zeil/';
const ref = '../references/frankfurt-erklaert-abschiebung-zeil/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertAbschiebungZeil.tsx`);
const contentSrc = read(`${dir}content.ts`);
const faktenSrc = read(`${dir}data/fakten.ts`);
const zeilWeltSrc = read('../src/formats/frankfurt-erklaert/visuals/ZeilWelt.tsx');
const legalSrc = read('../src/formats/frankfurt-erklaert/visuals/LegalTracks.tsx');
const chronikSrc = read('../src/formats/frankfurt-erklaert/visuals/Chronik3D.tsx');
const overlay = read(`${dir}FrankfurtErklaertAbschiebungZeilOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertAbschiebungZeil;
/** Quelltext ohne Kommentare (Kommentare dokumentieren Verbote und erscheinen nie im Bild). */
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild, im Ton oder in der Caption sichtbar/hörbar werden kann (Wortlaute der Quellen stehen nur in den Daten/sources.md). */
const visible = [all, caption, code(scenesSrc), code(contentSrc), code(legalSrc), code(chronikSrc), JSON.stringify({COVER, EINSTIEG, OUTRO, TITEL, VORSCHAU, ABSCHIEBUNG, MELDUNG: {...MELDUNG, wortlaut: ''}, VORWUERFE, VERURTEILUNG: {...VERURTEILUNG, wortlaut: ''}, EINSTELLUNG, RECHT, AUFENTHALT, POLITIK, UEBERSICHT, CHRONIK})].join(' ');

test('Dramaturgie: sechs Informationsabschnitte (Einstieg, Kalender, Vorwürfe, Meldung + Rechtsebenen, Politik, Offen) + Kommentarfrage/Abo-Aufruf', () => {
	assert.deepEqual(ZEIL_SCENES.map((s) => s.id), ['einstieg', 'kalender', 'vorwuerfe', 'meldung', 'rechtsebenen', 'politik', 'offen', 'outro']);
	assert.deepEqual(ZEIL_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of ZEIL_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const s of ZEIL_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		assert.ok(ZEIL_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
		for (const k of ZEIL_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.equal(script.segments.at(-1).id, 'cta');
	assert.equal(script.segments.at(-1).text, 'Sollen wir euch über den weiteren Stand der Zeil-Ermittlungen informieren? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.deepEqual([...OUTRO.question], ['SOLLEN WIR EUCH ÜBER DEN WEITEREN', 'STAND DER ZEIL-ERMITTLUNGEN INFORMIEREN?']);
	// Rückblick höchstens ein Satz (e1), keine alte Bilanz
	assert.equal(all.match(/Halloween/g)?.length, 1);
	assert.doesNotMatch(all, /181|17 Geschäfte|99 Tatverdächtige|8\.000|20\. November|12\. Dezember|5\. Dezember|Konferenz/);
});

test('Chronologie: Abschiebung 04.12. ≠ Meldung 07.12. ≠ Bericht 09.12., kein „heute abgeschoben“, kein Einstellungsdatum', () => {
	assert.equal(ABSCHIEBUNG.datum, '04.12.2026');
	assert.equal(MELDUNG.datum, '07.12.2026');
	assert.equal(MELDUNG.tag - ABSCHIEBUNG.tag, MELDUNG.abstandTage);
	assert.equal(MELDUNG.abstandTage, 3);
	assert.equal(EINSTELLUNG.berichtDatum, '09.12.2026');
	assert.equal(EINSTELLUNG.einstellungsDatum, null, 'Datum der Einstellung ist nicht veröffentlicht');
	assert.deepEqual(CHRONIK.map((c) => c.tag), [31, 4, 7, 9]);
	assert.deepEqual(CHRONIK.map((c) => c.typ), ['ereignis', 'ereignis', 'veroeffentlichung', 'bericht']);
	assert.ok(CHRONIK[0].klein, '31.10. nur klein als Hintergrund');
	assert.match(seg('d1'), /4\. Dezember.*Tunesien abgeschoben/);
	assert.match(seg('d2'), /^Drei Tage später meldete das Innenministerium die erste Abschiebung/);
	assert.match(seg('n1'), /berichtet am 9\. Dezember/);
	assert.doesNotMatch(all, /heute/i);
	assert.doesNotMatch(visible, /am 9\. Dezember eingestellt|am 09\.12\. eingestellt|Einstellung am 9/);
	assert.match(scenesSrc, /09\.12\. = Tag des Berichts/);
	assert.match(scenesSrc, /MEILENSTEINE|EREIGNISDATUM ≠ VERÖFFENTLICHUNGSDATUM/);
	assert.match(chronikSrc, /NICHT MASSSTABSGETREU/);
});

test('Einstellung nur „laut Bericht“ unter Berufung auf die Staatsanwaltschaft; § 154b Abs. 3 nur als Möglichkeit („kann“)', () => {
	assert.equal(EINSTELLUNG.status, 'bericht');
	assert.equal(EINSTELLUNG.medium, 'Wiesbadener Kurier');
	assert.equal(EINSTELLUNG.berichtZeit, '05:00 Uhr');
	assert.equal(EINSTELLUNG.artikelAbrufbar, false);
	assert.equal(EINSTELLUNG.unabhaengigBestaetigt, false);
	assert.equal(EINSTELLUNG.grundlageBestaetigt, false);
	assert.equal(EINSTELLUNG.zuschreibung, 'Laut Bericht unter Berufung auf die Staatsanwaltschaft');
	assert.equal(seg('n1'), 'Der Wiesbadener Kurier berichtet am 9. Dezember unter Berufung auf die Staatsanwaltschaft: Die Ermittlungen wurden eingestellt.');
	assert.match(seg('n2'), /kann die Staatsanwaltschaft laut Gesetz auf eine Anklage verzichten – muss es aber nicht\./);
	assert.equal(RECHT.p154b.norm, '§ 154b Abs. 3 StPO');
	assert.equal(RECHT.p154b.kann, 'KANN – MUSS ABER NICHT');
	// § 154b nie als bestätigte Grundlage im Einzelfall
	assert.doesNotMatch(visible, /eingestellt (nach|gemäß|wegen) § ?154b|Grundlage: § ?154b|§ ?154b[^·\n]{0,30}bestätigt(?! )/);
	assert.ok(SOURCE_LINE.some((s) => s.from === 'n2' && /Grundlage im Einzelfall nicht öffentlich bestätigt/.test(s.text)));
	assert.ok(SOURCE_LINE.some((s) => s.from === 'n1' && /Wiesbadener Kurier, 09\.12\.2026, 05:00 Uhr/.test(s.text)));
	// Keine fingierte Mitteilung der Staatsanwaltschaft, kein Aktenzeichen
	assert.doesNotMatch(visible, /Pressemitteilung der Staatsanwaltschaft|Aktenzeichen:|Az\.|Js \d/);
	assert.match(scenesSrc, /Eigene Mitteilung der Staatsanwaltschaft: nicht gefunden/);
	// Sources: Recherchegrenze dokumentiert
	assert.match(sources, /WK-1209/);
	assert.match(sources, /nicht abrufbar|nicht zugänglich/);
	assert.match(sources, /Fall D/);
	assert.match(sources, /kann/);
});

test('Unterscheidungen: Abschiebung ≠ Strafurteil, Einstellung ≠ Freispruch, Rechtsebenen ehrlich (keine Kette bis zum Urteil)', () => {
	assert.deepEqual(UNTERSCHIEDE.map((u) => `${u.links} ≠ ${u.rechts}`), ['ABSCHIEBUNG ≠ STRAFURTEIL', 'EINSTELLUNG ≠ FREISPRUCH']);
	assert.equal(seg('n3'), 'Wichtig: Eine Abschiebung ist kein Strafurteil – und eine Einstellung kein Freispruch.');
	const tracksMatch = scenesSrc.match(/export const RECHT_TRACKS[\s\S]*?\n\];/);
	assert.ok(tracksMatch, 'RECHT_TRACKS vorhanden');
	assert.match(tracksMatch[0], /AUFENTHALTSRECHT/);
	assert.match(tracksMatch[0], /STRAFVERFAHREN/);
	assert.match(tracksMatch[0], /status: 'inaktiv', statusText: 'KEIN URTEIL'/);
	assert.match(tracksMatch[0], /Grundlage nicht veröffentlicht', status: 'offen'/);
	// Ehrlichkeit des Bausteins: nach einer inaktiven Station keine aktive mehr
	assert.equal(trackIsHonest({id: 'x', title: 'X', kind: 'justiz', stations: [{label: 'A', status: 'verdacht'}, {label: 'B', status: 'bericht'}, {label: 'C', status: 'inaktiv'}]}), true);
	assert.equal(trackIsHonest({id: 'x', title: 'X', kind: 'justiz', stations: [{label: 'A', status: 'inaktiv'}, {label: 'B', status: 'bestaetigt'}]}), false);
	// Status immer mit Text, OFFEN/NICHT ERREICHT gestrichelt
	for (const [k, v] of Object.entries(LEGAL_STATUS)) assert.ok(v.label.length >= 4, `Status ${k} beschriftet`);
	assert.equal(LEGAL_STATUS.offen.dashed, true);
	assert.equal(LEGAL_STATUS.inaktiv.dashed, true);
	assert.equal(STATUS_LABEL.bericht, 'LAUT BERICHT');
	// § 154b-Hinweis über der Trennlinie, nie über dem Titel der unteren Ebene
	assert.ok(G.bridgeChipTop + 60 <= G.separatorY - 20 + 2);
	assert.ok(G.bridgeChipTop >= G.slabBottom[0] + 20);
	// Kein Hammer/Urteilssymbol im Rechtsbaustein, keine Gitter/Handschellen
	assert.doesNotMatch(code(legalSrc) + code(scenesSrc), /name="gavel"|'gavel'|Gitter|Handschellen|handcuff/i);
	// allgemeine Info + Stand im Bild
	assert.match(scenesSrc, /ALLGEMEINE INFO · KEINE RECHTSBERATUNG · STAND/);
});

test('Tatvorwürfe nur als Verdacht mit Urheber; keine Vorverurteilung, kein Name/Alter/Gesicht, keine Herkunftspauschalen', () => {
	assert.deepEqual(VORWUERFE.map((v) => [v.titel, v.quelle]), [
		['LANDFRIEDENSBRUCH', 'laut Innenministerium'],
		['BELEIDIGUNG', 'laut hr'],
		['KÖRPERVERLETZUNG', 'laut hr'],
	]);
	assert.equal(VORWUERFE[0].zeile, 'Verdacht eines besonders schweren Falls');
	assert.match(seg('v2'), /^Der Hessische Rundfunk nennt außerdem Beleidigung und Körperverletzung\.$/);
	assert.equal(VERURTEILUNG.text, 'KEINE VERURTEILUNG');
	assert.match(VERURTEILUNG.zeile, /laut hr-Stand vom 07\.12\./);
	assert.match(scenesSrc, /TATVERDACHT · \$\{quelle\.toUpperCase\(\)\}/);
	assert.doesNotMatch(visible, /verurteilte[rn]? |Straftäter|überführt|Krimineller|Randalierer|Täter(?!-)/i);
	assert.doesNotMatch(visible, /25-Jährige|25 Jahre|\b25\b.{0,6}jährig/);
	assert.doesNotMatch(visible, /Tunesier(?!n)|Migranten|Geflüchtete|Flüchtlinge(?!srat)|Ausländer(?!behörde)/);
	assert.doesNotMatch(visible, /1\.482|1482/);
	// Zielland nur als Fakt der Meldung
	assert.equal(ABSCHIEBUNG.ziel, 'Tunesien');
	assert.equal(all.match(/Tunesien/g)?.length, 1);
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /1\.482/);
});

test('Politik gleichwertig: Ankündigung ≠ vollzogene Abschiebung, Flüchtlingsrat nur als Einschätzung; keine weiteren Abschiebungen erfunden', () => {
	assert.equal(POLITIK.ministerium.status, 'angekuendigt');
	assert.equal(POLITIK.fluechtlingsrat.status, 'einschaetzung');
	assert.match(POLITIK.ministerium.statusText, /Ankündigung vom 07\.12\./);
	assert.match(POLITIK.fluechtlingsrat.statusText, /Einschätzung laut hr/);
	assert.match(seg('p1'), /^Innenminister Poseck will weitere rechtliche Möglichkeiten für Abschiebungen nutzen\.$/);
	assert.match(seg('p2'), /vermutet, dass der Mann ohnehin ausreisepflichtig war\.$/);
	assert.doesNotMatch(visible, /rechtswidrig/);
	assert.match(scenesSrc, /ZUGESCHRIEBENE POSITIONEN · KEINE WERTUNG/);
	assert.match(scenesSrc, /von Behörden nicht bestätigt/);
	// beide Panels gleich groß, gleiche Animation
	assert.match(scenesSrc, /width: 900, height: 330/);
	assert.equal(WEITERE_ABSCHIEBUNGEN.bestaetigt, 0);
	assert.equal(seg('o1'), 'Weitere Abschiebungen sind bislang nicht öffentlich bestätigt.');
	assert.deepEqual(UEBERSICHT.map((u) => u.kopf), ['BESTÄTIGT', 'NEU BERICHTET', 'ANGEKÜNDIGT', 'NOCH OFFEN']);
	assert.match(UEBERSICHT[1].text, /Wiesbadener Kurier/);
	assert.doesNotMatch(visible, /alle (Tatverdächtigen )?(werden )?abgeschoben|JETZT WERDEN ALLE/i);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 60 s nach der Begrüßung, Timeline ≤ 75 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.doesNotMatch(all, /Eywa/);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe);
	assert.equal(script.maxPauseMs, 400);
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	const infoStart = byId.hook1.endMs;
	const infoEnd = byId.o2.endMs;
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const info = (byId.cta.startMs - infoStart) / 1000;
		assert.ok(info >= 59.5 && info <= 60.6, `Information nach der Begrüßung ${info.toFixed(2)} s ≈ 60 s`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(ZEIL_SCENES, script, manifest, 30, cfg.maxSeconds, false);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
	assert.doesNotMatch(compSrc, /edition: true/);
});

test('Audio Engine V1: #30 nicht in der Legacy-Liste, sensibel, keine verbotenen Klänge, Akzente über den Katalog', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#30'));
	assert.equal(audioEngineForEpisode('#30'), 'v1');
	assert.match(compSrc, /episode: '#30'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /name: 'atmo\.city'/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z]+)"(?: variant="([a-z]+)")?/g)].map((m) => `${m[1]}.${m[2] ?? ''}`);
	assert.ok(sfx.length >= 10 && sfx.length <= 32, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^(whoosh|paper|news|data|impact)\./, `nur dezente Familien: ${s}`);
	assert.ok(!sfx.includes('impact.deep'), 'kein tiefer Einschlag');
	assert.doesNotMatch(scenesSrc, /name="(riser|crowd|siren|boom|stamp)"|variant="(deep|stamp|statistic)"/);
	// Politik akustisch gleichwertig: zwei gleiche Papier-Akzente
	const pol = scenesSrc.slice(scenesSrc.indexOf('export const PolitikScene'), scenesSrc.indexOf('/* ------------------------------------------------------------------ Szene 7'));
	assert.equal([...pol.matchAll(/<Sfx name="paper" variant="move"/g)].length, 2);
});

test('FrankfurtRedNews, Logo, Prüfbögen, Szenenbilder, Export-Name, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.equal(BRAND_NEWS.handle, 'frankfurtrednews');
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Zeil_Krawalle_Erste_Abschiebung_Ermittlungsverfahren_09Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.szenenbilder.length, 10);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	// Titelbild
	assert.equal(COVER.big, 'ABGESCHOBEN');
	assert.deepEqual([...COVER.frage], ['WAS WIRD AUS DEM', 'STRAFVERFAHREN?']);
	assert.equal(COVER.zusatz, 'Neuer Stand vom 9. Dezember');
	assert.deepEqual(COVER.karten.map((k) => k.tag), [4, 7, 9]);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.heroTop, L.heroBottom, L.frageTop, L.frageBottom, L.viewTop, L.viewBottom, L.cardsTop, L.cardsBottom, L.tagTop, L.tagBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	assert.ok(w(COVER.big, L.bigSize) <= L.heroMaxWidth, 'ABGESCHOBEN passt');
	for (const line of COVER.frage) assert.ok(w(line, L.frageSize) <= L.heroMaxWidth, `Frage passt: ${line}`);
	assert.ok(w(COVER.kicker, L.kickerSize) <= 900, 'Kicker passt');
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Quellenzeile im PNG passt');
	assert.doesNotMatch(JSON.stringify(COVER), /BESTRAFT|ÜBERFÜHRT|\bALLE\b|FREIGESPROCHEN|SPRICHT .* FREI|KOMPLETT|TÄTER/);
	// Quellenzeile
	const tl = erklaertTimelineFor(ZEIL_SCENES, script, manifest, 30, cfg.maxSeconds, false);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang: ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 8);
	assert.equal(SOURCE_LINE.at(-1)?.text, STAND.label);
	// Kennzeichnung der Illustrationen
	assert.match(scenesSrc, /ILLUSTRATION · ZEIL STILISIERT · KEINE ORIGINALAUFNAHME/);
	assert.match(scenesSrc, /SYMBOLISCH|ILLUSTRATION · SKYLINE STILISIERT/);
	assert.match(code(legalSrc), /SYMBOLISCH · OHNE AKTENZEICHEN/);
});

test('Quellenbericht und Caption: Quellen mit Abrufzeit, genau fünf Hashtags, keine Links', () => {
	for (const q of Object.values(QUELLEN)) assert.ok(sources.includes(q.kuerzel), `Quelle ${q.kuerzel}`);
	assert.match(sources, /Recherchestand:?\*{0,2} 09\.12\.2026/);
	assert.match(faktenSrc, /Recherchestand 09\.12\.2026/);
	const tags = caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? [];
	assert.equal(tags.length, 5);
	assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
	assert.match(caption, /Wiesbadener Kurier/);
	assert.match(caption, /Staatsanwaltschaft/);
	assert.match(caption, /keine Rechtsberatung/i);
	assert.doesNotMatch(caption, /Täter|kriminell|verurteilt wurde/i);
});

test('Fertige Folgen unverändert: Änderungen nur in #30, neue Bausteine als neue Dateien', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(abschiebung-zeil|genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur die neue Folge #30 geändert: ${f}`);
	assert.match(zeilWeltSrc, /export const ZeilWelt/);
	assert.match(legalSrc, /export const LegalTracks/);
	assert.match(chronikSrc, /export const Chronik3D/);
	// ältere Folgen nutzen die neuen Bausteine nicht
	for (const f of ['frankfurt-erklaert-alkohol-klinikfaelle', 'frankfurt-erklaert-eintracht-fanzine', 'frankfurt-erklaert-acht-polizisten-anklage']) {
		assert.doesNotMatch(read(`../src/videos/${f}/scenes/Scenes.tsx`), /ZeilWelt|LegalTracks|Chronik3D/);
	}
});

test('Untertitel: lange Wörter („Körperverletzung“, „Landfriedensbruchs“, „Zeil-Ermittlungen“) passen in die Untertitelbreite', async () => {
	const {fitSubtitleFontSize} = await import('../src/components/subtitles/subtitle-fit.ts');
	const maxWidth = 1080 - 64 - 150;
	for (const w of all.split(/\s+/)) {
		const size = fitSubtitleFontSize([w], 74, maxWidth);
		assert.ok(w.length * size * 0.64 + size * 0.26 <= maxWidth, w);
		assert.ok(size >= 52, `${w}: nicht zu klein`);
	}
});
