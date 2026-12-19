import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from './Waldstadion';

/**
 * Main-Altstadt-Welt – winterliches Frankfurt am Main als echte Perspektiv-Welt in SVG (ab #32, wiederverwendbar).
 * Gleiche Kamera wie `Waldstadion`/`ZeilWelt`/`DatenRaum` (`WorldCam`, `projectWorld`, `interpolateWorldCam`).
 *
 * Welt in Metern, Ursprung = Mitte des Eisernen Stegs: x nach Osten, z nach Norden, y nach oben (Kamera mit yaw −90 blickt nach Westen).
 * Lagen nach Koordinaten gerundet (stilisiert, nicht vermessen): Der Main fließt am Eisernen Steg ost-westlich und biegt westlich davon
 * nach Südwesten (Untermainbrücke, Holbeinsteg, Friedensbrücke) – die Hochhäuser stehen nördlich des Flusses im Bankenviertel/Westend,
 * der Messeturm weiter westlich, die EZB im Osten am Nordufer.
 * - Fluss mit Kaimauern, Spiegelungen (gespiegelte Silhouetten + Lichtstreifen, auf die Wasserfläche begrenzt), leichter Flussnebel.
 * - Eiserner Steg (Fachwerkbogen, zwei Pfeiler), Altstadt-Dächer mit warmen Fenstern, Römer mit drei Treppengiebeln, Kaiserdom
 *   (Turm mit Kuppelspitze), Alte Nikolaikirche, Weihnachtsmarkt am Mainkai/Römerberg (Buden, Lichterketten, beleuchteter Baum).
 * - Skyline als erkennbare, stilisierte Silhouetten (Commerzbank Tower, Maintower, Omniturm, Taunusturm, Opernturm, Trianon,
 *   Westendturm, Messeturm, EZB …) – keine Logos, keine Werbung, keine Personen, kein Wetter (kein Schnee, kein Regen).
 * Immer als „ILLUSTRATION · STILISIERT“ kennzeichnen. Beschriftungen per `mainPoint` als 2D-Ebene darüber.
 */

type V3 = [number, number, number];
type V2 = [number, number];
type Poly = {d: string; depth: number; fill: string; stroke?: string; sw?: number; dash?: string};
export type Obj = {depth: number; node: React.ReactNode};

export const MAIN_COLORS = {
	sky0: '#040716',
	sky1: '#0C1640',
	sky2: '#233A76',
	glow: '#FFB46E',
	water0: '#0A1A3E',
	water1: '#12285A',
	bank: '#0B1024',
	quay: '#3B3A52',
	street: '#141A36',
	facade: ['#3A3550', '#433B55', '#3C3A58', '#4A3F58', '#36395A'],
	roof: ['#1F1E33', '#262236', '#1C2236', '#2A2338'],
	sandstone: '#8A4A40',
	win: '#FFD9A0',
	winCool: '#CFE6FF',
	off: '#141A33',
	booth: ['#6B2C2C', '#2F4A3A', '#4A3524', '#5A2A36'],
	gold: '#FFC86A',
	tower: '#25336A',
} as const;

const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
	return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const mean = (pts: V3[]): V3 => {
	const s = pts.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]] as V3, [0, 0, 0] as V3);
	return [s[0] / pts.length, s[1] / pts.length, s[2] / pts.length];
};
/** Licht: Stadtlicht von Süden/oben (Uferfassaden hell), Himmel kühl. */
const LIGHT = norm([0.2, 0.6, -0.78]);

/* ------------------------------------------------------------------ Fluss */

/** Mittellinie des Mains (x → z), stilisiert nach Brückenlagen (Flößerbrücke, Alte Brücke, Eiserner Steg, Untermainbrücke, Holbeinsteg, Friedensbrücke). */
const RIVER: V2[] = [
	[3200, 120],
	[1500, 40],
	[920, -38],
	[470, -50],
	[0, 0],
	[-480, -330],
	[-880, -500],
	[-1330, -660],
	[-2300, -930],
	[-4200, -1350],
];
export const MAIN_HALBBREITE = 92;

/** Flussmitte (z) für ein gegebenes x. */
export const flussMitte = (x: number): number => {
	if (x >= RIVER[0][0]) return RIVER[0][1];
	for (let i = 0; i < RIVER.length - 1; i++) {
		const [ax, az] = RIVER[i];
		const [bx, bz] = RIVER[i + 1];
		if (x <= ax && x >= bx) return az + ((x - ax) / (bx - ax)) * (bz - az);
	}
	return RIVER[RIVER.length - 1][1];
};
export const nordUfer = (x: number) => flussMitte(x) + MAIN_HALBBREITE;
export const suedUfer = (x: number) => flussMitte(x) - MAIN_HALBBREITE;

/* ------------------------------------------------------------------ Körper */

type Roof = 'flat' | 'gable-x' | 'gable-z' | 'step-e' | 'pyramid' | 'antenna' | 'crown' | 'step' | 'twin';
type Solid = {id: string; foot: V2[]; h: number; color: string; roof?: Roof; rh?: number; win?: {rows: number; cols: number; lit: number; mode?: 'grid' | 'lines'}; topH?: number; floodlit?: number; roofColor?: string};

const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [
	[x0, z0],
	[x1, z0],
	[x1, z1],
	[x0, z1],
];
const ngon = (cx: number, cz: number, r: number, n: number, rot = 0): V2[] => new Array(n).fill(0).map((_, i) => [cx + r * Math.cos(rot + (i / n) * Math.PI * 2), cz + r * Math.sin(rot + (i / n) * Math.PI * 2)] as V2);
const roundTri = (cx: number, cz: number, r: number, rot: number): V2[] => {
	const out: V2[] = [];
	for (let i = 0; i < 3; i++) {
		const a = rot + (i / 3) * Math.PI * 2;
		for (const d of [-0.16, 0, 0.16]) out.push([cx + (d === 0 ? r : r * 0.86) * Math.cos(a + d), cz + (d === 0 ? r : r * 0.86) * Math.sin(a + d)]);
	}
	return out;
};

/** Hochhäuser (Lage gerundet nach Koordinaten, Höhen gerundet; stilisiert). */
export const MAIN_TOWERS: (Solid & {name?: string})[] = [
	{id: 'coba', name: 'Commerzbank Tower', foot: roundTri(-579, 140, 34, Math.PI / 2), h: 259, color: '#2B3D7C', roof: 'step', topH: 42, win: {rows: 0, cols: 3, lit: 0.55, mode: 'lines'}},
	{id: 'euro', name: 'Eurotower', foot: rect(-628, -592, 52, 86), h: 148, color: '#26346A', win: {rows: 0, cols: 4, lit: 0.5, mode: 'lines'}},
	{id: 'main', name: 'Maintower', foot: ngon(-758, 400, 23, 16, 0.2), h: 200, color: '#2A3E78', roof: 'antenna', topH: 42, win: {rows: 0, cols: 3, lit: 0.55, mode: 'lines'}},
	{id: 'japan', foot: rect(-712, -680, 262, 294), h: 115, color: '#1F2B58', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'taunus', name: 'Taunusturm', foot: rect(-726, -692, 300, 334), h: 170, color: '#22305F', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'omni', name: 'Omniturm', foot: rect(-602, -570, 452, 484), h: 190, color: '#253468', win: {rows: 0, cols: 4, lit: 0.5, mode: 'lines'}},
	{id: 'four1', foot: rect(-830, -796, 430, 464), h: 233, color: '#24346C', win: {rows: 0, cols: 4, lit: 0.5, mode: 'lines'}},
	{id: 'four2', foot: rect(-786, -756, 470, 500), h: 172, color: '#22305F', win: {rows: 0, cols: 3, lit: 0.45, mode: 'lines'}},
	{id: 'marien', foot: rect(-898, -866, 318, 350), h: 155, color: '#1F2B58', win: {rows: 0, cols: 3, lit: 0.45, mode: 'lines'}},
	{id: 'oper', name: 'Opernturm', foot: rect(-838, -794, 688, 730), h: 170, color: '#22305E', win: {rows: 0, cols: 5, lit: 0.5, mode: 'lines'}},
	{id: 'trianon', name: 'Trianon', foot: rect(-1052, -1012, 368, 408), h: 186, color: '#212E5C', roof: 'pyramid', topH: 14, win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'westend', name: 'Westendturm', foot: rect(-1402, -1360, 424, 466), h: 208, color: '#24326A', roof: 'crown', topH: 18, win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'silber', foot: rect(-1330, -1292, -178, -140), h: 166, color: '#2A3A70', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'messe', name: 'Messeturm', foot: rect(-2160, -2118, 356, 398), h: 222, color: '#2A2F66', roof: 'pyramid', topH: 36, win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}},
	{id: 'g1', foot: rect(-1180, -1150, 150, 180), h: 120, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}},
	{id: 'g2', foot: rect(-960, -930, 520, 550), h: 135, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}},
	{id: 'g3', foot: rect(-520, -490, 300, 330), h: 96, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}},
	{id: 'ezb', name: 'EZB', foot: rect(1420, 1470, 120, 150), h: 185, color: '#2B3A72', roof: 'twin', win: {rows: 0, cols: 5, lit: 0.45, mode: 'lines'}},
];

