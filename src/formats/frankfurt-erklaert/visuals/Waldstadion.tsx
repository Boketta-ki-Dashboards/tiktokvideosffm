import React from 'react';
import {interpolate, random} from 'remotion';
import {clamp} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';

/**
 * Stilisiertes Stadion im Frankfurter Stadtwald (Waldstadion / Deutsche Bank Park) als echte Perspektiv-Welt in SVG – wiederverwendbar (ab #27).
 *
 * Welt in Metern: x nach rechts (Ost), y nach oben, z nach vorn (Süd). Stadionmitte = (0, 0, 0), Längsachse des Spielfelds entlang x.
 * - Stadion: ovale Schüssel mit Tribünen, silberne Fassade, weißes Dach aus radialen Segmenten mit Innenöffnung, Flutlichtkranz, zentraler Videowürfel
 *   an Seilen, Vorplatz – stilisiert, KEIN Nachbau (keine Werbung, keine Logos, keine Namen am Bau). Immer als ILLUSTRATION kennzeichnen.
 * - Umgebung (Flug „Skyline → Main → Stadtwald“): stilisierte Hochhäuser am Nordufer (generische Formen: Quader, Pyramidendach, Dreieck, Zylinder,
 *   Zwillingstürme), der Main als Band, Lichter in Innenstadt/Sachsenhausen, eine beleuchtete Zufahrt, Stadtwald aus Baumgruppen um eine Lichtung.
 *   Abstände sind verkürzt (symbolische Geografie: Innenstadt nördlich, Stadion südlich des Mains im Stadtwald).
 * - Kamera `WorldCam` (Position, Gierwinkel `yaw`, Neigung `pitch` nach unten), Polygone werden an der Nahebene geschnitten.
 * - `mode="interior"`: Blick aus der Tribüne über das Spielfeld (Dachunterseite, Gegentribüne, Videowürfel), ohne Umgebung.
 * - `projectWorld` liefert Bildpunkte für 2D-Beschriftungen über der Welt (Beschriftungen nie im 3D-Kontext).
 */

export type WorldCam = {x: number; y: number; z: number; pitch: number; yaw?: number; f?: number; cx?: number; cy?: number};
type V3 = [number, number, number];

const NEAR = 6;
const D2R = Math.PI / 180;

const toCam = (c: WorldCam, p: V3): V3 => {
	const yaw = (c.yaw ?? 0) * D2R;
	const pitch = c.pitch * D2R;
	const dx = p[0] - c.x;
	const dy = p[1] - c.y;
	const dz = p[2] - c.z;
	const x1 = dx * Math.cos(yaw) - dz * Math.sin(yaw);
	const z1 = dx * Math.sin(yaw) + dz * Math.cos(yaw);
	return [x1, dy * Math.cos(pitch) + z1 * Math.sin(pitch), -dy * Math.sin(pitch) + z1 * Math.cos(pitch)];
};

const scr = (c: WorldCam, q: V3): [number, number] => {
	const f = c.f ?? 1000;
	return [(c.cx ?? 540) + (f * q[0]) / q[2], (c.cy ?? 960) - (f * q[1]) / q[2]];
};

/** Bildpunkt eines Weltpunkts (oder null hinter der Kamera) + Maßstab (px pro Meter) für 2D-Beschriftungen. */
export const projectWorld = (c: WorldCam, p: V3): {x: number; y: number; scale: number; depth: number} | null => {
	const q = toCam(c, p);
	if (q[2] < NEAR) return null;
	const [x, y] = scr(c, q);
	return {x, y, scale: (c.f ?? 1000) / q[2], depth: q[2]};
};

/** Sutherland–Hodgman an der Nahebene, Ergebnis als SVG-Punktliste (oder null). */
const polyPts = (c: WorldCam, pts: V3[]): {d: string; depth: number} | null => {
	const q = pts.map((p) => toCam(c, p));
	const out: V3[] = [];
	for (let i = 0; i < q.length; i++) {
		const a = q[i];
		const b = q[(i + 1) % q.length];
		const ain = a[2] >= NEAR;
		const bin = b[2] >= NEAR;
		if (ain) out.push(a);
		if (ain !== bin) {
			const t = (NEAR - a[2]) / (b[2] - a[2]);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
		}
	}
	if (out.length < 3) return null;
	const d = out
		.map((p) => scr(c, p))
		.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
		.join(' ');
	return {d, depth: q.reduce((s, p) => s + p[2], 0) / q.length};
};

