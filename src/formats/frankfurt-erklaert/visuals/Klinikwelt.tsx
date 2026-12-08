import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from './Waldstadion';

/**
 * Symbolische Klinikwelt als echte Perspektiv-Welt in SVG – wiederverwendbar (ab #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“).
 *
 * Welt in Metern (wie `Waldstadion`): x nach rechts, y nach oben, z vom Betrachter weg. Campusmitte = (0, 0, 0).
 * - Klinik: modernes Mehrflügel-Gebäude in U-Form – Bettenhaus (hinten, 50 m), zwei Seitenflügel, flacher Eingangspavillon mit Vordach,
 *   Glasfassaden mit beleuchteten Fensterreihen, neutrales Medizin-Symbol (weißes Plus auf Petrol, KEIN Rotes Kreuz – geschütztes Zeichen),
 *   Grünflächen mit Bäumen, Wege, Laternen, ein neutraler Rettungswagen OHNE Beschriftung und OHNE Blaulicht (geparkt, kein Notfall).
 * - Umgebung: der Main als Band hinter dem Campus, dahinter eine stilisierte, generische Hochhaus-Skyline (keine Nachbauten, keine Logos).
 * - Kein echtes Krankenhaus, keine Personen, keine Notfallszene. Im Bild immer als „SYMBOLISCHE DARSTELLUNG“ kennzeichnen.
 * - `klinikPoint` liefert Bildpunkte für 2D-Beschriftungen über der Welt (Beschriftungen nie im 3D-Kontext).
 */

type V3 = [number, number, number];
type Poly = {d: string; depth: number; fill: string; stroke?: string; sw?: number; o?: number};

export const KLINIK_COLORS = {
	petrol: '#2BB3B1',
	medBlue: '#5AB0FF',
	facade: '#1A3B58',
	glass: '#14324E',
	windowCool: '#D6F0FF',
	windowWarm: '#FFE2A8',
	windowOff: '#0F2236',
	lawn: '#123A33',
	ground: '#0B1630',
	road: '#1E2344',
	river: '#163A72',
} as const;

const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * k)));
	const g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * k)));
	const b = Math.max(0, Math.min(255, Math.round((n & 255) * k)));
	return `rgb(${r},${g},${b})`;
};

type Win = {rows: number; cols: number; lit: number; inset?: number; warm?: number; band?: number};
type Box = {id: string; x0: number; x1: number; z0: number; z1: number; y0?: number; h: number; color: string; win?: Win; sideWin?: Win; roof?: string};

/** Gebäude des Campus (Meter). */
export const KLINIK = {
	tower: {id: 'tower', x0: -50, x1: 50, z0: 40, z1: 64, h: 50, color: KLINIK_COLORS.facade, win: {rows: 13, cols: 20, lit: 0.62, warm: 0.22}, sideWin: {rows: 13, cols: 5, lit: 0.5, warm: 0.2}, roof: '#243F5E'},
	wingL: {id: 'wingL', x0: -104, x1: -52, z0: -6, z1: 40, h: 26, color: '#1C4160', win: {rows: 6, cols: 10, lit: 0.55, warm: 0.3}, sideWin: {rows: 6, cols: 9, lit: 0.45, warm: 0.3}, roof: '#28476A'},
	wingR: {id: 'wingR', x0: 52, x1: 104, z0: -6, z1: 40, h: 26, color: '#1C4160', win: {rows: 6, cols: 10, lit: 0.55, warm: 0.3}, sideWin: {rows: 6, cols: 9, lit: 0.45, warm: 0.3}, roof: '#28476A'},
	pavilion: {id: 'pavilion', x0: -46, x1: 46, z0: -14, z1: 30, h: 11, color: '#1E4A66', win: {rows: 2, cols: 16, lit: 0.85, warm: 0.55, band: 0.7}, sideWin: {rows: 2, cols: 8, lit: 0.7, warm: 0.5, band: 0.7}, roof: '#2C5274'},
} satisfies Record<string, Box>;

/** Eingang (Vordach-Mitte), Bettenhaus-Front, Rettungswagen, Dach – für Beschriftungen. */
export const KLINIK_POINTS = {
	eingang: [0, 8, -26] as V3,
	turm: [0, 54, 40] as V3,
	symbol: [0, 42, 39.4] as V3,
	rtw: [21, 3.4, -28.6] as V3,
	campus: [0, 20, 20] as V3,
	main: [0, 0, 760] as V3,
	skyline: [0, 160, 1500] as V3,
};

