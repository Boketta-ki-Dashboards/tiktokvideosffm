import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from './Waldstadion';

/**
 * Zeil-Welt – stilisiertes, räumliches Modell der Frankfurter Zeil als echte Perspektiv-Welt in SVG (wiederverwendbar, ab #30
 * „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben“). Gleiche Kamera wie `Waldstadion`/`Klinikwelt` (`WorldCam`, `projectWorld`,
 * `interpolateWorldCam`).
 *
 * Welt in Metern: Blick die Zeil hinunter nach WESTEN (z = Richtung Hauptwache), x nach rechts = Norden, y nach oben.
 * - Fußgängerzone (x −15…15) mit zwei Platanenreihen, Laternen und Pflasterfugen; Geschäftshäuser beidseits mit beleuchteten
 *   Schaufenstern im Erdgeschoss und Fensterreihen darüber (keine Marken, keine Logos, keine Schäden).
 * - Nordseite: Glasfassade mit Trichter („Vortex“) – an das Einkaufszentrum MyZeil angelehnt, stilisiert.
 * - Am Ende der Zeil der Platz an der Hauptwache mit dem barocken Wachgebäude (Mansarddach) und der Katharinenkirche (Turm mit Haube).
 * - Dahinter im Südwesten die Hochhaus-Skyline als erkennbare Silhouetten: Commerzbank Tower (dreieckig, Antenne), Maintower (rund,
 *   Antenne), Opernturm, Omniturm, Taunusturm, Westendturm (Krone), Messeturm (Pyramidenspitze) – stilisiert, nicht maßstäblich genau.
 * - Ruhige Abendstimmung (blaue Stunde), keine Personen, keine Polizei, keine Rekonstruktion von Ereignissen. Im Bild immer als
 *   „ILLUSTRATION · STILISIERT“ kennzeichnen. Beschriftungen nie im 3D-Kontext, sondern per `zeilPoint` als 2D-Ebene darüber.
 */

type V3 = [number, number, number];
type V2 = [number, number];
type Poly = {d: string; depth: number; fill: string; stroke?: string; sw?: number};

export const ZEIL_COLORS = {
	sky0: '#080C26',
	sky1: '#172656',
	sky2: '#2F4E84',
	dusk: '#C98A5C',
	ground: '#0C1430',
	pavement: '#1A2342',
	paveLine: '#28335A',
	plaza: '#1F2848',
	facade: '#27314F',
	glass: '#1A3A5E',
	sandstone: '#8C5446',
	churchStone: '#6B3B39',
	slate: '#2C3247',
	shop: '#FFD9A0',
	winCool: '#CFE6FF',
	winWarm: '#FFE2A8',
	winOff: '#141B36',
	tree: '#1D3A3A',
	treeHi: '#5FA894',
	signal: '#FFD23F',
} as const;

const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * k)));
	const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * k)));
	const b = Math.max(0, Math.min(255, Math.round((n & 255) * k)));
	return `rgb(${r},${g},${b})`;
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (pts: V3[]): V3 => {
	const s = pts.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]] as V3, [0, 0, 0] as V3);
	return [s[0] / pts.length, s[1] / pts.length, s[2] / pts.length];
};
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};

/** Licht von Südwesten (tief stehende Abendsonne hinter der Skyline) + Himmelslicht. */
const LIGHT = norm([-0.55, 0.45, 0.7]);

/** Sichtbarkeit (Rückseiten-Test) + Helligkeit einer ebenen Fläche eines konvexen Körpers. */
const faceInfo = (c: WorldCam, f: V3[], center: V3) => {
	let n = norm(cross(sub(f[1], f[0]), sub(f[f.length - 1], f[0])));
	const fc = mean(f);
	if (dot(n, sub(fc, center)) < 0) n = [-n[0], -n[1], -n[2]];
	const vis = dot(n, sub([c.x, c.y, c.z], fc)) > 0;
	return {vis, k: 0.56 + 0.44 * Math.max(0, dot(n, LIGHT)), n};
};

type Win = {rows: number; cols: number; lit: number; warm?: number; shop?: boolean; mode?: 'grid' | 'lines'};

type Solid = {
	id: string;
	/** Grundriss (x, z) – konvex. */
	foot: V2[];
	y0?: number;
	h: number;
	color: string;
	roof?: string;
	/** Fenster nur auf Wänden, deren Außennormale überwiegend in diese Richtung zeigt (z. B. zur Straße). */
	win?: Win;
	winFaces?: 'all' | 'street' | 'front';
	glass?: boolean;
	top?: 'flat' | 'pyramid' | 'antenna' | 'crown' | 'step' | 'box';
	topH?: number;
};

const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [
	[x0, z0],
	[x1, z0],
	[x1, z1],
	[x0, z1],
];
const ngon = (cx: number, cz: number, r: number, n: number, rot = 0): V2[] => new Array(n).fill(0).map((_, i) => [cx + r * Math.cos(rot + (i / n) * Math.PI * 2), cz + r * Math.sin(rot + (i / n) * Math.PI * 2)] as V2);
/** Dreieck mit abgerundeten Ecken (Grundriss Commerzbank Tower, stilisiert). */
const roundTri = (cx: number, cz: number, r: number, rot: number): V2[] => {
	const out: V2[] = [];
	for (let i = 0; i < 3; i++) {
		const a = rot + (i / 3) * Math.PI * 2;
		for (const d of [-0.16, 0, 0.16]) {
			const rr = d === 0 ? r : r * 0.86;
			out.push([cx + rr * Math.cos(a + d), cz + rr * Math.sin(a + d)]);
		}
	}
	return out;
};

/* ------------------------------------------------------------------ Stadtmodell */