/** Weltkamera zwischen Schlüsselbildern (linear je Abschnitt, Easing pro Abschnitt). */
export const interpolateWorldCam = (frame: number, keys: {frame: number; cam: WorldCam}[], easing?: (t: number) => number): WorldCam => {
	if (frame <= keys[0].frame) return keys[0].cam;
	const last = keys[keys.length - 1];
	if (frame >= last.frame) return last.cam;
	let i = 0;
	while (i < keys.length - 2 && frame > keys[i + 1].frame) i++;
	const a = keys[i];
	const b = keys[i + 1];
	const raw = interpolate(frame, [a.frame, b.frame], [0, 1], clamp);
	const t = easing ? easing(raw) : raw;
	const mix = (u: number, v: number) => u + (v - u) * t;
	return {x: mix(a.cam.x, b.cam.x), y: mix(a.cam.y, b.cam.y), z: mix(a.cam.z, b.cam.z), pitch: mix(a.cam.pitch, b.cam.pitch), yaw: mix(a.cam.yaw ?? 0, b.cam.yaw ?? 0), f: mix(a.cam.f ?? 1000, b.cam.f ?? 1000), cx: a.cam.cx, cy: a.cam.cy};
};

/* ------------------------------------------------------------------ Stadion-Geometrie */

export const STADIUM = {
	segments: 32,
	pitch: {a: 52.5, b: 34},
	bowlIn: {a: 62, b: 44, y: 1.5},
	bowlMid: {a: 88, b: 70, y: 15},
	bowlOut: {a: 111, b: 93, y: 30},
	facade: {a: 118, b: 100, y: 33},
	roofOut: {a: 127, b: 109, y: 41},
	roofIn: {a: 66, b: 50, y: 37.5},
	cube: {size: 10, y0: 24, y1: 33},
	plaza: {a: 190, b: 165},
} as const;

const ell = (a: number, b: number, y: number, th: number, cx = 0, cz = 0): V3 => [cx + a * Math.cos(th), y, cz + b * Math.sin(th)];

type Poly = {d: string; depth: number; fill: string; stroke?: string; sw?: number; o?: number};

const shadeHex = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
	return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

