/**
 * „Weniger Alkohol, aber mehr Krankenhausfälle?“ (FrankfurtErklaertAlkoholKlinik, #29, DAK-Veröffentlichung 07.12.2026, Bezugsjahr 2025,
 * Recherchestand 08.12.2026): eine Datenquelle für Ton/Bild/Statistik-PNG, alle Prozentwerte aus absoluten Zahlen berechnet (10,8 · 17,7 · 5,7 · 7,4 ·
 * 3,4 · 7,5 · 71,9 · 84,8 · 3,3 Prozentpunkte), Behandlungsfälle ≠ Personen, Wohnort Hessen, keine Frankfurter Fallzahlen, keine Ursachen, keine
 * Rangliste, keine Risikoraten, keine Wiederholung von #28, kurzer Rückblick (≤ 6 s), verlängerte Sonderausgabe (≈ 70 s Information).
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
import {COVER, OUTRO, SCHLUSS, SOURCE_LINE, STAND, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-alkohol-klinikfaelle/content.ts';
import {KLINIK_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-alkohol-klinikfaelle/cover-layout.ts';
import {
	ABSTAND_PP,
	AUSSAGEN,
	BUND,
	DEFINITION,
	HALT,
	HESSEN_GRUPPEN,
	HESSEN_VERLAUF,
	JAHRE,
	KAMPAGNE,
	KATEGORIE_LABEL,
	KENNZAHLEN,
	KLINIK,
	MOSYD,
	anteil,
	plusProzent,
	prozent,
} from '../src/videos/frankfurt-erklaert-alkohol-klinikfaelle/data/fakten.ts';
import {KLINIK_KEYWORDS, KLINIK_SCENES} from '../src/videos/frankfurt-erklaert-alkohol-klinikfaelle/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-alkohol-klinikfaelle/';
const ref = '../references/frankfurt-erklaert-alkohol-klinikfaelle/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const statistikSrc = read(`${dir}scenes/Statistik.tsx`);
const klinikweltSrc = read('../src/formats/frankfurt-erklaert/visuals/Klinikwelt.tsx');
const visualsSrc = read(`${dir}visuals/Klinik.tsx`) + klinikweltSrc;
const contentSrc = read(`${dir}content.ts`);
const compSrc = read(`${dir}FrankfurtErklaertAlkoholKlinik.tsx`);
const overlay = read(`${dir}FrankfurtErklaertAlkoholKlinikOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertAlkoholKlinik;
/** Quelltext ohne Kommentare (Kommentare dokumentieren Verbote und erscheinen nie im Bild). */
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Alles, was im Bild, im Ton oder in der Caption sichtbar/hörbar werden kann (Quellen-Titel der DAK stehen nur in sources.md). */
const visible = [all, caption, code(scenesSrc), code(statistikSrc), code(contentSrc), code(visualsSrc), JSON.stringify({COVER, OUTRO, SCHLUSS, TITEL, VORSCHAU, AUSSAGEN, KATEGORIE_LABEL, HALT, MOSYD, KLINIK})].join(' ');