const NORTH: {z0: number; z1: number; h: number; color: string}[] = [
	{z0: -420, z1: -290, h: 24, color: '#28324F'},
	{z0: -290, z1: -170, h: 28, color: '#2D3655'},
	{z0: -170, z1: -60, h: 22, color: '#262F4B'},
	{z0: -60, z1: 60, h: 27, color: '#2B3453'},
	{z0: 60, z1: 175, h: 25, color: '#293250'},
	{z0: 305, z1: 385, h: 31, color: '#2E3757'},
];
const SOUTH: {z0: number; z1: number; h: number; color: string}[] = [
	{z0: -420, z1: -300, h: 22, color: '#262F4B'},
	{z0: -300, z1: -160, h: 27, color: '#2C3554'},
	{z0: -160, z1: -40, h: 31, color: '#28314F'},
	{z0: -40, z1: 80, h: 24, color: '#2A3352'},
	{z0: 80, z1: 200, h: 29, color: '#2D3656'},
	{z0: 200, z1: 300, h: 25, color: '#273050'},
	{z0: 300, z1: 385, h: 28, color: '#2B3453'},
];

/** MyZeil-ähnliche Glasfassade (Nordseite, stilisiert). */
export const ZEIL_GLASS = {x: 17, z0: 180, z1: 300, h: 44, vortex: {z: 242, y: 25, r: 24}} as const;

/**
 * Straßenrand der Zeil: jeder Block wird deterministisch in einzelne Häuser (≈ 18–34 m Front) mit eigener Traufhöhe, Farbe und
 * Fensterraster geteilt – das ergibt den typischen Rhythmus einer Einkaufsstraße statt durchgehender Riegel.
 */
const splitBlocks = (blocks: {z0: number; z1: number; h: number; color: string}[], side: 'n' | 's'): Solid[] => {
	const out: Solid[] = [];
	const [x0, x1] = side === 'n' ? [17, 60] : [-60, -17];
	const PALETTE = ['#2E3858', '#333D60', '#2A3456', '#38415F', '#2C3A5C', '#3A3E5A'];
	blocks.forEach((b, bi) => {
		let z = b.z0;
		let k = 0;
		while (z < b.z1 - 6) {
			const w = Math.min(b.z1 - z, 18 + Math.round(random(`zb-${side}${bi}-${k}`) * 16));
			const z1 = b.z1 - z - w < 12 ? b.z1 : z + w;
			const h = Math.max(16, b.h + Math.round((random(`zh-${side}${bi}-${k}`) - 0.5) * 12));
			const color = PALETTE[Math.floor(random(`zc-${side}${bi}-${k}`) * PALETTE.length)];
			const depthIn = 26 + Math.round(random(`zd-${side}${bi}-${k}`) * 17);
			const foot = side === 'n' ? rect(x0, x0 + depthIn, z + 0.6, z1 - 0.6) : rect(x1 - depthIn, x1, z + 0.6, z1 - 0.6);
			out.push({id: `${side}${bi}-${k}`, foot, h, color, roof: shade(color, 1.5), win: {rows: Math.max(4, Math.floor(h / 3.6)), cols: Math.max(4, Math.round((z1 - z) / 3.6)), lit: 0.5, warm: 0.5, shop: true}, winFaces: 'street', top: random(`zt-${side}${bi}-${k}`) < 0.45 ? 'box' : 'flat', topH: 2.6 + random(`zth-${side}${bi}-${k}`) * 2});
			z = z1;
			k++;
		}
	});
	return out;
};

/** Hinterhäuser und Nachbarblöcke (zweite Reihe) – damit die Innenstadt aus der Höhe als Stadtgefüge wirkt. */
const backRows = (): Solid[] => {
	const out: Solid[] = [];
	for (const [sx, xa, xb] of [
		[1, 72, 128],
		[-1, -128, -72],
		[1, 142, 196],
		[-1, -196, -142],
	] as [number, number, number][]) {
		for (let z = -440; z < 380; ) {
			const w = 34 + Math.round(random(`bk-w${xa}${z}`) * 30);
			const h = 13 + Math.round(random(`bk-h${xa}${z}`) * 12);
			const color = random(`bk-c${xa}${z}`) < 0.5 ? '#283252' : '#2D3657';
			if (!(sx > 0 && xa < 100 && z > 170 && z < 300)) {
				out.push({id: `bk${xa}-${z}`, foot: rect(xa, xb, z, Math.min(390, z + w - 8)), h, color, roof: shade(color, 1.42), win: {rows: Math.floor(h / 3.8), cols: 8, lit: 0.32, warm: 0.6}, winFaces: 'all'});
			}
			z += w;
		}
	}
	return out;
};

const CITY: Solid[] = [
	...splitBlocks(NORTH, 'n'),
	...splitBlocks(SOUTH, 's'),
	...backRows(),
	{id: 'glass', foot: rect(ZEIL_GLASS.x, 72, ZEIL_GLASS.z0, ZEIL_GLASS.z1), h: ZEIL_GLASS.h, color: ZEIL_COLORS.glass, glass: true},
	// Platzrand an der Hauptwache (Westseite, hinter dem Platz) und Seitenblöcke
	{id: 'w1', foot: rect(-150, -75, 560, 620), h: 26, color: '#252E4A', win: {rows: 6, cols: 16, lit: 0.4, warm: 0.5, shop: true}, winFaces: 'front'},
	{id: 'w2', foot: rect(-40, 60, 600, 650), h: 30, color: '#2A3352', win: {rows: 7, cols: 22, lit: 0.45, warm: 0.5, shop: true}, winFaces: 'front'},
	{id: 'w3', foot: rect(75, 160, 560, 620), h: 27, color: '#272F4C', win: {rows: 6, cols: 18, lit: 0.4, warm: 0.5, shop: true}, winFaces: 'front'},
	{id: 'pn', foot: rect(40, 120, 400, 520), h: 29, color: '#2A3250', win: {rows: 7, cols: 20, lit: 0.4, warm: 0.5, shop: true}, winFaces: 'all'},
	{id: 'ps', foot: rect(-150, -92, 395, 470), h: 26, color: '#262F4C', win: {rows: 6, cols: 12, lit: 0.4, warm: 0.5, shop: true}, winFaces: 'all'},
];

