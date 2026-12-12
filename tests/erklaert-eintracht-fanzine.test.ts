/**
 * „Warum ein Eintracht-Fanzine zum Fall für die Justiz wurde“ (FrankfurtErklaertEintrachtFanzine, #27, Recherchestand 05.12.2026, 21:50 Uhr):
 * eine Datenquelle für Ton/Bild (25.11.2023 → 5 Tage → 30.11.2023, Auflage 3.500 ≠ Leserzahl, 2 Tatvorwürfe laut Staatsanwaltschaft,
 * Anklage August 2026 ≠ Berichte 3. Dezember 2026, Entscheidung über das Hauptverfahren offen, Unschuldsvermutung), keine Namen/identifizierenden
 * Angaben, keine Zitate/Überschrift aus dem Heft, keine Absätze/Aktenzeichen, kein Bezug zu Gen Z/Halloween, Sonderausnahme (Information ≈ 60 s).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {BRAND, BRAND_NEWS, handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND} from '../src/videos/frankfurt-erklaert-eintracht-fanzine/content.ts';
import {FANZINE_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-eintracht-fanzine/cover-layout.ts';
import {
	AUSGABE,
	EINSTIEG,
	KATEGORIE_LABEL,
	SPIEL_STUTTGART,
	STATISTIK,
	TAGE_SPAETER,
	VERBOTEN,
	VERFAHREN,
	VORWUERFE,
	ZEITLEISTE,
} from '../src/videos/frankfurt-erklaert-eintracht-fanzine/data/fakten.ts';
import {FANZINE_KEYWORDS, FANZINE_SCENES} from '../src/videos/frankfurt-erklaert-eintracht-fanzine/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-eintracht-fanzine/';
const ref = '../references/frankfurt-erklaert-eintracht-fanzine/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const tiktok = read(`${ref}tiktok-text.md`);
const caption = tiktok.split('```')[1] ?? '';
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = read(`${dir}visuals/Akte.tsx`) + read('../src/formats/frankfurt-erklaert/visuals/Magazine3D.tsx') + read('../src/formats/frankfurt-erklaert/visuals/Waldstadion.tsx');
const contentSrc = read(`${dir}content.ts`);
const compSrc = read(`${dir}FrankfurtErklaertEintrachtFanzine.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const spoken = (t: string) => t.replace(/\{[^|}]*\|([^}]*)\}/g, '$1');
const seg = (id: string) => display(script.segments.find((s: {id: string}) => s.id === id).text);
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertEintrachtFanzine;
/** Alles, was im Bild, im Ton oder in der Caption sichtbar/hörbar werden kann. */
/** Quelltext ohne Kommentare (Kommentare dokumentieren Verbote und erscheinen nie im Bild). */
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const visible = [all, caption, code(scenesSrc), code(contentSrc), code(visualsSrc), JSON.stringify({COVER, OUTRO, EINSTIEG, SPIEL_STUTTGART, AUSGABE, VORWUERFE, ZEITLEISTE, VERFAHREN, KATEGORIE_LABEL})].join(' ');

