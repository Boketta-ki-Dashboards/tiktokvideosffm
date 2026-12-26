/**
 * #45 FrankfurtErklaertInnenstadtfonds2026 – „Ein Kino in der Alten Brücke? – Innenstadtfonds MITTE gemeinsam gestalten“ (Sa 26.12.2026).
 * Eine Datenquelle (data/fakten.ts): 58 eingereicht ≠ 11 ausgewählt ≠ 6 umgesetzt · 17.000 € für ALLE elf · Kino temporär (September 2026) ·
 * LAB106 = Schaufenster (nicht „leerer Laden“) · 2027 geplant, Fortführung offen, keine Bewerbungsaufforderung · Information exakt 60 s.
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
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/content.ts';
import {FONDS_COVER_LAYOUT as L, FONDS_THUMB_LAYOUT as T} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/cover-layout.ts';
import {AUSBLICK, FONDS, GELD, GEPLANT, HINWEIS, QUELLEN, STAND, UMGESETZT, ZAHLEN} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/data/fakten.ts';
import {pfade, PRUEFPUNKTE} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/fahrten.ts';
import {FONDS_KEYWORDS, FONDS_SCENES} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/plan.ts';
import {checkCamera} from '../src/world/camera/engine.ts';
import {dekodiere} from '../src/world/stadt.ts';
import {ENTWUERFE, MODULE} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/visuals/module.ts';
import {baueWelt} from '../src/world/welt.ts';
import {imGebiet, ORT, STAFFEL} from '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/visuals/stadtmodell.ts';
import {landmarke} from '../src/world/landmarks.ts';

const dir = '../src/videos/frankfurt-erklaert-innenstadtfonds-26dez/';
const ref = '../references/frankfurt-erklaert-innenstadtfonds-26dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const cfg = JSON.parse(read('../config/videos.json')).FrankfurtErklaertInnenstadtfonds2026;
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = ['Bruecke.tsx', 'Stadt3D.tsx', 'hauptwache.ts', 'kino.ts', 'kulisse.ts', 'laden.ts', 'mensch.ts', 'module.ts', 'park.ts', 'platz.ts', 'raum.ts', 'stadtmodell.ts', 'werkstatt.ts'].map((f) => read(`${dir}visuals/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertInnenstadtfonds2026.tsx`);
/** Anzeigeform; geschützte Leerzeichen (halten „12. Januar 2027“ zusammen) zählen als normale. */
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\u00A0/g, ' ');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^import .*$/gm, '');
const visible = [all, code(scenesSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	assert.ok(a >= 0, name);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};
const timeline = () => erklaertTimelineFor(FONDS_SCENES, script, manifest, 30, cfg.maxSeconds);

test('Dramaturgie: Kino in der Brücke zuerst, dann Fonds, Projekte, Kinoraum als Höhepunkt, offene Frage zuletzt', () => {
	assert.deepEqual(FONDS_SCENES.map((s) => s.id), ['einstieg', 'sechs', 'platz', 'fonds', 'ideen', 'geld', 'hiphop', 'saft', 'bruecke', 'kino', 'laden', 'werkstatt', 'ausblick', 'offen', 'frage', 'outro']);
	assert.deepEqual(FONDS_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	assert.equal(seg('a1'), "Mitten in der Alten Brücke gab's ein Kino!", 'Hook direkt nach der Begrüßung, Vergangenheit');
	const words = manifest.captions.map((c) => c.text.trim().replace(/[.,:;!?„“]/g, '').toLowerCase());
	for (const sc of FONDS_SCENES) {
		const kw = FONDS_KEYWORDS[sc.id] ?? [];
		assert.ok(kw.length >= 3, `Wort-Cues für ${sc.id}`);
		for (const k of kw) assert.ok(words.some((w) => w.startsWith(k.replace(/[.,:;!?]/g, '').toLowerCase())), `Cue „${k}“ kommt im Ton vor`);
	}
});

test('58 eingereicht ≠ 11 ausgewählt ≠ 6 umgesetzt; 5 offen nur als Entwurf; „laut Stadt“ mit Zwischenbilanz', () => {
	assert.deepEqual([ZAHLEN.ideen, ZAHLEN.vorpruefung, ZAHLEN.ausgewaehlt, ZAHLEN.umgesetzt, ZAHLEN.offen], [58, 39, 11, 6, 5]);
	assert.equal(ZAHLEN.umgesetzt + ZAHLEN.offen, ZAHLEN.ausgewaehlt);
	assert.equal(UMGESETZT.length, 6);
	assert.equal(GEPLANT.length, 5);
	assert.equal(seg('d1'), '58 Vorschläge kamen zusammen.');
	assert.equal(seg('d2'), 'Elf wurden ausgewählt, sechs davon sind laut Stadt bereits umgesetzt.');
	assert.match(szene('IdeenScene'), /LAUT STADT/);
	assert.match(szene('SechsScene'), /LAUT STADT/);
	assert.match(scenesSrc, /new Array\(ZAHLEN\.ideen\)/, 'genau 58 Karten aus den Daten');
	const gewaehlt = scenesSrc.match(/GEWAEHLT = \[([\d, ]+)\]/)?.[1].split(',').map(Number) ?? [];
	assert.equal(new Set(gewaehlt).size, 11);
	assert.ok(gewaehlt.every((n) => n >= 0 && n < 58));
	assert.deepEqual(Object.keys(MODULE).sort(), UMGESETZT.map((u) => u.id).sort());
	assert.deepEqual([...ENTWUERFE].sort(), GEPLANT.map((g) => g.id).sort());
	assert.match(HINWEIS.entwurf, /NOCH NICHT UMGESETZT/);
});

test('Geld: 17.000 € für alle elf zusammen, 500–2.000 € je Projekt; keine Auszahlung, keine Sanierungskosten', () => {
	assert.equal(seg('d3'), 'Für alle elf Projekte zusammen stehen 17.000 Euro bereit.');
	assert.deepEqual([GELD.betrag, GELD.wofuer, GELD.je], ['17.000 €', 'FÜR ALLE 11 PROJEKTE', '500 BIS 2.000 € JE PROJEKT']);
	assert.equal(GELD.preis + GELD.stadt, GELD.gesamt);
	assert.match(szene('GeldScene'), /GELD\.wofuer/);
	assert.doesNotMatch(visible, /ausgezahlt|überwiesen|Sanierung|Millionen/i);
});

test('Projekte: Rückblick mit Datum, vorübergehend, keine heutige Öffnung, kein Bezug zu Ausschreitungen', () => {
	const u = Object.fromEntries(UMGESETZT.map((x) => [x.id, x]));
	assert.deepEqual([u.musik.ort, u.musik.wann], ['Hauptwache', '31.10.2026']);
	assert.deepEqual([u.saft.ort, u.saft.wann], ['Eschenheimer Anlage', '15.10.2026']);
	assert.deepEqual([u.kino.ort, u.kino.wann], ['Alte Brücke', '18.–20. SEPTEMBER 2026']);
	assert.equal(u.kunst.ort, 'Roßmarkt 23');
	assert.equal(seg('h1'), 'Am Roßmarkt wurde ein Schaufenster vorübergehend zur Kunstfläche.');
	assert.match(seg('f1'), /kostenlose Säfte, an einem Stand, den Kinder und Jugendliche mitentwickelt haben\.$/);
	assert.match(szene('EinstiegScene'), /POP-UP · SEPTEMBER 2026/);
	assert.match(szene('KinoScene'), /POP-UP · 18\.–20\.09\.2026/);
	assert.match(szene('LadenScene'), /VORÜBERGEHEND/);
	for (const s of ['HiphopScene', 'SaftScene', 'LadenScene', 'WerkstattScene']) assert.match(szene(s), /HINWEIS\.rueckblick/, s);
	assert.doesNotMatch(visible, /leerer Laden|Leerstand|jetzt geöffnet|täglich geöffnet|Öffnungszeiten/i);
	assert.doesNotMatch(visible, /Halloween|Krawall|Ausschreitung|Polizei|Demo\b|Gen Z/);
});

test('Ausblick: geplant und offen – keine Termine, keine Bewerbungsaufforderung, keine Erfolgsbehauptung', () => {
	assert.equal(seg('k1'), 'Weitere Projekte sollen im ersten Halbjahr 2027 folgen.');
	assert.equal(seg('k2'), 'Ob der Fonds danach dauerhaft weiterläuft, prüft die Stadt allerdings noch.');
	assert.deepEqual([AUSBLICK.wann, AUSBLICK.offen], ['1. HALBJAHR 2027 GEPLANT', 'NOCH OFFEN']);
	assert.equal(FONDS.art, 'PILOTPROJEKT 2026');
	assert.match(FONDS.offen, /konnten/, 'Bewerbung nur in der Vergangenheit');
	assert.doesNotMatch(all, /jetzt bewerben|bewerbt euch|macht mit/i);
	assert.doesNotMatch(visible, /gerettet|ausgestorben|Erfolgsgeschichte|verändert haben/i);
});

test('Brückenschnitt: richtige Brücke, Nordufer, gleiche Kamera innen und außen, als schematisch gekennzeichnet', () => {
	const b = landmarke('alteBruecke');
	assert.match(visualsSrc, /SCHNITT = \{x: 405\.3, z: 147\.5, y: 1\.35\}/);
	assert.ok(Math.abs(405.3 - b.x - 9.2) < 0.3, 'Ostseite des Widerlagers');
	assert.ok(b.z < 147.5, 'nördlich der Brückenmitte');
	assert.match(visualsSrc, /yaw: \(c\.yaw \?\? 0\) \+ 90/);
	assert.match(HINWEIS.schnitt, /SCHEMATISCHE SCHNITTANSICHT/);
	for (const s of ['EinstiegScene', 'BrueckeScene']) assert.match(szene(s), /<Hinweis text=\{HINWEIS\.schnitt\}/, s);
	assert.match(HINWEIS.kino, /KEIN ORIGINALFILM/);
});

test('Stadtmodell ohne Z-Fighting: deckungsgleiche Bodenschichten der Stadtdatei liegen im Modell auf getrennten Höhen', () => {
	const raw = gunzipSync(readFileSync(new URL('../public/world/frankfurt-stadt.bin', import.meta.url)));
	const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
	const boden = baueWelt(buf).schichten.filter((s) => !s.wasser);
	const hoehen = (ebene: number) => new Set(boden.filter((s) => s.ebene === ebene).flatMap((s) => [...new Float32Array(s.mesh.vert.buffer, s.mesh.vert.byteOffset, 8)].slice(1, 2).map((y) => Math.round(y * 10) / 10)));
	assert.ok([...hoehen(1)].some((y) => hoehen(0).has(y)), 'Stadtdatei: Wiese und Land gleich hoch – deshalb ist die Staffelung nötig');
	assert.ok(STAFFEL >= 0.015, 'mindestens 0,015 Einheiten je Ebene');
	assert.match(visualsSrc, /\* MASS \+ ebene \* STAFFEL/);
});

test('Stadtmodell: Projektorte passen zum Register und liegen im Fördergebiet', () => {
	const h = landmarke('hauptwache');
	assert.ok(Math.hypot(ORT.hauptwache[0] - h.x, ORT.hauptwache[1] - h.z) < 60);
	for (const [k, p] of Object.entries(ORT)) assert.ok(imGebiet(p[0], p[1] - (k === 'anlage' ? 20 : 0)), `${k} innerhalb der Wallanlagen`);
	const o = landmarke('alteOper');
	assert.ok(imGebiet(h.x, h.z) && imGebiet(-560, 300) && !imGebiet(396, -200) && !imGebiet(-1200, 600));
	assert.ok(Math.hypot(o.x + 762, o.z - 872) < 60, 'Opernplatz am Rand der Anlagen');
	assert.match(HINWEIS.modell, /SCHEMATISCH/);
});

test('Frankfurt World 2.0 + Camera Engine 2.0: v2 aktiv, keine Legacy-Kamera, eine Fahrt je Szenengruppe', () => {
	assert.equal(cfg.welt, 'v2');
	const src = scenesSrc + visualsSrc + read(`${dir}fahrten.ts`);
	assert.doesNotMatch(src, /interpolateWorldCam|MainWelt|EraSkyline|ZeilWelt|IsoCity|Math\.random|Date\.now/);
	assert.doesNotMatch(read('../references/frankfurt-world-2/legacy-nutzer.json'), /innenstadtfonds/);
	for (const [s, p] of [['EinstiegScene', 'hook'], ['SechsScene', 'sechs'], ['PlatzScene', 'platz'], ['FondsScene', 'modell'], ['IdeenScene', 'modell'], ['GeldScene', 'modell'], ['HiphopScene', 'haupt'], ['SaftScene', 'park'], ['BrueckeScene', 'main'], ['KinoScene', 'main'], ['LadenScene', 'laden'], ['WerkstattScene', 'tisch'], ['AusblickScene', 'spaeter'], ['OffenScene', 'spaeter'], ['FrageScene', 'ruf'], ['OutroScene', 'ruf']]) assert.match(szene(s), new RegExp(`PFADE\\.${p}`), `${s} liest ${p}`);
	assert.doesNotMatch(src, /weihnachtsmarkt|schnee|strobe/i);
	assert.doesNotMatch(compSrc, /zoomThrough|flashCut/, 'nur Überblendungen ohne Zusatzzoom');
	assert.match(read('../src/world/FrankfurtWorld.tsx'), /baeume = true/, 'Bäume bleiben für alle anderen Folgen Standard');
});

test('Kameraprüfung: alle Fahrten ohne Befund, kein Flug durch Gebäude; in die Brücke nur durch die Schnittfläche', () => {
	const P = pfade(timeline().scenes);
	for (const k of ['hook', 'sechs', 'platz', 'modell', 'haupt', 'park', 'main', 'laden', 'tisch', 'spaeter', 'ruf'] as const) assert.deepEqual(checkCamera(P[k], PRUEFPUNKTE[k], {}).befunde, [], `Pfad ${k}`);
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
	for (const k of ['hook', 'ruf', 'main'] as const) {
		for (let f = P[k].from; f <= P[k].to; f += 3) {
			const c = P[k].at(f);
			if (k === 'main' && c.x > 405.3 && c.z > 125) assert.ok(c.y >= 5.7, `Frame ${f}: ${c.y.toFixed(2)} m – unter der Stadtebene (5,6 m) sähe die Kamera die Straße von unten`);
			if (k === 'main' && c.x < 407) {
				assert.ok(c.x > 393.5 && Math.abs(c.z - 147.5) < 1.2 && c.y > 2 && c.y < 6.1, `Frame ${f}: im Kinoraum`);
				continue;
			}
			assert.equal(dach(c.x, c.z), 0, `${k} Frame ${f}: über einem Gebäude`);
			assert.ok(c.y > 2.6, `${k} Frame ${f}: ${c.y.toFixed(1)} m über dem Main`);
		}
	}
});

test('Illustrationen gekennzeichnet; keine Marken, Personen, Fotos', () => {
	const p = {SechsScene: 'projekte', PlatzScene: 'platz', FondsScene: 'modell', GeldScene: 'entwurf', KinoScene: 'kino', AusblickScene: 'entwurf', OffenScene: 'entwurf', FrageScene: 'welt'};
	for (const [s, h] of Object.entries(p)) assert.match(szene(s), new RegExp(`<Hinweis text=\\{HINWEIS\\.${h}\\}`), s);
	assert.match(COVER.thumb, /ILLUSTRATION/);
	assert.doesNotMatch(visible, /AfD|CDU|SPD|Gwechenberger/);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(/);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertInnenstadtfonds2026'));
	const mp3 = readFileSync(new URL('../voice-cache/elevenlabs/frankfurt-erklaert-innenstadtfonds-26dez/f50850868202c0738f23.mp3', import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(visible, /Eywa/);
	assert.equal(seg('q1'), "Was fehlt euch in der Frankfurter Innenstadt? Schreibt's in die Kommentare!");
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|tausend|hundert|achtund|Rossmarkt|Rett|\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['58\u00A0Vorschläge', '17.000\u00A0Euro', 'Halbjahr\u00A02027', 'Innenstadtfonds', 'Eschenheimer', 'Roßmarkt', 'FrankfurtRedNews']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = timeline();
	assert.ok(tl.durationInFrames >= 67 * 30 && tl.durationInFrames <= 72 * 30, `${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: nicht sensibel, keine Schnitt-Whooshes, keine Alarm-, Mengen- oder Geldgeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#45'));
	assert.equal(audioEngineForEpisode('#45'), 'v1');
	assert.match(compSrc, /episode: '#45'/);
	assert.match(compSrc, /sensitive: false/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 10 && sfx.length <= 24, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|atmo\.crowd|atmo\.murmur|explosion|glass|cash|coin)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_Innenstadtfonds_FrankfurtsMitte_26Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_Innenstadtfonds_26Dez2026_Thumbnail');
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + TIKTOK_TITEL, /#\d|Folge/);
	assert.deepEqual([...COVER.zeilen, COVER.sub], ['EIN KINO', 'IN DER BRÜCKE?', 'FRANKFURTS INNENSTADT']);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.motivTop, L.motivBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom && L.thumbBottom <= COVER_ZONE.coreBottom && L.sideMin >= COVER_ZONE.side);
	// PNG-Titelbild: klassischer Stil ohne Rahmen (Wunsch des Kanalbetreibers, 26.12.2026)
	const png = [T.brandTop, T.brandBottom, T.line1Top, T.line1Bottom, T.line2Top, T.line2Bottom, T.subTop, T.subBottom, T.motivTop, T.motivBottom, T.hinweisTop, T.hinweisBottom, T.metaTop, T.metaBottom, T.thumbTop, T.thumbBottom];
	for (let i = 1; i < png.length; i++) assert.ok(png[i] >= png[i - 1], `Titelbild-Reihenfolge an Position ${i}`);
	assert.ok(T.brandTop === 400 && T.metaBottom <= COVER_ZONE.videoBottom && T.thumbBottom <= COVER_ZONE.coreBottom && T.sideMin >= COVER_ZONE.side);
	const klassisch = scenesSrc.slice(scenesSrc.indexOf('const TitelKlassisch'), scenesSrc.indexOf('export const FondsCover'));
	assert.ok(klassisch.length > 500 && !/rahmen/i.test(klassisch.replace(/\/\*[\s\S]*?\*\//g, '')), 'Titelbild ohne Rahmen');
	assert.match(COVER.hinweis, /SEPTEMBER 2026/, 'vergangenes Pop-up erkennbar');
	const tl = timeline();
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.equal(SOURCE_LINE.find((s) => s.from === 'd2')?.text, QUELLEN.bilanz, '„sechs umgesetzt“ mit Datum der Zwischenbilanz');
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 6);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 1.600–1.800, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['bilanz-innenstadtfonds', 'frankfurter.online', 'rheinmainverlag.de', 'theahoffmannaxthelm.com', 'melsungen.de', 'HTTP 403', 'Fünf oder sechs']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90, `Titel ${title.length}`);
	for (const n of [caption.length, [...caption].length]) assert.ok(n >= 1600 && n <= 1800, `Caption ${n} Zeichen`);
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Innenstadt', '#FrankfurtRedNews', '#FYP']);
	for (const m of ['58 Ideen', '39 nach der Vorprüfung', 'sechs davon sind laut Stadt', '17.000 Euro', '12.000 Euro', 'Stand 26.12.2026']) assert.ok(caption.includes(m), m);
	assert.doesNotMatch(caption, /Eywa|leeren Laden|jetzt bewerben/i);
});

test('Fertige Folgen unverändert: Änderungen nur in #45', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-innenstadtfonds-26dez/, `nur #45 geändert: ${f}`);
});
