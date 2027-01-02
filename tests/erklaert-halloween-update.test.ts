/**
 * #43 FrankfurtErklaertHalloweenUpdate2026 – „Halloween-Update: zweiter Tatverdächtiger abgeschoben und bis zu 600.000 Euro für Geschäfte“ (Do 24.12.2026).
 * Erste reguläre Folge mit Frankfurt World 2.0 und Camera Engine 2.0. Eine Datenquelle (data/fakten.ts): zwei getrennte Nachrichten (Rückführungen laut
 * Innenministerium · Hilfefonds von Stadt und Land) · Tatverdächtiger ≠ Täter · Abschiebung ≠ Strafurteil · 600.000 € = Gesamtfonds „bis zu“ ·
 * 31.01.2027 = Frist nur für die Strafanzeige · Registrierung ≠ Förderantrag · Information exakt 60 s (a1 → Kommentarfrage).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-halloween-update-24dez/content.ts';
import {HALLO_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-halloween-update-24dez/cover-layout.ts';
import {CHRONIK, FALL2, FOERDERUNG, FONDS, FRIST, HINWEIS, MERKEN, MITTEILUNGEN, monatsRaster, OFFEN, RECHT, STAND, UNTERLAGEN, VERTEILER} from '../src/videos/frankfurt-erklaert-halloween-update-24dez/data/fakten.ts';
import {pfade, PRUEFPUNKTE} from '../src/videos/frankfurt-erklaert-halloween-update-24dez/fahrten.ts';
import {HALLO_KEYWORDS, HALLO_SCENES} from '../src/videos/frankfurt-erklaert-halloween-update-24dez/plan.ts';
import {checkCamera} from '../src/world/camera/engine.ts';
import {dekodiere} from '../src/world/stadt.ts';

const dir = '../src/videos/frankfurt-erklaert-halloween-update-24dez/';
const ref = '../references/frankfurt-erklaert-halloween-update-24dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const cfg = JSON.parse(read('../config/videos.json')).FrankfurtErklaertHalloweenUpdate2026;
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const infografik = read(`${dir}scenes/Infografik.tsx`);
const visualsSrc = ['ladenzeile.ts', 'Aktenwelt.tsx', 'Werkstatt.tsx'].map((f) => read(`${dir}visuals/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertHalloweenUpdate2026.tsx`);
const overlay = read(`${dir}FrankfurtErklaertHalloweenUpdate2026OverlayCheck.tsx`);
/** Anzeigeform; geschützte Leerzeichen (halten „31. Januar“ zusammen) zählen als normale. */
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\u00A0/g, ' ');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^import .*$/gm, '');
const visible = [all, code(scenesSrc), code(infografik), code(visualsSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	assert.ok(a >= 0, name);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};
const timeline = () => erklaertTimelineFor(HALLO_SCENES, script, manifest, 30, cfg.maxSeconds);

test('Dramaturgie: Main → Zeil → Karte → Vorwürfe → Recht → Ladenzeile → Schaden → Unterlagen → Frist → Verteiler → Frage → Abo', () => {
	assert.deepEqual(HALLO_SCENES.map((s) => s.id), ['einstieg', 'chronik', 'karte', 'vorwurf', 'recht', 'fonds', 'schaden', 'unterlagen', 'frist', 'verteiler', 'frage', 'outro']);
	assert.deepEqual(HALLO_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	const words = manifest.captions.map((c) => c.text.trim().replace(/[.,:;!?]/g, '').toLowerCase());
	for (const sc of HALLO_SCENES) {
		const kw = HALLO_KEYWORDS[sc.id] ?? [];
		assert.ok(kw.length >= 3, `Wort-Cues für ${sc.id}`);
		for (const k of kw) assert.ok(words.some((w) => w.startsWith(k.replace(/[.,:;!?]/g, '').toLowerCase())), `Cue „${k}“ kommt im Ton vor`);
	}
});

test('Rückführungen: Daten, Zielstaaten und Tatverdächtige getrennt, Schweiz = Zielstaat', () => {
	assert.match(seg('a1'), /zweiter Tatverdächtiger abgeschoben/);
	assert.equal(seg('b1'), 'Am 4. Dezember wurde bereits ein Mann nach Tunesien abgeschoben.');
	assert.equal(seg('c1'), 'Am 21. Dezember folgte eine weitere Abschiebung in die Schweiz.');
	assert.equal(seg('c2'), 'Dort lief laut Hessens Innenministerium noch ein Asylverfahren.');
	assert.deepEqual(CHRONIK.map((c) => [c.datum, c.sub]), [['31.10.2026', 'AUF DER ZEIL'], ['04.12.2026', 'TUNESIEN'], ['21.12.2026', 'SCHWEIZ']]);
	assert.deepEqual([MITTEILUNGEN.innen, MITTEILUNGEN.fonds], ['22.12.2026', '23.12.2026'], 'Veröffentlichung ≠ Ereignis');
	assert.equal(FALL2.alter, '33 JAHRE');
	assert.deepEqual([...FALL2.vorwuerfe], ['GEFÄHRLICHE KÖRPERVERLETZUNG', 'KÖRPERVERLETZUNG']);
	assert.match(szene('KarteScene'), /ZIELSTAAT/);
	assert.match(HINWEIS.karte, /KEINE REISEROUTE/);
	assert.doesNotMatch(visible, /algeri|25-jähr|25 JAHRE|Staatsangehörigkeit|Heimatland|Herkunft/i, 'Staatsangehörigkeit nur in der Caption');
	assert.doesNotMatch(visible, /Flugzeug|Handschelle|Gitter|Fahndungsfoto|Richterhammer/i);
});

test('Tatverdächtiger ≠ Täter, Abschiebung ≠ Strafurteil, Unschuldsvermutung sichtbar', () => {
	assert.equal(seg('d1'), 'Wichtig dabei: Eine Abschiebung ist kein Strafurteil.');
	assert.match(seg('c3'), /vorgeworfen\.$/);
	assert.deepEqual([...RECHT.zeilen], ['ABSCHIEBUNG', '≠ STRAFURTEIL']);
	assert.deepEqual(RECHT.ebenen.map((e) => e.kopf), ['AUFENTHALTSRECHT', 'STRAFRECHT']);
	assert.equal(FALL2.vermutung, 'ES GILT DIE UNSCHULDSVERMUTUNG');
	assert.match(szene('VorwurfScene'), /FALL2\.vermutung/);
	assert.match(szene('VorwurfScene'), /LAUT INNENMINISTERIUM/);
	assert.doesNotMatch(visible, /\bTäter|verurteilt|schuldig|überführt|Freispruch|Verfahren eingestellt|VERFAHREN BEENDET/i);
});

test('Hilfefonds: 600.000 € immer „bis zu“ und als Gesamtfonds, kein Betrag je Betrieb, kein Bezug zu Tatverdächtigen', () => {
	assert.equal(seg('e2'), 'Für den gemeinsamen Hilfefonds von Stadt und Land sind insgesamt bis zu 600.000 Euro vorgesehen.');
	assert.equal(seg('e3'), 'Die Summe gilt für alle Betriebe zusammen.');
	assert.deepEqual([FONDS.bis, FONDS.betrag, FONDS.art, FONDS.klar], ['BIS ZU', '600.000 €', 'VORAUSSICHTLICHER GESAMTFONDS', 'GESAMT – NICHT PRO GESCHÄFT']);
	for (const m of visible.matchAll(/600\.000/g)) {
		const vor = visible.slice(Math.max(0, m.index - 60), m.index);
		assert.ok(/bis zu\s*$/i.test(vor) || /betrag: '$/.test(vor), `„bis zu“ vor 600.000: …${vor.slice(-40)}`);
	}
	assert.match(FOERDERUNG.kopf, /ANTEILIGE/);
	assert.match(seg('f1'), /^Anfang 2027 sollen Betriebe anteilige Hilfe für Sachschäden und Selbstbeteiligungen beantragen können\.$/);
	const texte = [all, code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
	assert.doesNotMatch(texte, /\d ?(%|Prozent)/, 'keine Förderquote');
	assert.doesNotMatch(visible, /pro Betrieb \d|Auszahlung ab|garantiert|(?<!3)1\. Januar|01\.01\./i);
	for (const s of ['KarteScene', 'VorwurfScene', 'RechtScene', 'ChronikScene']) assert.doesNotMatch(szene(s), /FONDS|600|€/, `${s}: kein Betrag neben dem Tatverdacht`);
	for (const s of ['FondsScene', 'SchadenScene', 'UnterlagenScene', 'FristScene', 'VerteilerScene', 'FrageScene']) assert.doesNotMatch(szene(s), /FALL2|CHRONIK|TATVERD/, `${s}: kein Tatverdacht neben den Hilfen`);
});

test('Frist: Sonntag, 31. Januar 2027 gilt nur für die Strafanzeige; Kalender mathematisch richtig', () => {
	assert.equal(seg('h1'), 'Entscheidend ist der 31. Januar.');
	assert.equal(seg('h2'), 'Bis dahin muss die Strafanzeige bei der Polizei erfolgt sein.');
	assert.equal(seg('h3'), 'Das ist keine Antragsfrist.');
	assert.equal(seg('i0'), 'Wann genau die Anträge starten, ist noch offen.');
	assert.deepEqual([FRIST.art, FRIST.nicht, FRIST.offen, FRIST.datumLang], ['FRIST FÜR DIE STRAFANZEIGE', 'KEINE ANTRAGSFRIST', 'Antragsfrist noch offen', '31. JANUAR 2027']);
	assert.equal(new Date(Date.UTC(FRIST.jahr, FRIST.monat - 1, FRIST.tag)).getUTCDay(), 0, 'Sonntag');
	const r = monatsRaster(2027, 1);
	assert.deepEqual(r[0], [null, null, null, null, 1, 2, 3], '1. Januar 2027 = Freitag');
	assert.deepEqual(r[r.length - 1], [25, 26, 27, 28, 29, 30, 31]);
	assert.equal(r.length, 5);
	assert.doesNotMatch(visible, /Countdown|noch \d+ Tage|24 Uhr|Mitternacht/i);
	assert.ok(OFFEN.includes('Antragsfrist') && OFFEN.includes('Förderquote'));
});

test('Infoverteiler: Adresse exakt und ungebrochen, Registrierung ≠ Förderantrag, ≥ 4,5 s lesbar', () => {
	assert.equal(VERTEILER.mail, 'hilfefonds-handel@stadt-frankfurt.de');
	for (const t of [scenesSrc, infografik]) assert.match(t, /whiteSpace: 'nowrap'\}\}>\{VERTEILER\.mail\}/, 'eine Zeile ohne Umbruch');
	assert.equal([...visible.matchAll(/[\w.-]+@[\w.-]+\.\w+/g)].filter((m) => m[0] !== VERTEILER.mail).length, 0, 'keine andere Adresse');
	assert.equal(seg('i1'), 'Über den Antragsstart informiert die Stadt per E-Mail-Verteiler.');
	assert.equal(seg('i2'), 'Die Registrierung ersetzt den Antrag nicht.');
	assert.match(VERTEILER.gleichung, /REGISTRIERUNG ≠ FÖRDERANTRAG/);
	const tl = timeline();
	const v = tl.scenes.find((s) => s.id === 'verteiler')!;
	const f = tl.scenes.find((s) => s.id === 'frage')!;
	assert.ok(f.from + f.durationInFrames - (v.from + 34) >= 135, 'Adresse steht über zwei Szenen');
	assert.deepEqual(MERKEN.map((m) => m.gross), ['BIS ZU 600.000 €', '31. JANUAR 2027', 'ANFANG 2027']);
	assert.equal(UNTERLAGEN.liste.length, 3);
	assert.match(UNTERLAGEN.zusatz, /Versicherung melden/);
	assert.doesNotMatch(visible, /https?:\/\/|QR-Code/);
});

test('Hilfeübersicht (PNG): nur Förderinformationen, keine Strafsache', () => {
	const t = code(infografik);
	assert.doesNotMatch(t, /Tatverd|Abschieb|ABSCHIEB|Schweiz|Tunesien|Körperverletzung|FALL2|CHRONIK|RECHT/);
	for (const m of ['HILFE FÜR GESCHÄFTE', 'WAS KANN BERÜCKSICHTIGT WERDEN?', 'WAS SOLLTEN BETRIEBE VORBEREITEN?', 'Fotos der Schäden', 'Fehlende Schadensmeldung nachholen', 'Strafanzeige bei der Polizei', 'INFORMATIONSVERTEILER', 'kein Förderantrag']) assert.ok(t.includes(m), m);
});

test('Frankfurt World 2.0 + Camera Engine 2.0: v2 aktiv, keine Legacy-Kamera, eine Fahrt je Szenengruppe', () => {
	assert.equal(cfg.welt, 'v2');
	const src = scenesSrc + infografik + visualsSrc + read(`${dir}fahrten.ts`);
	assert.doesNotMatch(src, /interpolateWorldCam|MainWelt|EraSkyline|ZeilWelt|IsoCity/);
	assert.doesNotMatch(read('../references/frankfurt-world-2/legacy-nutzer.json'), /halloween-update/);
	for (const [s, p] of [['EinstiegScene', 'anflug'], ['ChronikScene', 'anflug'], ['KarteScene', 'akten'], ['VorwurfScene', 'akten'], ['RechtScene', 'akten'], ['FondsScene', 'laden'], ['SchadenScene', 'werk'], ['UnterlagenScene', 'werk'], ['FristScene', 'werk'], ['VerteilerScene', 'werk'], ['FrageScene', 'ruf'], ['OutroScene', 'ruf']]) assert.match(szene(s), new RegExp(`PFADE\\.${p}`), `${s} liest ${p}`);
	assert.match(scenesSrc, /licht: 'night', jahreszeit: 'winter'/);
	assert.doesNotMatch(src, /weihnachtsmarkt|schnee/i);
	assert.doesNotMatch(compSrc, /zoomThrough|flashCut/, 'nur Überblendungen ohne Zusatzzoom');
});

test('Kameraprüfung: alle fünf Fahrten ohne Befund, kein Flug durch Gebäude oder Boden', () => {
	const P = pfade(timeline().scenes);
	for (const [k, art] of [['anflug', 'stadt'], ['laden', 'stadt'], ['ruf', 'stadt'], ['akten', 'akten'], ['werk', 'werk']] as const) {
		const r = checkCamera(P[k], PRUEFPUNKTE[art], {vorwaerts: k === 'anflug' || k === 'laden'});
		assert.deepEqual(r.befunde, [], `Pfad ${k}`);
	}
	const raw = gunzipSync(readFileSync(new URL('../public/world/frankfurt-stadt.bin', import.meta.url)));
	const d = dekodiere(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer);
	const und = (n: string) => {
		const a = d.sek(n);
		const o = new Float32Array(a.length);
		let v = 0;
		for (let i = 0; i < a.length; i++) {
			v += a[i] & 1 ? -((a[i] + 1) / 2) : a[i] / 2;
			o[i] = v / 10;
		}
		return o;
	};
	const [X, Z, Y] = [und('v_x'), und('v_z'), und('v_y')];
	const nv = d.sek('p_nv');
	const haeuser: {x: number[]; z: number[]; h: number}[] = [];
	let v = 0;
	for (let i = 0; i < nv.length; i++) {
		haeuser.push({x: Array.from(X.subarray(v, v + nv[i])), z: Array.from(Z.subarray(v, v + nv[i])), h: Math.max(...Y.subarray(v, v + nv[i]))});
		v += nv[i];
	}
	const dach = (px: number, pz: number) => {
		let hoch = 0;
		for (const g of haeuser) {
			let innen = false;
			for (let i = 0, j = g.x.length - 1; i < g.x.length; j = i++) if (g.z[i] > pz !== g.z[j] > pz && px < ((g.x[j] - g.x[i]) * (pz - g.z[i])) / (g.z[j] - g.z[i]) + g.x[i]) innen = !innen;
			if (innen) hoch = Math.max(hoch, g.h);
		}
		return hoch;
	};
	for (const k of ['anflug', 'laden', 'ruf'] as const) {
		for (let f = P[k].from; f <= P[k].to; f += 3) {
			const c = P[k].at(f);
			assert.ok(c.y - 5.6 - dach(c.x, c.z) >= 1.7, `${k} Frame ${f}: ${(c.y - 5.6 - dach(c.x, c.z)).toFixed(1)} m über Dach/Boden`);
		}
	}
});

test('Illustrationen gekennzeichnet; keine Marken, Personen, Fotos', () => {
	const p = {EinstiegScene: 'welt', ChronikScene: 'welt', KarteScene: 'karte', VorwurfScene: 'akte', RechtScene: 'recht', FondsScene: 'laden', UnterlagenScene: 'unterlagen', VerteilerScene: 'welt', FrageScene: 'welt'};
	for (const [s, h] of Object.entries(p)) assert.match(szene(s), new RegExp(`<Hinweis text=\\{HINWEIS\\.${h}\\}`), s);
	assert.match(szene('SchadenScene'), /FOERDERUNG\.beispiel/);
	assert.match(COVER.thumb, /ILLUSTRATION/);
	assert.doesNotMatch(visible, /Snipes|Nike|Adidas|Foot ?Locker|JD Sports|Apple|Zara|H&M|Galeria|Karstadt/i);
	assert.doesNotMatch(visible, /Gen Z|Demo\b|Silvester|AfD|CDU|SPD|Poseck|Mansoori|Kößler/);
	assert.doesNotMatch(code(scenesSrc + infografik + visualsSrc), /<Img |staticFile\(/);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.equal(seg('hook1'), 'Ewa Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertHalloweenUpdate2026'));
	const mp3 = readFileSync(new URL('../voice-cache/elevenlabs/frankfurt-erklaert-halloween-update-24dez/f50850868202c0738f23.mp3', import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(visible, /Eywa/);
	assert.equal(seg('q1'), 'Kanntet ihr diese Frist schon? Speichert euch die Infos und schickt sie an Betroffene weiter!');
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|tausend|einund|vierte|Rett|\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['4.\u00A0Dezember', '21.\u00A0Dezember', '600.000\u00A0Euro', '31.\u00A0Januar', '33-Jährigen', '2027', 'FrankfurtRedNews']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = timeline();
	assert.ok(tl.durationInFrames >= 69 * 30 && tl.durationInFrames <= 73 * 30, `${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: sensibel, keine Schnitt-Whooshes, keine Alarm-, Gewalt- oder Geldgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#43'));
	assert.equal(audioEngineForEpisode('#43'), 'v1');
	assert.match(compSrc, /episode: '#43'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 8 && sfx.length <= 24, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|boom|glass|cash|coin)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Prüfbögen, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Halloween_Update_Abschiebung_Hilfefonds_24Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Halloween_Update_24Dez2026_THUMBNAIL');
	assert.equal(cfg.infografikName, 'FrankfurtRedNews_Halloween_Hilfefonds_24Dez2026_HILFEUEBERSICHT');
	assert.equal(cfg.szenenbilder.length, 14);
	const namen = [...overlay.matchAll(/\{name: '([^']+)', frame/g)].map((m) => m[1]);
	assert.deepEqual(namen, cfg.szenenbilder, 'Szenenbilder in derselben Reihenfolge');
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + TIKTOK_TITEL, /#\d|Folge/);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.motivTop, L.motivBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom && L.thumbBottom <= COVER_ZONE.coreBottom && L.sideMin >= COVER_ZONE.side);
	const tl = timeline();
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 6);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 3.800–3.950, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['innen.hessen.de/presse/weiterer-tatverdaechtiger', 'wirtschaft.hessen.de/presse/nach-ausschreitungen', 'fr.de/frankfurt/nach-den-oktober-krawallen', 'HTTP 403', '§ 58', 'Wiesbadener Kurier']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90, `Titel ${title.length}`);
	for (const n of [caption.length, [...caption].length]) assert.ok(n >= 3800 && n <= 3950, `Caption ${n} Zeichen`);
	assert.ok(caption.startsWith('Ewa Frankfurt! 🏙️📋'));
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#Zeil', '#Halloween', '#FrankfurtAmMain', '#FYP']);
	assert.ok(caption.includes(`Stand ${STAND.replace('Recherchestand ', '')} MEZ`));
	assert.ok(caption.includes(`\n${VERTEILER.mail}\n`));
	assert.match(caption, /Es gilt die Unschuldsvermutung/);
	assert.doesNotMatch(caption, /Eywa|garantiert|\bTäter\b/);
});

test('Fertige Folgen unverändert: Änderungen nur in #43', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-halloween-update-24dez/, `nur #43 geändert: ${f}`);
});
