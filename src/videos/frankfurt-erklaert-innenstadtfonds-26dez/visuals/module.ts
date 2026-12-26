/** Kleine 3D-Modelle für die Projektideen (Höhe ≈ 1,6 im Modellraum) sowie Karten der 58 Einreichungen. Alle Formen eigenständig, ohne Marken. */
import type {V3} from '../../../world/math.ts';
import type {MeshBuilder, MeshData} from '../../../world/mesh.ts';
import {einmal, kugel, L, netz, quader, ringstueck, RM, rohr} from './raum.ts';

const sockel = (b: MeshBuilder, farbe: string, an = 1) => {
	rohr(b, [0, 0, 0], [0, 0.16, 0], 1.06, 1.06, L('#1B2A56', RM.metall), 36);
	ringstueck(b, 0.94, 1.08, 0, Math.PI * 2, 0, L(farbe, RM.licht, 0.36 * an), (w, r) => [Math.cos(w) * r, 0.17, Math.sin(w) * r], 48);
};
const G = (farbe: string, k = 0.16) => L(farbe, RM.licht, k);
type Teil = (b: MeshBuilder) => void;

/** Plattenspieler mit Lautsprecher. */
const musik: Teil = (b) => {
	quader(b, -0.72, 0.36, 0.2, 0.46, -0.4, 0.4, L('#C9CEDC', RM.metall));
	rohr(b, [-0.24, 0.46, 0], [-0.24, 0.5, 0], 0.34, 0.34, L('#15171F', RM.metall), 28);
	rohr(b, [-0.24, 0.5, 0], [-0.24, 0.515, 0], 0.12, 0.12, G('#FF5C74', 0.3), 18);
	b.balken([0.2, 0.52, 0.26], [-0.06, 0.52, 0.02], 0.04, 0.04, L('#F4F6FB', RM.metall));
	quader(b, 0.42, 0.88, 0.2, 1.24, -0.28, 0.28, L('#6472A4'));
	for (const [y, r] of [[0.5, 0.18], [0.94, 0.13]]) rohr(b, [0.65, y, -0.285], [0.65, y, -0.33], r, r * 0.8, L('#1B2238', RM.metall), 20);
};
/** Becher mit Saft und Strohhalm, daneben eine Orange. */
const saft: Teil = (b) => {
	rohr(b, [-0.14, 0.2, 0], [-0.14, 1.06, 0], 0.27, 0.36, G('#FF9A2E', 0.2), 24);
	rohr(b, [-0.14, 1.06, 0], [-0.14, 1.2, 0], 0.36, 0.38, L('#EAF2FF', RM.metall), 24, false);
	b.balken([-0.1, 0.9, 0], [0.12, 1.62, 0.04], 0.06, 0.06, G('#FF5C74', 0.2));
	kugel(b, [0.5, 0.43, -0.12], 0.25, G('#FF8A1E', 0.14), 16);
	kugel(b, [0.6, 0.36, 0.36], 0.18, G('#8BE05A', 0.14), 14);
};
/** Leinwand mit zwei Kissen. */
const kino: Teil = (b) => {
	quader(b, -0.78, 0.78, 0.62, 1.54, 0.2, 0.26, L('#F4F6FB', RM.metall));
	quader(b, -0.71, 0.71, 0.68, 1.48, 0.17, 0.2, G('#9FD8FF', 0.42));
	for (const x of [-0.7, 0.7]) b.balken([x, 0.18, 0.24], [x, 0.7, 0.24], 0.05, 0.05, L('#8E99B4', RM.metall));
	for (const [x, z] of [[-0.42, -0.42], [0.1, -0.56], [0.5, -0.3]]) quader(b, x - 0.18, x + 0.18, 0.18, 0.28, z - 0.17, z + 0.17, G('#FF7A2E', 0.16));
};
/** Schaufenster mit Kunstobjekt. */
const kunst: Teil = (b) => {
	quader(b, -0.74, 0.74, 0.18, 1.5, 0.18, 0.4, L('#2A3558'));
	quader(b, -0.62, 0.62, 0.32, 1.36, 0.12, 0.17, G('#FFE2B0', 0.3));
	rohr(b, [-0.2, 0.3, -0.02], [-0.2, 0.62, -0.02], 0.13, 0.13, L('#F1F3F9'), 14);
	kugel(b, [-0.2, 0.82, -0.02], 0.2, G('#FF5C9A', 0.2), 14);
	b.spitze([[0.12, -0.18], [0.46, -0.18], [0.46, 0.14], [0.12, 0.14]], 0.34, [0.29, 1.02, -0.02], G('#4FC3FF', 0.2));
	quader(b, -0.86, 0.86, 1.5, 1.62, 0.04, 0.44, L('#FFC46B', RM.licht, 0.12));
};
/** Offenes Buch. */
const buch: Teil = (b) => {
	for (const s of [-1, 1])
		for (let i = 0; i < 4; i++) b.quad([0, 0.42 + i * 0.05, -0.5], [s * 0.76, 0.62 + i * 0.07, -0.5], [s * 0.76, 0.62 + i * 0.07, 0.5], [0, 0.42 + i * 0.05, 0.5], i === 3 ? G('#FFF4DE', 0.2) : L('#E7D9BC'));
	for (const s of [-1, 1]) b.quad([0, 0.36, -0.55], [s * 0.82, 0.58, -0.55], [s * 0.82, 0.58, 0.55], [0, 0.36, 0.55], L('#B23A54'));
	b.balken([0, 0.18, 0], [0, 0.4, 0], 0.2, 0.2, L('#8E99B4', RM.metall));
};
/** Lupe über einem Brunnen. */
const lupe: Teil = (b) => {
	rohr(b, [-0.3, 0.18, 0.1], [-0.3, 0.34, 0.1], 0.42, 0.46, L('#D7C7AE'), 24);
	rohr(b, [-0.3, 0.3, 0.1], [-0.3, 0.36, 0.1], 0.38, 0.38, G('#4FB4FF', 0.26), 24);
	rohr(b, [-0.3, 0.34, 0.1], [-0.3, 0.9, 0.1], 0.07, 0.05, L('#D7C7AE'), 10);
	ringstueck(b, 0.36, 0.46, 0, Math.PI * 2, 0.08, L('#FFC46B', RM.metall), (w, r, d) => [0.3 + Math.cos(w) * r, 1.0 + Math.sin(w) * r, -0.3 + d], 36);
	b.balken([0.56, 0.72, -0.26], [0.86, 0.36, -0.26], 0.12, 0.12, L('#B9763A', RM.holz));
};
export const MODULE = {musik, saft, kino, kunst, buch, lupe} as const;
export type ModulId = keyof typeof MODULE;
export const MODUL_FARBE: Record<ModulId, string> = {musik: '#FF5C8A', saft: '#FF9A2E', kino: '#6FCBFF', kunst: '#FFD27A', buch: '#C79BFF', lupe: '#5FE0A8'};
const lager = new Map<string, MeshData>();
export const modul = (id: ModulId): MeshData => {
	let m = lager.get(id);
	if (!m) lager.set(id, (m = netz((b) => {
		sockel(b, MODUL_FARBE[id]);
		MODULE[id](b);
	})));
	return m;
};