/** Hochhäuser der Skyline (Silhouetten stilisiert, Lage nur ungefähr). */
type Tower = Solid & {name?: string};
export const ZEIL_TOWERS: Tower[] = [
	{id: 'oper', name: 'Opernturm', foot: rect(120, 168, 860, 905), h: 170, color: '#22305E', win: {rows: 0, cols: 5, lit: 0.5, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'japan', foot: rect(-215, -180, 900, 935), h: 115, color: '#1E2A55', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'main', name: 'Maintower', foot: ngon(-150, 1010, 23, 16, 0.2), h: 200, color: '#2A3E78', win: {rows: 0, cols: 2, lit: 0.55, mode: 'lines'}, winFaces: 'all', top: 'antenna', topH: 42},
	{id: 'helaba', foot: rect(-120, -78, 1040, 1075), h: 120, color: '#1F2B58', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'omni', name: 'Omniturm', foot: rect(-70, -38, 1160, 1192), h: 190, color: '#253468', win: {rows: 0, cols: 4, lit: 0.5, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'coba', name: 'Commerzbank Tower', foot: roundTri(-300, 1140, 36, Math.PI / 2), h: 259, color: '#2B3D7C', win: {rows: 0, cols: 3, lit: 0.55, mode: 'lines'}, winFaces: 'all', top: 'step', topH: 46},
	{id: 'taunus', foot: rect(-238, -205, 1290, 1322), h: 170, color: '#22305F', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'trianon', foot: rect(-420, -385, 1380, 1415), h: 186, color: '#212E5C', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'westend', name: 'Westendturm', foot: rect(40, 82, 1460, 1500), h: 208, color: '#24326A', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'crown', topH: 18},
	{id: 'messe', name: 'Messeturm', foot: rect(-290, -252, 2280, 2318), h: 222, color: '#2A2F66', win: {rows: 0, cols: 4, lit: 0.45, mode: 'lines'}, winFaces: 'all', top: 'pyramid', topH: 36},
	{id: 'g1', foot: rect(-520, -480, 1250, 1290), h: 140, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'g2', foot: rect(-360, -330, 980, 1010), h: 105, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'g3', foot: rect(200, 240, 1300, 1340), h: 120, color: '#1C2750', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}, winFaces: 'all', top: 'flat'},
	{id: 'g4', foot: rect(-600, -560, 1700, 1740), h: 160, color: '#1B254D', win: {rows: 0, cols: 3, lit: 0.4, mode: 'lines'}, winFaces: 'all', top: 'flat'},
];

/** Punkte für 2D-Beschriftungen über der Welt. */
export const ZEIL_POINTS = {
	zeil: [0, 4, 120] as V3,
	hauptwache: [0, 17, 451] as V3,
	myzeil: [ZEIL_GLASS.x, ZEIL_GLASS.h + 3, 242] as V3,
	katharinen: [-57, 60, 466] as V3,
	commerzbank: [-300, 310, 1140] as V3,
	maintower: [-150, 248, 1010] as V3,
	skyline: [-200, 200, 1200] as V3,
	main: [-395, 2, 520] as V3,
};

export const zeilPoint = (c: WorldCam, key: keyof typeof ZEIL_POINTS) => projectWorld(c, ZEIL_POINTS[key]);

/** Kameras (Meter/Grad): hohe Skyline-Totale, Anflug, Straßenblick, seitlich an der Glasfassade, Titelbild. */
export const ZEIL_CAMS = {
	skyline: {x: -20, y: 170, z: -560, pitch: 9, yaw: -4, f: 1040, cy: 1060} as WorldCam,
	high: {x: 0, y: 120, z: -330, pitch: 13, yaw: -3, f: 1000, cy: 1000} as WorldCam,
	approach: {x: -2, y: 58, z: -150, pitch: 8, yaw: -2, f: 980, cy: 1000} as WorldCam,
	street: {x: -4, y: 9, z: -20, pitch: 1, yaw: 0, f: 960, cy: 1060} as WorldCam,
	glass: {x: -8, y: 11, z: 120, pitch: 1, yaw: 22, f: 940, cy: 1040} as WorldCam,
	plaza: {x: 2, y: 16, z: 250, pitch: 2, yaw: -10, f: 960, cy: 1060} as WorldCam,
	cover: {x: -6, y: 88, z: -250, pitch: 10, yaw: -4, f: 1000, cy: 1120} as WorldCam,
};

/** Bäume (Platanen in zwei Reihen) und Laternen – deterministisch. */
const TREES: {x: number; z: number; r: number; tone: number}[] = (() => {
	const out: {x: number; z: number; r: number; tone: number}[] = [];
	for (const side of [-9, 9]) {
		for (let z = -410; z <= 370; z += 15) {
			if (z > 160 && z < 320 && side > 0) continue; // Platz vor der Glasfassade frei
			out.push({x: side + (random(`zt-x${side}${z}`) - 0.5) * 1.2, z: z + (random(`zt-z${side}${z}`) - 0.5) * 3, r: 3.2 + random(`zt-r${side}${z}`) * 1.2, tone: random(`zt-t${side}${z}`)});
		}
	}
	for (let k = 0; k < 6; k++) out.push({x: -70 + k * 28, z: 530 + (random(`zp${k}`) - 0.5) * 8, r: 3.6, tone: random(`zpt${k}`)});
	return out;
})();
const LAMPS: V3[] = [-12, 12].flatMap((x) => new Array(28).fill(0).map((_, i) => [x, 5.5, -400 + i * 28] as V3));

/* ------------------------------------------------------------------ Geometrie → Polygone */

const wallWindows = (c: WorldCam, f: V3[], w: Win, id: string, lights: number, t: number, out: Poly[]) => {
	// f = [unten a, unten b, oben b, oben a]
	const P = (u: number, v: number): V3 => {
		const a = f[0];
		const b = f[1];
		const d = f[3];
		return [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v];
	};
	const add = (pts: V3[], fill: string) => {
		const p = worldPolygon(c, pts);
		if (p) out.push({...p, fill});
	};
	const h = f[3][1] - f[0][1];
	const shopTop = w.shop ? Math.min(0.2, 4.4 / h) : 0;
	if (w.shop) {
		const bays = Math.max(2, Math.round(w.cols / 1.6));
		for (let k = 0; k < bays; k++) {
			const on = random(`${id}-shop-${k}`) < 0.82;
			const glow = (0.5 + 0.45 * lights) * (0.88 + 0.12 * Math.sin(t / 45 + k));
			add([P((k + 0.1) / bays, 0.6 / h), P((k + 0.9) / bays, 0.6 / h), P((k + 0.9) / bays, shopTop * 0.92), P((k + 0.1) / bays, shopTop * 0.92)], on ? withAlpha(ZEIL_COLORS.shop, glow) : ZEIL_COLORS.winOff);
		}
	}
	for (let r = 0; r < w.rows - (w.shop ? 1 : 0); r++) {
		for (let k = 0; k < w.cols; k++) {
			const seed = `${id}-${r}-${k}`;
			const on = random(seed) < w.lit;
			const warm = random(`${seed}-w`) < (w.warm ?? 0.3);
			const v0 = shopTop + ((1 - shopTop) * (r + 0.28)) / (w.rows - (w.shop ? 1 : 0) + 0.3);
			const v1 = shopTop + ((1 - shopTop) * (r + 0.78)) / (w.rows - (w.shop ? 1 : 0) + 0.3);
			const u0 = (k + 0.2) / w.cols;
			const u1 = (k + 0.8) / w.cols;
			const fill = on ? withAlpha(warm ? ZEIL_COLORS.winWarm : ZEIL_COLORS.winCool, (0.42 + 0.4 * lights) * (0.85 + 0.15 * Math.sin(t / 50 + random(`${seed}-p`) * 6))) : ZEIL_COLORS.winOff;
			add([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], fill);
		}
	}
};

/** Fensterlinien für ferne Türme (günstig). */
const towerLines = (c: WorldCam, f: V3[], w: Win, id: string, lights: number, t: number, nodes: React.ReactNode[]) => {
	const cols = w.cols;
	for (let k = 0; k < cols; k++) {
		const u = (k + 0.5) / cols;
		const a: V3 = [f[0][0] + (f[1][0] - f[0][0]) * u, f[0][1] + 6, f[0][2] + (f[1][2] - f[0][2]) * u];
		const b: V3 = [a[0], f[3][1] - 6, a[2]];
		const p0 = projectWorld(c, a);
		const p1 = projectWorld(c, b);
		if (!p0 || !p1) continue;
		const s = p0.scale;
		const dash = Math.max(1.2, 3.2 * s);
		nodes.push(
			<line
				key={`${id}-l${k}`}
				x1={p0.x}
				y1={p0.y}
				x2={p1.x}
				y2={p1.y}
				stroke={random(`${id}-c${k}`) < 0.35 ? ZEIL_COLORS.winWarm : ZEIL_COLORS.winCool}
				strokeOpacity={(0.3 + 0.32 * lights) * (0.85 + 0.15 * Math.sin(t / 30 + k))}
				strokeWidth={Math.max(1, 3.8 * s)}
				strokeDasharray={`${dash} ${dash * 1.3}`}
			/>,
		);
	}
};

type Obj = {depth: number; node: React.ReactNode};

const solidNode = (c: WorldCam, s: Solid, lights: number, t: number): Obj | null => {
	const y0 = s.y0 ?? 0;
	const y1 = y0 + s.h;
	const cx = s.foot.reduce((a, p) => a + p[0], 0) / s.foot.length;
	const cz = s.foot.reduce((a, p) => a + p[1], 0) / s.foot.length;
	const center: V3 = [cx, (y0 + y1) / 2, cz];
	const depth = worldToCam(c, center)[2];
	if (depth < -60) return null;
	const polys: Poly[] = [];
	const extra: React.ReactNode[] = [];
	const add = (pts: V3[], fill: string, stroke?: string, sw?: number) => {
		const p = worldPolygon(c, pts);
		if (p) polys.push({...p, fill, stroke, sw});
	};
	const far = depth > 700;
	for (let i = 0; i < s.foot.length; i++) {
		const a = s.foot[i];
		const b = s.foot[(i + 1) % s.foot.length];
		const f: V3[] = [
			[a[0], y0, a[1]],
			[b[0], y0, b[1]],
			[b[0], y1, b[1]],
			[a[0], y1, a[1]],
		];
		const info = faceInfo(c, f, center);
		if (!info.vis) continue;
		const base = s.glass ? ZEIL_COLORS.glass : s.color;
		add(f, shade(base, info.k * 1.12), withAlpha('#9CC8FF', far ? 0.12 : 0.22), 1);
		if (s.win) {
			const toStreet = s.winFaces === 'all' || (s.winFaces === 'street' && Math.abs(info.n[0]) > 0.7 && info.n[0] * cx < 0) || (s.winFaces === 'front' && info.n[2] < -0.7);
			if (toStreet) {
				if (s.win.mode === 'lines') towerLines(c, f, s.win, `${s.id}-${i}`, lights, t, extra);
				else if (depth < 1400) wallWindows(c, f, s.win, `${s.id}-${i}`, lights, t, polys);
			}
		}
	}
	// Dach
	const roof: V3[] = s.foot.map((p) => [p[0], y1, p[1]]);
	if (c.y > y1) add(roof, s.roof ?? shade(s.color, 1.38), withAlpha('#B8D4FF', 0.28), 1);
	// Turmspitzen
	if (s.top === 'pyramid') {
		const apex: V3 = [cx, y1 + (s.topH ?? 30), cz];
		for (let i = 0; i < s.foot.length; i++) {
			const a = s.foot[i];
			const b = s.foot[(i + 1) % s.foot.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], apex];
			const info = faceInfo(c, f, [cx, y1, cz]);
			if (info.vis || c.y < y1) add(f, shade('#4A5A9A', info.k));
		}
	}
	if (s.top === 'box') {
		// Dachaufbau (Technik/Staffelgeschoss), zur Straße zurückgesetzt
		const inner = s.foot.map((p) => [cx + (p[0] - cx) * 0.5 + (cx > 0 ? 3 : -3), cz + (p[1] - cz) * 0.55] as V2);
		const hb = s.topH ?? 3;
		const bc: V3 = [cx, y1 + hb / 2, cz];
		for (let i = 0; i < inner.length; i++) {
			const a = inner[i];
			const b = inner[(i + 1) % inner.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + hb, b[1]], [a[0], y1 + hb, a[1]]];
			const info = faceInfo(c, f, bc);
			if (info.vis) add(f, shade(s.color, info.k * 1.25));
		}
		if (c.y > y1 + hb) add(inner.map((p) => [p[0], y1 + hb, p[1]] as V3), shade(s.color, 1.6));
	}
	if (s.top === 'step') {
		// gestufte Krone + Antenne (Commerzbank Tower, stilisiert)
		const inner = s.foot.map((p) => [cx + (p[0] - cx) * 0.62, cz + (p[1] - cz) * 0.62] as V2);
		const h2 = 16;
		for (let i = 0; i < inner.length; i++) {
			const a = inner[i];
			const b = inner[(i + 1) % inner.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + h2, b[1]], [a[0], y1 + h2, a[1]]];
			const info = faceInfo(c, f, [cx, y1 + h2 / 2, cz]);
			if (info.vis) add(f, shade('#3A4E92', info.k));
		}
	}
	if (s.top === 'crown') {
		const ring = ngon(cx, cz, 16, 14);
		const hh = s.topH ?? 16;
		for (let i = 0; i < ring.length; i++) {
			const a = ring[i];
			const b = ring[(i + 1) % ring.length];
			const f: V3[] = [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + hh, b[1]], [a[0], y1 + hh, a[1]]];
			const info = faceInfo(c, f, [cx, y1 + hh / 2, cz]);
			if (info.vis) add(f, withAlpha('#BFD9FF', 0.18 + 0.3 * info.k), withAlpha('#DDEBFF', 0.5), 1);
		}
	}
	if (s.top === 'antenna' || s.top === 'step') {
		const base = s.top === 'step' ? y1 + 16 : y1;
		const p0 = projectWorld(c, [cx, base, cz]);
		const p1 = projectWorld(c, [cx, base + (s.topH ?? 40), cz]);
		if (p0 && p1) {
			extra.push(<line key={`${s.id}-ant`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#AFC2EE" strokeWidth={Math.max(1, 1.6 * p0.scale)} />);
			extra.push(<circle key={`${s.id}-ant-l`} cx={p1.x} cy={p1.y} r={Math.max(1.6, 2.4 * p1.scale)} fill="#FF6B6B" opacity={0.45 + 0.4 * (Math.sin(t / 12 + cx) > 0 ? 1 : 0.3)} />);
		}
		if (s.top === 'antenna') {
			// Plattform am Kopf (Maintower, stilisiert)
			const ring = ngon(cx, cz, 26, 16, 0.2);
			add(ring.map((p) => [p[0], y1 + 0.5, p[1]] as V3), withAlpha('#6E86C8', 0.7));
		}
	}
	return {
		depth,
		node: (
			<g key={s.id}>
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
				))}
				{extra}
			</g>
		),
	};
};

