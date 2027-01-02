import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {ABSCHNITTE, BLENDE, showcasePlan} from '../src/showcase/world/plan.ts';
import {bildTempo, KAMERATEST, legacyUebergabe, neueUebergabe, UEBERGABE, uebergabePfad} from '../src/showcase/world/camera-test.ts';
import {FORUM_SCENES} from '../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/plan.ts';
import {type CameraPath, cameraPath, checkCamera, cruise, flight, joinPaths} from '../src/world/camera/engine.ts';
import {PRESETS, type PresetName} from '../src/world/camera/presets.ts';
import {LANDMARKEN} from '../src/world/landmarks.ts';
import {CAM_CHANNELS, type FullCam, normalizeCam, projectPoint, type V3, viewProjection, type WorldCam} from '../src/world/math.ts';
import {dekodiere} from '../src/world/stadt.ts';

/**
 * Dauerhafte Regressionstests der Camera Engine 2.0: prüfen JEDEN Frame aller Presets und Übergaben an projizierten Gebäudepunkten.
 * Bewusste harte Schnitte (`schnitt`) und Halte (`halt`) sind ausgenommen.
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUNKTE: V3[] = (LANDMARKEN as readonly {x: number; z: number; hoehe: number}[]).flatMap((l) => [[l.x, 8, l.z] as V3, [l.x, Math.max(12, l.hoehe), l.z] as V3]);
const linear = (t: number) => t;

/** Nachbau der eingefrorenen `interpolateWorldCam` aus Waldstadion.tsx (cx/cy werden vom linken Schlüsselbild gehalten, Easing je Abschnitt). */
const legacy = (frame: number, keys: {frame: number; cam: WorldCam}[], easing: (t: number) => number = linear): WorldCam => {
	if (frame <= keys[0].frame) return keys[0].cam;
	const last = keys[keys.length - 1];
	if (frame >= last.frame) return last.cam;
	let i = 0;
	while (i < keys.length - 2 && frame > keys[i + 1].frame) i++;
	const a = keys[i];
	const b = keys[i + 1];
	const t = easing((frame - a.frame) / (b.frame - a.frame));
	const m = (u: number, v: number) => u + (v - u) * t;
	return {x: m(a.cam.x, b.cam.x), y: m(a.cam.y, b.cam.y), z: m(a.cam.z, b.cam.z), pitch: m(a.cam.pitch, b.cam.pitch), yaw: m(a.cam.yaw ?? 0, b.cam.yaw ?? 0), f: m(a.cam.f ?? 1000, b.cam.f ?? 1000), cx: a.cam.cx, cy: a.cam.cy};
};
const smooth = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

test('Legacy-Funktion ist unverändert eingefroren (fertige Folgen) und enthält die dokumentierte Ruckler-Ursache', () => {
	const src = readFileSync(path.join(ROOT, 'src/formats/frankfurt-erklaert/visuals/Waldstadion.tsx'), 'utf8');
	assert.match(src, /cx: a\.cam\.cx, cy: a\.cam\.cy\}/, 'interpolateWorldCam in Waldstadion.tsx nicht verändern – neue Folgen nutzen src/world/camera/engine.ts');
	const path1 = {from: 0, to: 239, schnitte: [], at: (f: number) => normalizeCam(legacy(f, KAMERATEST.keys, smooth))};
	const r = checkCamera(path1, PUNKTE);
	assert.ok(r.maxCenterPx >= 100, `Reproduktion: Projektionszentrum springt (${r.maxCenterPx} px)`);
	assert.ok(r.befunde.some((b) => b.art === 'projektion'));
	assert.ok(r.befunde.some((b) => b.art === 'stop' || b.art === 'sprung'));
});