/** Alle Stadion-Polygone in Zeichenreihenfolge (Maler-Algorithmus je Schicht). */
const stadiumPolys = (c: WorldCam, o: {cx: number; cz: number; interior: boolean; lights: number}): {polys: Poly[]; lamps: {x: number; y: number; r: number}[]; cube: Poly[]} => {
	const {cx, cz, interior, lights} = o;
	const S = STADIUM;
	const N = S.segments;
	const polys: Poly[] = [];
	const add = (pts: V3[], fill: string, extra: Partial<Poly> = {}) => {
		const p = polyPts(c, pts);
		if (p) polys.push({...p, fill, ...extra});
	};
	const camPos: V3 = [c.x, c.y, c.z];
	// Vorplatz (nur außen)
	if (!interior) {
		const plaza: V3[] = [];
		for (let i = 0; i < 40; i++) plaza.push(ell(S.plaza.a, S.plaza.b, 0, (i / 40) * Math.PI * 2, cx, cz));
		add(plaza, '#2A3150');
	}
	// Spielfeld mit Mähstreifen und Linien
	const L = S.pitch;
	const stripes = 12;
	for (let i = 0; i < stripes; i++) {
		const x0 = -L.a - 6 + ((2 * L.a + 12) * i) / stripes;
		const x1 = -L.a - 6 + ((2 * L.a + 12) * (i + 1)) / stripes;
		add([[cx + x0, 1, cz - L.b - 6], [cx + x1, 1, cz - L.b - 6], [cx + x1, 1, cz + L.b + 6], [cx + x0, 1, cz + L.b + 6]], i % 2 ? '#2E9E5B' : '#33AE64');
	}
	const line = (pts: V3[]) => add(pts, 'none', {stroke: 'rgba(255,255,255,0.85)', sw: 1.6});
	line([[cx - L.a, 1.1, cz - L.b], [cx + L.a, 1.1, cz - L.b], [cx + L.a, 1.1, cz + L.b], [cx - L.a, 1.1, cz + L.b]]);
	line([[cx, 1.1, cz - L.b], [cx, 1.1, cz + L.b], [cx + 0.2, 1.1, cz + L.b], [cx + 0.2, 1.1, cz - L.b]]);
	const circ: V3[] = [];
	for (let i = 0; i < 24; i++) circ.push(ell(9.15, 9.15, 1.1, (i / 24) * Math.PI * 2, cx, cz));
	line(circ);
	for (const s of [-1, 1]) line([[cx + s * L.a, 1.1, cz - 20], [cx + s * (L.a - 16.5), 1.1, cz - 20], [cx + s * (L.a - 16.5), 1.1, cz + 20], [cx + s * L.a, 1.1, cz + 20]]);
	// Tribünen (zwei Ränge), fern → nah
	const stands: Poly[] = [];
	for (let i = 0; i < N; i++) {
		const t0 = (i / N) * Math.PI * 2;
		const t1 = ((i + 1) / N) * Math.PI * 2;
		const rings = [S.bowlIn, S.bowlMid, S.bowlOut];
		for (let r = 0; r < 2; r++) {
			const A = rings[r];
			const B = rings[r + 1];
			const p = polyPts(c, [ell(A.a, A.b, A.y, t0, cx, cz), ell(A.a, A.b, A.y, t1, cx, cz), ell(B.a, B.b, B.y, t1, cx, cz), ell(B.a, B.b, B.y, t0, cx, cz)]);
			if (p) stands.push({...p, fill: r === 0 ? (i % 2 ? '#3A3F78' : '#363B70') : i % 2 ? '#2E3466' : '#2B305F', stroke: 'rgba(160,170,230,0.18)', sw: 0.8});
		}
	}
	stands.sort((a, b) => b.depth - a.depth);
	polys.push(...stands);
	// Fassade (nur außen, nur der Kamera zugewandte Segmente) – silberne Lamellen, Lichtband
	if (!interior) {
		const fac: Poly[] = [];
		for (let i = 0; i < N; i++) {
			const t0 = (i / N) * Math.PI * 2;
			const t1 = ((i + 1) / N) * Math.PI * 2;
			const tm = (t0 + t1) / 2;
			const nrm: V3 = [Math.cos(tm) / S.facade.a, 0, Math.sin(tm) / S.facade.b];
			const mid = ell(S.facade.a, S.facade.y / 2, 0, tm, cx, cz);
			const toCamV: V3 = [camPos[0] - mid[0], 0, camPos[2] - mid[2]];
			if (nrm[0] * toCamV[0] + nrm[2] * toCamV[2] <= 0) continue;
			const lam = 0.62 + 0.38 * Math.max(0, -Math.sin(tm) * 0.7 - Math.cos(tm) * 0.3);
			const p = polyPts(c, [ell(S.facade.a, S.facade.b, 0, t0, cx, cz), ell(S.facade.a, S.facade.b, 0, t1, cx, cz), ell(S.facade.a, S.facade.b, S.facade.y, t1, cx, cz), ell(S.facade.a, S.facade.b, S.facade.y, t0, cx, cz)]);
			if (p) fac.push({...p, fill: shadeHex('#AEB8D6', lam * 0.78), stroke: 'rgba(230,236,255,0.35)', sw: 1});
			const band = polyPts(c, [ell(S.facade.a + 0.3, S.facade.b + 0.3, 9, t0, cx, cz), ell(S.facade.a + 0.3, S.facade.b + 0.3, 9, t1, cx, cz), ell(S.facade.a + 0.3, S.facade.b + 0.3, 12.5, t1, cx, cz), ell(S.facade.a + 0.3, S.facade.b + 0.3, 12.5, t0, cx, cz)]);
			if (band) fac.push({...band, depth: band.depth - 0.1, fill: withAlpha('#FFE3A8', 0.55 * lights + 0.15)});
		}
		fac.sort((a, b) => b.depth - a.depth);
		polys.push(...fac);
	}
	// Dach: weiße Segmente (außen von oben, innen als Unterseite)
	const roof: Poly[] = [];
	for (let i = 0; i < N; i++) {
		const t0 = (i / N) * Math.PI * 2;
		const t1 = ((i + 1) / N) * Math.PI * 2;
		const tm = (t0 + t1) / 2;
		const shade = interior ? 0.32 + 0.1 * Math.sin(tm) : 0.84 + 0.16 * Math.max(0, -Math.sin(tm) * 0.6 - Math.cos(tm) * 0.4);
		const p = polyPts(c, [ell(S.roofOut.a, S.roofOut.b, S.roofOut.y, t0, cx, cz), ell(S.roofOut.a, S.roofOut.b, S.roofOut.y, t1, cx, cz), ell(S.roofIn.a, S.roofIn.b, S.roofIn.y, t1, cx, cz), ell(S.roofIn.a, S.roofIn.b, S.roofIn.y, t0, cx, cz)]);
		if (p) roof.push({...p, fill: shadeHex(interior ? '#7C86B8' : '#EEF2FB', shade), stroke: interior ? 'rgba(200,210,255,0.25)' : 'rgba(150,160,200,0.55)', sw: 1.1});
	}
	roof.sort((a, b) => b.depth - a.depth);
	polys.push(...roof);
	// Flutlichtkranz an der Dachinnenkante
	const lamps: {x: number; y: number; r: number}[] = [];
	for (let i = 0; i < 48; i++) {
		const pr = projectWorld(c, ell(S.roofIn.a + 1, S.roofIn.b + 1, S.roofIn.y - 0.6, (i / 48) * Math.PI * 2, cx, cz));
		if (pr) lamps.push({x: pr.x, y: pr.y, r: Math.max(1.2, Math.min(9, pr.scale * 1.4))});
	}
	// Videowürfel an Seilen
	const cube: Poly[] = [];
	const h = S.cube.size / 2;
	const cy0 = S.cube.y0;
	const cy1 = S.cube.y1;
	for (const [k, [ax, az]] of ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).entries()) {
		const p = polyPts(c, [[cx + ax * h, cy1 + 0.5, cz + az * h], [cx, 46, cz], [cx + ax * h + 0.3, cy1 + 0.5, cz + az * h]]);
		if (p) cube.push({...p, fill: 'none', stroke: 'rgba(210,220,255,0.55)', sw: 1});
		const outer = ell(S.roofIn.a, S.roofIn.b, S.roofIn.y, (k / 4) * Math.PI * 2 + Math.PI / 4, cx, cz);
		const cable = polyPts(c, [[cx + ax * h, cy1, cz + az * h], outer, [outer[0] + 0.3, outer[1], outer[2]]]);
		if (cable) cube.push({...cable, fill: 'none', stroke: 'rgba(210,220,255,0.35)', sw: 0.8});
	}
	const faces: {pts: V3[]; n: V3}[] = [
		{pts: [[cx - h, cy0, cz - h], [cx + h, cy0, cz - h], [cx + h, cy1, cz - h], [cx - h, cy1, cz - h]], n: [0, 0, -1]},
		{pts: [[cx + h, cy0, cz - h], [cx + h, cy0, cz + h], [cx + h, cy1, cz + h], [cx + h, cy1, cz - h]], n: [1, 0, 0]},
		{pts: [[cx + h, cy0, cz + h], [cx - h, cy0, cz + h], [cx - h, cy1, cz + h], [cx + h, cy1, cz + h]], n: [0, 0, 1]},
		{pts: [[cx - h, cy0, cz + h], [cx - h, cy0, cz - h], [cx - h, cy1, cz - h], [cx - h, cy1, cz + h]], n: [-1, 0, 0]},
		{pts: [[cx - h, cy0, cz - h], [cx + h, cy0, cz - h], [cx + h, cy0, cz + h], [cx - h, cy0, cz + h]], n: [0, -1, 0]},
	];
	for (const fc of faces) {
		const m = fc.pts[0];
		const v: V3 = [camPos[0] - m[0], camPos[1] - m[1], camPos[2] - m[2]];
		if (fc.n[0] * v[0] + fc.n[1] * v[1] + fc.n[2] * v[2] <= 0) continue;
		const p = polyPts(c, fc.pts);
		if (p) cube.push({...p, fill: fc.n[1] < 0 ? '#1A2050' : withAlpha('#7FD6FF', 0.55 + 0.35 * lights), stroke: '#DDE6FF', sw: 1.2});
	}
	return {polys, lamps, cube};
};

