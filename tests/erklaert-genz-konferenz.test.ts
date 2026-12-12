/**
 * „Gen Z regelt: Bundesweite Konferenz in Frankfurt“ (FrankfurtErklaertGenZKonferenz, #26, Recherchestand 04.12.2026, 20:50 Uhr):
 * eine Datenquelle für Ton/Bild (Konferenz 05.12. laut Ankündigung, Programm ohne erfundene Inhalte, „Repression“ nur als Begriff der Initiative,
 * Rückblick 20.11. 4.000 erwartet · 30 · 1.000 nie addiert, Generation Aufbruch nur als Selbstauskunft, veröffentlichte Städtezahl 73 → 34 → 35 ohne
 * Absagebilanz, Frankfurt ohne Treffpunkt/Uhrzeit im Bild), keine Mobilisierung, keine Links, verlängerte Sonderausgabe (Information ≤ 70 s).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND, BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {LIST73} from '../src/videos/frankfurt-erklaert-34-statt-73/data/liste-73-2026-11-19.ts';
import {WEB30_CITIES} from '../src/videos/frankfurt-erklaert-34-statt-73/data/website-2026-11-30.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND} from '../src/videos/frankfurt-erklaert-genz-konferenz/content.ts';
import {KONFERENZ_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-konferenz/cover-layout.ts';
import {
	AUFBRUCH,
	BEKANNT,
	FRANKFURT_1212,
	HINZU_1204,
	KARTE,
	KATEGORIE_LABEL,
	KONFERENZ,
	N_JETZT,
	NOCH_OFFEN,
	ORGANISATION,
	ORTSGRUPPE,
	PROGRAMM,
	REPRESSION,
	RUECKBLICK,
	STAEDTE_LABEL,
	STAEDTE_VERLAUF,
	ZEITLEISTE,
} from '../src/videos/frankfurt-erklaert-genz-konferenz/data/fakten.ts';
import {WEB1204_CITIES} from '../src/videos/frankfurt-erklaert-genz-konferenz/data/website-2026-12-04.ts';
import {KONFERENZ_KEYWORDS, KONFERENZ_SCENES} from '../src/videos/frankfurt-erklaert-genz-konferenz/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-konferenz/';
const ref = '../references/frankfurt-erklaert-genz-konferenz/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Konferenz.tsx`) + read('../src/formats/frankfurt-erklaert/visuals/ConferenceRoom.tsx');
const contentSrc = read(`${dir}content.ts`);
const compSrc = read(`${dir}FrankfurtErklaertGenZKonferenz.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZKonferenz;
const flat = (t: string) => t.replace(/\s+/g, ' ');
/** Alles, was im Bild oder in der Caption sichtbar werden kann (Text, Szenen, Daten der Szenen). */
const visible = [all, caption, scenesSrc, contentSrc, JSON.stringify({COVER, OUTRO, FRANKFURT_1212, AUFBRUCH, ORTSGRUPPE, PROGRAMM, REPRESSION, RUECKBLICK, ORGANISATION, ZEITLEISTE, BEKANNT, NOCH_OFFEN, KONFERENZ: {...KONFERENZ, beginnLautAnkuendigung: '', beginnLautWebsite: ''}})].join(' ');

