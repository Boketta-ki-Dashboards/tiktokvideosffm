/** Gemeinsame Kulissenteile der Folge: Häuserzeilen, Bäume, Bank, Laterne. Neutral, ohne Schriftzüge und Marken. */
import {hash, type V3} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {kugel, L, quader, RM, rohr} from './raum.ts';

/** Hausfassade in der x-Ebene (Blick auf die −z-Seite): Erdgeschoss mit Schaufenstern, darüber Fensterraster. */
export const haus = (b: MeshBuilder, x0: number, x1: number, z: number, h: number, farbe: string, seed: number, laden = true, tief = 8) => {
	quader(b, x0, x1, 0, h, z, z + tief, L(farbe, RM.putz, 0, seed));
	quader(b, x0 - 0.1, x1 + 0.1, h, h + 0.3, z - 0.18, z + tief, L('#5A6076'));
	const n = Math.max(2, Math.round((x1 - x0) / 1.9));
	const w = (x1 - x0) / n;
	for (let y = laden ? 4.6 : 1; y < h - 1.9; y += 3)
		for (let i = 0; i < n; i++) {
			const a = x0 + i * w + w * 0.22;
			const an = hash(seed * 31 + i * 7 + Math.round(y) * 13);
			quader(b, a - 0.1, a + w * 0.56 + 0.1, y - 0.1, y + 1.9, z - 0.05, z, L('#D9D4CA'));
			quader(b, a, a + w * 0.56, y, y + 1.8, z - 0.07, z - 0.05, an > 0.42 ? L(an > 0.75 ? '#FFE2AE' : '#FFC877', RM.licht, 0.02 + an * 0.1) : L('#26324F', RM.metall));
		}
	if (!laden) return;
	const m = Math.max(1, Math.round((x1 - x0) / 4));
	const q = (x1 - x0) / m;
	for (let i = 0; i < m; i++) {
		const a = x0 + i * q + 0.3;
		quader(b, a - 0.12, a + q - 0.48, 0.3, 3.7, z - 0.1, z, L('#2B3350', RM.metall));
		quader(b, a, a + q - 0.6, 0.5, 3.0, z - 0.13, z - 0.1, L(['#FFD89A', '#FFE9C6', '#CFE4FF'][(seed + i) % 3], RM.licht, 0.1));
		quader(b, a - 0.12, a + q - 0.48, 3.12, 3.66, z - 0.22, z - 0.1, L(['#A8324A', '#2F5FA8', '#3D8A6A', '#B8803A'][(seed + i) % 4]));
	}
};
/** Dieselbe Zeile längs der Straße (Fassade zeigt nach ±x). */
export const zeile = (b: MeshBuilder, x: number, seite: 1 | -1, z0: number, z1: number, h: number, farbe: string, seed: number) => {
	quader(b, seite > 0 ? x : x - 8, seite > 0 ? x + 8 : x, 0, h, z0, z1, L(farbe, RM.putz, 0, seed));
	quader(b, seite > 0 ? x - 0.18 : x - 8, seite > 0 ? x + 8 : x + 0.18, h, h + 0.3, z0, z1, L('#5A6076'));
	const f = (a0: number, a1: number, y0: number, y1: number, v: number, d: number, l: ReturnType<typeof L>) => quader(b, Math.min(x - seite * v, x - seite * (v + d)), Math.max(x - seite * v, x - seite * (v + d)), y0, y1, a0, a1, l);
	const n = Math.max(2, Math.round((z1 - z0) / 1.9));
	const w = (z1 - z0) / n;
	for (let y = 4.6; y < h - 1.9; y += 3)
		for (let i = 0; i < n; i++) {
			const a = z0 + i * w + w * 0.22;
			const an = hash(seed * 31 + i * 7 + Math.round(y) * 13);
			f(a - 0.1, a + w * 0.56 + 0.1, y - 0.1, y + 1.9, 0, 0.05, L('#D9D4CA'));
			f(a, a + w * 0.56, y, y + 1.8, 0.05, 0.02, an > 0.42 ? L(an > 0.75 ? '#FFE2AE' : '#FFC877', RM.licht, 0.02 + an * 0.1) : L('#26324F', RM.metall));
		}
	const m = Math.max(1, Math.round((z1 - z0) / 4.4));
	const q = (z1 - z0) / m;
	for (let i = 0; i < m; i++) {
		const a = z0 + i * q + 0.3;
		f(a - 0.12, a + q - 0.48, 0.3, 3.7, 0, 0.1, L('#2B3350', RM.metall));
		f(a, a + q - 0.6, 0.5, 3.0, 0.1, 0.03, L(['#FFD89A', '#FFE9C6', '#CFE4FF'][(seed + i) % 3], RM.licht, 0.12));
		f(a - 0.12, a + q - 0.48, 3.12, 3.66, 0.1, 0.5, L(['#A8324A', '#2F5FA8', '#3D8A6A', '#B8803A'][(seed + i) % 4]));
	}
};
export const baum = (b: MeshBuilder, x: number, z: number, h: number, farben: string[], seed: number, dicht = 16) => {
	rohr(b, [x, 0, z], [x + 0.1, h * 0.5, z], h * 0.034, h * 0.024, L('#5B4433', RM.holz, 0, seed), 10);
	for (let i = 0; i < 4; i++) {
		const w = i * 1.7 + seed;
		b.balken([x + 0.08, h * (0.38 + i * 0.03), z], [x + Math.cos(w) * h * 0.2, h * 0.62, z + Math.sin(w) * h * 0.2], h * 0.02, h * 0.02, L('#5B4433', RM.holz));
	}
	for (let i = 0; i < dicht; i++) {
		const a = hash(seed * 17 + i * 5) * 6.28;
		const r = Math.sqrt(hash(seed * 7 + i * 11)) * h * 0.27;
		const y = h * (0.6 + 0.3 * hash(seed * 3 + i * 13)) - r * 0.25;
		kugel(b, [x + Math.cos(a) * r, y, z + Math.sin(a) * r], h * (0.095 + 0.055 * hash(i * 3 + seed)), L(farben[i % farben.length], RM.matt, 0, i), 9, 0.86);
	}
};
export const bank = (b: MeshBuilder, x: number, z: number, y = 0, w = 1.9) => {
	for (let i = 0; i < 3; i++) quader(b, x - w / 2, x + w / 2, y + 0.45, y + 0.5, z - 0.24 + i * 0.17, z - 0.1 + i * 0.17, L('#B77A42', RM.holz, 0, i * 9));
	for (let i = 0; i < 2; i++) quader(b, x - w / 2, x + w / 2, y + 0.66 + i * 0.18, y + 0.79 + i * 0.18, z + 0.3, z + 0.35, L('#B77A42', RM.holz, 0, i * 5));
	for (const s of [-1, 1]) {
		quader(b, x + s * (w / 2 - 0.2) - 0.04, x + s * (w / 2 - 0.2) + 0.04, y, y + 0.46, z - 0.22, z + 0.24, L('#3A4258', RM.metall));
		b.balken([x + s * (w / 2 - 0.2), y + 0.44, z + 0.24], [x + s * (w / 2 - 0.2), y + 0.98, z + 0.36], 0.07, 0.05, L('#3A4258', RM.metall));
	}
};
export const laterne = (b: MeshBuilder, x: number, z: number, h = 4.4) => {
	rohr(b, [x, 0, z], [x, h, z], 0.08, 0.05, L('#2C3550', RM.metall), 10);
	kugel(b, [x, h + 0.16, z], 0.2, L('#FFE2AC', RM.licht, 0.75), 12);
};
export const turm = (b: MeshBuilder, x: number, z: number, w: number, h: number, seed: number, an = 0.4) => quader(b, x - w / 2, x + w / 2, 0, h, z, z + w, L('#2A4478', RM.glas, an, seed));
export const LEUCHT = (farbe: string, k: number) => L(farbe, RM.licht, k);
export const P = (x: number, y: number, z: number): V3 => [x, y, z];
