/** Hip-Hop an der Hauptwache (FFJaM) – stilisierte Hauptwache nach öffentlich bekannten Merkmalen (Barockbau, Arkaden, Mansarddach, Dreiecksgiebel). */
import type {V3} from '../../../world/math.ts';
import {haus, laterne, LEUCHT, turm} from './kulisse.ts';
import {LOOKS, mensch, stehen, tanz} from './mensch.ts';
import {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, rohr} from './raum.ts';

const ROT = '#A8523E';
const buehne = einmal(() =>
	netz((b) => {
		b.quad([-60, 0, -14], [60, 0, -14], [60, 0, 70], [-60, 0, 70], L('#9A969C', RM.pflaster));
		// Hauptwache
		const [x0, x1, z, d] = [-11, 11, 15, 13];
		quader(b, x0, x1, 0, 5.6, z, z + d, L('#E8D6B4', RM.putz, 0, 4));
		for (const x of [x0, -4.6, 4.6, x1]) quader(b, x - 0.42, x + 0.42, 0, 5.6, z - 0.16, z + 0.1, L(ROT, RM.putz, 0, 9));
		quader(b, x0 - 0.3, x1 + 0.3, 5.6, 6.15, z - 0.42, z + d + 0.3, L(ROT, RM.putz, 0, 2));
		quader(b, x0, x1, 0, 0.5, z - 0.22, z, L('#8E4838', RM.putz));
		const bogen = (x: number, w: number, h: number, l: ReturnType<typeof L>, v: number) => {
			b.quad([x - w, 0.5, z - v], [x + w, 0.5, z - v], [x + w, h, z - v], [x - w, h, z - v], l);
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * Math.PI;
				const c = ((i + 1) / 12) * Math.PI;
				b.quad([x, h, z - v], [x, h, z - v], [x + Math.cos(a) * w, h + Math.sin(a) * w, z - v], [x + Math.cos(c) * w, h + Math.sin(c) * w, z - v], l);
			}
		};
		for (let i = 0; i < 3; i++) {
			const x = -2.9 + i * 2.9;
			bogen(x, 1.18, 2.85, L('#D9A98C', RM.putz, 0, i), 0.03);
			bogen(x, 0.95, 2.85, LEUCHT('#FFC87E', 0.2), 0.06);
			quader(b, x - 0.04, x + 0.04, 0.5, 3.7, z - 0.1, z - 0.04, L('#7A4A34'));
			quader(b, x - 0.95, x + 0.95, 2.8, 2.88, z - 0.1, z - 0.04, L('#7A4A34'));
		}
		for (const s of [-1, 1]) for (const x of [6.4, 8.9]) {
			quader(b, s * x - 0.85, s * x + 0.85, 1.1, 4.2, z - 0.08, z, L('#D9A98C', RM.putz));
			quader(b, s * x - 0.65, s * x + 0.65, 1.3, 4.0, z - 0.11, z - 0.05, LEUCHT('#FFD79A', 0.14));
			quader(b, s * x - 0.03, s * x + 0.03, 1.3, 4.0, z - 0.14, z - 0.08, L('#F0E8DA'));
		}
		// Mansarddach mit Gauben und Dreiecksgiebel
		const dach = L('#4B5268', RM.ziegel, 0, 3);
		const D0: V3[] = [[x0 - 0.3, 6.15, z - 0.42], [x1 + 0.3, 6.15, z - 0.42], [x1 + 0.3, 6.15, z + d], [x0 - 0.3, 6.15, z + d]];
		const D1: V3[] = [[x0 + 1.3, 9.3, z + 1.3], [x1 - 1.3, 9.3, z + 1.3], [x1 - 1.3, 9.3, z + d - 1.6], [x0 + 1.3, 9.3, z + d - 1.6]];
		const D2: V3[] = [[x0 + 5, 11.2, z + 5.6], [x1 - 5, 11.2, z + 5.6], [x1 - 5, 11.2, z + 7], [x0 + 5, 11.2, z + 7]];
		for (let i = 0; i < 4; i++) {
			const j = (i + 1) % 4;
			b.quad(D0[i], D0[j], D1[j], D1[i], dach);
			b.quad(D1[i], D1[j], D2[j], D2[i], dach);
		}
		b.quad(D2[0], D2[1], D2[2], D2[3], dach);
		b.quad([-4.9, 6.15, z - 0.45], [4.9, 6.15, z - 0.45], [0, 9.2, z - 0.45], [0, 9.2, z - 0.45], L('#E8D6B4', RM.putz, 0, 6));
		for (const s of [-1, 1]) {
			b.balken([s * 5.1, 6.2, z - 0.5], [0, 9.35, z - 0.5], 0.34, 0.3, L(ROT));
			b.quad([s * 4.9, 6.15, z - 0.45], [0, 9.2, z - 0.45], [0, 9.2, z + 2.6], [s * 4.9, 6.15, z + 0.6], dach);
		}
		rohr(b, [0, 7.5, z - 0.5], [0, 7.5, z - 0.62], 0.72, 0.72, L('#F6EEDC'), 28);
		rohr(b, [0, 7.5, z - 0.6], [0, 7.5, z - 0.66], 0.5, 0.5, L(ROT), 24);
		for (const x of [-8, 8]) {
			quader(b, x - 0.8, x + 0.8, 6.9, 8.7, z - 0.1, z + 1.6, L('#E8D6B4', RM.putz));
			quader(b, x - 0.5, x + 0.5, 7.2, 8.4, z - 0.14, z - 0.06, LEUCHT('#FFD79A', 0.16));
			b.quad([x - 1, 8.7, z - 0.2], [x + 1, 8.7, z - 0.2], [x, 9.5, z - 0.2], [x, 9.5, z - 0.2], L(ROT));
		}
		for (const x of [-6, 6]) quader(b, x - 0.5, x + 0.5, 9.8, 12.2, z + 4, z + 5, L('#8E4838', RM.ziegel));
		// Platzumgebung
		haus(b, -40, -17, 30, 21, '#B9BECB', 3);
		haus(b, 17, 42, 28, 19, '#C9B79C', 5);
		haus(b, -16, 16, 46, 23, '#A9B4C6', 7, false);
		for (const [x, w, h, k] of [[-92, 34, 150, 1], [-40, 30, 214, 2], [8, 32, 168, 3], [58, 30, 128, 4], [104, 34, 104, 5]]) turm(b, x, 210, w, h, k * 53, 0.36);
		for (const x of [-9.4, 9.4]) laterne(b, x, 9);
		// Tanzfläche mit Lichterkranz
		rohr(b, [1.9, 0, 5.4], [1.9, 0.07, 5.4], 4.1, 4.1, L('#3B3560', RM.boden), 56);
		for (let i = 0; i < 44; i++) kugel(b, [1.9 + Math.cos((i / 44) * 6.283) * 3.98, 0.12, 5.4 + Math.sin((i / 44) * 6.283) * 3.98], 0.055, LEUCHT(i % 3 ? '#FF5C8A' : '#FFD27A', 0.8), 7);
		// DJ-Pult
		quader(b, -5.4, -2.2, 0, 1.02, 6.4, 7.3, L('#20263E'));
		quader(b, -5.3, -2.3, 0.1, 0.92, 6.36, 6.45, LEUCHT('#B14BE0', 0.12));
		quader(b, -5.5, -2.1, 1.02, 1.08, 6.3, 7.4, L('#3B435E', RM.metall));
		quader(b, -4.1, -3.5, 1.08, 1.22, 6.5, 7.2, L('#12151F', RM.metall));
		for (let i = 0; i < 6; i++) rohr(b, [-4.0 + (i % 3) * 0.2, 1.22, 6.65 + Math.floor(i / 3) * 0.3], [-4.0 + (i % 3) * 0.2, 1.27, 6.65 + Math.floor(i / 3) * 0.3], 0.03, 0.03, LEUCHT('#7FE0FF', 0.4), 8);
		for (const x of [-4.75, -2.85]) quader(b, x - 0.5, x + 0.5, 1.08, 1.2, 6.42, 7.28, L('#C4CAD8', RM.metall));
		for (const [x, zz] of [[-6.6, 7.0], [-1.1, 8.6]]) {
			quader(b, x - 0.45, x + 0.45, 0, 2.3, zz, zz + 0.7, L('#171B2A'));
			for (const [y, r] of [[0.55, 0.34], [1.25, 0.34], [1.92, 0.17]]) {
				rohr(b, [x, y, zz + 0.03], [x, y, zz - 0.04], r, r, L('#4A5470', RM.metall), 22);
				rohr(b, [x, y, zz - 0.01], [x, y, zz - 0.065], r * 0.8, r * 0.62, L('#22283C', RM.matt), 20);
			}
		}
		let p: V3 = [-6.2, 0.03, 6.9];
		for (let i = 1; i <= 14; i++) {
			const q: V3 = [-6.2 + i * 0.09, 0.03, 6.9 - Math.sin(i * 0.5) * 0.5];
			b.balken(p, q, 0.05, 0.05, L('#0F1220'));
			p = q;
		}
	}),
);

