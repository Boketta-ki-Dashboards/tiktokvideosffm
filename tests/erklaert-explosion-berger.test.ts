/**
 * „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (FrankfurtErklaertExplosionBerger, #25, Recherchestand 03.12.2026):
 * eine Datenquelle für Ton/Bild (aktuelle Tat laut Polizei, September 5 Fälle / 2 Festnahmen, November 17 / 20 Jahre in U-Haft, Statistik
 * 117 · 31 · 65 nie addiert, IMK-Vorschläge ≠ Beschlüsse, bestehende Maßnahmen getrennt), Ereignis · Ermittlungsansatz · Tatverdacht getrennt,
 * keine Explosionsdarstellung/-geräusche, keine Verknüpfung zu Halloween/Gen Z, verlängerte Sonderausgabe (Information 60–70 s nach der Begrüßung).
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND, BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND} from '../src/videos/frankfurt-erklaert-explosion-berger-strasse/content.ts';
import {EXPLOSION_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-explosion-berger-strasse/cover-layout.ts';
import {BESTAETIGT, EREIGNIS, IMK, MASSNAHMEN, NOVEMBER, OFFEN, SEPTEMBER, STATISTIK, TIMELINE, VAAS} from '../src/videos/frankfurt-erklaert-explosion-berger-strasse/data/fakten.ts';
import {EXPLOSION_KEYWORDS, EXPLOSION_SCENES} from '../src/videos/frankfurt-erklaert-explosion-berger-strasse/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-explosion-berger-strasse/';
const ref = '../references/frankfurt-erklaert-explosion-berger-strasse/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Nordend.tsx`) + read(`${dir}visuals/Lage.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertExplosionBerger.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertExplosionBerger;
const flat = (t: string) => t.replace(/\s+/g, ' ');

test('Dramaturgie: sechs Abschnitte (Tat · September · November · VaaS · Statistik/IMK · Bestätigt/Offen), dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(EXPLOSION_SCENES.map((s) => s.id), ['einstieg', 'lokal', 'september', 'november', 'vaas', 'praevention', 'statistik', 'imk', 'offen', 'outro']);
	assert.deepEqual(EXPLOSION_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of EXPLOSION_SCENES) assert.ok(EXPLOSION_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
	for (const s of EXPLOSION_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	// Jedes Schlüsselwort kommt im Sprechertext seiner Szene vor (sonst greift nur der Rückfall-Frame)
	for (const s of EXPLOSION_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		for (const k of EXPLOSION_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.match(seg('o1'), /^Ob hinter der heutigen Explosion dieselben Auftraggeber stehen .*müssen die Ermittlungen zeigen\.$/);
	assert.equal(script.segments.at(-1).text, 'Habt ihr vorher schon einmal von Violence as a Service gehört? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
});

test('Aktuelle Tat nur laut Polizei: keine Verletzten, zwei Schäden, keine Festnahme; kein Name des Lokals, keine Uhrzeit-Erfindung', () => {
	assert.equal(EREIGNIS.verletzte, 0);
	assert.equal(EREIGNIS.festnahmen, 0);
	assert.deepEqual(EREIGNIS.status, ['Keine Verletzten', 'Ermittlungen laufen', 'Bislang keine Festnahme']);
	assert.match(seg('e2'), /^Laut Polizei: keine Verletzten, Scheibe und Mauersockel beschädigt, noch keine Festnahme\.$/);
	assert.match(sources, /gegen 01:30 Uhr/);
	assert.equal(EREIGNIS.zeit, 'gegen 1:30 Uhr');
	assert.doesNotMatch(all + scenesSrc + visualsSrc + caption + JSON.stringify(COVER), /\bRio\b|Açai|Acai|SUV/);
	assert.match(sources, /Bewusst NICHT verwendet/);
});

test('Historisch ≠ heute: September-/November-Festnahmen nie als Tatverdächtige der heutigen Tat', () => {
	assert.equal(SEPTEMBER.faelle, 5);
	assert.equal(SEPTEMBER.festgenommen, 2);
	assert.deepEqual(NOVEMBER.alter, [17, 20]);
	assert.equal(NOVEMBER.meldestand, 'Zwei Beschuldigte in Untersuchungshaft – Meldestand 19.11.');
	assert.deepEqual(TIMELINE.map((t) => t.kind), ['historisch', 'historisch', 'historisch', 'ereignis']);
	assert.equal(TIMELINE.at(-1)!.sub, 'bislang keine Festnahme');
	assert.match(scenesSrc, /NICHT DIE HEUTIGE TAT/);
	// keine Formulierung, die frühere Festgenommene mit der heutigen Tat verbindet
	assert.doesNotMatch(all + caption, /heute festgenommen|Täter von heute|dieselben Täter|gleichen Täter|Tatverdächtige der heutigen/i);
	assert.match(seg('o1'), /müssen die Ermittlungen zeigen/);
	assert.deepEqual([...BESTAETIGT], ['Erneute Explosion', 'Dasselbe Lokal betroffen', 'Ermittlungen laufen']);
	assert.deepEqual([...OFFEN], ['Tatverdächtige', 'Auftraggeber', 'Konkreter Zusammenhang']);
});

test('Violence as a Service als Ermittlungsansatz („derzeit“), ohne Anwerbewege, Bezahlung oder Tatmethoden', () => {
	assert.match(seg('v1'), /^Die Ermittler ordnen die Tat derzeit dem Phänomen Violence as a Service zu/);
	assert.equal(VAAS.deutsch, 'GEWALT ALS DIENSTLEISTUNG');
	assert.doesNotMatch(all + scenesSrc + caption, /Telegram|Snapchat|Instagram|TikTok-Kanal|Euro\b|€|Bezahlung|Kopfgeld|Sprengsatz|Sprengkörper|Böller|Zünder|Kugelbombe|Cobra/i);
	assert.doesNotMatch(all + caption, /Bandenkrieg|Drogenmilieu|Clan|Mafia|Nationalität|Ausländer/i);
});

test('Statistik Hessen: 117 · 31 · 65 nebeneinander, nie addiert, kein Kreisdiagramm; Meldestand + Quelle sichtbar', () => {
	assert.deepEqual([STATISTIK.sachverhalte, STATISTIK.bestaetigt, STATISTIK.pruefung], [117, 31, 65]);
	assert.notEqual(STATISTIK.bestaetigt + STATISTIK.pruefung, STATISTIK.sachverhalte, 'Teilwerte ergeben nicht die Gesamtzahl – nie als Aufschlüsselung darstellen');
	assert.doesNotMatch(all + caption + JSON.stringify(STATISTIK), /\b96\b|\b21 übrig|\b148\b|\b213\b/);
	assert.doesNotMatch(scenesSrc, /PieChart|Donut|conic-gradient|Kreisdiagramm/);
	assert.match(scenesSrc, /Werte nicht addieren/);
	assert.equal(STATISTIK.meldestand, 'Meldestand: Anfang Oktober 2026');
	assert.equal(STATISTIK.quelle, 'Hessisches Innenministerium · 30.11.2026');
	assert.match(seg('m2'), /^Stand Anfang Oktober: 31 Taten bestätigt, 65 noch in Prüfung\.$/);
});

test('Innenministerkonferenz: Vorschläge ≠ Beschlüsse, bestehende Maßnahmen getrennt; keine Prognose weiterer Taten', () => {
	assert.equal(IMK.ort, 'HAMBURG');
	assert.equal(IMK.datum, '02.–04.12.2026');
	assert.equal(IMK.beschluss, 'Beschluss: noch offen');
	assert.deepEqual(IMK.vorschlaege.map((v) => v.title), ['Informationsaustausch', 'Internationale Zusammenarbeit', 'Jugendschutz und Prävention']);
	assert.deepEqual(MASSNAHMEN.map((m) => m.title), ['Hessische Taskforce', 'Europol: Taskforce GRIMM']);
	assert.match(seg('m3'), /fordert Hessen eine gemeinsame Strategie – Ergebnisse stehen aus\.$/);
	assert.doesNotMatch(all + caption, /beschlossen|beschließt|wird verboten|weitere Anschläge|nächste Explosion|wird wieder/i);
	assert.match(scenesSrc, /BESTEHT BEREITS/);
	assert.match(scenesSrc, /VORSCHLAG HESSENS/);
});

test('Keine Explosion im Bild/Ton, keine Verknüpfung zu Halloween oder Gen Z, Unschuldsvermutung', () => {
	assert.doesNotMatch(all + JSON.stringify({COVER, OUTRO}) + scenesSrc + visualsSrc + caption, /Halloween|\bGen[ -]?Z\b|Gen Z regelt/);
	// keine Explosions-/Sirenen-Effekte (Synth „boom“/„riser“ sind Weltkarten-Finale-Effekte anderer Folgen)
	assert.doesNotMatch(scenesSrc, /name="(boom|riser|siren|explosion|blast)"/);
	assert.doesNotMatch(scenesSrc + visualsSrc, /Fireball|Feuerball|Flamme|flame|Rauchwolke|smoke|Mugshot|Aktenzeichen/i);
	assert.match(scenesSrc, /Unschuldsvermutung gilt/);
	assert.match(scenesSrc, /Tatverdacht ≠ Schuld/);
	assert.match(scenesSrc, /ILLUSTRATION/);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information 60–70 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 1150 && chars <= 1340, `Informationsteil (${chars} gesprochene Zeichen)`);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(String(cfg.sonderausgabe).length > 20 && String(cfg.ausnahme).length > 20);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const greetEnd = manifest.segments.find((s) => s.id === 'e1')!.startMs;
		const info = infoEnd - greetEnd;
		assert.ok(info >= 60000 && info <= 70050, `Information nach der Begrüßung ${info} ms (Auftrag: Ziel 70 s)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	// verlängerte Sonderausgabe mit `edition`: Obergrenze 80 s statt 75 s – Stimme wird nie abgeschnitten
	assert.match(compSrc, /edition: true/);
	const tl = erklaertTimelineFor(EXPLOSION_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
	assert.ok(tl.durationInFrames >= Math.ceil((manifest.durationMs / 1000) * 30) + 9, 'Nachlauf ≥ 0,3 s nach der Stimme');
});

test('Fertige Sonderausgaben bleiben bei 75 s (edition nur per Opt-in)', () => {
	const m = {...manifest, durationMs: 74000};
	const tl = erklaertTimelineFor(EXPLOSION_SCENES, {...script, tailMs: 5000}, m, 30, 80);
	assert.equal(tl.durationInFrames, FORMAT.specialMaxSeconds * 30);
	const tl2 = erklaertTimelineFor(EXPLOSION_SCENES, {...script, tailMs: 5000}, m, 30, 80, true);
	assert.ok(tl2.durationInFrames > FORMAT.specialMaxSeconds * 30 && tl2.durationInFrames <= FORMAT.editionMaxSeconds * 30);
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.match(read(`${dir}FrankfurtErklaertExplosionBergerCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.match(scenesSrc + visualsSrc, /OpenStreetMap/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#25'/);
	assert.doesNotMatch(compSrc, /musicSrc/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Explosion_BergerStrasse_ViolenceAsAService_03Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Explosion_BergerStrasse_ViolenceAsAService_03Dez2026_THUMBNAIL');
	assert.equal(cfg.szenenbilder.length, 9);
	const overlay = read(`${dir}FrankfurtErklaertExplosionBergerOverlayCheck.tsx`);
	for (const n of cfg.szenenbilder) assert.ok(overlay.includes(`name: '${n}'`), `Szenenbild ${n}`);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags', () => {
	const tl = erklaertTimelineFor(EXPLOSION_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 10);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.heroTop >= L.kickerBottom && L.frontTop >= L.heroBottom && L.tagTop >= L.frontBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	assert.ok(L.frontTop + L.frontWidth * (516 / 600) <= L.frontBottom + 1, 'Lokal-Illustration passt in ihren Bereich');
	const w = (t: string, size: number) => t.length * size * 0.68;
	assert.ok(w(COVER.big[1], L.bigSize) <= L.heroMaxWidth, 'Hauptzeile passt');
	assert.ok(540 + (w(COVER.tag, 30) + 100) / 2 <= COVER_ZONE.rightButtonsX, 'Plakette');
	assert.ok(540 + L.frontWidth / 2 <= COVER_ZONE.rightButtonsX, 'Lokal-Illustration');
	assert.deepEqual([...COVER.big], ['SCHON WIEDER', 'EINE EXPLOSION!']);
	assert.equal(COVER.kicker, 'BERGER STRASSE · FRANKFURT-NORDEND');
	assert.equal(STAND.date, '03.12.2026');
	assert.ok(sources.includes(`**Recherchestand ${STAND.date}, ${STAND.time} Uhr (MEZ).**`));
	assert.equal((caption.match(/#\w+/g) ?? []).length, 5);
	assert.match(flat(caption), /Recherchestand 03\.12\.2026/);
	assert.doesNotMatch(caption, /https?:|www\./);
});
