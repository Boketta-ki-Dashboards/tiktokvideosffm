/**
 * #48 FrankfurtErklaertSilvesterBilanz2027 – „Wie verlief Silvester in Frankfurt wirklich?“ (Sa 02.01.2027), 30-Sekunden-Sonderfolge.
 * 484 EINSÄTZE ≠ 490 KRÄFTE ≠ mehr als 1.500 POLIZEIKRÄFTE. Vorjahreswert 446 aus der Branddirektionsmeldung vom 01.01.2027 (nie 555 in der Grafik).
 * Information exakt 30 s (a1 bis cta), gesamt höchstens 35 s.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {blatt} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/visuals/kalender.ts';
import {COVER, SOURCE_LINE, STAND, THUMB, TIKTOK_TITEL} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/content.ts';
import {BILANZ_COVER_LAYOUT as T} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/cover-layout.ts';
import {ARTEN, DATUM, EINSAETZE, HINWEIS, KRAEFTE, POLIZEI} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/data/fakten.ts';
import {pfade, PRUEFPUNKTE} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/fahrten.ts';
import {BILANZ_KEYWORDS, BILANZ_SCENES} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/plan.ts';
import {hoehe} from '../src/videos/frankfurt-erklaert-silvesterbilanz-02jan/visuals/vergleich.ts';
import {checkCamera} from '../src/world/camera/engine.ts';

const ID = 'frankfurt-erklaert-silvesterbilanz-02jan';
const COMP = 'FrankfurtErklaertSilvesterBilanz2027';
const dir = `../src/videos/${ID}/`;
const ref = `../references/${ID}/`;
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const cfg = JSON.parse(read('../config/videos.json'))[COMP];
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}${COMP}.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\u00A0/g, ' ');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id)?.text as string);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/^import .*$/gm, '');
const visible = [all, code(scenesSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const timeline = () => erklaertTimelineFor(BILANZ_SCENES, script, manifest, 30, cfg.maxSeconds);

test('Zahlen: Summen, Differenzen und 8,5 % folgen aus der Branddirektionsbilanz 2027', () => {
	const arten = Object.values(ARTEN);
	assert.equal(arten.reduce((s, a) => s + a.neu, 0), EINSAETZE.neu);
	assert.equal(arten.reduce((s, a) => s + a.alt, 0), EINSAETZE.alt);
	assert.equal(EINSAETZE.neu - EINSAETZE.alt, EINSAETZE.mehr);
	assert.equal(((EINSAETZE.mehr / EINSAETZE.alt) * 100).toFixed(1).replace('.', ','), EINSAETZE.prozent);
	for (const a of arten) assert.equal(Number(a.diff.replace('−', '-')), a.neu - a.alt);
	assert.equal(KRAEFTE.feuerwehr + KRAEFTE.rettungsdienst, KRAEFTE.gesamt);
	assert.deepEqual([POLIZEI.kraefte, POLIZEI.festnahmen], [1500, 8]);
	assert.ok(Math.abs(hoehe(EINSAETZE.neu) / hoehe(EINSAETZE.alt) - EINSAETZE.neu / EINSAETZE.alt) < 1e-9, 'Säulen mit gemeinsamer Nullbasis');
});

test('Redaktion: keine 555 im Bild, Einsätze und Kräfte getrennt, Polizei vorläufig, keine Ursachen, keine echten Videos', () => {
	assert.doesNotMatch(visible, /555|490 Einsätze|484 Kräfte|niemand verletzt|dank|wegen der Verbotszone|44 Tonnen|Gen Z|Demo\b|TikTok-Video/i);
	assert.match(HINWEIS.saeulen, /19–06 UHR/);
	assert.match(HINWEIS.polizei, /VORLÄUFIGE/);
	assert.match(HINWEIS.medien, /KEINE ECHTEN AUFNAHMEN/);
	assert.match(seg('e1'), /^Die Polizei spricht trotz einzelner Angriffe von einer weitgehend friedlichen Nacht\.$/);
	assert.match(seg('f1'), /Laut Polizei/);
	assert.doesNotMatch(code(scenesSrc), /<Img |<OffthreadVideo|staticFile\(/);
	assert.deepEqual([blatt(0), blatt(2)].map((b) => `${b.tag}. ${b.monat} ${b.jahr}`), ['31. DEZEMBER 2026', '31. OKTOBER 2026']);
	assert.deepEqual([DATUM.behauptet, DATUM.tatsaechlich], ['31.12.2026', '31.10.2026']);
	assert.ok(script.segments.findIndex((s: {id: string}) => s.id === 'f1') === script.segments.length - 2, 'Medienhinweis am Ende der Information');
});

test('Ton: Adam 1,20 einmal, geprüfte Begrüßung, Information exakt 30 s, gesamt höchstens 35 s, Pausen ≤ 400 ms', () => {
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	const mp3 = readFileSync(new URL(`../voice-cache/elevenlabs/${ID}/f50850868202c0738f23.mp3`, import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.cta.startMs - byId.a1.startMs, 30000, 'exakt 30 s = 900 Frames');
	assert.equal(cfg.maxSeconds, 35);
	const tl = timeline();
	assert.ok(tl.durationInFrames >= 34 * 30 && tl.durationInFrames <= 35 * 30, `${tl.durationInFrames} Frames`);
	assert.ok((tl.durationInFrames / 30) * 1000 >= byId.cta.endMs + 500, 'Abo-Aufruf endet vor dem Videoende');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|hundert|neunzig|Komma|Rett /, `Untertitel „${c.text}“`);
	assert.ok(manifest.captions.some((c) => c.text.includes('8,5\u00A0Prozent')));
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.doesNotMatch(visible, /Eywa/);
});

test('Szenenplan, Wort-Cues, Kamerafahrten ohne Befund', () => {
	assert.deepEqual(BILANZ_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	const words = manifest.captions.map((c) => c.text.trim().replace(/[.,:;!?„“]/g, '').toLowerCase());
	for (const sc of BILANZ_SCENES) for (const k of BILANZ_KEYWORDS[sc.id]) assert.ok(words.some((w) => w.startsWith(k.replace(/[.,:;!?]/g, '').toLowerCase())), `Cue „${k}“`);
	assert.equal(cfg.welt, 'v2');
	const P = pfade(timeline().scenes);
	for (const k of Object.keys(P) as (keyof typeof P)[]) assert.deepEqual(checkCamera(P[k], PRUEFPUNKTE[k], {}).befunde, [], `Pfad ${k}`);
});

test('Audio Engine V1: sensibel, ohne Schnitt-Whooshes, 6–12 Szenen-Effekte, keine Sirenen, Explosionen oder Funktöne', () => {
	assert.equal(audioEngineForEpisode('#48'), 'v1');
	assert.match(compSrc, /episode: '#48'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	assert.match(compSrc, /sub: 'IN 30 SEKUNDEN', seconds: 30/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)];
	assert.ok(sfx.length >= 6 && sfx.length <= 12, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|riser|atmo\.crowd|explosion|radio)/i);
});

test('Titelbild ohne Rahmen, gleiche Bühne wie der Videoanfang, innerhalb der COVER_ZONE, Exportnamen und Quellenzeile', () => {
	assert.deepEqual([...COVER.zeilen, COVER.sub], ['MEHR EINSÄTZE', 'WENIGER BRÄNDE', 'SILVESTERBILANZ 2026/27']);
	assert.deepEqual([...THUMB.zeilen, THUMB.sub, THUMB.hinweis], ['SO LIEF', 'SILVESTER!', 'EINSÄTZE', 'DIE BILANZ']);
	assert.ok(T.brandTop === 400 && T.metaBottom <= COVER_ZONE.videoBottom && T.thumbBottom <= COVER_ZONE.coreBottom && T.sideMin >= COVER_ZONE.side);
	assert.doesNotMatch(code(scenesSrc), /rahmen/i);
	assert.match(scenesSrc, /export const BilanzCover[\s\S]{0,260}PFADE\.titel\.at\(10\)[\s\S]{0,200}<TitelText thumbnail \/>/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Silvesterbilanz_484Einsaetze_02Jan2027');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Silvesterbilanz_02Jan2027_Thumbnail');
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 34, end: timeline().durationInFrames}).length >= 5);
});

test('Quellenbericht und TikTok-Text: Recherchestand, 555-Erklärung, Titel ≤ 90, Caption 1.600–1.800, genau fünf Hashtags', () => {
	const sources = read(`${ref}sources.md`);
	assert.ok(sources.includes('02.01.2027, 20:09 Uhr') && STAND.includes('02.01.2027, 20:09 Uhr'));
	for (const u of ['6418838', '6419044', 'Bewusst NICHT verwendet', '555', '446']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const [title, caption] = [blocks[1].trim(), blocks[3].trim()];
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90);
	for (const n of [caption.length, [...caption].length]) assert.ok(n >= 1600 && n <= 1800, `Caption ${n} Zeichen`);
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Silvester', '#FrankfurtRedNews', '#FYP']);
	for (const m of ['555 Einsätze', '446', 'nicht eindeutig erklärt', 'vorläufig']) assert.ok(caption.includes(m), m);
});