/** Altstadt: Häuserzeilen hinter dem Mainkai, Römer, Dom, Nikolaikirche (stilisiert). */
const ALTSTADT: Solid[] = (() => {
	const out: Solid[] = [];
	// Uferzeile am Mainkai (Fassaden zum Fluss)
	for (let x = -360; x < 420; ) {
		const w = 12 + Math.round(random(`ak-w${x}`) * 9);
		const z0 = nordUfer(x + w / 2) + 26;
		if (!(x > -20 && x < 8)) {
			const h = 13 + Math.round(random(`ak-h${x}`) * 9);
			out.push({id: `ak${x}`, foot: rect(x, x + w - 0.8, z0, z0 + 14), h, color: MAIN_COLORS.facade[Math.floor(random(`ak-c${x}`) * 5)], roof: random(`ak-r${x}`) < 0.75 ? 'gable-x' : 'flat', rh: 5.5, win: {rows: Math.max(3, Math.floor(h / 3.4)), cols: Math.max(3, Math.round(w / 3.2)), lit: 0.55}, roofColor: MAIN_COLORS.roof[Math.floor(random(`ak-rc${x}`) * 4)]});
		}
		x += w;
	}
	// zweite/dritte Reihe (Dachlandschaft)
	for (let row = 0; row < 4; row++) {
		for (let x = -380; x < 430; ) {
			const w = 14 + Math.round(random(`ar${row}-w${x}`) * 14);
			const z0 = nordUfer(x + w / 2) + 52 + row * 34 + Math.round(random(`ar${row}-z${x}`) * 6);
			const inPlaza = x + w > -120 && x < -18 && z0 > 150 && z0 < 250;
			const inDom = x + w > 120 && x < 250 && z0 > 160 && z0 < 250;
			if (!inPlaza && !inDom) {
				const h = 12 + Math.round(random(`ar${row}-h${x}`) * 12);
				out.push({id: `ar${row}-${x}`, foot: rect(x, x + w - 1, z0, z0 + 24), h, color: MAIN_COLORS.facade[Math.floor(random(`ar${row}-c${x}`) * 5)], roof: random(`ar${row}-r${x}`) < 0.6 ? 'gable-x' : random(`ar${row}-r2${x}`) < 0.5 ? 'gable-z' : 'flat', rh: 7, win: {rows: Math.max(3, Math.floor(h / 3.4)), cols: Math.max(3, Math.round(w / 3.4)), lit: 0.45}, roofColor: MAIN_COLORS.roof[Math.floor(random(`ar${row}-rc${x}`) * 4)]});
			}
			x += w;
		}
	}
	// Sachsenhausen: Uferzeile am Schaumainkai/Sachsenhäuser Ufer (niedriger, mit Lücken für Museumsgärten)
	for (let x = -520; x < 640; ) {
		const w = 16 + Math.round(random(`sh-w${x}`) * 16);
		const gap = random(`sh-g${x}`) < 0.22;
		if (!gap) {
			const z1 = suedUfer(x + w / 2) - 30;
			const h = 11 + Math.round(random(`sh-h${x}`) * 10);
			out.push({id: `sh${x}`, foot: rect(x, x + w - 1.5, z1 - 16, z1), h, color: MAIN_COLORS.facade[Math.floor(random(`sh-c${x}`) * 5)], roof: random(`sh-r${x}`) < 0.6 ? 'gable-x' : 'flat', rh: 6, win: {rows: Math.max(3, Math.floor(h / 3.4)), cols: Math.max(3, Math.round(w / 3.4)), lit: 0.42}, roofColor: MAIN_COLORS.roof[Math.floor(random(`sh-rc${x}`) * 4)]});
		}
		x += w + (gap ? 22 : 0);
	}
	// Römer: drei Häuser mit Treppengiebeln zum Römerberg (Osten)
	[
		[166, 180],
		[181, 195],
		[196, 210],
	].forEach(([z0, z1], i) => out.push({id: `roemer${i}`, foot: rect(-112, -84, z0, z1), h: 15, color: '#B79A86', roof: 'step-e', rh: 12, win: {rows: 3, cols: 4, lit: 0.85}, floodlit: 1, roofColor: '#3A2E3A'}));
	// Ostzeile (Fachwerkhäuser gegenüber dem Römer)
	for (let k = 0; k < 6; k++) out.push({id: `ostz${k}`, foot: rect(-22, -8, 160 + k * 11, 170 + k * 11), h: 13, color: k % 2 ? '#7A5A50' : '#8E6A58', roof: 'gable-z', rh: 9, win: {rows: 3, cols: 3, lit: 0.8}, floodlit: 0.8, roofColor: '#2C2433'});
	// Alte Nikolaikirche (Langhaus)
	out.push({id: 'nikolai', foot: rect(-60, -28, 228, 242), h: 13, color: '#7E4A44', roof: 'gable-x', rh: 8, floodlit: 0.7, roofColor: '#2B2C40'});
	// Dom: Langhaus + Querhaus
	out.push({id: 'dom-nave', foot: rect(122, 176, 196, 216), h: 24, color: MAIN_COLORS.sandstone, roof: 'gable-x', rh: 11, floodlit: 1, roofColor: '#3A3046'});
	out.push({id: 'dom-trans', foot: rect(140, 162, 182, 232), h: 24, color: MAIN_COLORS.sandstone, roof: 'gable-z', rh: 11, floodlit: 1, roofColor: '#3A3046'});
	return out;
})();

/** Dom-Turm (gestaffelt, Achteck, Kuppelspitze) – Lage gerundet. */
const DOM = {x: 192, z: 206} as const;

export const MAIN_POINTS = {
	steg: [0, 14, 0] as V3,
	mainkai: [40, 6, nordUfer(40) + 10] as V3,
	roemerberg: [-55, 8, 195] as V3,
	baum: [-55, 30, 200] as V3,
	dom: [DOM.x, 98, DOM.z] as V3,
	skyline: [-700, 260, 300] as V3,
	commerzbank: [-579, 300, 140] as V3,
	messeturm: [-2139, 262, 377] as V3,
	ezb: [1445, 190, 135] as V3,
	sachsenhausen: [80, 8, suedUfer(80) - 60] as V3,
};
export const mainPoint = (c: WorldCam, key: keyof typeof MAIN_POINTS) => projectWorld(c, MAIN_POINTS[key]);

/**
 * Kameras (Meter/Grad). Lange Brennweiten (f) verdichten die Skyline wie ein Teleobjektiv – so wirken die Hochhäuser hinter der Altstadt
 * auch im Hochformat groß. `ost`: Blick vom Wasser östlich des Stegs nach Westen (Titelbild), `flug`: tief über dem Wasser,
 * `hoch`: über der Altstadt (Übergang in den Daten-Raum), `markt`: Mainkai mit Weihnachtsmarkt, `weit`: Totale für Abschluss/Outro.
 */
export const MAIN_CAMS = {
	ost: {x: 760, y: 34, z: -62, pitch: 1.5, yaw: -82, f: 2050, cy: 1120} as WorldCam,
	flug: {x: 420, y: 20, z: -42, pitch: 0.5, yaw: -80, f: 1700, cy: 1180} as WorldCam,
	anflug: {x: 160, y: 70, z: -70, pitch: 7, yaw: -58, f: 1250, cy: 1060} as WorldCam,
	hoch: {x: 40, y: 230, z: -300, pitch: 27, yaw: -12, f: 1150, cy: 980} as WorldCam,
	markt: {x: 70, y: 14, z: 38, pitch: 2, yaw: -64, f: 1000, cy: 1140} as WorldCam,
	marktNah: {x: 40, y: 10, z: 66, pitch: 2, yaw: -74, f: 900, cy: 1140} as WorldCam,
	weit: {x: 1000, y: 70, z: -36, pitch: 2.5, yaw: -84, f: 2000, cy: 1080} as WorldCam,
};

