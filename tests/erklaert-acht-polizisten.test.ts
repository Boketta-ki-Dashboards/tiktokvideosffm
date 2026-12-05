/**
 * „Acht Frankfurter Polizisten angeklagt“ (FrankfurtErklaertAchtPolizisten, #24, Recherchestand 02.12.2026):
 * eine Datenquelle für Ton/Bild (8 Angeschuldigte, 3 Anklagen 5 + 2 + 1, 18 Beschuldigte → 8 | 10, 15 Tatkomplexe, 6 Geschädigte, Dienstrecht
 * 3 / 2 / 8 getrennt vom Strafrecht), Verfahrensstand „Anklage ≠ Verurteilung“, keine Gewaltdarstellung, keine Verknüpfung zu Halloween/Gen Z/2018,
 * verlängerte Sonderausgabe (Information ≤ 70 s nach der Begrüßung), FrankfurtRedNews.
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
import {COVER, ERGEBNIS, OUTRO, SOURCE_LINE, STAND, VERFAHREN_TEXT} from '../src/videos/frankfurt-erklaert-acht-polizisten-anklage/content.ts';
import {ACHT_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-acht-polizisten-anklage/cover-layout.ts';
import {ANKLAGEN, BEKANNT, DIENSTRECHT, EINSTELLUNG, ERMITTLUNG, NEUAUFSTELLUNG, REVIER, STELLUNGNAHMEN, TIMELINE, VERFAHREN} from '../src/videos/frankfurt-erklaert-acht-polizisten-anklage/data/anklagen.ts';
import {ACHT_KEYWORDS, ACHT_SCENES} from '../src/videos/frankfurt-erklaert-acht-polizisten-anklage/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-acht-polizisten-anklage/';
const ref = '../references/frankfurt-erklaert-acht-polizisten-anklage/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const wortlaute = read(`${ref}wortlaute-2026-12-02.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Revier.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertAchtPolizisten.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertAchtPolizisten;
const flat = (t: string) => t.replace(/\s+/g, ' ');

test('Dramaturgie: sechs Abschnitte (drei eigene Akten-Szenen), dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(ACHT_SCENES.map((s) => s.id), ['einstieg', 'ermittlung', 'anklage1', 'anklage2', 'anklage3', 'ergebnis', 'dienstrecht', 'neuaufstellung', 'verfahren', 'outro']);
	assert.deepEqual(ACHT_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of ACHT_SCENES) assert.ok(ACHT_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
	for (const s of ACHT_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	assert.equal(script.segments.at(-1).id, 'cta');
	// Die drei Anklagen werden einzeln vertont, nicht in einem Satz zusammengefasst
	assert.match(seg('a1'), /^Die erste Anklage betrifft fünf Beamte/);
	assert.match(seg('b1'), /^Zwei weiteren Beamten/);
	assert.match(seg('c1'), /^Im dritten Fall soll ein Beamter/);
});

test('Eine Datenquelle: 8 Angeschuldigte in 3 Anklagen (5 + 2 + 1), 18 → 8 | 10, 15 Tatkomplexe, 6 Geschädigte', () => {
	assert.deepEqual(ANKLAGEN.map((a) => a.personen), [5, 2, 1]);
	assert.equal(ANKLAGEN.reduce((n, a) => n + a.personen, 0), ERMITTLUNG.angeschuldigte);
	assert.equal(ANKLAGEN.length, ERMITTLUNG.anklagen);
	assert.equal(ERMITTLUNG.angeschuldigte + ERMITTLUNG.eingestellt, ERMITTLUNG.beschuldigtGesamt);
	assert.deepEqual([ERMITTLUNG.beschuldigtOktober, ERMITTLUNG.beschuldigtGesamt, ERMITTLUNG.tatkomplexe, ERMITTLUNG.geschaedigte], [17, 18, 15, 6]);
	assert.deepEqual(ANKLAGEN.map((a) => [a.gericht, a.spruchkoerper]), [['LANDGERICHT FRANKFURT', 'Große Strafkammer'], ['AMTSGERICHT FRANKFURT', 'Schöffengericht'], ['AMTSGERICHT FRANKFURT', 'Einzelrichter']]);
	assert.equal(seg('e1'), 'Gegen acht Beamte des ersten Frankfurter Polizeireviers auf der Zeil hat die Staatsanwaltschaft drei Anklagen erhoben.');
	assert.equal(seg('h2'), 'Untersucht wurden 15 Tatkomplexe von Februar bis Ende April 2025.');
	assert.equal(seg('d1'), 'Ermittelt wurde gegen insgesamt 18 Polizeibedienstete.');
	assert.match(seg('d2'), /^Gegen zehn wurden die Verfahren eingestellt – unter anderem mangels hinreichenden Tatverdachts, bei einem wegen geringer Schuld\.$/);
	for (const q of ['Es wurden drei Anklagen gegen insgesamt acht Angeschuldigte erhoben.', 'Gegen zehn Beschuldigte wurden die Ermittlungsverfahren eingestellt.', 'ursprünglich 18 Polizeibedienstete', 'Tatzeitraum Februar bis Ende April 2025']) assert.ok(wortlaute.includes(q), q);
	assert.ok(wortlaute.includes('in 15 Komplexen gegen sechs Personen'));
	assert.ok(wortlaute.includes('„auf insgesamt 18“'), '18. Beschuldigter (hessenschau 30.01.2026)');
	assert.equal(COVER.num, '8');
	assert.deepEqual(TIMELINE.map((t) => t.date), ['FEB–APR 2025', '10.10.2025', '30.01.2026', '01.12.2026']);
	assert.equal(BEKANNT.date, '01.12.2026');
});

test('Vorwürfe nur als Vorwürfe: „sollen“, „laut Staatsanwaltschaft“, Messerdrohung als erfundene Behauptung – keine Gewaltbilder', () => {
	assert.equal(seg('a1'), 'Die erste Anklage betrifft fünf Beamte: Vier sollen einen kontrollierten Mann grundlos geschlagen haben.');
	assert.equal(seg('a2'), 'Laut Staatsanwaltschaft sollen sie danach in Berichten eine Messerdrohung erfunden haben.');
	assert.equal(seg('b1'), 'Zwei weiteren Beamten wird ein Faustschlag, dessen Verschweigen und eine falsche Beschuldigung vorgeworfen.');
	assert.equal(seg('c1'), 'Im dritten Fall soll ein Beamter einen Festgenommenen im Streifenwagen geohrfeigt haben.');
	assert.ok(wortlaute.includes('Konkret sollen sie fälschlicherweise behauptet haben, der Mann habe während einer Kontrolle mit einem Messer gedroht'));
	assert.ok(wortlaute.includes('Beides war nach Stand der Ermittlungen frei erfunden.'));
	assert.ok(wortlaute.includes('Die Staatsanwaltschaft wirft ihr deshalb Strafvereitelung im Amt vor.'), 'fünfte Angeschuldigte im ersten Komplex');
	assert.deepEqual(ANKLAGEN[2].tatbestaende, ['Versuchte Körperverletzung im Amt', 'Tätliche Beleidigung'], 'keine vollendete gefährliche Körperverletzung im dritten Komplex');
	assert.doesNotMatch(all, /\b(sind|ist|haben) (geschlagen|verurteilt|schuldig)|Täter|kriminell|überführt/i);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
	assert.match(scenesSrc + visualsSrc, /ILLUSTRATION/);
	assert.doesNotMatch(scenesSrc + visualsSrc, /Messer(Icon|Glyph|Svg)|knife|Blut|blood|Handschell|Gitter|Faust(Icon|Glyph)|<Img|<img|staticFile|\.jpg|\.png|\.webp/i);
	assert.doesNotMatch(all + JSON.stringify(ANKLAGEN) + caption, /Goldkette|blutige Nase|Schockschl|Kniest/i, 'Gewaltdetails nur in den Quellen');
});

test('Einstellungen ≠ Freispruch, keine Paragrafen-Zuordnung; Strafrecht und Dienstrecht getrennt (die 8 Disziplinarverfahren ≠ die 8 Angeschuldigten)', () => {
	assert.deepEqual([...EINSTELLUNG.gruende], ['u. a. mangels hinreichenden Tatverdachts', 'in einem Fall wegen geringer Schuld']);
	assert.equal(EINSTELLUNG.hinweis, 'Einstellung ≠ Freispruch');
	assert.doesNotMatch(all + scenesSrc, /§ ?170|§ ?153|freigesprochen|rehabilitiert/);
	assert.deepEqual([DIENSTRECHT.entlassungen, DIENSTRECHT.entlassungBestandskraeftig, DIENSTRECHT.entlassungAngefochten, DIENSTRECHT.verboteUrspruenglich, DIENSTRECHT.verboteWeiter, DIENSTRECHT.wiederImDienst, DIENSTRECHT.disziplinarEingeleitet, DIENSTRECHT.disziplinarFortgesetzt], [3, 1, 2, 6, 2, 1, 17, 8]);
	assert.ok(wortlaute.includes('Bei derzeit acht Personen wurden die Disziplinarverfahren jetzt aufgrund der Einstellung des Strafverfahrens fortgesetzt.'));
	assert.equal(seg('k2'), 'Zwei Dienstgeschäftsverbote bleiben bestehen, acht Disziplinarverfahren laufen nach eingestellten Strafverfahren weiter.');
	assert.match(scenesSrc, /Die 8 fortgesetzten Disziplinarverfahren ≠ die 8 Angeschuldigten/);
	assert.match(scenesSrc, /Dienstrecht ist keine Strafe/);
	assert.ok(wortlaute.includes('Eines der Entlassungsverfahren ist bereits bestandskräftig abgeschlossen.'));
	assert.ok(wortlaute.includes('Gegen zwei Beamte wird das Verbot der Führung der Dienstgeschäfte weiterhin aufrechterhalten.'));
	assert.equal(DIENSTRECHT.freiwilligAusgeschieden, 1, 'freiwilliges Ausscheiden ≠ Entlassung (nur in den Quellen)');
});

test('Neuaufstellung mit Status (Umbau in Umsetzung, Fürsorgekonzept nicht als umgesetzt), Revierleitung ohne Namensverwechslung', () => {
	assert.equal(seg('k3'), 'Leitung und Dienstgruppe des Reviers wurden neu aufgestellt, mehr erfahrene Kräfte sollen dort arbeiten.');
	assert.equal(NEUAUFSTELLUNG.find((m) => m.text === 'Umbau Wachbereich')?.status, 'in-umsetzung');
	assert.equal(NEUAUFSTELLUNG.find((m) => m.text === 'MEHR ERFAHRENE KRÄFTE')?.status, 'geplant');
	assert.doesNotMatch(JSON.stringify(NEUAUFSTELLUNG), /Fürsorge/, 'künftiges Konzept nicht als umgesetzte Maßnahme');
	assert.doesNotMatch(all + scenesSrc + JSON.stringify(NEUAUFSTELLUNG), /Stefan Müller|Polizeipräsident/, 'kein Name im Video (gleichnamiger Präsident)');
	assert.ok(wortlaute.includes('Dies befindet sich bereits in der Umsetzung.'));
	assert.ok(wortlaute.includes('Seit Februar 2026 unterstützt ein weiterer Schutzmann vor Ort das 1. Revier.'));
});

test('Verfahrensstand: Gerichte entscheiden über Zulassung, Anklage ≠ Verurteilung, keine Termine/Prognosen; Zitate wörtlich', () => {
	assert.equal(seg('z1'), 'Jetzt entscheiden die Gerichte, ob sie die Anklagen zulassen.');
	assert.equal(seg('z2'), 'Eine Anklage ist noch keine Verurteilung.');
	assert.deepEqual(VERFAHREN.map((v) => v.done), [true, false, false]);
	assert.equal(VERFAHREN_TEXT.main, 'ANKLAGE ≠ VERURTEILUNG');
	assert.match(VERFAHREN_TEXT.sub, /Unschuldsvermutung/);
	assert.doesNotMatch(all + caption, /Prozess(beginn|termin) am|Haftstrafe|wird verurteilt|droh(t|en) .*Jahre/i);
	for (const s of STELLUNGNAHMEN) assert.ok(wortlaute.includes(s.quote.replace(/[„“…]/g, '').trim()), `wörtlich: ${s.quote}`);
	assert.ok(wortlaute.includes('Poseck: „Fehlverhalten muss Konsequenzen haben.“'));
});

test('Keine Verknüpfung zu Halloween, Gen Z, 2018/„NSU 2.0“; keine pauschalen oder vorverurteilenden Formulierungen', () => {
	assert.doesNotMatch(all + JSON.stringify({COVER, ERGEBNIS, OUTRO}) + scenesSrc + caption, /Halloween|\bGen[ -]?Z\b|NSU|Itiotentreff|2018|rechtsextrem/);
	assert.doesNotMatch(all + JSON.stringify(COVER) + caption, /kriminelle Polizisten|Polizei-Täter|Täter überführt|Revier voller Straftäter|überhaupt noch vertrauen|wirklich schuldig/i);
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /NSU 2\.0/);
	assert.equal(script.segments.at(-1).text, 'Was haltet ihr von den bisherigen Konsequenzen? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information 60–70 s nach der Begrüßung', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 1150 && chars <= 1320, `Informationsteil (${chars} gesprochene Zeichen)`);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(String(cfg.sonderausgabe).length > 20 && String(cfg.ausnahme).length > 20);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const greetEnd = manifest.segments.find((s) => s.id === 'hook1')!.endMs;
		const info = infoEnd - greetEnd;
		assert.ok(info >= 60000 && info <= 70000, `Information nach der Begrüßung ${info} ms (Auftrag: höchstens 70 s)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	const tl = erklaertTimelineFor(ACHT_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
});

test('FrankfurtRedNews, Revier-Lage, Prüfbögen, Szenenbilder, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.match(read(`${dir}FrankfurtErklaertAchtPolizistenCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.equal(REVIER.address, 'Zeil 33');
	assert.ok(REVIER.at[0] > 50.114 && REVIER.at[0] < 50.115 && REVIER.at[1] > 8.689 && REVIER.at[1] < 8.690, 'Zeil 33 laut OSM östlich der Konstablerwache');
	assert.match(scenesSrc + visualsSrc, /OpenStreetMap/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#24'/);
	assert.doesNotMatch(compSrc, /musicSrc/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_AchtPolizisten_Anklage_1Polizeirevier_02Dez2026');
	assert.equal(cfg.szenenbilder.length, 9);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(ACHT_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.heroTop >= L.kickerBottom && L.facadeTop >= L.heroBottom && L.tagTop >= L.facadeBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.68;
	assert.ok(0.62 * L.numSize + 28 + w('POLIZISTEN', L.bigSize) <= L.heroMaxWidth, 'Hauptzeile passt');
	assert.ok(540 + (w(COVER.tag, 27) + 100) / 2 <= COVER_ZONE.rightButtonsX, 'Plakette');
	assert.ok(540 + L.facadeWidth / 2 <= COVER_ZONE.rightButtonsX, 'Revier-Illustration');
	assert.equal(STAND.date, '02.12.2026');
	assert.ok(sources.includes(`**Recherchestand: ${STAND.date}, ${STAND.time} Uhr**`));
	assert.equal((caption.match(/#\w+/g) ?? []).length, 5);
	assert.match(flat(caption), /Recherchestand 02\.12\.2026/);
	assert.doesNotMatch(caption, /https?:|www\./);
});
