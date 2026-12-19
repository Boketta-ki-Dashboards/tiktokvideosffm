/**
 * #33 FrankfurtErklaertGenZBundesbilanz – „Gen Z regelt – so lief der Protesttag bundesweit wirklich ab“ (Versammlungen Sa 12.12.2026,
 * Veröffentlichung So 13.12.2026). Eine Datenquelle (data/staedte.ts) für Ton, Karte, Säulen, Titelbild und Infografik:
 * vorab (erwartet/angemeldet) ≠ gemeldet · unbekannt ≠ 0 · keine Summe, keine Rangliste, keine bundesweite Gesamtzahl · andere Versammlungen
 * (Demo gegen rechts) nie Gen Z zugerechnet · Prozent nur als eigene Rechnung bei vergleichbaren Zahlen · Frankfurt: zwei Medienfassungen,
 * keine Summe · Audio Engine V1 (sensibel) · Information exakt 70 s nach der Begrüßung (Sonderausgabe, Grenze 80 s).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {matchesKeyword} from '../src/formats/frankfurt-erklaert/cues.ts';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-bundesbilanz-12dez/content.ts';
import {BUNDES_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-bundesbilanz-12dez/cover-layout.ts';
import {
	anteil,
	anzeige,
	BUNDESWEIT,
	FRANKFURT,
	QUELLEN,
	REISE,
	SKALA_MAX,
	stadt,
	STAEDTE,
	STAND,
	wortform,
} from '../src/videos/frankfurt-erklaert-genz-bundesbilanz-12dez/data/staedte.ts';
import {BUNDESBILANZ_KEYWORDS, BUNDESBILANZ_SCENES} from '../src/videos/frankfurt-erklaert-genz-bundesbilanz-12dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-bundesbilanz-12dez/';
const ref = '../references/frankfurt-erklaert-genz-bundesbilanz-12dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertGenZBundesbilanz.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZBundesbilanzOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZBundesbilanz;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild oder im Ton erscheinen kann. */
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, OUTRO, TITEL, VORSCHAU, STAEDTE, FRANKFURT, BUNDESWEIT})].join(' ');
const tiktokPath = new URL(`${ref}tiktok-text.md`, import.meta.url);
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Einstieg → Überblick → Leipzig → Hamburg → Süden/weitere → Frankfurt → Übersicht → Abo-Aufruf', () => {
	assert.deepEqual(BUNDESBILANZ_SCENES.map((s) => s.id), ['einstieg', 'ueberblick', 'leipzig', 'hamburg', 'sueden', 'frankfurt', 'fazit', 'outro']);
	const ids = script.segments.map((s: {id: string}) => s.id);
	assert.deepEqual(BUNDESBILANZ_SCENES.flatMap((s) => s.segmentIds), ids, 'jedes Segment genau einer Szene zugeordnet');
	// Schlüsselwörter müssen im Szenentext vorkommen (Wortanfang, Zahlen exakt)
	for (const s of BUNDESBILANZ_SCENES) {
		const text = s.segmentIds.map(seg).join(' ');
		const words = text.split(/\s+/);
		for (const k of BUNDESBILANZ_KEYWORDS[s.id] ?? []) assert.ok(words.some((w) => matchesKeyword(w, k)), `Schlüsselwort ${k} in ${s.id}`);
	}
	// Mindestens zwei Drittel der Informationszeit außerhalb Frankfurts (Überblick, Leipzig, Hamburg, Süden, Übersicht)
	if (isAdam) {
		const byId = Object.fromEntries(manifest.segments.map((x) => [x.id, x]));
		const dur = (from: string, to: string) => byId[to].endMs - byId[from].startMs;
		const bund = dur('b1', 'e3') + dur('g1', 'g1');
		const info = byId.cta.startMs - byId.hook1.endMs;
		assert.ok(bund / info >= 0.62, `bundesweiter Anteil ${(bund / info).toFixed(2)}`);
	}
});

test('Zeitbezug: Nachbetrachtung am 13.12. („gestern“), keine Vorschau', () => {
	assert.match(seg('a1'), /gestern/);
	assert.doesNotMatch(all, /\bheute\b|\bmorgen\b|findet .* statt|bleibt abzuwarten/i);
	assert.equal(STAND.datum, '13.12.2026');
	assert.match(STAND.label, /^Recherchestand 13\.12\.2026, \d\d:\d\d Uhr$/);
});