/** Barockes Wachgebäude mit Mansarddach (Hauptwache, stilisiert) – Wände, Arkaden, Fenster, Dachfenster. */
const hauptwacheNode = (c: WorldCam, lights: number): Obj | null => {
	const X0 = -16;
	const X1 = 16;
	const Z0 = 440;
	const Z1 = 462;
	const H = 8.5;
	const center: V3 = [0, 6, 451];
	const depth = worldToCam(c, center)[2];
	if (depth < 4) return null;
	const polys: Poly[] = [];
	const add = (pts: V3[], fill: string, stroke?: string, sw?: number) => {
		const p = worldPolygon(c, pts);
		if (p) polys.push({...p, fill, stroke, sw});
	};
	const foot: V2[] = rect(X0, X1, Z0, Z1);
	for (let i = 0; i < 4; i++) {
		const a = foot[i];
		const b = foot[(i + 1) % 4];
		const f: V3[] = [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]];
		const info = faceInfo(c, f, center);
		if (!info.vis) continue;
		add(f, shade(ZEIL_COLORS.sandstone, info.k), withAlpha('#F2D2B8', 0.35), 1);
		// Gesims
		add([[a[0], H - 0.7, a[1]], [b[0], H - 0.7, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], withAlpha('#F2E2D0', 0.55));
		// Arkaden (Erdgeschoss) + Fenster (Obergeschoss)
		const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const n = Math.max(2, Math.round(len / 4));
		for (let k = 0; k < n; k++) {
			const u0 = (k + 0.25) / n;
			const u1 = (k + 0.75) / n;
			const P = (u: number, y: number): V3 => [a[0] + (b[0] - a[0]) * u - info.n[0] * 0.05, y, a[1] + (b[1] - a[1]) * u - info.n[2] * 0.05];
			add([P(u0, 0.3), P(u1, 0.3), P(u1, 3.4), P((u0 + u1) / 2, 4), P(u0, 3.4)], withAlpha(ZEIL_COLORS.shop, 0.35 + 0.35 * lights));
			add([P(u0 + 0.04, 5), P(u1 - 0.04, 5), P(u1 - 0.04, 7.2), P(u0 + 0.04, 7.2)], withAlpha(ZEIL_COLORS.winWarm, 0.3 + 0.35 * lights));
		}
	}
	// Mansarddach: steiler unterer Teil, flacher oberer Teil
	const lower = (y: number, inset: number): V3[] => rect(X0 + inset, X1 - inset, Z0 + inset, Z1 - inset).map((p) => [p[0], y, p[1]] as V3);
	const L0 = lower(H, -0.4);
	const L1 = lower(H + 3.6, 1.6);
	const L2 = lower(H + 5.2, 4.2);
	const roofCenter: V3 = [0, H + 2.5, 451];
	for (const [A, B, col] of [
		[L0, L1, ZEIL_COLORS.slate],
		[L1, L2, '#3A425C'],
	] as [V3[], V3[], string][]) {
		for (let i = 0; i < 4; i++) {
			const f: V3[] = [A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]];
			const info = faceInfo(c, f, roofCenter);
			if (info.vis) add(f, shade(col, info.k + 0.15), withAlpha('#AAB6D6', 0.35), 1);
		}
	}
	if (c.y > H + 5.2) add(L2, '#454E6A');
	// Dachgauben an der Ostseite (zur Zeil)
	if (c.z < Z0) {
		for (let k = 0; k < 5; k++) {
			const x = X0 + 4 + k * 6;
			add([[x - 0.8, H + 1.2, Z0 - 0.2], [x + 0.8, H + 1.2, Z0 - 0.2], [x + 0.8, H + 2.8, Z0 + 0.6], [x - 0.8, H + 2.8, Z0 + 0.6]], withAlpha(ZEIL_COLORS.winWarm, 0.45 + 0.3 * lights));
		}
	}
	return {
		depth,
		node: (
			<g key="hauptwache">
				{polys.map((p, k) => (
					<polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
				))}
			</g>
		),
	};
};