test('Dramaturgie: sechs Abschnitte (Konferenz · Programm · Rückblick · Aufbruch · Städte/Frankfurt · Offen), dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(KONFERENZ_SCENES.map((s) => s.id), ['einstieg', 'karte', 'konferenz', 'zeitleiste', 'vergleich', 'aufbruch', 'struktur', 'staedte', 'frankfurt', 'offen', 'outro']);
	assert.deepEqual(KONFERENZ_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of KONFERENZ_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const s of KONFERENZ_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		assert.ok(KONFERENZ_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
		for (const k of KONFERENZ_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.equal(script.segments.at(-1).text, 'Welche Fragen sind für euch vor dem {12. Dezember|zwölften Dezember} noch offen? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.deepEqual([...OUTRO.question], ['WELCHE FRAGEN SIND FÜR EUCH', 'VOR DEM 12. DEZEMBER NOCH OFFEN?']);
});

test('Konferenz nur als Ankündigung: 05.12., Frankfurt-Bockenheim, ganztägig – kein Veranstaltungsort, keine Uhrzeit, keine erfundenen Ergebnisse', () => {
	assert.equal(KONFERENZ.datum, '05.12.2026');
	assert.equal(KONFERENZ.ort, 'Frankfurt-Bockenheim');
	assert.equal(KONFERENZ.dauer, 'ganztägig');
	assert.match(seg('k1'), /kündigt für morgen eine bundesweite Konferenz in Frankfurt-Bockenheim an\.$/);
	assert.match(seg('p1'), /laut Ankündigung/);
	assert.match(seg('p3'), /^Ein genaues Programm ist noch nicht veröffentlicht\.$/);
	// abweichende Beginn-Angaben (9 Uhr ≠ 8 Uhr) bleiben nur im Beleg
	assert.notEqual(KONFERENZ.beginnLautAnkuendigung, KONFERENZ.beginnLautWebsite);
	assert.match(sources, /9 Uhr laut Ankündigung ≠ 8 Uhr laut Website/);
	assert.doesNotMatch(visible, /Exzess|Hinterhof|Leipziger Stra|\b6048\d\b|Instagram/i);
	assert.doesNotMatch(all + caption, /Ergebnis(se)? der Konferenz (ist|sind|war)|beschlossen|wurde entschieden/i);
	assert.ok(NOCH_OFFEN.includes('Ergebnisse der Konferenz'));
	assert.deepEqual(PROGRAMM.map((p) => p.title), ['WORKSHOPS', 'DISKUSSIONEN', 'BISHERIGE PROTESTE', 'DIE KOMMENDE ZEIT']);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
});

test('„Repression“ immer als Begriff der Initiative (Ton, Bild, Caption)', () => {
	const tonSaetze = all.split(/(?<=[.!?])\s+/).filter((t: string) => /Repression/.test(t));
	assert.deepEqual(tonSaetze, ['Thema sollen auch Erfahrungen sein, die die Initiative als Repression bezeichnet.']);
	assert.equal(REPRESSION.label, 'BEGRIFF DER INITIATIVE');
	assert.match(REPRESSION.title, /„REPRESSION“/);
	// im Bild steht das Label in derselben Karte wie der Begriff – ohne Einblende-Verzögerung (nie unzugeordnet sichtbar)
	assert.match(scenesSrc, /\{REPRESSION\.title\}<\/span>\s*<div[^>]*>\s*<KatChip kind="ankuendigung" text=\{REPRESSION\.label\}/);
	for (const t of caption.split(/(?<=[.!?])\s+/).filter((x) => /Repression/.test(x))) assert.match(t, /Initiative selbst als „Repression“ bezeichnet/);
});

test('Rückblick 20.11.: 4.000 (Erwartung) · 30 · 1.000 nie addiert, Zahlen im Ton = Daten, Urheber genannt', () => {
	assert.equal(RUECKBLICK.links.erwartet, 4000);
	assert.equal(RUECKBLICK.links.tatsaechlich, 30);
	assert.equal(RUECKBLICK.rechts.tatsaechlich, 1000);
	assert.match(seg('r2'), new RegExp(`laut Innenministerium etwa ${RUECKBLICK.links.tatsaechlich}, zum Demozug rund ${RUECKBLICK.rechts.tatsaechlich.toLocaleString('de-DE')} Menschen`));
	assert.match(seg('r1'), /planten die Frankfurter Ortsgruppe und die Bundesinitiative getrennt\.$/);
	const sums = [4030, 1030, 5000, 5030, 3970, 970, 3000];
	for (const n of sums) assert.doesNotMatch(visible, new RegExp(`\\b${n.toLocaleString('de-DE').replace('.', '\\.')}\\b|\\b${n}\\b`), `keine Summe/Differenz ${n}`);
	assert.match(scenesSrc, /Werte nicht addieren/);
	assert.match(scenesSrc, /PROGNOSE – KEINE ZÄHLUNG/);
	assert.doesNotMatch(all + caption, /Gewinner|Verlierer|gescheitert|Flop|blamiert/i);
	assert.match(sources, /Belegt ist nur „\*\*bis zu 4\.000 erwartet\*\*“/);
});

test('Generation Aufbruch: Selbstauskunft, keine Fusion/Spaltung, Ortsgruppe ≠ Generation Aufbruch, keine Sprechernamen', () => {
	assert.equal(AUFBRUCH.anschluss, '18.11.2026');
	assert.equal(AUFBRUCH.verbindung, 'ANGEKÜNDIGTE ZUSAMMENARBEIT');
	assert.match(seg('a1'), /Am 18\. November erklärte sie ihren Anschluss an die Bundesbewegung\.$/);
	assert.equal(seg('a2'), 'Eine Bestätigung der Bundesinitiative fanden wir auf deren Website nicht.');
	assert.equal(seg('a3'), 'Generation Aufbruch tritt weiter mit eigener Website auf.');
	assert.doesNotMatch(all + caption + JSON.stringify(AUFBRUCH), /Fusion|fusioniert|Zusammenschluss|Spaltung|gespalten|Zerwürfnis|Streit|Einheit statt/i);
	assert.match(scenesSrc, /ORTSGRUPPE ≠ GENERATION AUFBRUCH/);
	assert.equal(ORTSGRUPPE.verhaeltnis, 'Verhältnis öffentlich nicht geklärt');
	assert.match(scenesSrc, /SELBSTAUSKUNFT/);
	assert.match(read(`${ref}gen-aufbruch-2026-12-04-2049.txt`), /Namen hier nicht wiedergegeben/);
	assert.doesNotMatch(all + caption, /Sprecher(in)?\b/);
});

test('Städtezahl 73 → 34 → 35: aus den Listen abgeleitet, 35 = 34 + Würzburg (bereits unter den 73), keine Absagebilanz', () => {
	assert.deepEqual(STAEDTE_VERLAUF.map((s) => s.n), [73, 34, 35]);
	assert.equal(LIST73.length, 73);
	assert.equal(WEB30_CITIES.length, 34);
	assert.equal(WEB1204_CITIES.length, 35);
	assert.equal(N_JETZT, 35);
	assert.deepEqual(HINZU_1204, ['wuerzburg']);
	const ids73 = new Set(LIST73.map((c) => c.id));
	const ids1204 = new Set(WEB1204_CITIES.map((c) => c.id));
	for (const c of WEB1204_CITIES) assert.ok(ids73.has(c.id), `${c.id} war unter den 73`);
	for (const c of WEB30_CITIES) assert.ok(ids1204.has(c.id), `${c.id} (30.11.) auch am 04.12.`);
	assert.equal(KARTE.length, 73);
	assert.equal(KARTE.filter((c) => c.listed).length, 35);
	assert.ok(KARTE.find((c) => c.id === 'frankfurt')?.listed);
	// Zahl im Ton folgt aus den Daten
	assert.match(seg('z1'), new RegExp(`inzwischen ${STAEDTE_VERLAUF[2].n} Städte, zuvor waren es ${STAEDTE_VERLAUF[1].n}, davor ${STAEDTE_VERLAUF[0].n}\\.$`));
	assert.equal(STAEDTE_LABEL.hinweis, 'KEINE BESTÄTIGTE ABSAGEBILANZ');
	assert.equal(STAEDTE_LABEL.titel, 'VERÖFFENTLICHTE STÄDTEZAHL');
	assert.doesNotMatch(all + caption, /abgesagt|Absagen\b|abgesprungen|52 ?%|Prozent|Unterstützer verloren|weniger Unterstützer/i);
	assert.doesNotMatch(scenesSrc, /✕|×|line-through.*Stadt|abgesagt/);
});

test('Frankfurt am 12.12.: keine Treffpunkte, Uhrzeiten oder Routen im Bild; Veranstalter-„bestätigt“ ≠ Behörde', () => {
	assert.deepEqual(FRANKFURT_1212.genz.zeilen.map((z) => z.v), ['offen', 'offen']);
	assert.deepEqual(FRANKFURT_1212.aufbruch.zeilen.map((z) => z.v), ['angekündigt', 'genannt', 'genannt']);
	assert.equal(FRANKFURT_1212.fazit, 'GEMEINSAMER VERANSTALTUNGSABLAUF NOCH NICHT BESTÄTIGT');
	assert.doesNotMatch(visible, /Kaisertor|Kaiserstra|Hauptbahnhof|Gallusanlage|Opernplatz|Hauptwache|15:30|Route:/i);
	// Uhrzeiten nur als Abruf-/Recherchezeit (Quellenzeile, Caption-Kopf), nie als Termin
	const ohneStand = caption.replace(/Recherchestand 04\.12\.2026, 20:50 Uhr/g, '');
	for (const t of [all, ohneStand, scenesSrc, JSON.stringify({FRANKFURT_1212, COVER, OUTRO, ZEITLEISTE, BEKANNT, NOCH_OFFEN, PROGRAMM})]) assert.doesNotMatch(t, /\b\d{1,2}(:\d{2})? Uhr\b|\b\d{1,2}:\d{2}\b/);
	for (const s of SOURCE_LINE) for (const m of s.text.matchAll(/\d{1,2}:\d{2} Uhr/g)) assert.match(s.text.slice(0, m.index), /Abruf|Stand|stand|Websites/, `Uhrzeit nur als Abruf-/Stand-Zeit: ${s.text}`);
	assert.equal(seg('f2'), 'Dass die Initiative Frankfurt selbst organisiert, steht dort nicht mehr.');
	assert.equal(seg('o1'), 'Ob beide dieselbe Demo planen, ist offen. Eine öffentliche Bestätigung von Behörden fanden wir bisher nicht.');
	assert.match(sources, /„Bestätigt“ ist eine Angabe des Veranstalters, keine Behördenbestätigung/);
	// Behördenbestätigung wird nirgends als vorhanden gezeigt (keine Haken, keine Kategorie „behoerde“ in den Szenen)
	assert.doesNotMatch(scenesSrc, /kind="behoerde"|kind: 'behoerde'|name="check" size/);
	assert.equal(KATEGORIE_LABEL.behoerde, 'BEHÖRDENBESTÄTIGUNG');
	assert.ok(NOCH_OFFEN.includes('Behördenbestätigung'));
});

test('Keine Mobilisierung, keine Links/QR-Codes/Tickets/Spenden, keine Prognosen zu Ausschreitungen; Zeitleiste trennt Vergangenheit und Zukunft', () => {
	assert.doesNotMatch(visible, /https?:|www\.|\.de\b(?!r)|QR|Ticket|Spende|spenden|anmelden|registrier|beitreten|Mitglied werden|kommt (alle|vorbei|mit)|seid dabei|macht mit|mitmachen|Link in Bio|teilnehmen!/i);
	assert.doesNotMatch(all + caption, /Ausschreitung|Krawall|Randale|Eskalation|gewaltbereit|Chaos|Gefahr/i);
	assert.doesNotMatch(all + caption, /Halloween/);
	assert.deepEqual(ZEITLEISTE.map((z) => z.date), ['31.10.', '18.11.', '20.11.', '24.11.', '26.11.', '30.11.', '04.12.', '05.12.', '12.12.']);
	assert.deepEqual(ZEITLEISTE.filter((z) => z.future).map((z) => z.date), ['05.12.', '12.12.']);
	for (const z of ZEITLEISTE.filter((x) => x.future)) assert.equal(z.kind, 'ankuendigung');
	assert.match(scenesSrc, /HEUTE · 04\.12\./);
	// keine Sirenen/Explosions-/Bedrohungs-Effekte, kein eigenes Protest-Musikbett
	assert.doesNotMatch(scenesSrc, /name="(boom|riser|siren|explosion|blast|alarm)"/);
	assert.doesNotMatch(compSrc, /musicSrc/);
	assert.doesNotMatch(scenesSrc + visualsSrc, /Megafon-Chor|chant|Sprechchor|Polizeiwagen|PoliceVan|Blaulicht/i);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information ≤ 70 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.match(script.segments[0].text, /^Ewa, Frankfurt!$/);
	assert.match(JSON.stringify(script), /\{Gen Z regelt\|Dschen Zett regelt\}/);
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 1100 && chars <= 1320, `Informationsteil (${chars} gesprochene Zeichen)`);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(String(cfg.sonderausgabe).length > 20 && String(cfg.ausnahme).length > 20);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const mv = (manifest as unknown as {voice: {voiceId: string; modelId: string; voiceSettings: Record<string, unknown>}}).voice;
		assert.equal(mv.voiceId, 'pNInz6obpgDQGcFmaJgB');
		assert.equal(mv.modelId, 'eleven_multilingual_v2');
		assert.deepEqual(mv.voiceSettings, {...voice.elevenlabs.voiceSettings, speed: 1.2});
		const greetEnd = manifest.segments.find((s) => s.id === 'k1')!.startMs;
		const info = infoEnd - greetEnd;
		assert.ok(info >= 60000 && info <= 70000, `Information nach der Begrüßung ${info} ms (Auftrag: höchstens 70 s, 60–69 s zulässig)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	assert.match(compSrc, /edition: true/);
	const tl = erklaertTimelineFor(KONFERENZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
	assert.ok(tl.durationInFrames >= Math.ceil((manifest.durationMs / 1000) * 30) + 9, 'Nachlauf ≥ 0,3 s nach der Stimme');
});

test('FrankfurtRedNews, Logo, Prüfbögen, Szenenbilder, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.doesNotMatch(scenesSrc, /BrandAvatar/);
	assert.match(read(`${dir}FrankfurtErklaertGenZKonferenzCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#26'/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_BundesweiteKonferenz_GenerationAufbruch_04Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.szenenbilder.length, 9);
	const overlay = read(`${dir}FrankfurtErklaertGenZKonferenzOverlayCheck.tsx`);
	cfg.szenenbilder.forEach((n: string, i: number) => {
		assert.ok(overlay.includes(`name: '${n}'`), `Szenenbild ${n}`);
		assert.ok(overlay.indexOf(`name: '${n}'`) > (i ? overlay.indexOf(`name: '${cfg.szenenbilder[i - 1]}'`) : -1), 'Reihenfolge wie in config');
	});
	assert.match(read('../.github/workflows/video-produzieren.yml'), /- FrankfurtErklaertGenZKonferenz/);
	assert.match(read('../src/Root.tsx'), /id="FrankfurtErklaertGenZKonferenz-Szenenbilder"/);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(KONFERENZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.heroTop >= L.kickerBottom && L.cardsTop >= L.heroBottom && L.tagTop >= L.cardsBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	// gemessene Laufweite Montserrat 900 in Versalien ≈ 0,58 × Schriftgröße je Zeichen (Prüfbild) – mit Reserve 0,62
	const w = (t: string, size: number) => t.length * size * 0.62;
	for (const line of COVER.big) assert.ok(w(line, L.bigSize) <= L.heroMaxWidth, `Hauptzeile passt: ${line}`);
	assert.ok(540 + (w(COVER.tag, 30) + 100) / 2 <= COVER_ZONE.rightButtonsX, 'Plakette');
	assert.ok(540 + L.cardWidth + 24 + 60 <= COVER_ZONE.rightButtonsX, 'Kalenderkarten');
	assert.deepEqual([...COVER.big], ['GEN Z TRIFFT SICH', 'IN FRANKFURT!']);
	assert.equal(COVER.kicker, 'BUNDESWEITE KONFERENZ');
	assert.equal(STAND.date, '04.12.2026');
	assert.ok(sources.includes(`**Recherchestand:** ${STAND.date}, ${STAND.time} Uhr`));
	assert.equal((caption.match(/#\w+/g) ?? []).length, 5);
	assert.match(flat(caption), /Recherchestand 04\.12\.2026, 20:50 Uhr/);
	assert.doesNotMatch(caption, /https?:|www\./);
});

test('Fertige Folgen unverändert: neue Bausteine nur in #26 bzw. als neue Datei, ältere Folgen importieren sie nicht', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return; // ohne git (z. B. Archiv-Build) nicht prüfbar
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(genz-konferenz|eintracht-fanzine|mosyd-jugend|alkohol-klinikfaelle|abschiebung-zeil|genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur #26 bzw. die neuen Folgen #27–#29 geändert: ${f}`);
	assert.equal(videos.FrankfurtErklaertExplosionBerger.outputName, 'FrankfurtRedNews_Explosion_BergerStrasse_ViolenceAsAService_03Dez2026');
});