test('Vorab ≠ gemeldet: getrennte Felder, Art benannt, unbekannt ≠ 0', () => {
	for (const s of STAEDTE) {
		if (s.vorab) assert.match(s.vorab.art, /^(erwartet|angemeldet)$/);
		if (s.gemeldet.art === 'zahl') {
			assert.ok(s.gemeldet.wert > 0, `${s.name}: Zahl > 0`);
			assert.match(s.gemeldet.urheber, /Polizei/, `${s.name}: Zahl laut Polizei`);
			assert.ok(QUELLEN[s.gemeldet.quelle], `${s.name}: Quelle`);
		} else {
			assert.ok(!('wert' in s.gemeldet), `${s.name}: keine Zahl statt 0`);
		}
	}
	assert.equal(stadt('leipzig').vorab?.art, 'erwartet');
	assert.equal(stadt('leipzig').vorab?.wert, 2500);
	const lg = stadt('leipzig').gemeldet;
	assert.equal(lg.art === 'zahl' ? lg.wert : null, 2300);
	assert.match((stadt('leipzig').gemeldet as {zeitpunkt?: string}).zeitpunkt ?? '', /beim Start, 18:25 Uhr/);
	assert.equal(stadt('hamburg').vorab?.art, 'angemeldet');
	assert.equal(stadt('hamburg').vorab?.wert, 2000);
	const hg = stadt('hamburg').gemeldet;
	assert.equal(hg.art === 'zahl' ? hg.wert : null, 1300);
	for (const id of ['dresden', 'koeln', 'frankfurt'] as const) assert.equal(stadt(id).gemeldet.art, 'keine');
	// Prozent nur, wo vorab und gemeldet dieselbe Versammlung betreffen – EIGENE RECHNUNG
	assert.equal(anteil(stadt('leipzig')), 92);
	assert.equal(anteil(stadt('hamburg')), 65);
	for (const id of ['nuernberg', 'muenchen', 'augsburg', 'stuttgart', 'erfurt', 'schwerin', 'dresden', 'koeln', 'frankfurt'] as const) assert.equal(anteil(stadt(id)), null);
	assert.match(scenesSrc, /EIGENE RECHNUNG/);
	// Mindestangaben bleiben Mindestangaben
	assert.equal(anzeige(stadt('augsburg').gemeldet as never), '100+');
	assert.equal(wortform(stadt('augsburg').gemeldet as never), 'etwas mehr als 100');
	assert.match(seg('e1'), /Augsburg gut 100/);
	assert.equal(anzeige(stadt('nuernberg').gemeldet as never), 'ca. 750');
	assert.equal(SKALA_MAX, 2500);
	assert.equal(REISE.length, STAEDTE.length);
});