/** Katharinenkirche (stilisiert): Langhaus mit Satteldach, Turm mit Haube und Laterne. */
const kircheNodes = (c: WorldCam, lights: number, t: number): Obj[] => {
	const out: Obj[] = [];
	const nave: Solid = {id: 'nave', foot: rect(-72, -46, 478, 528), h: 17, color: ZEIL_COLORS.churchStone, roof: '#33304A'};
	const naveObj = solidNode(c, nave, lights, t);
	if (naveObj) out.push(naveObj);
	// Satteldach
	{
		const polys: Poly[] = [];
		const ridge = 28;
		const faces: V3[][] = [
			[[-72, 17, 478], [-59, ridge, 478], [-59, ridge, 528], [-72, 17, 528]],
			[[-46, 17, 478], [-59, ridge, 478], [-59, ridge, 528], [-46, 17, 528]],
			[[-72, 17, 478], [-46, 17, 478], [-59, ridge, 478]],
		];
		for (const f of faces) {
			const info = faceInfo(c, f, [-59, 20, 503]);
			if (!info.vis) continue;
			const p = worldPolygon(c, f);
			if (p) polys.push({...p, fill: shade(f.length === 3 ? ZEIL_COLORS.churchStone : '#3A3552', info.k + 0.1)});
		}
		const depth = worldToCam(c, [-59, 22, 503])[2] - 2;
		out.push({depth, node: <g key="nave-roof">{polys.map((p, k) => <polygon key={k} points={p.d} fill={p.fill} stroke={withAlpha('#C9B4D6', 0.3)} strokeWidth={1} />)}</g>});
	}
	// Turm
	const tower: Solid = {id: 'ktower', foot: rect(-64, -54, 462, 474), h: 40, color: ZEIL_COLORS.churchStone, win: {rows: 4, cols: 2, lit: 0.6, warm: 0.9}, winFaces: 'all'};
	const tw = solidNode(c, tower, lights, t);
	if (tw) out.push(tw);
	// Haube (achteckig, gestaffelt) + Laterne
	{
		const polys: Poly[] = [];
		const levels: [number, number, number][] = [
			[40, 6.2, 44],
			[44, 4.6, 47],
			[47, 2.2, 49],
			[49, 1.6, 52],
		];
		for (const [ya, r, yb] of levels) {
			const ringA = ngon(-59, 468, r + 0.6, 8, Math.PI / 8);
			const ringB = ngon(-59, 468, r * 0.72, 8, Math.PI / 8);
			for (let i = 0; i < 8; i++) {
				const f: V3[] = [[ringA[i][0], ya, ringA[i][1]], [ringA[(i + 1) % 8][0], ya, ringA[(i + 1) % 8][1]], [ringB[(i + 1) % 8][0], yb, ringB[(i + 1) % 8][1]], [ringB[i][0], yb, ringB[i][1]]];
				const info = faceInfo(c, f, [-59, (ya + yb) / 2, 468]);
				if (!info.vis) continue;
				const p = worldPolygon(c, f);
				if (p) polys.push({...p, fill: shade('#3F6A66', info.k + 0.1)});
			}
		}
		const tip0 = projectWorld(c, [-59, 52, 468]);
		const tip1 = projectWorld(c, [-59, 58, 468]);
		const depth = worldToCam(c, [-59, 46, 468])[2] - 1;
		out.push({
			depth,
			node: (
				<g key="haube">
					{polys.map((p, k) => (
						<polygon key={k} points={p.d} fill={p.fill} stroke={withAlpha('#BFE3D8', 0.35)} strokeWidth={0.8} />
					))}
					{tip0 && tip1 ? <line x1={tip0.x} y1={tip0.y} x2={tip1.x} y2={tip1.y} stroke="#E6D29A" strokeWidth={Math.max(1, 0.5 * tip0.scale)} /> : null}
				</g>
			),
		});
	}
	return out;
};

