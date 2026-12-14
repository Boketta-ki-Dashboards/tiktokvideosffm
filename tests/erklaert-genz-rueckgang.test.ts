/**
 * #34 FrankfurtErklaertGenZRueckgang – „Gen Z regelt – warum kommen immer weniger Menschen?“ (Veröffentlichung Mo 14.12.2026).
 * Eine Datenquelle (data/verlauf.ts) für Ton, Zeitachse, Karte, Titelbild und Infografik:
 * Frankfurt = getrennte Versammlungen je Tag, keine Verlaufslinie, keine Summe · Leipzig = einzige Drei-Tage-Reihe derselben Behörde, Prozent nur
 * als eigene Rechnung · München ohne Prozentwert · Ursachen gleichrangig als DOKUMENTIERT / FACHLICHE EINSCHÄTZUNG / MÖGLICHER EINFLUSS, keine Anteile ·
 * keine Pauschalurteile · Audio Engine V1 (sensibel) · Information 76,0 s nach der Begrüßung (lange Sonderausgabe, Grenze 80 s Information / 86 s gesamt).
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
import {COVER, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/content.ts';
import {RUECKGANG_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/cover-layout.ts';
import {
	FRANKFURT,
	KATEGORIE_FARBE,
	LEIPZIG,
	leipzigNovDez,
	leipzigRueckgang,
	MUENCHEN,
	STAND,
	THEMEN,
	URSACHEN,
	ZITATE,
} from '../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/data/verlauf.ts';
import {RUECKGANG_KEYWORDS, RUECKGANG_SCENES} from '../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/';
const ref = '../references/frankfurt-erklaert-genz-rueckgang-14dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertGenZRueckgang.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZRueckgangOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZRueckgang;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild oder im Ton erscheinen kann. */
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, FRANKFURT, LEIPZIG, MUENCHEN, URSACHEN, ZITATE, THEMEN})].join(' ');
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Ausgangslage → Frankfurt → Leipzig/München → vier Ursachen-Abschnitte → Einordnung → Abo-Aufruf', () => {
	assert.deepEqual(
		RUECKGANG_SCENES.map((s) => s.id),
		['einstieg', 'frankfurt', 'staedte', 'bilder', 'organisation', 'sicherheit', 'wetter', 'fazit', 'outro'],
	);
	const ids = RUECKGANG_SCENES.flatMap((s) => s.segmentIds);
	assert.deepEqual(ids, script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene zugeordnet');
	for (const [scene, words] of Object.entries(RUECKGANG_KEYWORDS)) {
		const text = RUECKGANG_SCENES.find((s) => s.id === scene)!.segmentIds.map(seg).join(' ');
		for (const w of words) assert.ok(text.includes(w), `Schlüsselwort „${w}“ in Szene ${scene}`);
	}
	// mindestens ≈ 40 % der Information für Ursachen und Einordnung (Auftrag)
	if (isAdam) {
		const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
		const info = byId.cta.startMs - byId.hook1.endMs;
		const ursachen = byId.cta.startMs - byId.d1.startMs;
		assert.ok(ursachen / info >= 0.4, `Ursachen + Einordnung ${(100 * ursachen / info).toFixed(1)} %`);
	}
});

test('Frankfurt: getrennte Versammlungen, keine Verlaufslinie, keine Summe, Werft ≠ ganz Frankfurt', () => {
	assert.deepEqual(FRANKFURT.map((t) => t.datum), ['31.10.2026', '20.11.2026', '12.12.2026']);
	assert.equal(FRANKFURT[1].versammlungen.length, 2);
	assert.equal(FRANKFURT[2].versammlungen.length, 2);
	for (const t of FRANKFURT) for (const v of t.versammlungen) assert.ok(v.gemeldet && v.gemeldet.urheber.length > 3, `${v.id}: Zahl mit Urheber`);
	const werft = FRANKFURT[1].versammlungen[0];
	assert.equal(werft.vorab?.art, 'angemeldet');
	assert.equal(werft.gemeldet?.wert, 30);
	// nie „nur 30 in ganz Frankfurt“, keine Summe 460, keine Frankfurter Verlaufslinie
	assert.doesNotMatch(visible, /ganz Frankfurt|in Frankfurt nur|\b460\b|insgesamt rund/i);
	assert.doesNotMatch(scenesSrc, /TrendLine|polyline/);
	assert.match(visible, /NICHT ADDIERBAR/);
	assert.match(visible, /KEINE VERLAUFSLINIE/);
	assert.match(seg('b4'), /Zusammenzählen geht nicht/);
	// 12.12.: Zuordnung strittig, nicht automatisch Gen Z
	for (const v of FRANKFURT[2].versammlungen) assert.ok(v.strittig, `${v.id} als strittig gekennzeichnet`);
	assert.match(FRANKFURT[2].versammlungen[1].zuordnung, /nicht eindeutig/);
	// der ursprünglich diskutierte 14.11. erscheint nicht als Protesttag
	assert.doesNotMatch(visible, /14\.11\.|14\. November/);
});

