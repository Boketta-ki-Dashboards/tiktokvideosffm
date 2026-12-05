/**
 * „Silvester – zwei Monate nach Halloween“ (FrankfurtErklaertSilvester, #23, Recherchestand 01.12.2026, 12:30 Uhr):
 * eine Datenquelle für Ton/Bild (Zeitleiste 29.09. → 31.12., Halloween 181 / 17 davon 5 / 99, Bilanz 2025/26 700+ / ≈ 700 / ≈ 200 / 73,
 * Zonen bisher/Erweiterung, 20 → 6 Uhr = 10 Stunden, F2), Zonen VOR Halloween festgelegt (nie als Reaktion), Karte schematisch mit Hinweis auf die
 * amtlichen Karten, keine Prognose/kein 2.900/kein Bußgeld, 60 s Information + Intro + Outro (Sonderausnahme ≤ 75 s), FrankfurtRedNews.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND, BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {COVER, EINSTIEG, OUTRO, RUECKBLICK, SOURCE_LINE, STAND, UHR, VERBOT} from '../src/videos/frankfurt-erklaert-silvester-2026/content.ts';
import {SILVESTER_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-silvester-2026/cover-layout.ts';
import {BILANZ, BRIDGES, GRUENDE, HALLOWEEN, LEGEND, MAP_CREDIT, MAP_NOTE, MASSNAHMEN, REGEL, SQUARES, STATUS, TIMELINE, ZONES} from '../src/videos/frankfurt-erklaert-silvester-2026/data/silvester.ts';
import {SILVESTER_KEYWORDS, SILVESTER_SCENES} from '../src/videos/frankfurt-erklaert-silvester-2026/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-silvester-2026/';
const ref = '../references/frankfurt-erklaert-silvester-2026/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const wortlaute = read(`${ref}wortlaute-2026-12-01.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Silvester.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertSilvester.tsx`);
const map = JSON.parse(read('../src/data/maps/frankfurt-silvester-innenstadt-main.json'));
const mapReadme = read('../src/data/maps/README.md');
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertSilvester;
const content = JSON.stringify({COVER, EINSTIEG, RUECKBLICK, VERBOT, UHR, OUTRO, SOURCE_LINE, BILANZ, GRUENDE, REGEL, MASSNAHMEN, STATUS, LEGEND, MAP_NOTE});
const flat = (t: string) => t.replace(/\s+/g, ' ');

test('Dramaturgie: sechs Abschnitte laut Auftrag in fester Reihenfolge, dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(SILVESTER_SCENES.map((s) => s.id), ['einstieg', 'rueckblick', 'bilanz', 'verbot', 'zonen', 'uhrzeit', 'massnahmen', 'ausblick', 'outro']);
	assert.deepEqual(SILVESTER_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of SILVESTER_SCENES) assert.ok(SILVESTER_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
	for (const s of SILVESTER_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	assert.equal(script.segments.at(-1).id, 'cta');
	if (isAdam) {
		const dur = (ids: string[]) => manifest.segments.filter((s) => ids.includes(s.id)).reduce((n, s) => n + s.endMs - s.startMs, 0);
		// Abschnitt „Feuerwerksverbot“ (v1–v5) ist der größte, alle anderen eigenständig
		const sections = {einstieg: ['e1'], rueckblick: ['h1', 'h2'], bilanz: ['b1', 'b2'], verbot: ['v1', 'v2', 'v3', 'v4', 'v5'], massnahmen: ['m1', 'm2'], ausblick: ['a1']};
		const d = Object.fromEntries(Object.entries(sections).map(([k, ids]) => [k, dur(ids)]));
		for (const [k, ms] of Object.entries(d)) assert.ok(ms >= 2500, `${k} eigenständig (${ms} ms)`);
		assert.equal(Object.entries(d).sort((a, b) => b[1] - a[1])[0][0], 'verbot');
	}
});

test('Chronologie: Zonen am 29.09. festgelegt – VOR Halloween, nie als Reaktion darauf', () => {
	assert.deepEqual(TIMELINE.map((t) => t.date), ['29.09.', '31.10.', '20.11.', '21.11.', '31.12.']);
	assert.deepEqual(TIMELINE.map((t) => t.id), ['beschluss', 'halloween', 'protest', 'ankuendigung', 'silvester']);
	assert.equal(seg('v1'), 'Die neuen Zonen stehen allerdings schon seit September fest – also vor Halloween.');
	assert.equal(VERBOT.before, 'VOR HALLOWEEN FESTGELEGT');
	assert.ok(wortlaute.includes('im Amtsblatt Nr. 40 der Stadt Frankfurt am Main vom 29. September 2026'));
	assert.doesNotMatch(all + content + caption, /als Reaktion|wegen Halloween|nach Halloween (beschlossen|eingeführt|ausgeweitet)|reagiert auf|Konsequenz aus/i);
	// „zwei Monate nach Halloween“ beschreibt nur den zeitlichen Abstand zu Silvester
	assert.match(seg('e1'), /^Silvester kommt genau zwei Monate nach den Halloween-Ausschreitungen/);
	assert.match(seg('v2'), /^Grund laut Stadt: große Menschenmengen und Angriffe mit Pyrotechnik auf Einsatzkräfte\.$/);
	assert.ok(wortlaute.includes('Hintergrund hierfür sind die großen Menschenansammlungen an diesen Orten'));
	assert.ok(wortlaute.includes('vermehrt zu gezielten Übergriffen mit Pyrotechnik auf Einsatzkräfte'));
});

test('Halloween-Rückblick: nur offizielle Zahlen mit Urheber, 5 sind Teil der 17, kein Gen-Z-Bezug', () => {
	assert.deepEqual([HALLOWEEN.injured, HALLOWEEN.shopsDamaged, HALLOWEEN.shopsLooted, HALLOWEEN.suspects], [181, 17, 5, 99]);
	assert.match(seg('h1'), /laut Innenminister 181 Polizisten verletzt, Geschäfte beschädigt, einige geplündert\./);
	assert.equal(seg('h2'), 'Die Polizei ermittelte fast hundert Tatverdächtige.');
	assert.ok(HALLOWEEN.suspects < 100, '„fast hundert“ stimmt');
	assert.equal(RUECKBLICK.shopsSub, 'davon 5 geplündert');
	assert.ok(wortlaute.includes('181 verletzte Polizisten') && wortlaute.includes('99 Tatverdächtige'));
	assert.match(RUECKBLICK.note, /Tatverdacht ≠ Schuld/);
	assert.doesNotMatch(JSON.stringify(script.segments) + content + caption, /Gen Z|GenZ|Dschen/i, 'keine Schuldzuweisung an „Gen Z“');
});

test('Polizeibilanz 2025/26: Werte wörtlich aus der vorläufigen Bilanz vom 01.01.2026, alle vier Kacheln', () => {
	assert.deepEqual(BILANZ.tiles.map((t) => [t.id, t.value, t.display]), [
		['kraefte', 700, '700+'],
		['kontrollen', 700, '≈ 700'],
		['platzverweise', 200, '≈ 200'],
		['festnahmen', 73, '73'],
	]);
	assert.equal(BILANZ.by, 'Polizeipräsidium Frankfurt · 01.01.2026');
	assert.match(BILANZ.title, /VORLÄUFIGE BILANZ/);
	for (const q of ['über 700 Polizeibeamtinnen und -beamte', 'ca. 700 Personen kontrolliert, ca. 200 Platzverweise erteilt und nach derzeitigem Stand 73 Personen festgenommen']) assert.ok(wortlaute.includes(q), q);
	assert.equal(seg('b1'), 'Schon letztes Silvester waren laut Polizei über 700 Kräfte im Einsatz.');
	assert.equal(seg('b2'), 'Vorläufige Bilanz: rund 700 Kontrollen, 200 Platzverweise, 73 Festnahmen.');
	assert.match(scenesSrc, /<StatTile key=\{i\} i=\{i\}/);
});

test('Zonen: bisher Zeil + Eiserner Steg, Erweiterung beide Ufer Holbeinsteg – Alte Brücke, schematisch, kein „außerhalb erlaubt“', () => {
	const ids = (k: string) => ZONES.filter((z) => z.kind === k).map((z) => z.id).sort();
	assert.deepEqual(ids('bisher'), ['eisernersteg', 'zeil']);
	assert.deepEqual(ids('neu'), ['altebruecke', 'holbeinsteg', 'nordufer', 'suedufer', 'untermainbruecke']);
	assert.deepEqual(SQUARES.map((s) => s.id), ['hauptwache', 'konstablerwache']);
	assert.equal(seg('v3'), 'Neu ist das Mainufer: beidseitig vom Holbeinsteg bis zur Alten Brücke, samt Eisernem Steg und Untermainbrücke.');
	assert.equal(seg('v4'), 'Dazu wie bisher Zeil, Hauptwache und Konstablerwache.');
	assert.ok(wortlaute.includes('auf beiden Mainuferseiten vom Holbeinsteg bis zur Alten Brücke'));
	assert.ok(wortlaute.includes('auch die Untermainbrücke und den Eisernen Steg'));
	assert.ok(wortlaute.includes('Auf der Zeil und dem Eisernen Steg ist das Abbrennen von Feuerwerk in der Silvesternacht verboten'), 'Vorjahr');
	// Ufer-Linien liegen zwischen Holbeinsteg (West) und Alter Brücke (Ost); keine Fläche westlich des Holbeinstegs
	const west = Math.min(...BRIDGES.holbeinsteg.pts.map((p) => p[1]));
	const east = Math.max(...BRIDGES.altebruecke.pts.map((p) => p[1]));
	for (const z of ZONES.filter((x) => x.id.endsWith('ufer'))) for (const [, lon] of z.pts) assert.ok(lon >= west - 0.0005 && lon <= east + 0.0005, `${z.id} ${lon}`);
	const b = map.meta.bbox;
	for (const z of ZONES) for (const [lat, lon] of z.pts) assert.ok(lat > b.minlat && lat < b.maxlat && lon > b.minlon && lon < b.maxlon, `${z.id} in der Karte`);
	assert.doesNotMatch(JSON.stringify(ZONES), /Friedensbr/i);
	assert.equal(MAP_NOTE, 'SCHEMATISCH nach Beschreibung der Stadt · maßgeblich sind die offiziellen Karten der Stadt');
	assert.equal(MAP_CREDIT, 'Karte: © OpenStreetMap-Mitwirkende');
	assert.deepEqual(LEGEND, {bisher: 'Bisheriger Verbotsbereich', neu: 'Erweiterung 2026/27'});
	assert.doesNotMatch(all + content + scenesSrc + caption, /außerhalb (ist |sind )?(alles )?erlaubt|erlaubte Zone|Freigabe|hier erlaubt/i);
	assert.ok(sources.includes('Friedensbrücke') && sources.includes('nicht auflösbar'));
	assert.ok(mapReadme.includes('frankfurt-silvester-innenstadt-main.json') && mapReadme.includes('ODbL'));
});

test('Uhrzeit und Verbot: 20 bis 6 Uhr = 10 Stunden, Kategorie F2, Verwenden + offenes Bereithalten', () => {
	const h = (t: string) => Number(t.slice(0, 2));
	assert.equal((24 - h(REGEL.from) + h(REGEL.to)) % 24, REGEL.hours);
	assert.equal(REGEL.hours, 10);
	assert.equal(UHR.hoursLabel, '10 STUNDEN');
	assert.equal(REGEL.category, 'F2');
	assert.deepEqual([...REGEL.banned], ['VERWENDEN', 'OFFEN BEREITHALTEN']);
	assert.deepEqual([...REGEL.examples], ['Raketen', 'Batterien', 'Fontänen', 'Knallkörper']);
	assert.equal(seg('v5'), 'Von 20 bis 6 Uhr ist dort Feuerwerk der Kategorie F2 verboten – auch offen bereithalten.');
	assert.ok(wortlaute.includes('vom 31. Dezember 2026, 20 Uhr, bis zum 1. Januar 2027, 6 Uhr'));
	assert.ok(wortlaute.includes('sowohl das Verwenden als auch das offene Bereithalten pyrotechnischer Gegenstände der Kategorie F2'));
	assert.equal(COVER.sign, '20–6 UHR');
});

test('Keine Prognosen, keine übertragenen Zahlen, kein Bußgeld-Automatismus, Maßnahmen nur allgemein', () => {
	assert.doesNotMatch(all + content + scenesSrc + caption, /2\.900|2900|zweitausendneunhundert/, '2.900 (20.11.) nicht auf Silvester übertragen');
	assert.doesNotMatch(all + content + caption, /Besucher|erwartet (werden )?\d|1\.000 Euro|tausend Euro|Bußgeld|automatisch/i);
	assert.doesNotMatch(all + content + caption, /wird (es )?(voll|ruhig|eskalier)|droht|Chaos/i);
	assert.equal(seg('a1'), 'Wie voll es wird und wie die Nacht verläuft, bleibt abzuwarten.');
	assert.deepEqual([...STATUS.offen], ['Zahl der Einsatzkräfte', 'Wie voll es wird', 'Wie die Nacht verläuft']);
	assert.equal(seg('m1'), 'Die Polizei will verstärkt kontrollieren, das Innenministerium kündigt erneut einen Großeinsatz an.');
	assert.ok(wortlaute.includes('Landes- und Stadtpolizei werden die Einhaltung der Regelungen verstärkt kontrollieren'));
	assert.ok(wortlaute.includes('an Silvester wieder einen Großeinsatz haben'));
	assert.equal(seg('m2'), 'Wegen Sperrungen am Main rät die Stadt zu Bus und Bahn.');
	assert.ok(wortlaute.includes('Verkehrssperrungen nördlich und südlich des Mains') && wortlaute.includes('öffentliche Verkehrsmittel zu nutzen'));
	assert.deepEqual(MASSNAHMEN.map((m) => m.kind), ['ANGEKÜNDIGT', 'ANGEKÜNDIGT', 'ANGEKÜNDIGT']);
	assert.doesNotMatch(content + scenesSrc, /Hundertschaft|Wasserwerfer|Absperrgitter|Einsatzabschnitt|Kontrollstelle/, 'keine Einsatztaktik');
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, ≈ 60 s Information', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 1050 && chars <= 1200, `Informationsteil ≈ 60 s (${chars} gesprochene Zeichen)`);
});

test('Länge: 60 s Information nach der Begrüßung (59–61,5 s), Sonderausnahme ≤ 69 s ab 0 / ≤ 75 s gesamt, Pausen ≤ 400 ms', () => {
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.ok(String(cfg.sonderausnahme).length > 20 && String(cfg.ausnahme).length > 20);
	assert.equal(cfg.sonderausgabe, undefined, 'keine verlängerte Sonderausgabe');
	assert.equal(cfg.maxPauseMs, 400);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const greetEnd = manifest.segments.find((s) => s.id === 'hook1')!.endMs;
		const info = infoEnd - greetEnd;
		assert.ok(info >= 59000 && info <= 61500, `Information nach der Begrüßung ${info} ms`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	const tl = erklaertTimelineFor(SILVESTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
});

test('FrankfurtRedNews: Kommentarfrage + Abo-Aufruf, Handle, Prüfbögen – Profilbild unverändert', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.equal(script.segments.at(-1).text, 'Findet ihr die erweiterten Verbotszonen sinnvoll? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.match(caption, /Findet ihr die erweiterten Feuerwerksverbotszonen in Frankfurt sinnvoll\?/);
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.match(read(`${dir}FrankfurtErklaertSilvesterCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.deepEqual(cfg.szenenbilder, ['Skyline_Zeitleiste', 'Rueckblick_Halloween', 'Bilanz_2025_26', 'Verbotszonen_Karte', 'Uhrzeit_F2', 'Status_Uebersicht']);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Silvester_Feuerwerksverbot_Halloween_01Dez2026');
});

test('Gestaltung: reguläres Seriendesign, Illustrationen gekennzeichnet, keine Fotos/Logos, keine Gewaltbilder', () => {
	assert.doesNotMatch(compSrc, /musicSrc/);
	assert.doesNotMatch(scenesSrc + visualsSrc, /<Img|<img|staticFile|\.jpg|\.png|\.webp/);
	assert.match(scenesSrc, /ILLUSTRATION/);
	assert.match(scenesSrc + visualsSrc, /OpenStreetMap|MAP_CREDIT/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#23'/);
	assert.doesNotMatch(scenesSrc + visualsSrc, /Flames|Explosion|blood|Blut|Molotow|brennend/i);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(SILVESTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.bigTop >= L.kickerBottom && L.signTop >= L.bigBottom && L.tagTop >= L.signBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.bigTop + L.bigSize * 1.02 * 2 + L.bigSmallSize * 1.02 <= L.bigBottom, 'drei Schlagzeilen-Zeilen passen');
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	// Elemente bleiben mittig und links der App-Knöpfe (x < 930); Breiten grob über Zeichenzahl
	const w = (t: string, size: number) => t.length * size * 0.68;
	assert.ok(w(COVER.big[2], L.bigSmallSize) <= L.bigMaxWidth, 'FEUERWERKSVERBOT! passt');
	assert.ok(w(COVER.big[1], L.bigSize) <= L.bigMaxWidth);
	assert.ok(540 + (w(COVER.tag, 29) + 100) / 2 <= COVER_ZONE.rightButtonsX, 'Plakette');
	assert.ok(540 + (L.signSize + 34 + w(COVER.sign, 104)) / 2 <= COVER_ZONE.rightButtonsX, 'Verbotsschild + Uhrzeit');
	assert.equal(STAND.date, '01.12.2026');
	assert.ok(sources.includes(`**Recherchestand: ${STAND.date}, ${STAND.time} Uhr**`));
	assert.equal((caption.match(/#\w+/g) ?? []).length, 5);
	assert.match(flat(caption), /Recherchestand 01\.12\.2026/);
	assert.doesNotMatch(caption, /https?:|www\./);
});
