/**
 * „Frankfurt hat mehr Weihnachtsmärkte, als du denkst!“ (FrankfurtErklaertWeihnachtsmaerkte, #21 Christmas Edition, Recherchestand 28.11.2026):
 * feste Reihenfolge, eine Datenquelle für Kartenmarker/Szenen/Übersicht, Termine laut Veranstaltern, Beleuchtung ohne Doppelzählung,
 * Prognose als Prognose, Öffnungszeiten nur Hauptmarkt, Highnachtsmarkt sachlich und nicht in der Familien-Übersicht, keine Essenspreise,
 * Informationsteil 65–70 s, eigenes Musikbett, FrankfurtRedNews-Outro mit Kommentarfrage.
 */
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT, LAYOUT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {SFX_LIBRARY} from '../src/lib/sfx.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND_NEWS} from '../src/theme/brand.ts';
import {COVER, HOURS, KIDS, LIGHTS, MAIN, SOURCE_LINE, STAND, TREE} from '../src/videos/frankfurt-erklaert-weihnachtsmaerkte/content.ts';
import {XMAS_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-weihnachtsmaerkte/cover-layout.ts';
import {AUCH_AM_WOCHENENDE, MAIN_AREAS, MARKETS, RECHERCHE, THEMA} from '../src/videos/frankfurt-erklaert-weihnachtsmaerkte/data/maerkte.ts';
import {XMAS_KEYWORDS, XMAS_SCENES} from '../src/videos/frankfurt-erklaert-weihnachtsmaerkte/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-weihnachtsmaerkte/';
const ref = '../references/frankfurt-erklaert-weihnachtsmaerkte/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const cfg = videos.FrankfurtErklaertWeihnachtsmaerkte;
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visuals = ['visuals/Xmas.tsx', 'visuals/Places.tsx', 'visuals/Places2.tsx', 'visuals/XmasMap.tsx'].map((f) => read(`${dir}${f}`)).join('\n');
const spoken = (t: string) => t.replace(/\{([^|}]*)\|([^}]*)\}/g, '$2');
const shown = (t: string) => t.replace(/\{([^|}]*)\|([^}]*)\}/g, '$1');
const seg = (id: string) => script.segments.find((s: {id: string}) => s.id === id);
const allText = script.segments.map((s: {text: string}) => shown(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');

test('Reihenfolge: Beleuchtung → Hauptmarkt → Familien → Höchst → Goetheturm → CityAlm → main Weihnachtszauber → Klassikstadt → Highnachtsmarkt → Öffnungszeiten → Outro', () => {
	assert.deepEqual(XMAS_SCENES.map((s) => s.id), ['licht', 'markt', 'familie', 'hoechst', 'goethe', 'cityalm', 'steg', 'klassik', 'thema', 'uebersicht', 'outro']);
	assert.deepEqual(XMAS_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of XMAS_SCENES) assert.ok(XMAS_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
	// jeder der sieben Märkte/Themenmärkte im Ton
	for (const w of ['Weihnachtsmarkt', 'Kinder-Weihnachtsmarkt', 'Höchst', 'Goetheturm', 'CityAlm', 'Weihnachtszauber', 'Klassikstadt', 'Highnachtsmarkt']) assert.ok(allText.includes(w), w);
});

test('Eine Datenquelle: sechs Märkte mit Koordinaten in Frankfurt, Termine wie in den Quellen, Szenen lesen nur maerkte.ts', () => {
	assert.deepEqual(MARKETS.map((m) => m.id), ['hauptmarkt', 'hoechst', 'goetheturm', 'cityalm', 'mainzauber', 'klassikstadt']);
	const exp: Record<string, [string, string]> = {
		hauptmarkt: ['2026-11-23', '2026-12-22'],
		hoechst: ['2026-11-28', '2026-11-29'],
		goetheturm: ['2026-11-16', '2026-12-20'],
		cityalm: ['2026-11-05', '2026-12-23'],
		mainzauber: ['2026-11-01', '2027-01-06'],
		klassikstadt: ['2026-11-28', '2026-11-29'],
	};
	for (const m of MARKETS) {
		assert.deepEqual([m.start, m.end], exp[m.id], m.id);
		assert.ok(m.lat > 50.08 && m.lat < 50.14 && m.lon > 8.53 && m.lon < 8.77, `${m.id} in Frankfurt`);
		assert.ok(m.sources.length >= 1 && m.sources.every((k) => sources.includes(`| ${k} |`) || sources.includes(`${k} /`) || sources.includes(`/ ${k}`)), `${m.id}: Quellenkürzel in sources.md`);
	}
	const by = Object.fromEntries(MARKETS.map((m) => [m.id, m]));
	// Geografie: Höchst im Westen, Klassikstadt im Osten, Goetheturm südlich des Mains, CityAlm nördlich (Innenstadt), main Weihnachtszauber am Südufer
	assert.ok(by.hoechst.lon < 8.56 && by.klassikstadt.lon > 8.74);
	assert.ok(by.goetheturm.lat < 50.095 && by.cityalm.lat > 50.112 && by.mainzauber.lat < 50.108 && by.hauptmarkt.lat > 50.109);
	// Wochenendmärkte klar gekennzeichnet, Jahreswechsel nur main Weihnachtszauber
	assert.deepEqual(MARKETS.filter((m) => m.run === 'wochenende').map((m) => m.id), ['hoechst', 'klassikstadt']);
	assert.deepEqual(MARKETS.filter((m) => m.run === 'jahreswechsel').map((m) => m.id), ['mainzauber']);
	// Szenen und Übersicht lesen die Termine aus den Daten (keine hart codierten Datumszeilen)
	for (const m of MARKETS) assert.ok(!scenesSrc.includes(`'${m.dates}'`) && !scenesSrc.includes(`"${m.dates}"`), `${m.id}: Datum nicht hart codiert`);
	assert.match(scenesSrc, /marketById\('hauptmarkt'\)/);
	assert.match(scenesSrc, /MARKETS\.forEach/);
	assert.equal(MAIN_AREAS.length, 7);
	assert.deepEqual(MAIN_AREAS.map((a) => a.name), ['Roßmarkt', 'Hauptwache', 'Friedrich-Stoltze-Platz', 'Liebfrauenberg', 'Paulsplatz', 'Römerberg', 'Mainkai']);
	assert.equal(RECHERCHE.date, '28.11.2026');
});

test('Beleuchtung: über 1.300 gesamt, über 1.200 Innenstadt, 86 an drei Brücken – nicht addiert; Altstadt erst ab 1.12.', () => {
	assert.equal(LIGHTS.total, 1300);
	assert.equal(LIGHTS.bridges, 86);
	assert.match(spoken(seg('l1').text), /über dreizehnhundert Weihnachtssterne, sechsundachtzig davon an drei Mainbrücken/);
	assert.match(shown(seg('l2').text), /Zeil und Freßgass leuchten schon, die Neue Altstadt ab dem 1\. Dezember/);
	for (const wrong of ['1.386', '1.286', '1386', '1286']) assert.ok(!allText.includes(wrong) && !scenesSrc.includes(wrong), `keine errechnete Summe ${wrong}`);
	assert.match(sources, /86 Sterne an den drei großen Mainbrücken, insgesamt sind es demnach mehr als 1300/);
	assert.match(sources, /ab dem 01\. Dezember 2026 in der Frankfurter Neuen Altstadt/);
	assert.match(LIGHTS.until, /6\. JANUAR 2027/);
	// Brücken im Bild nicht benannt (Namen nicht belegt)
	assert.ok(!/Untermainbrücke|Alte Brücke|Friedensbrücke|Ignatz-Bubis/.test(scenesSrc));
});

test('Hauptmarkt und Baum: 250 Stände, 23.11.–22.12., Prognose als Prognose, Nikolaus 27 m aus Österreich', () => {
	assert.equal(MAIN.stalls, 250);
	assert.match(MAIN.forecast, /ERWARTET/);
	assert.match(MAIN.forecastNote, /PROGNOSE/);
	assert.ok(!/2,5 Mio\. Besucher(?! erwartet)/i.test(allText), 'keine tatsächliche Besucherzahl');
	assert.match(spoken(seg('m2').text), /Nikolaus: eine siebenundzwanzig Meter hohe Fichte aus Österreich/);
	assert.deepEqual([TREE.height, TREE.weight, TREE.age], [27, '6,7 Tonnen', 'ca. 50 Jahre alt']);
	assert.match(sources, /Ca\. 50 Jahre alte Fichte, 27 Meter hoch, Gewicht: 6,7 t/);
	assert.deepEqual(HOURS.lines, ['Mo–Sa: 10–21 Uhr', 'So: 11–21 Uhr', 'bis 22.12.2026']);
	assert.match(HOURS.sub, /NUR HAUPTMARKT/);
	assert.match(spoken(seg('o1').text), /^Der große Markt öffnet montags bis samstags um zehn, sonntags um elf/);
});

test('Familien: erweiterter Kinder-Weihnachtsmarkt, 100 Kinder-Bäume, Adventskalender ab 1.12., Gutscheine nur mit Frankfurt-Pass', () => {
	assert.match(spoken(seg('k1').text), /Riesenrad, Weihnachtsschiff und hundert von Kindern gestalteten Bäumchen/);
	assert.match(spoken(seg('k2').text), /^Ab dem ersten Dezember öffnet am Historischen Museum täglich/);
	assert.match(KIDS.advent.door, /AB 1\. DEZEMBER/);
	assert.match(sources, /Von Dienstag, 1\., bis Donnerstag, 24\. Dezember, öffnet sich stündlich/);
	assert.equal(KIDS.voucher.count, 13500);
	assert.match(KIDS.voucher.line, /Frankfurt-Pass/);
	assert.match(KIDS.voucher.note, /nicht automatisch für alle Kinder/);
	// Weihnachtsschiff liegt am Anleger (keine Fahrt)
	assert.match(visuals, /am Anleger liegend, keine Fahrt/);
});

test('Highnachtsmarkt: knapp, neutral, ohne Adresse/Produkte, nicht in der Familien-Übersicht', () => {
	assert.equal(THEMA.inOverview, false);
	assert.ok(!MARKETS.some((m) => /high/i.test(m.name)));
	assert.match(spoken(seg('t1').text), /sogenannter Hai-Nachtsmarkt rund um Cannabis angekündigt/);
	assert.ok(spoken(seg('t1').text).length < 120);
	assert.ok(!/Hanauer Landstraße/.test(scenesSrc + read(`${dir}content.ts`) + read(`${dir}data/maerkte.ts`).replace(/\/\*\*[\s\S]*?\*\//g, '')));
	assert.ok(!/Blatt|leaf|Joint|rauch/i.test(scenesSrc.slice(scenesSrc.indexOf('ThemaScene'), scenesSrc.indexOf('Gesamtübersicht'))));
	assert.match(sources, /Altersgrenze ist nicht veröffentlicht/);
});

test('Keine Preise für Essen/Getränke, keine Kriminalität, keine Politik, keine Gen-Z-Themen', () => {
	const all = allText + tiktok + scenesSrc + read(`${dir}content.ts`);
	assert.ok(!/Glühwein\D{0,20}\d+[,.]\d{2}|Bratwurst\D{0,20}\d|\d+[,.]\d{2}\s*(€|Euro)/.test(all), 'keine Preise');
	assert.ok(!/Gen Z|Gen-Z|Polizei|Festnahme|Taschendieb|Kriminal/i.test(allText + tiktok.split('Quellen:')[0]));
	// Gutscheinwert ist kein Essenspreis
	assert.match(KIDS.voucher.detail, /bis zu 20 €/);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Ortsnamen korrekt geschrieben (Lautschrift nur gesprochen)', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	for (const w of ['Freßgass', 'Roßmarkt', 'Römerberg', 'Goetheturm', 'Konstablerwache', 'CityAlm', 'main Weihnachtszauber', 'Klassikstadt', 'Fechenheim', 'Highnachtsmarkt']) assert.ok(allText.includes(w), `Untertitel zeigt „${w}“`);
	assert.ok(!/Fress-Gass|Hai-Nachtsmarkt|Main-Weihnachtszauber/.test(allText), 'Lautschrift nie in den Untertiteln');
	for (const c of manifest.captions) assert.ok(!/Eywa|Hai-Nachts|Fress-Gass|Rett News/.test(c.text), `Untertitel „${c.text}“`);
});

test('Länge: Informationsteil 65–70 s nach der Begrüßung (≤ 73,5 s ab 0), gesamt ≤ 80 s – Sonderausgabe nur auf Auftrag', () => {
	assert.equal(cfg.maxSeconds, 80);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(String(cfg.sonderausgabe).length > 20 && String(cfg.ausnahme).length > 20);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000);
	if (isAdam) {
		const greetEnd = manifest.segments.find((s) => s.id === 'hook1')!.endMs;
		const info = infoEnd - greetEnd;
		assert.ok(info >= 65000 && info <= 70000, `Information nach der Begrüßung ${info} ms`);
	}
	const tl = erklaertTimelineFor(XMAS_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30);
	// Pausen ≤ 400 ms (Kurzformat)
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
});

test('Outro: Kommentarfrage + FrankfurtRedNews, Profilbild unverändert, kein FrankfurtRed3', () => {
	const cta = seg('cta').text;
	assert.match(shown(cta), /^Welcher Weihnachtsmarkt in Frankfurt ist euer Favorit\? Und für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!$/);
	assert.match(cta, /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.equal(BRAND_NEWS.handle, 'frankfurtrednews');
	assert.ok(!/FrankfurtRed3|frankfurtred3/.test(allText + scenesSrc + tiktok));
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.ok(!/BrandAvatar/.test(scenesSrc), 'offizielles Logo statt altem „S“');
	assert.ok(existsSync(new URL('../public/brand/frankfurtred-logo.webp', import.meta.url)));
});

test('Audio: eigenes Weihnachts-Musikbett (selbst erzeugt), neue Synth-Effekte, Stimme hat Vorrang', () => {
	assert.match(read(`${dir}FrankfurtErklaertWeihnachtsmaerkte.tsx`), /musicSrc: 'music\/christmas-bed\.mp3'/);
	assert.ok(existsSync(new URL('../public/music/christmas-bed.mp3', import.meta.url)));
	assert.ok(existsSync(new URL('../public/music/ambient-bed.mp3', import.meta.url)), 'Serien-Musikbett bleibt');
	assert.match(read('../scripts/audio/generate-music-christmas.mjs'), /keine Samples, keine fremde Melodie/);
	assert.ok(SFX_LIBRARY.chime.volume <= 0.4 && SFX_LIBRARY.sparkle.volume <= 0.4);
	assert.match(read('../src/formats/frankfurt-erklaert/ErklaertFrame.tsx'), /ep\.musicSrc \?\? 'music\/ambient-bed\.mp3'/);
	assert.match(read('../references/musik.md'), /christmas-bed\.mp3/);
});

test('Illustrationen gekennzeichnet, OSM-Hinweis sichtbar, keine Logos/Fotos/realen Personen', () => {
	assert.match(scenesSrc, /IllustrationMark/);
	assert.match(scenesSrc + visuals, /© OpenStreetMap-Mitwirkende/);
	assert.ok(!/<Img|\.jpg|\.png|staticFile\(/.test(scenesSrc + visuals));
	assert.match(visuals, /keine Marken, keine Modelle|keine Marke, kein Modell/);
});

test('Kopfzeile oben rechts, Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit fünf Hashtags', () => {
	const ep = read(`${dir}FrankfurtErklaertWeihnachtsmaerkte.tsx`);
	assert.match(ep, /badgePlacement: 'top-right'/);
	assert.ok(!/SourceBar/.test(scenesSrc));
	for (const e of SOURCE_LINE) assert.ok(e.text.length <= 112, e.text);
	const resolved = resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: 2400});
	assert.ok(resolved.length >= 10);
	assert.ok(LAYOUT.sourceLineTop >= 1512);
	// Titelbild
	assert.ok(L.brandTop >= COVER_ZONE.coreTop && L.thumbBottom <= COVER_ZONE.crop34Bottom);
	assert.ok(L.artBottom <= COVER_ZONE.videoBottom && L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side && L.artRight <= COVER_ZONE.rightButtonsX);
	assert.deepEqual(COVER.big, ['MEHR ALS NUR', 'DER RÖMERBERG']);
	assert.equal(STAND.date, '28.11.2026');
	assert.equal((tiktok.match(/#[A-Za-zÄÖÜäöü]+/g) ?? []).length, 5);
	assert.ok(AUCH_AM_WOCHENENDE.length === 2);
	assert.equal(TREE.name, 'NIKOLAUS');
	// Szenenbilder: Namen in config = Reihenfolge der Komposition (Workflow rendert Frame i als Bild i)
	const names = [...read(`${dir}FrankfurtErklaertWeihnachtsmaerkteOverlayCheck.tsx`).matchAll(/\{name: '([A-Za-z_]+)', frame:/g)].map((m) => m[1]);
	assert.deepEqual(cfg.szenenbilder, names);
	assert.equal(names.length, 6);
});