/** Kameras: Totale mit Skyline, Anflug, Nähe, Titelbild (leicht seitlich). */
export const KLINIK_CAMS = {
	skyline: {x: 0, y: 150, z: -620, pitch: 7, yaw: 0, f: 1050, cy: 1080} as WorldCam,
	wide: {x: 0, y: 110, z: -360, pitch: 11, yaw: 0, f: 1000, cy: 1000} as WorldCam,
	approach: {x: 20, y: 60, z: -200, pitch: 10, yaw: -4, f: 980, cy: 980} as WorldCam,
	close: {x: 30, y: 34, z: -130, pitch: 6, yaw: -9, f: 960, cy: 1020} as WorldCam,
	cover: {x: 70, y: 70, z: -260, pitch: 9, yaw: -12, f: 1000, cy: 1180} as WorldCam,
	low: {x: -40, y: 16, z: -110, pitch: -2, yaw: 12, f: 900, cy: 980} as WorldCam,
};

export const klinikPoint = (c: WorldCam, key: keyof typeof KLINIK_POINTS) => projectWorld(c, KLINIK_POINTS[key]);

/** Generische Hochhaus-Skyline hinter dem Main (stilisiert, keine Nachbauten). */
const SKYLINE: (Box & {top?: 'flat' | 'pyramid' | 'spire'})[] = [
	{id: 's1', x0: -620, x1: -560, z0: 1400, z1: 1450, h: 170, color: '#1A2552', top: 'flat'},
	{id: 's2', x0: -520, x1: -470, z0: 1300, z1: 1350, h: 230, color: '#1D2A5E', top: 'pyramid'},
	{id: 's3', x0: -420, x1: -355, z0: 1460, z1: 1520, h: 205, color: '#18234E', top: 'flat'},
	{id: 's4', x0: -300, x1: -240, z0: 1320, z1: 1370, h: 300, color: '#1F2D66', top: 'spire'},
	{id: 's5', x0: -200, x1: -150, z0: 1430, z1: 1480, h: 250, color: '#1A2758', top: 'flat'},
	{id: 's6', x0: -110, x1: -40, z0: 1340, z1: 1395, h: 270, color: '#22306A', top: 'pyramid'},
	{id: 's7', x0: 0, x1: 55, z0: 1470, z1: 1520, h: 190, color: '#18234E', top: 'flat'},
	{id: 's8', x0: 90, x1: 150, z0: 1310, z1: 1360, h: 320, color: '#22326E', top: 'spire'},
	{id: 's9', x0: 190, x1: 250, z0: 1420, z1: 1470, h: 240, color: '#1C2960', top: 'flat'},
	{id: 's10', x0: 290, x1: 335, z0: 1350, z1: 1395, h: 205, color: '#1A2758', top: 'pyramid'},
	{id: 's11', x0: 380, x1: 450, z0: 1450, z1: 1505, h: 260, color: '#1F2C64', top: 'flat'},
	{id: 's12', x0: 500, x1: 555, z0: 1330, z1: 1380, h: 180, color: '#18234E', top: 'flat'},
	{id: 's13', x0: 600, x1: 650, z0: 1420, z1: 1470, h: 150, color: '#1A2552', top: 'flat'},
	{id: 's14', x0: -760, x1: -700, z0: 1350, z1: 1400, h: 130, color: '#17214A', top: 'flat'},
	{id: 's15', x0: 700, x1: 770, z0: 1370, z1: 1420, h: 140, color: '#17214A', top: 'flat'},
];

/** Bäume auf den Grünflächen (deterministisch). */
const TREES: {x: number; z: number; r: number; tone: number}[] = (() => {
	const out: {x: number; z: number; r: number; tone: number}[] = [];
	const row = (x0: number, x1: number, z: number, n: number, tag: string) => {
		for (let i = 0; i < n; i++) out.push({x: x0 + ((x1 - x0) * (i + 0.5)) / n + (random(`${tag}-x${i}`) - 0.5) * 4, z: z + (random(`${tag}-z${i}`) - 0.5) * 5, r: 3.4 + random(`${tag}-r${i}`) * 1.8, tone: random(`${tag}-t${i}`)});
	};
	row(-150, -60, -48, 7, 'tl');
	row(60, 150, -48, 7, 'tr');
	row(-150, -118, 10, 3, 'sl');
	row(118, 150, 10, 3, 'sr');
	row(-150, -120, 70, 3, 'bl');
	row(120, 150, 70, 3, 'br');
	row(-220, 220, 160, 16, 'back');
	row(-260, -60, -118, 9, 'fl');
	row(60, 260, -118, 9, 'fr');
	row(-330, 330, -165, 22, 'ff');
	return out;
})();

