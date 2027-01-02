/** Zeichenhilfen für die Modelle der Folge #44 (Maße in Metern, x rechts, y oben, z in Blickrichtung). */
import {add, cross, len, mul, norm, sub, type V3} from '../../../world/math.ts';
import {type Farbe, type Look, type Mat, MeshBuilder, type MeshData} from '../../../world/mesh.ts';
import {RM} from './raum.ts';

export type RMat = (typeof RM)[keyof typeof RM];
/** Oberfläche: Farbe, Material, Stärke (Licht/Anteil beleuchteter Felder), Zufallswert 0–255. */
export const L = (farbe: Farbe, mat: RMat = RM.matt, extra = 0, seed = 0): Look => ({farbe, mat: mat as unknown as Mat, extra, seed});
export const einmal = <T>(f: () => T) => {
	let v: T | undefined;
	return () => (v ??= f());
};
export const netz = (f: (b: MeshBuilder) => void): MeshData => {
	const b = new MeshBuilder();
	f(b);
	return b.data();
};

/** Quader aus sechs Flächen mit Oberflächenkoordinaten in Metern. */
export const quader = (b: MeshBuilder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, l: Look, ohne = '') => {
	if (!ohne.includes('s')) b.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], l);
	if (!ohne.includes('n')) b.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], l);
	if (!ohne.includes('w')) b.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], l);
	if (!ohne.includes('o')) b.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], l);
	if (!ohne.includes('t')) b.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], l);
	if (!ohne.includes('u')) b.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], l);
};

/** Rundkörper zwischen zwei Punkten (Rumpf, Fass, Stoffballen, Lichtkegel); v läuft entlang der Achse. */
export const rohr = (b: MeshBuilder, a: V3, c: V3, r0: number, r1: number, l: Look, n = 14, deckel = true) => {
	const d = norm(sub(c, a));
	const s = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d));
	const t = cross(d, s);
	const H = len(sub(c, a));
	const W = Math.PI * 2 * Math.max(r0, r1);
	const base = b.n;
	for (let i = 0; i <= n; i++) {
		const w = (i / n) * Math.PI * 2;
		const nn = add(mul(s, Math.cos(w)), mul(t, Math.sin(w)));
		b.vert(add(a, mul(nn, r0)), nn, l, (W * i) / n, 0, W, H);
		b.vert(add(c, mul(nn, r1)), nn, l, (W * i) / n, H, W, H);
	}
	for (let i = 0; i < n; i++) {
		const k = base + i * 2;
		b.idx.push(k, k + 2, k + 3, k, k + 3, k + 1);
	}
	if (deckel)
		for (const [m, r, nn] of [
			[a, r0, mul(d, -1)],
			[c, r1, d],
		] as [V3, number, V3][]) {
			if (r < 0.02) continue;
			const k = b.vert(m, nn, l, r, r, r * 2, r * 2);
			for (let i = 0; i <= n; i++) {
				const w = (i / n) * Math.PI * 2;
				b.vert(add(m, add(mul(s, Math.cos(w) * r), mul(t, Math.sin(w) * r))), nn, l, r + r * Math.cos(w), r + r * Math.sin(w), r * 2, r * 2);
			}
			for (let i = 1; i <= n; i++) b.idx.push(k, k + i, k + i + 1);
		}
};

export const kugel = (b: MeshBuilder, c: V3, r: number, l: Look, n = 10, sy = 1) => {
	const m = Math.max(5, Math.round(n * 0.7));
	const base = b.n;
	for (let j = 0; j <= m; j++)
		for (let i = 0; i <= n; i++) {
			const p = (j / m) * Math.PI;
			const w = (i / n) * Math.PI * 2;
			const nn: V3 = [Math.sin(p) * Math.cos(w), Math.cos(p), Math.sin(p) * Math.sin(w)];
			b.vert([c[0] + nn[0] * r, c[1] + nn[1] * r * sy, c[2] + nn[2] * r], nn, l, i * 0.1, j * 0.1, 1, 1);
		}
	for (let j = 0; j < m; j++)
		for (let i = 0; i < n; i++) {
			const k = base + j * (n + 1) + i;
			b.idx.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1);
		}
};

