/**
 * #32 FrankfurtErklaertGenZBehoerdenbilanz – Versammlungen Sa 12.12.2026. Fassung ZEITBEZUG 'heute' (Veröffentlichung am Versammlungstag,
 * Wunsch des Kanalbetreibers: „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“, Bilanz ausdrücklich noch offen) bzw.
 * 'danach' (Bilanz-Fassung nach belegten Ergebnissen):
 * Erwartung (500 + 300 = 800, Summe ≠ Zählung) · Verfassungsschutz nur als Einschätzung vor den Demos (keine Zahl, kein Prozentwert) ·
 * tatsächliche Ergebnisse nur aus belegten Veröffentlichungen (offen ≠ 0, nichts erfunden, keine Platzhalter im Ton) · Polizeikategorien
 * getrennt, nie addiert · Auflagen nur für Versammlung 2 · keine Wiederholung der Demoroute (#31) · keine privaten Chatbilder ·
 * Audio Engine V1 · Information exakt ≈ 65 s nach der Begrüßung (Sonderausgabe, Grenze 80 s).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {
	abweichungProzent,
	anzeigeWert,
	BILANZ_STATUS,
	differenz,
	differenzText,
	figuren,
	formatZahl,
	OFFEN_TEXT,
	skalenMax,
	summeErwartung,
	type Messwert,
	type VergleichsPosten,
	type ZahlWert,
} from '../src/formats/frankfurt-erklaert/visuals/erwartung-bilanz.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, OUTRO, SOURCE_LINE, STAND, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/content.ts';
import {BILANZ_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/cover-layout.ts';
import {
	AUFLAGEN,
	DATEN,
	ERGEBNIS,
	ERWARTUNG_SUMME,
	KENNZAHL_LABEL,
	LFV,
	NAHVERKEHR,
	ONLINE,
	POLIZEI_VORAB,
	POSTEN,
	VERSAMMLUNGEN,
	ZEITBEZUG,
} from '../src/videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/data/bilanz.ts';
const HEUTE = ZEITBEZUG === 'heute';
import {BILANZ_KEYWORDS, BILANZ_SCENES} from '../src/videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/plan.ts';

const dir = '../src/videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/';
const ref = '../references/frankfurt-erklaert-genz-behoerdenbilanz-12dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const videos = JSON.parse(read('../config/videos.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const compSrc = read(`${dir}FrankfurtErklaertGenZBehoerdenbilanz.tsx`);
const contentSrc = read(`${dir}content.ts`);
const dataSrc = read(`${dir}data/bilanz.ts`);
const overlay = read(`${dir}FrankfurtErklaertGenZBehoerdenbilanzOverlayCheck.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const isAdam = String(manifest.source).startsWith('elevenlabs');
const cfg = videos.FrankfurtErklaertGenZBehoerdenbilanz;
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
/** Alles, was im Bild oder im Ton erscheinen kann. */
const visible = [all, code(scenesSrc), code(contentSrc), JSON.stringify({COVER, OUTRO, TITEL, VORSCHAU, VERSAMMLUNGEN, AUFLAGEN, LFV, POLIZEI_VORAB, NAHVERKEHR, ONLINE})].join(' ');
const tiktokPath = new URL(`${ref}tiktok-text.md`, import.meta.url);
const hasTiktok = readdirSync(new URL(ref, import.meta.url)).includes('tiktok-text.md');

test('Dramaturgie: Erwartung → Verfassungsschutz → Verlauf → Polizeibilanz → Stadt → Abschluss → Kommentarfrage/Abo-Aufruf', () => {
	assert.deepEqual(BILANZ_SCENES.map((s) => s.id), ['einstieg', 'erwartung', 'lfv', 'verlauf', 'polizei', 'stadt', 'fazit', 'outro']);
	assert.deepEqual(BILANZ_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id));
	for (const s of BILANZ_SCENES.slice(1)) assert.ok((s.transitionInFrames ?? 0) <= 10);
	if (STAND.final) {
		for (const [scene, words] of Object.entries(BILANZ_KEYWORDS)) {
			const spec = BILANZ_SCENES.find((s) => s.id === scene);
			assert.ok(spec, `Szene ${scene}`);
			const text = spec.segmentIds.map(seg).join(' ');
			for (const w of words) assert.ok(text.includes(w), `Schlüsselwort „${w}“ in ${scene}`);
		}
	}
	assert.equal(
		seg('cta'),
		HEUTE
			? 'Sollen wir euch über die Bilanz und neue Informationen der Behörden auf dem Laufenden halten? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!'
			: 'Sollen wir euch auch über die weitere Aufarbeitung und neue Informationen der Behörden auf dem Laufenden halten? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!',
	);
});

