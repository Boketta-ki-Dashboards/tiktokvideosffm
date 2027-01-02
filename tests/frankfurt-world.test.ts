import assert from 'node:assert/strict';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {LANDMARKEN, landmarke, type Landmarke, nichtIm} from '../src/world/landmarks.ts';
import {leben} from '../src/world/leben.ts';
import {LICHT, LICHT_IDS, mischeLicht} from '../src/world/lighting.ts';
import type {V3} from '../src/world/math.ts';
import {type MeshData, STRIDE} from '../src/world/mesh.ts';
import {BRUECKEN} from '../src/world/models/bridges.ts';
import {ALTSTADT_MODELLE} from '../src/world/models/oldtown.ts';
import {SKYLINE} from '../src/world/models/skyline.ts';
import {QUALITAET} from '../src/world/quality.ts';
import {dekodiere} from '../src/world/stadt.ts';
import {STILE, STIL_NAMEN, stilTextur} from '../src/world/styles.ts';
import {baueWelt} from '../src/world/welt.ts';
import {brauchtWelt, glAusArgumenten, glFuer} from '../scripts/lib/gl.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATEI = path.join(ROOT, 'public/world/frankfurt-stadt.bin');
const lese = () => {
	const raw = gunzipSync(readFileSync(DATEI));
	return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
};
const t0 = Date.now();
const welt = baueWelt(lese());
const bauzeit = Date.now() - t0;

test('Stadtdatei: vorhanden, klein genug für das Repository, bekanntes Format, ohne externe Server', () => {
	assert.ok(statSync(DATEI).size < 2_000_000, `${(statSync(DATEI).size / 1e6).toFixed(2)} MB`);
	const d = dekodiere(lese());
	assert.equal(d.kopf.version, 2);
	assert.deepEqual([d.kopf.stadt, d.kopf.tief], [5.6, 2]);
	assert.ok(d.sek('b_cls').length > 15000, 'Gebäude');
	const quellen = readdirSync(path.join(ROOT, 'src/world'), {recursive: true}) as string[];
	for (const f of quellen.filter((x) => /\.tsx?$/.test(x))) assert.doesNotMatch(readFileSync(path.join(ROOT, 'src/world', f), 'utf8'), /https?:\/\/(?!gds\.hessen\.de)/, `${f}: keine externen Adressen beim Rendern`);
});

test('Welt baut in vertretbarer Zeit und Größe', () => {
	assert.ok(bauzeit < 15000, `${bauzeit} ms`);
	const tris = welt.kacheln.reduce((s, k) => s + k.mesh.idx.length / 3, 0) + [...welt.wahrzeichen.values()].reduce((s, m) => s + m.idx.length / 3, 0);
	assert.ok(tris > 300_000 && tris < 1_200_000, `${Math.round(tris / 1000)}k Dreiecke`);
	assert.ok(welt.baeume.n > 8000 && welt.lampen.n > 3000);
});

const pruefeMesh = (name: string, m: MeshData) => {
	const f = new Float32Array(m.vert.slice().buffer);
	assert.equal(m.vert.length, m.n * STRIDE);
	for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) assert.ok(Number.isFinite(f[i * 8 + k]), `${name}: Punkt ${i} ungültig`);
	for (const i of m.idx) assert.ok(i < m.n, `${name}: Index außerhalb`);
};

test('alle Modelle sind gültig (keine NaN, keine Indizes außerhalb) und deterministisch', () => {
	for (const [id, m] of welt.wahrzeichen) pruefeMesh(id, m);
	for (const k of welt.kacheln.slice(0, 40)) pruefeMesh('Kachel', k.mesh);
	const zwei = baueWelt(lese());
	assert.equal(zwei.kacheln.length, welt.kacheln.length);
	for (let i = 0; i < welt.kacheln.length; i += 17) assert.deepEqual(Buffer.from(zwei.kacheln[i].mesh.vert).equals(Buffer.from(welt.kacheln[i].mesh.vert)), true);
	for (const [id, m] of welt.wahrzeichen) assert.ok(Buffer.from(m.vert).equals(Buffer.from((zwei.wahrzeichen.get(id) as MeshData).vert)), id);
});