test('Leipzig: drei Polizeizahlen, eigene Rechnung, Hinweis auf Zeitpunkte; München ohne Prozentwert', () => {
	assert.deepEqual(LEIPZIG.map((l) => l.wert), [7000, 2500, 2300]);
	assert.equal(Math.round(leipzigRueckgang() * 1000) / 10, 67.1);
	assert.equal(Math.round(leipzigNovDez() * 100), 8);
	assert.match(seg('c2'), /zwei Drittel/);
	assert.match(scenesSrc, /EIGENE RECHNUNG/);
	assert.match(visible, /unterschiedliche Zeitpunkte/);
	assert.deepEqual(MUENCHEN.map((m) => m.text), ['BIS ZU 5.000', 'RUND 500']);
	assert.match(seg('c3'), /bis zu fünftausend|bis zu 5\.000/);
	assert.match(scenesSrc, /Kein Prozentwert: Spitzenwert ≠ Zählung/);
	assert.doesNotMatch([all, code(contentSrc), JSON.stringify(MUENCHEN)].join(' '), /\b(88|89|90|87[,.]5) ?%/);
	assert.doesNotMatch(scenesSrc, /muenchenRueckgang|5000 - 500/);
	// gleiche Skala, Basis 0
	assert.match(scenesSrc, /export const STADT_SKALA = \{max: 7000, hoehe: 170\}/);
	assert.match(scenesSrc, /export const ACHSE_SKALA = \{max: 8000, hoehe: 150\}/);
	// Hamburg und Köln sind nicht Teil der Analyse (kein vergleichbarer Halloween-Wert bzw. Quelle nicht abrufbar)
	assert.doesNotMatch(code(scenesSrc) + all, /Köln|Koeln/);
});