/* ------------------------------------------------------------------ Polygone */

const faceInfo = (c: WorldCam, f: V3[], center: V3) => {
	let n = norm(cross(sub(f[1], f[0]), sub(f[f.length - 1], f[0])));
	const fc = mean(f);
	if (dot(n, sub(fc, center)) < 0) n = [-n[0], -n[1], -n[2]];
	const vis = dot(n, sub([c.x, c.y, c.z], fc)) > 0;
	return {vis, k: 0.5 + 0.5 * Math.max(0, dot(n, LIGHT)), n};
};

const windows = (c: WorldCam, f: V3[], w: NonNullable<Solid['win']>, id: string, lights: number, t: number, out: Poly[], ym: number) => {
	const P = (u: number, v: number): V3 => [f[0][0] + (f[1][0] - f[0][0]) * u + (f[3][0] - f[0][0]) * v, (f[0][1] + (f[1][1] - f[0][1]) * u + (f[3][1] - f[0][1]) * v) * ym, f[0][2] + (f[1][2] - f[0][2]) * u + (f[3][2] - f[0][2]) * v];
	for (let r = 0; r < w.rows; r++) {
		for (let k = 0; k < w.cols; k++) {
			const seed = `${id}-${r}-${k}`;
			const on = random(seed) < w.lit;
			const v0 = (r + 0.3) / (w.rows + 0.2);
			const v1 = (r + 0.78) / (w.rows + 0.2);
			const u0 = (k + 0.24) / w.cols;
			const u1 = (k + 0.76) / w.cols;
			const p = worldPolygon(c, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
			if (p) out.push({...p, fill: on ? withAlpha(random(`${seed}-c`) < 0.82 ? MAIN_COLORS.win : MAIN_COLORS.winCool, (0.5 + 0.42 * lights) * (0.88 + 0.12 * Math.sin(t / 47 + random(`${seed}-p`) * 6))) : MAIN_COLORS.off});
		}
	}
};

const towerLines = (c: WorldCam, f: V3[], w: NonNullable<Solid['win']>, id: string, lights: number, t: number, nodes: React.ReactNode[], ym: number) => {
	for (let k = 0; k < w.cols; k++) {
		const u = (k + 0.5) / w.cols;
		const a: V3 = [f[0][0] + (f[1][0] - f[0][0]) * u, (f[0][1] + 6) * ym, f[0][2] + (f[1][2] - f[0][2]) * u];
		const b: V3 = [a[0], (f[3][1] - 6) * ym, a[2]];
		const p0 = projectWorld(c, a);
		const p1 = projectWorld(c, b);
		if (!p0 || !p1) continue;
		const s = p0.scale;
		const dash = Math.max(1.2, 3.2 * s);
		nodes.push(<line key={`${id}-l${k}`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={random(`${id}-c${k}`) < 0.35 ? MAIN_COLORS.win : MAIN_COLORS.winCool} strokeOpacity={(0.3 + 0.34 * lights) * (0.85 + 0.15 * Math.sin(t / 30 + k))} strokeWidth={Math.max(1, 3.8 * s)} strokeDasharray={`${dash} ${dash * 1.3}`} />);
	}
};

/** Zeichnet einen Körper (optional gespiegelt an der Wasserfläche: ym = −1). */
const solidNode = (c: WorldCam, s: Solid, lights: number, t: number, ym = 1): Obj | null => {
	const y1 = s.h;
	const cx = s.foot.reduce((a, p) => a + p[0], 0) / s.foot.length;
	const cz = s.foot.reduce((a, p) => a + p[1], 0) / s.foot.length;
	const center: V3 = [cx, (y1 / 2) * ym, cz];
	const depth = worldToCam(c, center)[2];
	if (depth < -40) return null;
	const polys: Poly[] = [];
	const extra: React.ReactNode[] = [];
	const add = (pts: V3[], fill: string, stroke?: string, sw?: number) => {
		const p = worldPolygon(c, pts.map((q) => [q[0], q[1] * ym, q[2]] as V3));
		if (p) polys.push({...p, fill, stroke, sw});
	};
	const vis = (pts: V3[], ctr: V3) => faceInfo(c, pts.map((q) => [q[0], q[1] * ym, q[2]] as V3), [ctr[0], ctr[1] * ym, ctr[2]]);
	const far = depth > 900;
	const flood = s.floodlit ?? 0;
	for (let i = 0; i < s.foot.length; i++) {
		const a = s.foot[i];
		const b = s.foot[(i + 1) % s.foot.length];
		const f: V3[] = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]];
		const info = vis(f, [cx, y1 / 2, cz]);
		if (!info.vis) continue;
		const base = flood > 0 ? shade(s.color, (0.62 + 0.38 * info.k) * (0.85 + 0.25 * flood * lights)) : shade(s.color, info.k * 1.12);
		add(f, base, withAlpha('#9CC8FF', far ? 0.1 : 0.2), 1);
		if (s.win) {
			if (s.win.mode === 'lines') towerLines(c, f, s.win, `${s.id}-${i}-${ym}`, lights, t, extra, ym);
			else if (depth < 1500) windows(c, f, s.win, `${s.id}-${i}`, lights, t, polys, ym);
		}
	}
	const roofC = s.roofColor ?? shade(s.color, 0.6);
	const [x0, x1] = [Math.min(...s.foot.map((p) => p[0])), Math.max(...s.foot.map((p) => p[0]))];
	const [z0, z1] = [Math.min(...s.foot.map((p) => p[1])), Math.max(...s.foot.map((p) => p[1]))];
	const rh = s.rh ?? 6;
	const roofFace = (pts: V3[]) => {
		const info = vis(pts, [cx, y1, cz]);
		if (info.vis || ym < 0) add(pts, shade(roofC, 0.7 + 0.5 * info.k), withAlpha('#B8C8FF', 0.16), 0.8);
	};
	if (s.roof === 'gable-x' || s.roof === 'step-e') {
		const zm = (z0 + z1) / 2;
		roofFace([[x0, y1, z0], [x1, y1, z0], [x1, y1 + rh, zm], [x0, y1 + rh, zm]]);
		roofFace([[x0, y1, z1], [x1, y1, z1], [x1, y1 + rh, zm], [x0, y1 + rh, zm]]);
		for (const gx of [x0, x1]) {
			const tri: V3[] = [[gx, y1, z0], [gx, y1, z1], [gx, y1 + rh, zm]];
			const info = vis(tri, [cx, y1, cz]);
			if (!info.vis) continue;
			if (s.roof === 'step-e' && gx === x1) {
				// Treppengiebel: fünf Stufen je Seite über die Traufe hinaus
				const steps = 5;
				const pts: V3[] = [[gx, y1, z0]];
				for (let k = 0; k < steps; k++) {
					const zz = z0 + ((zm - z0) * k) / steps;
					const yy = y1 + ((rh * 1.15) * (k + 1)) / steps;
					pts.push([gx, yy, zz], [gx, yy, z0 + ((zm - z0) * (k + 1)) / steps]);
				}
				for (let k = steps - 1; k >= 0; k--) {
					const zz = z1 - ((z1 - zm) * k) / steps;
					const yy = y1 + ((rh * 1.15) * (k + 1)) / steps;
					pts.push([gx, yy, z1 - ((z1 - zm) * (k + 1)) / steps], [gx, yy, zz]);
				}
				pts.push([gx, y1, z1]);
				add(pts, shade(s.color, (0.62 + 0.38 * info.k) * (0.85 + 0.25 * flood * lights)), withAlpha('#FFE8CC', 0.5), 1.2);
				// Giebelfenster
				for (let k = 0; k < 2; k++) {
					const wz0 = zm - 2.2 + k * 2.6 - 1.2;
					add([[gx + 0.05, y1 + 2, wz0], [gx + 0.05, y1 + 2, wz0 + 1.4], [gx + 0.05, y1 + 4.4, wz0 + 1.4], [gx + 0.05, y1 + 4.4, wz0]], withAlpha(MAIN_COLORS.win, 0.75 * lights));
				}
			} else add(tri, shade(s.color, info.k * (flood ? 1.05 : 0.95)));
		}
	} else if (s.roof === 'gable-z') {
		const xm = (x0 + x1) / 2;
		roofFace([[x0, y1, z0], [x0, y1, z1], [xm, y1 + rh, z1], [xm, y1 + rh, z0]]);
		roofFace([[x1, y1, z0], [x1, y1, z1], [xm, y1 + rh, z1], [xm, y1 + rh, z0]]);
		for (const gz of [z0, z1]) {
			const tri: V3[] = [[x0, y1, gz], [x1, y1, gz], [xm, y1 + rh, gz]];
			const info = vis(tri, [cx, y1, cz]);
			if (info.vis) add(tri, shade(s.color, info.k * (flood ? 1.05 : 0.95)));
		}
	} else if (c.y * ym > y1 || ym < 0) {
		add(s.foot.map((p) => [p[0], y1, p[1]] as V3), shade(roofC, 1.1), withAlpha('#B8D4FF', 0.2), 1);
	}
	if (s.roof === 'pyramid') {
		const apex: V3 = [cx, y1 + (s.topH ?? 30), cz];
		for (let i = 0; i < s.foot.length; i++) {
			const a = s.foot[i];
			const b = s.foot[(i + 1) % s.foot.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], apex];
			const info = vis(f, [cx, y1, cz]);
			if (info.vis || c.y < y1) add(f, shade('#4A5A9A', info.k));
		}
	}
	if (s.roof === 'crown') {
		const ring = ngon(cx, cz, 16, 14);
		const hh = s.topH ?? 16;
		for (let i = 0; i < ring.length; i++) {
			const a = ring[i];
			const b = ring[(i + 1) % ring.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + hh, b[1]], [a[0], y1 + hh, a[1]]];
			const info = vis(f, [cx, y1 + hh / 2, cz]);
			if (info.vis) add(f, withAlpha('#BFD9FF', 0.18 + 0.3 * info.k), withAlpha('#DDEBFF', 0.5), 1);
		}
	}
	if (s.roof === 'step') {
		const inner = s.foot.map((p) => [cx + (p[0] - cx) * 0.62, cz + (p[1] - cz) * 0.62] as V2);
		for (let i = 0; i < inner.length; i++) {
			const a = inner[i];
			const b = inner[(i + 1) % inner.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + 16, b[1]], [a[0], y1 + 16, a[1]]];
			const info = vis(f, [cx, y1 + 8, cz]);
			if (info.vis) add(f, shade('#3A4E92', info.k));
		}
	}
	if (s.roof === 'twin') {
		// EZB: zweiter, versetzter Turmkörper (Doppelturm, stilisiert)
		const f2: V2[] = rect(x0 + 12, x1 + 12, z1 + 4, z1 + 30);
		for (let i = 0; i < 4; i++) {
			const a = f2[i];
			const b = f2[(i + 1) % 4];
			const f: V3[] = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y1 - 20, b[1]], [a[0], y1 - 20, a[1]]];
			const info = vis(f, [x0 + 37, (y1 - 20) / 2, z1 + 17]);
			if (info.vis) add(f, shade(s.color, info.k * 1.1), withAlpha('#9CC8FF', 0.2), 1);
		}
	}
	if (s.roof === 'antenna' || s.roof === 'step') {
		const base = s.roof === 'step' ? y1 + 16 : y1;
		const p0 = projectWorld(c, [cx, base * ym, cz]);
		const p1 = projectWorld(c, [cx, (base + (s.topH ?? 40)) * ym, cz]);
		if (p0 && p1) {
			extra.push(<line key={`${s.id}-ant`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#AFC2EE" strokeWidth={Math.max(1, 1.6 * p0.scale)} />);
			if (ym > 0) extra.push(<circle key={`${s.id}-ant-l`} cx={p1.x} cy={p1.y} r={Math.max(1.6, 2.6 * p1.scale)} fill="#FF6B6B" opacity={0.45 + 0.4 * (Math.sin(t / 12 + cx) > 0 ? 1 : 0.3)} />);
		}
	}
	return {
		depth,
		node: (
			<g key={`${s.id}-${ym}`}>
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
				))}
				{extra}
			</g>
		),
	};
};

