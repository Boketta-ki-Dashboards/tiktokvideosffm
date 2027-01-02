/**
 * #38 FrankfurtErklaertWeekend19Dez2026 – „Was geht am Wochenende in Frankfurt?“ (Veröffentlichung Sa 19.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Wochenendübersicht:
 * Sa 19.12. hr3 Weihnachtssingen (Einlass 16, Beginn 18, Preise nach Kategorie, Preisliste ≠ Verfügbarkeit, Kombiticket aktivieren) ·
 * So 20.12. VirusMusikRadio-Jahresshow (Landungsbrücken, Gutleutstraße 294, 7 Acts / 2 Bühnen, Radio ab 19 ≠ Bühne 19:30, Eintritt frei ≠ Platzgarantie) ·
 * Freitagsspiel (18.12.) vorbei → weder im Ton noch im Bild · keine Weihnachtsmärkte/Jahresendtipps · keine sichtbare Folgennummer ·
 * Begrüßung ohne Komma · Information exakt 60 s (a1 → Kommentarfrage).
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
import {COVER, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-weekend-19dez/content.ts';
import {WEEKEND_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-weekend-19dez/cover-layout.ts';
import {SAMSTAG, SONNTAG, STAND, TAGE} from '../src/videos/frankfurt-erklaert-weekend-19dez/data/fakten.ts';
import {WEEKEND_KEYWORDS, WEEKEND_SCENES} from '../src/videos/frankfurt-erklaert-weekend-19dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-weekend-19dez/';
const ref = '../references/frankfurt-erklaert-weekend-19dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const visualsSrc = read(`${dir}visuals/Weekend.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertWeekend19Dez2026.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertWeekend19Dez2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertWeekend19Dez2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const visible = [all, code(scenesSrc), code(visualsSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, SAMSTAG, SONNTAG, TAGE})].join(' ').replace(/(wordFrame|cue)\(cues, '[^']*'/g, '');
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Wochenendkalender → Samstag (Stadion, Konzert, Zeiten, Preise, Kombiticket) → Sonntag (Gutleut, Bühnen, Zeiten, frei, Radio) → Übersicht → Abo', () => {
	assert.deepEqual(
		WEEKEND_SCENES.map((s) => s.id),
		['einstieg', 'stadion', 'konzert', 'zeiten', 'tickets', 'kombi', 'gutleut', 'buehnen', 'zeitenSo', 'frei', 'radio', 'fazit', 'outro'],
	);
	assert.deepEqual(WEEKEND_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of WEEKEND_SCENES) assert.ok((WEEKEND_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	assert.deepEqual(TAGE.map((t) => t.datum), ['19.12.', '20.12.'], 'nur noch bevorstehende Tage, chronologisch');
	assert.match(seg('a2'), /einer sogar mit freiem Eintritt/, 'kostenlose Sonntagsshow schon im Hook');
});

test('Redaktion: Samstag/Sonntag vollständig, Preise nach Kategorie, Preisliste ≠ Verfügbarkeit, Eintritt frei ≠ Platzgarantie, Radio ≠ Bühne', () => {
	// Samstag
	assert.equal(SAMSTAG.einlass, '16:00');
	assert.equal(SAMSTAG.beginn, '18:00');
	assert.match(seg('b1'), /Samstag .*Deutsche Bank Park/);
	assert.match(seg('b3'), /Einlass ist ab 16 Uhr, los geht's um 18 Uhr/);
	assert.match(seg('b4'), /^Laut Preisliste kostet der Oberrang für Erwachsene 19,90 Euro, Jugendliche von 12 bis 17 zahlen 17,90/);
	assert.deepEqual(SAMSTAG.preise.map((p) => [p.rang, p.vollzahler, p.jugend]), [['Oberrang', '19,90 €', '17,90 €'], ['Unterrang', '24,90 €', '17,90 €']]);
	assert.match(seg('b5'), /Verfügbarkeit .*Kombiticket .*vor der Fahrt/);
	assert.equal(SAMSTAG.musiker, 500);
	assert.match(seg('b2'), /rund 500 Musikern von The Grand Jam/);
	// Sonntag
	assert.equal(SONNTAG.adresse, 'Gutleutstraße 294');
	assert.equal(SONNTAG.acts.length, 7);
	assert.equal(SONNTAG.buehnen, 2);
	assert.equal(SONNTAG.radio, '19:00');
	assert.equal(SONNTAG.buehne, '19:30');
	assert.match(seg('c2'), /Landungsbrücken, Gutleutstraße 294/);
	assert.match(seg('c3'), /Sieben Bands und Solo-Acts auf zwei Bühnen/);
	assert.match(seg('c4'), /Radioübertragung starten um 19 Uhr, die Bühnenshow um halb acht/);
	assert.match(seg('c5'), /Eintritt ist frei – freie Plätze sind allerdings nicht garantiert/);
	assert.match(code(scenesSrc), /keineGarantie|Keine Platzgarantie/);
	// Verbote
	assert.doesNotMatch(visible, /Freitag|Brentanobad|Freiburg|Frauen-Bundesliga/i, 'Freitagsspiel vorbei – nicht empfohlen');
	assert.doesNotMatch(visible, /Weihnachtsm(a|ä)rkt|Palmengarten|Winterlichter|Stadtgeläute|\bDFF\b|Silvester|Jahresende/i, 'keine Jahresend-/Marktpassagen');
	assert.doesNotMatch(visible.replace(/keine Aussage über Restkarten/g, ''), /ausverkauft|Restkarten|noch Tickets|letzte (Karten|Tickets)|schnell sein/i, 'keine Verfügbarkeitsaussage');
	assert.doesNotMatch(visible.replace(/nicht garantiert|Platzgarantie|Verfügbarkeit nicht garantiert/g, ''), /garantiert/i);
	assert.doesNotMatch(visible, /ab 17,90/, 'nie „ab 17,90 €“ ohne Kategorie');
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), Begrüßung „Ewa Frankfurt!“ ohne Komma, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!', 'gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertWeekend19Dez2026'));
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
	const tl = erklaertTimelineFor(WEEKEND_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #38 nicht Legacy, nicht sensibel, 8–20 Szenen-Effekte, keine Konzert-/Publikumsgeräusche als Originalton', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#38'));
	assert.equal(audioEngineForEpisode('#38'), 'v1');
	assert.match(compSrc, /episode: '#38'/);
	assert.match(compSrc, /cuts: false/);
	assert.doesNotMatch(compSrc, /sensitive: true/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 20, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc, /name="(bell|glocke|siren|impact\.deep|atmo\.crowd|atmo\.murmur)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Wochenendtipps_19bis20Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Wochenendtipps_19bis20Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Wochenendtipps_19bis20Dez2026_UEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 12);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/, 'Serien-Badge ohne „#38“');
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb, /#\d|Folge/, 'keine Folgennummer');
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.kartenTop, L.kartenBottom, L.freiTop, L.freiBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.66;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Themenzeile im PNG passt');
	const tl = erklaertTimelineFor(WEEKEND_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(code(scenesSrc), /OpenStreetMap-Mitwirkende|QUELLEN\.osm/, 'OSM-Hinweis auf der Karte');
	assert.match(code(scenesSrc), /ILLUSTRATION/);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(['"](?!brand)/, 'keine Fotos/Pressebilder/Screenshots');
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, Quellen, TikTok-Text', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['deutschebankpark.de', 'milchsackfabrik.de', 'landungsbruecken.org', 'radiox.de']) assert.ok(sources.includes(u), u);
	assert.match(sources, /Freitag/, 'Weglassen des Freitagsspiels begründet');
	if (hasTiktok) {
		const text = read(`${ref}tiktok-text.md`);
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = (blocks[3] ?? '').trim();
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.ok([...caption].length >= 3800 && [...caption].length <= 3950, `Caption ${[...caption].length} Zeichen`);
		assert.ok(caption.startsWith('Ewa Frankfurt!'));
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Wochenende', '#LiveMusik', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\.|Eywa|ausverkauft|Restkarten|Freitag/);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #38', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-weekend-19dez/, `nur #38 geändert: ${f}`);
});
