/** „Wo trefft ihr euch?“ – Einkaufsstraße; Tüten und Preisschilder treten zurück, Bank, Tanzfläche und Leinwand entstehen (allgemeine Illustration). */
import type {V3} from '../../../world/math.ts';
import {baum, bank, laterne, LEUCHT, turm, zeile} from './kulisse.ts';
import {LOOKS, mensch, stehen} from './mensch.ts';
import {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, rohr, verschiebe} from './raum.ts';

const strasse = einmal(() =>
	netz((b) => {
		b.quad([-30, 0, -12], [30, 0, -12], [30, 0, 80], [-30, 0, 80], L('#8D8A92', RM.pflaster));
		const F = ['#C9B79C', '#B7BECC', '#D6CAB4', '#A9B4C6', '#C4A890'];
		for (let i = 0; i < 6; i++) for (const s of [-1, 1] as const) zeile(b, s * 7.4, s, -8 + i * 10.5, 2 + i * 10.5, 12 + ((i * 5 + (s > 0 ? 3 : 0)) % 7), F[(i + (s > 0 ? 2 : 0)) % 5], i * 3 + (s > 0 ? 1 : 0));
		for (const [x, w, h, k] of [[-34, 30, 150, 1], [6, 28, 206, 2], [44, 30, 132, 3], [-78, 32, 110, 4]]) turm(b, x, 210, w, h, k * 40, 0.3);
		for (const z of [2, 16, 30, 44]) for (const s of [-1, 1]) laterne(b, s * 5.6, z);
		for (const z of [22, 36]) for (const s of [-1, 1]) baum(b, s * 4.4, z, 5.4, ['#7FA05A', '#A9B45C', '#C79A48'], z + s);
	}),
);
const tuete = (i: number) => {
	const f = [['#E8556E', '#C43D56'], ['#F1EBDD', '#D5CCB8'], ['#4C86CC', '#376AAA'], ['#F0A840', '#CF8828'], ['#5FAE8E', '#458C70']][i % 5];
	return netz((b) => {
		const [w, h, d] = [[1.5, 2.1, 0.8], [1.2, 1.7, 0.7], [1.7, 2.5, 0.9], [1.1, 1.5, 0.6], [1.4, 1.9, 0.75]][i % 5];
		quader(b, -w / 2, w / 2, 0, h, -d / 2, d / 2, L(f[0]), 't');
		quader(b, -w / 2 + 0.02, w / 2 - 0.02, h - 0.3, h - 0.02, -d / 2 - 0.012, -d / 2, L(f[1]));
		quader(b, -w * 0.2, w * 0.2, h * 0.36, h * 0.6, -d / 2 - 0.012, -d / 2, L('#FFFFFF', RM.licht, 0.02));
		for (const z of [-d / 2, d / 2]) {
			let p: V3 = [-w * 0.24, h, z];
			for (let k = 1; k <= 10; k++) {
				const a = Math.PI - (k / 10) * Math.PI;
				const q: V3 = [Math.cos(a) * w * 0.24, h + Math.sin(a) * w * 0.34, z];
				b.balken(p, q, 0.05, 0.05, L('#F4EEE2'));
				p = q;
			}
		}
	});
};
const TUETEN = einmal(() => [0, 1, 2, 3, 4].map(tuete));
const schild = einmal(() =>
	netz((b) => {
		b.prism([[-0.55, -0.04], [0.55, -0.04], [0.55, 0.04], [-0.55, 0.04]], 0, 1.5, L('#FFD84A', RM.licht, 0.03));
		rohr(b, [0, 1.3, -0.05], [0, 1.3, -0.07], 0.09, 0.09, L('#4A3A14'), 14);
		for (const [x, w] of [[-0.36, 0.07], [-0.24, 0.04], [-0.14, 0.1], [0, 0.04], [0.1, 0.08], [0.23, 0.04], [0.32, 0.08]]) quader(b, x, x + w, 0.3, 0.9, -0.055, -0.04, L('#4A3A14'));
	}),
);
const TREFF = einmal(() => ({
	bank: netz((b) => {
		bank(b, 0, 0);
		rohr(b, [-1.5, 0, 0.1], [-1.5, 0.6, 0.1], 0.36, 0.44, L('#C98A5A'), 18);
		for (let i = 0; i < 9; i++) kugel(b, [-1.5 + Math.cos(i * 2.4) * 0.26, 0.76 + (i % 3) * 0.16, 0.1 + Math.sin(i * 2.4) * 0.26], 0.2, L(['#5E9A4E', '#7DB45C', '#4C8446'][i % 3]), 8);
	}),
	tanz: netz((b) => {
		rohr(b, [0, 0, 0], [0, 0.14, 0], 1.7, 1.7, L('#39306A', RM.metall), 40);
		for (let i = 0; i < 24; i++) kugel(b, [Math.cos((i / 24) * 6.283) * 1.62, 0.16, Math.sin((i / 24) * 6.283) * 1.62], 0.06, LEUCHT(i % 2 ? '#FF6FB0' : '#7FD0FF', 0.8), 8);
	}),
	leinwand: netz((b) => {
		quader(b, -1.5, 1.5, 0.9, 2.7, 0, 0.08, L('#EEF1F8'));
		quader(b, -1.4, 1.4, 1.0, 2.6, -0.02, 0, LEUCHT('#A9DBFF', 0.32));
		for (const x of [-1.35, 1.35]) rohr(b, [x, 0, 0.05], [x, 1, 0.05], 0.05, 0.05, L('#3A4258', RM.metall), 8);
	}),
}));
/** `u` 0 = Einkaufen, 1 = Treffpunkte. */
export const platzObjekte = (u: number, t: number): RaumObjekt[] => {
	const o: RaumObjekt[] = [{mesh: strasse()}];
	const s = (a: number) => Math.max(0, Math.min(1, u * 1.6 - a * 0.6));
	const weich = (x: number) => x * x * (3 - 2 * x);
	if (u < 0.999) {
		([[-2.3, 6.2, 0, 0.3], [0.4, 8.4, 2, -0.2], [2.5, 5.6, 1, -0.4], [-0.9, 4.2, 3, 0.15], [3.4, 9.6, 4, 0.2], [-3.6, 10.4, 2, 0.5]] as const).forEach(([x, z, i, r], n) => {
			const q = weich(s(n / 6));
			o.push({mesh: TUETEN()[i], matrix: verschiebe(x * (1 + q * 0.6), -3.4 * q, z, r)});
		});
		([[-0.2, 2.5, 6.6], [2.6, 2.8, 8.2], [-3.1, 2.7, 8.6]] as const).forEach(([x, y, z], n) => {
			const q = weich(s(n / 4));
			o.push({mesh: schild(), matrix: verschiebe(x, y + 0.12 * Math.sin(t * 0.08 + n) + q * 9, z, 0.3 * Math.sin(t * 0.05 + n * 2))});
		});
	}
	if (u > 0.001) {
		const T = TREFF();
		([[T.bank, -2.4, 6.4, 0.25], [T.tanz, 1.9, 7.4, 0], [T.leinwand, -0.6, 12.6, 0.12]] as const).forEach(([m, x, z, r], n) => o.push({mesh: m, matrix: verschiebe(x, -3 * (1 - weich(Math.max(0, Math.min(1, u * 1.7 - 0.25 - n * 0.18)))), z, r)}));
		const a = weich(Math.max(0, Math.min(1, u * 2 - 1)));
		if (a > 0.01)
			o.push({
				fluechtig: true,
				mesh: netz((b) => {
					const l = new Array(4).fill(0).map((_, i) => stehen(t, i, [0.5, -0.7, 2.4, -2.4][i], i % 2));
					mensch(b, -3.6, 5.2, l[0], LOOKS[3], a);
					mensch(b, -1.0, 5.0, l[1], LOOKS[1], a);
					mensch(b, 1.4, 7.6, l[2], LOOKS[0], a);
					mensch(b, 2.5, 7.1, l[3], LOOKS[2], a);
				}),
			});
	}
	return o;
};
export const platzLicht = (u: number): RaumLicht => ({
	oben: [0.42, 0.42, 0.56],
	unten: [0.24, 0.21, 0.24],
	sonne: {richtung: [-0.42, 0.5, -0.62], farbe: [1.5, 1.08, 0.74], schatten: {mitte: [0, 0, 10], halb: 19}},
	dunst: {farbe: [0.15, 0.12, 0.2], dichte: 0.0075, max: 0.62},
	himmel: {zenit: [0.05, 0.075, 0.21], horizont: [0.4, 0.26, 0.29], glut: [0.42, 0.2, 0.1], glutAz: 0.1, wolken: 0.6},
	lampen: [
		{pos: [1.9, 2.6, 6.6], farbe: [1.8 * u, 0.9 * u, 2.2 * u], radius: 7},
		{pos: [-0.6, 2.2, 11], farbe: [0.9 * u, 1.6 * u, 2.2 * u], radius: 8},
		...[2, 16].flatMap((z) => [-1, 1].map((s) => ({pos: [s * 5.6, 4.4, z] as V3, farbe: [2.2, 1.6, 0.9] as V3, radius: 11}))),
	],
	bloom: 0.6,
	saettigung: 1.1,
});