test('Dramaturgie: Einstieg · Stuttgart · Ausgabe · Auflage · Vorwürfe · Zeitleiste · Verfahren · Unschuldsvermutung, dann Kommentarfrage + Abo-Aufruf', () => {
	assert.deepEqual(FANZINE_SCENES.map((s) => s.id), ['einstieg', 'stuttgart', 'paok', 'auflage', 'vorwuerfe', 'zeitleiste', 'verfahren', 'unschuld', 'outro']);
	assert.deepEqual(FANZINE_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of FANZINE_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	for (const s of FANZINE_SCENES) {
		const text = s.segmentIds.map((id) => seg(id)).join(' ');
		assert.ok(FANZINE_KEYWORDS[s.id]?.length, `Schlüsselwörter für ${s.id}`);
		for (const k of FANZINE_KEYWORDS[s.id]) assert.ok(text.includes(k), `${s.id}: „${k}“ im Text`);
	}
	assert.equal(script.segments.at(-1).text, 'Habt ihr schon von diesem Verfahren gehört? Für mehr Nachrichten aus Frankfurt folgt {FrankfurtRedNews|Frankfurt Rett News}!');
	assert.deepEqual([...OUTRO.question], ['HABT IHR SCHON VON DIESEM', 'VERFAHREN GEHÖRT?']);
	// Titelbild = erste Szene, Texte laut Auftrag
	assert.deepEqual([...COVER.big], ['EINTRACHT-FANZINE', 'VOR GERICHT?']);
	assert.equal(COVER.zusatz, 'ANKLAGE WEGEN TEXT VON 2023');
	assert.equal(EINSTIEG.subline, 'Anklage gegen mutmaßlichen Autor');
	assert.match(scenesSrc, /<FanzineCover morph=\{morph\} meta=\{meta\} \/>/);
});

test('Zahlen im Ton und Bild folgen aus den Daten: 5 Tage, 3.500 Exemplare, 42 Jahre, 2 Tatvorwürfe, August 2026, 3. Dezember 2026', () => {
	assert.equal(SPIEL_STUTTGART.datum, '25.11.2023');
	assert.equal(AUSGABE.datum, '30.11.2023');
	assert.equal(TAGE_SPAETER, 5);
	assert.equal(new Date('2023-11-30').getTime() - new Date('2023-11-25').getTime(), TAGE_SPAETER * 86400000);
	assert.match(seg('s1'), /am 25\. November 2023\.$/);
	assert.match(seg('f1'), /^Fünf Tage später /);
	assert.match(seg('f2'), new RegExp(`Laut Staatsanwaltschaft in einer Auflage von ${AUSGABE.auflageLabel.replace('.', '\\.')} Exemplaren – das ist keine Leserzahl\\.$`));
	assert.equal(AUSGABE.auflage, 3500);
	assert.match(seg('v1'), new RegExp(`^Ein ${VORWUERFE.alter}-jähriger Mann soll`));
	assert.equal(VORWUERFE.module.length, VORWUERFE.anzahl);
	assert.equal(seg('v2'), `Die Vorwürfe lauten ${VORWUERFE.module.map((m) => m.title.charAt(0) + m.title.slice(1).toLowerCase()).join(' und ').replace('straftaten', 'Straftaten').replace('billigung', 'Billigung')}.`);
	assert.deepEqual(STATISTIK, {tage: 5, auflage: 3500, alter: 42, vorwuerfe: 2, anklage: 'AUGUST 2026', berichte: '3. DEZEMBER 2026'});
	assert.deepEqual(ZEITLEISTE.map((z) => z.top), ['NOVEMBER 2023', 'AUGUST 2026', '3. DEZEMBER 2026']);
	// Zähler läuft bis zum gesprochenen Wert, Stapel symbolisch (7 × 500)
	assert.match(scenesSrc, /count\(frame, AUSGABE\.auflage, 2, at3500 \+ 4\)/);
	assert.equal(AUSGABE.auflage % 500, 0);
	assert.match(scenesSrc, /1 STAPEL = 500 GEDRUCKTE EXEMPLARE/);
	// keine Summen/abgeleiteten Fantasiezahlen
	for (const n of ['3.505', '3.542', '3500 Leser', '3.500 Leser', '3.500 Menschen']) assert.ok(!visible.includes(n), `keine Zahl ${n}`);
});

test('Auflage ≠ Leserzahl; Vorwürfe nur laut Staatsanwaltschaft; Anklage ≠ Verurteilung', () => {
	assert.match(scenesSrc, /AUFLAGE<\/span>[\s\S]{0,200}≠[\s\S]{0,200}LESERZAHL/);
	assert.equal(AUSGABE.keineLeserzahl, 'keine Leser- oder Empfängerzahl');
	assert.doesNotMatch(all + caption, /gelesen|Leser haben|Menschen haben (den|das)/);
	assert.match(seg('v1'), /so die Staatsanwaltschaft\.$/);
	assert.match(seg('v1'), /soll den Text verfasst und darin Gewalt gegen Polizisten gerechtfertigt haben/);
	assert.equal(seg('g3'), 'Eine Anklage ist kein Schuldspruch. Es gilt die Unschuldsvermutung.');
	assert.equal(VERFAHREN.waage.left, 'ANKLAGE');
	assert.equal(VERFAHREN.waage.right, 'VERURTEILUNG');
	assert.match(scenesSrc, /LAUT STAATSANWALTSCHAFT · KEIN URTEIL/);
	assert.equal(KATEGORIE_LABEL.vorwurf, 'TATVORWURF');
	// Normen nur mit Titel, keine Absätze oder Tatbestandsvarianten
	assert.deepEqual(VORWUERFE.module.map((m) => m.norm), ['§ 130 StGB', '§ 140 StGB']);
	assert.doesNotMatch(visible, /§\s*1[34]0\s*(Abs\.|Absatz|Nr\.)|Abs\.\s*\d|Absatz \d/);
	assert.doesNotMatch(all + caption, /verurteilt|schuldig\b|Täter\b|überführt|hat gerechtfertigt|rechtfertigte/);
});

test('Zeitleiste: Anklage im August 2026, Berichte am 3. Dezember – kein „erst am 3. Dezember angeklagt“, kein Verschweigen', () => {
	assert.equal(seg('a1'), 'Nach mehrjährigen Ermittlungen wurde schon im August Anklage beim Amtsgericht Frankfurt erhoben.');
	assert.equal(seg('a2'), 'Öffentlich berichtet wurde darüber am 3. Dezember.');
	assert.doesNotMatch(all + caption, /am 3\. Dezember (wurde )?(Anklage|angeklagt)|Anklage am 3\. Dezember|erst (jetzt|am 3\.)|verschwieg|verschwiegen|zurückgehalten|vertuscht|geheim gehalten/i);
	assert.match(scenesSrc, /MEILENSTEINE – NICHT MASSSTABSGETREU/);
	assert.deepEqual(ZEITLEISTE.map((z) => z.kategorie), ['behoerde', 'schritt', 'historisch']);
	assert.match(sources, /Bewusst NICHT verwendet/);
});

test('Verfahren: Entscheidung über das Hauptverfahren offen, Stellungnahme angefragt (keine Antwort ≠ Geständnis), Gericht ohne Termin', () => {
	assert.deepEqual(VERFAHREN.schritte.map((s) => s.status), ['done', 'active', 'open']);
	assert.equal(VERFAHREN.schritte[2].sub, 'Nach zuletzt bekanntem Stand offen');
	assert.equal(seg('g1'), 'Nach dem zuletzt bekannten Stand muss das Gericht noch entscheiden, ob es das Hauptverfahren eröffnet.');
	assert.equal(seg('g2'), 'Der Hessische Rundfunk hatte die Redaktion des Hefts um eine Stellungnahme gebeten, zunächst ohne Antwort.');
	assert.equal(VERFAHREN.stellungnahme.stand, 'Laut hr am 03.12. noch keine Antwort');
	assert.doesNotMatch(all + caption, /schweigt|Schweigen|Geständnis|gesteht|räumt ein|äußert sich nicht, weil/i);
	assert.doesNotMatch(visible, /Hauptverhandlung am|Prozess(beginn|auftakt)|Verhandlungstermin|\bTermin:/);
	// „offen“ ruhig in Bernstein mit „?“ – kein Alarmrot
	assert.match(scenesSrc, /offen: '#FFB547'/);
	assert.match(scenesSrc, /kind === 'offen' \? <QMark/);
});

test('Schutz der Person: kein Name, kein Foto, keine identifizierenden Merkmale, keine erfundene Figur als Autor', () => {
	assert.doesNotMatch(visible, /Arbeitgeber|beruflich|Beruf\b|arbeitet als|wohnt|Wohnort|Nationalität|Staatsangehörig|Vorwort|verantwortlich|Herausgeber|Chefredakt|Fotos? des|Porträt/);
	assert.doesNotMatch(code(scenesSrc), /PersonGlyph|<Person\b|Figure|Silhouette|Portrait|Face\b/);
	assert.match(scenesSrc, /MUTMASSLICHER AUTOR/);
	assert.match(scenesSrc, /eine Person · keine weiteren Angaben/);
	// Alter darf genannt werden (Staatsanwaltschaft), aber nie zusammen mit weiteren Merkmalen
	assert.doesNotMatch(all + caption, /\d{2}-jährige[rn]? (Frankfurter|aus |Fan aus|Polizist|Lehrer|Mitarbeiter)/);
	for (const w of VERBOTEN) {
		const re = new RegExp(`(^|[^A-Za-zÄÖÜäöüß])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-zÄÖÜäöüß]|$)`);
		assert.doesNotMatch(all + ' ' + caption + ' ' + JSON.stringify({COVER, OUTRO, EINSTIEG, SPIEL_STUTTGART, AUSGABE, VORWUERFE, ZEITLEISTE, VERFAHREN}), re, `verboten: ${w}`);
	}
});

test('Heft nur symbolisch: keine Originalüberschrift, keine Zitate, kein Cover, keine Aktenzeichen/Siegel/Unterschriften, keine nachgestellten Ausschreitungen', () => {
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
	assert.match(visualsSrc, /MagazineCoverFace/);
	// keine wörtlichen Zitate aus dem Heft (deutsche Anführungszeichen nur für den Heftnamen und Kommentarfrage)
	const quoted = [...(all + ' ' + code(scenesSrc) + ' ' + caption).matchAll(/„([^“]{2,80})“/g)].map((m) => m[1]);
	for (const q of quoted) assert.ok(/^(Schwarz auf Weiß|\$\{AUSGABE\.heft\.toUpperCase\(\)\}|SCHWARZ AUF WEISS)$/.test(q), `nur Heftname zitiert: „${q}“`);
	assert.doesNotMatch(visible, /Aktenzeichen|Az\.|Js \d|Dienstsiegel|Unterschrift|Gefängnis|Gitter|Handschell|Wasserwerfer|Pyro|Bengalo|Krawall|Randale|Hooligan|Schläger/i);
	assert.doesNotMatch(scenesSrc, /name="(boom|riser|siren|explosion|blast|alarm)"/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /chant|Fangesang|Sprechchor|Blaulicht|PoliceVan|Polizeiwagen/i);
	assert.doesNotMatch(all + caption, /Gen Z|Halloween|Durchsuchung|durchsucht|Landgericht|weitere Verfahren|Fanszene ist|Ultras sind|der Verein (ist|trägt|hat versagt)/i);
	assert.match(scenesSrc, /ILLUSTRATION · STADION STILISIERT, OHNE PUBLIKUM/);
	assert.doesNotMatch(compSrc, /musicSrc/);
});

test('Sprechertext: Adam kurzformat-60 (speed 1.20), Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 60 s nach der Begrüßung, Timeline ≤ 75 s', () => {
	assert.equal(script.voice.profile, 'kurzformat-60');
	assert.deepEqual(voiceSettingsFor(voice, script), {...voice.elevenlabs.voiceSettings, speed: 1.2});
	assert.equal(voice.elevenlabs.voiceId, 'pNInz6obpgDQGcFmaJgB');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.match(script.segments[0].text, /^Ewa, Frankfurt!$/);
	assert.match(JSON.stringify(script), /\{Fanzines\|Fänsiens\}/);
	assert.match(JSON.stringify(script), /\{PAOK\|Paók\}/);
	for (const s of script.segments) assert.ok(s.pauseAfterMs <= 300, `${s.id}: Pause ≤ 300 ms`);
	const chars = script.segments.filter((s: {id: string}) => !['hook1', 'cta'].includes(s.id)).reduce((n: number, s: {text: string}) => n + spoken(s.text).length, 0);
	assert.ok(chars >= 950 && chars <= 1200, `Informationsteil (${chars} gesprochene Zeichen)`);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.specialInfoMaxSeconds);
	assert.ok(String(cfg.sonderausnahme).length > 20 && String(cfg.ausnahme).length > 20);
	assert.equal(cfg.sonderausgabe, undefined);
	const infoEnd = Math.max(...manifest.segments.filter((s) => s.id !== 'cta').map((s) => s.endMs));
	assert.ok(infoEnd <= cfg.infoMaxSeconds * 1000, `Informationsteil ${infoEnd} ms`);
	if (isAdam) {
		const mv = (manifest as unknown as {voice: {voiceId: string; modelId: string; voiceSettings: Record<string, unknown>}}).voice;
		assert.equal(mv.voiceId, 'pNInz6obpgDQGcFmaJgB');
		assert.equal(mv.modelId, 'eleven_multilingual_v2');
		assert.deepEqual(mv.voiceSettings, {...voice.elevenlabs.voiceSettings, speed: 1.2});
		const e1 = manifest.segments.find((s) => s.id === 'e1')!.startMs;
		const cta = manifest.segments.find((s) => s.id === 'cta')!.startMs;
		const info = cta - e1;
		assert.ok(info >= 59500 && info <= 61500, `Information nach der Begrüßung ${info} ms (Auftrag: genau 60 s)`);
		for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400);
	}
	assert.doesNotMatch(compSrc, /edition: true/);
	const tl = erklaertTimelineFor(FANZINE_SCENES, script, manifest, 30, cfg.maxSeconds);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `${tl.durationInFrames} ≤ ${cfg.maxSeconds * 30}`);
	assert.ok(tl.durationInFrames >= Math.ceil((manifest.durationMs / 1000) * 30) + 9, 'Nachlauf ≥ 0,3 s nach der Stimme');
});

