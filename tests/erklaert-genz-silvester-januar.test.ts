/**
 * #39 FrankfurtErklaertGenZSilvesterJanuar2026 – „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ (Faktencheck, Veröffentlichung So 20.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Faktencheck-PNG:
 * lokaler Eigenaufruf (Frankfurter Info, 31.12., ohne Treffpunkt/Uhrzeit) · Bundesinitiative macht laut RND an Silvester nicht mit (≠ Absage des
 * Frankfurter Aufrufs) · Bundeswebsite nennt den 16.01.2027, Frankfurt gelistet, Standort/Uhrzeit folgen · keine öffentliche Bestätigung gefunden ≠ nicht
 * angemeldet · keine Zähler, Prognosen, Treffpunkte, Gruppenlinks · Begrüßung ohne Komma · Information exakt 60 s (a1 → Kommentarfrage).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-silvester-januar-20dez/content.ts';
import {JANUAR_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-silvester-januar-20dez/cover-layout.ts';
import {ABSENDER_FARBE, BEHOERDE, BUND, DATUM, EBENEN, LOKAL, STAND, WEBSITE} from '../src/videos/frankfurt-erklaert-genz-silvester-januar-20dez/data/fakten.ts';
import {JANUAR_KEYWORDS, JANUAR_SCENES} from '../src/videos/frankfurt-erklaert-genz-silvester-januar-20dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-silvester-januar-20dez/';
const ref = '../references/frankfurt-erklaert-genz-silvester-januar-20dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const visualsSrc = read(`${dir}visuals/ZweiDaten.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertGenZSilvesterJanuar2026.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZSilvesterJanuar2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZSilvesterJanuar2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const visible = [all, code(scenesSrc), code(visualsSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, LOKAL, BUND, WEBSITE, BEHOERDE, EBENEN, DATUM})]
	.join(' ')
	.replace(/(wordFrame|cue)\(cues, '[^']*'/g, '')
	.replace(/<Sfx name="[a-z.]+"/g, '');

test('Dramaturgie: zwei Daten → lokaler Aufruf → Beleggrenze → Bundesinitiative → Zuständigkeit → 16. Januar → Karte → Behörden → Quellencheck → Abo', () => {
	assert.deepEqual(
		JANUAR_SCENES.map((s) => s.id),
		['einstieg', 'lokal', 'grenze', 'bund', 'zustaendig', 'januar', 'karte', 'behoerde', 'fazit', 'outro'],
	);
	assert.deepEqual(JANUAR_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of JANUAR_SCENES) assert.ok((JANUAR_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	assert.match(seg('a1'), /Gen-Z-Aufruf für Silvester jetzt abgesagt\?$/, 'Einstieg als Frage');
	assert.match(seg('a2'), /zwei Termine, zwei Absender/);
	assert.deepEqual([DATUM.silvester.kurz, DATUM.januar.kurz], ['31.12.2026', '16.01.2027']);
	assert.equal(DATUM.januar.wochentag, 'Samstag');
});

test('Redaktion: Absender getrennt, „laut RND“, Entscheidung ≠ Absage, Eintrag ≠ Bestätigung, nicht gefunden ≠ nicht angemeldet', () => {
	// lokaler Aufruf
	assert.equal(LOKAL.autor, 'Gen-Z regelt Frankfurt');
	assert.equal(LOKAL.datum, '31.12.2026');
	assert.deepEqual([...LOKAL.fehlt], ['TREFFPUNKT', 'UHRZEIT']);
	assert.match(seg('b2'), /Autor steht dort „Gen-Z regelt Frankfurt“, als Ort nur Frankfurt – ohne Treffpunkt und Uhrzeit/);
	assert.match(seg('b3'), /was der Absender veröffentlicht – nicht, ob die Aktion stattfindet/);
	assert.match(LOKAL.metaHinweis, /nicht erkennbar/, 'Metadaten sind kein neues Ereignis');
	// Bundesinitiative
	assert.match(seg('c1'), /laut RedaktionsNetzwerk Deutschland: Sie macht an Silvester nicht mit/);
	assert.match(seg('c2'), /Sicherheitsbedenken/);
	assert.match(seg('c3'), /keine Absage des Frankfurter Aufrufs/);
	assert.match(BUND.unterzeile, /laut RND · 16\.12\.2026/);
	assert.match(seg('c4'), /organisieren Gruppen die Demos vor Ort selbst/);
	assert.match(WEBSITE.faqZitat, /für Inhalt und Organisation vor Ort sind wir nicht zuständig/);
	// Januar
	assert.match(seg('d1'), /Bundeswebsite nennt den 16\. Januar/);
	assert.match(seg('d3'), /Standort folgt, Uhrzeit folgt/);
	assert.equal(WEBSITE.aktionstag, 'Samstag, 16. Januar 2027');
	assert.match(WEBSITE.pinHinweis, /NUR DIE STADT/);
	// Behörden
	assert.equal(seg('e1'), 'Eine öffentliche Bestätigung von Stadt oder Polizei fanden wir für beide Termine nicht.');
	assert.equal(seg('e2'), 'Das heißt nicht, dass nichts angemeldet ist.');
	assert.equal(BEHOERDE.nichtGleich, 'NICHT GEFUNDEN ≠ NICHT ANGEMELDET');
	assert.match(seg('f2'), /Was davon stattfindet, ist offen/);
	// Farben: drei Absender, nie Farbe allein
	assert.deepEqual(Object.keys(ABSENDER_FARBE), ['lokal', 'bund', 'behoerde']);
	for (const e of EBENEN) assert.ok(e.titel.length > 5 && e.satz.length > 10, `Ebene ${e.id} beschriftet`);
	// Verbote
	for (const m of visible.matchAll(/abgesagt/gi)) assert.equal(visible[m.index + m[0].length], '?', '„abgesagt“ nur als Frage');
	assert.doesNotMatch(visible, /f(ä|a)llt (überall )?aus|sagt Silvester ab|Frankfurt abgesagt|ABGESAGT(?!\?)/i);
	assert.doesNotMatch(visible.replace(/NICHT GEFUNDEN ≠ NICHT ANGEMELDET|nicht gefunden ≠ nicht angemeldet|heißt nicht „nicht angemeldet“|heißt nicht, dass nichts angemeldet/gi, ''), /nicht angemeldet|nichts angemeldet/i);
	assert.doesNotMatch(visible, /70 Städte|Telegram|Instagram|QR|Zusagen|Teilnehmer|Platz 1|Generation Aufbruch|Feuerwerk|Böller|12\.12\.|Countdown|Route|Treffpunkt: /i);
	assert.doesNotMatch(visible, /(sicher|definitiv|bestätigt) statt|findet sicher|wird stattfinden/i, 'kein „findet statt“');
	assert.doesNotMatch(visible, /Lucie|GenZ-Regelt Germany|distanziert/i, 'keine nicht selbst geprüften Namen/Zitate');
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), Begrüßung „Ewa Frankfurt!“ ohne Komma, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!', 'gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertGenZSilvesterJanuar2026'));
	assert.equal(brandIntro.anzeigeOhneKomma.text, 'Ewa Frankfurt!');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1, 'Begrüßung genau einmal');
	assert.doesNotMatch(all, /Eywa/);
	assert.match(segText('q1'), /War euch der Unterschied zwischen lokalem Aufruf und Bundesinitiative klar\?/);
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
		for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|\.\.|Gen-Z -/, `Untertitel „${c.text}“`);
		assert.equal(manifest.captions[0].text.trim(), 'Ewa');
		assert.ok(manifest.captions.some((c) => c.text.trim() === 'Gen-Z-Aufruf'), 'Untertitel „Gen-Z-Aufruf“ ohne Leerzeichen');
	}
	const tl = erklaertTimelineFor(JANUAR_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #39 nicht Legacy, nicht sensibel, 8–20 Szenen-Effekte, keine Sirenen/Menschenmengen/Böller', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#39'));
	assert.equal(audioEngineForEpisode('#39'), 'v1');
	assert.match(compSrc, /episode: '#39'/);
	assert.match(compSrc, /cuts: false/);
	assert.doesNotMatch(compSrc, /sensitive: true/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 20, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc, /name="(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|boom)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026_FAKTENCHECK');
	assert.equal(cfg.szenenbilder.length, 9);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/, 'Serien-Badge ohne „#39“');
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + COVER.unterzeile, /#\d|Folge|ABGESAGT/, 'keine Folgennummer, kein „ABGESAGT“');
	const order = [L.brandTop, L.brandBottom, L.sheetsTop, L.sheetsBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.hinweisTop, L.hinweisBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.sheetsTop + L.sheetH + 64 <= L.line1Top, 'Kalenderblätter + Beschriftung über der Titelzeile');
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.66;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 21 * 0.62 <= 920, 'Themenzeile im PNG passt');
	const tl = erklaertTimelineFor(JANUAR_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(code(scenesSrc + visualsSrc), /NACHBILDUNG/);
	assert.match(code(scenesSrc), /SCHEMA · ALLGEMEINE ANGABE DER WEBSITE/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /<Img |staticFile\(['"](?!brand)|https?:\/\//, 'keine Fotos/Screenshots/Links im Bild');
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption ≤ 4.000 UTF-16, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['frankfurter-info.org/termine/gen-z-silvester-action', 'genz-regelt.de', 'presseportal.de/blaulicht/nr/4970', 'kn-online.de', 'HTTP 403']) assert.ok(sources.includes(u), u);
	const text = read(`${ref}tiktok-text.md`);
	const blocks = text.split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	const u16 = (s: string) => s.length;
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(u16(title) <= 90, `Titel ${u16(title)} UTF-16-Einheiten`);
	assert.ok(title.startsWith('🗓️🏙️ ') && title.endsWith(' 🏙️🗓️'), 'je zwei Emojis vorn und hinten');
	assert.ok(u16(caption) <= 4000 && u16(caption) >= 3600, `Caption ${u16(caption)} UTF-16-Einheiten`);
	assert.ok(caption.startsWith('Ewa Frankfurt!'));
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#GenZ', '#Silvester', '#FYP']);
	assert.doesNotMatch(caption, /Eywa|t\.me|telegram|instagram\.com|genz-regelt\.de|frankfurter-info\.org|70 Städte|abgesagt(?!\?)/i, 'keine Gruppen-/Mitmachlinks, keine Absage-Behauptung');
	assert.match(caption, /Recherchestand: Sonntag, 20\.12\.2026, 16:15 Uhr MEZ/);
	assert.match(caption, /nicht „nicht angemeldet“/);
});

test('Fertige Folgen unverändert: Änderungen nur in #39', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-silvester-januar-20dez/, `nur #39 geändert: ${f}`);
});
