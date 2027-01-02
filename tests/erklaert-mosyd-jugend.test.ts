/**
 * „Frankfurts Jugend: 2002 vs. 2026“ (FrankfurtErklaertMosydJugend, #28, MoSyD-Drogentrendstudie 2025/26, Recherchestand 07.12.2026):
 * eine Datenquelle für Ton/Bild/Infografik (4 → 28 % = siebenmal so viele, +24 Prozentpunkte ≠ Prozent), Prävalenzen nie vermischt
 * (Lebenszeit · 30 Tage · täglich), Medienkategorien nie addiert, psychische Probleme als Selbstauskunft mit echten Messpunkten (kein „Rekord“),
 * keine Kausalpfeile, Skyline 2002 ohne später gebaute Hochhäuser, keine Smartphones 2002, verlängerte Sonderausgabe (≈ 70 s Information).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {ERA_OBJECTS, ERA_TOWERS, NOT_IN_2002, towersFor} from '../src/formats/frankfurt-erklaert/visuals/era-skyline-data.ts';
import {barHeight, factor, GRID, gridAssign, gridCell, percentagePoints, trendPoints} from '../src/formats/frankfurt-erklaert/visuals/stats-geometry.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND, BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND} from '../src/videos/frankfurt-erklaert-mosyd-jugend/content.ts';
import {JUGEND_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-mosyd-jugend/cover-layout.ts';
import {
	ABSTINENZ,
	AKTUELL,
	ALKOHOL,
	CANNABIS,
	GRUENDE,
	KATEGORIE_LABEL,
	MEDIEN,
	NICHT_VERWENDET,
	NIKOTIN,
	PSYCHE,
	STUDIE,
	VERGLEICH,
} from '../src/videos/frankfurt-erklaert-mosyd-jugend/data/fakten.ts';
import {JUGEND_KEYWORDS, JUGEND_SCENES} from '../src/videos/frankfurt-erklaert-mosyd-jugend/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-mosyd-jugend/';
const ref = '../references/frankfurt-erklaert-mosyd-jugend/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Jugend.tsx`) + read('../src/formats/frankfurt-erklaert/visuals/EraSkyline.tsx') + read('../src/formats/frankfurt-erklaert/visuals/Stats.tsx');
const contentSrc = read(`${dir}content.ts`);
const compSrc = read(`${dir}FrankfurtErklaertMosydJugend.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertMosydJugend;
/** Quelltext ohne Kommentare (Kommentare dokumentieren Verbote und erscheinen nie im Bild). */
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/** Alles, was im Bild, im Ton oder in der Caption sichtbar/hörbar werden kann. */
const visible = [all, caption, code(scenesSrc), code(contentSrc), code(visualsSrc), JSON.stringify({COVER, OUTRO, VERGLEICH, AKTUELL, GRUENDE, MEDIEN, PSYCHE, KATEGORIE_LABEL})].join(' ');

