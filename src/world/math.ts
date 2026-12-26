/**
 * Frankfurt World 2.0 – Kamera-Projektion und Vektoren (reines TypeScript, in Node testbar).
 *
 * Dieselbe Kamera-Konvention wie die Welten der Folgen #27–#42 (`Waldstadion.tsx`): x nach Osten, y nach oben, z nach Norden, `yaw` 0 = Blick
 * nach Norden, 90 = Osten, −90 = Westen, `pitch` > 0 = nach unten, `f` Brennweite in Pixeln, (`cx`, `cy`) Projektionszentrum im 1080 × 1920-Bild.
 * Neu: `normalizeCam` ergänzt fehlende Werte IMMER mit denselben Vorgaben, die auch die Projektion benutzt – genau das fehlte bisher.
 */

export type V2 = [number, number];
export type V3 = [number, number, number];

export type WorldCam = {x: number; y: number; z: number; pitch: number; yaw?: number; f?: number; cx?: number; cy?: number; roll?: number};
export type FullCam = Required<WorldCam>;

/** Vorgaben der Projektion – einzige Quelle für fehlende Kamerawerte. */
export const CAM_DEFAULTS = {yaw: 0, f: 1000, cx: 540, cy: 960, roll: 0} as const;
export const CAM_CHANNELS = ['x', 'y', 'z', 'pitch', 'yaw', 'f', 'cx', 'cy', 'roll'] as const;
export type CamChannel = (typeof CAM_CHANNELS)[number];

export const normalizeCam = (c: WorldCam): FullCam => ({
	x: c.x,
	y: c.y,
	z: c.z,
	pitch: c.pitch,
	yaw: c.yaw ?? CAM_DEFAULTS.yaw,
	f: c.f ?? CAM_DEFAULTS.f,
	cx: c.cx ?? CAM_DEFAULTS.cx,
	cy: c.cy ?? CAM_DEFAULTS.cy,
	roll: c.roll ?? CAM_DEFAULTS.roll,
});

export const D2R = Math.PI / 180;

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
	const l = len(a) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const smoothstep = (a: number, b: number, x: number) => {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** Weltpunkt → Kamerakoordinaten (x rechts, y oben, z Blicktiefe in Metern). */
export const toCam = (cam: WorldCam, p: V3): V3 => {
	const c = normalizeCam(cam);
	const yaw = c.yaw * D2R;
	const pitch = c.pitch * D2R;
	const dx = p[0] - c.x;
	const dy = p[1] - c.y;
	const dz = p[2] - c.z;
	const x1 = dx * Math.cos(yaw) - dz * Math.sin(yaw);
	const z1 = dx * Math.sin(yaw) + dz * Math.cos(yaw);
	return [x1, dy * Math.cos(pitch) + z1 * Math.sin(pitch), -dy * Math.sin(pitch) + z1 * Math.cos(pitch)];
};

export type Projected = {x: number; y: number; scale: number; depth: number};

/** Bildpunkt eines Weltpunkts (null hinter der Kamera) + Maßstab in px pro Meter – für 2D-Beschriftungen über der Welt. */
export const projectPoint = (cam: WorldCam, p: V3, near = 0.5): Projected | null => {
	const c = normalizeCam(cam);
	const q = toCam(c, p);
	if (q[2] < near) return null;
	const sx = (c.f * q[0]) / q[2];
	const sy = (-c.f * q[1]) / q[2];
	const r = c.roll * D2R;
	return {x: c.cx + sx * Math.cos(r) - sy * Math.sin(r), y: c.cy + sx * Math.sin(r) + sy * Math.cos(r), scale: c.f / q[2], depth: q[2]};
};

/** Blickwinkel (yaw/pitch) von einem Standort auf einen Zielpunkt. */
export const lookAt = (from: V3, to: V3): {yaw: number; pitch: number} => {
	const d = sub(to, from);
	return {yaw: Math.atan2(d[0], d[2]) / D2R, pitch: -Math.atan2(d[1], Math.hypot(d[0], d[2])) / D2R};
};

/** Winkel auf dem kürzesten Weg an `ref` anschließen (−170° → 175° ist 15° weit, nicht 345°). */
export const unwrapAngle = (a: number, ref: number) => {
	const d = (((a - ref) % 360) + 540) % 360 - 180;
	return ref + d;
};

/**
 * Flimmer-Probe (`npm run world:flimmer`): verschiebt nur die nahe Ebene minimal. Der Bildausschnitt bleibt exakt gleich, saubere Flächen liefern
 * identische Pixel – liegen zwei Flächen (fast) auf gleicher Höhe, gewinnt mal die eine, mal die andere und das Bild ändert sich (Z-Fighting).
 */
const tiefenProbe = () => (typeof process !== 'undefined' && process.env?.REMOTION_FLIMMER_PROBE === '1' ? 1.07 : 1);

/** Spaltenweise 4×4-Matrix Welt → Clip-Raum (WebGL) für ein Bild der Größe w × h; exakt dieselbe Projektion wie `projectPoint`. */
export const viewProjection = (cam: WorldCam, w: number, h: number, near: number, far: number): Float32Array => {
	const c = normalizeCam(cam);
	const cy = Math.cos(c.yaw * D2R);
	const sy = Math.sin(c.yaw * D2R);
	const cp = Math.cos(c.pitch * D2R);
	const sp = Math.sin(c.pitch * D2R);
	// Kamerazeilen: right, up, forward (jeweils · (p − c))
	const R: V3 = [cy, 0, -sy];
	const U: V3 = [sy * sp, cp, cy * sp];
	const F: V3 = [sy * cp, -sp, cy * cp];
	const cr = Math.cos(c.roll * D2R);
	const sr = Math.sin(c.roll * D2R);
	const o: V3 = [c.x, c.y, c.z];
	const row = (v: V3): [number, number, number, number] => [v[0], v[1], v[2], -dot(v, o)];
	const r = row(R);
	const u = row(U);
	const f = row(F);
	// Bild: X = cx + f·(r cos + u sin·…)/z ; Y (nach unten) = cy − f·u/z – Rollen dreht im Bild
	const ax = (2 * c.f) / w;
	const ay = (2 * c.f) / h;
	const ox = (2 * c.cx) / w - 1;
	const oy = 1 - (2 * c.cy) / h;
	const nah = near * tiefenProbe();
	const zz = (far + nah) / (far - nah);
	const zw = (-2 * far * nah) / (far - nah);
	const m = new Float32Array(16);
	for (let k = 0; k < 4; k++) {
		const rx = r[k] * cr + u[k] * sr;
		const uy = u[k] * cr - r[k] * sr;
		m[k * 4] = ax * rx + ox * f[k];
		m[k * 4 + 1] = ay * uy + oy * f[k];
		m[k * 4 + 2] = zz * f[k] + (k === 3 ? zw : 0);
		m[k * 4 + 3] = f[k];
	}
	return m;
};

/** Deterministische Pseudozufallszahl 0–1 aus einer Ganzzahl (unabhängig von Remotion, stabil über alle Frames). */
export const hash = (n: number) => {
	let x = (n | 0) ^ 0x9e3779b9;
	x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
	x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
	return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
};