test('Dramaturgie: Rückblick + Einstieg, Kennzahl, Verlauf, Demografie, Jüngere, Deutschland, Methodik, HaLT, Prävention, Schluss, Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(KLINIK_SCENES.map((s) => s.id), ['einstieg', 'kennzahl', 'verlauf', 'demografie', 'juengere', 'deutschland', 'methodik', 'halt', 'praevention', 'schluss', 'outro']);
	assert.deepEqual(KLINIK_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of KLINIK_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const s of KLINIK_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		assert.ok(KLINIK_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
		for (const k of KLINIK_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.equal(script.segments.at(-1).id, 'cta');
	assert.equal(script.segments.at(-1).text, 'Findet ihr, dass an Schulen genug über die Risiken von Alkohol aufgeklärt wird? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.deepEqual([...OUTRO.question], ['WIRD AN SCHULEN GENUG ÜBER DIE', 'RISIKEN VON ALKOHOL AUFGEKLÄRT?']);
	assert.match(caption, /Findet ihr, dass an Schulen genug über die Risiken von Alkohol aufgeklärt wird\?/);
	// nie nach eigenem Konsum oder eigener Gesundheit fragen
	assert.doesNotMatch(seg('cta') + caption + JSON.stringify(OUTRO), /(habt|hast) (ihr|du) (schon|selbst|je)|trinkt ihr|wie viel trinkt|eure (Erfahrung|Gesundheit)|wart ihr (schon )?im Krankenhaus/i);
	// Titelbild = erste Szene, Texte laut Auftrag, bewusst anders als #28
	assert.deepEqual([...COVER.big], ['WENIGER ALKOHOL', 'MEHR KLINIKFÄLLE?']);
	assert.equal(COVER.zusatz, 'Frankfurt & Hessen');
	assert.equal(COVER.zahl, 586);
	assert.equal(COVER.plus, '+10,8 %');
	assert.equal(VORSCHAU, 'WENIGER ALKOHOL, MEHR KLINIKFÄLLE?');
	assert.equal(TITEL, 'FRANKFURTS JUGEND TRINKT WENIGER – WARUM STEIGEN HESSENS KLINIKFÄLLE?');
	assert.match(scenesSrc, /<KlinikCover morph=\{morph\} meta=\{meta\} stage=\{false\} \/>/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /EraSkyline|2002 VS|JugendCover/);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG · KEIN ECHTES KRANKENHAUS/);
});

test('Zahlen: alle Prozentwerte aus den absoluten DAK-Zahlen berechnet (10,8 · 17,7 · 5,7 · 7,4 · 3,4 · 7,5 · 71,9 · 84,8 · 3,3 Prozentpunkte)', () => {
	assert.deepEqual(JAHRE.map((j) => HESSEN_VERLAUF[j]), [668, 552, 529, 586]);
	assert.equal(KENNZAHLEN.prozentVorjahr, 10.8);
	assert.equal(KENNZAHLEN.differenzVorjahr, 57);
	assert.equal(KENNZAHLEN.gruppe.jungen1519.prozent, 17.7);
	assert.equal(KENNZAHLEN.gruppe.maedchen1519.prozent, 5.7);
	assert.equal(KENNZAHLEN.gruppe.jungen1014.prozent, 7.4);
	assert.equal(KENNZAHLEN.gruppe.maedchen1014.prozent, 3.4);
	assert.equal(KENNZAHLEN.bundProzent, 7.5);
	assert.equal(KENNZAHLEN.jungen1519AnteilZuwachs.prozent, 71.9);
	assert.deepEqual([KENNZAHLEN.jungen1519AnteilZuwachs.teil, KENNZAHLEN.jungen1519AnteilZuwachs.ganz], [41, 57]);
	assert.equal(KENNZAHLEN.alter1519AnteilFaelle, 84.8);
	assert.equal(ABSTAND_PP, 3.3);
	assert.equal(prozent(529, 586), 10.8);
	assert.equal(anteil(497, 586), 84.8);
	assert.equal(plusProzent(10.8), '+10,8 %');
	// Gruppen summieren sich exakt auf die Gesamtzahl (2024 und 2025)
	const g = Object.values(HESSEN_GRUPPEN);
	assert.equal(g.reduce((a, x) => a + x.v2025, 0), HESSEN_VERLAUF[2025]);
	assert.equal(g.reduce((a, x) => a + x.v2024, 0), HESSEN_VERLAUF[2024]);
	assert.equal(BUND.alter1014.v2025 + BUND.alter1519.v2025, BUND.gesamt.v2025);
	assert.equal(BUND.alter1014.v2024 + BUND.alter1519.v2024, BUND.gesamt.v2024);
	// 2025 bleibt unter 2022, nach drei Rückgängen in Folge (2022 → 2023 → 2024)
	assert.ok(HESSEN_VERLAUF[2025] < HESSEN_VERLAUF[2022]);
	assert.ok(HESSEN_VERLAUF[2023] < HESSEN_VERLAUF[2022] && HESSEN_VERLAUF[2024] < HESSEN_VERLAUF[2023]);
	// Ton folgt aus den Daten
	assert.match(seg('h1'), /gab es 2025 insgesamt 586 stationäre Behandlungsfälle wegen Alkoholvergiftung bei 10- bis 19-Jährigen aus Hessen, nach 529 im Vorjahr\./);
	assert.equal(seg('h2'), 'Das sind knapp elf Prozent mehr, aber noch weniger als 2022.');
	assert.ok(KENNZAHLEN.prozentVorjahr < 11 && KENNZAHLEN.prozentVorjahr > 10.5, '„knapp elf“');
	assert.match(seg('g1'), new RegExp(`um knapp 18 Prozent auf ${HESSEN_GRUPPEN.jungen1519.v2025}\\.$`));
	assert.ok(KENNZAHLEN.gruppe.jungen1519.prozent < 18 && KENNZAHLEN.gruppe.jungen1519.prozent > 17.5, '„knapp 18“');
	assert.equal(seg('g2'), `Bei den 10- bis 14-Jährigen ist es umgekehrt: ${HESSEN_GRUPPEN.maedchen1014.v2025} Fälle bei Mädchen, ${HESSEN_GRUPPEN.jungen1014.v2025} bei Jungen.`);
	assert.ok(HESSEN_GRUPPEN.maedchen1014.v2025 > HESSEN_GRUPPEN.jungen1014.v2025, '„umgekehrt“: bei 10–14 mehr Fälle bei Mädchen');
	assert.ok(HESSEN_GRUPPEN.jungen1519.v2025 > HESSEN_GRUPPEN.maedchen1519.v2025);
	assert.equal(seg('d1'), 'Bundesweit stieg die Zahl auf 9.438 Fälle, plus siebeneinhalb Prozent.');
	assert.equal(BUND.gesamt.v2025, 9438);
	assert.match(seg('d2'), /stärker/);
	assert.ok(KENNZAHLEN.prozentVorjahr > KENNZAHLEN.bundProzent, 'Hessen stärker gestiegen als Deutschland');
	assert.match(scenesSrc, /ABSTAND: 3,3 PROZENTPUNKTE · EIGENE RECHNUNG|ABSTAND_PP/);
	assert.equal(KATEGORIE_LABEL.rechnerisch, 'RECHNERISCH ABGELEITETE KENNZAHL');
	// Statistik-PNG zeigt dieselben Werte
	assert.match(statistikSrc, /KENNZAHLEN\.gesamt2025/);
	assert.match(statistikSrc, /plusProzent\(KENNZAHLEN\.prozentVorjahr\)/);
});

test('Behandlungsfälle ≠ Personen, Wohnort Hessen, keine Frankfurter Fallzahlen, keine Risikoraten, keine Rangliste', () => {
	assert.equal(DEFINITION.was, 'Stationäre Behandlungsfälle');
	assert.match(DEFINITION.mehrfach, /^Fälle ≠ Personen/);
	assert.match(DEFINITION.hessen, /Wohnort Hessen/);
	assert.equal(DEFINITION.bezugsjahr, 2025);
	assert.match(scenesSrc, /FÄLLE ≠ PERSONEN/);
	assert.match(statistikSrc, /Fälle ≠ Personen/);
	assert.match(caption, /Behandlungsfälle sind keine Personen/);
	assert.match(scenesSrc, /keine Risikoraten/);
	assert.match(scenesSrc, /keine Rangliste der Länder/);
	assert.match(scenesSrc, /Frankfurter Kliniktrend 2025 nicht separat belegt/);
	// nie „586 Jugendliche/Schüler/Personen“, keine Stigma-Wörter, keine Alarm-Sprache
	assert.doesNotMatch(visible, /586 (Jugendliche|Schüler|Personen|Betroffene|junge Menschen|Kinder)/i);
	assert.doesNotMatch(visible, /Rauschtrinker|Komasaufen|Komatrinker|Abhängige|Säufer|Rekord|alarmierend|dramatisch|Schock/i);
	assert.doesNotMatch(all + caption, /doppelt so (oft|häufig|gefährdet)|Risiko (ist|liegt)|pro 100\.000|je 100\.000|Platz \d|Spitzenreiter|Schlusslicht/i);
	// keine Frankfurter Fallzahlen: Zahlen mit „Frankfurt“ kommen nur als Studien-/Projektangaben vor
	assert.doesNotMatch(all + caption, /\d+ (Fälle|Behandlungsfälle) in Frankfurt|in Frankfurt (gab es|waren es) \d/);
	assert.doesNotMatch(all + caption, /2026 (gab es|waren es)|wird (weiter )?steigen|Prognose/i);
});

test('Keine Kausalität, keine Schuldzuweisung, keine Konsum-/Produktdarstellung, kein Alarm-Look, keine Wiederholung von #28', () => {
	assert.equal(seg('k1'), 'Das widerspricht der Frankfurter Studie nicht.');
	assert.match(seg('k2'), /befragt 15- bis 18-Jährige an Schulen zu ihrem Konsum/);
	assert.match(seg('k3'), /Klinikstatistik zählt dagegen Krankenhausfälle einer breiteren Altersgruppe in ganz Hessen/);
	assert.equal(seg('k4'), 'Die konkreten Ursachen des Anstiegs bleiben offen.');
	assert.equal(seg('p3'), 'Weniger Konsum bedeutet also nicht automatisch weniger Risiken.');
	assert.match(scenesSrc, /KEIN AUTOMATISCHER WIDERSPRUCH/);
	assert.deepEqual([MOSYD.alter, KLINIK.alter, KLINIK.ort], ['15–18 Jahre', '10–19 Jahre', 'HESSEN']);
	assert.equal(AUSSAGEN.find((a) => a.id === 'ursachen')?.kategorie, 'offen');
	assert.doesNotMatch(
		all + caption + JSON.stringify({COVER, OUTRO, SCHLUSS, AUSSAGEN}),
		/verursacht|wegen (der|des) (Social Media|Corona|Pandemie|Teillegalisierung)|liegt (das )?an|schuld (sind|ist)|führt(e)? zu|Folge von|Trinkspiel|Flatrate|Gen Z|Generation Z|Halloween|Generation Aufbruch|12\. Dezember|20\. November/i,
	);
	assert.doesNotMatch(code(scenesSrc + visualsSrc + statistikSrc), /Gen Z|Halloween|Aufbruch/);
	// keine Produkte, keine Konsumszenen, keine Notfall-Inszenierung
	assert.doesNotMatch(code(scenesSrc + visualsSrc + statistikSrc), /Bottle|Flasche|Bierglas|Weinglas|Glass\b|Beer|Wine|Cocktail|Shot\b|Logo=|brand=|Herzmonitor|HeartMonitor|EKG|Ambulance|Rettungswagen|Krankenwagen|Blaulicht|Sirene|Siren/);
	assert.doesNotMatch(scenesSrc, /name="(boom|siren|explosion|blast|alarm|cheer|party|clink|heartbeat|beep)"/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /COLORS\.alert|#E5484D|#FF3B30|#D7263D/, 'kein roter Gefahren-Look');
	// #28-Inhalte nicht wiederholen (Rückblick nur als Satz über sinkenden Konsum)
	assert.doesNotMatch(spoken(all) + caption, /2002|Cannabis|Nikotin|E-Zigarette|28 Prozent|siebenmal|Abstinenz|psychisch|Bernd Werse|1\.144/);
	assert.equal(seg('r1'), 'Gestern ging es um sinkenden Alkoholkonsum bei Frankfurter Schülern.');
	const r1 = manifest.segments.find((s) => s.id === 'r1')!;
	const r2 = manifest.segments.find((s) => s.id === 'r2')!;
	assert.ok(r2.endMs - r1.startMs <= 6000, `Rückblick ${r2.endMs - r1.startMs} ms ≤ 6 s`);
	// HaLT ohne Kontaktperson, Telefonnummer oder Adresse; Kampagne nur als Ankündigung
	assert.doesNotMatch(visible, /\+49|069[ /-]?\d{3}|Tel\.|Telefon:|@[a-z0-9-]+\.de|Merianplatz \d/);
	assert.equal(KAMPAGNE.jahr, 2027);
	assert.equal(AUSSAGEN.find((a) => a.id === 'kampagne')?.kategorie, 'ankuendigung');
	assert.doesNotMatch(all + caption, /Preisgeld|mitmachen|teilnehmen|jetzt bewerben/i);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 70 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.match(script.segments[0].text, /^Ewa, Frankfurt!$/);
	assert.match(JSON.stringify(script), /\{DAK\|De A Ka\}/);
	assert.match(JSON.stringify(script), /\{586\|fünfhundertsechsundachtzig\}/);
	assert.match(JSON.stringify(script), /\{9\.438\|neuntausendvierhundertachtunddreißig\}/);
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(String(cfg.sonderausgabe).length > 20 && String(cfg.ausnahme).length > 20);
	assert.equal(cfg.maxPauseMs, 400);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const mv = (manifest as unknown as {voice: {voiceId: string; modelId: string; voiceSettings: Record<string, unknown>}}).voice;
		assert.equal(mv.voiceId, 'pNInz6obpgDQGcFmaJgB');
		assert.equal(mv.modelId, 'eleven_multilingual_v2');
		assert.deepEqual(mv.voiceSettings, {...voice.elevenlabs.voiceSettings, speed: 1.2});
		const greet = manifest.segments.find((s) => s.id === 'hook1')!.endMs;
		const info = infoEnd - greet;
		assert.ok(info >= 69000 && info <= 71000, `Information nach der Begrüßung ${info} ms (Auftrag: ≈ 70 s)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	}
	assert.match(compSrc, /edition: true/);
	const tl = erklaertTimelineFor(KLINIK_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
	assert.ok(tl.durationInFrames >= Math.ceil((manifest.durationMs / 1000) * 30) + 9, 'Nachlauf ≥ 0,3 s nach der Stimme');
});

test('FrankfurtRedNews, Logo, Prüfbögen, Szenenbilder, Statistik-PNG, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + statistikSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.match(statistikSrc, /<BrandLogo/);
	assert.match(statistikSrc, /handleWithAt\('news'\)/);
	assert.doesNotMatch(scenesSrc + statistikSrc, /BrandAvatar/);
	assert.match(read(`${dir}FrankfurtErklaertAlkoholKlinikCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#29'/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Alkoholvergiftungen_Hessen_Frankfurt_08Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Alkoholvergiftungen_Hessen_Statistik_2025');
	assert.equal(cfg.szenenbilder.length, 13);
	cfg.szenenbilder.forEach((n: string, i: number) => {
		assert.ok(overlay.includes(`name: '${n}'`), `Szenenbild ${n}`);
		assert.ok(overlay.indexOf(`name: '${n}'`) > (i ? overlay.indexOf(`name: '${cfg.szenenbilder[i - 1]}'`) : -1), 'Reihenfolge wie in config');
	});
	// Statistik-PNG: eigenständiges Dashboard mit den Pflichtangaben laut Auftrag
	assert.match(overlay, /FrankfurtErklaertAlkoholKlinikInfografik: React\.FC = \(\) => <StatistikDashboard \/>/);
	assert.match(statistikSrc, /ALKOHOLVERGIFTUNGEN\s*<br \/>\s*BEI JUNGEN MENSCHEN/);
	assert.match(statistikSrc, /Stationäre Behandlungsfälle 2025/);
	assert.match(statistikSrc, /\$\{HALT\.name\} – Beratung für Jugendliche und Familien/);
	assert.match(statistikSrc, /'DAK-Gesundheit · Hessisches Statistisches Landesamt · Statistisches Bundesamt · Dezember 2026'/);
	assert.match(statistikSrc, /Frankfurt/);
	assert.match(read('../.github/workflows/video-produzieren.yml'), /- FrankfurtErklaertAlkoholKlinik/);
	const root = read('../src/Root.tsx');
	for (const id of ['', '-Cover', '-CoverVorschau', '-OverlayCheck', '-QuellenCheck', '-Szenenbilder', '-Infografik']) assert.match(root, new RegExp(`id="FrankfurtErklaertAlkoholKlinik${id}"`));
	assert.doesNotMatch(root, /DevPreview|KlinikCoverTest/);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Quellenbericht, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(KLINIK_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.equal(SOURCE_LINE.at(-1)?.text, STAND.label);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.heroTop, L.heroBottom, L.zusatzTop, L.zusatzBottom, L.buildingTop, L.buildingBottom, L.numberTop, L.numberBottom, L.tagTop, L.tagBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.buildingBottom - L.buildingTop >= 120, 'freie Sicht auf die 3D-Klinik');
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	for (const line of COVER.big) assert.ok(w(line, L.bigSize) <= L.heroMaxWidth, `Hauptzeile passt: ${line}`);
	assert.ok(w(COVER.zusatz, L.zusatzSize) <= L.heroMaxWidth, 'Zusatzzeile passt');
	assert.ok(w(COVER.kicker, L.kickerSize) <= 900, 'Kicker passt');
	assert.ok(COVER.thumb.length * 22 * 0.6 <= 900, 'Quellenzeile im PNG passt');
	// Quellenbericht
	for (const k of ['DAK-HE25', 'DAK-BUND25', 'DAK-HE24', 'DAK-HE23', 'DAK-HE22', 'DESTATIS', 'HALT']) assert.match(sources, new RegExp(k), `Quelle ${k}`);
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /HTTP 403/);
	assert.match(sources, /Recherchestand:?\*{0,2} 08\.12\.2026/);
	for (const v of ['10,8', '17,7', '7,5', '71,9', '84,8']) assert.ok(sources.includes(v), `Rechnung ${v} dokumentiert`);
	const tags = caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? [];
	assert.deepEqual(tags, ['#Frankfurt', '#Hessen', '#Gesundheit', '#Nachrichten', '#FYP']);
	assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
	assert.match(caption, /Recherchestand 08\.12\.2026/);
	assert.match(caption, /eigene Rechnung/);
});

test('Fertige Folgen unverändert: Änderungen nur in #29, neue Bausteine als neue Dateien', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return; // ohne git (z. B. Archiv-Build) nicht prüfbar
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(alkohol-klinikfaelle|abschiebung-zeil|genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur die neue Folge #29 geändert: ${f}`);
	// Waldstadion nur um einen Export ergänzt (Fanzine-Folge #27 rendert unverändert)
	assert.match(read('../src/formats/frankfurt-erklaert/visuals/Waldstadion.tsx'), /export \{toCam as worldToCam, polyPts as worldPolygon\};/);
	assert.match(klinikweltSrc, /export const Klinikwelt/);
	assert.equal(videos.FrankfurtErklaertMosydJugend.outputName, 'FrankfurtRedNews_MoSyD_Frankfurts_Jugend_2002_vs_2026_07Dez2026');
	assert.doesNotMatch(read('../src/videos/frankfurt-erklaert-mosyd-jugend/scenes/Scenes.tsx'), /Klinikwelt|Klinik\.tsx/);
});

test('Untertitel: lange Wörter („Präventionskampagne“, „Krankenhausfälle“, „Neunzehnjährigen“) passen in die Untertitelbreite', async () => {
	const {fitSubtitleFontSize} = await import('../src/components/subtitles/subtitle-fit.ts');
	const maxWidth = 1080 - 64 - 150;
	for (const w of all.split(/\s+/)) {
		const size = fitSubtitleFontSize([w], 74, maxWidth);
		assert.ok(w.length * size * 0.64 + size * 0.26 <= maxWidth, w);
		assert.ok(size >= 52, `${w}: nicht zu klein`);
	}
	assert.match(compSrc, /subtitleFit: true/);
});