test('cameraPath: gleiche Schlüsselbilder ohne Sprung, ohne Zwischenhalt, Schlüsselwerte fast exakt', () => {
	const r = checkCamera(KAMERATEST.path, PUNKTE);
	assert.deepEqual(r.befunde, []);
	assert.ok(r.maxCenterPx < 4, `Projektionszentrum bewegt sich höchstens ${r.maxCenterPx.toFixed(2)} px/Frame`);
	for (const k of KAMERATEST.keys) {
		const c = KAMERATEST.path.at(k.frame);
		const n = normalizeCam(k.cam);
		assert.ok(Math.hypot(c.x - n.x, c.y - n.y, c.z - n.z) < 8, `Position am Schlüsselbild ${k.frame}`);
		assert.ok(Math.abs(c.cy - n.cy) < 8);
	}
	// Endpunkte exakt
	assert.ok(Math.abs(KAMERATEST.path.at(0).x - 760) < 1e-9);
	assert.ok(Math.abs(KAMERATEST.path.at(236).cy - 1020) < 1e-9);
	// Fahrt kommt an inneren Schlüsselbildern nicht zum Stehen
	const fahrt = (at: (f: number) => WorldCam) => (f: number) => {
		const a = at(f - 0.5);
		const b = at(f + 0.5);
		return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
	};
	const neu = fahrt((i) => KAMERATEST.path.at(i));
	const alt = fahrt((i) => legacy(i, KAMERATEST.keys, smooth));
	for (const k of [60, 120, 180]) {
		assert.ok(neu(k) > 0.7 * neu(k - 20) && neu(k) > 0.7 * neu(k + 20), `Fahrt läuft an Frame ${k} durch (${neu(k).toFixed(2)} m/Frame)`);
		assert.ok(alt(k) < 0.1 * alt(k - 25), 'alte Funktion bremst hier auf null');
	}
});

test('fehlende optionale Werte werden mit den Projektions-Vorgaben normalisiert', () => {
	const p = cameraPath([
		{frame: 0, cam: {x: 0, y: 10, z: 0, pitch: 0}},
		{frame: 60, cam: {x: 0, y: 10, z: 60, pitch: 0, cy: 1160, f: 1400, cx: 600}},
	]);
	const c = p.at(30);
	assert.ok(c.cy > 1040 && c.cy < 1080, `cy ${c.cy}`);
	assert.ok(c.cx > 560 && c.cx < 580);
	assert.equal(p.at(0).cy, 960);
	assert.ok(checkCamera(p, [[0, 10, 400], [20, 30, 500]]).maxCenterPx < 9);
});

test('kein Überschwingen und keine Rückwärtsfahrt zwischen Schlüsselbildern', () => {
	const xs = [0, 10, 400, 405, 900];
	const keys = xs.map((x, i) => ({frame: i * 40, cam: {x, y: 20, z: 0, pitch: 0, yaw: 90}}));
	const p = cameraPath(keys, {start: 'fahrt', ende: 'fahrt'});
	let last = -1e9;
	for (let f = 0; f <= 160; f += 0.5) {
		const x = p.at(f).x;
		assert.ok(x >= last - 1e-6, `Frame ${f}: ${x} < ${last}`);
		assert.ok(x >= -1e-6 && x <= 900 + 1e-6);
		last = x;
	}
});

test('Winkel laufen auf dem kürzesten Weg (−170° → 175°), Brennweite gleichmäßig', () => {
	const p = cameraPath([
		{frame: 0, cam: {x: 0, y: 5, z: 0, pitch: 0, yaw: -170, f: 800}},
		{frame: 50, cam: {x: 0, y: 5, z: 0, pitch: 0, yaw: 175, f: 3200}},
	]);
	for (let f = 0; f <= 50; f++) assert.ok(p.at(f).yaw <= -169.9 && p.at(f).yaw >= -185.1, `yaw ${p.at(f).yaw}`);
	assert.ok(Math.abs(p.at(25).f - 1600) < 1, 'logarithmische Mitte zwischen 800 und 3200');
});

test('Geschwindigkeit und Beschleunigung sind an Schlüsselbildern stetig', () => {
	const p = KAMERATEST.path;
	const h = 0.05;
	for (const k of [60, 120, 180]) {
		for (const ch of ['x', 'y', 'cy', 'yaw'] as const) {
			const g = (f: number) => p.at(f)[ch];
			const v = (f: number) => (g(f + h) - g(f - h)) / (2 * h);
			const a = (f: number) => (g(f + h) - 2 * g(f) + g(f - h)) / (h * h);
			assert.ok(Math.abs(v(k - 0.3) - v(k + 0.3)) < 0.12 + 0.12 * Math.abs(v(k)), `${ch} Geschwindigkeit an ${k}`);
			assert.ok(Math.abs(a(k - 0.3) - a(k + 0.3)) < 0.1, `${ch} Beschleunigung an ${k}: ${a(k - 0.3)} / ${a(k + 0.3)}`);
		}
	}
});

