/**
 * Eine namenlose Innenstadtstraße (kein bestimmter Ort): nachts mit freier Rettungsgasse und Rettungswagen, am Neujahrsmorgen mit Abfall,
 * Kehrmaschine und den 44 Tonnen als räumliche Zahl. Schichten auf dem Boden mindestens 0,02 auseinander (kein Z-Fighting).
 */
import {kehrmaschine, rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import {hash, type V3} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {baum, laterne, turm, zeile} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {papierkorb} from './arten.ts';
import {einmal, kugel, L, netz, quader, RAUM, type RaumLicht, type RaumObjekt, RM, rohr, setze} from './raum.ts';

const strasse = einmal(() =>
	netz((b) => {
		b.quad([-4.4, 0, -24], [4.4, 0, -24], [4.4, 0, 96], [-4.4, 0, 96], L('#4B5064', RM.asphalt));
		for (const s of [-1, 1]) {
			const [a, c] = s > 0 ? [4.4, 9.4] : [-9.4, -4.4];
			quader(b, a, c, 0, 0.14, -24, 96, L('#8A8794', RM.pflaster));
			quader(b, s > 0 ? 4.34 : -4.56, s > 0 ? 4.56 : -4.34, 0, 0.165, -24, 96, L('#A9ABB8', RM.beton));
			const farben = ['#B9A78E', '#9FAAC0', '#C2B2A2', '#A7AFC4', '#BFA79A', '#A9B4C6'];
			let z = -20;
			for (let i = 0; i < 6; i++) {
				const w = 13 + ((i * 5 + (s > 0 ? 3 : 0)) % 7);
				zeile(b, s * 8.6, s as 1 | -1, z, z + w, 14 + ((i * 7 + (s > 0 ? 2 : 0)) % 6), farben[(i + (s > 0 ? 2 : 0)) % 6], i * 5 + (s > 0 ? 40 : 4));
				z += w + 0.05;
			}
			for (const q of [3, 17, 31, 45, 59]) laterne(b, s * 5.2, q, 5);
			for (const q of [10, 24, 38, 52]) baum(b, s * 5.6, q, 4.6, ['#5A4A3C', '#6A5846'], q + s, 0);
		}
		for (let z = -20; z < 90; z += 4.5) b.quad([-0.07, 0.022, z], [0.07, 0.022, z], [0.07, 0.022, z + 2], [-0.07, 0.022, z + 2], L('#D9DDE8', RM.beton));
		[[-26, 13, 92], [-10, 12, 124], [5, 11, 150], [20, 13, 108], [34, 12, 84]].forEach(([x, w, h], i) => turm(b, x, 104 + (i % 2) * 10, w, h, i * 23 + 6, 0.34));
	}),
);
/** Neutrales geparktes Auto (keine Marke, kein Kennzeichen). */
const auto = (b: MeshBuilder, x: number, z: number, farbe: string) => {
	const l = L(farbe, RM.metall);
	const g = L('#131B30', RM.metall);
	quader(b, x - 0.86, x + 0.86, 0.3, 0.86, z - 2.05, z + 2.05, l);
	const [z0, z1, z2, z3] = [z - 1.05, z - 0.5, z + 1.1, z + 1.75];
	const [w0, w1] = [0.8, 0.64];
	const P = (s: number, u: 0 | 1, q: number): V3 => [x + s * (u ? w1 : w0), u ? 1.42 : 0.84, q];
	b.quad(P(-1, 0, z0), P(1, 0, z0), P(1, 1, z1), P(-1, 1, z1), g);
	b.quad(P(1, 0, z3), P(-1, 0, z3), P(-1, 1, z2), P(1, 1, z2), g);
	b.quad(P(1, 0, z0), P(1, 0, z3), P(1, 1, z2), P(1, 1, z1), g);
	b.quad(P(-1, 0, z3), P(-1, 0, z0), P(-1, 1, z1), P(-1, 1, z2), g);
	quader(b, x - 0.66, x + 0.66, 1.4, 1.46, z1 - 0.04, z2 + 0.04, l);
	for (const s of [-1, 1]) {
		for (const q of [-1.3, 1.3]) {
			rohr(b, [x + s * 0.68, 0.32, z + q], [x + s * 0.89, 0.32, z + q], 0.32, 0.32, L('#14161D'), 20);
			rohr(b, [x + s * 0.86, 0.32, z + q], [x + s * 0.92, 0.32, z + q], 0.19, 0.17, L('#B9C2D0', RM.metall), 16);
		}
		quader(b, x + s * 0.66 - 0.16, x + s * 0.66 + 0.16, 0.6, 0.72, z - 2.09, z - 1.9, L('#E8EDF6', RM.metall));
		quader(b, x + s * 0.68 - 0.14, x + s * 0.68 + 0.14, 0.62, 0.74, z + 1.9, z + 2.09, L('#A81E2A', RM.metall));
	}
	quader(b, x - 0.8, x + 0.8, 0.3, 0.42, z - 2.11, z - 1.9, L('#22283A'));
};
const autos = einmal(() =>
	netz((b) => {
		const f = ['#5E6C8A', '#A9B1C0', '#2F4468', '#7A3A42', '#D5D9E2', '#3F5A4C'];
		for (let i = 0; i < 8; i++) {
			auto(b, -3.35, -1.5 + i * 5.6, f[i % 6]);
			auto(b, 3.35, 0.8 + i * 5.6, f[(i + 3) % 6]);
		}
	}),
);
const rtw = einmal(() => netz((b) => rettungswagen(b, RAUM, {blau: 0.6, licht: 0.6})));
/** `u` 0–1: Leuchtband der freien Gasse; Rettungswagen fährt ruhig auf die Kamera zu. */
export const nachtObjekte = (u: number, z: number, t: number): RaumObjekt[] => [
	{mesh: strasse()},
	{mesh: autos()},
	{mesh: rtw(), matrix: setze(0, 0, z, 0)},
	{
		fluechtig: true,
		mesh: netz((b) => {
			for (const s of [-1, 1]) b.balken([s * 1.98, 0.05, -10], [s * 1.98, 0.05, -10 + 62 * u], 0.1, 0.05, L('#5FF0A0', RM.licht, 0.6));
			for (let i = 0; i < 7; i++) {
				const q = -7.5 + i * 2.6 - ((t * 0.05) % 2.6);
				if (q > z - 4.4 || q < -9 || u < 0.3) continue;
				for (const s of [-1, 1]) b.balken([0, 0.05, q - 0.55], [s * 0.78, 0.05, q + 0.2], 0.16, 0.05, L('#5FF0A0', RM.licht, 0.5));
			}
		}),
	},
];
export const nachtLicht = (z: number, t: number): RaumLicht => ({
	oben: [0.26, 0.31, 0.5],
	unten: [0.13, 0.13, 0.19],
	sonne: {richtung: [-0.45, 0.72, -0.5], farbe: [0.78, 0.86, 1.12], schatten: {mitte: [0, 0, 8], halb: 19}},
	dunst: {farbe: [0.035, 0.046, 0.12], dichte: 0.0105, max: 0.78},
	himmel: {zenit: [0.01, 0.018, 0.064], horizont: [0.08, 0.1, 0.25], glut: [0.12, 0.08, 0.1], glutAz: 0, sterne: 0.3},
	lampen: [
		{pos: [0, 1.1, z - 5], farbe: [2.8, 2.5, 2.0], radius: 9},
		{pos: [0, 3.5, z - 1.2], farbe: [0.2, 0.55, 2.0 + 0.35 * Math.sin(t * 0.08)], radius: 9},
		...[3, 17, 31].flatMap((q) => [-1, 1].map((s) => ({pos: [s * 5.0, 4.8, q] as V3, farbe: [2.3, 1.75, 1.05] as V3, radius: 10}))),
	],
	spiegel: 0.42,
	bloom: 0.8,
	saettigung: 1.12,
});

/* ------------------------------------------------------------------ Neujahrsmorgen */

/** Spur der Kehrmaschine. */
export const SPUR = -0.7;
const B = 1.42;
type Stueck = {x: number; z: number; art: number; r: number; k: number};
const MUELL: Stueck[] = new Array(230).fill(0).map((_, i) => {
	const rand = hash(i * 13 + 5) > 0.62;
	const x = rand ? (hash(i * 7) > 0.5 ? 1 : -1) * (3.1 + hash(i * 3) * 1.1) : -3.9 + hash(i * 3 + 1) * 7.8;
	return {x, z: -4 + hash(i * 11 + 2) * 46, art: Math.floor(hash(i * 17 + 9) * 6), r: hash(i * 19) * 6.28, k: 1.2 + 0.5 * hash(i * 23)};
});
/** Neutrale Hinterlassenschaften: Flasche, Becher, Papier, Pappröhren, Karton, Luftschlange (keine Marken). */
const stueck = (b: MeshBuilder, q: Stueck, x: number, z: number, s: number, dreh: number) => {
	const k = q.k * s;
	const [c, n] = [Math.cos(q.r + dreh), Math.sin(q.r + dreh)];
	const P = (u: number, y: number, v: number): V3 => [x + (u * c + v * n) * k, y * k + 0.03, z + (-u * n + v * c) * k];
	if (q.art === 0) {
		const g = L(q.k > 1.45 ? '#2F7A4A' : '#6B4A24', RM.metall);
		rohr(b, P(-0.15, 0.05, 0), P(0.06, 0.05, 0), 0.048 * k, 0.048 * k, g, 10);
		rohr(b, P(0.06, 0.05, 0), P(0.11, 0.05, 0), 0.048 * k, 0.018 * k, g, 10, false);
		rohr(b, P(0.11, 0.05, 0), P(0.18, 0.05, 0), 0.018 * k, 0.02 * k, g, 8);
	} else if (q.art === 1) rohr(b, P(-0.07, 0.055, 0), P(0.08, 0.06, 0.02), 0.04 * k, 0.058 * k, L(q.k > 1.42 ? '#F1F3F7' : '#D8404A'), 12);
	else if (q.art === 2) b.poly([P(-0.14, 0.02, -0.1), P(0.13, 0.05, -0.09), P(0.15, 0.03, 0.1), P(-0.11, 0.07, 0.11)], L(q.k > 1.42 ? '#E9E4D8' : '#C9D4EA'), [0, 1, 0]);
	else if (q.art === 3) {
		rohr(b, P(-0.13, 0.04, 0), P(0.13, 0.04, 0), 0.036 * k, 0.036 * k, L(q.k > 1.45 ? '#C93A4E' : '#3E6FB8'), 10);
		rohr(b, P(-0.02, 0.04, 0), P(0.02, 0.04, 0), 0.042 * k, 0.042 * k, L('#F0C050'), 10);
	} else if (q.art === 4) {
		b.poly([P(-0.16, 0.16, -0.13), P(0.16, 0.16, -0.13), P(0.16, 0.16, 0.13), P(-0.16, 0.16, 0.13)].reverse(), L('#B98A5A'), [0, 1, 0]);
		const e: [number, number][] = [[-0.16, -0.13], [0.16, -0.13], [0.16, 0.13], [-0.16, 0.13]];
		e.forEach(([u, v], i) => {
			const [u2, v2] = e[(i + 1) % 4];
			b.quad(P(u, 0, v), P(u2, 0, v2), P(u2, 0.16, v2), P(u, 0.16, v), L('#A67848'));
		});
	} else
		for (let i = 0; i < 5; i++) b.balken(P(-0.16 + i * 0.065, 0.02 + 0.03 * (i % 2), 0.05 * Math.sin(i * 2)), P(-0.1 + i * 0.065, 0.02 + 0.03 * ((i + 1) % 2), 0.05 * Math.sin(i * 2 + 2)), 0.022 * k, 0.008 * k, L(['#FFC23E', '#E85A9A', '#4AA8E8'][Math.floor(q.k * 10) % 3]));
};
const inSpur = (q: Stueck) => Math.abs(q.x - SPUR) < B;
const liegt = einmal(() => netz((b) => MUELL.filter((q) => !inSpur(q)).forEach((q) => stueck(b, q, q.x, q.z, 1, 0))));
const korb = einmal(() =>
	netz((b) => {
		papierkorb(b, 5.0, 5.2, 1);
		papierkorb(b, -5.0, 14.2, 1);
		for (let i = 0; i < 7; i++) stueck(b, {x: 0, z: 0, art: i % 5, r: i * 1.7, k: 1.35}, 4.55 + hash(i * 3) * 0.95, 4.5 + hash(i * 7) * 1.2, 1, 0);
	}),
);
const Z44 = einmal(() => netz((b) => zahl3d(b, '44', 4.4, 1, {front: L('#FFC23E', RM.licht, 0.2), seite: L('#A8620F', RM.metall)})));
/** `z` Position der Kehrmaschine (fährt in −z auf die Kamera zu), `an` 0–1 Erscheinen der 44. */
export const morgenObjekte = (z: number, an: number, t: number): RaumObjekt[] => {
	const besen = z - 2.42;
	return [
		{mesh: strasse()},
		{mesh: liegt()},
		{mesh: korb()},
		...(an > 0.01 ? [{mesh: Z44(), matrix: setze(-0.1, 10.6 - (1 - an) * 1.6, 17.5, -0.05, Math.max(0.05, an))}] : []),
		{
			fluechtig: true,
			mesh: netz((b) => {
				// gereinigte, noch feuchte Bahn hinter der Maschine
				b.quad([SPUR - B, 0.045, z - 1.2], [SPUR + B, 0.045, z - 1.2], [SPUR + B, 0.045, 60], [SPUR - B, 0.045, 60], L('#2E3446', RM.asphalt));
				for (const q of MUELL) {
					if (!inSpur(q)) continue;
					const d = q.z - besen;
					if (d > 1.05) continue;
					const u = Math.max(0, Math.min(1, (d + 0.62) / 1.5));
					const e = u * u * (3 - 2 * u);
					stueck(b, q, q.x + (SPUR - q.x) * e, q.z + 0.5 * e, 1 - 0.75 * e * e, e * 5 * (q.x > SPUR ? 1 : -1));
				}
			}),
		},
		{fluechtig: true, mesh: netz((b) => kehrmaschine(b, RAUM, {w: -z / 0.38, buerste: t * 0.42, warn: 0.5 + 0.35 * Math.sin(t * 0.12)})), matrix: setze(SPUR, 0.02, z, 0)},
	];
};
export const morgenLicht = (z: number, an: number): RaumLicht => ({
	oben: [0.5, 0.52, 0.66],
	unten: [0.3, 0.25, 0.25],
	sonne: {richtung: [0.62, 0.42, -0.62], farbe: [1.75, 1.2, 0.82], schatten: {mitte: [0, 0, 8], halb: 18}},
	dunst: {farbe: [0.42, 0.32, 0.34], dichte: 0.0085, max: 0.62},
	himmel: {zenit: [0.14, 0.2, 0.42], horizont: [0.78, 0.5, 0.42], glut: [0.7, 0.34, 0.14], glutAz: 0.1, wolken: 0.6},
	lampen: [
		{pos: [SPUR, 1.0, z - 4], farbe: [1.5, 1.3, 1.0], radius: 6},
		{pos: [SPUR - 0.4, 2.9, z - 0.8], farbe: [1.6, 0.95, 0.25], radius: 5},
		{pos: [0.2, 12.4, 13.5], farbe: [2.6 * an, 1.7 * an, 0.6 * an], radius: 9},
		...[3, 17].flatMap((q) => [-1, 1].map((s) => ({pos: [s * 5.0, 4.8, q] as V3, farbe: [1.1, 0.8, 0.45] as V3, radius: 8}))),
	],
	spiegel: 0.4,
	bloom: 0.6,
	saettigung: 1.12,
});
/** Einzelstück für den Mainkai (Szene „mitnehmen“). */
export const FLASCHE = (b: MeshBuilder, p: V3, neig: number, farbe = '#2F7A4A') => {
	const l = L(farbe, RM.metall);
	const P = (h: number): V3 => [p[0] + Math.sin(neig) * h, p[1] + Math.cos(neig) * h, p[2]];
	rohr(b, P(-0.15), P(0.06), 0.044, 0.044, l, 16);
	rohr(b, P(0.06), P(0.12), 0.044, 0.017, l, 16, false);
	rohr(b, P(0.12), P(0.2), 0.017, 0.018, l, 12);
	rohr(b, P(-0.08), P(0.02), 0.0475, 0.0475, L('#F0ECE0'), 16, false);
	kugel(b, P(0.205), 0.019, L('#C9A23A', RM.metall), 8);
};
