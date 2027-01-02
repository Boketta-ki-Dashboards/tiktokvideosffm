/**
 * „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (FrankfurtErklaert34Staedte, #22, Recherchestand 30.11.2026):
 * eine Datenquelle für Ton/Bild (73 → 34, 39 weniger, −53,4 %), rekonstruierte 73er-Liste, dieselben 34 wie am 04.11., keine Absage-Behauptung,
 * vier hauptverantwortlich betreute Städte, Online-Zusagen = Webseitenangabe aller Runden (≠ Teilnahme), Frankfurt ohne Treffpunkt/Route,
 * 60 s Information + Intro + Outro (Sonderausnahme ≤ 75 s), FrankfurtRedNews, Profilbild unverändert.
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
import {AUSBLICK, COVER, FRANKFURT, ORGA, OUTRO, SOURCE_LINE, STAND, VERGLEICH, ZUSAGEN} from '../src/videos/frankfurt-erklaert-34-statt-73/content.ts';
import {STAEDTE_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-34-statt-73/cover-layout.ts';
import {CITIES, HISTORY, LEAD, LISTED, N_BEFORE, N_DIFF, N_NOW, NEW_CITIES, PCT, PCT_LABEL, PLEDGES, REMOVED} from '../src/videos/frankfurt-erklaert-34-statt-73/data/staedte.ts';
import {LIST73} from '../src/videos/frankfurt-erklaert-34-statt-73/data/liste-73-2026-11-19.ts';
import {WEB30_CITIES} from '../src/videos/frankfurt-erklaert-34-statt-73/data/website-2026-11-30.ts';
import {STAEDTE_KEYWORDS, STAEDTE_SCENES} from '../src/videos/frankfurt-erklaert-34-statt-73/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-34-statt-73/';
const ref = '../references/frankfurt-erklaert-34-statt-73/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const website = read(`${ref}website-2026-11-30-1459.txt`);
const telegram = read(`${ref}telegram-2026-11-30.txt`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaert34Staedte.tsx`);
const web30 = {count: WEB30_CITIES.length, cities: WEB30_CITIES};
const list19 = JSON.parse(read('../src/videos/frankfurt-erklaert-20nov-bundesweit/data/staedte.json'));
const nov4 = JSON.parse(read('../src/videos/frankfurt-2026-11-04-naechste-demo/data/termine.json'));
const z26 = JSON.parse(read('../references/frankfurt-erklaert-gratis-nahverkehr/zusagen-zaehler-2026-11-26-1440.json'));
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaert34Staedte;
const content = JSON.stringify({COVER, VERGLEICH, ORGA, ZUSAGEN, FRANKFURT, AUSBLICK, OUTRO, SOURCE_LINE});
const flat = (t: string) => t.replace(/\s+/g, ' ');

test('Dramaturgie: sechs Informationsabschnitte in fester Reihenfolge, dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(STAEDTE_SCENES.map((s) => s.id), ['einstieg', 'vergleich', 'organisation', 'zusagen', 'frankfurt', 'ausblick', 'outro']);
	assert.deepEqual(STAEDTE_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of STAEDTE_SCENES) assert.ok(STAEDTE_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
	for (const s of STAEDTE_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	assert.equal(script.segments.at(-1).id, 'cta');
	if (isAdam) {
		const dur = (ids: string[]) => manifest.segments.filter((s) => ids.includes(s.id)).reduce((n, s) => n + s.endMs - s.startMs, 0);
		for (const s of STAEDTE_SCENES.slice(0, 6)) assert.ok(dur(s.segmentIds.filter((x) => x !== 'hook1')) >= 4000, `${s.id} eigenständig`);
	}
});

test('Eine Datenquelle: 73 → 34, 39 weniger, −53,4 % (eigene Rechnung) – Ton, Bild und Titelbild folgen daraus', () => {
	assert.equal(N_BEFORE, 73);
	assert.equal(N_NOW, 34);
	assert.equal(N_DIFF, 39);
	assert.equal(PCT, 53.4);
	assert.equal(PCT_LABEL, '−53,4 %');
	assert.equal(web30.count, web30.cities.length);
	assert.equal(CITIES.length, N_BEFORE);
	assert.equal(LISTED.length, N_NOW);
	assert.equal(REMOVED.length, N_DIFF);
	assert.match(seg('e1'), new RegExp(`noch ${N_BEFORE} Städte`));
	assert.match(seg('e2'), new RegExp(`nur noch ${N_NOW}\\.`));
	assert.match(seg('v1'), new RegExp(`^Das sind ${N_DIFF} Städte weniger – mehr als die Hälfte`));
	assert.match(seg('v2'), new RegExp(`genau die ${N_NOW} Städte`));
	assert.ok(N_DIFF / N_BEFORE > 0.5, '„mehr als die Hälfte“ stimmt');
	assert.equal(COVER.big.join(' '), `NUR NOCH ${N_NOW} STÄDTE?`);
	assert.equal(VERGLEICH.diff, `${N_DIFF} WENIGER`);
	assert.equal(AUSBLICK.rows[1].text, `${N_NOW} Städte laut Website`);
	assert.equal(cfg.outputName, `FrankfurtRedNews_GenZ_${N_BEFORE}_${N_NOW}_Staedte_30Nov2026`);
	// Zahlen der Website wörtlich in den Rohdaten
	for (const q of ['Protest am 12.12. in 34 Städten', '„Samstag, 12. Dezember 2026 · 34 Städte', 'In 34 Städten in ganz Deutschland am selben Tag.', 'in allen 34 Städten laut werden']) assert.ok(website.includes(q), `Wortlaut: ${q}`);
	assert.ok(telegram.includes('„Gen Z regelt: Generation Z steht auf. 12. Dezember, 73 Städte.“'));
	assert.ok(sources.includes('„Samstag, 12. Dezember 2026 · in **73** Städten“') || sources.includes('in 73 Städten'));
});

test('Historischer Stand rekonstruiert: 73er-Liste = Zählerdaten 26.11.; 34 am 30.11. = Liste vom 04.11.; keine neue Stadt', () => {
	assert.deepEqual(LIST73.map((c) => [c.id, c.name, c.lat, c.lon, Boolean(c.central)]), list19.cities.map((c: {id: string; name: string; lat: number; lon: number; central?: boolean}) => [c.id, c.name, c.lat, c.lon, Boolean(c.central)]), 'unveränderte Übernahme der Liste vom 19.11.');
	assert.deepEqual(Object.keys(z26.views).sort(), CITIES.map((c) => c.id).sort(), '26.11.: dieselben 73 Stadt-Kennungen');
	assert.ok(website.includes('Abruf 30.11.2026, 14:59 Uhr'));
	assert.deepEqual(NEW_CITIES, []);
	const n4 = new Set(nov4.staedte.map((c: {name: string}) => (c.name === 'Frankfurt' ? 'Frankfurt am Main' : c.name)));
	assert.equal(n4.size, 34);
	assert.deepEqual([...n4].sort(), web30.cities.map((c: {name: string}) => c.name).sort(), '30.11. = 04.11.');
	assert.deepEqual(HISTORY.map((h) => [h.date, h.n]), [['04.11.', 34], ['16.11.', 39], ['19.11.', 73], ['26.11.', 73], ['30.11.', 34]]);
	assert.equal(HISTORY.filter((h) => h.same34).map((h) => h.date).join(','), '04.11.,30.11.');
	// Koordinaten plausibel in Deutschland
	for (const c of CITIES) assert.ok(c.lat > 47.2 && c.lat < 55.1 && c.lon > 5.8 && c.lon < 15.1, `${c.name} in Deutschland`);
});

test('Keine Absage-, Zerfalls- oder Spaltungsbehauptung; Ursache offen', () => {
	assert.equal(seg('v3'), 'Warum, ist nicht öffentlich geklärt – und Absagen lassen sich daraus nicht ableiten.');
	assert.doesNotMatch(all + content + caption, /abgesagt|gestrichen|zerf[äa]ll|Spaltung|gespalten|Unterstützer verloren|eingestellt/i);
	assert.doesNotMatch(scenesSrc, /ABGESAGT|abgesagt|✕|×/, 'keine Absage-Markierung auf der Karte');
	assert.match(scenesSrc, /nicht mehr aufgeführt|legendRemoved/);
	assert.deepEqual([...VERGLEICH.open], ['GRUND: NICHT ÖFFENTLICH GEKLÄRT', 'ABSAGEN: NICHT BELEGT']);
	assert.equal(VERGLEICH.change, 'ÄNDERUNG DER WEBSEITENANGABE');
	assert.ok(sources.includes('Bewusst NICHT verwendet'));
	assert.ok(sources.includes('„3 Statements · Stand: 15.11.2026“'), 'Presseportal geprüft');
});

test('Organisation: vier hauptverantwortlich betreute Städte (laut Website), Aufteilung nicht neu', () => {
	assert.deepEqual(LEAD.map((c) => c.id).sort(), ['berlin', 'frankfurt', 'koeln', 'muenchen']);
	assert.equal(seg('o1'), 'Hauptverantwortlich betreut die Initiative weiter vier Städte: Berlin, Frankfurt, München, Köln.');
	assert.match(seg('o2'), /laut Website Gruppen vor Ort – diese Aufteilung gab es schon am 31\. Oktober\./);
	assert.ok(website.includes('In Berlin, Frankfurt am Main, München und Köln sind wir hauptverantwortlich für Inhalte und Organisation.'));
	assert.ok(website.includes('Weiß: Städte, die sich der Initiative Gen Z regelt angeschlossen haben (wir sind nicht für Inhalt und Organisation zuständig)'));
	assert.ok(sources.includes('tagesschau.de') && sources.includes('01.11.2026, 15:46 Uhr'));
});

test('Online-Zusagen: Webseitenangabe aller Runden, kein 12.12.-Wert erfunden, Zusage ≠ Teilnahme', () => {
	assert.equal(PLEDGES.allRounds, 206567);
	assert.ok(website.includes('„Bisher 206.567 Zusagen auf der Website. Wie viele schaffen wir dieses Mal?“'));
	assert.ok(website.includes('Startseite: Zusagen aller bisherigen Runden zusammen'));
	assert.match(seg('z1'), /über 200\.000 Zusagen – aus allen bisherigen Runden, nicht nur zum 12\. Dezember\./);
	assert.match(seg('z2'), /ohne Konto, pro Gerät einmal – laut Initiative keine Garantie/);
	assert.ok(website.includes('Jedes Gerät zählt nur einmal.') && website.includes('ohne Konto'));
	assert.equal(z26.total, PLEDGES.round1212.value, 'letzter eigener 12.12.-Wert aus den Rohdaten');
	assert.doesNotMatch(all + content, /210\.000|200\.000 Menschen|werden demonstrieren|Teilnehmer erwartet/);
	assert.equal(ZUSAGEN.left + ' ≠ ' + ZUSAGEN.right, 'ONLINE-ZUSAGE ≠ TATSÄCHLICHE TEILNAHME');
	assert.doesNotMatch(scenesSrc, /api\/counts|fetch\(/, 'keine Live-Anfragen im Rendering');
});

test('Frankfurt: Website „Standort folgt“, Gruppe ohne Ort/Uhrzeit im Bild, Behörden vorsichtig formuliert', () => {
	assert.equal(seg('f1'), 'Und Frankfurt? Auf der bundesweiten Seite steht weiter: Standort folgt, Uhrzeit folgt.');
	assert.match(seg('f2'), /ob das noch gilt, ist offen\./);
	assert.equal(seg('f3'), 'Eine öffentliche Bestätigung der Behörden fanden wir bisher nicht.');
	assert.ok(website.includes('„Standort folgt“ · „Samstag, 12.12., Uhrzeit folgt“'));
	assert.doesNotMatch(all + content + scenesSrc + caption, /Gallusanlage|14 Uhr|vierzehn Uhr|Route|DGB-Haus|Saal A/, 'kein Treffpunkt, keine Route');
	assert.doesNotMatch(all + content, /nicht angemeldet|keine Anmeldung|genehmigungspflichtig|genehmigt/);
	assert.match(FRANKFURT.behoerde, /nicht gefunden/);
	assert.ok(sources.includes('Polizeipräsidium Frankfurt am Main') && sources.includes('keine zum 12.12.'));
});

test('Keine Mobilisierung: keine Links, QR-Codes, Ticket-Knöpfe, Countdown oder Teilnahmeaufrufe', () => {
	assert.doesNotMatch(content + scenesSrc + all + caption, /genz-regelt\.de|https?:|t\.me|QR|Ticket holen|Countdown|Nur noch \d+ Tage/);
	assert.doesNotMatch(all + caption + content, /kommt (alle )?zur Demo|seid dabei|macht mit|geht hin|Teilnahme am 12/i);
	assert.match(OUTRO.question.join(' '), /WELCHE INFOS FEHLEN EUCH/);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, „Gen Z regelt“ nur im Bild, ≈ 60 s Information', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	assert.doesNotMatch(JSON.stringify(script.segments), /Gen Z|Dschen/, 'Gen Z nur im Bild (Whisper-Prüfung #110–#113)');
	assert.match(COVER.kicker + scenesSrc, /GEN Z REGELT/);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 1050 && chars <= 1180, `Informationsteil ≈ 60 s (${chars} gesprochene Zeichen)`);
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
	const tl = erklaertTimelineFor(STAEDTE_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
});

test('FrankfurtRedNews: Kommentarfrage + Abo-Aufruf, Handle, Prüfbögen – Profilbild unverändert', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.equal(script.segments.at(-1).text, 'Welche Infos fehlen euch noch zu den Planungen? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.match(read(`${dir}FrankfurtErklaert34StaedteCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.deepEqual(cfg.szenenbilder, ['Einstieg_73_34', 'Webseitenvergleich', 'Karte_4_Staedte', 'Online_Zusagen', 'Frankfurt_Status', 'Kalender_12Dezember']);
});

test('Reguläres Seriendesign: keine Weihnachtselemente, Standard-Musikbett, Illustrationen gekennzeichnet, keine Fotos/Logos', () => {
	assert.doesNotMatch(compSrc, /musicSrc/);
	assert.doesNotMatch(scenesSrc, /XStar|WinterParticles|christmas|chime|sparkle|Xmas/i);
	assert.doesNotMatch(scenesSrc, /<Img|<img|staticFile|\.jpg|\.png|\.webp/);
	assert.match(scenesSrc, /ILLUSTRATION/);
	assert.match(scenesSrc, /VISUALISIERTER WEBSEITENSTAND/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#22'/);
	assert.match(scenesSrc, /stateBorders=\{borders\}/);
	// Bundesländergrenzen nur in dieser Folge eingeschaltet (GermanyPlane-Standard 0 → ältere Folgen unverändert)
	for (const f of ['frankfurt-erklaert-eine-woche-danach', 'frankfurt-erklaert-genz-phase2-2026-11-14', 'frankfurt-erklaert-20nov-bundesweit', 'frankfurt-erklaert-12dez-ausblick', 'frankfurt-erklaert-20nov-staedte']) {
		assert.doesNotMatch(read(`../src/videos/${f}/scenes/Scenes.tsx`), /stateBorders/);
	}
	assert.match(read('../src/videos/frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane.tsx'), /stateBorders = 0, overlay\}/);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(STAEDTE_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.bigTop >= L.kickerBottom && L.numTop >= L.bigBottom && L.tagTop >= L.numBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	// Elemente unterhalb von y 1000 bleiben mittig und links der App-Knöpfe (x < 930)
	const numWidth = 0.62 * (2 * L.numSize * 0.82 + 2 * L.numSize) + 60 + 60;
	assert.ok(540 + numWidth / 2 <= COVER_ZONE.rightButtonsX, `Zahlenreihe ${numWidth} px`);
	const tagWidth = COVER.tag.length * 30 * 0.62 + 100;
	assert.ok(540 + tagWidth / 2 <= COVER_ZONE.rightButtonsX, `Plakette ${tagWidth} px`);
	assert.equal(STAND.date, '30.11.2026');
	assert.ok(sources.includes(`**Recherchestand: ${STAND.date}, ${STAND.time} Uhr**`));
	assert.equal((caption.match(/#\w+/g) ?? []).length, 5);
	assert.match(flat(caption), /Recherchestand 30\.11\.2026/);
});