test('bewusste Halte und harte Schnitte bleiben möglich und werden nicht als Fehler gemeldet', () => {
	const p = cameraPath([
		{frame: 0, cam: {x: 900, y: 40, z: 0, pitch: 1, yaw: -80, f: 1500}},
		{frame: 60, cam: {x: 500, y: 40, z: 20, pitch: 1, yaw: -78, f: 1500}, halt: true},
		{frame: 120, cam: {x: 200, y: 50, z: 20, pitch: 2, yaw: -72, f: 1400}},
		{frame: 121, cam: {x: -1500, y: 150, z: 800, pitch: 0, yaw: -120, f: 1100}, schnitt: true},
		{frame: 200, cam: {x: -1800, y: 160, z: 640, pitch: 0, yaw: -120, f: 1100}},
	]);
	assert.deepEqual(p.schnitte, [121]);
	assert.ok(Math.abs(p.at(60.01).x - p.at(59.99).x) < 0.05, 'Halt');
	assert.ok(Math.abs(p.at(121).x + 1500) < 1e-6, 'Schnitt sitzt exakt');
	assert.ok(p.at(120).x > 100);
	assert.deepEqual(checkCamera(p, PUNKTE, {halte: [60]}).befunde, []);
	assert.throws(() => cameraPath([{frame: 10, cam: {x: 0, y: 0, z: 0, pitch: 0}}, {frame: 10, cam: {x: 1, y: 0, z: 0, pitch: 0}}]), /aufsteigend/);
});