test('FrankfurtRedNews, Logo, Prüfbögen, Szenenbilder, Export-Name', () => {
	assert.equal(BRAND_NEWS.name, 'FrankfurtRedNews');
	assert.equal(handleWithAt('news'), '@frankfurtrednews');
	assert.equal(BRAND.logoFile, 'brand/frankfurtred-logo.webp');
	assert.doesNotMatch(JSON.stringify(script) + scenesSrc + caption, /FrankfurtRed3|frankfurtred3|Rett Drei/);
	assert.match(scenesSrc, /handleWithAt\(NEWS\)/);
	assert.match(scenesSrc, /<BrandLogo/);
	assert.doesNotMatch(scenesSrc, /BrandAvatar/);
	assert.match(read(`${dir}FrankfurtErklaertEintrachtFanzineCoverVorschau.tsx`), /handle=\{handleWithAt\('news'\)\}/);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /episode: '#27'/);
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Eintracht_Fanzine_SchwarzAufWeiss_Anklage_05Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.szenenbilder.length, 9);
	const overlay = read(`${dir}FrankfurtErklaertEintrachtFanzineOverlayCheck.tsx`);
	cfg.szenenbilder.forEach((n: string, i: number) => {
		assert.ok(overlay.includes(`name: '${n}'`), `Szenenbild ${n}`);
		assert.ok(overlay.indexOf(`name: '${n}'`) > (i ? overlay.indexOf(`name: '${cfg.szenenbilder[i - 1]}'`) : -1), 'Reihenfolge wie in config');
	});
	assert.match(read('../.github/workflows/video-produzieren.yml'), /- FrankfurtErklaertEintrachtFanzine/);
	assert.match(read('../src/Root.tsx'), /id="FrankfurtErklaertEintrachtFanzine-Szenenbilder"/);
	assert.doesNotMatch(read('../src/Root.tsx'), /DevPreview/);
});

