/** Saftladen in der Eschenheimer Anlage (15.10.2026) – mobiler Stand mit Presse, Spendern und Bechern im Herbstpark; eigene Illustration ohne Marken und Preise. */
import {hash, type V3} from '../../../world/math.ts';
import {bank, baum, laterne, turm} from './kulisse.ts';
import {LOOKS, mensch, stehen} from './mensch.ts';
import {einmal, kiste, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, rohr} from './raum.ts';

const HERBST = [['#E8902E', '#F2B23C', '#D9702A'], ['#F2C24A', '#C9A23A', '#E39A34'], ['#C8502E', '#E0742E', '#EBA03A'], ['#9DB04A', '#C7B84A', '#E0A83C']];
export const BECHER = {x: 0.55, y: 1.2, z: 5.5, r: 0.17, h: 0.44} as const;
const anlage = einmal(() =>
	netz((b) => {
		b.quad([-60, 0, -14], [60, 0, -14], [60, 0, 90], [-60, 0, 90], L('#6F9650', RM.matt));
		for (let i = 0; i < 260; i++) {
			const x = hash(i * 3) * 34 - 17;
			const z = hash(i * 5 + 1) * 34 - 2;
			const r = 0.5 + hash(i * 7) * 1.1;
			b.quad([x - r, 0.004, z - r * 0.7], [x + r, 0.004, z - r * 0.6], [x + r * 0.8, 0.004, z + r * 0.7], [x - r * 0.9, 0.004, z + r * 0.6], L(['#719953', '#6D934E', '#749C55'][i % 3]));
		}
		// Weg
		for (let i = 0; i < 26; i++) {
			const m = (z: number) => -4.6 + 4.2 * Math.sin(z * 0.09 - 0.4);
			const [a, c] = [-10 + i * 3, -7 + i * 3];
			b.quad([m(a) - 1.8, 0.012, a], [m(a) + 1.8, 0.012, a], [m(c) + 1.8, 0.012, c], [m(c) - 1.8, 0.012, c], L('#D8C6A4', RM.asphalt));
		}
		for (let i = 0; i < 320; i++) {
			const x = hash(i * 13 + 3) * 26 - 13;
			const z = hash(i * 17 + 1) * 24 - 1;
			const w = hash(i) * 6.28;
			const r = 0.07 + 0.07 * hash(i * 23);
			const [c, s] = [Math.cos(w) * r, Math.sin(w) * r];
			b.quad([x - c, 0.02, z - s], [x + s, 0.05, z - c], [x + c, 0.02, z + s], [x - s, 0.03, z + c], L(HERBST[i % 4][i % 3]));
		}
		const B: [number, number, number][] = [[-7.6, 9, 8], [7.8, 10.6, 9], [-11.5, 17, 10], [4.4, 19, 9], [11.5, 20, 10], [-4.2, 24, 9], [-16, 27, 11], [17, 29, 11], [0.8, 32, 10], [8, 35, 11], [-9, 37, 11]];
		B.forEach(([x, z, h], i) => baum(b, x, z, h, HERBST[i % 4], i + 2, i < 5 ? 26 : 15));
		for (const [x, w, h, k] of [[-74, 30, 120, 1], [-26, 28, 176, 2], [30, 30, 140, 3], [78, 28, 104, 4], [118, 30, 84, 5]]) turm(b, x, 230, w, h, k * 31, 0.12);
		bank(b, -4.6, 12.4);
		laterne(b, -7.4, 6, 4.2);
		// Spielplatz: Schaukel und Rutsche
		for (const x of [6.4, 9.4]) for (const s of [-0.7, 0.7]) b.balken([x, 0, 15 + s], [x, 2.6, 15], 0.12, 0.12, L('#D9543A'));
		b.balken([6.2, 2.6, 15], [9.6, 2.6, 15], 0.14, 0.14, L('#F2B23C'));
		for (const x of [7.2, 8.6]) {
			for (const s of [-0.24, 0.24]) b.balken([x + s, 2.55, 15], [x + s, 0.7, 15.15], 0.03, 0.03, L('#8894B4', RM.metall));
			quader(b, x - 0.3, x + 0.3, 0.66, 0.72, 15, 15.3, L('#2F5FA8'));
		}
		// Wagen
		quader(b, -2.7, 2.7, 0.5, 1.12, 5.9, 7.5, L('#E9F1E2', RM.holz, 0, 6));
		for (let i = 0; i < 9; i++) quader(b, -2.66 + i * 0.6, -2.66 + i * 0.6 + 0.52, 0.56, 1.06, 5.86, 5.9, L(i % 2 ? '#7DC46A' : '#F6A23C', RM.holz, 0, i * 8));
		quader(b, -2.95, 2.95, 1.12, 1.2, 5.2, 7.7, L('#C98F54', RM.holz, 0, 11));
		for (const x of [-2.0, 2.0]) {
			rohr(b, [x, 0.42, 5.72], [x, 0.42, 5.86], 0.42, 0.42, L('#5B3E2A', RM.holz), 26);
			rohr(b, [x, 0.42, 5.68], [x, 0.42, 5.72], 0.13, 0.13, L('#F2C24A', RM.metall), 16);
			for (let i = 0; i < 8; i++) b.balken([x, 0.42, 5.7], [x + Math.cos((i * Math.PI) / 4) * 0.36, 0.42 + Math.sin((i * Math.PI) / 4) * 0.36, 5.7], 0.05, 0.03, L('#F2D9A8', RM.holz));
		}
		for (const [x, z] of [[-2.7, 5.4], [2.7, 5.4], [-2.7, 7.5], [2.7, 7.5]]) rohr(b, [x, 1.15, z], [x, 3.5, z], 0.05, 0.05, L('#F4F6FB', RM.metall), 10);
		// Markise, gestreift
		for (let i = 0; i < 12; i++) {
			const [a, c] = [-3.1 + (i * 6.2) / 12, -3.1 + ((i + 1) * 6.2) / 12];
			const l = L(i % 2 ? '#FFF6E6' : '#F28A34');
			b.quad([a, 3.28, 4.7], [c, 3.28, 4.7], [c, 3.95, 6.3], [a, 3.95, 6.3], l);
			b.quad([a, 3.95, 6.3], [c, 3.95, 6.3], [c, 3.4, 7.8], [a, 3.4, 7.8], l);
			b.quad([a, 2.98, 4.68], [c, 2.98, 4.68], [c, 3.28, 4.7], [a, 3.28, 4.7], l);
		}
		// Saftspender
		(['#FF9A2E', '#8BD65A', '#FF6F8C'] as const).forEach((f, i) => {
			const x = -2.15 + i * 0.72;
			rohr(b, [x, 1.2, 6.2], [x, 1.42, 6.2], 0.2, 0.2, L('#C98F54', RM.holz), 18);
			rohr(b, [x, 1.42, 6.2], [x, 1.42 + 0.52 - i * 0.07, 6.2], 0.225, 0.225, L(f, RM.licht, 0.08), 22);
			rohr(b, [x, 1.94 - i * 0.07, 6.2], [x, 2.1, 6.2], 0.23, 0.23, L('#DCEBFA', RM.metall), 22, false);
			rohr(b, [x, 2.1, 6.2], [x, 2.16, 6.2], 0.25, 0.25, L('#C98F54', RM.holz), 20);
			rohr(b, [x, 1.5, 5.98], [x, 1.5, 5.86], 0.035, 0.035, L('#9AA6C0', RM.metall), 8);
			quader(b, x - 0.1, x + 0.1, 1.86, 1.89, 5.965, 5.975, L('#FFFFFF', RM.licht, 0.05));
		});
		// Presse
		quader(b, 0.35, 0.8, 1.2, 1.26, 5.9, 6.5, L('#8894B4', RM.metall));
		rohr(b, [0.56, 1.26, 6.36], [0.56, 2.3, 6.36], 0.05, 0.05, L('#C4CAD8', RM.metall), 10);
		rohr(b, [0.56, 1.66, 6.06], [0.56, 1.8, 6.06], 0.12, 0.2, L('#C4CAD8', RM.metall), 20);
		kiste(b, 1.55, 6.3, 1.2, 0.86, '#F58A1E', 3);
		kiste(b, 2.4, 6.35, 1.2, 0.72, '#F2D23C', 5);
		kiste(b, -0.1, 6.9, 1.2, 0.8, '#C8323A', 7);
		for (const [x, z] of [[1.3, 5.55], [1.62, 5.5], [1.94, 5.58]]) rohr(b, [x, 1.2, z], [x, 1.56, z], 0.1, 0.14, L('#FFF6E6'), 18);
		for (const [x, z, f] of [[1.3, 5.55, '#8BD65A'], [1.62, 5.5, '#FF6F8C'], [1.94, 5.58, '#FFB52E']] as const) rohr(b, [x, 1.5, z], [x, 1.53, z], 0.13, 0.13, L(f, RM.licht, 0.1), 18);
	}),
);
/** `u` 0–1: Orange rollt zur Presse, Saft läuft, Becher füllt sich, Hand greift zu. */
export const parkObjekte = (u: number, t: number): RaumObjekt[] => [
	{mesh: anlage()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			const k = (a: number, c: number) => Math.max(0, Math.min(1, (u - a) / (c - a)));
			const w = (x: number) => x * x * (3 - 2 * x);
			const o = w(k(0, 0.24));
			const p: V3 = [1.55 - o * 0.99, 1.7 + Math.sin(o * Math.PI) * 0.6 + o * 0.22, 6.24 - o * 0.18];
			const druck = w(k(0.24, 0.4)) - w(k(0.72, 0.9)) * 0.6;
			if (o < 0.999 || druck < 0.4) kugel(b, p, 0.13 * (1 - druck * 0.4), L('#F58A1E'), 14);
			rohr(b, [0.56, 2.0 - druck * 0.14, 6.06], [0.56, 2.08 - druck * 0.14, 6.06], 0.17, 0.12, L('#C4CAD8', RM.metall), 18);
			b.balken([0.56, 2.24, 6.36], [0.56, 2.44 - druck * 0.62, 5.74], 0.06, 0.06, L('#D9543A', RM.metall));
			rohr(b, [0.56, 1.7, 5.98], [0.56, 1.7, 5.52], 0.045, 0.035, L('#C4CAD8', RM.metall), 10);
			// Becher mit steigendem Pegel
			const B = BECHER;
			const voll = w(k(0.34, 0.76));
			const heb = w(k(0.84, 1));
			const c: V3 = [B.x + heb * 0.24, B.y + heb * 0.2, B.z - heb * 0.36];
			rohr(b, [c[0], c[1], c[2]], [c[0], c[1] + 0.03, c[2]], B.r * 0.78, B.r * 0.8, L('#EAF4FF', RM.metall), 24);
			if (voll > 0.01) rohr(b, [c[0], c[1] + 0.03, c[2]], [c[0], c[1] + 0.03 + B.h * 0.84 * voll, c[2]], B.r * 0.78, B.r * (0.78 + 0.2 * voll), L('#FF9A22', RM.licht, 0.14), 26);
			rohr(b, [c[0], c[1] + 0.02, c[2]], [c[0], c[1] + B.h, c[2]], B.r * 0.83, B.r * 1.05, L('#D9ECFF', RM.strahl, 0.34), 30, false);
			quader(b, c[0] - 0.1, c[0] - 0.085, c[1] + 0.06, c[1] + B.h - 0.05, c[2] - B.r * 0.93, c[2] - B.r * 0.92, L('#FFFFFF', RM.licht, 0.25));
			rohr(b, [c[0], c[1] + B.h - 0.012, c[2]], [c[0], c[1] + B.h + 0.012, c[2]], B.r * 1.06, B.r * 1.06, L('#F4FAFF', RM.licht, 0.1), 26, false);
			const lauf = Math.min(1, k(0.3, 0.36)) * (1 - k(0.76, 0.8));
			if (lauf > 0.02) rohr(b, [0.56, 1.7, 5.52], [0.56, c[1] + 0.03 + B.h * 0.84 * voll, 5.51], 0.03, 0.022, L('#FFA736', RM.licht, 0.22), 10);
			// Hand mit Ärmel
			const g = w(k(0.68, 0.86));
			const h: V3 = [c[0] + 0.24 + (1 - g) * 1.5, c[1] + 0.2 - (1 - g) * 0.2, c[2] - 0.08 - (1 - g) * 0.9];
			if (g > 0.01) {
				const el: V3 = [h[0] + 1.7, h[1] - 0.72, h[2] - 1.5];
				rohr(b, el, [h[0] + 0.09, h[1] - 0.03, h[2] - 0.08], 0.12, 0.075, L('#3FA6C8'), 14);
				kugel(b, h, 0.085, L('#C98F68'), 12, 0.9);
				for (let i = 0; i < 4; i++) rohr(b, [h[0] - 0.02, h[1] + 0.075 - i * 0.048, h[2] - 0.02], [h[0] - 0.02 - 0.17, h[1] + 0.07 - i * 0.048, h[2] - 0.055 + 0.03 * (g > 0.98 ? 1 : 0)], 0.026, 0.022, L('#C98F68'), 8);
			}
			for (const [x, z, i, r, kl] of [[-1.5, 8.5, 1, 0.1, 4], [1.2, 8.6, 3, -0.2, 2], [-5.6, 11.4, 2, 1.1, 0], [-4.4, 11.0, 5, -1.0, 1], [4.7, 9.6, 4, 0.5, 3]]) mensch(b, x, z, stehen(t, i, r, i % 2), LOOKS[kl]);
			// fallende Blätter
			for (let i = 0; i < 26; i++) {
				const y = 6 - ((t * (0.02 + 0.012 * hash(i)) + hash(i * 3) * 6) % 6);
				const x = hash(i * 7) * 13 - 6.5 + Math.sin(t * 0.04 + i) * 0.4;
				const z = 2.6 + hash(i * 11) * 11;
				const a = t * 0.06 + i;
				const [cx, sx] = [Math.cos(a) * 0.09, Math.sin(a) * 0.09];
				b.quad([x - cx, y - sx, z], [x, y, z - 0.07], [x + cx, y + sx, z], [x, y, z + 0.07], L(HERBST[i % 4][i % 3]));
			}
		}),
	},
];
export const parkLicht = (): RaumLicht => ({
	oben: [0.62, 0.66, 0.74],
	unten: [0.34, 0.33, 0.24],
	sonne: {richtung: [-0.52, 0.6, -0.6], farbe: [1.75, 1.42, 0.98], schatten: {mitte: [0, 0, 9], halb: 15}},
	dunst: {farbe: [0.62, 0.6, 0.52], dichte: 0.0085, max: 0.5},
	himmel: {zenit: [0.2, 0.36, 0.62], horizont: [0.72, 0.68, 0.56], glut: [0.24, 0.17, 0.07], glutAz: -0.7, wolken: 0.8},
	lampen: [{pos: [0.4, 2.7, 4.6], farbe: [1.1, 0.9, 0.7], radius: 7}],
	bloom: 0.5,
	saettigung: 1.12,
});