const LAMPS: V3[] = [...[-70, -42, 42, 70].map((x) => [x, 6, -40] as V3), ...[-210, -150, -90, 90, 150, 210].map((x) => [x, 7, -100] as V3)];

/** Sichtbare Seiten eines Quaders (konvex → keine Überlappung innerhalb des Quaders). */
const boxPolys = (c: WorldCam, b: Box, lights: number, t: number): Poly[] => {
	const y0 = b.y0 ?? 0;
	const y1 = y0 + b.h;
	const out: Poly[] = [];
	const add = (pts: V3[], fill: string, extra: Partial<Poly> = {}) => {
		const p = worldPolygon(c, pts);
		if (p) out.push({...p, fill, ...extra});
	};
	type Face = {o: V3; u: V3; v: V3; color: string; win?: Win; key: string};
	const faces: Face[] = [];
	if (c.z < b.z0) faces.push({o: [b.x0, y0, b.z0], u: [b.x1 - b.x0, 0, 0], v: [0, b.h, 0], color: b.color, win: b.win, key: 'f'});
	if (c.z > b.z1) faces.push({o: [b.x1, y0, b.z1], u: [b.x0 - b.x1, 0, 0], v: [0, b.h, 0], color: shade(b.color, 0.7), win: b.win, key: 'b'});
	if (c.x < b.x0) faces.push({o: [b.x0, y0, b.z1], u: [0, 0, b.z0 - b.z1], v: [0, b.h, 0], color: shade(b.color, 0.78), win: b.sideWin, key: 'l'});
	if (c.x > b.x1) faces.push({o: [b.x1, y0, b.z0], u: [0, 0, b.z1 - b.z0], v: [0, b.h, 0], color: shade(b.color, 0.78), win: b.sideWin, key: 'r'});
	for (const f of faces) {
		const P = (a: number, k: number): V3 => [f.o[0] + f.u[0] * a + f.v[0] * k, f.o[1] + f.u[1] * a + f.v[1] * k, f.o[2] + f.u[2] * a + f.v[2] * k];
		add([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], f.color, {stroke: withAlpha('#9CC8FF', 0.25), sw: 1});
		const w = f.win;
		if (!w) continue;
		const inset = w.inset ?? 0.18;
		const band = w.band ?? 0.55;
		for (let r = 0; r < w.rows; r++) {
			for (let k = 0; k < w.cols; k++) {
				const seed = `${b.id}-${f.key}-${r}-${k}`;
				const on = random(seed) < w.lit;
				const warm = random(`${seed}-w`) < (w.warm ?? 0.2);
				const a0 = (k + inset) / w.cols;
				const a1 = (k + 1 - inset) / w.cols;
				const v0 = (r + (1 - band) / 2) / (w.rows + 0.4) + 0.02;
				const v1 = (r + 1 - (1 - band) / 2) / (w.rows + 0.4) + 0.02;
				const flick = on ? 0.82 + 0.18 * Math.sin(t / 40 + random(`${seed}-p`) * 6) : 1;
				const fill = on ? withAlpha(warm ? KLINIK_COLORS.windowWarm : KLINIK_COLORS.windowCool, (0.55 + 0.4 * lights) * flick) : KLINIK_COLORS.windowOff;
				add([P(a0, v0), P(a1, v0), P(a1, v1), P(a0, v1)], fill);
			}
		}
	}
	if (c.y > y1) add([[b.x0, y1, b.z0], [b.x1, y1, b.z0], [b.x1, y1, b.z1], [b.x0, y1, b.z1]], b.roof ?? shade(b.color, 1.25), {stroke: withAlpha('#9CC8FF', 0.3), sw: 1.2});
	return out;
};