export const hauptwacheObjekte = (t: number): RaumObjekt[] => [
	{mesh: buehne()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			for (const [x, s] of [[-4.75, 1], [-2.85, -1]]) {
				rohr(b, [x - 0.08, 1.2, 6.85], [x - 0.08, 1.24, 6.85], 0.34, 0.34, L('#10121B', RM.metall), 30);
				rohr(b, [x - 0.08, 1.24, 6.85], [x - 0.08, 1.25, 6.85], 0.12, 0.12, LEUCHT(s > 0 ? '#FF5C74' : '#FFD27A', 0.25), 18);
				const w = t * 0.12 * s;
				quader(b, x - 0.08 + Math.cos(w) * 0.22 - 0.03, x - 0.08 + Math.cos(w) * 0.22 + 0.03, 1.24, 1.252, 6.85 + Math.sin(w) * 0.22 - 0.03, 6.85 + Math.sin(w) * 0.22 + 0.03, L('#8894B4'));
				b.balken([x + 0.38, 1.28, 7.15], [x + 0.14, 1.27, 6.8 + 0.02 * Math.sin(t * 0.05)], 0.03, 0.03, L('#F4F6FB', RM.metall));
			}
			// Zwei an den Decks, drei auf der Tanzfläche, Publikum im Hintergrund
			const n = 0.02 * Math.sin(t * 0.35);
			for (const [x, k, h] of [[-4.5, 4, 1], [-3.1, 2, -1]]) {
				const q = stehen(t, k, Math.PI + 0.1 * h);
				q.haende = [[-0.22, 1.24, -0.42 + 0.04 * Math.sin(t * 0.2 + k)], [0.24, 1.22 + 0.03 * Math.sin(t * 0.17), -0.4]];
				q.kopf = [0, 1.61 + n, -0.07];
				q.dreh = 0;
				mensch(b, x, 7.85, q, LOOKS[k]);
			}
			mensch(b, 0.5, 4.3, tanz(t, 0, 0.25), LOOKS[0]);
			mensch(b, 3.5, 4.9, tanz(t + 9, 1, -0.3), LOOKS[1]);
			mensch(b, 2.0, 7.1, tanz(t + 4, 2, 0), LOOKS[2]);
			for (const [x, z, k, r] of [[6.9, 9.4, 3, 0.7], [7.7, 9.0, 1, 0.9], [-8.4, 10.6, 2, -0.7], [5.2, 11.2, 4, 0.3]]) mensch(b, x, z, stehen(t, k + 3, r, k % 2), LOOKS[k]);
			// Lichtkegel
			for (const [x, f, p] of [[-1.1, '#FF5C9A', 0], [6.2, '#9B6BFF', 2]] as [number, string, number][]) {
				const e: V3 = [1.9 + Math.sin(t * 0.05 + p) * 2, 0, 5.4 + Math.cos(t * 0.043 + p) * 1.4];
				rohr(b, [x, 6.2, 9.4], e, 0.07, 1.25, L(f, RM.strahl, 0.2), 20, false);
			}
			for (const x of [-1.1, 6.2]) {
				rohr(b, [x, 0, 9.5], [x, 6.3, 9.5], 0.05, 0.04, L('#2C3550', RM.metall), 8);
				kugel(b, [x, 6.25, 9.4], 0.17, LEUCHT('#FFF2E0', 0.9), 10);
			}
		}),
	},
];
export const hauptwacheLicht = (t: number): RaumLicht => ({
	oben: [0.3, 0.32, 0.5],
	unten: [0.2, 0.17, 0.24],
	sonne: {richtung: [-0.5, 0.42, -0.75], farbe: [0.95, 0.66, 0.5], schatten: {mitte: [0, 0, 10], halb: 19}},
	dunst: {farbe: [0.06, 0.05, 0.13], dichte: 0.007, max: 0.62},
	himmel: {zenit: [0.018, 0.028, 0.1], horizont: [0.2, 0.13, 0.25], glut: [0.4, 0.17, 0.13], glutAz: -0.2, sterne: 0.35, wolken: 0.5},
	lampen: [
		{pos: [1.9 + Math.sin(t * 0.05) * 2, 5, 5.2], farbe: [3.2, 1.1, 2.0], radius: 9},
		{pos: [1.9 + Math.sin(t * 0.05 + 2) * 2, 4.6, 7], farbe: [1.5, 1.1, 3.3], radius: 9},
		{pos: [1.4, 2.4, 0.4], farbe: [2.4, 2.0, 1.8], radius: 9},
		{pos: [-3.8, 2.6, 5], farbe: [1.9, 1.2, 2.2], radius: 7},
		{pos: [-5.5, 2.2, 12.6], farbe: [3.0, 2.1, 1.2], radius: 9},
		{pos: [5.5, 2.2, 12.6], farbe: [3.0, 2.1, 1.2], radius: 9},
		...[-9.4, 9.4].map((x) => ({pos: [x, 4.3, 9] as V3, farbe: [2.4, 1.8, 1.0] as V3, radius: 10})),
	],
	spiegel: 0.5,
	bloom: 0.8,
	saettigung: 1.12,
});