/** Bauchiges Fass. */
export const fass = (b: MeshBuilder, x: number, z: number, y: number, r: number, h: number, seed: number) => {
	const h2 = y + h / 2;
	rohr(b, [x, y, z], [x, h2, z], r * 0.84, r, L('#8A5A33', RM.holz, 0, seed), 14);
	rohr(b, [x, h2, z], [x, y + h, z], r, r * 0.84, L('#8A5A33', RM.holz, 0, seed + 3), 14);
	for (const q of [0.14, 0.36, 0.64, 0.86]) rohr(b, [x, y + h * q - 0.02, z], [x, y + h * q + 0.02, z], r * (1.02 - Math.abs(q - 0.5) * 0.3), r * (1.02 - Math.abs(q - 0.5) * 0.3), L('#4A4540', RM.metall), 14, false);
};
/** Offene Holzkiste mit runder Ware. */
export const kiste = (b: MeshBuilder, x: number, z: number, y: number, w: number, farbe: string, seed: number) => {
	const h = w * 0.42;
	quader(b, x - w / 2, x + w / 2, y, y + h, z - w * 0.36, z + w * 0.36, L('#A2703F', RM.holz, 0, seed), 't');
	for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kugel(b, [x - w * 0.36 + i * w * 0.24, y + h + 0.01 * ((i * 7 + j * 3) % 4), z - w * 0.22 + j * w * 0.22], w * 0.125, L(farbe, RM.matt, 0, i), 7);
};
/** Neutrale, gesichtslose Figur als Größenreferenz. */
export const figur = (b: MeshBuilder, x: number, z: number, h: number, kleid: string, umhang: string, dreh = 0) => {
	const dx = Math.sin(dreh) * 0.12;
	rohr(b, [x, 0, z], [x, h * 0.5, z], h * 0.17, h * 0.115, L(kleid), 12);
	rohr(b, [x, h * 0.48, z], [x + dx * 0.3, h * 0.82, z], h * 0.125, h * 0.085, L(umhang), 12);
	rohr(b, [x - h * 0.13, h * 0.78, z], [x - h * 0.15 + dx, h * 0.5, z - h * 0.05], h * 0.035, h * 0.03, L(umhang), 8);
	rohr(b, [x + h * 0.13, h * 0.78, z], [x + h * 0.15 + dx, h * 0.52, z - h * 0.07], h * 0.035, h * 0.03, L(umhang), 8);
	kugel(b, [x + dx * 0.3, h * 0.91, z], h * 0.072, L('#D9A47C'), 10, 1.12);
	kugel(b, [x + dx * 0.3, h * 0.945, z + 0.015], h * 0.08, L(kleid), 10, 0.8);
};

/** Ellipse als Punktfolge (gegen den Uhrzeigersinn von oben). */
export const ellipse = (a: number, bb: number, y: number, n = 72): V3[] => new Array(n).fill(0).map((_, i) => [a * Math.cos((i / n) * Math.PI * 2), y, bb * Math.sin((i / n) * Math.PI * 2)] as V3);
/** Flacher oder stehender Ringabschnitt aus Vierecken: innen r0, außen r1, Winkel in rad, `pt` bildet (Winkel, Radius, Tiefe) in den Raum ab. */
export const ringstueck = (b: MeshBuilder, r0: number, r1: number, von: number, bis: number, tiefe: number, l: Look, pt: (w: number, r: number, d: number) => V3, n = 48) => {
	const k = Math.max(1, Math.ceil((n * Math.abs(bis - von)) / (Math.PI * 2)));
	for (let i = 0; i < k; i++) {
		const w0 = von + ((bis - von) * i) / k;
		const w1 = von + ((bis - von) * (i + 1)) / k;
		b.quad(pt(w0, r0, 0), pt(w1, r0, 0), pt(w1, r1, 0), pt(w0, r1, 0), l);
		if (tiefe > 0) {
			b.quad(pt(w0, r1, 0), pt(w1, r1, 0), pt(w1, r1, tiefe), pt(w0, r1, tiefe), l);
			b.quad(pt(w0, r0, tiefe), pt(w1, r0, tiefe), pt(w1, r0, 0), pt(w0, r0, 0), l);
		}
	}
	if (tiefe > 0 && Math.abs(bis - von) < 6.28)
		for (const w of [von, bis]) b.quad(pt(w, r0, 0), pt(w, r1, 0), pt(w, r1, tiefe), pt(w, r0, tiefe), l);
};
