/**
 * #36 FrankfurtErklaertGenZSilvester2026 – „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“ (Veröffentlichung Mi 16.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Statusübersicht:
 * Veranstalter-/Social-Media-Angaben ≠ Medienbericht ≠ Anmeldung ≠ Behörde · „Datum folgt“ ≠ Absage · „keine Bestätigung gefunden“ ≠
 * „nicht angemeldet“ · keine Mobilisierung, keine Prognose, kein Demo-Countdown · Feuerwerksverbot DAVON UNABHÄNGIG (29.09.2026) ·
 * 12.12.: Erwartung ≠ Zählung, Medienzahlen nicht addiert · Audio Engine V1 (sensibel) · Information exakt ≈ 60 s nach der Begrüßung.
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
import {COVER, SOURCE_LINE, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-silvester-16dez/content.ts';
import {SILVESTER_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-silvester-16dez/cover-layout.ts';
import {RUECKBLICK, SCHLUSS, STAND, STATUS, VERBOT, WEBSITE, ZEITACHSE} from '../src/videos/frankfurt-erklaert-genz-silvester-16dez/data/fakten.ts';
import {SILVESTER_KEYWORDS, SILVESTER_SCENES} from '../src/videos/frankfurt-erklaert-genz-silvester-16dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-silvester-16dez/';
const ref = '../references/frankfurt-erklaert-genz-silvester-16dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertGenZSilvester2026.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZSilvester2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZSilvester2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild oder im Ton erscheinen kann. */
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, ZEITACHSE, WEBSITE, RUECKBLICK, STATUS, VERBOT, SCHLUSS})].join(' ');
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Frage → Zeitachse → zwei Stände → Rückblick → Status → Verbot → Uhr → Fazit → Abo-Aufruf', () => {
	assert.deepEqual(
		SILVESTER_SCENES.map((s) => s.id),
		['einstieg', 'zeitachse', 'website', 'rueckblick', 'status', 'verbot', 'uhr', 'fazit', 'outro'],
	);
	const ids = SILVESTER_SCENES.flatMap((s) => s.segmentIds);
	assert.deepEqual(ids, script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene zugeordnet');
	for (const sc of SILVESTER_SCENES) assert.ok((SILVESTER_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	for (const k of Object.values(SILVESTER_KEYWORDS).flat()) assert.ok(k.length >= 2 || /^\d/.test(k), `Schlüsselwort „${k}“`);
	// Zeitachse in Veröffentlichungsreihenfolge
	assert.deepEqual(ZEITACHSE.map((z) => z.tag), [7, 13, 14, 15, 16]);
	assert.deepEqual(ZEITACHSE.map((z) => z.status), ['VERANSTALTERANGABE', 'MEDIENBERICHT', 'VERANSTALTERANGABE', 'VERANSTALTERANGABE', 'STAND HEUTE']);
});

test('Redaktion: Stufen getrennt, keine Mobilisierung/Prognose, „Datum folgt“ ≠ Absage, nicht gefunden ≠ nicht angemeldet', () => {
	for (const bad of [
		/\b(ist|sind|wurde|wurden) (angemeldet|genehmigt|bestätigt)\b/i,
		/genehmigt/i,
		/kommt (alle|vorbei)|seid dabei|macht mit|kommt zahlreich|save the date/i,
		/abgesagt/i,
		/Roman/,
		/Konfliktpotenzial|Eskalation|Krawall|Ausschreitung/i,
		/Countdown (läuft|bis|zur Demo)/i,
		/Spaltung|Zerwürfnis|Streit/i,
	]) {
		assert.doesNotMatch(visible, bad, `verboten: ${bad}`);
	}
	assert.match(seg('c2'), /Eine Absage ist das aber nicht/);
	assert.match(seg('e2'), /das heißt aber nicht, dass nichts angemeldet ist/);
	assert.equal(STATUS.nichtGleich, 'NICHT GEFUNDEN ≠ NICHT ANGEMELDET');
	assert.match(code(scenesSrc), /STATUS\.nichtGleich/);
	assert.match(code(scenesSrc), /„DATUM FOLGT“ ≠ ABSAGE/);
	assert.deepEqual(STATUS.offen, ['TREFFPUNKT', 'UHRZEIT', 'ROUTE']);
	assert.match(seg('e1'), /Treffpunkt, Uhrzeit und Route bisher nicht veröffentlicht/);
	assert.equal(WEBSITE.datum, 'Datum folgt');
	assert.match(WEBSITE.hinweis, /NACHBILDUNG/);
	// 12.12.: Erwartung ≠ Zählung, beide Medienfassungen, keine Summe
	assert.match(seg('d1'), /rechnete das Ordnungsamt mit rund 800/);
	assert.match(RUECKBLICK.hinweis, /NICHT ADDIERBAR/);
	assert.match(code(scenesSrc), /KEINE ZÄHLUNG/);
	assert.doesNotMatch(all + JSON.stringify({RUECKBLICK, STATUS, COVER}), /\b(410|460|750|810)\b/, 'keine Summen aus den Medienzahlen');
	// Kommentarfrage ohne Teilnahmeaufforderung
	assert.match(seg('g1'), /Wie bewertet ihr die Informationslage\?$/);
	assert.equal(SCHLUSS.frage, 'Wie bewertet ihr die bisherige Informationslage?');
	assert.doesNotMatch(all, /Eywa|Bras und Schwestern/);
	assert.match(seg('a1'), /^Gen Z regelt an Silvester\?$/);
	assert.match(segText('a1'), /^\{Gen Z regelt\|Dschen Zett regelt\}/, '„Gen Z“ nur am Satzanfang in der geprüften Lautschrift');
});

test('Feuerwerksverbot: davon unabhängig, im September festgelegt, 20–6 Uhr, schematisch, amtliche Karte maßgeblich', () => {
	assert.match(seg('f1'), /^Davon unabhängig gilt ein Feuerwerksverbot – festgelegt schon im September\.$/);
	assert.equal(VERBOT.festgelegt, '29.09.2026');
	assert.equal(VERBOT.unabhaengig, 'DAVON UNABHÄNGIG');
	assert.equal(VERBOT.von, '20:00');
	assert.equal(VERBOT.bis, '06:00');
	assert.equal(VERBOT.stunden, 10);
	assert.equal(VERBOT.kategorie, 'F2');
	assert.deepEqual(VERBOT.verboten, ['VERWENDEN', 'OFFEN BEREITHALTEN']);
	assert.match(seg('f3'), /auch das offene Bereithalten/);
	assert.match(seg('f2'), /Holbeinsteg bis zur Alten Brücke/);
	assert.doesNotMatch(visible, /Friedensbrücke/);
	assert.match(VERBOT.karte, /SCHEMATISCH/);
	assert.match(VERBOT.karte, /AMTLICHE KARTE/);
	assert.match(code(scenesSrc), /VERBOT\.karte/);
	assert.match(visible, /OpenStreetMap/);
	// Karte ohne Gen-Z-Bezug: in der Verbots-/Uhr-Szene kein „Gen Z“
	const verbot = code(scenesSrc).split('export const VerbotScene')[1]?.split('export const FazitScene')[0] ?? '';
	assert.ok(verbot.length > 0);
	assert.doesNotMatch(verbot, /Gen Z|GEN Z|Protest|PROTEST|Demo/);
	assert.doesNotMatch(visible, /Bußgeld \d|\d+ Einsatzkräfte/);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), feste Begrüßung, Pausen ≤ 400 ms, Information ≈ 60 s, Sonderausnahme', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal((all.match(/Ewa, Frankfurt!/g) ?? []).length, 1, 'Begrüßung genau einmal');
	assert.match(applyAussprache(seg('hook1'), ausspracheFor(voice, script.videoId)), /^\{Ewa\|Eywa\}/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.doesNotMatch(compSrc, /edition:/);
	assert.equal(script.maxPauseMs, 400);
	assert.doesNotMatch(all, /\d\.\./, 'keine doppelten Punkte in den Untertiteln');
	if (isAdam) {
		const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
		const info = (byId.cta.startMs - byId.a1.startMs) / 1000;
		assert.ok(Math.abs(info - 60) <= 0.5, `Information ${info.toFixed(2)} s (Auftrag: exakt 60 s = 1.800 Frames)`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
		for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|\.\./, `Untertitel „${c.text}“`);
	}
	const tl = erklaertTimelineFor(SILVESTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
	assert.doesNotMatch(all, /\bmorgen\b/i);
});

test('Audio Engine V1: #36 nicht Legacy, sensibel, 8–20 Szenen-Effekte, keine Alarm-/Feuerwerksgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#36'));
	assert.equal(audioEngineForEpisode('#36'), 'v1');
	assert.match(compSrc, /episode: '#36'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 20, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc, /name="(crowd|siren|boom|impact\.deep|atmo\.crowd|alarm|riser|explosion|firework)/);
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_Silvester_AktuellerStand_16Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_GenZ_Silvester_AktuellerStand_16Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_Silvester_Statusuebersicht_16Dez2026');
	assert.equal(cfg.szenenbilder.length, 9);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' '), /#\d|Folge/, 'keine Folgennummer im Titel');
	assert.match(COVER.zeilen[1], /\?$/, 'Titel bleibt eine Frage');
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandTop, L.brandBottom, L.dateTop, L.dateBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.hinweisTop, L.hinweisBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size], [COVER.datum, L.dateSize * 0.62]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 18 * 0.62 <= 920, 'Standzeile im PNG passt');
	const tl = erklaertTimelineFor(SILVESTER_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(code(scenesSrc), /NACHBILDUNG|INSTAGRAM\.hinweis|WEBSITE\.hinweis/);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(['"](?!brand)/, 'keine Screenshots/Fotos');
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, Quellen, TikTok-Text', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['frankfurter-info.org/termine/gen-z-silvester-action', 'instagram.com/p/Dg7q4JWtMH3', 'instagram.com/genzregelt_ffm/p/Dg9kMstkfHq', 'genz-regelt.de', 'wnoz.de']) assert.ok(sources.includes(u), u);
	if (hasTiktok) {
		const text = read(`${ref}tiktok-text.md`);
		const blocks = text.split('```');
		const title = (blocks[1] ?? '').trim();
		const caption = blocks[3] ?? '';
		assert.ok([...title].length <= 90, `Titel ${[...title].length} Zeichen`);
		assert.match(title, /\?/);
		assert.ok(caption.length <= 3980 && [...caption].length <= 3980, `Caption ${[...caption].length} Zeichen (UTF-16 ${caption.length})`);
		assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#GenZ', '#Silvester', '#FYP']);
		assert.doesNotMatch(caption, /https?:|www\./);
		assert.doesNotMatch(caption, /genehmigt|abgesagt|kommt vorbei|seid dabei|save the date|Roman/i);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #36', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-silvester-16dez/, `nur #36 geändert: ${f}`);
});