test('Zeitbezug: Fassung „heute“ (Lage am Versammlungstag, nichts vorweggenommen) bzw. „danach“ (gestern, keine Vorschau)', () => {
	if (HEUTE) {
		assert.match(seg('a1'), /^Heute/);
		assert.match(seg('c1'), /^Gestern warnte/, 'Warnung des Verfassungsschutzes vom Freitag = gestern');
		assert.match(seg('b1'), /^Angemeldet sind laut Ordnungsamt zwei Demonstrationen/);
		// Bilanz und Zahlen ausdrücklich offen – kein vorweggenommener Verlauf
		assert.match(seg('d1'), /noch offen/);
		assert.match(seg('d3'), /Zahlen der Polizei lagen bei Redaktionsschluss noch nicht vor/);
		assert.match(seg('g1'), /Bilanz steht noch aus/);
		assert.doesNotMatch(all, /(verlief|verliefen|blieb|blieben)\b[^.]*(friedlich|ruhig)|\bkamen\b|nahmen [^.]* teil|Festnahmen|Ausschreitungen|weniger als erwartet|mehr als erwartet/i);
		assert.doesNotMatch(all, /\bmorgen\b|\bSonntag\b|\bgestern (fanden|gab es|zogen)/i);
		assert.equal(ERGEBNIS.status, 'NOCH OFFEN');
		assert.equal(DATEN.veroeffentlichung, 'Samstag, 12.12.2026');
	} else {
		assert.match(seg('a1'), /^Gestern/);
		assert.doesNotMatch(all, /\b(heute|morgen) (finden|beginnen|gibt es|startet|starten)|bleibt abzuwarten|werden kommen/i);
		assert.doesNotMatch(all, /\bheute\b/i, 'kein „heute“ über den Veranstaltungstag');
		assert.match(seg('b1'), /hatte .* angekündigt/, 'Erwartungen im Plusquamperfekt (vorher)');
		assert.match(seg('c1'), /hatte .* gewarnt/);
	}
});

test('Erwartung: 500 + 300 = 800 als Summe der Erwartungen, keine Zählung', () => {
	assert.equal(VERSAMMLUNGEN.length, 2);
	assert.deepEqual(VERSAMMLUNGEN.map((v) => v.erwartet.wert), [500, 300]);
	for (const v of VERSAMMLUNGEN) {
		assert.equal(v.erwartet.status, 'ERWARTUNG');
		assert.equal(v.erwartet.urheber, 'ordnungsamt');
	}
	assert.equal(ERWARTUNG_SUMME.wert, 800);
	assert.equal(summeErwartung(POSTEN), 800);
	assert.match(seg('b2'), /fünfhundert .* dreihundert/);
	assert.match(seg('b3'), /achthundert – eine Erwartung, keine Zählung/);
	assert.match(scenesSrc, /ERWARTET/);
	// Online-Ankündigungen nie als Teilnahme, keine eigene Hochrechnung („5.000“)
	assert.match(ONLINE.hinweis, /ONLINE-ANKÜNDIGUNG ≠ TEILNAHME/);
	assert.doesNotMatch(visible, /5\.000|fünftausend|zehnmal|zehnfach|10-?mal|×\s*10/i, 'kein Multiplikator, keine Hochrechnung');
	// keine Zuordnung einer Initiative zu einer Versammlung im Bild
	for (const v of VERSAMMLUNGEN) assert.doesNotMatch(`${v.label} ${v.start}`, /Gen Z|Jugend organisiert|Generation Aufbruch/i);
});