/* ------------------------------------------------------------------ Umgebung */

type Tower = {x: number; z: number; w: number; d: number; h: number; kind: 'box' | 'pyramid' | 'tri' | 'round' | 'twin'};

/** Stilisierte Hochhäuser am Nordufer (generische Formen, keine Nachbauten). */
export const TOWERS: Tower[] = [
	{x: -150, z: -2520, w: 52, d: 52, h: 250, kind: 'pyramid'},
	{x: 175, z: -2580, w: 70, d: 70, h: 270, kind: 'tri'},
	{x: -330, z: -2400, w: 46, d: 46, h: 200, kind: 'round'},
	{x: 345, z: -2430, w: 40, d: 34, h: 155, kind: 'twin'},
	{x: -530, z: -2620, w: 60, d: 44, h: 170, kind: 'box'},
	{x: 560, z: -2660, w: 54, d: 50, h: 190, kind: 'box'},
	{x: -40, z: -2800, w: 44, d: 44, h: 215, kind: 'box'},
	{x: 760, z: -2520, w: 48, d: 40, h: 120, kind: 'box'},
	{x: -760, z: -2480, w: 50, d: 40, h: 130, kind: 'box'},
	{x: 125, z: -2250, w: 40, d: 36, h: 105, kind: 'box'},
	{x: -255, z: -2220, w: 36, d: 36, h: 92, kind: 'box'},
	{x: 300, z: -2900, w: 46, d: 40, h: 165, kind: 'box'},
	{x: -360, z: -2950, w: 42, d: 42, h: 150, kind: 'box'},
	{x: 980, z: -2750, w: 52, d: 44, h: 110, kind: 'box'},
	{x: -1000, z: -2700, w: 50, d: 46, h: 100, kind: 'box'},
];