test('Wahrzeichen stehen an der registrierten Stelle und haben die dokumentierte Höhe', () => {
	const hoch = (id: string) => {
		let max = -1e9;
		for (const [k, m] of welt.wahrzeichen) if (k.split('#')[0] === id) max = Math.max(max, m.max[1]);
		return max - 5.6;
	};
	for (const id of ['commerzbank', 'messeturm', 'maintower', 'westendstrasse1', 'omniturm', 'ezb', 'deutschebank', 'four', 'trianon', 'taunusturm', 'opernturm', 'silberturm', 'tower185', 'eurotower', 'japancenter', 'skyper', 'gallileo', 'grandtower', 'one', 'henninger', 'europaturm', 'pollux', 'kastor', 'onefortywest', 'senckenbergturm', 'thespin', 'eden', 'mainplaza', 'westhafentower', 'marienturm', 'nextower'] as const) {
		const l = landmarke(id);
		const h = hoch(id);
		const soll = l.spitze ?? l.hoehe;
		assert.ok(Math.abs(h - soll) < Math.max(7, soll * 0.05), `${l.name}: Modell ${h.toFixed(0)} m, dokumentiert ${soll} m`);
		// Mitte des Turmschafts (nur Punkte oberhalb der Blockrandbebauung, ohne Sockel- und Vorbauten)
		const xs: number[] = [];
		const zs: number[] = [];
		for (const [k, m] of welt.wahrzeichen) {
			if (k.split('#')[0] !== id) continue;
			const f = new Float32Array(m.vert.slice().buffer);
			for (let i = 0; i < m.n; i++)
				if (f[i * 8 + 1] > 50) {
					xs.push(f[i * 8]);
					zs.push(f[i * 8 + 2]);
				}
		}
		const mid = (a: number[]) => (a.reduce((p, q) => Math.min(p, q), 1e9) + a.reduce((p, q) => Math.max(p, q), -1e9)) / 2;
		const x = mid(xs);
		const z = mid(zs);
		assert.ok(Math.hypot(x - l.x, z - l.z) < 40, `${l.name}: Modellmitte ${x.toFixed(0)}/${z.toFixed(0)}, Register ${l.x}/${l.z}`);
	}
});

test('jedes registrierte Gebäude hat ein Modell in der Welt (keine Registereinträge ins Leere)', () => {
	const ids = new Set([...welt.wahrzeichen.keys()].map((k) => k.split('#')[0]));
	assert.deepEqual((LANDMARKEN as readonly Landmarke[]).filter((l) => l.modell !== 'zone' && !ids.has(l.id)).map((l) => l.id), []);
});

test('geografische Ordnung stimmt: Reihenfolge der Brücken, EZB-Türme südlich der Großmarkthalle, Bankenviertel nördlich des Mains', () => {
	const ost = ['deutschherrnbruecke', 'floesserbruecke', 'ignatzBubisBruecke', 'alteBruecke', 'eisernerSteg', 'untermainbruecke', 'holbeinsteg', 'friedensbruecke'] as const;
	for (let i = 1; i < ost.length; i++) assert.ok(landmarke(ost[i - 1]).x > landmarke(ost[i]).x, `${ost[i - 1]} liegt östlich von ${ost[i]}`);
	assert.ok(landmarke('ezb').z < landmarke('markthalle').z);
	assert.ok(landmarke('messeturm').x < landmarke('westendstrasse1').x && landmarke('westendstrasse1').x < landmarke('commerzbank').x && landmarke('commerzbank').x < landmarke('dom').x && landmarke('dom').x < landmarke('ezb').x);
	assert.equal(BRUECKEN.length, 8);
	assert.equal(new Set(LANDMARKEN.map((l) => l.id)).size, LANDMARKEN.length, 'eindeutige IDs');
});

