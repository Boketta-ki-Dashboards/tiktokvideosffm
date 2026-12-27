/** Rückblick 2025/26: 166 Brände (abstraktes Feuersymbol), 269 Rettungsdiensteinsätze, häufige kleine Brände (Papierkorb, Müllbehälter, Hecke). Keine Großbrände. */
import {rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import {hash} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {laterne, turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {einmal, kugel, L, netz, quader, RAUM, type RaumLicht, type RaumObjekt, RM, rohr, setze} from './raum.ts';

export const GRUPPE = {feuer: -7.2, rettung: 1.2, klein: 10.4} as const;

export const papierkorb = (b: MeshBuilder, x: number, z: number, s = 1) => {
	rohr(b, [x, 0.02, z], [x, 0.1, z], 0.3 * s, 0.3 * s, L('#2A2F3E', RM.metall), 24);
	rohr(b, [x, 0.1, z], [x, 0.98 * s, z], 0.33 * s, 0.37 * s, L('#3E7A5C', RM.metall), 28, false);
	for (let i = 0; i < 14; i++) {
		const w = (i / 14) * Math.PI * 2;
		b.balken([x + Math.cos(w) * 0.355 * s, 0.18, z + Math.sin(w) * 0.355 * s], [x + Math.cos(w) * 0.385 * s, 0.9 * s, z + Math.sin(w) * 0.385 * s], 0.05, 0.03, L('#2F5E47', RM.metall));
	}
	rohr(b, [x, 0.96 * s, z], [x, 1.03 * s, z], 0.41 * s, 0.41 * s, L('#26483A', RM.metall), 28, false);
	rohr(b, [x, 0.8 * s, z], [x, 0.84 * s, z], 0.34 * s, 0.34 * s, L('#1A1D26'), 24);
};
export const tonne = (b: MeshBuilder, x: number, z: number) => {
	const g = L('#4A5468', RM.metall);
	quader(b, x - 0.62, x + 0.62, 0.16, 1.16, z - 0.42, z + 0.42, g);
	quader(b, x - 0.68, x + 0.68, 1.18, 1.27, z - 0.48, z + 0.48, L('#39424F', RM.metall));
	for (let i = 0; i < 4; i++) quader(b, x - 0.5 + i * 0.29, x - 0.42 + i * 0.29, 0.26, 1.08, z - 0.45, z - 0.38, L('#39424F', RM.metall));
	for (const s of [-1, 1]) {
		rohr(b, [x + s * 0.5, 0.1, z - 0.36], [x + s * 0.56, 0.1, z - 0.36], 0.1, 0.1, L('#171A23'), 14);
		b.balken([x + s * 0.4, 1.33, z - 0.5], [x + s * 0.14, 1.33, z - 0.5], 0.04, 0.04, L('#2A303B', RM.metall));
	}
};
export const hecke = (b: MeshBuilder, x0: number, x1: number, z: number, h = 1.15) => {
	quader(b, x0 + 0.12, x1 - 0.12, 0.04, h * 0.86, z - 0.26, z + 0.26, L('#1E3A2A'));
	const n = Math.round((x1 - x0) * 34);
	for (let i = 0; i < n; i++) {
		const [p, q, r] = [hash(i * 3 + 1), hash(i * 5 + 2), hash(i * 7 + 3)];
		kugel(b, [x0 + p * (x1 - x0), 0.16 + q * (h - 0.2), z - 0.34 + r * 0.68], 0.13 + 0.07 * hash(i * 11), L(['#2F6B45', '#3A7A4E', '#28593A', '#47885A'][i % 4], RM.matt, 0, i), 7, 0.9);
	}
};
/** Fassade wie `haus` aus #45, aber Rahmen, Fenster und Markisen greifen in die Wand (keine Rückseite liegt auf der Wandebene → kein Kantenflimmern). */
const fassade = (b: MeshBuilder, x0: number, x1: number, z: number, h: number, farbe: string, seed: number) => {
	quader(b, x0, x1, 0, h, z, z + 8, L(farbe, RM.putz, 0, seed));
	quader(b, x0 - 0.1, x1 + 0.1, h, h + 0.3, z - 0.18, z + 8, L('#5A6076'));
	const n = Math.max(2, Math.round((x1 - x0) / 1.9));
	const w = (x1 - x0) / n;
	for (let y = 4.6; y < h - 1.9; y += 3)
		for (let i = 0; i < n; i++) {
			const a = x0 + i * w + w * 0.22;
			const an = hash(seed * 31 + i * 7 + Math.round(y) * 13);
			quader(b, a - 0.1, a + w * 0.56 + 0.1, y - 0.1, y + 1.9, z - 0.05, z + 0.12, L('#D9D4CA'));
			quader(b, a, a + w * 0.56, y, y + 1.8, z - 0.075, z + 0.06, an > 0.42 ? L(an > 0.75 ? '#FFE2AE' : '#FFC877', RM.licht, 0.02 + an * 0.1) : L('#26324F', RM.metall));
		}
	const m = Math.max(1, Math.round((x1 - x0) / 4));
	const q = (x1 - x0) / m;
	for (let i = 0; i < m; i++) {
		const a = x0 + i * q + 0.3;
		quader(b, a - 0.12, a + q - 0.48, 0.3, 3.7, z - 0.1, z + 0.12, L('#2B3350', RM.metall));
		quader(b, a, a + q - 0.6, 0.5, 3.0, z - 0.135, z + 0.06, L(['#FFD89A', '#FFE9C6', '#CFE4FF'][(seed + i) % 3], RM.licht, 0.1));
		quader(b, a - 0.12, a + q - 0.48, 3.12, 3.66, z - 0.22, z + 0.03, L(['#A8324A', '#2F5FA8', '#3D8A6A', '#B8803A'][(seed + i) % 4]));
	}
};
/** Stilisierte Flamme aus ineinanderliegenden Tropfen (Symbol, kein realistisches Feuer). */
export const flamme = (b: MeshBuilder, x: number, y: number, z: number, h: number, t: number, saat = 0) => {
	const tropfen = (px: number, pz: number, hh: number, r: number, farbe: string, k: number, w: number) => {
		const n = 11;
		const R = (u: number) => r * (u < 0.28 ? Math.sqrt(Math.max(0, 1 - ((0.28 - u) / 0.28) ** 2)) : Math.cos(((u - 0.28) / 0.72) * (Math.PI / 2)) ** 1.15);
		const X = (u: number) => px + Math.sin(t * 0.13 + saat + w + u * 2.6) * hh * 0.075 * u * u;
		for (let i = 0; i < n; i++) rohr(b, [X(i / n), y + (i / n) * hh, pz], [X((i + 1) / n), y + ((i + 1) / n) * hh, pz], R(i / n), R((i + 1) / n), L(farbe, RM.licht, k), 16, false);
	};
	const p = (w: number) => 1 + 0.06 * Math.sin(t * 0.17 + saat + w);
	const r = h * 0.27;
	tropfen(x - r * 0.95, z + 0.05 * h, h * 0.58 * p(1), r * 0.62, '#F4561C', 0.22, 1);
	tropfen(x + r * 0.98, z + 0.05 * h, h * 0.66 * p(2), r * 0.6, '#F4561C', 0.22, 2);
	tropfen(x, z, h * p(0), r, '#FF6E1E', 0.28, 0);
	tropfen(x + r * 0.1, z - r * 0.58, h * 0.68 * p(3), r * 0.66, '#FFAE2E', 0.45, 0.4);
	tropfen(x - r * 0.02, z - r * 1.02, h * 0.42 * p(4), r * 0.4, '#FFE99A', 0.75, 0.8);
};
const tasche = (b: MeshBuilder, x: number, z: number) => {
	quader(b, x - 0.62, x + 0.62, 0.05, 0.66, z - 0.3, z + 0.3, L('#D0222E'));
	quader(b, x - 0.64, x + 0.64, 0.3, 0.38, z - 0.325, z + 0.325, L('#F6F3C8', RM.licht, 0.12));
	quader(b, x - 0.5, x + 0.5, 0.67, 0.72, z - 0.22, z + 0.22, L('#A81822'));
	b.balken([x - 0.24, 0.72, z], [x - 0.2, 0.92, z], 0.05, 0.05, L('#1B1E27'));
	b.balken([x + 0.24, 0.72, z], [x + 0.2, 0.92, z], 0.05, 0.05, L('#1B1E27'));
	b.balken([x - 0.22, 0.92, z], [x + 0.22, 0.92, z], 0.06, 0.05, L('#1B1E27'));
	// neutrale Pulslinie statt eines geschützten Zeichens
	const p: [number, number][] = [[-0.42, 0.5], [-0.18, 0.5], [-0.1, 0.62], [0.0, 0.42], [0.09, 0.56], [0.15, 0.5], [0.42, 0.5]];
	for (let i = 0; i < p.length - 1; i++) b.balken([x + p[i][0], p[i][1], z - 0.34], [x + p[i + 1][0], p[i + 1][1], z - 0.34], 0.035, 0.03, L('#FFFFFF', RM.licht, 0.3));
};
const kulisse = einmal(() =>
	netz((b) => {
		b.quad([-70, 0, -30], [90, 0, -30], [90, 0, 90], [-70, 0, 90], L('#8C8A98', RM.pflaster));
		[[-34, -17, 17, '#A7AFC4'], [-17, -2, 20, '#C3B39A'], [-2, 13, 16, '#A9B4C6'], [13, 29, 19, '#BFA79A'], [29, 48, 17, '#AEB6C8']].forEach(([x0, x1, h, f], i) => fassade(b, x0 as number, x1 as number, 17, h as number, f as string, i * 7 + 3));
		[[-30, 11, 96], [-12, 12, 130], [6, 11, 84], [22, 12, 112], [40, 11, 90]].forEach(([x, w, h], i) => turm(b, x, 96, w, h, i * 29 + 11, 0.34));
		for (const x of [-12.4, -2.6, 6.4, 15.6]) laterne(b, x, 11.4, 4.8);
		// Feuerschale als abstraktes Symbol auf Sockel
		const x = GRUPPE.feuer;
		rohr(b, [x, 0.03, 4.4], [x, 0.5, 4.4], 1.5, 1.42, L('#262E48', RM.metall), 48);
		rohr(b, [x, 0.52, 4.4], [x, 0.6, 4.4], 1.36, 1.36, L('#FF7A2E', RM.licht, 0.25), 48);
		tasche(b, GRUPPE.rettung - 2.75, 2.5);
		papierkorb(b, GRUPPE.klein - 2.4, 4.0, 1.1);
		tonne(b, GRUPPE.klein, 4.6);
		hecke(b, GRUPPE.klein + 1.6, GRUPPE.klein + 4.6, 4.7);
	}),
);
const rtw = einmal(() => netz((b) => rettungswagen(b, RAUM, {blau: 0.5, licht: 0.45})));
const zahl = (text: string, front: string, seite: string) => einmal(() => netz((b) => zahl3d(b, text, 2.2, 0.55, {front: L(front, RM.licht, 0.2), seite: L(seite, RM.metall)})));
const Z166 = zahl('166', '#FFB23E', '#B2560F');
const Z269 = zahl('269', '#CFE8FF', '#3F78B8');
/** `a`, `c` 0–1: Erscheinen der beiden Zahlen; `k` 0–1: kleine Symbolflammen am Papierkorb, Müllbehälter und an der Hecke. */
export const artenObjekte = (a: number, c: number, k: number, t: number): RaumObjekt[] => [
	{mesh: kulisse()},
	{mesh: rtw(), matrix: setze(GRUPPE.rettung + 0.7, 0, 5.4, 0.86)},
	...(a > 0.01 ? [{mesh: Z166(), matrix: setze(GRUPPE.feuer + 0.2, 6.5 - (1 - a) * 0.8, 4.4, 0.06, Math.max(0.05, a))}] : []),
	...(c > 0.01 ? [{mesh: Z269(), matrix: setze(GRUPPE.rettung + 0.2, 6.5 - (1 - c) * 0.8, 4.4, -0.04, Math.max(0.05, c))}] : []),
	{
		fluechtig: true,
		mesh: netz((b) => {
			flamme(b, GRUPPE.feuer, 0.62, 4.4, 1.85, t);
			if (k > 0.02) {
				flamme(b, GRUPPE.klein - 2.4, 0.96, 4.0, 0.62 * k, t, 2);
				flamme(b, GRUPPE.klein + 0.15, 1.28, 4.5, 0.5 * k, t, 4);
				flamme(b, GRUPPE.klein + 3.0, 1.0, 4.45, 0.55 * k, t, 6);
			}
		}),
	},
];
export const artenLicht = (k: number, t: number): RaumLicht => ({
	oben: [0.27, 0.31, 0.5],
	unten: [0.13, 0.13, 0.2],
	sonne: {richtung: [-0.45, 0.62, -0.7], farbe: [0.92, 0.94, 1.12], schatten: {mitte: [2, 0, 5], halb: 17}},
	dunst: {farbe: [0.03, 0.042, 0.11], dichte: 0.0075, max: 0.72},
	himmel: {zenit: [0.012, 0.02, 0.07], horizont: [0.09, 0.1, 0.24], glut: [0.13, 0.08, 0.1], glutAz: 0.2, sterne: 0.35},
	lampen: [
		{pos: [GRUPPE.feuer, 1.9, 2.9], farbe: [3.4 + 0.25 * Math.sin(t * 0.16), 1.5, 0.4], radius: 8},
		{pos: [GRUPPE.rettung - 1.2, 4.6, 0.6], farbe: [1.5, 1.7, 2.1], radius: 10},
		{pos: [GRUPPE.klein - 2.2, 1.6, 2.9], farbe: [2.4 * k, 1.1 * k, 0.3 * k], radius: 6},
		{pos: [GRUPPE.klein + 2.6, 1.9, 2.8], farbe: [2.0 * k, 0.9 * k, 0.25 * k], radius: 6},
		{pos: [GRUPPE.klein, 4.8, 0], farbe: [1.5, 1.4, 1.5], radius: 11},
		...[-12.4, -2.6, 6.4, 15.6].map((x) => ({pos: [x, 4.7, 10.6] as [number, number, number], farbe: [2.0, 1.55, 0.95] as [number, number, number], radius: 9})),
	],
	spiegel: 0.4,
	bloom: 0.75,
	saettigung: 1.1,
});