/** Drahtmodelle der fünf noch nicht umgesetzten Ideen: nur Kanten, bewusst unvollständig. */
const D = (k = 0.5) => L('#A9D0FF', RM.licht, k);
const linie = (b: MeshBuilder, p: V3[], zu = false, w = 0.052) => {
	for (let i = 0; i < p.length - (zu ? 0 : 1); i++) {
		const a = p[i];
		const c = p[(i + 1) % p.length];
		const n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 0.16));
		for (let j = 0; j < n; j += 1) {
			const q = (t: number): V3 => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t];
			b.balken(q(j / n), q((j + 0.62) / n), w, w, D(), 2);
		}
	}
};
const kreis = (cx: number, cy: number, cz: number, r: number, flach = true, n = 14): V3[] => new Array(n).fill(0).map((_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, flach ? cy : cy + Math.sin((i / n) * Math.PI * 2) * r, flach ? cz + Math.sin((i / n) * Math.PI * 2) * r : cz] as V3);
const ENTWURF: Record<string, Teil> = {
	bank: (b) => {
		linie(b, [[-0.8, 0.56, -0.28], [0.8, 0.56, -0.28], [0.8, 0.56, 0.24], [-0.8, 0.56, 0.24]], true);
		linie(b, [[-0.8, 0.56, 0.24], [-0.8, 1.12, 0.36], [0.8, 1.12, 0.36], [0.8, 0.56, 0.24]]);
		for (const x of [-0.7, 0.7]) linie(b, [[x, 0.56, 0], [x, 0.16, 0]]);
		linie(b, kreis(-0.36, 1.62, 0, 0.24, false), true);
		linie(b, kreis(0.36, 1.78, 0, 0.28, false), true);
	},
	mode: (b) => {
		linie(b, [[-0.34, 0.24, -0.9], [0.34, 0.24, -0.9], [0.34, 0.24, 0.9], [-0.34, 0.24, 0.9]], true);
		linie(b, [[-0.16, 1.5, 0], [0.16, 1.5, 0], [0.12, 1.12, 0], [0.42, 0.4, 0], [-0.42, 0.4, 0], [-0.12, 1.12, 0]], true);
	},
	schatten: (b) => {
		linie(b, [[0, 0.16, 0], [0, 0.9, 0]]);
		linie(b, kreis(0, 1.24, 0, 0.5, false), true);
		linie(b, kreis(0, 1.24, 0, 0.5), true);
		linie(b, kreis(0.2, 0.18, 0.1, 0.8), true);
	},
	fenster: (b) => {
		linie(b, [[-0.76, 0.2, 0], [0.76, 0.2, 0], [0.76, 1.4, 0], [-0.76, 1.4, 0]], true);
		linie(b, [[0, 0.2, 0], [0, 1.4, 0]]);
		linie(b, [[-0.76, 1.4, 0], [-0.86, 1.2, -0.4], [0.86, 1.2, -0.4], [0.76, 1.4, 0]]);
	},
	nacht: (b) => {
		linie(b, [[-0.5, 0.7, 0], [0.1, 0.98, 0], [0.1, 0.42, 0]], true);
		linie(b, [[0.1, 1.2, 0], [0.5, 1.4, 0], [0.5, 0.3, 0], [0.1, 0.46, 0]], true);
		for (const r of [0.3, 0.5]) linie(b, [[0.62, 0.86 + r * 0.6, 0], [0.62 + r * 0.6, 0.86, 0], [0.62, 0.86 - r * 0.6, 0]]);
	},
};
export const ENTWUERFE = Object.keys(ENTWURF);
export const entwurf = (id: string): MeshData => {
	let m = lager.get(`e-${id}`);
	if (!m) lager.set(`e-${id}`, (m = netz((b) => {
		linie(b, kreis(0, 0.1, 0, 1.02, true, 26), true);
		ENTWURF[id](b);
	})));
	return m;
};