test('flight: gleichmäßige Bahngeschwindigkeit trotz ungleicher Punktabstände', () => {
	const p = flight(
		[
			{pos: [0, 50, 0], yaw: 90},
			{pos: [30, 50, 5], yaw: 90},
			{pos: [500, 50, 40], yaw: 90},
			{pos: [560, 50, 40], yaw: 90},
		],
		{from: 0, dauer: 200, anfahren: 0.1, ausrollen: 0.1},
	);
	const v: number[] = [];
	for (let f = 30; f < 170; f++) {
		const a = p.at(f);
		const b = p.at(f + 1);
		v.push(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
	}
	const m = v.reduce((s, x) => s + x, 0) / v.length;
	for (const x of v) assert.ok(Math.abs(x - m) / m < 0.03, `Tempo ${x.toFixed(3)} vs. ${m.toFixed(3)}`);
	assert.equal(cruise(0), 0);
	assert.ok(Math.abs(cruise(1) - 1) < 1e-9);
	for (let u = 0; u < 1; u += 0.01) assert.ok(cruise(u + 0.01) >= cruise(u) - 1e-12);
});

/* ------------------------------------------------------------------ Presets */

const DATEI = path.join(ROOT, 'public/world/frankfurt-stadt.bin');
/** Grundrisse + Höhen der Stadt für die Kollisionsprüfung der Kamerabahnen. */
const gebaeude = (() => {
	const raw = gunzipSync(readFileSync(DATEI));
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
	const X = und('v_x');
	const Z = und('v_z');
	const Y = und('v_y');
	const nv = d.sek('p_nv');
	const zellen = new Map<string, {x: number[]; z: number[]; h: number}[]>();
	let v = 0;
	for (let i = 0; i < nv.length; i++) {
		const x = Array.from(X.subarray(v, v + nv[i]));
		const z = Array.from(Z.subarray(v, v + nv[i]));
		const h = Math.max(...Y.subarray(v, v + nv[i]));
		for (let gx = Math.floor(Math.min(...x) / 50); gx <= Math.floor(Math.max(...x) / 50); gx++)
			for (let gz = Math.floor(Math.min(...z) / 50); gz <= Math.floor(Math.max(...z) / 50); gz++) {
				const k = `${gx}:${gz}`;
				if (!zellen.has(k)) zellen.set(k, []);
				zellen.get(k)?.push({x, z, h});
			}
		v += nv[i];
	}
	return zellen;
})();
const imHaus = (c: FullCam) =>
	(gebaeude.get(`${Math.floor(c.x / 50)}:${Math.floor(c.z / 50)}`) ?? []).some((g) => {
		if (c.y > 5.6 + g.h + 1) return false;
		let drin = false;
		for (let i = 0, j = g.x.length - 1; i < g.x.length; j = i++) if (g.z[i] > c.z !== g.z[j] > c.z && c.x < ((g.x[j] - g.x[i]) * (c.z - g.z[i])) / (g.z[j] - g.z[i]) + g.x[i]) drin = !drin;
		return drin;
	});

const pruefe = (name: string, p: CameraPath, o: {vorwaerts?: boolean} = {}) => {
	const r = checkCamera(p, PUNKTE, o);
	assert.deepEqual(r.befunde.map((b) => `${name} F${b.frame}: ${b.text}`), []);
	for (let f = p.from; f <= p.to; f++) {
		const c = p.at(f);
		for (const ch of CAM_CHANNELS) assert.ok(Number.isFinite(c[ch]), `${name} F${f}: ${ch} = ${c[ch]}`);
		assert.ok(c.y > 3, `${name} F${f}: Kamera unter der Wasserlinie (${c.y})`);
		assert.ok(!imHaus(c), `${name} F${f}: Kamera im Gebäude bei x ${c.x.toFixed(0)}, y ${c.y.toFixed(0)}, z ${c.z.toFixed(0)}`);
	}
};

const RUECKWAERTS: PresetName[] = ['signatureOutro', 'skylinePanorama', 'mainTowerAscent', 'commerzbankOrbit', 'museumsuferTracking', 'hochhausReihe', 'roemerbergDom'];
test('alle Kamera-Presets: ruckfrei, ohne Kollision, Vorwärtsfahrten nie rückwärts', () => {
	assert.ok(Object.keys(PRESETS).length >= 12);
	for (const name of Object.keys(PRESETS) as PresetName[]) {
		for (const dauer of [120, 240, 420]) pruefe(`${name}/${dauer}`, PRESETS[name]({from: 30, dauer}), {vorwaerts: !RUECKWAERTS.includes(name)});
		// Beginn und Ende in voller Fahrt (Schnitt) sowie Teilstück der Bahn
		pruefe(`${name}/fahrt`, PRESETS[name]({from: 0, dauer: 150, anfahren: 0, ausrollen: 0}));
		pruefe(`${name}/teil`, PRESETS[name]({from: 0, dauer: 120, strecke: [0.2, 0.7]}));
	}
});

test('Presets sind parametrisierbar: Dauer, Zoom, Bildmitte, Ziel', () => {
	const a = PRESETS.signatureFlyIn({from: 0, dauer: 200});
	const b = PRESETS.signatureFlyIn({from: 100, dauer: 200, zoom: 1.2, bildmitte: 80, ziel: [0, 50, 200]});
	assert.equal(b.from, 100);
	assert.equal(b.to, 300);
	assert.ok(Math.abs(b.at(200).f / a.at(100).f - 1.2) < 1e-6);
	assert.ok(Math.abs(b.at(200).cy - a.at(100).cy - 80) < 1e-6);
	const p = projectPoint(b.at(300), [0, 50, 200]);
	assert.ok(p && Math.abs(p.x - 540) < 2, 'Ziel liegt in der Bildmitte');
});

test('Szenenübergabe: ein Pfad in Episodenzeit → Überblendung deckungsgleich, Tempo läuft durch', () => {
	const {schnitt, blende} = UEBERGABE;
	const neu = neueUebergabe();
	for (let f = schnitt; f < schnitt + blende; f++) {
		const c = neu(f).cams;
		assert.equal(c.length, 2);
		assert.deepEqual(c[0].cam, c[1].cam);
	}
	assert.deepEqual(checkCamera(uebergabePfad, PUNKTE, {vorwaerts: true}).befunde, []);
	// Altes Muster: beide Szenen zeigen während der Blende verschiedene Kameras (Doppelbild) und bremsen ab
	const alt = legacyUebergabe((f, k) => legacy(f, k, smooth));
	const c = alt(schnitt + 2).cams;
	const a = projectPoint(c[0].cam, [-560, 200, 336]);
	const b = projectPoint(c[1].cam, [-560, 200, 336]);
	assert.ok(a && b && Math.hypot(a.x - b.x, a.y - b.y) > 0.5);
	const t = bildTempo((i) => neu(i).cams[0].cam, 200);
	assert.ok(t[schnitt + 2] > 0.5 * Math.max(...t));
});

test('joinPaths gibt Position und Tempo weich weiter; ohne Überlappung bewusster Schnitt', () => {
	const a = PRESETS.signatureFlyIn({from: 0, dauer: 200, ausrollen: 0});
	const b = PRESETS.bankenviertelApproach({from: 170, dauer: 200, anfahren: 0});
	const j = joinPaths([{path: a}, {path: b, ueberlappung: 60}]);
	assert.deepEqual(j.schnitte, []);
	const c0 = j.at(169);
	const c1 = j.at(170);
	assert.ok(Math.hypot(c0.x - c1.x, c0.y - c1.y, c0.z - c1.z) < 12);
	assert.deepEqual(joinPaths([{path: a}, {path: b}]).schnitte, [170]);
});

test('Showcase: jeder Abschnitt ruckfrei, Blenden überlappen genau, Dauer 60–90 s', () => {
	const {szenen, dauer} = showcasePlan();
	assert.ok(dauer / 30 >= 60 && dauer / 30 <= 90, `${dauer / 30} s`);
	assert.equal(szenen.length, ABSCHNITTE.length);
	szenen.forEach((s, i) => {
		pruefe(`showcase/${s.id}`, s.path);
		if (i > 0) assert.equal(szenen[i - 1].from + szenen[i - 1].dauer - s.from, BLENDE);
	});
});

test('WebGL-Matrix und projectPoint bilden denselben Bildpunkt ab (2D-Beschriftungen sitzen exakt)', () => {
	for (const c of [
		{x: 760, y: 34, z: -62, pitch: 1.5, yaw: -82, f: 2050, cy: 1120},
		{x: -40, y: 230, z: -300, pitch: 27, yaw: -12, f: 1150, cx: 500, roll: 4},
	] as WorldCam[]) {
		const m = viewProjection(c, 1080, 1920, 1, 9000);
		for (const p of PUNKTE) {
			const q = [0, 1, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]);
			const s = projectPoint(c, p, 5);
			if (!s) continue;
			assert.ok(Math.abs(((q[0] / q[2] + 1) / 2) * 1080 - s.x) < 0.02 + Math.abs(s.x) * 1e-5);
			assert.ok(Math.abs(((1 - q[1] / q[2]) / 2) * 1920 - s.y) < 0.02 + Math.abs(s.y) * 1e-5);
		}
	}
	assert.ok(existsSync(DATEI));
});