/** Kaiserdom-Turm: Sockel, zweites Geschoss, Achteck, Kuppelspitze mit Laterne (stilisiert, angestrahlt). */
const domTurm = (c: WorldCam, lights: number, ym = 1): Obj | null => {
	const {x, z} = DOM;
	const depth = worldToCam(c, [x, 45 * ym, z])[2];
	if (depth < -40) return null;
	const polys: Poly[] = [];
	const add = (pts: V3[], fill: string, stroke?: string) => {
		const p = worldPolygon(c, pts.map((q) => [q[0], q[1] * ym, q[2]] as V3));
		if (p) polys.push({...p, fill, stroke, sw: 1});
	};
	const prismFaces = (foot: V2[], ya: number, yb: number, col: string, inset = 1) => {
		const ctr: V3 = [x, (ya + yb) / 2, z];
		for (let i = 0; i < foot.length; i++) {
			const a = foot[i];
			const b = foot[(i + 1) % foot.length];
			const f: V3[] = [[a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]]];
			const info = faceInfo(c, f.map((q) => [q[0], q[1] * ym, q[2]] as V3), [ctr[0], ctr[1] * ym, ctr[2]]);
			if (!info.vis) continue;
			add(f, shade(col, (0.6 + 0.4 * info.k) * (0.9 + 0.25 * lights)), withAlpha('#FFE0C8', 0.25));
			// hohe Maßwerkfenster
			const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
			const dx = (b[0] - a[0]) * 0.12 * inset;
			const dz = (b[1] - a[1]) * 0.12 * inset;
			const wy0 = ya + (yb - ya) * 0.25;
			const wy1 = ya + (yb - ya) * 0.82;
			add([[mid[0] - dx, wy0, mid[1] - dz], [mid[0] + dx, wy0, mid[1] + dz], [mid[0] + dx, wy1, mid[1] + dz], [mid[0] - dx, wy1, mid[1] - dz]], withAlpha('#2A1A20', 0.85));
		}
	};
	prismFaces(rect(x - 9, x + 9, z - 9, z + 9), 0, 42, MAIN_COLORS.sandstone);
	prismFaces(rect(x - 7.5, x + 7.5, z - 7.5, z + 7.5), 42, 60, '#93524A');
	prismFaces(ngon(x, z, 8.2, 8, Math.PI / 8), 60, 78, '#9A5A50', 1.4);
	// Kuppelspitze: gewölbte Achteckhaube aus zwei Ringen + Spitze
	const r0 = ngon(x, z, 8.2, 8, Math.PI / 8);
	const r1 = ngon(x, z, 6.4, 8, Math.PI / 8);
	const apex: V3 = [x, 92, z];
	for (let i = 0; i < 8; i++) {
		const a0 = r0[i];
		const b0 = r0[(i + 1) % 8];
		const a1 = r1[i];
		const b1 = r1[(i + 1) % 8];
		const f1: V3[] = [[a0[0], 78, a0[1]], [b0[0], 78, b0[1]], [b1[0], 85, b1[1]], [a1[0], 85, a1[1]]];
		const i1 = faceInfo(c, f1.map((q) => [q[0], q[1] * ym, q[2]] as V3), [x, 84 * ym, z]);
		if (i1.vis) add(f1, shade('#6E4A52', 0.7 + 0.4 * i1.k), withAlpha('#FFD9B8', 0.3));
		const f2: V3[] = [[a1[0], 85, a1[1]], [b1[0], 85, b1[1]], apex];
		const i2 = faceInfo(c, f2.map((q) => [q[0], q[1] * ym, q[2]] as V3), [x, 86 * ym, z]);
		if (i2.vis) add(f2, shade('#7A525A', 0.7 + 0.4 * i2.k), withAlpha('#FFD9B8', 0.3));
	}
	const pTop = projectWorld(c, [x, 92 * ym, z]);
	const pTip = projectWorld(c, [x, 97 * ym, z]);
	return {
		depth,
		node: (
			<g key={`dom-${ym}`}>
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
				))}
				{pTop && pTip ? <line x1={pTop.x} y1={pTop.y} x2={pTip.x} y2={pTip.y} stroke="#E8C9A8" strokeWidth={Math.max(1, 0.5 * pTop.scale)} /> : null}
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Weihnachtsmarkt */

