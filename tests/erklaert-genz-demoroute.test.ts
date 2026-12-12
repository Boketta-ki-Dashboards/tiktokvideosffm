/**
 * „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“ (FrankfurtErklaertGenZDemoroute, #31, produziert 10.12.2026):
 * alle Angaben „laut Veranstaltungsleitung“ (eigene Anfrage), keine Behördenbestätigung behauptet, fehlende Bestätigung ≠ „nicht angemeldet“,
 * keine Teilnehmerzahlen, kein Halloween-/Generation-Aufbruch-Bezug, keine Mobilisierung, Musik bis 18:30 ≠ offizielles Ende,
 * private Chat-Screenshots nie im Repository, Audio Engine V1, Information ≈ 65 s nach der Begrüßung (Sonderausnahme).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-demoroute-12dez/content.ts';
import {ROUTE_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-demoroute-12dez/cover-layout.ts';
import {
	AUFTAKT,
	BEHOERDEN_CHECK,
	PROGRAMM,
	ROUTE,
	ROUTE_AUSKUNFT,
	SCHREIBWEISE,
	STATUS,
	VERANSTALTUNG,
	ZEITEN,
} from '../src/videos/frankfurt-erklaert-genz-demoroute-12dez/data/fakten.ts';
import {ROUTE_KEYWORDS, ROUTE_SCENES} from '../src/videos/frankfurt-erklaert-genz-demoroute-12dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-demoroute-12dez/';
const ref = '../references/frankfurt-erklaert-genz-demoroute-12dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertGenZDemoroute.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZDemorouteOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZDemoroute;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild, im Ton oder in der Caption erscheinen kann. */
const visible = [all, caption, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, OUTRO, TITEL, VORSCHAU, VERANSTALTUNG, ZEITEN, AUFTAKT, ROUTE, PROGRAMM, STATUS})].join(' ');

test('Dramaturgie: Einstieg, Auftakt, Route Teil 1 + 2, Abschlusskundgebung, Quelle + Dank, Kommentarfrage/Abo-Aufruf', () => {
	assert.deepEqual(ROUTE_SCENES.map((s) => s.id), ['einstieg', 'auftakt', 'route1', 'route2', 'platz', 'quelle', 'outro']);
	assert.deepEqual(ROUTE_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of ROUTE_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const [scene, words] of Object.entries(ROUTE_KEYWORDS)) {
		const spec = ROUTE_SCENES.find((s) => s.id === scene);
		assert.ok(spec, `Szene ${scene}`);
		const text = spec.segmentIds.map(seg).join(' ');
		for (const w of words) assert.ok(text.includes(w), `Schlüsselwort „${w}“ in ${scene}`);
	}
	assert.equal(seg('cta'), 'Sollen wir euch auch am Samstag über die weiteren Entwicklungen in Frankfurt auf dem Laufenden halten? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!');
});

test('Redaktion: alles laut Veranstaltungsleitung, keine Behördenbestätigung behauptet, keine Zahlen/Mobilisierung/Halloween', () => {
	assert.match(seg('a2'), /Veranstaltungsleitung .* auf direkte Anfrage geschrieben/);
	assert.match(seg('b1'), /laut Veranstaltungsleitung/);
	assert.match(seg('e1'), /laut Veranstaltungsleitung/);
	assert.match(seg('f1'), /direkt von der Anmelderin/);
	assert.match(seg('f2'), /Bestätigung der Behörden liegt uns bislang nicht vor/);
	assert.match(STATUS.hinweis, /nicht „nicht angemeldet“/);
	assert.match(seg('c3'), /schematisch/);
	assert.match(seg('b2'), /soll/);
	// Route: alle genannten Punkte in der Reihenfolge der Auskunft
	let pos = -1;
	for (const p of ROUTE_AUSKUNFT) {
		const i = all.indexOf(p.replace('Alte Oper', 'Oper'), pos + 1);
		assert.ok(i > pos, `Route in Reihenfolge: ${p}`);
		pos = i;
	}
	assert.equal(ROUTE[0].id, 'start');
	assert.equal(ROUTE.at(-1)?.id, 'ziel');
	assert.equal(SCHREIBWEISE.auskunft, 'Eschersheimer Tor');
	assert.match(sources, /Eschersheimer Tor/);
	// Musik ≠ Ende, keine Ankunftszeit
	assert.doesNotMatch(visible, /Ende (um|gegen) 18|endet um|Ankunft (um|gegen)/i);
	// keine Teilnehmerzahlen, keine Mobilisierung, kein Halloween/Generation Aufbruch, keine Exklusivität
	assert.doesNotMatch(visible, /Teilnehm\w* (erwartet|angemeldet)|\d[\d.]* (Teilnehm|Menschen|Personen) erwartet|bis zu \d/i);
	assert.doesNotMatch(visible, /Halloween|Generation Aufbruch|31\. Oktober|20\. November/);
	assert.doesNotMatch(visible, /kommt (alle|vorbei)|seid dabei|macht mit|exklusiv/i);
	// Dank nur für die Auskunft
	assert.match(seg('f3'), /Vielen Dank an die Veranstaltungsleitung für die ausführliche Auskunft/);
	assert.equal(VERANSTALTUNG.handle, '@beagegenrechts');
	assert.ok(BEHOERDEN_CHECK.length >= 3);
	for (const b of BEHOERDEN_CHECK) assert.ok(sources.includes(b.ergebnis.slice(0, 20)), `Behördenprüfung im Quellenbericht: ${b.stelle}`);
});