test('Eiserner Steg: Obergurt an den Pfeilern am höchsten, in Feldmitte am tiefsten (keine Bogenbrücke)', () => {
	const m = welt.wahrzeichen.get('eisernerSteg') as MeshData;
	const f = new Float32Array(m.vert.slice().buffer);
	const a: V3 = [-24.7, 0, 66.2];
	const d = [0.2157, -0.9765];
	const oben = (s0: number, s1: number) => {
		let y = -1e9;
		for (let i = 0; i < m.n; i++) {
			const s = (f[i * 8] - a[0]) * d[0] + (f[i * 8 + 2] - a[2]) * d[1];
			if (s > s0 && s < s1) y = Math.max(y, f[i * 8 + 1]);
		}
		return y;
	};
	const pfeiler = oben(38, 47);
	const mitte = oben(82, 85);
	assert.ok(pfeiler > mitte + 4, `Pfeiler ${pfeiler.toFixed(1)} m, Feldmitte ${mitte.toFixed(1)} m`);
});

test('historische Skylines: nur Gebäude, die damals standen', () => {
	const weg = nichtIm(2002) as string[];
	for (const id of ['four', 'ezb', 'omniturm', 'tower185', 'opernturm', 'taunusturm', 'skyper', 'gallileo', 'grandtower', 'one']) assert.ok(weg.includes(id), id);
	for (const id of ['commerzbank', 'messeturm', 'maintower', 'eisernerSteg', 'dom']) assert.ok(!weg.includes(id), id);
	assert.deepEqual(nichtIm(2026), []);
	assert.ok((LANDMARKEN as readonly Landmarke[]).every((l) => l.gebaut <= 2026), 'keine Zukunftsprojekte als fertige Gebäude');
});

test('Lichtsystem: sieben Varianten, Mischung stetig, keine Deko/kein Wetter eingebaut', () => {
	assert.deepEqual([...LICHT_IDS].sort(), ['blueHour', 'day', 'goldenHour', 'night', 'summer', 'sunrise', 'winter']);
	for (const id of LICHT_IDS) assert.ok(Math.abs(Math.hypot(...LICHT[id].sonne) - 1) < 1e-6);
	const m = mischeLicht(LICHT.day, LICHT.night, 0.5);
	assert.ok(m.fenster > LICHT.day.fenster && m.fenster < LICHT.night.fenster);
	assert.equal(mischeLicht(LICHT.day, LICHT.night, 0), LICHT.day);
	assert.equal(mischeLicht(LICHT.day, LICHT.night, 1), LICHT.night);
	const src = readFileSync(path.join(ROOT, 'src/world/FrankfurtWorld.tsx'), 'utf8');
	assert.match(src, /weihnachtsmarkt: markt = false/, 'Weihnachtsmarkt standardmäßig aus');
	assert.match(src, /licht = 'night'/, 'klassischer Look ist Standard');
});

test('Schiffe und Verkehr: deterministisch, ohne Sprünge zwischen Frames', () => {
	const cam = {x: 300, y: 30, z: 20, pitch: 0, yaw: -80};
	assert.deepEqual(leben({t: 77, cam}).lichter, leben({t: 77, cam}).lichter);
	let vor = leben({t: 0, cam});
	for (let t = 1; t < 600; t++) {
		const l = leben({t, cam});
		assert.equal(l.lichter.length, vor.lichter.length);
		l.dynamisch.forEach((s, i) => assert.ok(Math.hypot(s.matrix[12] - vor.dynamisch[i].matrix[12], s.matrix[14] - vor.dynamisch[i].matrix[14]) < 0.5, `${s.id} t${t}`));
		l.lichter.forEach((q, i) => {
			const w = vor.lichter[i];
			if (Math.hypot(q.p[0] - w.p[0], q.p[2] - w.p[2]) > 5) assert.ok(q.staerke < 0.1 && w.staerke < 0.1, 'Umlaufpunkt nur unsichtbar');
		});
		vor = l;
	}
});