type Booth = {x: number; z: number; w: number; d: number; roof: string; seed: string; face: 'S' | 'E' | 'N' | 'W'};
const BOOTHS: Booth[] = (() => {
	const out: Booth[] = [];
	// Mainkai: Budenreihe am Ufer zwischen Saalhof und Eisernem Steg
	for (let x = -78; x < 118; x += 6.6) {
		if (x > -6 && x < 6) continue; // Zugang zum Steg
		out.push({x, z: nordUfer(x) + 13, w: 5, d: 3.4, roof: MAIN_COLORS.booth[Math.floor(random(`bk${x}`) * 4)], seed: `bk${x}`, face: 'S'});
	}
	// Römerberg: Buden im Rund um den Baum
	for (let k = 0; k < 14; k++) {
		const a = (k / 14) * Math.PI * 2;
		out.push({x: -55 + Math.cos(a) * 24, z: 198 + Math.sin(a) * 22, w: 4.6, d: 3.2, roof: MAIN_COLORS.booth[k % 4], seed: `br${k}`, face: Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'W' : 'E') : Math.sin(a) > 0 ? 'S' : 'N'});
	}
	// Fahrtor (Verbindung Steg → Römerberg)
	for (let k = 0; k < 7; k++) out.push({x: -6 + (k % 2) * 12, z: nordUfer(0) + 34 + Math.floor(k / 2) * 9, w: 4.4, d: 3.2, roof: MAIN_COLORS.booth[(k + 1) % 4], seed: `bf${k}`, face: k % 2 ? 'W' : 'E'});
	return out;
})();

const boothNode = (c: WorldCam, b: Booth, markt: number, t: number): Obj | null => {
	const depth = worldToCam(c, [b.x, 2, b.z])[2];
	if (depth < 2 || depth > 2600) return null;
	const pr = projectWorld(c, [b.x, 2, b.z]);
	if (!pr) return null;
	const glowK = (0.55 + 0.45 * markt) * (0.9 + 0.1 * Math.sin(t / 13 + b.x));
	if (depth > 700) {
		// ferne Buden: nur warmes Licht
		return {depth, node: <circle key={b.seed} cx={pr.x} cy={pr.y} r={Math.max(1.2, 2.6 * pr.scale)} fill={withAlpha(MAIN_COLORS.gold, 0.75 * glowK)} />};
	}
	const polys: Poly[] = [];
	const add = (pts: V3[], fill: string, stroke?: string) => {
		const p = worldPolygon(c, pts);
		if (p) polys.push({...p, fill, stroke, sw: 0.8});
	};
	const hw = b.w / 2;
	const hd = b.d / 2;
	const H = 2.5;
	const R = 1.3;
	const foot: V2[] = rect(b.x - hw, b.x + hw, b.z - hd, b.z + hd);
	const front = b.face;
	for (let i = 0; i < 4; i++) {
		const a = foot[i];
		const bb = foot[(i + 1) % 4];
		const f: V3[] = [[a[0], 0, a[1]], [bb[0], 0, bb[1]], [bb[0], H, bb[1]], [a[0], H, a[1]]];
		const info = faceInfo(c, f, [b.x, H / 2, b.z]);
		if (!info.vis) continue;
		const dir = Math.abs(info.n[2]) > 0.7 ? (info.n[2] < 0 ? 'S' : 'N') : info.n[0] > 0 ? 'E' : 'W';
		add(f, shade('#4A3A30', 0.6 + 0.4 * info.k), withAlpha('#000000', 0.3));
		if (dir === front) {
			// beleuchtete Verkaufsöffnung + Tresen
			const P = (u: number, v: number): V3 => [a[0] + (bb[0] - a[0]) * u, v, a[1] + (bb[1] - a[1]) * u];
			add([P(0.08, 0.9), P(0.92, 0.9), P(0.92, 2.15), P(0.08, 2.15)], withAlpha('#FFD39A', 0.92 * glowK));
			add([P(0.06, 0.75), P(0.94, 0.75), P(0.94, 0.98), P(0.06, 0.98)], '#6A4A34');
		}
	}
	// Satteldach (First parallel zur Front)
	const alongX = front === 'S' || front === 'N';
	if (alongX) {
		add([[b.x - hw - 0.3, H, b.z - hd - 0.4], [b.x + hw + 0.3, H, b.z - hd - 0.4], [b.x + hw + 0.3, H + R, b.z], [b.x - hw - 0.3, H + R, b.z]], shade(b.roof, 1));
		add([[b.x - hw - 0.3, H, b.z + hd + 0.4], [b.x + hw + 0.3, H, b.z + hd + 0.4], [b.x + hw + 0.3, H + R, b.z], [b.x - hw - 0.3, H + R, b.z]], shade(b.roof, 0.75));
	} else {
		add([[b.x - hw - 0.4, H, b.z - hd - 0.3], [b.x - hw - 0.4, H, b.z + hd + 0.3], [b.x, H + R, b.z + hd + 0.3], [b.x, H + R, b.z - hd - 0.3]], shade(b.roof, 0.9));
		add([[b.x + hw + 0.4, H, b.z - hd - 0.3], [b.x + hw + 0.4, H, b.z + hd + 0.3], [b.x, H + R, b.z + hd + 0.3], [b.x, H + R, b.z - hd - 0.3]], shade(b.roof, 0.8));
	}
	// Lichterkette an der Traufe
	const bulbs: React.ReactNode[] = [];
	const n = 9;
	for (let k = 0; k <= n; k++) {
		const u = k / n;
		const pt: V3 = alongX ? [b.x - hw - 0.3 + (b.w + 0.6) * u, H - 0.05, front === 'S' ? b.z - hd - 0.4 : b.z + hd + 0.4] : [front === 'W' ? b.x - hw - 0.4 : b.x + hw + 0.4, H - 0.05, b.z - hd - 0.3 + (b.d + 0.6) * u];
		const p = projectWorld(c, pt);
		if (!p) continue;
		bulbs.push(<circle key={k} cx={p.x} cy={p.y} r={Math.max(0.9, 0.11 * p.scale)} fill={withAlpha('#FFF1C9', (0.6 + 0.4 * Math.abs(Math.sin(t / 9 + k + b.x))) * markt)} />);
	}
	return {
		depth,
		node: (
			<g key={b.seed}>
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
				))}
				{bulbs}
			</g>
		),
	};
};

