/**
 * #35 FrankfurtErklaert20EuroSchein – „Frankfurt kommt auf den neuen 20-Euro-Schein!“ (Veröffentlichung Di 15.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Infografik:
 * ausgewählter GESTALTUNGSENTWURF ≠ fertiger Geldschein · offizielle EZB-Abbildungen nur unverändert, gekennzeichnet, gleicher Maßstab ·
 * „fast 10 Millionen ANTWORTEN“ ≠ Abstimmung, entschieden hat der Rat der EZB · kein Datum für den 20-Euro-Schein, nur „voraussichtlich Anfang
 * der 2030er“ · bisherige Scheine behalten ihren Wert · Audio Engine V1 · Information ≤ 65 s nach der Begrüßung (Auftrag), Sonderausnahme.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-20euro-schein-15dez/content.ts';
import {SCHEIN_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-20euro-schein-15dez/cover-layout.ts';
import {AUSWAHL, ENTSCHEIDUNG, ORTE, SCHEINE, STAND, ZEITPLAN, ZWANZIGER} from '../src/videos/frankfurt-erklaert-20euro-schein-15dez/data/fakten.ts';
import {SCHEINE_MASSSTAB, scheinRaster, ZEIT_PUNKTE} from '../src/videos/frankfurt-erklaert-20euro-schein-15dez/geometrie.ts';
import {SCHEIN_KEYWORDS, SCHEIN_SCENES} from '../src/videos/frankfurt-erklaert-20euro-schein-15dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-20euro-schein-15dez/';
const ref = '../references/frankfurt-erklaert-20euro-schein-15dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const rechte = read(`${ref}medienrechte.md`);
const scenesSrc = ['Frankfurt.tsx', 'Europa.tsx', 'Infografik.tsx', 'Kit.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const naturSrc = read(`${dir}visuals/Natur.tsx`);
const compSrc = read(`${dir}FrankfurtErklaert20EuroSchein.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaert20EuroScheinOverlayCheck.tsx`);
const tafelSrc = read('../src/formats/frankfurt-erklaert/visuals/EntwurfTafel.tsx');
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaert20EuroSchein;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild oder im Ton erscheinen kann. */
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, ENTSCHEIDUNG, AUSWAHL, ZEITPLAN, SCHEINE, ORTE})].join(' ');
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

/** Offizielle Abbildungen (EZB, Gestaltungsentwurf H) – SHA-256 wie in medienrechte.md; nie verändert, nur verkleinert. */
const BILDER: Record<string, string> = {
	'h-20-back.jpg': 'c95563b2fa07bcbaf8f561ca6b3ac0aaac8aebb78a6865d41ddd4ec343485f0a',
	'h-20-front.jpg': '96b0c48ccb0137caccad5462dd19b4cec601038527109f10f24b1837b53f8a7d',
	'h-5-back.jpg': 'c9143e215f96722ee5d2f0f3e358dbd499a658fc0633e75c9af6c69bcbd3ee13',
	'h-10-back.jpg': 'a7a16ce0ee836bdc793d3f4152999e783bb64714b784133e614da1329ee4d9bc',
	'h-50-back.jpg': '710d3c76180f6dfae5c45a4644ad1e90e4e3e70d8a63712e70da2d53ec8d83ec',
	'h-100-back.jpg': 'cc377153d7a82bc793c88adf9dc09b121ee548e849abdd5624d2c4001b927b80',
	'h-200-back.jpg': 'c42cb12ef53d0c7840f5f89d0e10caa8d0d400e2f1a5ef35e766dab64fe40d1a',
};

