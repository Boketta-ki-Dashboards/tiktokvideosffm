/**
 * #46 FrankfurtErklaertSilvesterKraefte2026 – „490 statt 230 – so bereitet sich Frankfurt auf Silvester vor“ (So 27.12.2026).
 * Eine Datenquelle (data/fakten.ts). Nie vermischen: 490 geplante KRÄFTE 2026/27 (180 und 120 sind enthalten) ≠ 555 EINSÄTZE 2025/26 (166 und 269 „darunter“,
 * 135 zwischen 0 und 2 Uhr Teil der 166) ≠ 44 Tonnen Neujahr 2026. Keine Prognose, keine Einsatzorte, Verbotszonen nur schematisch. Information exakt 60 s.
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
import {feuerwehr, kehrmaschine, rettungswagen} from '../src/formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahlBreite} from '../src/formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import {audioEngineForEpisode} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/content.ts';
import {SILV_COVER_LAYOUT as T} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/cover-layout.ts';
import {ABFALL, BILANZ, HINWEIS, KRAEFTE, REGEL, STAND} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/data/fakten.ts';
import {pfade, PRUEFPUNKTE} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/fahrten.ts';
import {SILV_KEYWORDS, SILV_SCENES} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/plan.ts';
import {winkel} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/visuals/bogen.ts';
import {BRUECKEN, NORD, SUED, ZEIL} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/visuals/karte.ts';
import {RAUM} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum.ts';
import {hoehe} from '../src/videos/frankfurt-erklaert-silvester-kraefte-27dez/visuals/saeulen.ts';
import {checkCamera} from '../src/world/camera/engine.ts';
import {landmarke} from '../src/world/landmarks.ts';
import {MeshBuilder} from '../src/world/mesh.ts';
import {dekodiere} from '../src/world/stadt.ts';

const ID = 'frankfurt-erklaert-silvester-kraefte-27dez';
const dir = `../src/videos/${ID}/`;
const ref = `../references/${ID}/`;
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const cfg = JSON.parse(read('../config/videos.json')).FrankfurtErklaertSilvesterKraefte2026;
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = ['arten', 'bogen', 'buehne', 'kai', 'kalender', 'karte', 'leute', 'raum', 'saeulen', 'strasse', 'welt'].map((f) => read(`${dir}visuals/${f}.ts`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertSilvesterKraefte2026.tsx`);
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\u00A0/g, ' ');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/^import .*$/gm, '');
const visible = [all, code(scenesSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	assert.ok(a >= 0, name);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};
const timeline = () => erklaertTimelineFor(SILV_SCENES, script, manifest, 30, cfg.maxSeconds);

test('Dramaturgie: 490 statt 230 zuerst, dann Kräfte, Rückblick, Service, Neujahrsmorgen, offene Bilanz', () => {
	assert.deepEqual(SILV_SCENES.map((s) => s.id), ['einstieg', 'vergleich', 'kraefte', 'rueckblick', 'bilanz', 'arten', 'stunden', 'service', 'morgen', 'mitnehmen', 'offen', 'frage', 'outro']);
	assert.deepEqual(SILV_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	assert.equal(seg('a1'), '490 statt 230 – so bereitet sich Frankfurt auf Silvester vor!');
	const words = manifest.captions.map((c) => c.text.trim().replace(/[.,:;!?„“]/g, '').toLowerCase());
	for (const sc of SILV_SCENES) {
		const kw = SILV_KEYWORDS[sc.id] ?? [];
		assert.ok(kw.length >= 2, `Wort-Cues für ${sc.id}`);
		for (const k of kw) assert.ok(words.some((w) => w.startsWith(k.replace(/[.,:;!?]/g, '').toLowerCase())), `Cue „${k}“ kommt im Ton vor`);
	}
});

test('Planung 2026/27: 180 und 120 sind in den 490 enthalten – nie addiert, keine Zahl der Berufsfeuerwehr, keine Polizei', () => {
	assert.deepEqual([KRAEFTE.silvester, KRAEFTE.normal, KRAEFTE.ehrenamt, KRAEFTE.rettungsdienst], [490, 230, 180, 120]);
	assert.equal(KRAEFTE.silvester - KRAEFTE.normal, KRAEFTE.mehr);
	assert.equal(KRAEFTE.feuerwehrNormal + KRAEFTE.rettungsdienstNormal, KRAEFTE.normal);
	assert.ok(KRAEFTE.silvester > 2 * KRAEFTE.normal, '„mehr als doppelt so viele“');
	assert.match(seg('b1'), /^Darunter sind rund 180 Ehrenamtliche der Freiwilligen Feuerwehr und 120 Kräfte des Rettungsdienstes\.$/);
	assert.match(seg('a2'), /plant die Stadt/);
	assert.match(HINWEIS.buehne, /IN DEN 490 ENTHALTEN/);
	for (const s of ['VergleichScene', 'KraefteScene']) assert.match(szene(s), /PLANUNG 2026\/27/, s);
	assert.match(szene('VergleichScene'), /GEPLANT/);
	assert.doesNotMatch(visible, /790|190 (Kräfte|Beruf)|Berufsfeuerwehr|Polizist|Polizeikräfte|490 Einsätze/i);
});

test('Säulen: gemeinsame Nullbasis, gleiche Grundfläche, Höhe streng proportional', () => {
	assert.ok(Math.abs(hoehe(490) / hoehe(230) - 490 / 230) < 1e-9);
	assert.match(visualsSrc, /b: 1\.75/);
	assert.match(HINWEIS.saeulen, /1 EBENE = 10 KRÄFTE/);
	assert.ok(zahlBreite('555', 10) > zahlBreite('55', 10));
});

test('Rückblick 2025/26: „darunter“, 135 Teil der 166, keine Differenz erklärt, kein Trend, keine Prognose', () => {
	assert.deepEqual([BILANZ.einsaetze, BILANZ.braende, BILANZ.rettungsdienst, BILANZ.braende0bis2, BILANZ.stunden], [555, 166, 269, 135, 11]);
	assert.ok(BILANZ.braende0bis2 < BILANZ.braende && BILANZ.braende + BILANZ.rettungsdienst < BILANZ.einsaetze);
	assert.equal(24 - BILANZ.von + BILANZ.bis, BILANZ.stunden);
	assert.match(seg('d2'), /^Darunter waren 166 Brände und 269 Rettungsdiensteinsätze\.$/);
	assert.match(seg('d1'), /^Damals verzeichnete/);
	assert.match(szene('StundenScene'), /TEIL DER \$\{BILANZ\.braende\} BRÄNDE/);
	assert.match(HINWEIS.bogen, /KEINE PROGNOSE/);
	for (const s of ['BilanzScene', 'StundenScene']) assert.match(szene(s), /RÜCKBLICK 2025\/26/, s);
	assert.ok(Math.abs((winkel(24) - winkel(26)) / (winkel(19) - winkel(30)) - 2 / 11) < 1e-9, 'Abschnitt 0–2 Uhr maßstäblich');
	assert.doesNotMatch(visible, /499|mehr Einsätze als|Rekord|Anstieg|erwartet werden/i);
});

test('Service: Verbot nur in ausgewiesenen Zonen, Zeiten, F2, schematische Karte entlang der benannten Orte', () => {
	assert.equal(REGEL.zonen, 'IN AUSGEWIESENEN ZONEN');
	assert.match(REGEL.zeit, /20 UHR BIS 01\.01\. · 6 UHR/);
	assert.match(REGEL.was, /Abbrennen \+ offenes Bereithalten/);
	assert.match(HINWEIS.karte, /SCHEMATISCH · GENAUE GRENZEN/);
	assert.match(seg('e1'), /auf der Zeil und in den ausgewiesenen Bereichen am Main/);
	const nah = (id: Parameters<typeof landmarke>[0], p: readonly number[], r: number) => {
		const l = landmarke(id);
		assert.ok(Math.hypot(l.x - p[0], l.z - p[1]) < r, `${id}: ${Math.hypot(l.x - p[0], l.z - p[1]).toFixed(0)} m`);
	};
	nah('hauptwache', ZEIL[0], 40);
	nah('konstablerwache', ZEIL[3], 40);
	const mitte = (i: number) => [(BRUECKEN[i][0][0] + BRUECKEN[i][1][0]) / 2, (BRUECKEN[i][0][1] + BRUECKEN[i][1][1]) / 2];
	(['holbeinsteg', 'untermainbruecke', 'eisernerSteg', 'alteBruecke'] as const).forEach((id, i) => nah(id, mitte(i), 25));
	for (let i = 0; i < NORD.length; i++) assert.ok(NORD[i][1] > SUED[i][1], 'Nordufer liegt nördlich');
	assert.doesNotMatch(visible, /ganz Frankfurt verboten|überall verboten|außerhalb erlaubt|Friedensbrücke/i);
});

test('Neujahr 2026: 44 Tonnen nur als Rückblick, keine Prognose; Bilanz 2026/27 offen', () => {
	assert.equal(ABFALL.kg, ABFALL.tonnen * 1000);
	assert.equal(seg('f2'), 'Am vergangenen Neujahrstag wurden in Frankfurt rund 44 Tonnen Müll eingesammelt, vor allem in der Innenstadt.');
	assert.match(szene('MorgenScene'), /≈ 44\.000 KG/);
	assert.match(HINWEIS.morgen, /NEUJAHR 2026/);
	assert.match(seg('g2'), /zeigt sich erst im neuen Jahr\.$/);
	assert.match(szene('OffenScene'), /NOCH OFFEN/);
});

test('Redaktion: kein Bezug zu Protesten oder Krawall, keine Einsatzorte/Taktik, keine Marken, alles als Illustration gekennzeichnet', () => {
	assert.doesNotMatch(visible, /Gen Z|Demo\b|Protest|Halloween|Krawall|Ausschreitung|Randale|Terror|Schwerverletzt/i);
	assert.doesNotMatch(visible, /Aufstellung|Dienstplan|Wachstandort|Schicht/i);
	assert.doesNotMatch(visible + visualsSrc, /\bFES\b|DRK|Rotes Kreuz|Johanniter|Malteser|Mercedes|MAN\b|Kennzeichen:/);
	assert.doesNotMatch(code(scenesSrc), /<Img |staticFile\(/);
	const p = {VergleichScene: 'saeulen', KraefteScene: 'buehne', RueckblickScene: 'kalender', BilanzScene: 'bilanz', ArtenScene: 'bilanz', StundenScene: 'bogen', MorgenScene: 'morgen', MitnehmenScene: 'welt', OffenScene: 'welt', FrageScene: 'welt'};
	for (const [s, h] of Object.entries(p)) assert.match(szene(s), new RegExp(`<Hinweis text=\\{HINWEIS\\.${h}\\}`), s);
	for (const h of ['strasse', 'karte']) assert.match(szene('ServiceScene'), new RegExp(`HINWEIS\\.${h}`));
});

test('Fahrzeugmodelle: stehen auf dem Boden, plausible Maße, keine übereinanderliegenden Deckflächen', () => {
	for (const [name, bau, laenge, hoch] of [['Löschfahrzeug', feuerwehr, 8.4, 3.5], ['Rettungswagen', rettungswagen, 6.5, 3.2], ['Kehrmaschine', kehrmaschine, 5.2, 2.5]] as const) {
		const b = new MeshBuilder();
		bau(b, RAUM);
		const d = b.data();
		const v = new Float32Array(d.vert.buffer, d.vert.byteOffset, Math.floor(d.vert.byteLength / 4));
		const schritt = v.length / b.n;
		const [y, z]: number[][] = [[], []];
		for (let i = 0; i < b.n; i++) {
			y.push(v[i * schritt + 1]);
			z.push(v[i * schritt + 2]);
		}
		const [y0, y1, z0, z1] = [y.reduce((a, c) => Math.min(a, c)), y.reduce((a, c) => Math.max(a, c)), z.reduce((a, c) => Math.min(a, c)), z.reduce((a, c) => Math.max(a, c))];
		assert.ok(y0 > -0.03 && y0 < 0.05, `${name}: Unterkante ${y0.toFixed(2)} m`);
		assert.ok(Math.abs(y1 - hoch) < 0.4, `${name}: Höhe ${y1.toFixed(2)} m`);
		assert.ok(Math.abs(z1 - z0 - laenge) < 0.6, `${name}: Länge ${(z1 - z0).toFixed(2)} m`);
	}
});

test('Frankfurt World 2.0 + Camera Engine 2.0: v2 aktiv, keine Legacy-Kamera, jede Szene mit eigener Fahrt', () => {
	assert.equal(cfg.welt, 'v2');
	const src = scenesSrc + visualsSrc + read(`${dir}fahrten.ts`);
	assert.doesNotMatch(src, /interpolateWorldCam|MainWelt|EraSkyline|ZeilWelt|IsoCity|Math\.random|Date\.now/);
	assert.doesNotMatch(read('../references/frankfurt-world-2/legacy-nutzer.json'), /silvester-kraefte/);
	for (const [s, p] of [['EinstiegScene', 'titel'], ['VergleichScene', 'saeulen'], ['KraefteScene', 'buehne'], ['RueckblickScene', 'kalender'], ['BilanzScene', 'bilanz'], ['ArtenScene', 'arten'], ['StundenScene', 'bogen'], ['ServiceScene', 'nacht'], ['ServiceScene', 'karte'], ['MorgenScene', 'morgen'], ['MitnehmenScene', 'kai'], ['OffenScene', 'offen'], ['FrageScene', 'ruf'], ['OutroScene', 'ruf']]) assert.match(szene(s), new RegExp(`PFADE\\.${p}`), `${s} liest ${p}`);
	assert.doesNotMatch(src, /weihnachtsmarkt|schnee|strobe/i);
	assert.doesNotMatch(compSrc, /zoomThrough|flashCut/);
});

test('Kameraprüfung: alle Fahrten ohne Befund, in der Stadt nie durch Gebäude oder unter der Straße', () => {
	const P = pfade(timeline().scenes);
	for (const k of Object.keys(P) as (keyof typeof P)[]) assert.deepEqual(checkCamera(P[k], PRUEFPUNKTE[k], {}).befunde, [], `Pfad ${k}`);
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
	for (const k of ['titel', 'bilanz', 'offen', 'ruf'] as const)
		for (let f = P[k].from; f <= P[k].to; f += 3) {
			const c = P[k].at(f);
			assert.ok(c.y > dach(c.x, c.z) + 5.6 + 2, `${k} Frame ${f}: ${c.y.toFixed(1)} m zu nah an einem Dach (${dach(c.x, c.z).toFixed(1)} m)`);
			assert.ok(c.y > 8, `${k} Frame ${f}: über Straßenhöhe`);
		}
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertSilvesterKraefte2026'));
	const mp3 = readFileSync(new URL(`../voice-cache/elevenlabs/${ID}/f50850868202c0738f23.mp3`, import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(visible, /Eywa/);
	assert.equal(seg('q1'), "Wie verbringt ihr Silvester in Frankfurt? Schreibt's in die Kommentare!");
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|hundert|neunzig|sechzig|vierzig|Rett |\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['180\u00A0Ehrenamtliche', '120\u00A0Kräfte', '555\u00A0Einsätze', '166\u00A0Brände', 'Rettungsdiensteinsätze', '135\u00A0Brandeinsätze', '44\u00A0Tonnen', 'FrankfurtRedNews']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = timeline();
	assert.ok(tl.durationInFrames >= 67 * 30 && tl.durationInFrames <= 72 * 30, `${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: sensibler Modus, keine Schnitt-Whooshes, keine Sirenen, Explosionen, Funksprüche oder Menschenmengen', () => {
	assert.equal(audioEngineForEpisode('#46'), 'v1');
	assert.match(compSrc, /episode: '#46'/);
	assert.match(compSrc, /sensitive: true/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 9 && sfx.length <= 16, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|riser|atmo\.crowd|atmo\.murmur|explosion|firework|radio)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Export-Namen, klassischer Titel ohne Rahmen in Video UND PNG, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_490Einsatzkraefte_Silvester_27Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_490Einsatzkraefte_27Dez2026_Thumbnail');
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + TIKTOK_TITEL, /#\d|Folge/);
	assert.deepEqual([...COVER.zeilen, COVER.sub], ['490 KRÄFTE', 'FÜR SILVESTER', 'STATT 230']);
	const o = [T.brandTop, T.brandBottom, T.line1Top, T.line1Bottom, T.line2Top, T.line2Bottom, T.subTop, T.subBottom, T.motivTop, T.motivBottom, T.hinweisTop, T.hinweisBottom, T.metaTop, T.metaBottom, T.thumbTop, T.thumbBottom];
	for (let i = 1; i < o.length; i++) assert.ok(o[i] >= o[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(T.brandTop === 400 && T.metaBottom <= COVER_ZONE.videoBottom && T.thumbBottom <= COVER_ZONE.coreBottom && T.sideMin >= COVER_ZONE.side);
	assert.doesNotMatch(code(scenesSrc) + code(read(`${dir}cover-layout.ts`)), /rahmen(Top|Bottom|Side)/i, 'kein Titelrahmen');
	assert.match(szene('SilvesterCover'), /<TitelText thumbnail \/>/);
	assert.match(szene('EinstiegScene'), /<TitelText \/>/, 'Videoanfang nutzt dieselbe Titelgrafik');
	const tl = timeline();
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 34, end: tl.durationInFrames}).length >= 5);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 1.600–1.800, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['hessenschau.de', 'presseportal.de', 'radiofrankfurt.de', 'vku.de', 'HTTP 403', 'Friedensbrücke']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90, `Titel ${title.length}`);
	for (const n of [caption.length, [...caption].length]) assert.ok(n >= 1600 && n <= 1800, `Caption ${n} Zeichen`);
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#Silvester', '#FrankfurtRedNews', '#FYP']);
	for (const m of ['bereits enthalten', '555 Einsätze', '166 Brände', '269 Rettungsdiensteinsätze', '44 Tonnen', 'ausgewiesenen Zonen', '20 Uhr']) assert.ok(caption.includes(m), m);
	assert.doesNotMatch(caption, /Eywa|790/);
});

test('Fertige Folgen unverändert: Änderungen nur in #46', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-silvester-kraefte-27dez/, `nur #46 geändert: ${f}`);
});