test('Stiltabelle, Modelle und Qualität vollständig', () => {
	assert.equal(stilTextur().h, STIL_NAMEN.length);
	assert.ok(STIL_NAMEN.length < 256);
	for (const l of LANDMARKEN as readonly Landmarke[]) if (l.stil) assert.ok(l.stil in STILE, l.id);
	assert.ok(SKYLINE.length >= 12 && ALTSTADT_MODELLE.length >= 6);
	assert.deepEqual(QUALITAET.final, {massstab: 1, msaa: 4, spiegelung: true});
});

/* ------------------------------------------------------------------ Integration: neue Folgen nutzen V2, alte bleiben eingefroren */

const alleTs = (dir: string): string[] => (readdirSync(path.join(ROOT, dir), {recursive: true}) as string[]).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`);
/** Dateien fertiger Folgen (#27–#42) und alter Bausteine, die `interpolateWorldCam`/`MainWelt` weiter benutzen dürfen. NIE erweitern. */
const LEGACY: {interpolateWorldCam: string[]; MainWelt: string[]} = JSON.parse(readFileSync(path.join(ROOT, 'references/frankfurt-world-2/legacy-nutzer.json'), 'utf8'));

test('neue Folgen nutzen Frankfurt World 2.0 und Camera Engine 2.0 (Legacy-Liste eingefroren)', () => {
	const dateien = [...alleTs('src/videos'), ...alleTs('src/formats'), ...alleTs('src/components'), ...alleTs('src/showcase')];
	for (const [was, muster] of [
		['interpolateWorldCam', /\binterpolateWorldCam\b/],
		['MainWelt', /from '[^']*\/MainWelt'/],
	] as const) {
		const neu = dateien.filter((f) => muster.test(readFileSync(path.join(ROOT, f), 'utf8')) && !LEGACY[was].includes(f));
		assert.deepEqual(neu, [], `${was} ist Legacy – bitte src/world (FrankfurtWorld, cameraPath, Presets) verwenden`);
	}
	assert.equal(LEGACY.interpolateWorldCam.length, 20);
	assert.equal(LEGACY.MainWelt.length, 19);
});

test('Renderer-Option: Welt-Kompositionen mit WebGL (swangle), ältere Folgen unverändert (angle)', () => {
	assert.equal(glFuer('FrankfurtWorld-Showcase', ROOT), 'swangle');
	assert.equal(glFuer('WeltVorlage', ROOT), 'swangle');
	assert.equal(glFuer('FrankfurtErklaertGenZZukunftsforum2026', ROOT), 'angle');
	assert.equal(glAusArgumenten(['node', 'remotion', 'render', 'src/index.ts', 'FrankfurtWorld-Showcase', 'output/x.mp4'], ROOT), 'swangle');
	assert.equal(glAusArgumenten(['node', 'remotion', 'studio'], ROOT), 'angle');
	// Jede Folge, die die Welt importiert, trägt in config/videos.json "welt": "v2"
	const videos: Record<string, {id?: string; welt?: string}> = JSON.parse(readFileSync(path.join(ROOT, 'config/videos.json'), 'utf8'));
	for (const f of alleTs('src/videos')) {
		const src = readFileSync(path.join(ROOT, f), 'utf8');
		if (!/from '[^']*\/world(\/|'|\.)|frankfurt-erklaert\/welt'/.test(src)) continue;
		const ordner = f.split('/')[2];
		const eintrag = Object.entries(videos).find(([, v]) => v && typeof v === 'object' && JSON.stringify(v).includes(`"${ordner}"`));
		assert.ok(eintrag && brauchtWelt(eintrag[0], ROOT), `${f} nutzt Frankfurt World 2.0 → in config/videos.json "welt": "v2" eintragen`);
	}
});