export const WORLD = {
	river: {z0: -1900, z1: -1740},
	cityLights: {z0: -3400, z1: -1920},
	sachsenhausen: {z0: -1720, z1: -1110},
	forest: {z0: -1100, z1: 3200},
	clearing: {a: 215, b: 190},
} as const;

const footprint = (t: Tower): V3[][] => {
	const {x, z, w, d} = t;
	if (t.kind === 'tri') return [[[x - w / 2, 0, z + d / 2], [x + w / 2, 0, z + d / 2], [x, 0, z - d / 2]]];
	if (t.kind === 'round') {
		const pts: V3[] = [];
		for (let i = 0; i < 14; i++) pts.push([x + (w / 2) * Math.cos((i / 14) * Math.PI * 2), 0, z + (d / 2) * Math.sin((i / 14) * Math.PI * 2)]);
		return [pts];
	}
	if (t.kind === 'twin') {
		const box = (bx: number, bz: number, bw: number, bd: number): V3[] => [[bx - bw / 2, 0, bz - bd / 2], [bx + bw / 2, 0, bz - bd / 2], [bx + bw / 2, 0, bz + bd / 2], [bx - bw / 2, 0, bz + bd / 2]];
		return [box(x - w * 0.42, z, w * 0.62, d), box(x + w * 0.42, z + 6, w * 0.62, d)];
	}
	return [[[x - w / 2, 0, z - d / 2], [x + w / 2, 0, z - d / 2], [x + w / 2, 0, z + d / 2], [x - w / 2, 0, z + d / 2]]];
};