/** Glasfassade mit Trichter (an MyZeil angelehnt): Glasraster + Ringe, die in das Gebäude hineinlaufen. */
const vortexNode = (c: WorldCam, lights: number, t: number): Obj | null => {
	const G = ZEIL_GLASS;
	if (c.x >= G.x) return null;
	const depth = worldToCam(c, [G.x, G.h / 2, (G.z0 + G.z1) / 2])[2] - 0.5;
	const nodes: React.ReactNode[] = [];
	// Glasraster (Pfosten + Riegel)
	for (let k = 0; k <= 24; k++) {
		const z = G.z0 + ((G.z1 - G.z0) * k) / 24;
		const p0 = projectWorld(c, [G.x - 0.05, 0, z]);
		const p1 = projectWorld(c, [G.x - 0.05, G.h, z]);
		if (p0 && p1) nodes.push(<line key={`m${k}`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={withAlpha('#9FD0FF', 0.35)} strokeWidth={Math.max(0.6, 0.12 * p0.scale)} />);
	}
	for (let r = 0; r <= 9; r++) {
		const y = (G.h * r) / 9;
		const p0 = projectWorld(c, [G.x - 0.05, y, G.z0]);
		const p1 = projectWorld(c, [G.x - 0.05, y, G.z1]);
		if (p0 && p1) nodes.push(<line key={`r${r}`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={withAlpha('#9FD0FF', 0.3)} strokeWidth={Math.max(0.6, 0.1 * p0.scale)} />);
	}
	// Lichtreflex, der langsam über die Fassade wandert
	const sweep = ((t / 6) % 160) - 20;
	const refl = worldPolygon(c, [
		[G.x - 0.1, 0, G.z0 + sweep],
		[G.x - 0.1, 0, G.z0 + sweep + 14],
		[G.x - 0.1, G.h, G.z0 + sweep + 30],
		[G.x - 0.1, G.h, G.z0 + sweep + 16],
	]);
	if (refl) nodes.push(<polygon key="refl" points={refl.d} fill={withAlpha('#DFF1FF', 0.08)} />);
	// Trichter-Ringe
	const V = G.vortex;
	const rings = 8;
	const ringPts: {x: number; y: number}[][] = [];
	for (let k = 0; k < rings; k++) {
		const q = k / (rings - 1);
		const r = V.r * (1 - 0.82 * q);
		const x = G.x + 14 * q * q + 0.2;
		const yc = V.y - 6 * q;
		const pts: {x: number; y: number}[] = [];
		for (let i = 0; i <= 28; i++) {
			const a = (i / 28) * Math.PI * 2;
			const p = projectWorld(c, [x, yc + r * Math.sin(a) * 0.82, V.z + r * Math.cos(a) * 1.25]);
			if (p) pts.push({x: p.x, y: p.y});
		}
		ringPts.push(pts);
	}
	ringPts.forEach((pts, k) => {
		if (pts.length < 10) return;
		const d = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
		const q = k / (rings - 1);
		nodes.push(<polygon key={`v${k}`} points={d} fill={withAlpha(q > 0.9 ? '#FFE2A8' : '#0E2A4A', q > 0.9 ? 0.4 + 0.3 * lights : 0.22 + 0.1 * q)} stroke={withAlpha('#BFE4FF', 0.65 - 0.3 * q)} strokeWidth={1.4} />);
	});
	// Speichen
	for (let i = 0; i < 28; i += 2) {
		const line = ringPts.map((pts) => pts[i]).filter(Boolean);
		if (line.length < 3) continue;
		nodes.push(<polyline key={`sp${i}`} points={line.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={withAlpha('#BFE4FF', 0.3)} strokeWidth={1} />);
	}
	return {depth, node: <g key="vortex">{nodes}</g>};
};

/* ------------------------------------------------------------------ Komponente */

export type ZeilWeltProps = {
	camera: WorldCam;
	/** Bildzeit (Frames) für dezentes Fensterlicht und Reflexe. */
	t?: number;
	/** 0–1 Licht in Fenstern und Schaufenstern. */
	lights?: number;
	/** 0–1 Deckkraft der Skyline. */
	skyline?: number;
	/** 0–1 weiches Leuchten über dem Platz an der Hauptwache (Orientierung). */
	glow?: number;
	width?: number;
	height?: number;
};

/** Vollflächige Perspektiv-Welt (Standard 1080 × 1920) inklusive Himmel und Boden. */
export const ZeilWelt: React.FC<ZeilWeltProps> = ({camera: c, t = 0, lights = 1, skyline = 1, glow = 0.4, width = 1080, height = 1920}) => {
	const D2R = Math.PI / 180;
	const f = c.f ?? 1000;
	const horizon = (c.cy ?? 960) - f * Math.tan(c.pitch * D2R);
	const ground: Poly[] = [];
	const addG = (pts: V3[], fill: string) => {
		const p = worldPolygon(c, pts);
		if (p) ground.push({...p, fill});
	};
	addG([[-3000, 0, -1500], [3000, 0, -1500], [3000, 0, 3500], [-3000, 0, 3500]], ZEIL_COLORS.ground);
	// Main (stilisiert: parallel zur Zeil, biegt vor der Skyline nach Südwesten ab – die Hochhäuser stehen nördlich des Flusses)
	{
		const C: V2[] = [[-395, -1500], [-395, 620], [-520, 860], [-760, 1120], [-1100, 1380], [-1600, 1620]];
		const HW = 75;
		for (let k = 0; k < C.length - 1; k++) {
			const [ax, az] = C[k];
			const [bx, bz] = C[k + 1];
			const l = Math.hypot(bx - ax, bz - az) || 1;
			const nx = (-(bz - az) / l) * HW;
			const nz = ((bx - ax) / l) * HW;
			addG([[ax - nx, 0.02, az - nz], [ax + nx, 0.02, az + nz], [bx + nx, 0.02, bz + nz], [bx - nx, 0.02, bz - nz]], '#152C58');
			for (const sgn of [1, -1]) {
				const ex = nx * sgn;
				const ez = nz * sgn;
				addG([[ax + ex * 0.97, 0.03, az + ez * 0.97], [ax + ex, 0.03, az + ez], [bx + ex, 0.03, bz + ez], [bx + ex * 0.97, 0.03, bz + ez * 0.97]], withAlpha('#FFE2A8', 0.32));
			}
		}
	}
	for (let k = 0; k < 9; k++) {
		const z = -400 + k * 110 + random(`mr-z${k}`) * 50;
		const x = -455 + random(`mr-x${k}`) * 100;
		addG([[x, 0.04, z], [x + 14 + random(`mr-w${k}`) * 20, 0.04, z], [x + 14, 0.04, z + 2.5], [x, 0.04, z + 2.5]], withAlpha(k % 3 === 0 ? '#FFE2A8' : '#CFE6FF', 0.28 + 0.12 * Math.sin(t / 20 + k)));
	}
	// Straßennetz neben der Zeil (dunkle Bänder zwischen den Blöcken)
	for (const x of [64, -64, 135, -135]) addG([[x - 4, 0.04, -440], [x + 4, 0.04, -440], [x + 4, 0.04, 395], [x - 4, 0.04, 395]], '#151E3E');
	// Fußgängerzone + Platz
	addG([[-17, 0.05, -430], [17, 0.05, -430], [17, 0.05, 395], [-17, 0.05, 395]], ZEIL_COLORS.pavement);
	addG([[-92, 0.06, 390], [40, 0.06, 390], [40, 0.06, 560], [-92, 0.06, 560]], ZEIL_COLORS.plaza);
	addG([[40, 0.06, 390], [80, 0.06, 390], [80, 0.06, 560], [40, 0.06, 560]], ZEIL_COLORS.plaza);
	// Pflasterfugen quer + Mittelband
	for (let z = -420; z <= 390; z += 12) addG([[-15, 0.08, z], [15, 0.08, z], [15, 0.08, z + 0.35], [-15, 0.08, z + 0.35]], withAlpha(ZEIL_COLORS.paveLine, 0.9));
	addG([[-2.2, 0.09, -430], [2.2, 0.09, -430], [2.2, 0.09, 390], [-2.2, 0.09, 390]], withAlpha('#3A4672', 0.55));
	// Lichtpfützen unter den Laternen
	for (const l of LAMPS) addG(new Array(10).fill(0).map((_, k) => [l[0] + Math.cos((k / 10) * Math.PI * 2) * 5, 0.1, l[2] + Math.sin((k / 10) * Math.PI * 2) * 5] as V3), withAlpha('#FFE2A8', 0.05 + 0.06 * lights));
	// Lichtschein der Schaufenster auf dem Pflaster
	for (const side of [-1, 1]) addG([[side * 17, 0.1, -430], [side * 11, 0.1, -430], [side * 11, 0.1, 395], [side * 17, 0.1, 395]], withAlpha(ZEIL_COLORS.shop, 0.05 + 0.05 * lights));

	const objs: Obj[] = [];
	if (skyline > 0.01) {
		for (const s of ZEIL_TOWERS) {
			const o = solidNode(c, s, lights, t);
			if (o) objs.push({depth: o.depth, node: <g key={`sky-${s.id}`} opacity={skyline}>{o.node}</g>});
		}
	}
	for (const s of CITY) {
		const o = solidNode(c, s, lights, t);
		if (o) objs.push(o);
	}
	const v = vortexNode(c, lights, t);
	if (v) objs.push(v);
	const hw = hauptwacheNode(c, lights);
	if (hw) objs.push(hw);
	objs.push(...kircheNodes(c, lights, t));
	// Bäume
	for (const [i, tr] of TREES.entries()) {
		const pr = projectWorld(c, [tr.x, tr.r + 3.6, tr.z]);
		if (!pr) continue;
		const r = tr.r * pr.scale;
		if (r < 0.5 || pr.x < -r - 40 || pr.x > width + r + 40 || pr.y < -r - 40 || pr.y > height + r + 40) continue;
		const trunk = projectWorld(c, [tr.x, 0, tr.z]);
		const g = Math.round(40 + 34 * tr.tone);
		objs.push({
			depth: pr.depth,
			node: (
				<g key={`t${i}`}>
					{trunk ? <line x1={trunk.x} y1={trunk.y} x2={pr.x} y2={pr.y} stroke="#3A3446" strokeWidth={Math.max(1, 0.45 * pr.scale)} /> : null}
					<ellipse cx={pr.x} cy={pr.y} rx={r} ry={r * 0.86} fill={`rgb(${Math.round(g * 0.42)},${g + 18},${Math.round(g * 0.95)})`} />
					<ellipse cx={pr.x + r * 0.25} cy={pr.y - r * 0.32} rx={r * 0.5} ry={r * 0.36} fill={withAlpha(ZEIL_COLORS.treeHi, 0.18)} />
					<ellipse cx={pr.x - r * 0.3} cy={pr.y + r * 0.3} rx={r * 0.55} ry={r * 0.3} fill={withAlpha(ZEIL_COLORS.shop, 0.06 * lights)} />
				</g>
			),
		});
	}
	// Laternen
	for (const [i, l] of LAMPS.entries()) {
		const top = projectWorld(c, l);
		const foot = projectWorld(c, [l[0], 0, l[2]]);
		if (!top || !foot || top.scale < 0.4) continue;
		objs.push({
			depth: top.depth,
			node: (
				<g key={`l${i}`}>
					<line x1={foot.x} y1={foot.y} x2={top.x} y2={top.y} stroke="#59668C" strokeWidth={Math.max(1, 0.18 * top.scale)} />
					<circle cx={top.x} cy={top.y} r={Math.max(2, 1.6 * top.scale)} fill={withAlpha('#FFE2A8', 0.22)} />
					<circle cx={top.x} cy={top.y} r={Math.max(1, 0.32 * top.scale)} fill="#FFF3D6" />
				</g>
			),
		});
	}
	objs.sort((a, b) => b.depth - a.depth);
	const glowP = projectWorld(c, ZEIL_POINTS.hauptwache);
	const glowR = glowP ? Math.min(1600, 70 * glowP.scale) : 0;
	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="zw-sky" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={ZEIL_COLORS.sky0} />
					<stop offset="0.55" stopColor={ZEIL_COLORS.sky1} />
					<stop offset="0.88" stopColor={ZEIL_COLORS.sky2} />
					<stop offset="1" stopColor="#5C6E9A" />
				</linearGradient>
				<radialGradient id="zw-dusk" cx="0.3" cy="1" r="0.8">
					<stop offset="0" stopColor={withAlpha(ZEIL_COLORS.dusk, 0.42)} />
					<stop offset="0.5" stopColor={withAlpha(ZEIL_COLORS.dusk, 0.12)} />
					<stop offset="1" stopColor={withAlpha(ZEIL_COLORS.dusk, 0)} />
				</radialGradient>
				<radialGradient id="zw-glow">
					<stop offset="0" stopColor={withAlpha('#FFD9A0', 0.45)} />
					<stop offset="0.5" stopColor={withAlpha('#FFD9A0', 0.12)} />
					<stop offset="1" stopColor={withAlpha('#FFD9A0', 0)} />
				</radialGradient>
				<linearGradient id="zw-haze" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#8FB4E8', 0)} />
					<stop offset="1" stopColor={withAlpha('#8FB4E8', 0.2)} />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={width} height={Math.max(0, horizon + 2)} fill="url(#zw-sky)" />
			<rect x={0} y={Math.max(0, horizon - 520)} width={width} height={520} fill="url(#zw-dusk)" />
			{new Array(40).fill(0).map((_, i) => {
				const y = random(`zw-st-y${i}`) * Math.max(0, horizon - 260);
				return <circle key={i} cx={random(`zw-st-x${i}`) * width} cy={y} r={0.8 + random(`zw-st-r${i}`) * 1.4} fill="#FFFFFF" opacity={0.2 + 0.3 * Math.abs(Math.sin(t / 25 + i))} />;
			})}
			<rect x={0} y={horizon - 180} width={width} height={180} fill="url(#zw-haze)" />
			{ground.sort((a, b) => b.depth - a.depth).map((p, i) => <polygon key={`g${i}`} points={p.d} fill={p.fill} />)}
			{glowP && glow > 0 ? <circle cx={glowP.x} cy={glowP.y} r={glowR} fill="url(#zw-glow)" opacity={glow} /> : null}
			{objs.map((o) => o.node)}
		</svg>
	);
};