test('Episodenuhr im Folgenrahmen: Szenenbeginn der Timeline = tatsächliche Lage in der TransitionSeries (echte Folge #42)', () => {
	const ordner = new URL('../src/videos/frankfurt-erklaert-genz-zukunftsforum-23dez/', import.meta.url);
	const lies = (f: string) => JSON.parse(readFileSync(new URL(f, ordner), 'utf8'));
	const tl = erklaertTimelineFor(FORUM_SCENES, lies('script.json'), lies('voiceover.json'), 30, 75);
	let lage = 0;
	tl.scenes.forEach((s, i) => {
		// TransitionSeries legt jede Szene um die Blendendauer vor das Ende der vorigen
		if (i > 0) lage += tl.scenes[i - 1].durationInFrames - s.transitionInFrames;
		assert.equal(s.from, lage, `Szene ${s.id}`);
	});
	// Eine Fahrt über Szene 1–3 in Episodenzeit: beide Szenen einer Blende sehen in jedem gemeinsamen Frame dieselbe Kamera
	const [a, b, c] = tl.scenes;
	const p = cameraPath([
		{frame: a.from, cam: {x: 700, y: 44, z: -20, pitch: 1, yaw: -75, f: 1600}},
		{frame: b.from, cam: {x: 420, y: 40, z: 20, pitch: 1.5, yaw: -73, f: 1560, cy: 1000}},
		{frame: c.from + c.durationInFrames, cam: {x: 60, y: 70, z: 10, pitch: 3, yaw: -68, f: 1480, cy: 1060}},
	]);
	for (let lokal = 0; lokal < b.transitionInFrames; lokal++) assert.deepEqual(p.at(b.from + lokal), p.at(a.from + (a.durationInFrames - b.transitionInFrames) + lokal));
	assert.deepEqual(checkCamera(p, PUNKTE).befunde, []);
});