const towerPolys = (c: WorldCam, t: Tower, seed: number): Poly[] => {
	const out: Poly[] = [];
	const camPos: V3 = [c.x, c.y, c.z];
	for (const [fi, fp] of footprint(t).entries()) {
		const h = t.kind === 'twin' ? t.h - fi * 12 : t.h;
		// Umlaufsinn (Fläche) für Außennormalen
		let area = 0;
		for (let i = 0; i < fp.length; i++) area += fp[i][0] * fp[(i + 1) % fp.length][2] - fp[(i + 1) % fp.length][0] * fp[i][2];
		const sgn = area > 0 ? 1 : -1;
		for (let i = 0; i < fp.length; i++) {
			const a = fp[i];
			const b = fp[(i + 1) % fp.length];
			const nx = sgn * (b[2] - a[2]);
			const nz = sgn * -(b[0] - a[0]);
			const mx = (a[0] + b[0]) / 2;
			const mz = (a[2] + b[2]) / 2;
			if (nx * (camPos[0] - mx) + nz * (camPos[2] - mz) >= 0) continue;
			const len = Math.hypot(nx, nz) || 1;
			const lam = 0.45 + 0.55 * Math.max(0, (-nx * 0.5 - nz * 0.8) / len);
			const wall = polyPts(c, [a, b, [b[0], h, b[2]], [a[0], h, a[2]]]);
			if (!wall) continue;
			out.push({...wall, fill: shadeHex('#4A5596', 0.55 + 0.45 * lam), stroke: 'rgba(140,160,255,0.3)', sw: 0.8});
			// Fensterbänder
			const rows = Math.max(10, Math.round(h / 7));
			for (let r = 1; r < rows; r++) {
				const lit = random(`tw-${seed}-${fi}-${i}-${r}`);
				if (lit < 0.42) continue;
				const y0 = (h * r) / rows;
				const y1 = y0 + (h / rows) * 0.38;
				const band = polyPts(c, [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]]);
				if (band) out.push({...band, depth: wall.depth - 0.01, fill: withAlpha(lit > 0.9 ? '#FFFFFF' : '#FFD9A0', 0.16 + 0.75 * (lit - 0.42)), o: 1});
			}
		}
		// Dach / Spitze
		if (t.kind === 'pyramid') {
			for (let i = 0; i < fp.length; i++) {
				const a = fp[i];
				const b = fp[(i + 1) % fp.length];
				const p = polyPts(c, [[a[0], h, a[2]], [b[0], h, b[2]], [t.x, h + t.w * 0.75, t.z]]);
				if (p) out.push({...p, depth: p.depth - 0.5, fill: shadeHex('#5E6AB0', 0.8 + 0.2 * (i % 2)), stroke: 'rgba(200,210,255,0.35)', sw: 0.8});
			}
		} else {
			const top = polyPts(c, fp.map((p) => [p[0], h, p[2]] as V3));
			if (top) out.push({...top, depth: top.depth - 0.5, fill: '#3A4480', stroke: 'rgba(200,210,255,0.3)', sw: 0.8});
		}
		if (t.kind === 'round' || t.kind === 'tri') {
			const ant = polyPts(c, [[t.x, h, t.z], [t.x, h + 45, t.z], [t.x + 0.6, h + 45, t.z]]);
			if (ant) out.push({...ant, depth: ant.depth - 0.6, fill: 'none', stroke: 'rgba(220,226,255,0.8)', sw: 1.4});
		}
	}
	return out;
};

type Tree = {x: number; z: number; r: number; tone: number};
const TREES: Tree[] = (() => {
	const out: Tree[] = [];
	let i = 0;
	while (out.length < 1900 && i < 12000) {
		i++;
		const near = out.length < 1450;
		const rad = near ? 205 + 950 * Math.sqrt(random(`tr-r-${i}`)) : 1100 + 1700 * random(`tr-r-${i}`);
		const th = random(`tr-t-${i}`) * Math.PI * 2;
		const x = Math.cos(th) * rad * 1.15;
		const z = Math.sin(th) * rad;
		if (z < WORLD.forest.z0 + 40) continue;
		if ((x / WORLD.clearing.a) ** 2 + (z / WORLD.clearing.b) ** 2 < 1) continue;
		// Zufahrt freihalten
		if (z < -150 && Math.abs(x - (-60 + (z + 150) * 0.12)) < 26) continue;
		out.push({x, z, r: near ? 9 + 9 * random(`tr-s-${i}`) : 18 + 14 * random(`tr-s-${i}`), tone: random(`tr-c-${i}`)});
	}
	return out;
})();

type Light = {x: number; z: number; warm: number};
const CITY_LIGHTS: Light[] = (() => {
	const out: Light[] = [];
	for (let i = 0; i < 520; i++) {
		const north = i < 300;
		const z0 = north ? WORLD.cityLights.z0 : WORLD.sachsenhausen.z0;
		const z1 = north ? WORLD.cityLights.z1 : WORLD.sachsenhausen.z1;
		out.push({x: (random(`cl-x-${i}`) - 0.5) * (north ? 3400 : 3000), z: z0 + (z1 - z0) * random(`cl-z-${i}`), warm: random(`cl-w-${i}`)});
	}
	return out;
})();

/* ------------------------------------------------------------------ Komponente */

export type WaldstadionProps = {
	camera: WorldCam;
	mode?: 'world' | 'interior' | 'stadium';
	/** 0–1: Flutlicht/Fassadenlicht. */
	lights?: number;
	/** Bildzeit für dezentes Funkeln (Frames). */
	t?: number;
	width?: number;
	height?: number;
	/** Hervorhebung des Stadions (Lichtkegel/Glühen), 0–1. */
	glow?: number;
	/** ab #41, optional: eigenes Stadion-Modell (SVG-Inhalt) statt des Standardstadions, tiefenrichtig zwischen den Bäumen. Nicht gesetzt = unverändert. */
	arena?: React.ReactNode;
};