/** Karte einer eingereichten Idee (0,74 × 1,0); vier Farbvarianten, abstrakte Zeichen statt erfundener Projektnamen. */
const FARBEN = ['#FF8A5C', '#6FCBFF', '#FFD27A', '#8BE0A8', '#C79BFF', '#FF7AB0'];
export const karte = (i: number): MeshData => {
	const v = i % 6;
	let m = lager.get(`k-${v}`);
	if (!m) lager.set(`k-${v}`, (m = netz((b) => {
		quader(b, -0.4, 0.4, 0, 1.08, -0.03, 0.03, L('#F6F8FF', RM.licht, 0.02));
		quader(b, -0.32, 0.32, 0.52, 0.98, -0.045, -0.03, L(FARBEN[v], RM.licht, 0.14));
		for (const [y, w] of [[0.36, 0.3], [0.24, 0.22], [0.12, 0.27]]) quader(b, -0.32, -0.32 + w * 2, y, y + 0.05, -0.042, -0.03, L('#8794BA', RM.licht, 0.02));
		if (v % 3 === 0) rohr(b, [0, 0.75, -0.045], [0, 0.75, -0.06], 0.14, 0.14, L('#FFFFFF', RM.licht, 0.1), 18);
		if (v % 3 === 1) quader(b, -0.16, 0.16, 0.65, 0.85, -0.06, -0.045, L('#FFFFFF', RM.licht, 0.1));
		if (v % 3 === 2) b.quad([-0.17, 0.63, -0.055], [0.17, 0.63, -0.055], [0, 0.89, -0.055], [0, 0.89, -0.055], L('#FFFFFF', RM.licht, 0.1));
	})));
	return m;
};
export const lichtsaeule = einmal(() => netz((b) => rohr(b, [0, 0, 0], [0, 5.4, 0], 0.72, 0.72, L('#9FD0FF', RM.strahl, 0.26), 20, false)));