/** Beleuchteter Weihnachtsbaum auf dem Römerberg (Kegel aus Ebenen + Lichter + Stern). */
const baumNode = (c: WorldCam, markt: number, t: number, ym = 1): Obj | null => {
	const base = projectWorld(c, [-55, 0, 200]);
	const top = projectWorld(c, [-55, 27 * ym, 200]);
	if (!base || !top) return null;
	const s = base.scale;
	const h = base.y - top.y;
	const w = 6 * s;
	const layers = 6;
	const tris: React.ReactNode[] = [];
	for (let k = 0; k < layers; k++) {
		const y0 = base.y - (h * k) / layers - h * 0.05;
		const y1 = base.y - (h * (k + 1.6)) / layers;
		const ww = w * (1 - k / (layers + 1.2)) * 1.1;
		tris.push(<polygon key={k} points={`${base.x - ww},${y0} ${base.x + ww},${y0} ${base.x},${y1}`} fill={k % 2 ? '#1F4A3A' : '#24553F'} />);
	}
	const lightsN: React.ReactNode[] = [];
	for (let k = 0; k < 46; k++) {
		const v = random(`bm-v${k}`);
		const yy = base.y - h * (0.08 + 0.86 * v);
		const ww = w * (1 - v) * 1.0 * (random(`bm-u${k}`) * 2 - 1);
		lightsN.push(<circle key={k} cx={base.x + ww} cy={yy} r={Math.max(0.8, 0.22 * s)} fill={withAlpha(k % 5 === 0 ? '#FFFFFF' : '#FFD47A', (0.55 + 0.45 * Math.abs(Math.sin(t / 7 + k))) * markt)} />);
	}
	return {
		depth: base.depth,
		node: (
			<g key={`baum-${ym}`} opacity={ym > 0 ? 1 : 0.6}>
				<ellipse cx={base.x} cy={top.y + h * 0.5} rx={w * 2.2} ry={h * 0.7} fill={withAlpha(MAIN_COLORS.gold, 0.08 * markt)} />
				{tris}
				{lightsN}
				{ym > 0 ? <circle cx={top.x} cy={top.y} r={Math.max(1.5, 0.7 * s)} fill="#FFF3C4" /> : null}
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Eiserner Steg */

const stegNode = (c: WorldCam, lights: number, t: number): Obj | null => {
	const zS = suedUfer(0) - 4;
	const zN = nordUfer(0) + 4;
	const depth = worldToCam(c, [0, 8, 0])[2];
	if (depth < -50) return null;
	const deckY = 7;
	const W = 3.2;
	const polys: Poly[] = [];
	const add = (pts: V3[], fill: string, stroke?: string, sw?: number) => {
		const p = worldPolygon(c, pts);
		if (p) polys.push({...p, fill, stroke, sw});
	};
	// Pfeiler im Fluss
	for (const zp of [-32, 32]) {
		const foot = rect(-W - 1.6, W + 1.6, zp - 4, zp + 4);
		for (let i = 0; i < 4; i++) {
			const a = foot[i];
			const b = foot[(i + 1) % 4];
			const f: V3[] = [[a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], deckY, b[1]], [a[0], deckY, a[1]]];
			const info = faceInfo(c, f, [0, deckY / 2, zp]);
			if (info.vis) add(f, shade('#6A5B5A', 0.6 + 0.4 * info.k));
		}
	}
	// Brückendeck
	add([[-W, deckY, zS], [W, deckY, zS], [W, deckY, zN], [-W, deckY, zN]], '#3A3550');
	for (const sx of [-W, W]) add([[sx, deckY - 1.2, zS], [sx, deckY, zS], [sx, deckY, zN], [sx, deckY - 1.2, zN]], '#2C2944');
	// Fachwerkträger: Obergurt als flacher Bogen über den Mittelfeld + Diagonalen
	const lines: React.ReactNode[] = [];
	const chord = (z: number) => {
		const span = z < -32 ? (z - zS) / (-32 - zS) : z > 32 ? (zN - z) / (zN - 32) : 1;
		const mid = Math.abs(z) <= 32 ? 1 - (z / 32) ** 2 : 0;
		return deckY + 2.4 + 4.6 * mid + 1.4 * Math.max(0, Math.min(1, span));
	};
	for (const sx of [-W, W]) {
		let prev: {x: number; y: number} | null = null;
		const N = 34;
		for (let k = 0; k <= N; k++) {
			const z = zS + ((zN - zS) * k) / N;
			const pTop = projectWorld(c, [sx, chord(z), z]);
			const pBot = projectWorld(c, [sx, deckY, z]);
			if (pTop && prev) lines.push(<line key={`ch${sx}-${k}`} x1={prev.x} y1={prev.y} x2={pTop.x} y2={pTop.y} stroke="#8B8FB8" strokeWidth={Math.max(1, 0.35 * pTop.scale)} />);
			if (pTop && pBot && k % 2 === 0) lines.push(<line key={`v${sx}-${k}`} x1={pTop.x} y1={pTop.y} x2={pBot.x} y2={pBot.y} stroke="#6E7299" strokeWidth={Math.max(0.8, 0.18 * pTop.scale)} />);
			if (k > 0 && k % 2 === 1) {
				const zp = zS + ((zN - zS) * (k - 1)) / N;
				const a = projectWorld(c, [sx, deckY, zp]);
				const b = projectWorld(c, [sx, chord(z + (zN - zS) / N), z + (zN - zS) / N]);
				if (a && b) lines.push(<line key={`d${sx}-${k}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#5E628A" strokeWidth={Math.max(0.7, 0.14 * a.scale)} />);
			}
			prev = pTop;
		}
	}
	// Laternen am Steg
	for (let k = 0; k < 7; k++) {
		const z = zS + 12 + k * ((zN - zS - 24) / 6);
		const p = projectWorld(c, [W, deckY + 3.2, z]);
		if (p) lines.push(<circle key={`sl${k}`} cx={p.x} cy={p.y} r={Math.max(1.2, 0.35 * p.scale)} fill={withAlpha('#FFE7B8', 0.6 + 0.3 * lights * (0.9 + 0.1 * Math.sin(t / 11 + k)))} />);
	}
	return {
		depth,
		node: (
			<g key="steg">
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} />
				))}
				{lines}
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Komponente */

export type MainWeltProps = {
	camera: WorldCam;
	t?: number;
	/** 0–1 Fenster- und Laternenlicht. */
	lights?: number;
	/** 0–1 Weihnachtsmarkt (Buden, Lichterketten, Baum). */
	markt?: number;
	/** 0–1 Spiegelungen auf dem Wasser. */
	reflexe?: number;
	/** 0–1 Flussnebel. */
	nebel?: number;
	/** 0–1 Deckkraft der Skyline. */
	skyline?: number;
	width?: number;
	height?: number;
	/** Ab #35 (optional, Standard: nichts ausgeblendet): Hochhäuser aus MAIN_TOWERS ausblenden, z. B. ['ezb'], wenn ein Detailmodell eingesetzt wird. */
	ausblenden?: readonly string[];
	/** Ab #35 (optional): zusätzliche tiefensortierte Modelle in denselben Weltkoordinaten (z. B. `ezbModell`); ym = −1 liefert die Spiegelung. */
	zusatz?: (camera: WorldCam, ym: 1 | -1) => Obj[];
};

/** Stadtteppich: ferne Lichter der übrigen Stadt (Wohnviertel nördlich der Altstadt, Sachsenhausen, Ostend) – nur Lichtpunkte, stilisiert. */
const CARPET: {p: V3; warm: boolean; size: number; seed: string}[] = (() => {
	const out: {p: V3; warm: boolean; size: number; seed: string}[] = [];
	for (let gx = -3400; gx <= 3000; gx += 46) {
		for (let gz = -2600; gz <= 3200; gz += 46) {
			const seed = `cp${gx}:${gz}`;
			const x = gx + (random(`${seed}x`) - 0.5) * 40;
			const z = gz + (random(`${seed}z`) - 0.5) * 40;
			if (z > suedUfer(x) - 60 && z < nordUfer(x) + 60) continue; // Fluss + Ufer
			if (x > -440 && x < 460 && z > nordUfer(x) && z < 300) continue; // modellierte Altstadt
			if (x > -560 && x < 680 && z < suedUfer(x) && z > suedUfer(x) - 70) continue; // modellierte Sachsenhausen-Zeile
			if (random(`${seed}k`) < 0.42) continue;
			out.push({p: [x, 4 + random(`${seed}y`) * 14, z], warm: random(`${seed}w`) < 0.72, size: 0.6 + random(`${seed}s`) * 1.2, seed});
		}
	}
	return out;
})();

/** Straßenraster mit Laternen (übrige Stadt, schematisch) – liest sich aus der Luft als Stadt, ohne echte Straßenverläufe zu behaupten. */
const STREET_STEP = 120;
const inModell = (x: number, z: number) => (z > suedUfer(x) - 70 && z < nordUfer(x) + 40) || (x > -440 && x < 460 && z > nordUfer(x) && z < 300);
const STREETS: [V3, V3][] = (() => {
	const out: [V3, V3][] = [];
	for (let x = -1680; x <= 1680; x += STREET_STEP) {
		for (let z = -1320; z <= 1680; z += STREET_STEP) {
			const jx = (random(`sg${x}:${z}`) - 0.5) * 50;
			const jz = (random(`sgz${x}:${z}`) - 0.5) * 50;
			for (const [dx, dz] of [
				[STREET_STEP, (random(`sgd${x}:${z}`) - 0.5) * 70],
				[(random(`sgd2${x}:${z}`) - 0.5) * 70, STREET_STEP],
			]) {
				if (random(`sgs${x}:${z}:${dx}`) < 0.34) continue;
				const a: V3 = [x + jx, 0.1, z + jz];
				const b: V3 = [x + dx + jx, 0.1, z + dz + jz];
				if (inModell(a[0], a[2]) || inModell(b[0], b[2]) || inModell((a[0] + b[0]) / 2, (a[2] + b[2]) / 2)) continue;
				out.push([a, b]);
			}
		}
	}
	return out;
})();

/** Uferbäume (Schaumainkai/Nizza): dunkle Kronen, im Winter licht. */
const TREES: V3[] = (() => {
	const out: V3[] = [];
	for (let x = -600; x <= 700; x += 17) out.push([x + (random(`tr${x}`) - 0.5) * 6, 0, suedUfer(x) - 17]);
	for (let x = -1100; x <= -470; x += 18) out.push([x, 0, nordUfer(x) + 18]);
	return out;
})();

const LAMPS: V3[] = (() => {
	const out: V3[] = [];
	for (let x = -460; x <= 520; x += 26) out.push([x, 5, nordUfer(x) + 7]);
	for (let x = -440; x <= 560; x += 30) out.push([x, 5, suedUfer(x) - 7]);
	return out;
})();

/** Garlanden zwischen den Laternen am Mainkai (Weihnachtsbeleuchtung). */
const GARLANDS: [V3, V3][] = (() => {
	const out: [V3, V3][] = [];
	const north = LAMPS.filter((l) => l[2] > 0 && l[0] > -120 && l[0] < 160);
	for (let i = 0; i < north.length - 1; i++) out.push([north[i], north[i + 1]]);
	return out;
})();

export const MainWelt: React.FC<MainWeltProps> = ({camera: c, t = 0, lights = 1, markt = 1, reflexe = 1, nebel = 0.55, skyline = 1, width = 1080, height = 1920, ausblenden, zusatz}) => {
	const D2R = Math.PI / 180;
	const f = c.f ?? 1000;
	const horizon = (c.cy ?? 960) - f * Math.tan(c.pitch * D2R);
	// Boden: Ufer + Fluss als Bänder entlang der Mittellinie
	const ground: Poly[] = [];
	const addG = (pts: V3[], fill: string, stroke?: string) => {
		const p = worldPolygon(c, pts);
		if (p) ground.push({...p, fill, stroke, sw: stroke ? 1.2 : undefined});
	};
	addG([[-9000, 0, -6000], [9000, 0, -6000], [9000, 0, 9000], [-9000, 0, 9000]], MAIN_COLORS.bank);
	const XS: number[] = [];
	for (let x = 4200; x >= -4200; x -= 120) XS.push(x);
	const waterPts: V3[] = [];
	for (const x of XS) waterPts.push([x, 0.02, nordUfer(x)]);
	for (const x of [...XS].reverse()) waterPts.push([x, 0.02, suedUfer(x)]);
	// Wasser in Streifen (für saubere Nahebenen-Schnitte)
	const waterStrips: Poly[] = [];
	for (let i = 0; i < XS.length - 1; i++) {
		const a = XS[i];
		const b = XS[i + 1];
		const p = worldPolygon(c, [[a, 0.02, suedUfer(a)], [b, 0.02, suedUfer(b)], [b, 0.02, nordUfer(b)], [a, 0.02, nordUfer(a)]]);
		if (p) waterStrips.push({...p, fill: 'url(#mw-water)'});
		// Kaimauern (Uferkante)
		for (const [fz, k] of [
			[nordUfer, 1],
			[suedUfer, -1],
		] as [(x: number) => number, number][]) {
			const q = worldPolygon(c, [[a, 0.03, fz(a)], [b, 0.03, fz(b)], [b, 0.03, fz(b) + k * 7], [a, 0.03, fz(a) + k * 7]]);
			if (q) ground.push({...q, fill: MAIN_COLORS.quay});
			const s = worldPolygon(c, [[a, 0.04, fz(a) + k * 9], [b, 0.04, fz(b) + k * 9], [b, 0.04, fz(b) + k * 24], [a, 0.04, fz(a) + k * 24]]);
			if (s) ground.push({...s, fill: MAIN_COLORS.street});
		}
	}
	// Römerberg-Platz + Lichtpfützen
	addG(ngon(-55, 198, 34, 18).map(([x, z]) => [x, 0.06, z] as V3), '#2A2440');
	addG(ngon(-55, 198, 30, 18).map(([x, z]) => [x, 0.07, z] as V3), withAlpha(MAIN_COLORS.gold, 0.08 * markt));
	addG([[-80, 0.07, nordUfer(-80) + 9], [120, 0.07, nordUfer(120) + 9], [120, 0.07, nordUfer(120) + 20], [-80, 0.07, nordUfer(-80) + 20]], withAlpha(MAIN_COLORS.gold, 0.1 * markt));

	const objs: Obj[] = [];
	const reflObjs: Obj[] = [];
	if (skyline > 0.01) {
		for (const s of MAIN_TOWERS) {
			if (ausblenden?.includes(s.id)) continue;
			const o = solidNode(c, s, lights, t);
			if (o) objs.push({depth: o.depth, node: <g key={`sky-${s.id}`} opacity={skyline}>{o.node}</g>});
			if (reflexe > 0.01) {
				const r = solidNode(c, s, lights, t, -1);
				if (r) reflObjs.push(r);
			}
		}
	}
	for (const s of ALTSTADT) {
		const o = solidNode(c, s, lights, t);
		if (o) objs.push(o);
		if (reflexe > 0.01 && s.id.startsWith('ak')) {
			const r = solidNode(c, s, lights, t, -1);
			if (r) reflObjs.push(r);
		}
	}
	if (zusatz) {
		for (const o of zusatz(c, 1)) objs.push(o);
		if (reflexe > 0.01) for (const o of zusatz(c, -1)) reflObjs.push(o);
	}
	const dom = domTurm(c, lights);
	if (dom) objs.push(dom);
	if (reflexe > 0.01) {
		const rd = domTurm(c, lights, -1);
		if (rd) reflObjs.push(rd);
	}
	const steg = stegNode(c, lights, t);
	if (steg) objs.push(steg);
	if (markt > 0.01) {
		for (const b of BOOTHS) {
			const o = boothNode(c, b, markt, t);
			if (o) objs.push(o);
		}
		const bm = baumNode(c, markt, t);
		if (bm) objs.push(bm);
	}
	// Laternen + Garlanden
	const lampNodes: React.ReactNode[] = [];
	const streaks: React.ReactNode[] = [];
	for (const [i, l] of LAMPS.entries()) {
		const p = projectWorld(c, l);
		if (!p || p.x < -40 || p.x > width + 40) continue;
		const foot = projectWorld(c, [l[0], 0, l[2]]);
		if (foot && p.scale > 0.35) lampNodes.push(<line key={`lp${i}`} x1={foot.x} y1={foot.y} x2={p.x} y2={p.y} stroke="#59668C" strokeWidth={Math.max(0.8, 0.16 * p.scale)} />);
		lampNodes.push(<circle key={`lg${i}`} cx={p.x} cy={p.y} r={Math.min(16, Math.max(2, 1.4 * p.scale))} fill={withAlpha('#FFE2A8', 0.18 * lights)} />);
		lampNodes.push(<circle key={`l${i}`} cx={p.x} cy={p.y} r={Math.min(4, Math.max(0.9, 0.3 * p.scale))} fill="#FFF3D6" />);
		if (reflexe > 0.01) {
			const m = projectWorld(c, [l[0], -l[1] - 2, l[2]]);
			if (m) {
				const len = Math.min(70, Math.max(6, 9 * m.scale));
				streaks.push(<ellipse key={`st${i}`} cx={m.x + Math.sin(t / 14 + i) * 1.5} cy={m.y + len * 0.6} rx={Math.min(2.6, Math.max(0.7, 0.3 * m.scale))} ry={len} fill="url(#mw-streak)" opacity={0.5 * reflexe * lights} />);
			}
		}
	}
	if (markt > 0.01) {
		for (const [i, [a, b]] of GARLANDS.entries()) {
			const N = 16;
			for (let k = 1; k < N; k++) {
				const u = k / N;
				const p = projectWorld(c, [a[0] + (b[0] - a[0]) * u, a[1] - 0.4 - 1.6 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u]);
				if (!p) continue;
				lampNodes.push(<circle key={`gl${i}-${k}`} cx={p.x} cy={p.y} r={Math.max(0.7, 0.16 * p.scale)} fill={withAlpha(k % 4 === 0 ? '#FFFFFF' : MAIN_COLORS.gold, (0.6 + 0.4 * Math.abs(Math.sin(t / 8 + k + i))) * markt)} />);
			}
		}
		// Spiegelung des Marktlichts
		if (reflexe > 0.01) {
			for (const b of BOOTHS.filter((x) => x.face === 'S')) {
				const m = projectWorld(c, [b.x, -3, nordUfer(b.x) + 2]);
				if (m) {
					const len = Math.min(48, Math.max(5, 5 * m.scale));
					streaks.push(<ellipse key={`bs${b.seed}`} cx={m.x + Math.sin(t / 12 + b.x) * 1.2} cy={m.y + len * 0.5} rx={Math.min(5, Math.max(1, 0.8 * m.scale))} ry={len} fill="url(#mw-streak)" opacity={0.4 * reflexe * markt} />);
				}
			}
		}
	}
	// Straßenraster (warme Linien + Laternenpunkte)
	const streetNodes: React.ReactNode[] = [];
	for (const [i, [a, b]] of STREETS.entries()) {
		const pa = projectWorld(c, a);
		const pb = projectWorld(c, b);
		if (!pa || !pb) continue;
		if ((pa.x < 0 && pb.x < 0) || (pa.x > width && pb.x > width) || (pa.y > height && pb.y > height)) continue;
		const sc = (pa.scale + pb.scale) / 2;
		streetNodes.push(<line key={`sn${i}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={withAlpha('#FFC98A', 0.05 + 0.05 * lights)} strokeWidth={Math.max(0.6, Math.min(5, 9 * sc))} />);
		if (sc > 0.04) {
			for (let k = 0; k < 3; k++) {
				const u = (k + 0.5) / 3;
				const px = pa.x + (pb.x - pa.x) * u;
				const py = pa.y + (pb.y - pa.y) * u;
				streetNodes.push(<circle key={`sl${i}-${k}`} cx={px} cy={py} r={Math.max(0.6, Math.min(3, 2.2 * sc + 0.4))} fill={withAlpha('#FFE2B0', 0.55 * lights)} />);
			}
		}
	}
	// Stadtteppich (nur in der Ferne, nahe Punkte würden schweben)
	const carpet: React.ReactNode[] = [];
	for (const q of CARPET) {
		const p = projectWorld(c, q.p);
		if (!p || p.scale > 2.4 || p.x < -4 || p.x > width + 4 || p.y < 0 || p.y > height) continue;
		const r = Math.max(0.55, Math.min(2.4, q.size * 1.4 * p.scale + 0.3));
		carpet.push(<circle key={q.seed} cx={p.x} cy={p.y} r={r} fill={q.warm ? '#FFD9A0' : '#CFE6FF'} opacity={(0.32 + 0.4 * random(`${q.seed}o`)) * lights} />);
	}
	// Bäume
	for (const [i, tr] of TREES.entries()) {
		const base = projectWorld(c, tr);
		const top = projectWorld(c, [tr[0], 13, tr[2]]);
		if (!base || !top || base.x < -60 || base.x > width + 60) continue;
		const r = Math.max(1.2, 4.2 * base.scale);
		objs.push({
			depth: base.depth,
			node: (
				<g key={`tree${i}`}>
					<line x1={base.x} y1={base.y} x2={top.x} y2={top.y + r} stroke="#2A2438" strokeWidth={Math.max(0.6, 0.5 * base.scale)} />
					<ellipse cx={top.x} cy={top.y + r * 0.4} rx={r} ry={r * 1.15} fill="#1A2236" stroke={withAlpha('#7E8CC8', 0.25)} strokeWidth={0.8} strokeDasharray={`${Math.max(1, r * 0.3)} ${Math.max(1, r * 0.2)}`} />
				</g>
			),
		});
	}
	objs.sort((a, b) => b.depth - a.depth);
	reflObjs.sort((a, b) => b.depth - a.depth);
	// Wasser-Clip (Bildraum) für Spiegelungen
	const clip = waterStrips.map((w, k) => <polygon key={k} points={w.d} />);
	const glowP = projectWorld(c, [-500, 80, 400]);
	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="mw-sky" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={MAIN_COLORS.sky0} />
					<stop offset="0.62" stopColor={MAIN_COLORS.sky1} />
					<stop offset="1" stopColor={MAIN_COLORS.sky2} />
				</linearGradient>
				<linearGradient id="mw-water" x1="0" x2="0" y1={Math.max(0, horizon)} y2={height} gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={MAIN_COLORS.water1} />
					<stop offset="1" stopColor={MAIN_COLORS.water0} />
				</linearGradient>
				<linearGradient id="mw-refl" x1="0" x2="0" y1={Math.max(0, horizon)} y2={Math.min(height, horizon + 900)} gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0.08} />
				</linearGradient>
				<mask id="mw-refl-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
					<rect x={0} y={0} width={width} height={height} fill="url(#mw-refl)" />
				</mask>
				<clipPath id="mw-water-clip">{clip}</clipPath>
				<linearGradient id="mw-streak" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#FFE0A8" stopOpacity={0.9} />
					<stop offset="1" stopColor="#FFE0A8" stopOpacity={0} />
				</linearGradient>
				<linearGradient id="mw-haze" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#3A4A86" stopOpacity={0} />
					<stop offset="0.7" stopColor="#56609A" stopOpacity={0.55} />
					<stop offset="1" stopColor="#6E6A9A" stopOpacity={0.7} />
				</linearGradient>
				<radialGradient id="mw-glow">
					<stop offset="0" stopColor={withAlpha(MAIN_COLORS.glow, 0.28)} />
					<stop offset="1" stopColor={withAlpha(MAIN_COLORS.glow, 0)} />
				</radialGradient>
				<linearGradient id="mw-mist" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#9FB2E8', 0)} />
					<stop offset="0.5" stopColor={withAlpha('#9FB2E8', 0.2)} />
					<stop offset="1" stopColor={withAlpha('#9FB2E8', 0)} />
				</linearGradient>
				<pattern id="mw-ripple" width={60} height={9} patternUnits="userSpaceOnUse" patternTransform={`translate(${(t * 0.6) % 60} 0)`}>
					<rect width={60} height={9} fill="none" />
					<line x1={0} y1={4} x2={34} y2={4} stroke="#000814" strokeOpacity={0.45} strokeWidth={2.2} />
				</pattern>
			</defs>
			<rect x={0} y={0} width={width} height={Math.max(0, Math.min(height, horizon))} fill="url(#mw-sky)" />
			{new Array(60).fill(0).map((_, i) => (
				<circle key={`s${i}`} cx={random(`mws-x${i}`) * width} cy={random(`mws-y${i}`) * Math.max(0, horizon - 200)} r={0.7 + random(`mws-r${i}`) * 1.1} fill={withAlpha('#DCE4FF', 0.12 + 0.2 * Math.abs(Math.sin(t / 50 + i)))} />
			))}
			{glowP ? <ellipse cx={glowP.x} cy={horizon - 40} rx={900} ry={320} fill="url(#mw-glow)" /> : null}
			<rect x={0} y={Math.max(0, horizon)} width={width} height={Math.max(0, height - horizon)} fill={MAIN_COLORS.bank} />
			{ground.map((p, k) => (
				<polygon key={`g${k}`} points={p.d} fill={p.fill} />
			))}
			{/* Ferne Stadt am Horizont: Dunstband + Lichterpunkte (Umland, stilisiert) */}
			<rect x={0} y={horizon - 140} width={width} height={150} fill="url(#mw-haze)" />
			{new Array(140).fill(0).map((_, i) => (
				<circle key={`fl${i}`} cx={random(`mwf-x${i}`) * width} cy={horizon - 2 + random(`mwf-y${i}`) * 10} r={0.6 + random(`mwf-r${i}`) * 1.1} fill={withAlpha(random(`mwf-c${i}`) < 0.7 ? '#FFD9A0' : '#CFE6FF', 0.35 + 0.35 * random(`mwf-o${i}`))} />
			))}
			{streetNodes}
			{carpet}
			{waterStrips.map((p, k) => (
				<polygon key={`w${k}`} points={p.d} fill={p.fill} />
			))}
			{reflexe > 0.01 ? (
				<g clipPath="url(#mw-water-clip)">
					<g mask="url(#mw-refl-mask)" opacity={0.75 * reflexe}>
						{reflObjs.map((o) => o.node)}
					</g>
					{streaks}
					<rect x={0} y={Math.max(0, horizon)} width={width} height={Math.max(0, height - horizon)} fill="url(#mw-ripple)" opacity={0.55 * reflexe} />
				</g>
			) : null}
			{nebel > 0.01 ? <rect x={0} y={horizon - 60} width={width} height={260} fill="url(#mw-mist)" opacity={nebel} /> : null}
			{objs.map((o) => o.node)}
			{lampNodes}
		</svg>
	);
};