/**
 * Perspektiv-Welt: `world` = Skyline, Main, Stadtwald und Stadion (Flug), `stadium` = nur Stadion + Wald (z. B. Titelbild),
 * `interior` = Blick aus der Tribüne. Vollflächiges SVG (Standard 1080 × 1920), Hintergrund (Himmel/Boden) inklusive.
 */
export const Waldstadion: React.FC<WaldstadionProps> = ({camera: c, mode = 'world', lights = 1, t = 0, width = 1080, height = 1920, glow = 0.6, arena}) => {
	const f = c.f ?? 1000;
	const horizon = (c.cy ?? 960) - f * Math.tan(c.pitch * D2R);
	const interior = mode === 'interior';
	const world = mode === 'world';
	const ground: Poly[] = [];
	const addG = (pts: V3[], fill: string, extra: Partial<Poly> = {}) => {
		const p = polyPts(c, pts);
		if (p) ground.push({...p, fill, ...extra});
	};
	if (!interior) {
		// Waldboden + Uferstreifen + Fluss
		addG([[-6000, 0, WORLD.forest.z0], [6000, 0, WORLD.forest.z0], [6000, 0, 8000], [-6000, 0, 8000]], '#0F2A24');
		if (world) {
			addG([[-6000, 0, WORLD.river.z0 - 2000], [6000, 0, WORLD.river.z0 - 2000], [6000, 0, WORLD.forest.z0], [-6000, 0, WORLD.forest.z0]], '#141A3C');
			addG([[-6000, 0, WORLD.river.z0], [6000, 0, WORLD.river.z0], [6000, 0, WORLD.river.z1], [-6000, 0, WORLD.river.z1]], '#1B3A78');
			for (let k = 0; k < 7; k++) {
				const zz = WORLD.river.z0 + 20 + k * 22;
				const xx = -800 + random(`rv-${k}`) * 1600 + Math.sin(t / 18 + k) * 40;
				addG([[xx - 180, 0.2, zz], [xx + 180, 0.2, zz], [xx + 180, 0.2, zz + 5], [xx - 180, 0.2, zz + 5]], withAlpha('#FFD9A0', 0.22));
			}
			// beleuchtete Zufahrt Sachsenhausen → Stadion
			const road: V3[] = [[-60 - 950 * 0.12 - 9, 0.3, -1100], [-60 - 950 * 0.12 + 9, 0.3, -1100], [-51, 0.3, -150], [-69, 0.3, -150]];
			addG(road, '#2A2C4A');
		}
	}
	// Objekte (Bäume, Türme, Stadion) nach Tiefe sortiert
	type Obj = {depth: number; node: React.ReactNode};
	const objs: Obj[] = [];
	if (!interior) {
		const trees: Obj[] = [];
		for (const [i, tr] of TREES.entries()) {
			const pr = projectWorld(c, [tr.x, 6, tr.z]);
			if (!pr) continue;
			const r = tr.r * pr.scale;
			if (r < 0.6 || pr.x < -r - 40 || pr.x > width + r + 40 || pr.y < -r - 40 || pr.y > height + r + 40) continue;
			const g = Math.round(44 + 40 * tr.tone);
			trees.push({
				depth: pr.depth,
				node: (
					<g key={`t${i}`}>
						<ellipse cx={pr.x + r * 0.18} cy={pr.y + r * 0.22} rx={r} ry={r * 0.8} fill="rgba(4,10,12,0.55)" />
						<ellipse cx={pr.x} cy={pr.y} rx={r} ry={r * 0.86} fill={`rgb(${Math.round(g * 0.35)},${g + 18},${Math.round(g * 0.75)})`} />
						<ellipse cx={pr.x - r * 0.25} cy={pr.y - r * 0.28} rx={r * 0.5} ry={r * 0.38} fill={withAlpha('#7FBF9A', 0.22)} />
					</g>
				),
			});
		}
		objs.push(...trees);
		if (world) {
			for (const [i, tw] of TOWERS.entries()) {
				const pr = projectWorld(c, [tw.x, tw.h / 2, tw.z]);
				const depth = pr ? pr.depth : toCam(c, [tw.x, 0, tw.z])[2];
				if (depth < -200) continue;
				const ps = towerPolys(c, tw, i);
				objs.push({depth, node: <g key={`w${i}`}>{ps.sort((a, b) => b.depth - a.depth).map((p, k) => <polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} />)}</g>});
			}
		}
	}
	const st = arena === undefined ? stadiumPolys(c, {cx: 0, cz: 0, interior, lights}) : {polys: [], lamps: [], cube: []};
	const stDepth = toCam(c, [0, 20, 0])[2];
	const stadiumNode = (
		<g key="stadium">
			{st.polys.map((p, k) => (
				<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
			))}
			{st.cube.map((p, k) => (
				<polygon key={`c${k}`} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} />
			))}
			{st.lamps.map((l, k) => (
				<circle key={`l${k}`} cx={l.x} cy={l.y} r={l.r} fill={withAlpha('#FFF6D8', 0.35 + 0.6 * lights * (0.85 + 0.15 * Math.sin(t / 7 + k)))} />
			))}
		</g>
	);
	objs.push({depth: stDepth, node: arena === undefined ? stadiumNode : <g key="arena">{arena}</g>});
	objs.sort((a, b) => b.depth - a.depth);
	// Stadion-Glühen
	const glowP = projectWorld(c, [0, 30, 0]);
	const glowR = glowP ? Math.min(2200, 260 * glowP.scale) : 0;
	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="ws-sky" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#0B0E2E" />
					<stop offset="0.75" stopColor="#1E2468" />
					<stop offset="1" stopColor="#3A3A86" />
				</linearGradient>
				<linearGradient id="ws-ground" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={interior ? '#141836' : '#16204A'} />
					<stop offset="1" stopColor={interior ? '#0A0C22' : '#070A1E'} />
				</linearGradient>
				<radialGradient id="ws-glow">
					<stop offset="0" stopColor={withAlpha('#FFF1C9', 0.55)} />
					<stop offset="0.45" stopColor={withAlpha('#9FB4FF', 0.18)} />
					<stop offset="1" stopColor={withAlpha('#9FB4FF', 0)} />
				</radialGradient>
				<linearGradient id="ws-haze" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#8C92E0', 0)} />
					<stop offset="0.5" stopColor={withAlpha('#8C92E0', 0.28)} />
					<stop offset="1" stopColor={withAlpha('#8C92E0', 0)} />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={width} height={Math.max(0, Math.min(height, horizon))} fill="url(#ws-sky)" />
			<rect x={0} y={Math.max(0, horizon)} width={width} height={Math.max(0, height - horizon)} fill="url(#ws-ground)" />
			{ground.map((p, k) => (
				<polygon key={`g${k}`} points={p.d} fill={p.fill} />
			))}
			{world
				? CITY_LIGHTS.map((l, i) => {
						const pr = projectWorld(c, [l.x, 4, l.z]);
						if (!pr || pr.x < -10 || pr.x > width + 10 || pr.y < -10 || pr.y > height + 10) return null;
						const r = Math.max(0.9, Math.min(5, 3 * pr.scale));
						return <circle key={`cl${i}`} cx={pr.x} cy={pr.y} r={r} fill={withAlpha(l.warm > 0.3 ? '#FFD38A' : '#BFD0FF', 0.45 + 0.4 * Math.abs(Math.sin(t / 23 + i)))} />;
					})
				: null}
			{world
				? new Array(12).fill(0).map((_, i) => {
						const z = -1080 + i * 80;
						const pr = projectWorld(c, [-60 + (z + 150) * 0.12, 6, z]);
						if (!pr) return null;
						return <circle key={`rd${i}`} cx={pr.x} cy={pr.y} r={Math.max(1, Math.min(7, 4 * pr.scale))} fill={withAlpha('#FFB25B', 0.85)} />;
					})
				: null}
			{glowP && !interior ? <ellipse cx={glowP.x} cy={glowP.y} rx={glowR} ry={glowR * 0.62} fill="url(#ws-glow)" opacity={glow} /> : null}
			{!interior ? <rect x={0} y={horizon - 70} width={width} height={140} fill="url(#ws-haze)" /> : null}
			{objs.map((o) => o.node)}
		</svg>
	);
};

/** Kamera-Transformation und Polygon-Projektion (mit Nahebenen-Schnitt) für weitere Perspektiv-Welten (ab #29, z. B. Klinikwelt). */
export {toCam as worldToCam, polyPts as worldPolygon};