test('Private Chat-Screenshots nie im Repository, nie im Video', () => {
	const files = execFileSync('git', ['ls-files'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'}).split('\n');
	for (const f of files) {
		if (/genz-demoroute/.test(f)) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i, `kein Bild in der Folge: ${f}`);
	}
	for (const f of readdirSync(new URL(ref, import.meta.url))) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i);
	assert.doesNotMatch(scenesSrc, /<Img|staticFile\(['"][^'"]*\.(jpe?g|png)/);
});

test('Sprechertext: Adam kurzformat-60, Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 65 s nach der Begrüßung, Timeline ≤ 75 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.doesNotMatch(all, /Eywa/);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe);
	assert.equal(script.maxPauseMs, 400);
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.ok(byId.f3.endMs <= cfg.infoMaxSeconds * 1000, `Informationsteil ${byId.f3.endMs} ms`);
	if (isAdam) {
		const info = (byId.cta.startMs - byId.hook1.endMs) / 1000;
		assert.ok(info >= 63 && info <= 66.5, `Information nach der Begrüßung ${info.toFixed(2)} s ≈ 65 s`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(ROUTE_SCENES, script, manifest, 30, cfg.maxSeconds, false);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
	assert.doesNotMatch(compSrc, /edition: true/);
});

test('Audio Engine V1: #31 nicht in der Legacy-Liste, dezente Akzente über den Katalog', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#31'));
	assert.equal(audioEngineForEpisode('#31'), 'v1');
	assert.match(compSrc, /episode: '#31'/);
	assert.match(compSrc, /name: 'atmo\.city'/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z]+)"(?: variant="([a-z]+)")?/g)].map((m) => `${m[1]}.${m[2] ?? ''}`);
	assert.ok(sfx.length >= 8 && sfx.length <= 24, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^(whoosh|paper|news|data|map|reveal)\./, `nur dezente Familien: ${s}`);
	assert.doesNotMatch(scenesSrc, /name="(riser|crowd|siren|boom|stamp|impact)"|variant="(deep|stamp)"/);
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Name, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_FFM_Demoroute_12Dezember_Veranstalterauskunft_10Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_FFM_Veranstalterangaben_12Dez2026');
	assert.equal(cfg.szenenbilder.length, 10);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	// Titelbild
	assert.deepEqual([...COVER.big], ['DIE NEUE', 'DEMOROUTE', 'STEHT!']);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.line1Top, L.line1Bottom, L.heroTop, L.heroBottom, L.line3Top, L.line3Bottom, L.dateTop, L.dateBottom, L.viewTop, L.viewBottom, L.sourceTop, L.sourceBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * L.sideMin;
	assert.ok(w(COVER.big[0], L.line1Size) <= max);
	assert.ok(w(COVER.big[1], L.heroSize) <= max, 'DEMOROUTE passt');
	assert.ok(w(COVER.big[2], L.line3Size) <= max);
	assert.ok(w(COVER.kicker, L.kickerSize) <= max);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Quellenzeile im PNG passt');
	// Quellenzeile
	const tl = erklaertTimelineFor(ROUTE_SCENES, script, manifest, 30, cfg.maxSeconds, false);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang: ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 8);
	assert.equal(SOURCE_LINE.at(-1)?.text, STAND.label);
	// Kennzeichnung
	assert.match(scenesSrc, /ILLUSTRATION · STILISIERT/);
	assert.match(scenesSrc, /SCHEMATISCH/);
	assert.match(scenesSrc, /© OpenStreetMap-Mitwirkende/);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
});

test('Quellenbericht und Caption: Recherchestand, genau fünf Hashtags, keine Links', () => {
	assert.match(sources, /Recherchestand:?\*{0,2} 10\.12\.2026/);
	assert.match(sources, /Bewusst NICHT verwendet/);
	const tags = caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? [];
	assert.equal(tags.length, 5);
	assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
	assert.match(caption, /Veranstaltungsleitung/);
	assert.doesNotMatch(caption, /Halloween|Teilnehmer|kommt alle/i);
});

test('Fertige Folgen unverändert: Änderungen nur in #31', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur #31 bzw. die neue Folge #32 geändert: ${f}`);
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