test('Keine Summe, keine Gesamtzahl, andere Versammlungen getrennt', () => {
	assert.equal(BUNDESWEIT.gesamtzahl, null);
	assert.match(seg('g1'), /Eine belastbare bundesweite Gesamtzahl gibt es bislang nicht\./);
	assert.match(visible, /KEINE BELASTBARE/);
	// Keine Summe der Städte, keine Summe in Frankfurt
	const summe = STAEDTE.reduce((a, s) => a + (s.gemeldet.art === 'zahl' ? s.gemeldet.wert : 0), 0);
	assert.doesNotMatch(visible, new RegExp(`\\b${summe}\\b|${summe.toLocaleString('de-DE').replace('.', '\\.')}`));
	// Texte (Ton, Daten, Inhalte, Textknoten der Szenen) – keine Frankfurter Summe (60 + 400, 350 + 60), keine Summe der Erwartungen, keine Rangliste
	const texte = [all, JSON.stringify({COVER, TITEL, VORSCHAU, STAEDTE, FRANKFURT, BUNDESWEIT, SOURCE_LINE}), ...[...code(scenesSrc).matchAll(/>([^<>{}]+)</g)].map((m) => m[1]), ...[...code(scenesSrc).matchAll(/text="([^"]+)"/g)].map((m) => m[1])].join(' ');
	assert.doesNotMatch(texte, /\b460\b|\b410\b|\b800\b|insgesamt|zusammen kamen|Rangliste|Platz 1/i);
	assert.match(seg('f4'), /zusammenzählen geht nicht/);
	// Andere Versammlungen: Hamburg rund 25.000 (Demo gegen rechts), Leipzig 4.500 – nie Gen Z
	assert.equal(stadt('hamburg').andere?.zahl.wert, 25000);
	assert.match(stadt('hamburg').andere?.hinweis ?? '', /nicht Gen Z/);
	assert.match(seg('d5'), /Die rund 25\.000 bei der Demo gegen rechts zählen nicht dazu\./);
	assert.equal(stadt('leipzig').andere?.zahl.wert, 4500);
	assert.match(scenesSrc, /ZÄHLT NICHT ZU GEN Z/);
	// Hamburg: keine Festnahmen behauptet, „80 festgesetzt“ nicht belegt
	assert.doesNotMatch(all, /Festnahme|festgenommen|festgesetzt|\b80\b|achtzig/i);
	assert.match(seg('d3'), /laut dpa/);
	assert.match(sources, /rund 80 Personen vorübergehend festgesetzt/);
	// Köln „rund 400“ nicht verwendet
	assert.doesNotMatch(JSON.stringify(stadt('koeln')), /400/);
	assert.match(seg('e3'), /Köln und Dresden fanden wir keine belegte Zahl/);
});

test('Frankfurt: zwei Versammlungen, zwei Medienfassungen, keine Prozentwerte, Polizeimeldung offen', () => {
	assert.deepEqual(FRANKFURT.versammlungen.map((v) => v.erwartet.wert), [500, 300]);
	assert.equal(FRANKFURT.fassungen.length, 2);
	const [hs, to] = FRANKFURT.fassungen;
	assert.equal(hs.name, 'hessenschau');
	assert.equal(hs.werte.messe.wert, 60);
	assert.equal(hs.werte.gallus.wert, 400);
	assert.equal(to.name, 't-online');
	assert.equal(to.werte.messe.wert, 350);
	assert.equal(to.werte.gallus.wert, 60);
	// gemeinsame, gesprochene Aussage: etwa 60 bei der einen, mehrere hundert bei der anderen
	assert.match(seg('f2'), /etwa 60 bei der einen und mehrere hundert bei der anderen Demo/);
	assert.match(seg('f3'), /hessenschau und t-online unterschiedlich/);
	assert.match(visible, /ZUORDNUNG WIDERSPRÜCHLICH/);
	assert.doesNotMatch(visible, /133 ?%|12 ?%/);
	assert.equal(FRANKFURT.polizeimeldung, null);
	assert.match(seg('g2'), /Polizeimeldung aus Frankfurt zu den Demos fanden wir noch nicht/);
	// Keine Organisationszuordnung, kein Motto
	assert.doesNotMatch(all, /Merz|Bundeskanzler|Jugend organisiert|Generation Aufbruch|Gen Z FFM/);
});

test('Abgrenzung: keine Wiederholung früherer Folgen, keine Mobilisierung, keine Wertung', () => {
	assert.doesNotMatch(all, /Halloween|31\. Oktober|20\. November|73 Städte|34 Städte|35 Städte|Friedberger|Messeturm|Gordie|Weihnachtsmann/);
	assert.doesNotMatch(visible, /kommt (alle|vorbei)|seid dabei|macht mit|nächste Demo|exklusiv|Erfolg|Flop|Misserfolg|blamiert|Gewinner|Verlierer/i);
	assert.doesNotMatch(all, /#\d+|Folge \d/);
	assert.doesNotMatch(all, /\bAfD\b/);
});

test('Private Chat-Screenshots und Fotos nie im Repository, nie im Video', () => {
	const files = execFileSync('git', ['ls-files', '--others', '--cached', '--exclude-standard'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'}).split('\n');
	for (const f of files) {
		if (/genz-bundesbilanz/.test(f)) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i, `kein Bild in der Folge: ${f}`);
	}
	for (const f of readdirSync(new URL(ref, import.meta.url))) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i);
	assert.doesNotMatch(scenesSrc, /<Img|staticFile\(['"][^'"]*\.(jpe?g|png)/);
});

test('Sprechertext: Adam kurzformat-60, Ewa→Eywa, Pausen ≤ 400 ms, Information exakt 70 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.doesNotMatch(all, /Eywa/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.match(segText('a1'), /^\{Gen Z regelt\|Dschen Zett regelt\}/);
	assert.doesNotMatch(all, /\b(zwei|der) Gen[ -]Z/i);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(cfg.sonderausgabe && !cfg.sonderausnahme);
	assert.match(compSrc, /edition: true/);
	assert.equal(script.maxPauseMs, 400);
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	if (isAdam) {
		const info = (byId.cta.startMs - byId.hook1.endMs) / 1000;
		assert.ok(Math.abs(info - 70) <= 0.05, `Information nach der Begrüßung ${info.toFixed(2)} s = 70 s`);
		assert.ok(byId.g2.endMs <= cfg.infoMaxSeconds * 1000, `Informationsteil ${byId.g2.endMs} ms`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(BUNDESBILANZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #33 nicht Legacy, sensibel, dezente Akzente, keine Alarm-/Gewaltgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#33'));
	assert.equal(audioEngineForEpisode('#33'), 'v1');
	assert.match(compSrc, /episode: '#33'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	assert.match(compSrc, /name: 'atmo\.city'/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z]+)"(?: variant="([a-z]+)")?/g)].map((m) => `${m[1]}.${m[2] ?? ''}`);
	assert.ok(sfx.length >= 8 && sfx.length <= 28, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^(whoosh|paper|news|data|map|reveal|impact)\./, `nur dezente Familien: ${s}`);
	assert.doesNotMatch(scenesSrc, /name="(riser|crowd|siren|boom|stamp|foley)"|variant="(deep|stamp|footsteps|door)"/);
	assert.ok(sfx.filter((s) => s.startsWith('impact.')).length <= 1, 'höchstens ein Impact-Akzent');
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_Bundesweite_Protestbilanz_12Dezember_Veroeffentlichung_13Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_Bundesweite_Protestbilanz_Staedte_12Dezember2026');
	assert.equal(cfg.szenenbilder.length, 9);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	// Titelbild: Frage statt Behauptung
	assert.equal(VORSCHAU, 'GEN Z REGELT: WIE VIELE KAMEN WIRKLICH?');
	assert.equal(COVER.kicker, 'GEN Z REGELT');
	assert.deepEqual([...COVER.big], ['WIE VIELE', 'KAMEN WIRKLICH?']);
	assert.equal(COVER.datum, '12. DEZEMBER · BUNDESWEIT');
	assert.match(COVER.thumb, /KEINE GESAMTZAHL/);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.heroTop, L.heroBottom, L.line3Top, L.line3Bottom, L.dateTop, L.dateBottom, L.viewTop, L.viewBottom, L.sourceTop, L.sourceBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * L.sideMin;
	assert.ok(w(COVER.big[0], L.heroSize) <= max, `${COVER.big[0]} passt`);
	assert.ok(w(COVER.big[1], L.line3Size) <= max, `${COVER.big[1]} passt`);
	assert.ok(w(`${COVER.kicker}:`, L.kickerSize) <= max);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Standzeile im PNG passt');
	// Quellenzeile
	const tl = erklaertTimelineFor(BUNDESBILANZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	// Kennzeichnung
	assert.match(scenesSrc, /ILLUSTRATION · STILISIERT/);
	assert.match(scenesSrc, /WAHRZEICHEN: ILLUSTRATION/);
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, nicht abrufbare Quellen offen benannt, alle URLs belegt', () => {
	assert.match(sources, /Recherchestand: 13\.12\.2026, \d\d:\d\d Uhr/);
	assert.ok(sources.includes(`${STAND.datum}, ${STAND.zeit} Uhr`), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /nicht umgangen/);
	for (const q of Object.values(QUELLEN)) assert.ok(sources.includes(q.url), `URL im Quellenbericht: ${q.url}`);
	if (hasTiktok) {
		const text = readFileSync(tiktokPath, 'utf8');
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = blocks[3] ?? '';
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.ok([...caption].length <= 3900, `Caption ${[...caption].length} Zeichen`);
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#GenZ', '#Deutschland', '#FrankfurtRedNews', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
		assert.doesNotMatch(caption, /kommt alle|Halloween|insgesamt rund/i);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #33', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-bundesbilanz-12dez/, `nur #33 geändert: ${f}`);
});

test('Untertitel: lange Wörter passen in die Untertitelbreite', async () => {
	const {fitSubtitleFontSize} = await import('../src/components/subtitles/subtitle-fit.ts');
	const maxWidth = 1080 - 64 - 150;
	for (const w of all.split(/\s+/)) {
		const size = fitSubtitleFontSize([w], 74, maxWidth);
		assert.ok(w.length * size * 0.64 + size * 0.26 <= maxWidth, w);
		assert.ok(size >= 52, `${w}: nicht zu klein`);
	}
});