/** Ferne Hochhäuser: Flächen + Fensterspalten als gestrichelte Linien (günstig, perspektivisch skaliert). */
const towerNode = (c: WorldCam, b: (typeof SKYLINE)[number], lights: number, t: number): React.ReactNode | null => {
	const polys: Poly[] = [];
	const y1 = b.h;
	const add = (pts: V3[], fill: string) => {
		const p = worldPolygon(c, pts);
		if (p) polys.push({...p, fill});
	};
	add([[b.x0, 0, b.z0], [b.x1, 0, b.z0], [b.x1, y1, b.z0], [b.x0, y1, b.z0]], b.color);
	if (c.x < b.x0) add([[b.x0, 0, b.z1], [b.x0, 0, b.z0], [b.x0, y1, b.z0], [b.x0, y1, b.z1]], shade(b.color, 0.75));
	if (c.x > b.x1) add([[b.x1, 0, b.z0], [b.x1, 0, b.z1], [b.x1, y1, b.z1], [b.x1, y1, b.z0]], shade(b.color, 0.75));
	const cx = (b.x0 + b.x1) / 2;
	const cz = (b.z0 + b.z1) / 2;
	if (b.top === 'pyramid') add([[b.x0, y1, b.z0], [b.x1, y1, b.z0], [cx, y1 + 34, cz]], shade(b.color, 1.3));
	const top = projectWorld(c, [cx, y1 + (b.top === 'spire' ? 50 : b.top === 'pyramid' ? 34 : 2), b.z0]);
	const mid = projectWorld(c, [cx, y1 / 2, b.z0]);
	if (!mid) return null;
	const s = mid.scale;
	const lines: React.ReactNode[] = [];
	const cols = 4;
	for (let k = 0; k < cols; k++) {
		const x = b.x0 + ((b.x1 - b.x0) * (k + 0.5)) / cols;
		const p0 = projectWorld(c, [x, 6, b.z0 - 0.5]);
		const p1 = projectWorld(c, [x, y1 - 6, b.z0 - 0.5]);
		if (!p0 || !p1) continue;
		const dash = Math.max(1.2, 3.2 * s);
		lines.push(<line key={k} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={random(`${b.id}-c${k}`) < 0.3 ? KLINIK_COLORS.windowWarm : '#BFD9FF'} strokeOpacity={(0.32 + 0.3 * lights) * (0.85 + 0.15 * Math.sin(t / 30 + k))} strokeWidth={Math.max(1, 4.5 * s)} strokeDasharray={`${dash} ${dash * 1.3}`} />);
	}
	return (
		<g>
			{polys.sort((a, b2) => b2.depth - a.depth).map((p, i) => <polygon key={i} points={p.d} fill={p.fill} />)}
			{lines}
			{b.top === 'spire' && top ? <line x1={top.x} y1={top.y} x2={top.x} y2={top.y + 50 * s} stroke="#9FB6E8" strokeWidth={Math.max(1, 2.5 * s)} /> : null}
			{top ? <circle cx={top.x} cy={top.y} r={Math.max(1.6, 3 * s)} fill="#FF6B6B" opacity={0.45 + 0.4 * (Math.sin(t / 12 + cx) > 0 ? 1 : 0.3)} /> : null}
		</g>
	);
};

export type KlinikweltProps = {
	camera: WorldCam;
	/** Bildzeit (Frames) für dezentes Fensterlicht und Wasser. */
	t?: number;
	/** 0–1 Fensterlicht. */
	lights?: number;
	/** 0–1 Deckkraft der Skyline (z. B. ausblenden für Nahaufnahmen). */
	skyline?: number;
	/** 0–1 Hervorhebung der Klinik (weiches Leuchten hinter dem Bettenhaus). */
	glow?: number;
	/** Medizin-Symbol am Bettenhaus anzeigen. */
	symbol?: boolean;
	width?: number;
	height?: number;
};

