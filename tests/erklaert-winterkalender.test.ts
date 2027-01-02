/**
 * #37 FrankfurtErklaertWinterkalender2026 – „Frankfurts Winterkalender 2026 – Was du in den letzten zwei Wochen 2026 noch in Frankfurt
 * machen solltest“ (Veröffentlichung Do 17.12.2026). Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Kalenderübersicht:
 * Marktende 22.12. ≠ Projektion bis 24.12. · Stadtgeläute 24.12., 17–17:30 Uhr, 50 Glocken / 10 Kirchen, Bürgerglocke → Gloriosa ·
 * zwei MÖGLICHE Hörorte (kein „bester“) · DFF = Ausstellungen, nicht Kinoprogramm · Winterlichter 27.–30.12. = unser Vorschlag, keine Preise,
 * keine Ticketgarantie · kein Originalton · keine sichtbare Folgennummer · Begrüßung ohne Komma (Ausnahme nur für diese Folge) ·
 * Information exakt 60 s (a1 → Kommentarfrage).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-winterkalender-17dez/content.ts';
import {WINTER_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-winterkalender-17dez/cover-layout.ts';
import {DFF, GELAEUT, HOERORTE, KALENDER, KIRCHEN, MARKT, STAND, TIPPS, WINTERLICHTER} from '../src/videos/frankfurt-erklaert-winterkalender-17dez/data/fakten.ts';
import {WINTER_KEYWORDS, WINTER_SCENES} from '../src/videos/frankfurt-erklaert-winterkalender-17dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-winterkalender-17dez/';
const ref = '../references/frankfurt-erklaert-winterkalender-17dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertWinterkalender2026.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertWinterkalender2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertWinterkalender2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, TIPPS, MARKT, KALENDER, GELAEUT, DFF, WINTERLICHTER})].join(' ');
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Kalender → Markt → Adventskalender → Geläut (Uhr, Kirchen, Hörorte) → DFF → Winterlichter → Kalender komplett → Abo', () => {
	assert.deepEqual(
		WINTER_SCENES.map((s) => s.id),
		['einstieg', 'markt', 'museum', 'gelaeut', 'kirchen', 'hoerorte', 'dff', 'winterlichter', 'fazit', 'outro'],
	);
	assert.deepEqual(WINTER_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of WINTER_SCENES) assert.ok((WINTER_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	// vier Tipps chronologisch
	assert.deepEqual(TIPPS.map((t) => t.id), ['markt', 'gelaeut', 'dff', 'winterlichter']);
	assert.deepEqual(TIPPS.map((t) => t.datum), ['BIS 22.12.', '24.12.', '25.–26.12.', '27.–30.12.']);
	// Geläut bekommt den meisten Raum (drei Szenen)
	const tl = erklaertTimelineFor(WINTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	const len = (ids: string[]) => tl.scenes.filter((s) => ids.includes(s.id)).reduce((a, s) => a + s.durationInFrames, 0);
	const g = len(['gelaeut', 'kirchen', 'hoerorte']);
	for (const other of [['markt', 'museum'], ['dff'], ['winterlichter']]) assert.ok(g > len(other), `Geläut ${g} > ${other.join('+')} ${len(other)}`);
});

test('Redaktion: Termine getrennt, Geläut belegt, mögliche Hörorte, DFF-Ausstellungen, Besuchstipp, keine Preise/Garantien', () => {
	assert.equal(MARKT.ende, '22.12.');
	assert.match(KALENDER.bis, /24\.12\./, 'Projektion hat ihr eigenes Enddatum');
	assert.deepEqual([...KALENDER.zeiten], ['17:05', '18:05', '19:05', '20:05', '21:05']);
	assert.match(seg('b1'), /22\. Dezember/);
	assert.doesNotMatch(all, /alle (Stadtteil)?märkte/i);
	// Stadtgeläute
	assert.equal(KIRCHEN.length, GELAEUT.kirchen);
	assert.equal(KIRCHEN.reduce((s, k) => s + k.glocken, 0), GELAEUT.glocken, 'Summe der Glocken = 50');
	assert.match(seg('c2'), /17 Uhr bis 17:30 Uhr erklingen 50 Glocken aus 10 Innenstadtkirchen/);
	assert.match(seg('c3'), /Bürgerglocke der Paulskirche macht den Anfang, die Gloriosa im Kaiserdom den Abschluss/);
	assert.match(seg('c4'), /zum Beispiel am Paulsplatz oder auf dem Eisernen Steg/);
	assert.deepEqual(HOERORTE.map((h) => h.name), ['PAULSPLATZ', 'EISERNER STEG']);
	assert.doesNotMatch(visible, /beste[nr]? (Ort|Platz|Hörort)|optimal(e|er)? (Ort|Akustik)/i);
	assert.match(code(scenesSrc), /KEIN ORIGINALTON/);
	assert.match(code(scenesSrc), /NICHT DIE ORIGINALPROJEKTION/);
	// DFF
	assert.equal(DFF.zeit, '11:00–18:00 UHR');
	assert.match(seg('d1'), /Ausstellungen im DFF/);
	assert.match(code(scenesSrc), /NICHT DAS KINOPROGRAMM/);
	// Winterlichter
	assert.match(seg('e1'), /etwa vom 27\. bis 30\. Dezember/);
	assert.equal(WINTERLICHTER.tippLabel, 'UNSER BESUCHSTIPP');
	assert.match(seg('e5'), /Heiligabend und Silvester bleibt geschlossen/);
	assert.deepEqual(WINTERLICHTER.einlassFenster.map((f) => f.text), ['16–17 Uhr', '17:30–18:30 Uhr', '19–20 Uhr']);
	const ohneImporte = visible.replace(/^import .*$/gm, '').replace(/keine Preise/g, '');
	assert.doesNotMatch(ohneImporte, /€|\bEuro\b|Preis|garantiert|ausverkauft|Restkarten/i, 'keine Preise, keine Verfügbarkeitsaussagen');
	assert.doesNotMatch(visible, /Countdown|noch \d+ Tage/i);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), Begrüßung „Ewa Frankfurt!“ ohne Komma, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!', 'gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertWinterkalender2026'), 'Ausnahme gilt für #37');
	assert.equal(brandIntro.anzeigeOhneKomma.text, 'Ewa Frankfurt!');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1, 'Begrüßung genau einmal');
	assert.doesNotMatch(all, /Eywa/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(script.maxPauseMs, 400);
	if (isAdam) {
		const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
		const info = byId.q1.startMs - byId.a1.startMs;
		assert.equal(info, 60000, `Information ${info} ms (Auftrag: exakt 60 s = 1.800 Frames)`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
		for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|\.\./, `Untertitel „${c.text}“`);
		assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	}
	const tl = erklaertTimelineFor(WINTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #37 nicht Legacy, nicht sensibel, 8–20 Szenen-Effekte, kein vorgetäuschter Glockenklang', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#37'));
	assert.equal(audioEngineForEpisode('#37'), 'v1');
	assert.match(compSrc, /episode: '#37'/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 20, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc, /name="(bell|glocke|chime|sparkle|siren|impact\.deep|atmo\.crowd)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Winterkalender_LetzteZweiWochen_17Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Winterkalender_17Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Winterkalender_17Dez2026_KALENDERUEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 10);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/, 'Serien-Badge ohne „#37“');
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb, /#\d|Folge/, 'keine Folgennummer');
	assert.doesNotMatch(overlay, /TITLE = '#/);
	const order = [L.brandTop, L.brandBottom, L.grossTop, L.grossBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.kartenTop, L.kartenBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.66;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.gross, L.grossSize], [COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Themenzeile im PNG passt');
	const tl = erklaertTimelineFor(WINTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(['"](?!brand)/, 'keine Fotos/Screenshots');
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, Quellen, TikTok-Text', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['visitfrankfurt.travel', 'dff.film', 'palmengarten.de', 't-online.de']) assert.ok(sources.includes(u), u);
	if (hasTiktok) {
		const text = read(`${ref}tiktok-text.md`);
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = (blocks[3] ?? '').trim();
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.ok([...caption].length >= 3800 && [...caption].length <= 3950, `Caption ${[...caption].length} Zeichen`);
		assert.ok(caption.startsWith('Ewa Frankfurt!'));
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Weihnachten', '#Winterlichter', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\.|€|Eywa/);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #37', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-winterkalender-17dez/, `nur #37 geändert: ${f}`);
});