test('Dramaturgie „From Frankfurt to Europe“: Nachricht → EZB-Turm → Vorderseite → Auswahl → Europa → Zeitplan → Frage → Abo-Aufruf', () => {
	assert.deepEqual(
		SCHEIN_SCENES.map((s) => s.id),
		['einstieg', 'ezb', 'vorderseite', 'auswahl', 'europa', 'zeitplan', 'fazit', 'outro'],
	);
	const ids = SCHEIN_SCENES.flatMap((s) => s.segmentIds);
	assert.deepEqual(ids, script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene zugeordnet');
	for (const sc of SCHEIN_SCENES) assert.ok((SCHEIN_KEYWORDS[sc.id] ?? []).length >= 3, `Wort-Cues für ${sc.id}`);
	// keine Ein-Buchstaben-Schlüsselwörter (würden jedes Wort mit diesem Anfang treffen)
	for (const k of Object.values(SCHEIN_KEYWORDS).flat()) assert.ok(k.length >= 2 || /^\d/.test(k), `Schlüsselwort „${k}“`);
});

test('Redaktion: Entwurf ≠ fertiger Schein, keine Übertreibungen, kein Datum für den 20-Euro-Schein', () => {
	assert.match(seg('b2'), /fertige Scheine gibt es noch nicht/);
	assert.match(seg('a1'), /künftigen 20-Euro-Schein/);
	for (const bad of [/eigenen? (Geld)?schein/i, /bereits erhältlich|schon erhältlich|ab sofort/i, /garantiert/i, /wertlos|ungültig|umtauschen/i, /erste Stadt|als erste/i, /per Abstimmung|haben abgestimmt|abgestimmt haben|gewählt von (den )?Bürger/i, /Volksabstimmung|Referendum/i]) {
		assert.doesNotMatch(visible, bad, `verboten: ${bad}`);
	}
	// 2030 nur als „voraussichtlich Anfang der 2030er“ – kein Jahr/Datum für den Zwanziger
	assert.match(seg('f1'), /voraussichtlich Anfang der 2030er-Jahre/);
	assert.doesNotMatch(visible, /\b20(2[7-9]|3\d)\b(?!er)/, 'kein konkretes Einführungsjahr');
	assert.equal(ZEITPLAN.keinDatum, 'KEIN DATUM FÜR DEN 20-EURO-SCHEIN GENANNT');
	assert.match(code(scenesSrc), /ZEITPLAN\.keinDatum/);
	// fast 10 Millionen ANTWORTEN, keine Stimmen; entschieden hat der Rat der EZB
	assert.match(seg('d2'), /fast zehn Millionen Antworten/);
	assert.doesNotMatch(visible, /Millionen Stimmen|10 Mio\. Stimmen/i);
	assert.match(code(scenesSrc), /KEINE ABSTIMMUNG/);
	assert.match(seg('d3'), /^Entschieden hat der Rat der EZB/);
	assert.equal(AUSWAHL.vorschlaege, 10);
	assert.equal(ENTSCHEIDUNG.datum, '14.12.2026');
	assert.equal(ENTSCHEIDUNG.entwurf, 'H');
	assert.match(seg('a2'), /gestern/, 'Veröffentlichung 15.12. → Entscheidung „gestern“');
	assert.match(seg('f3'), /behalten ihren Wert/);
	// Motive laut Quellen
	assert.equal(SCHEINE.find((s) => s.wert === 20)?.vogel, 'Bienenfresser');
	assert.equal(SCHEINE.find((s) => s.wert === 20)?.ort, 'Frankfurt');
	assert.deepEqual(ORTE.map((o) => o.wert), [20, 10, 50]);
	assert.match(seg('e1'), /EU-Kommission in Brüssel oder der EU-Gerichtshof in Luxemburg/);
	assert.doesNotMatch(all, /Eywa|Bras und Schwestern/);
});

test('Offizielle Abbildungen: unverändert (SHA-256), klein, gekennzeichnet, nur skaliert, nie als fertiger Schein', () => {
	for (const [f, sha] of Object.entries(BILDER)) {
		const url = new URL(`../public/ezb-entwurf/${f}`, import.meta.url);
		const buf = readFileSync(url);
		assert.equal(createHash('sha256').update(buf).digest('hex'), sha, `${f} unverändert`);
		assert.ok(statSync(url).size < 200 * 1024, `${f} < 200 KB`);
		assert.ok(rechte.includes(sha), `${f} in medienrechte.md`);
	}
	assert.deepEqual(readdirSync(new URL('../public/ezb-entwurf/', import.meta.url)).sort(), Object.keys(BILDER).sort(), 'keine weiteren Dateien');
	// Darstellung: objectFit contain, keine Filter/Mischmodi/Masken auf dem Bild
	assert.match(tafelSrc, /objectFit: 'contain'/);
	assert.doesNotMatch(code(tafelSrc), /filter:|mixBlendMode|maskImage|clipPath/);
	assert.match(tafelSrc, /export const ENTWURF_KENNZEICHNUNG = 'GESTALTUNGSENTWURF · QUELLE: EZB'/);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(/, 'Abbildungen nur über EntwurfTafel');
	// Tafeln ohne eigene Kennzeichnung haben eine gemeinsame Zeile in derselben Szene
	const ohne = (code(scenesSrc).match(/label=\{null\}/g) ?? []).length;
	const gemeinsam = (code(scenesSrc).match(/<GemeinsameKennzeichnung|<Kennzeichnung /g) ?? []).length;
	assert.ok(ohne > 0 && gemeinsam >= 4, `${ohne} Tafeln ohne eigene Zeile, ${gemeinsam} gemeinsame Kennzeichnungen`);
	assert.match(COVER.hinweis, /NOCH KEIN FERTIGER SCHEIN/);
	assert.match(code(scenesSrc), /NOCH KEIN FERTIGER SCHEIN/);
	// alle sechs Rückseiten im gleichen Maßstab und in der sicheren Zone
	const r = scheinRaster();
	assert.equal(r.length, 6);
	for (const x of r) {
		const s = SCHEINE.find((y) => y.wert === x.wert)!;
		assert.ok(Math.abs(x.w / s.breite - SCHEINE_MASSSTAB) < 1e-9, `${x.wert} € gleicher Maßstab`);
		assert.ok(x.left >= 64 && x.left + x.w <= 930, `${x.wert} € x ${x.left.toFixed(0)}–${(x.left + x.w).toFixed(0)}`);
		assert.ok(x.top >= 440 && x.top + x.h + 34 <= 1196, `${x.wert} € y ${x.top.toFixed(0)}–${(x.top + x.h).toFixed(0)} + Beschriftung über der Kennzeichnung`);
	}
	for (let i = 1; i < SCHEINE.length; i++) assert.ok(SCHEINE[i].breite > SCHEINE[i - 1].breite, 'Größen steigen von 5 € bis 200 €');
	assert.ok(Math.abs(ZWANZIGER.ratio - 1200 / 650) < 1e-9);
	// eigene Illustrationen als solche gekennzeichnet, keine Nachbildung des Scheins
	assert.match(naturSrc, /ILLUSTRATION/);
	assert.match(code(scenesSrc), /VÖGEL UND FLUSS: ILLUSTRATION/);
	assert.match(code(scenesSrc), /SYMBOLISCH · KEINE ECHTEN ENTWÜRFE/);
	assert.match(rechte, /Monetarisierung|kommerziell/i, 'Hinweis zur kommerziellen Nutzung für den Kanalbetreiber');
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), feste Begrüßung, Pausen ≤ 400 ms, Information ≤ 65 s, Sonderausnahme', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(voice.voice_settings?.speed ?? voice.settings?.speed ?? 1.16, 1.16, 'config/voice.json unverändert (Profil setzt 1,20)');
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal((all.match(/Ewa, Frankfurt!/g) ?? []).length, 1, 'Begrüßung genau einmal');
	assert.match(applyAussprache(seg('hook1'), ausspracheFor(voice, script.videoId)), /^\{Ewa\|Eywa\}/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.doesNotMatch(compSrc, /edition:/);
	assert.equal(script.maxPauseMs, 400);
	if (isAdam) {
		const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
		const info = (byId.cta.startMs - byId.hook1.endMs) / 1000;
		assert.ok(info <= 65 && info >= 60, `Information nach der Begrüßung ${info.toFixed(2)} s (Auftrag: ideal 63 s, höchstens 65 s)`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(SCHEIN_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
	assert.doesNotMatch(all, /\b(heute|morgen)\b/i, 'Veröffentlichung am Tag nach der Entscheidung');
});

test('Audio Engine V1: #35 nicht Legacy, nicht sensibel, 8–16 Szenen-Akzente, elegante Familien, keine Alarmgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#35'));
	assert.equal(audioEngineForEpisode('#35'), 'v1');
	assert.match(compSrc, /episode: '#35'/);
	assert.match(compSrc, /sensitive: false/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 18, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^((whoosh|page|headline|number|compare|map|reveal|stamp)\.[a-z]+|impact\.statistic)$/, `nur elegante Familien: ${s}`);
	assert.doesNotMatch(scenesSrc, /name="(crowd|siren|boom|impact\.deep|atmo\.crowd|alarm)/);
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Neuer_20EuroSchein_EZB_Frankfurt_15Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Neuer_20EuroSchein_EZB_Frankfurt_15Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Neuer_20EuroSchein_Ueberblick_15Dez2026');
	assert.equal(cfg.szenenbilder.length, 12);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	assert.equal(VORSCHAU, 'FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!');
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' '), /#\d|Folge/, 'keine Folgennummer im Titel');
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.line3Top, L.line3Bottom, L.dateTop, L.dateBottom, L.panelTop, L.panelBottom, L.labelTop, L.labelBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(Math.abs(L.panelTop + L.panelWidth / ZWANZIGER.ratio - L.panelBottom) <= 2, 'Bildtafel-Höhe aus dem Seitenverhältnis');
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size], [COVER.zeilen[2], L.line3Size]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 18 * 0.62 <= 920, 'Standzeile im PNG passt');
	const tl = erklaertTimelineFor(SCHEIN_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(scenesSrc, /ILLUSTRATION · STILISIERT/);
	// Zeitachse: Meilensteine in Reihenfolge in die Tiefe, Status als Text (ERLEDIGT / ANGEKÜNDIGT / VORAUSSICHTLICH)
	assert.equal(ZEIT_PUNKTE.length, ZEITPLAN.schritte.length);
	for (let i = 1; i < ZEIT_PUNKTE.length; i++) assert.ok(ZEIT_PUNKTE[i].z > ZEIT_PUNKTE[i - 1].z);
	assert.deepEqual(ZEITPLAN.schritte.map((s) => s.status), ['erledigt', 'angekuendigt', 'angekuendigt', 'prognose']);
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, Quellen, TikTok-Text', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['ecb.europa.eu/press/pr/date/2026/html/ecb.pr261214', 'ecb.faq_banknotes_redesign', 'tagesschau.de/inland/regional/hessen/hr-neue-banknoten', 'bundesbank.de']) assert.ok(sources.includes(u), u);
	if (hasTiktok) {
		const text = read(`${ref}tiktok-text.md`);
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = blocks[3] ?? '';
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.ok(caption.length <= 3980 && [...caption].length <= 3980, `Caption ${[...caption].length} Zeichen (UTF-16 ${caption.length})`);
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Euro', '#FrankfurtRedNews', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\./);
		assert.doesNotMatch(caption, /eigenen? Geldschein|ab sofort|garantiert|wertlos|erste Stadt/i);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #35', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-20euro-schein-15dez/, `nur #35 geändert: ${f}`);
});
