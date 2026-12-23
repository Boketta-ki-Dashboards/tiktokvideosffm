/**
 * #42 FrankfurtErklaertGenZZukunftsforum2026 – „Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus?“ (Veröffentlichung Mi 23.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Übersicht-PNG: Do 17.12.2026 im MOMEM (Zwischenebene Hauptwache) ·
 * Schulpsychologen = eine Schülerin, Psychotherapie = Mubarik Sabir, Mitsprache = Ilan Stefanov · schriftlich festgehalten (FR) · 2027 = Ankündigung ·
 * Umsetzung, Folgetermin, Stellen offen · Figuren neutral, Raum schematisch · Information exakt 60 s (a1 → Kommentarfrage).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/content.ts';
import {FORUM_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/cover-layout.ts';
import {ANLIEGEN, AUSBLICK, BETEILIGTE, EREIGNIS, FESTGEHALTEN, HINWEIS, OFFEN, OFFEN_HINWEIS, STAND, STATUS, ZEITACHSE} from '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/data/fakten.ts';
import {FORUM_KEYWORDS, FORUM_SCENES} from '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/';
const ref = '../references/frankfurt-erklaert-genz-zukunftsforum-23dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const allScenes = ['Scenes.tsx', 'Infografik.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const visualsSrc = ['ForumWelt.tsx', 'ThemenWelt.tsx', 'Welt3D.tsx', 'Zahl2027.tsx'].map((f) => read(`${dir}visuals/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertGenZZukunftsforum2026.tsx`);
const overlay = read(`${dir}FrankfurtErklaertGenZZukunftsforum2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const cfg = videos.FrankfurtErklaertGenZZukunftsforum2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^import .*$/gm, '');
const visible = [all, code(allScenes), code(visualsSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};

test('Dramaturgie: Straße → Hauptwache → Gespräch → Anliegen → Austausch/Grenze → festgehalten → 2027 → offen → Frage → Abo', () => {
	assert.deepEqual(
		FORUM_SCENES.map((s) => s.id),
		['einstieg', 'hauptwache', 'runde', 'flut', 'hilfe', 'mitsprache', 'dialog', 'dokument', 'zukunft', 'offen', 'frage', 'outro'],
	);
	assert.deepEqual(FORUM_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of FORUM_SCENES) assert.ok((FORUM_KEYWORDS[sc.id] ?? []).length >= 3, `Wort-Cues für ${sc.id}`);
	assert.match(seg('a1'), /Nach den Gen-Z-Protesten .* Jugendliche mit Politikerinnen an einem Tisch/);
	assert.equal(seg('a2'), 'Was kam dabei raus?');
});

test('Datum, Ort, Namen und Funktionen stimmen in Ton, Daten und Bild', () => {
	assert.match(seg('b1'), /^Am 17\. Dezember lud Frankfurts Dezernentin Tina Zapf-Rodríguez ins MOMEM an der Hauptwache ein\.$/);
	assert.equal(EREIGNIS.datum, '17. DEZEMBER 2026');
	assert.match(EREIGNIS.lage, /ZWISCHENEBENE/);
	assert.deepEqual(ZEITACHSE.map((z) => z.datum), ['17.12.2026', '22.12.2026']);
	assert.equal(BETEILIGTE.zapf.name, 'TINA ZAPF-RODRÍGUEZ');
	assert.equal(BETEILIGTE.zapf.lang, 'Dezernentin für Klima, Umwelt, Frauen und Diversität');
	assert.deepEqual([BETEILIGTE.hechler.name, BETEILIGTE.hechler.rolle], ['KATRIN HECHLER', 'Land Hessen']);
	assert.deepEqual([BETEILIGTE.sabir.name, BETEILIGTE.sabir.rolle, BETEILIGTE.sabir.lang], ['MUBARIK SABIR', 'Gen Z regelt', 'Gruppe Eichhörnchen']);
	assert.deepEqual([BETEILIGTE.stefanov.name, BETEILIGTE.stefanov.rolle], ['ILAN STEFANOV', 'Stadtschüler:innenrat']);
	assert.deepEqual([BETEILIGTE.maier.name, BETEILIGTE.christiansen.name, BETEILIGTE.cholia.name], ['CAROLINE MAIER', 'EVA MARIA CHRISTIANSEN', 'HARPREET CHOLIA']);
	assert.match(seg('c1'), /Hessens Sozialstaatssekretärin Katrin Hechler und der Stadtschüler:innenrat/);
	assert.equal(seg('c2'), 'Gen Z regelt war mit Mubarik Sabir vertreten.');
	assert.doesNotMatch(visible + sources, /Mubarak|Zapf-Rodriguez\b(?!.*Übergabe)|Bundesvorsitz|Hauptorganisator/);
});

test('Forderung ≠ festgehalten ≠ angekündigt ≠ beschlossen – jede Aussage mit Absender', () => {
	assert.equal(seg('e1'), 'Eine Schülerin forderte mehr Schulpsychologen.');
	assert.equal(seg('e2'), 'Sabir wollte mehr Geld für Psychotherapie für Kinder und Jugendliche.');
	assert.match(ANLIEGEN.schule.wer, /EINER SCHÜLERIN/);
	assert.match(ANLIEGEN.therapie.wer, /MUBARIK SABIR/);
	assert.deepEqual([ANLIEGEN.schule.status, ANLIEGEN.therapie.status], ['GEFORDERT', 'GEFORDERT']);
	assert.match(szene('HilfeScene'), /ANLIEGEN\.schule\.status[\s\S]*ANLIEGEN\.therapie\.status/);
	assert.match(seg('f1'), /Ilan Stefanov kritisierte, bei der Mitsprache gehe es kaum voran/);
	assert.match(ANLIEGEN.mitsprache.wer, /Ilan Stefanov/);
	assert.match(seg('g1'), /^Ein Schüler wünschte sich mehr Austausch, auch mit politisch Andersdenkenden/);
	assert.match(seg('g3'), /Rassistischen und menschenfeindlichen Aussagen müsse man aber widersprechen/);
	assert.match(szene('DialogScene'), /POSITION: \$\{ANLIEGEN\.position\.wer\}/, 'Grenze als Position der Politikerinnen gekennzeichnet');
	assert.equal(seg('h1'), 'Die Vorschläge wurden schriftlich festgehalten.');
	assert.equal(FESTGEHALTEN.punkte.length, 4);
	assert.match(seg('i1'), /^2027 will die Stadt das Forum ausbauen/);
	assert.match(seg('i2'), /könnten dann selbst die Themen auswählen/);
	assert.match(AUSBLICK.kopf, /SOLL/);
	assert.match(AUSBLICK.themen, /MÖGLICH/);
	assert.equal(seg('j1'), 'Welche Vorschläge umgesetzt werden, bleibt offen.');
	assert.match(seg('j2'), /Folgetermin und zusätzliche Stellen sind bislang nicht öffentlich bestätigt/);
	assert.deepEqual(STATUS.map((s) => s.stufe), ['FESTGEHALTEN', 'ANGEKÜNDIGT', 'OFFEN']);
	assert.equal(OFFEN.length, 2);
	assert.match(OFFEN_HINWEIS, /NICHT ÖFFENTLICH BESTÄTIGT/);
	assert.ok(COVER.frage.endsWith('?'), 'Titelbild: Ergebnis als Frage');
	assert.doesNotMatch(visible, /beschlossen|bewilligt|genehmigt|zugesagt|finanziert jetzt|Jugendparlament|ab sofort|anmelden|Countdown/i);
});

test('Nicht verwendet: private Namen, Parteien, Suizid, Demozahlen, Umfrage, Zitate, Teilnehmerzahl, Fotos/Links', () => {
	const caption = read(`${ref}tiktok-text.md`);
	for (const t of [visible, caption]) {
		assert.doesNotMatch(t, /AfD|SPD|Grüne|CDU|Suizid|Selbstmord|HR-FRAGT|8\.000|Halloween|Silvester|16\. Januar/);
		assert.doesNotMatch(t, /Khader|Caliskan|Selmani|Abu-Youssef|Stark\b/, 'keine Namen von Schülerinnen, Schülern oder Lehrkräften');
	}
	assert.doesNotMatch(sources, /Khader|Caliskan|Selmani|Abu-Youssef/);
	assert.doesNotMatch(all, /\d+ (Jugendliche|Teilnehmer|Schüler)/);
	assert.doesNotMatch(code(allScenes + visualsSrc), /<Img |staticFile\(['"](?!brand)|https?:\/\//, 'keine Fotos/Links im Bild');
});

test('Illustrationen gekennzeichnet: Raum, Zwischenebene, Schulmodell, Dokument', () => {
	assert.match(HINWEIS.raum, /SCHEMATISCHE ILLUSTRATION · KEINE ECHTE SITZORDNUNG/);
	assert.match(HINWEIS.dokument, /KEIN ORIGINALDOKUMENT/);
	const p = {EinstiegScene: 'stadt', HauptwacheScene: 'ebene', RundeScene: 'raum', FlutScene: 'stadt', HilfeScene: 'modell', MitspracheScene: 'stadt', DialogScene: 'raum', DokumentScene: 'dokument', ZukunftScene: 'stadt'};
	for (const [s, h] of Object.entries(p)) assert.match(szene(s), new RegExp(`<Hinweis text=\\{HINWEIS\\.${h}\\}`), s);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertGenZZukunftsforum2026'));
	const mp3 = readFileSync(new URL('../voice-cache/elevenlabs/frankfurt-erklaert-genz-zukunftsforum-23dez/f50850868202c0738f23.mp3', import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(all, /Eywa/);
	assert.equal(seg('q1'), "Welches Thema sollte beim nächsten Frankfurter Zukunftsforum auf den Tisch? Schreibt's in die Kommentare!");
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|tausend|Dschen|Momem\b|Rett|\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['MOMEM', 'Zapf-Rodríguez', '2027', 'Stadtschüler:innenrat', 'Schulpsychologen', 'FrankfurtRedNews']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = erklaertTimelineFor(FORUM_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30);
});

test('Audio Engine V1: #42 nicht Legacy, nicht sensibel, keine Riser/Menschenmengen/Fangesänge', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#42'));
	assert.equal(audioEngineForEpisode('#42'), 'v1');
	assert.match(compSrc, /episode: '#42'/);
	assert.match(compSrc, /cuts: false/);
	assert.doesNotMatch(compSrc, /sensitive: true/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 28, `${sfx.length} Effekte (davon 8–16 Akzente laut Audio-QA)`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|boom)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_GenZ_Trifft_Frankfurter_Politik_23Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_GenZ_Zukunftsforum_23Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_GenZ_Zukunftsforum_23Dez2026_UEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 12);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + COVER.frage + TIKTOK_TITEL, /#\d|Folge/);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.motivTop, L.motivBottom, L.hinweisTop, L.hinweisBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(t.length * size * 0.66 <= max, `${t} passt`);
	const tl = erklaertTimelineFor(FORUM_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	for (const s of script.segments.map((x: {id: string}) => x.id).filter((id: string) => /^[a-i]\d/.test(id) && !['a2', 'c2'].includes(id))) assert.ok(s === 'cta' || SOURCE_LINE.some((x) => x.from === s), `Quelle für ${s}`);
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 3.800–3.999 UTF-16, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['generationsuebergreifende-gemeinsamkeiten', 'radiofrankfurt.de', 'fr.de/frankfurt/jugendliche-finden-gehoer', 'fnp.de/frankfurt/frankfurter-jugendliche', 'momem.org', 'tomonimentalhealth.org', 'jugendparlament-frankfurter-jugendliche', 'HTTP 403', 'Eichhörnchen', 'Partnerschaft für Demokratie']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90 && title.startsWith('🎙️🏙️ ') && title.endsWith('? 💬👀'));
	assert.ok(caption.length < 4000 && caption.length >= 3800, `Caption ${caption.length} UTF-16-Einheiten`);
	assert.ok(caption.startsWith('Ewa Frankfurt! 🎙️🏙️'));
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#GenZ', '#FrankfurtAmMain', '#Jugendpolitik', '#FYP']);
	assert.ok(caption.endsWith('#Frankfurt #GenZ #FrankfurtAmMain #Jugendpolitik #FYP'));
	// „beschlossen“ nur für das Jugendparlament (Beschluss vom Dezember 2025, unabhängig vom Zukunftsforum)
	const einordnung = 'Ein Jugendparlament haben die Stadtverordneten schon im Dezember 2025 beschlossen.';
	assert.ok(caption.includes(einordnung));
	assert.doesNotMatch(caption.replace(einordnung, ''), /Eywa|garantiert|beschlossen/i);
	assert.match(caption, /Stand 23\.12\.2026, 12:35 Uhr MEZ/);
	assert.match(caption, /Welches Thema sollte beim nächsten Frankfurter Zukunftsforum auf den Tisch\?/);
});

test('Fertige Folgen unverändert: Änderungen nur in #42', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-zukunftsforum-23dez/, `nur #42 geändert: ${f}`);
});
