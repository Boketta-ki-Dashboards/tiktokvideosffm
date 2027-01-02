/**
 * #41 FrankfurtErklaertWaldstadion2026 – „Ein neues Waldstadion für bis zu 80.000 Fans?“ (Veröffentlichung Di 22.12.2026).
 * Eine Datenquelle (data/fakten.ts) für Ton, Szenen, Titelbild und Stadionübersicht-PNG:
 * heute 60.100 (51.500 → 59.500 → 60.100, +600 im August) · Ziel 70.000–80.000 = Vorstellung, kein Beschluss · knapp 500 Mio. € nur für den dritten Rang ·
 * 30.000 nur als Vorstellung Hellmanns · Stadt = Eigentümerin, Eintracht = Mieterin · Studie: Stand 17.12. · Modelle immer als Illustration
 * gekennzeichnet · Begrüßung ohne Komma · Information exakt 60 s (a1 → Kommentarfrage).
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
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-waldstadion-22dez/content.ts';
import {WALD_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-waldstadion-22dez/cover-layout.ts';
import {anteil, BAUPHASE, DIFFERENZ, GESPRAECH, KAPAZITAET, OFFENE_PUNKTE, ORTE, PLAN_HINWEIS, PLUS_AUGUST, PROZENT, RANG3, ROLLEN, SCHLUSS, STAND, ZIEL, zahl} from '../src/videos/frankfurt-erklaert-waldstadion-22dez/data/fakten.ts';
import {WALD_KEYWORDS, WALD_SCENES} from '../src/videos/frankfurt-erklaert-waldstadion-22dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-waldstadion-22dez/';
const ref = '../references/frankfurt-erklaert-waldstadion-22dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const allScenes = ['Scenes.tsx', 'Infografik.tsx', 'Teile.tsx'].map((f) => read(`${dir}scenes/${f}`)).join('\n');
const visualsSrc = ['Arena.tsx', 'Schnitt.tsx', 'WaldWelt.tsx'].map((f) => read(`${dir}visuals/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertWaldstadion2026.tsx`);
const overlay = read(`${dir}FrankfurtErklaertWaldstadion2026OverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const cfg = videos.FrankfurtErklaertWaldstadion2026;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^import .*$/gm, '');
const visible = [all, code(allScenes), code(visualsSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};

test('Dramaturgie: Skyline/Stadion → Kapazität → Ziel → dritter Rang → Neubau → Bauphase → Stadt → Studie → Verkehr/Geld → Fazit → Frage → Abo', () => {
	assert.deepEqual(
		WALD_SCENES.map((s) => s.id),
		['einstieg', 'erweitert', 'ziel', 'rang', 'neubau', 'bauphase', 'stadt', 'studie', 'verkehr', 'fazit', 'frage', 'outro'],
	);
	assert.deepEqual(WALD_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	for (const sc of WALD_SCENES) assert.ok((WALD_KEYWORDS[sc.id] ?? []).length >= 2, `Wort-Cues für ${sc.id}`);
	assert.equal(seg('a1'), 'Bis zu 80.000 Fans im Frankfurter Waldstadion?');
});

test('Zahlen: 60.100 heute, Ziel 70.000–80.000, Differenzen und Balkenanteile aus den Daten', () => {
	assert.deepEqual([KAPAZITAET.frueher, KAPAZITAET.zuletzt, KAPAZITAET.heute, KAPAZITAET.stehplaetze], [51500, 59500, 60100, 20000]);
	assert.deepEqual([ZIEL.von, ZIEL.bis], [70000, 80000]);
	assert.equal(PLUS_AUGUST, 600);
	assert.deepEqual([DIFFERENZ.von, DIFFERENZ.bis], [9900, 19900]);
	assert.equal(PROZENT.von.toFixed(1), '16.5');
	assert.equal(PROZENT.bis.toFixed(1), '33.1');
	assert.deepEqual([51500, 59500, 60100, 70000, 80000].map(anteil), [0.64375, 0.74375, 0.75125, 0.875, 1]);
	assert.equal(zahl(60100), '60.100');
	assert.match(seg('a2'), /Erst im August kamen 600 Plätze dazu/);
	assert.equal(seg('b1'), 'Heute passen 60.100 Zuschauer rein.');
	assert.match(seg('b2'), /70\.000 bis 80\.000.*bis zu 19\.900 mehr/);
	assert.match(code(allScenes), /BALKEN_W \* anteil\(wert\)/, 'Balkenlänge = Anteil an der gemeinsamen Skala');
	assert.doesNotMatch(visible, /61\.000|64\.000|65\.000|44\.000/, 'keine Konzert- oder Fremdkapazitäten');
});

test('Redaktion: Vorschlag ≠ Beschluss, 500 Mio. nur dritter Rang, 30.000 nur Vorstellung, Rollen, datierte Auskünfte', () => {
	// 500 Mio. ausschließlich am dritten Rang
	assert.match(seg('c2'), /Ein dritter Rang mit 20\.000 Plätzen könnte laut Hellmann knapp 500 Millionen Euro kosten/);
	assert.equal((all.match(/500 Millionen/g) ?? []).length, 1);
	assert.match(RANG3.bezug, /Aufstockung laut Hellmann/);
	assert.match(RANG3.neubau, /NEUBAUKOSTEN: OFFEN/);
	for (const s of ['NeubauScene', 'BauphaseScene', 'StadtScene', 'StudieScene', 'VerkehrScene', 'FazitScene', 'FrageScene']) assert.doesNotMatch(szene(s), /RANG3\.kosten|500 M/i, `${s}: keine Kostenschätzung der Aufstockung`);
	const karte = szene('RangScene').slice(szene('RangScene').indexOf('RANG3.kosten'));
	assert.ok(karte.indexOf('RANG3.bezug') > 0 && karte.indexOf('RANG3.bezug') < 260, 'Bezug steht direkt unter der Zahl');
	assert.match(RANG3.gegen, /Paap hält 3\. Rang für möglich \(laut hr\)/);
	// 30.000
	assert.match(seg('e1'), /könnten laut Hellmann weiter rund 30\.000 Fans/);
	assert.match(BAUPHASE.quelle, /Vorstellung von Axel Hellmann/);
	assert.match(BAUPHASE.zusatz, /MÖGLICHER/);
	// Rollen, Studie, Gespräch
	assert.equal(ROLLEN.stadt.rolle, 'Eigentümerin');
	assert.equal(ROLLEN.verein.rolle, 'Mieterin');
	assert.match(seg('f1'), /gehört das Waldstadion der Stadt Frankfurt/);
	assert.match(seg('f2'), /lag die Machbarkeitsstudie am 17\. Dezember nach eigenen Angaben noch nicht vor/);
	assert.match(seg('f3'), /^Laut Eintracht wurde ein Gespräch verschoben/);
	assert.deepEqual(GESPRAECH.punkte.map((p) => p.datum), ['17.12.2026', '21.12.2026']);
	assert.match(seg('g1'), /Was der Neubau kosten würde und wer wie viel zahlt, ist offen/);
	assert.equal(seg('g2'), 'Ein Baubeschluss ist bisher nicht bestätigt.');
	assert.equal(SCHLUSS.zahl, '80.000?');
	assert.equal(OFFENE_PUNKTE.length, 3);
	for (const z of COVER.zeilen) assert.ok(z.endsWith('?'), 'Titelbild als Frage');
	// Verbote
	assert.doesNotMatch(visible, /blockiert|lehnt den Neubau ab|heimlich|zugestimmt|Steuergeld|Baubeginn 20|Eröffnung 20|\b(2038|2042)\b|FIFA|Größenwahn|70\/30|80\/20/i);
	assert.doesNotMatch(visible, /Multifunktion/i, 'eigenes Projekt, nicht im Video');
	assert.doesNotMatch(code(allScenes + visualsSrc), /<Img |staticFile\(['"](?!brand)|https?:\/\//, 'keine Fotos/Links im Bild');
});

test('Zukunftsmodelle sind in jeder Szene als Illustration gekennzeichnet, Karte mit echten Koordinaten', () => {
	assert.equal(PLAN_HINWEIS, 'ILLUSTRATION – KEINE GENEHMIGTE BAUPLANUNG');
	for (const s of ['RangScene', 'NeubauScene', 'BauphaseScene', 'FrageScene']) assert.match(szene(s), /<PlanHinweis/, s);
	assert.match(code(allScenes), /VERLAUF SCHEMATISCH/);
	assert.ok(ORTE.stadion[0] < ORTE.roemer[0], 'Stadion südlich des Römers');
	assert.ok(ORTE.niederrad[0] > ORTE.stadion[0] && ORTE.niederrad[0] < ORTE.hbf[0]);
	for (const [lat, lon] of Object.values(ORTE)) assert.ok(lat > 50.05 && lat < 50.13 && lon > 8.6 && lon < 8.7);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertWaldstadion2026'));
	const mp3 = readFileSync(new URL('../voice-cache/elevenlabs/frankfurt-erklaert-waldstadion-22dez/f50850868202c0738f23.mp3', import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(all, /Eywa/);
	assert.equal(seg('q1'), "Würdet ihr das Waldstadion erweitern oder komplett neu bauen? Schreibt's in die Kommentare!");
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|tausend|\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['80.000', '60.100', '19.900', '30.000']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = erklaertTimelineFor(WALD_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30);
});

test('Audio Engine V1: #41 nicht Legacy, nicht sensibel, keine Riser/Menschenmengen/Fangesänge', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#41'));
	assert.equal(audioEngineForEpisode('#41'), 'v1');
	assert.match(compSrc, /episode: '#41'/);
	assert.match(compSrc, /cuts: false/);
	assert.doesNotMatch(compSrc, /sensitive: true/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 28, `${sfx.length} Effekte (davon 8–16 Akzente laut Audio-QA)`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|boom)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Waldstadion_80000_Fans_22Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Waldstadion_22Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Waldstadion_22Dez2026_STADIONUEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 12);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + COVER.unterzeile + TIKTOK_TITEL, /#\d|Folge/);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.motivTop, L.motivBottom, L.hinweisTop, L.hinweisBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const max = 1080 - 2 * (L.sideMin - 60);
	for (const [t, size] of [[COVER.zeilen[0], L.line1Size], [COVER.zeilen[1], L.line2Size]] as const) assert.ok(t.length * size * 0.66 <= max, `${t} passt`);
	const tl = erklaertTimelineFor(WALD_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	for (const s of script.segments.map((x: {id: string}) => x.id).filter((id: string) => /^[a-g]/.test(id) && id !== 'c2')) assert.ok(s === 'cta' || SOURCE_LINE.some((x) => x.from === s), `Quelle für ${s}`);
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 3.800–3.999 UTF-16, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['deutsche-bank-park-fasst-60100-zuschauer', 'daten-und-fakten', 'fnp.de', 'waldstadion-neubau-102', 'kicker.de', 'sge4ever.de', 'anfahrt-und-parken', 'HTTP 403', 'Paap', 'Multifunktionshalle']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90 && title.startsWith('🏟️🦅 ') && title.endsWith('? 🦅🏟️'));
	assert.ok(caption.length < 4000 && caption.length >= 3800, `Caption ${caption.length} UTF-16-Einheiten`);
	assert.ok(caption.startsWith('Ewa Frankfurt! 🏟️🦅'));
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#EintrachtFrankfurt', '#Waldstadion', '#SGE', '#FYP']);
	assert.ok(caption.endsWith('#Frankfurt #EintrachtFrankfurt #Waldstadion #SGE #FYP'));
	assert.doesNotMatch(caption, /Eywa|garantiert|wird gebaut|beschlossener Neubau/i);
	assert.match(caption, /Recherchestand: Dienstag, 22\.12\.2026, 16:10 Uhr MEZ/);
	assert.match(caption, /Würdet ihr das Waldstadion erweitern oder komplett neu bauen\?/);
});

test('Fertige Folgen unverändert: Änderungen nur in #41', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-waldstadion-22dez/, `nur #41 geändert: ${f}`);
	assert.match(read('../src/formats/frankfurt-erklaert/visuals/Waldstadion.tsx'), /arena === undefined \? stadiumPolys/, 'Standardstadion ohne `arena` unverändert');
});