test('Quellenzeile unter den Untertiteln, Titelbild nach COVER_ZONE, Caption mit genau fünf Hashtags und ohne Links', () => {
	const tl = erklaertTimelineFor(FANZINE_SCENES, script, manifest, 30, cfg.maxSeconds);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quelle ≤ 112 Zeichen: ${s.text}`);
		assert.doesNotMatch(s.text, /https?:|www\./);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 8);
	assert.equal(SOURCE_LINE.at(-1)?.text, STAND.label);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.kickerTop >= L.brandBottom && L.heroTop >= L.kickerBottom && L.zusatzTop >= L.heroBottom && L.visualTop >= L.zusatzBottom && L.tagTop >= L.visualBottom && L.metaTop >= L.tagBottom && L.thumbTop >= L.metaBottom);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	for (const line of COVER.big) assert.ok(w(line, L.bigSize) <= L.heroMaxWidth, `Hauptzeile passt: ${line}`);
	assert.ok(w(COVER.zusatz, L.zusatzSize) <= L.heroMaxWidth, 'Zusatzzeile passt');
	assert.ok(540 + (w(COVER.tag, 28) + 100) / 2 <= COVER_ZONE.rightButtonsX + 40, 'Plakette');
	const tags = caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? [];
	assert.deepEqual(tags, ['#Frankfurt', '#Eintracht', '#Justiz', '#Nachrichten', '#FYP']);
	assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
	assert.match(caption, /Recherchestand 05\.12\.2026, 21:50 Uhr/);
	assert.match(sources, /Recherchestand:?\*{0,2} 05\.12\.2026, 21:50 Uhr/);
});

test('Fertige Folgen unverändert: Änderungen nur in #27, neue Bausteine als neue Dateien', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return; // ohne git (z. B. Archiv-Build) nicht prüfbar
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-(eintracht-fanzine|mosyd-jugend|alkohol-klinikfaelle|abschiebung-zeil|genz-demoroute-12dez|genz-behoerdenbilanz-12dez)/, `nur #27 bzw. die neuen Folgen #28/#29 geändert: ${f}`);
	// ältere Folgen importieren die neuen Bausteine nicht
	assert.equal(videos.FrankfurtErklaertGenZKonferenz.outputName, 'FrankfurtRedNews_GenZ_BundesweiteKonferenz_GenerationAufbruch_04Dez2026');
	assert.doesNotMatch(read('../src/videos/frankfurt-erklaert-genz-konferenz/scenes/Scenes.tsx'), /Waldstadion|Magazine3D/);
});