test('Verfassungsschutz: Einschätzung vor den Demos, Wortlaut laut hessenschau, keine Zahl und kein Prozentwert', () => {
	assert.equal(LFV.status, 'BEHÖRDLICHE EINSCHÄTZUNG');
	assert.equal(LFV.datum, '11.12.2026');
	assert.match(seg('c2'), /Laut hessenschau/);
	assert.match(seg('c2'), /linksextremistischen Personenpotenzial im niedrigen dreistelligen Bereich/);
	assert.match(seg('c3'), /Einschätzung – keine Teilnehmerzahl und kein Nachweis von Straftaten/);
	assert.deepEqual([...LFV.keine], ['KEINE TEILNEHMERZAHL', 'KEIN NACHWEIS VON STRAFTATEN', 'KEINE EINSTUFUNG DER DEMO']);
	assert.match(sources, /niedrigen dreistelligen Bereich/);
	// nie in eine Zahl oder einen Anteil umgerechnet
	assert.doesNotMatch(visible, /\b(100|101|150|200|199)\s*(Personen|Extremist|Linksextrem)/i);
	assert.doesNotMatch(visible, /\d+\s*(%|Prozent).{0,40}(extrem|Verfassungsschutz)|(extrem|Verfassungsschutz).{0,40}\d+\s*(%|Prozent)/i);
	assert.doesNotMatch(visible, /Gesichtserkennung|Fadenkreuz|Zielperson|Gefährder/i);
	// keine Gleichsetzung
	assert.doesNotMatch(visible, /Gen Z (ist|sind) (links)?extrem|extremistische Demo|Extremisten-Demo/i);
	// Nachträgliche Bestätigung nur mit Beleg
	if (ERGEBNIS.lfvNachtraeglich.art === 'offen' && STAND.final && !HEUTE) {
		assert.match(all, /nicht öffentlich belegt|bislang nicht|liegt .* nicht vor/, 'offene Bestätigung im Ton benannt');
	}
});

test('Ergebnisse: nur belegte Angaben – offen ≠ 0, nichts erfunden, keine Platzhalter im Ton', () => {
	const ergebnisWerte: Messwert[] = [
		...ERGEBNIS.teilnahme.v1,
		...ERGEBNIS.teilnahme.v2,
		...ERGEBNIS.polizei.map((p) => p.wert),
		ERGEBNIS.auflagenVerstoesse,
		ERGEBNIS.lfvNachtraeglich,
		ERGEBNIS.verkehr,
		ERGEBNIS.handel,
	];
	for (const m of ergebnisWerte) {
		if (m.art === 'offen') continue;
		assert.ok(m.quelle.length > 5 && m.stand.length >= 5, `Beleg für ${JSON.stringify(m)}`);
		assert.ok(['TATSÄCHLICHE BILANZ', 'VORLÄUFIGER STAND'].includes(m.status), `Ergebnis-Status ${m.status}`);
		assert.ok(sources.includes(m.quelle.slice(0, 18)), `Ergebnisquelle im Quellenbericht: ${m.quelle}`);
	}
	if (ERGEBNIS.status === 'NOCH OFFEN') {
		assert.equal(ERGEBNIS.verlauf, null);
		assert.deepEqual(ERGEBNIS.polizei, []);
		assert.deepEqual(ERGEBNIS.teilnahme, {v1: [], v2: []});
	}
	// Polizeikategorien getrennt, jede höchstens einmal, nie summiert
	const ids = ERGEBNIS.polizei.map((p) => p.id);
	assert.equal(new Set(ids).size, ids.length);
	for (const id of ids) assert.ok(KENNZAHL_LABEL[id]);
	assert.doesNotMatch(code(scenesSrc), /polizei\.reduce|INSGESAMT \d|GESAMT: \d/);
	// Platzhalter dürfen nie vertont werden
	const platzhalter = script.segments.filter((s: {text: string}) => /PLATZHALTER/.test(s.text)).map((s: {id: string}) => s.id);
	if (isAdam || STAND.final) assert.deepEqual(platzhalter, [], `Platzhalter in ${platzhalter.join(', ')}`);
	assert.doesNotMatch(script.sampleText, /PLATZHALTER/);
	if (STAND.final && !HEUTE) assert.notEqual(ERGEBNIS.status, 'NOCH OFFEN', 'Bilanz-Fassung braucht eine belegte Bilanz');
	// Polizei nur, was veröffentlicht ist: keine Zahl der Einsatzkräfte vorab
	assert.equal(POLIZEI_VORAB.kraefte.art, 'text');
	assert.doesNotMatch(all, /\d[\d.]* (Einsatzkräfte|Polizisten|Beamte)/);
	// Unschuldsvermutung, keine Vorverurteilung
	assert.doesNotMatch(visible, /Täter|Randalierer|Chaoten|Krawallmacher/);
});