test('Dramaturgie: sieben Abschnitte (Zeitreise · Studie · Abstinenz · Alkohol · Cannabis · Nikotin · Gründe · Medien · Psyche), Bilanz, Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(JUGEND_SCENES.map((s) => s.id), ['zeitreise', 'studie', 'abstinenz', 'alkohol', 'cannabis', 'nikotin', 'gruende', 'medien', 'psyche', 'bilanz', 'outro']);
	assert.deepEqual(JUGEND_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of JUGEND_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const s of JUGEND_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		assert.ok(JUGEND_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
		for (const k of JUGEND_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.equal(script.segments.at(-1).text, 'Was glaubt ihr: Warum hat sich so viel verändert? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.deepEqual([...OUTRO.question], ['WAS GLAUBT IHR: WARUM HAT SICH', 'SO VIEL VERÄNDERT?']);
	// Kommentarfrage nie nach eigenem Konsum oder eigener psychischer Gesundheit
	assert.doesNotMatch(seg('cta') + caption, /(habt|hast) (ihr|du) (schon|selbst|je)|trinkt ihr|raucht ihr|kifft|eure (Erfahrung|psychische)|wie geht es euch/i);
	// Titelbild = erste Szene, Texte laut Auftrag
	assert.deepEqual([...COVER.big], ['FRANKFURTS JUGEND', '2002 VS. 2026']);
	assert.equal(COVER.zusatz, 'WIE SICH EINE GENERATION VERÄNDERT');
	assert.match(scenesSrc, /<JugendCover morph=\{morph\} meta=\{meta\} stage=\{false\} \/>/);
});

test('Zahlen im Ton und Bild folgen aus EINER Datenquelle: 4 → 28 %, siebenmal, 1.144, 78 → 40, 18 → 3, 4 von 5, 9 → 10, 36 → 8, 10 %, 24 h, 21 % / 19 %', () => {
	assert.equal(factor(ABSTINENZ.lebenszeit['2002'], ABSTINENZ.lebenszeit['2025/26']), ABSTINENZ.faktor);
	assert.equal(percentagePoints(ABSTINENZ.lebenszeit['2002'], ABSTINENZ.lebenszeit['2025/26']), ABSTINENZ.prozentpunkte);
	assert.equal(ABSTINENZ.faktor, 7);
	assert.match(seg('j1'), new RegExp(`^${ABSTINENZ.lebenszeit['2002'] === 4 ? '2002 hatten nur vier Prozent' : 'x'} `));
	assert.equal(seg('j2'), `Heute sind es ${ABSTINENZ.lebenszeit['2025/26']} Prozent.`);
	assert.equal(seg('a1'), 'Rechnerisch sind das siebenmal so viele.');
	assert.match(seg('m1'), new RegExp(`${STUDIE.ausgewertet.toLocaleString('de-DE').replace('.', '\\.')} ausgewerteten Schülern von ${STUDIE.alter[0]} bis ${STUDIE.alter[1]} an ${STUDIE.schulen} Schulen`));
	assert.equal(seg('a2'), `Auch beim Alkohol: Im letzten Monat tranken damals ${ALKOHOL.monat['2002']} Prozent, heute ${ALKOHOL.monat['2025/26']}.`);
	assert.equal(seg('a3'), `Mindestens zehnmal im Monat: früher ${ALKOHOL.haeufig['2002']}, heute drei Prozent.`);
	assert.equal(ALKOHOL.haeufig['2025/26'], 3);
	assert.equal(CANNABIS.nieProbiert['2025/26'], 100 - CANNABIS.lebenszeit['2025/26']);
	assert.equal(CANNABIS.nieProbiert['2002'], 100 - CANNABIS.lebenszeit['2002']);
	assert.equal(CANNABIS.vierVonFuenf[0] / CANNABIS.vierVonFuenf[1], CANNABIS.nieProbiert['2025/26'] / 100);
	assert.match(seg('c1'), /^Cannabis haben vier von fünf noch nie probiert/);
	assert.equal(seg('c2'), `Der Monatskonsum stieg seit 2024 aber leicht, von neun auf zehn Prozent.`);
	assert.deepEqual([CANNABIS.monat['2024'], CANNABIS.monat['2025/26']], [9, 10]);
	assert.equal(seg('z1'), `Täglich geraucht haben damals ${NIKOTIN.taeglichRauchen['2002']} Prozent, heute acht.`);
	assert.equal(NIKOTIN.taeglichRauchen['2025/26'], 8);
	assert.match(seg('z2'), /nutzen zehn Prozent täglich, etwas mehr als Zigaretten\.$/);
	assert.ok(NIKOTIN.eTaeglich['2025/26'] > NIKOTIN.taeglichRauchen['2025/26'], 'E-Produkte täglich > Zigaretten täglich');
	assert.equal(NIKOTIN.eTaeglich['2025/26'], 10);
	assert.match(seg('d1'), new RegExp(`über ${Math.floor(MEDIEN.video.wert)} Stunden pro Woche Videos, Serien und Fernsehen`));
	assert.equal(seg('p1'), `Und ${PSYCHE.aktuell} Prozent berichten von psychischen Problemen in den letzten zwölf Monaten, nach ${PSYCHE.vorjahr} Prozent 2024.`);
	// Generationenvergleich = dieselben Werte
	assert.deepEqual(
		VERGLEICH.map((v) => [v.key, v.v2002, v.v2026]),
		[
			['abstinenz', 4, 28],
			['alkohol', 78, 40],
			['cannabis', 46, 20],
			['rauchen', 36, 8],
		],
	);
	assert.deepEqual(AKTUELL.map((a) => a.wert), [10, 21]);
	assert.equal(STUDIE.ausgewertet, 1144);
	assert.ok(STUDIE.teilnehmende > STUDIE.ausgewertet, 'Teilnehmende ≠ Ausgewertete');
	assert.match(sources, /1\.155/, 'Abweichung FR (1.155) dokumentiert');
});

test('Statistik sauber: Prozent ≠ Prozentpunkte, Prävalenzen getrennt, Medien nie addiert, gleiche Skalen, echte Messpunkte', () => {
	assert.match(scenesSrc, /28 ÷ 4 = 7 · EIGENE RECHNUNG/);
	assert.match(scenesSrc, /Prozentpunkte/);
	assert.match(scenesSrc, /\(≠ Prozent\)|≠ Prozent/);
	assert.doesNotMatch(all + caption, /um 24 Prozent|24 Prozent mehr|siebenmal mehr Jugendliche/);
	// unterschiedliche Kennzahlen beschriftet
	assert.deepEqual(VERGLEICH.map((v) => v.label), ['Noch nie Alkohol, Tabak oder Drogen', 'Alkohol in den letzten 30 Tagen', 'Cannabis mindestens einmal probiert', '2002: alle Tabakprodukte']);
	assert.match(NIKOTIN.fussnote2002, /2002: tägliches Rauchen irgendwelcher Tabakprodukte/);
	assert.match(scenesSrc, /alle Tabakprodukte/);
	assert.match(NIKOTIN.eHinweis, /auch ohne Nikotin/);
	// Medien: drei Kategorien, nie Summe (24,3 + 23 + 6,5 = 53,8)
	const sum = MEDIEN.video.wert + MEDIEN.internet.wert + MEDIEN.spiele.wert;
	assert.ok(!visible.includes(sum.toFixed(1)) && !visible.includes(sum.toFixed(1).replace('.', ',')), `keine Summe ${sum}`);
	assert.match(MEDIEN.hinweis, /nicht addieren/);
	assert.doesNotMatch(all + caption, /Bildschirmzeit|insgesamt \d+ Stunden|Stunden am Tag am Handy/);
	// gleiche Skala: Höhe ∝ Wert bei gemeinsamem Maximum
	assert.equal(barHeight(40, 100, 400) / barHeight(78, 100, 400), 40 / 78);
	assert.equal(barHeight(10, 50, 400) / barHeight(8, 50, 400), 10 / 8);
	assert.match(scenesSrc, /max=\{50\}[\s\S]{0,80}ticks=\{\[0, 25, 50\]\}[\s\S]{0,1200}max=\{50\}[\s\S]{0,80}ticks=\{\[0, 25, 50\]\}/);
	// 100er-Raster: genau 100 Symbole, markierte Anzahl = Prozentwert
	assert.equal(GRID.cols * GRID.rows, 100);
	assert.equal(gridAssign([4]).filter((g) => g === 0).length, 4);
	assert.equal(gridAssign([28]).filter((g) => g === 0).length, 28);
	assert.equal(gridAssign([28]).length, 100);
	assert.deepEqual(gridCell(27), {col: 7, row: 2});
	// Zeitreihe: nur echte Punkte, gleichmäßige Abstände
	assert.deepEqual(PSYCHE.reihe.map((p) => p.jahr), ['2020', '2021', '2022', '2023', '2024', '2025/26']);
	const pts = trendPoints(PSYCHE.reihe.map((p) => ({label: p.jahr, value: p.wert})), 500, 200, 0, 30);
	assert.equal(pts.length, PSYCHE.reihe.length);
	assert.ok(Math.abs(pts[1].x - pts[0].x - (pts[5].x - pts[4].x)) < 1e-9);
	assert.equal(Math.max(...PSYCHE.reihe.map((p) => p.wert)), PSYCHE.hoechst.wert);
	assert.ok(PSYCHE.aktuell < PSYCHE.hoechst.wert, 'aktueller Wert unter dem Höchstwert 2022');
	assert.doesNotMatch(visible, /Rekord|Höchststand bei psych|so viele wie nie (zuvor )?mit psych/i);
	assert.match(PSYCHE.hinweis, /Selbstauskunft – keine ärztliche Diagnose/);
	assert.doesNotMatch(all + caption, /psychisch krank|Depression|Diagnose(n)? (haben|hatten)/i);
});

test('Keine Kausalität, keine Pauschalurteile, keine Verbindungen zu früheren Themen', () => {
	assert.match(scenesSrc, /beide Befragungen danach · keine Ursache belegt/);
	assert.equal(CANNABIS.teillegalisierung, 'April 2024: Teillegalisierung für Erwachsene');
	assert.equal(KATEGORIE_LABEL.erklaerung, 'MÖGLICHE ERKLÄRUNG');
	assert.match(seg('w1'), /^Mögliche Gründe laut Studienleiter Bernd Werse:/);
	assert.match(scenesSrc, /GETRENNT DAVON · SELBSTAUSKUNFT 2024 \(Abstinente, Mehrfachnennung\)/);
	assert.deepEqual(ABSTINENZ.gruende2024.map((g) => g.text), ['kein Interesse', 'Sorge um die Gesundheit', 'religiöse Gründe']);
	assert.match(seg('p2'), /nicht automatisch/);
	assert.doesNotMatch(
		all + caption + JSON.stringify({COVER, OUTRO, GRUENDE, VERGLEICH}),
		/verursacht|wegen der Teillegalisierung|dank|führt(e)? zu|ersetzt|Suchtverlagerung|süchtig|gesündeste|vernünftiger|bessere Generation|Gen Z|Generation Z|Halloween|Generation Aufbruch|12\. Dezember|20\. November|Jugendgipfel|Bonn/i,
	);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /Gen Z|Halloween|Aufbruch|Jugendgipfel/);
	// keine Produkt-/Konsumdarstellungen, keine Partygeräusche
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /Bottle|Flasche|Bierglas|Glass\b|Joint|Cigarette|Zigarettenschachtel|Vape[A-Z]|Smoke|Rauchwolke|Dampfwolke|Logo=|brand=/);
	assert.doesNotMatch(scenesSrc, /name="(boom|siren|explosion|blast|alarm|cheer|party|clink)"/);
	assert.match(scenesSrc, /keine Produktdarstellung/);
	assert.doesNotMatch(compSrc, /musicSrc/);
});

test('Zeitwelten: Skyline 2002 ohne später gebaute Hochhäuser, 2026 mit ihnen; keine Smartphones 2002; als Illustration gekennzeichnet', () => {
	const t2002 = towersFor(2002).map((t) => t.id);
	const t2026 = towersFor(2026).map((t) => t.id);
	for (const id of NOT_IN_2002 as readonly string[]) {
		assert.ok(!t2002.includes(id), `${id} nicht 2002`);
		assert.ok(t2026.includes(id), `${id} 2026`);
	}
	for (const id of ['maintower', 'commerzbank', 'messeturm', 'westend', 'trianon', 'eurotower', 'silberturm', 'japan', 'europaturm']) assert.ok(t2002.includes(id), `${id} 2002 vorhanden`);
	assert.ok(t2002.includes('afe') && !t2026.includes('afe'), 'AfE-Turm 2014 gesprengt');
	for (const t of ERA_TOWERS) if (t.built > 2002) assert.ok((NOT_IN_2002 as readonly string[]).includes(t.id), `${t.id} (${t.built}) in NOT_IN_2002`);
	assert.deepEqual([...ERA_OBJECTS[2002]], ['keypad', 'cd', 'crt', 'desktop']);
	assert.ok(!(ERA_OBJECTS[2002] as readonly string[]).includes('smartphone'));
	assert.ok((ERA_OBJECTS[2026] as readonly string[]).includes('smartphone'));
	assert.match(scenesSrc, /ILLUSTRATION · SKYLINE UM 2002, STILISIERT – KEINE ARCHIVAUFNAHME/);
	assert.match(scenesSrc, /ILLUSTRATION · KEINE ARCHIVAUFNAHME/);
	assert.match(scenesSrc, /Verschiedene Jahrgänge, nicht dieselben Personen/);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 70 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.match(script.segments[0].text, /^Ewa, Frankfurt!$/);
	assert.match(JSON.stringify(script), /\{1\.144\|eintausendeinhundertvierundvierzig\}/);
	assert.doesNotMatch(spoken(all), /MoSyD/, '„MoSyD“ nur im Bild');
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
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
		const greet = manifest.segments.find((s) => s.id === 'hook1')!.endMs;
		const info = infoEnd - greet;
		assert.ok(info >= 69000 && info <= 71000, `Information nach der Begrüßung ${info} ms (Auftrag: ≈ 70 s, bevorzugt 69–71 s)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	assert.match(compSrc, /edition: true/);
	const tl = erklaertTimelineFor(JUGEND_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
	assert.ok(tl.durationInFrames >= Math.ceil((manifest.durationMs / 1000) * 30) + 9, 'Nachlauf ≥ 0,3 s nach der Stimme');
});

test('FrankfurtRedNews, Logo, Prüfbögen, Szenenbilder, Infografik, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.doesNotMatch(scenesSrc, /BrandAvatar/);
	assert.match(read(`${dir}FrankfurtErklaertMosydJugendCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#28'/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_MoSyD_Frankfurts_Jugend_2002_vs_2026_07Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_MoSyD_Generationenvergleich_2002_2026');
	assert.equal(cfg.szenenbilder.length, 12);
	const overlay = read(`${dir}FrankfurtErklaertMosydJugendOverlayCheck.tsx`);
	cfg.szenenbilder.forEach((n: string, i: number) => {
		assert.ok(overlay.includes(`name: '${n}'`), `Szenenbild ${n}`);
		assert.ok(overlay.indexOf(`name: '${n}'`) > (i ? overlay.indexOf(`name: '${cfg.szenenbilder[i - 1]}'`) : -1), 'Reihenfolge wie in config');
	});
	// Infografik-PNG = derselbe Videoframe wie die Bilanz-Szene (keine separate Statistikversion)
	assert.match(overlay, /FrankfurtErklaertMosydJugendInfografik: React\.FC = \(\) => <Frame at=\{GENERATION_FRAME\} \/>/);
	assert.match(read(`${dir}visuals/Jugend.tsx`), /VERGLEICH\.map/);
	assert.match(read('../.github/workflows/video-produzieren.yml'), /- FrankfurtErklaertMosydJugend/);
	const root = read('../src/Root.tsx');
	for (const id of ['', '-Cover', '-CoverVorschau', '-OverlayCheck', '-QuellenCheck', '-Szenenbilder', '-Infografik']) assert.match(root, new RegExp(`id="FrankfurtErklaertMosydJugend${id}"`));
	assert.doesNotMatch(root, /DevPreview/);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Quellen mit Seitenzahlen, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(JUGEND_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.equal(SOURCE_LINE.at(-1)?.text, STAND.label);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.heroTop >= L.kickerBottom && L.zusatzTop >= L.heroBottom && L.visualTop >= L.zusatzBottom && L.tagTop >= L.visualBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	for (const line of COVER.big) assert.ok(w(line, L.bigSize) <= L.heroMaxWidth, `Hauptzeile passt: ${line}`);
	assert.ok(w(COVER.zusatz, L.zusatzSize) <= L.heroMaxWidth, 'Zusatzzeile passt');
	// Quellenbericht: alle Kürzel, Seitenzahlen, Abweichungen, „Bewusst NICHT verwendet“
	for (const k of ['HR-1203', 'RF-A', 'RF-B', 'FR-1203', 'FRIZZ', 'JB24']) assert.match(sources, new RegExp(k), `Quelle ${k}`);
	for (const p of ['S. 42', 'S. 56', 'S. 58', 'S. 64', 'S. 71', 'S. 102']) assert.ok(sources.includes(p), `Seitenzahl ${p}`);
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const n of NICHT_VERWENDET) assert.ok(sources.includes(n.split(' ')[0]), `nicht verwendet dokumentiert: ${n}`);
	assert.match(sources, /HTTP 403/);
	assert.match(sources, /DAK/);
	const tags = caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? [];
	assert.equal(tags.length, 5);
	assert.deepEqual(tags, ['#Frankfurt', '#Jugend', '#Studie', '#Nachrichten', '#FYP']);
	assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
	assert.match(caption, /Recherchestand 07\.12\.2026/);
	assert.match(sources, /Recherchestand:?\*{0,2} 07\.12\.2026/);
});

test('Fertige Folgen unverändert: Änderungen nur in #28, neue Bausteine als neue Dateien', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return; // ohne git (z. B. Archiv-Build) nicht prüfbar
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(mosyd-jugend|alkohol-klinikfaelle|abschiebung-zeil|genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur #28 bzw. die neue Folge #29 geändert: ${f}`);
	assert.equal(videos.FrankfurtErklaertEintrachtFanzine.outputName, 'FrankfurtRedNews_Eintracht_Fanzine_SchwarzAufWeiss_Anklage_05Dez2026');
	assert.doesNotMatch(read('../src/videos/frankfurt-erklaert-eintracht-fanzine/scenes/Scenes.tsx'), /EraSkyline|Stats'|PersonGrid100|CompareBars3D/);
});

test('Untertitel: überlange Wörter (z. B. „Gesundheitsbewusstsein“) werden nur in #28 verkleinert, kurze Wörter bleiben gleich groß', async () => {
	const {fitSubtitleFontSize} = await import('../src/components/subtitles/subtitle-fit.ts');
	const maxWidth = 1080 - 64 - 150;
	assert.ok(fitSubtitleFontSize(['Gesundheitsbewusstsein.'], 74, maxWidth) < 74);
	assert.ok(fitSubtitleFontSize(['Gesundheitsbewusstsein.'], 74, maxWidth) >= 52, 'nicht zu klein (Lesbarkeit)');
	assert.equal(fitSubtitleFontSize(['Drogentrendstudie'], 74, maxWidth), 74);
	assert.equal(fitSubtitleFontSize(['im', 'letzten', 'Monat'], 74, maxWidth), 74);
	// jedes Wort des Sprechertexts passt nach der Anpassung geschätzt in die Untertitelbreite
	for (const w of all.split(/\s+/)) {
		const size = fitSubtitleFontSize([w], 74, maxWidth);
		assert.ok(w.length * size * 0.64 + size * 0.26 <= maxWidth, w);
	}
	assert.match(compSrc, /subtitleFit: true/);
	// fertige Folgen ohne Opt-in
	assert.doesNotMatch(read('../src/videos/frankfurt-erklaert-eintracht-fanzine/FrankfurtErklaertEintrachtFanzine.tsx'), /subtitleFit/);
	assert.match(read('../src/formats/frankfurt-erklaert/ErklaertFrame.tsx'), /fitLongWords=\{ep\.subtitleFit \?\? false\}/);
});
