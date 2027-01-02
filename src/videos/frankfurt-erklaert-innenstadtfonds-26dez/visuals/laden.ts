/** Schaufenster am Roßmarkt (LAB106, Zwischennutzung bis Oktober 2026) – dunkle Ladenfläche wird zur Kunstfläche; eigene geometrische Objekte, keine echten Werke. */
import {hash, type V3} from '../../../world/math.ts';
import {LEUCHT} from './kulisse.ts';
import {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, ringstueck, rohr} from './raum.ts';

const [X, Y0, Y1, T] = [5.2, 0.55, 4.7, 6.4];
const aussen = einmal(() =>
	netz((b) => {
		b.quad([-30, 0, -14], [30, 0, -14], [30, 0, 0], [-30, 0, 0], L('#5B6078', RM.boden));
		for (let i = -8; i <= 8; i++) b.quad([i * 1.8 - 0.012, 0.005, -14], [i * 1.8 + 0.012, 0.005, -14], [i * 1.8 + 0.012, 0.005, 0], [i * 1.8 - 0.012, 0.005, 0], L('#3E4358'));
		for (let i = 1; i < 8; i++) b.quad([-30, 0.005, -i * 1.8], [30, 0.005, -i * 1.8], [30, 0.005, -i * 1.8 + 0.024], [-30, 0.005, -i * 1.8 + 0.024], L('#3E4358'));
		const w = L('#B4AEB2', RM.putz, 0, 6);
		// Mauer mit Fensteröffnung
		quader(b, -16, -X - 0.25, 0, 13, 0, 0.4, w);
		quader(b, X + 0.25, 16, 0, 13, 0, 0.4, w);
		quader(b, -X - 0.25, X + 0.25, Y1 + 0.25, 13, 0, 0.4, w);
		quader(b, -X - 0.25, X + 0.25, 0, Y0 - 0.1, -0.08, 0.4, L('#3A4058', RM.metall));
		const r = L('#20263A', RM.metall);
		quader(b, -X - 0.25, -X, Y0 - 0.1, Y1 + 0.25, -0.14, 0.3, r);
		quader(b, X, X + 0.25, Y0 - 0.1, Y1 + 0.25, -0.14, 0.3, r);
		quader(b, -X - 0.25, X + 0.25, Y1, Y1 + 0.25, -0.14, 0.3, r);
		for (const x of [-1.75, 1.75]) quader(b, x - 0.05, x + 0.05, Y0, Y1, -0.05, 0.1, r);
		quader(b, -X - 0.5, X + 0.5, Y1 + 0.4, Y1 + 1.15, -0.26, 0, L('#2B3350', RM.metall));
		for (const s of [-1, 1])
			for (let i = 0; i < 2; i++) {
				const x = s * (8 + i * 4.4);
				quader(b, x - 1.5, x + 1.5, 0.4, 4.2, -0.06, 0, L('#2B3350', RM.metall));
				quader(b, x - 1.35, x + 1.35, 0.6, 4.0, -0.08, -0.06, LEUCHT(i ? '#CFE4FF' : '#FFD89A', 0.05));
			}
		for (let y = 7; y < 12; y += 3.2)
			for (let i = -5; i <= 5; i++) {
				const an = hash(i * 7 + y * 3);
				quader(b, i * 2.5 - 0.75, i * 2.5 + 0.75, y, y + 2.1, -0.05, 0, L('#C9C4BA'));
				quader(b, i * 2.5 - 0.62, i * 2.5 + 0.62, y + 0.1, y + 2, -0.07, -0.05, an > 0.55 ? LEUCHT('#E8B878', 0.0) : L('#26324F', RM.metall));
			}
	}),
);
/** `u` 0 = dunkel und leer, 1 = Kunstfläche. */
export const ladenObjekte = (u: number, t: number): RaumObjekt[] => {
	const k = (a: number, c: number) => {
		const x = Math.max(0, Math.min(1, (u - a) / (c - a)));
		return x * x * (3 - 2 * x);
	};
	const hell = k(0, 0.35);
	return [
		{mesh: aussen()},
		{
			fluechtig: true,
			mesh: netz((b) => {
				const g = (c0: number[], c1: number[]): [number, number, number] => [0, 1, 2].map((i) => Math.round(c0[i] + (c1[i] - c0[i]) * hell)) as [number, number, number];
				const wand = L(g([108, 110, 126], [244, 240, 232]), RM.putz, 0, 3);
				b.quad([-X, 0.45, T], [X, 0.45, T], [X, Y1 + 0.2, T], [-X, Y1 + 0.2, T], wand);
				b.quad([-X, 0.45, 0.3], [-X, 0.45, T], [-X, Y1 + 0.2, T], [-X, Y1 + 0.2, 0.3], wand);
				b.quad([X, 0.45, T], [X, 0.45, 0.3], [X, Y1 + 0.2, 0.3], [X, Y1 + 0.2, T], wand);
				b.quad([-X, Y1 + 0.2, 0.3], [-X, Y1 + 0.2, T], [X, Y1 + 0.2, T], [X, Y1 + 0.2, 0.3], L(g([58, 60, 72], [226, 222, 214]), RM.matt));
				b.quad([-X, 0.45, 0.3], [X, 0.45, 0.3], [X, 0.45, T], [-X, 0.45, T], L(g([62, 60, 66], [186, 168, 142]), RM.holz, 0, 5));
				// leere Regale verschwinden nach hinten
				const weg = k(0.05, 0.4);
				if (weg < 0.99) for (const x of [-3.4, 0, 3.4]) for (const y of [1.3, 2.3, 3.3]) quader(b, x - 1.3 * (1 - weg), x + 1.3 * (1 - weg), y, y + 0.06, T - 0.5, T - 0.02, L('#4A4E5E'));
				// Lichtschiene mit Strahlern
				quader(b, -X + 0.4, X - 0.4, Y1 - 0.02, Y1 + 0.05, 2.4, 2.5, L('#2B3350', RM.metall));
				for (const x of [-3.8, -1.3, 1.3, 3.8]) {
					rohr(b, [x, Y1 - 0.02, 2.45], [x, Y1 - 0.26, 2.62], 0.09, 0.11, L('#2B3350', RM.metall), 12);
					kugel(b, [x, Y1 - 0.28, 2.63], 0.08, LEUCHT('#FFF0CC', 0.95 * hell), 8);
					if (hell > 0.05) rohr(b, [x, Y1 - 0.3, 2.65], [x * 0.92, 1.1, 3.6], 0.06, 0.85, L('#FFE9C0', RM.strahl, 0.13 * hell), 18, false);
				}
				// Sockel und Objekte
				const sockel = (x: number, z: number, h: number, a: number, objekt: (y: number, q: number) => void) => {
					const q = k(a, a + 0.32);
					if (q < 0.01) return;
					quader(b, x - 0.46, x + 0.46, 0.45, 0.45 + h * q, z - 0.46, z + 0.46, L('#FBFAF6', RM.putz, 0, 1));
					if (q > 0.6) objekt(0.45 + h * q, Math.min(1, (q - 0.6) / 0.4));
				};
				const dr = t * 0.02;
				sockel(-3.5, 2.6, 1.0, 0.2, (y, q) => {
					kugel(b, [-3.5, y + 0.42 * q, 2.6], 0.42 * q, L('#FF5C8A', RM.metall), 22);
					kugel(b, [-3.26, y + 1.0 * q, 2.5], 0.26 * q, L('#4FC3FF', RM.metall), 18);
					kugel(b, [-3.56, y + 1.42 * q, 2.6], 0.16 * q, L('#FFD27A', RM.metall), 14);
				});
				sockel(-0.2, 3.7, 0.75, 0.3, (y, q) => {
					for (let i = 0; i < 4; i++) {
						const r = (0.95 - i * 0.2) * q;
						const w = dr * (i % 2 ? 1 : -1) + i * 0.8;
						const f = ['#6F5BE0', '#FF8A3A', '#3FC6A0', '#FF5C8A'][i];
						ringstueck(b, r - 0.07, r, 0, Math.PI * 2, 0.08, L(f, RM.metall), (a, rr, d): V3 => {
							const [x, yy] = [Math.cos(a) * rr, Math.sin(a) * rr];
							return [-0.2 + x * Math.cos(w) + d * Math.sin(w), y + 1.02 * q + yy, 3.7 - x * Math.sin(w) + d * Math.cos(w)];
						}, 44);
					}
				});
				sockel(2.7, 2.7, 0.9, 0.4, (y, q) => {
					for (let i = 0; i < 9; i++) {
						const w = dr + i * 0.32;
						const h = 0.13 * q;
						b.box([2.7, 2.7], (0.42 - i * 0.03) * q, (0.42 - i * 0.03) * q, y + i * h, y + i * h + h * 0.86, L(['#FFB03A', '#FF7A4A', '#F0487A', '#A24BE0', '#5A6CF0'][i % 5], RM.matt), w);
					}
				});
				// Bilder an der Rückwand
				const m = k(0.35, 0.7);
				([[-3.1, '#3FA6E8', '#FFD27A'], [2.0, '#FF7A5A', '#6F5BE0'], [4.1, '#5FC08A', '#F6F2E8']] as const).forEach(([x, f, g2], i) => {
					if (m < 0.02) return;
					quader(b, x - 0.78 * m, x + 0.78 * m, 2.1, 4.0, T - 0.08, T - 0.02, L('#2B3350'));
					quader(b, x - 0.7 * m, x + 0.7 * m, 2.18, 3.92, T - 0.1, T - 0.08, L(f, RM.licht, 0.03));
					rohr(b, [x + (i - 1) * 0.18, 3.1, T - 0.1], [x + (i - 1) * 0.18, 3.1, T - 0.12], 0.42 * m, 0.42 * m, L(g2, RM.licht, 0.04), 28);
					b.quad([x - 0.7 * m, 2.18, T - 0.115], [x + 0.7 * m, 2.18, T - 0.115], [x + 0.7 * m, 2.6 + i * 0.14, T - 0.115], [x - 0.7 * m, 2.9 - i * 0.2, T - 0.115], L('#FFFFFF', RM.licht, 0.03));
				});
				// Schmucktisch vorn rechts
				const s = k(0.5, 0.85);
				if (s > 0.02) {
					quader(b, 3.55, 4.95, 0.45, 0.45 + 0.75 * s, 0.9, 1.7, L('#C98F54', RM.holz, 0, 3));
					const y = 0.45 + 0.75 * s;
					quader(b, 3.75, 4.75, y, y + 0.03, 1.0, 1.6, L('#26304E'));
					for (const [x, r] of [[4.02, 0.13], [4.44, 0.1]]) ringstueck(b, r - 0.028, r, 0, Math.PI * 2, 0.05, L('#FFD27A', RM.metall), (a, rr, d): V3 => [x + Math.cos(a) * rr, y + 0.03 + r + Math.sin(a) * rr, 1.3 + d], 30);
					b.spitze([[4.0, 1.28], [4.05, 1.28], [4.05, 1.33], [4.0, 1.33]], y + 0.29, [4.02, y + 0.37, 1.3], L('#8FF0FF', RM.licht, 0.5));
				}
				// Glas: schwache Spiegelstreifen
				for (const [x, w, a] of [[-4.2, 0.9, 0.05], [-2.9, 0.3, 0.035], [0.6, 1.1, 0.045], [2.2, 0.35, 0.03], [3.6, 0.7, 0.04]]) b.quad([x, Y0, -0.02], [x + w, Y0, -0.02], [x + w + 1.3, Y1, -0.02], [x + 1.3, Y1, -0.02], L('#BFD8FF', RM.strahl, a * 2.4), 1, 1);
			}),
		},
	];
};
export const ladenLicht = (u: number): RaumLicht => {
	const h = Math.max(0, Math.min(1, u / 0.35));
	return {
		oben: [0.52 - 0.13 * h, 0.56 - 0.16 * h, 0.78 - 0.3 * h],
		unten: [0.34 - 0.06 * h, 0.35 - 0.08 * h, 0.46 - 0.14 * h],
		dunst: {farbe: [0.012, 0.018, 0.05], dichte: 0.008, max: 0.5},
		himmel: {zenit: [0.01, 0.016, 0.06], horizont: [0.08, 0.07, 0.17], sterne: 0.3},
		lampen: [
			...[-3.6, -0.2, 2.7].map((x) => ({pos: [x, 4.3, 1.7] as V3, farbe: [3.4 * h, 3.0 * h, 2.3 * h] as V3, radius: 9})),
			{pos: [4.2, 3.3, 0.8] as V3, farbe: [1.7 * h, 1.4 * h, 1.0 * h] as V3, radius: 5},
			{pos: [0, 3.2, -2.2] as V3, farbe: [1.3 + 0.4 * h, 1.4 + 0.1 * h, 2.0 - 0.7 * h] as V3, radius: 14},
			{pos: [-9, 4.4, -4] as V3, farbe: [1.8, 1.3, 0.8] as V3, radius: 13},
			{pos: [9, 4.4, -4] as V3, farbe: [1.8, 1.3, 0.8] as V3, radius: 13},
		],
		spiegel: 0.62,
		bloom: 0.75,
		saettigung: 1.1,
	};
};