test('Auflagen: nur Versammlung 2, Verstöße nur mit Beleg', () => {
	assert.deepEqual(VERSAMMLUNGEN[0].auflagen, []);
	assert.deepEqual([...VERSAMMLUNGEN[1].auflagen].sort(), AUFLAGEN.map((a) => a.id).sort());
	assert.equal(AUFLAGEN.length, 5);
	assert.equal(VERSAMMLUNGEN[1].label, 'VERSAMMLUNG 2');
	assert.match(scenesSrc, /AUFLAGEN · NUR \{v2\.label\}/, 'Auflagenkarte nennt nur Versammlung 2');
	assert.match(sources, /75 dB\(A\)/);
	if (ERGEBNIS.auflagenVerstoesse.art === 'offen') assert.doesNotMatch(all, /gegen (die )?Auflagen verstoßen|Verstöße gegen die Auflagen (wurden|gab)/);
});

test('Abgrenzung: keine Wiederholung der Demoroute (#31), kein Halloween-Rückblick, keine Mobilisierung', () => {
	assert.doesNotMatch(all, /Friedberger|Reuterweg|Grüneburgweg|Bleichstraße|Eschenheimer|Gordie|Gordi|Weihnachtsmann|Sticker/);
	assert.doesNotMatch(visible, /Gordie|Weihnachtsmann|Mainzer Landstraße|Platz der Republik/);
	assert.doesNotMatch(all, /Halloween|einunddreißigsten Oktober|31\. Oktober|181|Plünder/);
	assert.doesNotMatch(visible, /kommt (alle|vorbei)|seid dabei|macht mit|nächste Demo|exklusiv/i);
	assert.doesNotMatch(visible, /@beagegenrechts/);
	assert.doesNotMatch(all, /#\d+|Folge \d/);
});

test('Private Chat-Screenshots nie im Repository, nie im Video', () => {
	const files = execFileSync('git', ['ls-files', '--others', '--cached', '--exclude-standard'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'}).split('\n');
	for (const f of files) {
		if (/genz-behoerdenbilanz/.test(f)) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i, `kein Bild in der Folge: ${f}`);
	}
	for (const f of readdirSync(new URL(ref, import.meta.url))) assert.doesNotMatch(f, /\.(jpe?g|png|webp|heic)$/i);
	assert.doesNotMatch(scenesSrc, /<Img|staticFile\(['"][^'"]*\.(jpe?g|png)/);
});

test('Erwartung-⇄-Bilanz-Logik: offen ≠ 0, Differenz nur bei vergleichbaren Zahlen, kein Prozentwert ohne Freigabe', () => {
	const erw: ZahlWert = {art: 'zahl', wert: 500, urheber: 'ordnungsamt', quelle: 'Test', stand: '10.12.2026', status: 'ERWARTUNG'};
	const tats = (wert: number, praefix?: ZahlWert['praefix']): ZahlWert => ({art: 'zahl', wert, praefix, urheber: 'polizei', quelle: 'Test', stand: '12.12.2026', status: 'VORLÄUFIGER STAND'});
	assert.equal(differenz(erw, {art: 'offen'}), null);
	assert.equal(differenz(erw, undefined), null);
	assert.equal(anzeigeWert({art: 'offen'}), OFFEN_TEXT);
	assert.deepEqual(differenz(erw, tats(800)), {wert: 300, gerundet: false});
	assert.equal(differenzText(erw, tats(800)), '300 MEHR ALS ERWARTET');
	assert.equal(differenzText(erw, tats(300, 'rund')), 'RUND 200 WENIGER ALS ERWARTET');
	assert.equal(differenz(erw, tats(300, 'mindestens')), null, 'einseitige Angaben ohne Differenz');
	assert.equal(differenz(erw, {art: 'spanne', von: 300, bis: 400, urheber: 'polizei', quelle: 'Test', stand: 'x', status: 'VORLÄUFIGER STAND'}), null);
	const p: VergleichsPosten = {id: 'x', label: 'X', erwartet: erw, tatsaechlich: [tats(1000)]};
	assert.equal(abweichungProzent(p, tats(1000)), null);
	assert.equal(abweichungProzent({...p, vergleichbar: true}, tats(1000)), 100);
	assert.equal(skalenMax([p]), 1000);
	assert.equal(formatZahl(12500), '12.500');
	assert.deepEqual(figuren(500, 10), {voll: 50, rest: 0});
	assert.equal(BILANZ_STATUS.length, 6);
	for (const s of BILANZ_STATUS) assert.ok(s === s.toUpperCase());
	// POSTEN der Folge: noch keine prozentuale Abweichung (Erwartung des Ordnungsamts ≠ Zählung der Polizei)
	for (const posten of POSTEN) assert.notEqual(posten.vergleichbar, true);
});

test('Sprechertext: Adam kurzformat-60, Ewa→Eywa, Pausen ≤ 400 ms, Information ≈ 65 s nach der Begrüßung, Timeline ≤ 80 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(seg('hook1'), 'Ewa, Frankfurt!');
	assert.equal(applyAussprache('Ewa, Frankfurt!', ausspracheFor(voice, script.videoId)), '{Ewa|Eywa}, Frankfurt!');
	assert.doesNotMatch(all, /Eywa/);
	assert.match(segText('cta'), /\{FrankfurtRedNews\|Frankfurt Rett News\}/);
	// „Gen Z“ nie direkt nach „zwei“/„der“ (Whisper-Regel)
	assert.doesNotMatch(all, /\b(zwei|der) Gen[ -]Z/i);
	assert.equal(cfg.maxSeconds, FORMAT.editionMaxSeconds);
	assert.equal(cfg.infoMaxSeconds, FORMAT.editionInfoMaxSeconds);
	assert.ok(cfg.sonderausgabe && !cfg.sonderausnahme);
	assert.match(compSrc, /edition: true/);
	assert.equal(script.maxPauseMs, 400);
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	if (isAdam) {
		const info = (byId.cta.startMs - byId.hook1.endMs) / 1000;
		assert.ok(info >= 64.5 && info <= 65.5, `Information nach der Begrüßung ${info.toFixed(2)} s ≈ 65 s`);
		assert.ok(byId.g1.endMs <= cfg.infoMaxSeconds * 1000, `Informationsteil ${byId.g1.endMs} ms`);
		for (let i = 1; i < manifest.segments.length; i++) {
			const gap = manifest.segments[i].startMs - manifest.segments[i - 1].endMs;
			assert.ok(gap <= 400, `Pause vor ${manifest.segments[i].id}: ${gap} ms`);
		}
	}
	const tl = erklaertTimelineFor(BILANZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	assert.ok(tl.durationInFrames <= cfg.maxSeconds * 30, `Timeline ${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: #32 nicht in der Legacy-Liste, dezente Akzente, keine Alarm-/Gewaltgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#32'));
	assert.equal(audioEngineForEpisode('#32'), 'v1');
	assert.match(compSrc, /episode: '#32'/);
	assert.match(compSrc, /name: 'atmo\.city'/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z]+)"(?: variant="([a-z]+)")?/g)].map((m) => `${m[1]}.${m[2] ?? ''}`);
	assert.ok(sfx.length >= 8 && sfx.length <= 26, `${sfx.length} Effekte`);
	for (const s of sfx) assert.match(s, /^(whoosh|paper|news|data|map|reveal|impact|foley)\./, `nur dezente Familien: ${s}`);
	assert.doesNotMatch(scenesSrc, /name="(riser|crowd|siren|boom|stamp)"|variant="(deep|stamp|footsteps|door)"/);
	assert.ok(sfx.filter((s) => s.startsWith('impact.')).length <= 2, 'höchstens zwei Impact-Akzente');
});

test('FrankfurtRedNews, Prüfbögen, Szenenbilder, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, HEUTE ? 'FrankfurtRedNews_GenZ_FFM_Behoerden_Erwartungen_12Dezember_Veroeffentlichung_12Dez2026' : 'FrankfurtRedNews_GenZ_FFM_Behoerdenbilanz_12Dezember_Veroeffentlichung_13Dez2026');
	assert.equal(cfg.thumbnailName, `${cfg.outputName}_THUMBNAIL`);
	assert.equal(cfg.infografikName, HEUTE ? 'FrankfurtRedNews_GenZ_FFM_Lage_12Dezember2026' : 'FrankfurtRedNews_GenZ_FFM_Bilanz_12Dezember2026');
	assert.equal(cfg.szenenbilder.length, 10);
	for (const n of cfg.szenenbilder) assert.match(overlay, new RegExp(`name: '${n}'`), `Szenenbild ${n}`);
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /subtitleFit: true/);
	// Titelbild
	if (HEUTE) {
		assert.equal(VORSCHAU, 'GEN Z HEUTE: WAS ERWARTEN DIE BEHÖRDEN?');
		assert.equal(COVER.kicker, 'GEN Z HEUTE');
		assert.deepEqual([...COVER.big], ['WAS ERWARTEN', 'DIE BEHÖRDEN?']);
		assert.doesNotMatch(JSON.stringify(COVER), /BILANZ DER BEHÖRDEN|WIE VIELE KAMEN/, 'keine Bilanz-Schlagzeile vor der Bilanz');
	} else {
		assert.equal(VORSCHAU, 'GEN Z: DIE BILANZ DER BEHÖRDEN');
		assert.equal(COVER.kicker, 'GEN Z');
		assert.deepEqual([...COVER.big], ['DIE BILANZ', 'DER BEHÖRDEN']);
	}
	assert.equal(COVER.datum, '12. DEZEMBER · FRANKFURT');
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	const order = [L.brandBottom, L.kickerTop, L.kickerBottom, L.heroTop, L.heroBottom, L.line3Top, L.line3Bottom, L.dateTop, L.dateBottom, L.viewTop, L.viewBottom, L.sourceTop, L.sourceBottom, L.metaTop, L.metaBottom, L.thumbTop];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom);
	assert.ok(L.thumbBottom <= COVER_ZONE.coreBottom);
	assert.ok(L.sideMin >= COVER_ZONE.side);
	const w = (t: string, size: number) => t.length * size * 0.62;
	const max = 1080 - 2 * L.sideMin;
	assert.ok(w(COVER.big[0], L.heroSize) <= max, `${COVER.big[0]} passt`);
	assert.ok(w(COVER.big[1], L.line3Size) <= max, `${COVER.big[1]} passt`);
	assert.ok(w(`${COVER.kicker}:`, L.kickerSize) <= max);
	assert.ok(COVER.thumb.length * 19 * 0.62 <= 920, 'Standzeile im PNG passt');
	// „800 ERWARTET – WIE VIELE KAMEN WIRKLICH?“ nur mit tatsächlichen Zahlen für beide Versammlungen
	if (/WIE VIELE KAMEN/.test(JSON.stringify(COVER))) {
		assert.ok(ERGEBNIS.teilnahme.v1.some((m) => m.art !== 'offen') && ERGEBNIS.teilnahme.v2.some((m) => m.art !== 'offen'));
	}
	// Quellenzeile
	const tl = erklaertTimelineFor(BILANZ_SCENES, script, manifest, 30, cfg.maxSeconds, true);
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 8);
	// Kennzeichnung
	assert.match(scenesSrc, /ILLUSTRATION · STILISIERT/);
	assert.match(scenesSrc, /SYMBOLISCHE DARSTELLUNG/);
	assert.match(dataSrc, /export const STAND/);
});

test('Quellenbericht: Recherchestand, Bewusst NICHT verwendet, nicht abrufbare Quellen offen benannt', () => {
	assert.match(sources, /Recherchestand/);
	assert.match(sources, /Bewusst NICHT verwendet/);
	assert.match(sources, /frankfurt\.de/);
	assert.match(sources, /nicht umgangen/);
	assert.match(sources, /Meldung 1526|1526/);
	if (STAND.final) assert.ok(sources.includes(STAND.label.slice(0, 30)) || sources.includes(STAND.time), 'finaler Stand im Quellenbericht');
	if (hasTiktok) {
		const caption = readFileSync(tiktokPath, 'utf8').split('```')[1] ?? '';
		assert.equal((caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g) ?? []).length, 5);
		assert.doesNotMatch(caption, /https?:|www\.|\.de\//);
		assert.doesNotMatch(caption, /kommt alle|Halloween/i);
	}
});

test('Fertige Folgen unverändert: Änderungen nur in #32', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-genz-behoerdenbilanz-12dez/, `nur #32 geändert: ${f}`);
});

test('Untertitel: lange Wörter passen in die Untertitelbreite', async () => {
	const {fitSubtitleFontSize} = await import('../src/components/subtitles/subtitle-fit.ts');
	const maxWidth = 1080 - 64 - 150;
	for (const w of all.split(/\s+/)) {
		if (/PLATZHALTER/.test(w)) continue;
		const size = fitSubtitleFontSize([w], 74, maxWidth);
		assert.ok(w.length * size * 0.64 + size * 0.26 <= maxWidth, w);
		assert.ok(size >= 52, `${w}: nicht zu klein`);
	}
});