/** Vollflächige Perspektiv-Welt (Standard 1080 × 1920) inklusive Himmel und Boden. */
export const Klinikwelt: React.FC<KlinikweltProps> = ({camera: c, t = 0, lights = 1, skyline = 1, glow = 0.5, symbol = true, width = 1080, height = 1920}) => {
	const D2R = Math.PI / 180;
	const f = c.f ?? 1000;
	const horizon = (c.cy ?? 960) - f * Math.tan(c.pitch * D2R);
	const ground: Poly[] = [];
	const addG = (pts: V3[], fill: string, extra: Partial<Poly> = {}) => {
		const p = worldPolygon(c, pts);
		if (p) ground.push({...p, fill, ...extra});
	};
	// Boden, Main, Ufer
	addG([[-4000, 0, -2000], [4000, 0, -2000], [4000, 0, 4000], [-4000, 0, 4000]], KLINIK_COLORS.ground);
	addG([[-4000, 0.1, 700], [4000, 0.1, 700], [4000, 0.1, 830], [-4000, 0.1, 830]], KLINIK_COLORS.river);
	for (let k = 0; k < 9; k++) {
		const zz = 712 + k * 13;
		const xx = -900 + random(`kw-rv-${k}`) * 1800 + Math.sin(t / 22 + k) * 30;
		addG([[xx - 140, 0.2, zz], [xx + 140, 0.2, zz], [xx + 140, 0.2, zz + 3], [xx - 140, 0.2, zz + 3]], withAlpha('#BFD9FF', 0.16));
	}
	// Grünflächen, Straße, Parkplatz, Weg
	addG([[-170, 0.2, -70], [-56, 0.2, -70], [-56, 0.2, 110], [-170, 0.2, 110]], KLINIK_COLORS.lawn);
	addG([[56, 0.2, -70], [170, 0.2, -70], [170, 0.2, 110], [56, 0.2, 110]], KLINIK_COLORS.lawn);
	addG([[-240, 0.2, 120], [240, 0.2, 120], [240, 0.2, 220], [-240, 0.2, 220]], '#0F3029');
	addG([[-400, 0.3, -96], [400, 0.3, -96], [400, 0.3, -80], [-400, 0.3, -80]], KLINIK_COLORS.road);
	for (let k = -12; k <= 12; k++) addG([[k * 30 - 6, 0.4, -88.5], [k * 30 + 6, 0.4, -88.5], [k * 30 + 6, 0.4, -87.5], [k * 30 - 6, 0.4, -87.5]], withAlpha('#FFFFFF', 0.25));
	addG([[-50, 0.3, -80], [50, 0.3, -80], [50, 0.3, -14], [-50, 0.3, -14]], '#1A2546');
	addG([[-6, 0.4, -80], [6, 0.4, -80], [6, 0.4, -34], [-6, 0.4, -34]], '#2B3A63');
	addG([[-26, 0.4, -36], [26, 0.4, -36], [26, 0.4, -14], [-26, 0.4, -14]], withAlpha('#FFE2A8', 0.12 + 0.1 * lights));
	addG([[-400, 0.2, -150], [400, 0.2, -150], [400, 0.2, -100], [-400, 0.2, -100]], '#0F2E2A');
	addG([[-400, 0.3, -220], [400, 0.3, -220], [400, 0.3, -178], [-400, 0.3, -178]], '#161C3C');
	for (const l of LAMPS) addG(new Array(10).fill(0).map((_, k) => [l[0] + Math.cos((k / 10) * Math.PI * 2) * 9, 0.45, l[2] + Math.sin((k / 10) * Math.PI * 2) * 7] as V3), withAlpha('#FFE2A8', 0.09 + 0.07 * lights));
	for (let k = 0; k < 6; k++) addG([[-5 + k * 2, 0.45, -96], [-4 + k * 2, 0.45, -96], [-4 + k * 2, 0.45, -80], [-5 + k * 2, 0.45, -80]], withAlpha('#FFFFFF', 0.28));
	for (let k = 0; k < 5; k++) addG([[30 + k * 3.2, 0.4, -40], [30.3 + k * 3.2, 0.4, -40], [30.3 + k * 3.2, 0.4, -34], [30 + k * 3.2, 0.4, -34]], withAlpha('#FFFFFF', 0.3));
	// Objekte nach Tiefe
	type Obj = {depth: number; node: React.ReactNode};
	const objs: Obj[] = [];
	if (skyline > 0.01) {
		for (const s of SKYLINE) {
			const depth = worldToCam(c, [(s.x0 + s.x1) / 2, s.h / 2, s.z0])[2];
			if (depth < 10) continue;
			const node = towerNode(c, s, lights, t);
			if (node) objs.push({depth, node: <g key={s.id} opacity={skyline}>{node}</g>});
		}
	}
	for (const b of Object.values(KLINIK)) {
		const depth = worldToCam(c, [(b.x0 + b.x1) / 2, b.h / 2, (b.z0 + b.z1) / 2])[2];
		const ps = boxPolys(c, b, lights, t);
		objs.push({depth, node: <g key={b.id}>{ps.map((p, i) => <polygon key={i} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />)}</g>});
	}
	// Dachaufbauten Bettenhaus
	for (const [i, rb] of [{x0: -30, x1: -12, z0: 46, z1: 58, h: 5}, {x0: 8, x1: 22, z0: 44, z1: 54, h: 4}].entries()) {
		const b: Box = {id: `roof${i}`, ...rb, y0: 50, color: '#2A4566', roof: '#35547A'};
		const depth = worldToCam(c, [(b.x0 + b.x1) / 2, 52, (b.z0 + b.z1) / 2])[2] - 1;
		const ps = boxPolys(c, b, lights, t);
		objs.push({depth, node: <g key={b.id}>{ps.map((p, k) => <polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} />)}</g>});
	}
	// Vordach mit Stützen
	{
		const parts: Box[] = [
			{id: 'canopy', x0: -26, x1: 26, z0: -36, z1: -14, y0: 6.6, h: 0.8, color: '#C9D8EA', roof: '#DDE8F5'},
			...[-22, 22].flatMap((x) => [-34, -20].map((z) => ({id: `col${x}${z}`, x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4, h: 6.6, color: '#9FB3CC'}))),
		];
		const depth = worldToCam(c, [0, 4, -25])[2];
		const ps = parts.flatMap((b) => boxPolys(c, b, lights, t)).sort((a, b) => b.depth - a.depth);
		objs.push({depth, node: <g key="canopy">{ps.map((p, k) => <polygon key={k} points={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} />)}</g>});
	}
	// Rettungswagen (neutral, ohne Beschriftung, ohne Blaulicht)
	{
		const body: Box = {id: 'rtw', x0: 19, x1: 25.5, z0: -29.8, z1: -27.4, y0: 0.5, h: 2.7, color: '#E9EEF5', roof: '#F4F7FB'};
		const cab: Box = {id: 'rtwcab', x0: 16.8, x1: 19, z0: -29.7, z1: -27.5, y0: 0.5, h: 1.9, color: '#DCE3EC', roof: '#EEF2F7'};
		const ps = [...boxPolys(c, body, lights, t), ...boxPolys(c, cab, lights, t)].sort((a, b) => b.depth - a.depth);
		const stripe = worldPolygon(c, [[16.8, 1.25, -29.85], [25.5, 1.25, -29.85], [25.5, 1.65, -29.85], [16.8, 1.65, -29.85]]);
		const shield = c.x < 16.8 ? worldPolygon(c, [[16.75, 1.5, -29.5], [16.75, 1.5, -27.7], [16.75, 2.3, -27.8], [16.75, 2.3, -29.4]]) : null;
		const sideWin = worldPolygon(c, [[17.2, 1.6, -29.82], [18.7, 1.6, -29.82], [18.7, 2.25, -29.82], [17.2, 2.25, -29.82]]);
		const wheels = [17.8, 24].map((x) => projectWorld(c, [x, 0.45, -29.9])).filter(Boolean) as {x: number; y: number; scale: number}[];
		const depth = worldToCam(c, [21, 1.5, -28.6])[2];
		objs.push({
			depth,
			node: (
				<g key="rtw">
					{ps.map((p, k) => <polygon key={k} points={p.d} fill={p.fill} stroke={withAlpha('#7A8CA8', 0.6)} strokeWidth={0.8} />)}
					{c.z < -29.8 && stripe ? <polygon points={stripe.d} fill={KLINIK_COLORS.petrol} /> : null}
					{c.z < -29.8 && sideWin ? <polygon points={sideWin.d} fill="#1B2A44" /> : null}
					{shield ? <polygon points={shield.d} fill="#1B2A44" /> : null}
					{wheels.map((w, k) => <ellipse key={k} cx={w.x} cy={w.y} rx={0.5 * w.scale} ry={0.45 * w.scale} fill="#0B0E1C" />)}
				</g>
			),
		});
	}
	// Bäume
	for (const [i, tr] of TREES.entries()) {
		const pr = projectWorld(c, [tr.x, tr.r + 1.6, tr.z]);
		if (!pr) continue;
		const r = tr.r * pr.scale;
		if (r < 0.6 || pr.x < -r - 40 || pr.x > width + r + 40 || pr.y < -r - 40 || pr.y > height + r + 40) continue;
		const trunk = projectWorld(c, [tr.x, 0, tr.z]);
		const g = Math.round(46 + 40 * tr.tone);
		objs.push({
			depth: pr.depth,
			node: (
				<g key={`t${i}`}>
					{trunk ? <line x1={trunk.x} y1={trunk.y} x2={pr.x} y2={pr.y} stroke="#2A2234" strokeWidth={Math.max(1, 0.5 * pr.scale)} /> : null}
					<ellipse cx={pr.x} cy={pr.y} rx={r} ry={r * 0.92} fill={`rgb(${Math.round(g * 0.32)},${g + 20},${Math.round(g * 0.82)})`} />
					<ellipse cx={pr.x - r * 0.28} cy={pr.y - r * 0.3} rx={r * 0.48} ry={r * 0.38} fill={withAlpha('#8FD1B4', 0.2)} />
				</g>
			),
		});
	}
	// Laternen
	for (const [i, l] of LAMPS.entries()) {
		const top = projectWorld(c, l);
		const foot = projectWorld(c, [l[0], 0, l[2]]);
		if (!top || !foot) continue;
		objs.push({
			depth: top.depth,
			node: (
				<g key={`l${i}`}>
					<line x1={foot.x} y1={foot.y} x2={top.x} y2={top.y} stroke="#5D6A8E" strokeWidth={Math.max(1, 0.25 * top.scale)} />
					<circle cx={top.x} cy={top.y} r={Math.max(2, 2.8 * top.scale)} fill={withAlpha('#FFE2A8', 0.25)} />
					<circle cx={top.x} cy={top.y} r={Math.max(1, 0.5 * top.scale)} fill="#FFF3D6" />
				</g>
			),
		});
	}
	objs.sort((a, b) => b.depth - a.depth);
	// Medizin-Symbol (Plus auf Petrol) an der Bettenhaus-Front
	const sym = symbol && c.z < KLINIK.tower.z0 ? {
		panel: worldPolygon(c, [[-6, 37, 39.5], [6, 37, 39.5], [6, 49, 39.5], [-6, 49, 39.5]]),
		h: worldPolygon(c, [[-4, 41.8, 39.3], [4, 41.8, 39.3], [4, 44.2, 39.3], [-4, 44.2, 39.3]]),
		v: worldPolygon(c, [[-1.2, 39, 39.3], [1.2, 39, 39.3], [1.2, 47, 39.3], [-1.2, 47, 39.3]]),
	} : null;
	const glowP = projectWorld(c, [0, 30, 40]);
	const glowR = glowP ? Math.min(1800, 170 * glowP.scale) : 0;
	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="kw-sky" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#090C2A" />
					<stop offset="0.7" stopColor="#172A5C" />
					<stop offset="1" stopColor="#235A7A" />
				</linearGradient>
				<radialGradient id="kw-glow">
					<stop offset="0" stopColor={withAlpha(KLINIK_COLORS.petrol, 0.5)} />
					<stop offset="0.5" stopColor={withAlpha(KLINIK_COLORS.medBlue, 0.14)} />
					<stop offset="1" stopColor={withAlpha(KLINIK_COLORS.medBlue, 0)} />
				</radialGradient>
				<linearGradient id="kw-haze" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#5AB0FF', 0)} />
					<stop offset="1" stopColor={withAlpha('#5AB0FF', 0.22)} />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={width} height={Math.max(0, horizon + 2)} fill="url(#kw-sky)" />
			{new Array(46).fill(0).map((_, i) => {
				const y = random(`kw-st-y${i}`) * Math.max(0, horizon - 120);
				return <circle key={i} cx={random(`kw-st-x${i}`) * width} cy={y} r={0.8 + random(`kw-st-r${i}`) * 1.6} fill="#FFFFFF" opacity={0.25 + 0.35 * Math.abs(Math.sin(t / 25 + i))} />;
			})}
			<rect x={0} y={horizon - 160} width={width} height={160} fill="url(#kw-haze)" />
			{ground.sort((a, b) => b.depth - a.depth).map((p, i) => <polygon key={`g${i}`} points={p.d} fill={p.fill} />)}
			{glowP && glow > 0 ? <circle cx={glowP.x} cy={glowP.y} r={glowR} fill="url(#kw-glow)" opacity={glow} /> : null}
			{objs.map((o) => o.node)}
			{sym && sym.panel && sym.h && sym.v ? (
				<g>
					<polygon points={sym.panel.d} fill={KLINIK_COLORS.petrol} stroke="#BFF5F2" strokeWidth={1.5} />
					<polygon points={sym.h.d} fill="#FFFFFF" />
					<polygon points={sym.v.d} fill="#FFFFFF" />
				</g>
			) : null}
		</svg>
	);
};