test('Ursachen: gleichrangig, gekennzeichnet, keine Anteile, keine Pauschalurteile', () => {
	assert.equal(URSACHEN.length, 5);
	for (const u of URSACHEN) {
		assert.ok(u.kategorie in KATEGORIE_FARBE, `${u.id}: Kategorie`);
		assert.doesNotMatch(`${u.titel} ${u.kern}`, /\d+ ?%/, `${u.id}: keine Prozentangabe`);
	}
	assert.deepEqual(new Set(URSACHEN.map((u) => u.kategorie)), new Set(['DOKUMENTIERT', 'FACHLICHE EINSCHÄTZUNG', 'MÖGLICHER EINFLUSS']));
	assert.match(seg('h1'), /nicht belegt/);
	assert.match(seg('h2'), /nicht automatisch weniger Sorgen/);
	assert.match(visible, /NICHT BELEGT/);
	assert.match(visible, /WIRKUNG NICHT GEMESSEN/);
	assert.doesNotMatch(visible, /gescheitert|ist tot|Bewegung tot|niemand interessiert|Polizei ist schuld|alles zerstört|Interesse verloren/i);
	assert.doesNotMatch(scenesSrc, /PieChart|Kreisdiagramm|<circle[^>]*strokeDasharray=\{`\$\{[^}]*\* ?Math\.PI/);
	// Zitate wörtlich wie im Quellenbericht
	for (const z of [ZITATE.zickSchaden.text, ZITATE.zickZweimal.text, ZITATE.kolleck.text, ZITATE.linke.text, ZITATE.innenbehoerde.text]) assert.ok(sources.includes(z), `Zitat belegt: ${z}`);
	assert.match(scenesSrc, /falsch, ihnen pauschal die Verantwortung für die Ausschreitungen zuzuschreiben/);
	assert.ok(sources.includes('pauschal die Verantwortung für die Ausschreitungen zuzuschreiben'));
	// beide Perspektiven gleich gebaut (gleiche Komponente, gleiche Farbe)
	assert.equal((scenesSrc.match(/<Perspektive side=/g) ?? []).length, 2);
	// Themen: sechs Themen der Website, gleich groß
	assert.equal(THEMEN.length, 6);
	assert.match(read('../references/frankfurt-erklaert-20nov-bundesweit/sources.md'), /Was wir fordern/);
	// keine Gewalt-Rekonstruktion
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG · KEINE ECHTEN BILDER/);
	assert.doesNotMatch(scenesSrc, /<Img|staticFile\(['"][^'"]*\.(jpe?g|png)/);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), Ewa→Eywa, Pausen ≤ 400 ms, Information 76 s, lange Sonderausgabe', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(voice.voice_settings?.speed ?? voice.settings?.speed ?? 1.16, 1.16, 'config/voice.json unverändert (Profil setzt 1,20)');
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!', 'feste Begrüßung (config/brand-intro.json, Korrektur 14.12.)');
	assert.doesNotMatch(all, /Bras und Schwestern/);
	assert.match(applyAussprache(seg('hook1'), ausspracheFor(voice, script.videoId)), /^\{Ewa\|Eywa\}/);
	assert.doesNotMatch(all, /Eywa|Gen Z|Gen-Z/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.equal(cfg.maxSeconds, FORMAT.longEditionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.longEditionInfoMaxSeconds);
	assert.ok(cfg.sonderausgabeLang && !cfg.sonderausgabe && !cfg.sonderausnahme);
	assert.match(compSrc, /edition: 'lang'/);
	assert.equal(script.maxPauseMs, 400);
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	if (isAdam) {
		const info = (byId.cta.startMs - byId.hook1.endMs) / 1000;
		assert.ok(Math.abs(info - 76) <= 0.05, `Information nach der Begrüßung ${info.toFixed(2)} s = 76 s`);
		assert.ok(info >= 70 && info <= 80, 'im Auftragsrahmen 70–80 s');
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(RUECKGANG_SCENES, script, manifest, 30, cfg.maxSeconds, 'lang');
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
	// Zeitbezug: Analyse am 14.12., Samstag = 12.12.
	assert.match(seg('b3'), /^Am Samstag/);
	assert.doesNotMatch(all, /\b(heute|morgen)\b/i);
});

test('Audio Engine V1: #34 nicht Legacy, sensibel, dezente Akzente, keine Alarm-/Gewaltgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#34'));
	assert.equal(audioEngineForEpisode('#34'), 'v1');
	assert.match(compSrc, /episode: '#34'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 28, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^(whoosh|paper|page|headline|document|number|graph|compare|impact|map|reveal|notify|stamp)\./, `nur dezente Familien: ${s}`);
	assert.doesNotMatch(scenesSrc, /name="(riser|crowd|siren|boom|foley|impact\.deep|atmo\.crowd)/);
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	// Lauf #168 (Korrektur der Begrüßung): Video mit „_Final“, Titelbild/Prüfbögen behalten ihren Namen.
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_Teilnehmerrueckgang_Ursachen_14Dez2026_Final');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_GenZ_Teilnehmerrueckgang_Ursachen_14Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_Teilnehmerrueckgang_Uebersicht_14Dez2026');
	assert.equal(cfg.szenenbilder.length, 12);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	assert.equal(VORSCHAU, 'GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?');
	assert.deepEqual([...COVER.big], ['WARUM KOMMEN', 'IMMER WENIGER?']);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.heroTop, L.heroBottom, L.line3Top, L.line3Bottom, L.dateTop, L.dateBottom, L.viewTop, L.viewBottom, L.sourceTop, L.sourceBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * (L.sideMin - 60);
	assert.ok(w(COVER.big[0], L.heroSize) <= max, `${COVER.big[0]} passt`);
	assert.ok(w(COVER.big[1], L.line3Size) <= max, `${COVER.big[1]} passt`);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Standzeile im PNG passt');
	const tl = erklaertTimelineFor(RUECKGANG_SCENES, script, manifest, 30, cfg.maxSeconds, 'lang');
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
	assert.match(scenesSrc, /ILLUSTRATION · STILISIERT/);
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, nicht abrufbare Quellen offen benannt', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /nicht umgangen/i);
	for (const u of ['medienservice.sachsen.de', 'zdfheute.de', 'taz.de']) assert.ok(sources.includes(u), u);
	if (hasTiktok) {
		const text = read(`${ref}tiktok-text.md`);
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = blocks[3] ?? '';
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.ok(caption.length <= 3980 && [...caption].length <= 3980, `Caption ${[...caption].length} Zeichen (UTF-16 ${caption.length})`);
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#GenZ', '#Deutschland', '#FrankfurtRedNews', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\./);
		assert.doesNotMatch(caption, /gescheitert|ist tot|kommt alle/i);
	}
});

test('Private Chat-Screenshots und Fotos nie im Repository', () => {
	const files = execFileSync('git', ['ls-files', '--others', '--cached', '--exclude-standard'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'}).split('\n');
	for (const f of files) if (/genz-rueckgang/.test(f)) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i, `kein Bild in der Folge: ${f}`);
});

test('Fertige Folgen unverändert: Änderungen nur in #34', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-rueckgang-14dez/, `nur #34 geändert: ${f}`);
});
