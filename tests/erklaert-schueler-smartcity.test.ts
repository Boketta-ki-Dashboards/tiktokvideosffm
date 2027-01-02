/**
 * #40 FrankfurtErklaertSchuelerSmartCity2027 – „Schüler planen Frankfurts Zukunft“ (Smart-City-Schulprojekt, Veröffentlichung Mo 21.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Projektübersicht-PNG:
 * angekündigt 17.12. · Start „Anfang 2027“ (Stadt/Projektmitteilung) ≠ „Februar“ (Projektpartner), kein Starttag · Riedberg-Stadtwälder nur als
 * BEISPIEL · 60–90 s = Länge der Schulclips, keine Social-Media-Oberfläche · 3 von 4 Schulen benannt, Gesamtschule ohne Kartenpunkt ·
 * Ergebnisse sollen diskutiert werden ≠ Beschluss/Umsetzung · Begrüßung ohne Komma · Information exakt 60 s (a1 → Kommentarfrage).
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
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-schueler-smartcity-21dez/content.ts';
import {SMART_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-schueler-smartcity-21dez/cover-layout.ts';
import {CLIP, DANACH, KETTE, PROJEKT, RIEDBERG, SCHLUSS, SCHULEN, SCHULEN_KERN, SCHULEN_ZAHL, STAND, STATUS, UEBERSICHT_SCHRITTE} from '../src/videos/frankfurt-erklaert-schueler-smartcity-21dez/data/fakten.ts';
import {SMART_KEYWORDS, SMART_SCENES} from '../src/videos/frankfurt-erklaert-schueler-smartcity-21dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-schueler-smartcity-21dez/';
const ref = '../references/frankfurt-erklaert-schueler-smartcity-21dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const visualsSrc = read(`${dir}visuals/Stadtlabor.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertSchuelerSmartCity2027.tsx`);
const contentSrc = read(`${dir}content.ts`);
const overlay = read(`${dir}FrankfurtErklaertSchuelerSmartCity2027OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertSchuelerSmartCity2027;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
const visible = [all, code(scenesSrc), code(visualsSrc), code(contentSrc), JSON.stringify({COVER, TITEL, VORSCHAU, PROJEKT, RIEDBERG, CLIP, DANACH, SCHLUSS, SCHULEN, UEBERSICHT_SCHRITTE})]
	.join(' ')
	.replace(/^import .*$/gm, '')
	.replace(/(wordFrame|cue)\(cues, '[^']*'/g, '')
	.replace(/<Sfx name="[a-z.]+"/g, '');

test('Dramaturgie: Frage → Ankündigung/Start → Stadtdaten → Beispiel Riedberg → Arbeitsweise → Schulen → danach → offen → Kommentarfrage → Abo', () => {
	assert.deepEqual(
		SMART_SCENES.map((s) => s.id),
		['einstieg', 'start', 'daten', 'riedberg', 'prozess', 'schulen', 'danach', 'offen', 'frage', 'outro'],
	);
	assert.deepEqual(SMART_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of SMART_SCENES) assert.ok((SMART_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	assert.equal(seg('a1'), 'Was passiert mit einer Schüleridee, wenn das Kurzvideo dazu fertig ist?', 'Einstieg als journalistische Kernfrage');
	assert.deepEqual([...KETTE], ['DATEN', 'IDEE', 'KURZVIDEO', 'DISKUSSION']);
	assert.equal(SCHLUSS.offen, 'MÖGLICHE UMSETZUNG – OFFEN');
	assert.equal(SCHLUSS.kern, 'MITREDEN ≠ ENTSCHEIDEN');
});

test('Redaktion: Start „Anfang 2027“ ≠ „Februar“, Riedberg nur Beispiel, Clip-Länge, 3 von 4 Schulen, diskutieren ≠ beschließen', () => {
	// Start
	assert.match(seg('b1'), /Angekündigt am 17\. Dezember, Start geplant: Anfang 2027\./);
	assert.equal(seg('b2'), 'Der Projektpartner nennt Februar.');
	assert.equal(PROJEKT.start, 'Anfang 2027');
	assert.equal(PROJEKT.startPartner, 'Februar 2027');
	assert.match(PROJEKT.startHinweis, /kein genauer Starttag/);
	assert.doesNotMatch(visible, /\b\d{1,2}\.\s?(Februar|Januar|März)\s?2027|\b\d{1,2}\.0[1-3]\.2027/, 'kein erfundener Starttag');
	// 2035 höchstens als Leitfrage
	for (const m of visible.matchAll(/2035/g)) assert.match(visible.slice(Math.max(0, m.index - 60), m.index + 10), /Wie soll Frankfurt im Jahr 2035/, '2035 nur als Leitfrage');
	// Riedberg
	assert.match(seg('c2'), /könnten sie untersuchen, wie kleine Stadtwälder das Klima beeinflussen/);
	assert.match(RIEDBERG.status, /BEISPIEL · MÖGLICHES UNTERRICHTSTHEMA/);
	assert.match(RIEDBERG.hinweis, /KEINE MESSUNG · KEINE WERTE/);
	assert.doesNotMatch(visible, /°C|Grad Celsius|kühler um|Prozent kühler/i, 'keine Messwerte');
	// Clips
	assert.match(seg('d2'), /Videos von 60 bis 90 Sekunden/);
	assert.equal(CLIP.laenge, '60–90 SEKUNDEN');
	assert.match(CLIP.laengeHinweis, /Länge der Schulclips/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /Likes|Views|Follower|Aufrufe|Instagram|TikTok|Für dich|For You|♥/i, 'keine Social-Media-Oberfläche im Video');
	// Schulen
	assert.equal(SCHULEN.length, SCHULEN_ZAHL.vorgesehen);
	assert.deepEqual(SCHULEN.filter((s) => s.pin !== 'keiner').map((s) => s.name), ['Gymnasium Riedberg', 'Fürstenbergerschule', 'Anni-Albers-Schule']);
	const gesamt = SCHULEN.find((s) => s.id === 'gesamt');
	assert.ok(gesamt && gesamt.lat === undefined && gesamt.lon === undefined && gesamt.pin === 'keiner', 'Gesamtschule ohne Kartenpunkt');
	assert.equal(gesamt?.hinweis, STATUS.nichtBenannt);
	assert.equal(SCHULEN.find((s) => s.id === 'anni')?.hinweis, 'STAMMSITZ · DERZEIT AUSGELAGERT');
	assert.equal(SCHULEN_KERN, '3 VON 4 SCHULEN BENANNT');
	for (const s of SCHULEN.filter((x) => x.lat !== undefined)) assert.ok(s.lat! > 50.0 && s.lat! < 50.25 && s.lon! > 8.47 && s.lon! < 8.81, `${s.name} in Frankfurt`);
	assert.match(seg('e2'), /eine Gesamtschule, die noch dazukommen soll/);
	// danach
	assert.match(seg('f1'), /zurück an die Stadtverwaltung und in bestehende Beteiligungsprozesse/);
	assert.match(seg('f2'), /sollen die Ideen diskutieren/);
	assert.match(DANACH.quelle, /Bildungsdezernentin/);
	assert.equal(seg('g1'), 'Das heißt aber nicht, dass Vorschläge automatisch beschlossen oder umgesetzt werden.');
	assert.equal(seg('g2'), 'Mitreden ist nicht entscheiden – was daraus wird, ist offen.');
	assert.equal(UEBERSICHT_SCHRITTE.length, 6);
	assert.equal(UEBERSICHT_SCHRITTE.at(-1)?.status, STATUS.offen);
	// Verbote
	assert.doesNotMatch(visible, /Schüler (entscheiden|bestimmen)|wird umgesetzt|werden umgesetzt(?! werden)|beschlossen(?! oder umgesetzt)|garantiert|Fördergeld|Millionen|\bEuro\b/i);
	assert.doesNotMatch(visible, /Digitale Achtsamkeit|Hamburger Allee|Ausweichstandort/i, 'Nebenprojekt und Auslagerungsort nicht im Video');
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /<Img |staticFile\(['"](?!brand)|https?:\/\//, 'keine Fotos/Screenshots/Links im Bild');
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), Begrüßung „Ewa Frankfurt!“ ohne Komma, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!', 'gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertSchuelerSmartCity2027'));
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1, 'Begrüßung genau einmal');
	assert.doesNotMatch(all, /Eywa/);
	assert.equal(seg('q1'), "Was würdet ihr an eurem Schulweg oder in eurem Viertel zuerst ändern? Schreibt's in die Kommentare!");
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
	const tl = erklaertTimelineFor(SMART_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #40 nicht Legacy, nicht sensibel, 8–24 Szenen-Effekte, keine Riser/Menschenmengen', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#40'));
	assert.equal(audioEngineForEpisode('#40'), 'v1');
	assert.match(compSrc, /episode: '#40'/);
	assert.match(compSrc, /cuts: false/);
	assert.doesNotMatch(compSrc, /sensitive: true/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 24, `${sfx.length} Effekte (davon 8–16 Akzente laut Audio-QA)`);
	assert.doesNotMatch(scenesSrc, /name="(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|boom)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Schueler_Planen_Frankfurts_Zukunft_21Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_SchuelerSmartCity_21Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_SchuelerSmartCity_21Dez2026_PROJEKTUEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 9);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/, 'Serien-Badge ohne „#40“');
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + COVER.unterzeile + TIKTOK_TITEL, /#\d|Folge/, 'keine Folgennummer');
	const order = [L.brandTop, L.brandBottom, L.heroTop, L.heroBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.hinweisTop, L.hinweisBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.66;
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(w(t, size) <= max, `${t} passt`);
	assert.ok(COVER.thumb.length * 21 * 0.62 <= 920, 'Themenzeile im PNG passt');
	const tl = erklaertTimelineFor(SMART_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.match(CLIP.hinweis, /SYMBOLISCHE DARSTELLUNG · KEINE SOCIAL-MEDIA-ANSICHT/);
	assert.match(DANACH.roemerHinweis, /SYMBOLISCHE DARSTELLUNG/);
	assert.match(RIEDBERG.hinweis, /ILLUSTRATION/);
	for (const k of ['CLIP.hinweis', 'DANACH.roemerHinweis', 'RIEDBERG.hinweis']) assert.ok(code(scenesSrc).includes(k), `${k} im Bild`);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 3.800–4.000 UTF-16, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')), 'Stand im Quellenbericht = Stand im Bild');
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['digitalschoolstory.de', 'linkedin.com', 'radiofrankfurt.de', 'schulbauoffensive', 'HTTP 403', 'Digitale Achtsamkeit']) assert.ok(sources.includes(u), u);
	const text = read(`${ref}tiktok-text.md`);
	const blocks = text.split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90, `Titel ${title.length} UTF-16-Einheiten`);
	assert.ok(title.startsWith('🏙️🎬 ') && title.endsWith(' 🎬🏙️'), 'je zwei Emojis vorn und hinten');
	assert.ok(caption.length <= 4000 && caption.length >= 3800, `Caption ${caption.length} UTF-16-Einheiten`);
	assert.ok(caption.startsWith('Ewa Frankfurt!'));
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#SmartCity', '#Schule', '#FYP']);
	assert.ok(caption.trimEnd().endsWith('#Frankfurt #FrankfurtAmMain #SmartCity #Schule #FYP'));
	assert.doesNotMatch(caption, /Eywa|Digitale Achtsamkeit|garantiert|wird umgesetzt/i);
	assert.match(caption, /Recherchestand: Montag, 21\.12\.2026, 15:30 Uhr MEZ/);
	assert.match(caption, /Was würdet ihr an eurem Schulweg oder in eurem Viertel zuerst ändern\?/);
});

test('Fertige Folgen unverändert: Änderungen nur in #40', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-schueler-smartcity-21dez/, `nur #40 geändert: ${f}`);
});
