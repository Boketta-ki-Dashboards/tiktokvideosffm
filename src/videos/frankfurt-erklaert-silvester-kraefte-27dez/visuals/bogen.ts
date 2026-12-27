/** Zeitbogen 19 → 6 Uhr als räumliche Uhr; der historische Abschnitt 0–2 Uhr tritt hervor und trägt die 135 (Teil der 166 Brände, keine Prognose). */
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import type {V3} from '../../../world/math.ts';
import {turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {BILANZ} from '../data/fakten.ts';
import {einmal, L, netz, type RaumLicht, type RaumObjekt, ringstueck, RM, rohr, setze} from './raum.ts';

export const MITTE: V3 = [0, 5.3, 7];
const [R0, R1] = [3.55, 4.75];
/** Uhrzeit (19 … 30 = 6 Uhr) → Winkel; 0 Uhr steht links der Mitte, der Bogen läuft im Uhrzeigersinn. */
export const winkel = (h: number) => Math.PI * (1.12 - (1.24 * (h - BILANZ.von)) / BILANZ.stunden);
export const bogenPunkt = (h: number, r: number, z = 0): V3 => [MITTE[0] + Math.cos(winkel(h)) * r, MITTE[1] + Math.sin(winkel(h)) * r, MITTE[2] + z];
const pt = (z: number) => (w: number, r: number, d: number): V3 => [MITTE[0] + Math.cos(w) * r, MITTE[1] + Math.sin(w) * r, MITTE[2] + z + d];
const uhr = einmal(() =>
	netz((b) => {
		b.quad([-80, 0, -30], [80, 0, -30], [80, 0, 130], [-80, 0, 130], L('#30385A', RM.boden));
		ringstueck(b, R0, R1, winkel(30), winkel(19), 0.5, L('#26345E', RM.metall), pt(0), 120);
		for (let h = 19; h <= 30; h++) {
			const dick = h === 19 || h === 24 || h === 26 || h === 30;
			b.balken(bogenPunkt(h, dick ? R0 - 0.18 : R1 - 0.42, -0.06), bogenPunkt(h, R1 + (dick ? 0.3 : 0.02), -0.06), dick ? 0.09 : 0.05, 0.06, L(dick ? '#FFFFFF' : '#8FB4E8', RM.licht, dick ? 0.6 : 0.25));
		}
		for (const s of [-1, 1]) rohr(b, [s * 3.6, 0.02, 7.3], [s * 3.6, 3.1, 7.3], 0.12, 0.12, L('#39466E', RM.metall), 14);
		rohr(b, [0, 0.03, 7.3], [0, 0.2, 7.3], 5.0, 4.9, L('#232C4C', RM.metall), 72);
		[[-40, 12, 70], [-26, 10, 104], [-12, 11, 82], [2, 11, 126], [16, 11, 88], [29, 10, 108], [42, 12, 72]].forEach(([x, w, h], i) => turm(b, x, 90 + (i % 2) * 9, w, h, i * 31 + 17, 0.32));
	}),
);
const z135 = einmal(() => netz((b) => zahl3d(b, '135', 2.5, 0.6, {front: L('#FFC23E', RM.licht, 0.26), seite: L('#B2670F', RM.metall)})));
/** `lauf` 0–1 zieht den ganzen Zeitraum nach, `ab` 0–1 hebt 0–2 Uhr hervor, `z` 0–1 lässt die Zahl erscheinen. */
export const bogenObjekte = (lauf: number, ab: number, z: number): RaumObjekt[] => [
	{mesh: uhr()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			if (lauf > 0.01) ringstueck(b, R1 + 0.1, R1 + 0.24, winkel(19 + 11 * lauf), winkel(19), 0.16, L('#8CC4FF', RM.licht, 0.5), pt(0.05), 120);
			if (ab > 0.01) ringstueck(b, R0 - 0.12 * ab, R1 + 0.16 * ab, winkel(24 + 2 * ab), winkel(24), 0.5, L('#FF9A2E', RM.licht, 0.34), pt(-0.16 - 0.5 * ab), 120);
		}),
	},
	...(z > 0.01 ? [{mesh: z135(), matrix: setze(0, MITTE[1] - 1.05, 6.4, 0, Math.max(0.05, z))}] : []),
];
export const bogenLicht = (ab: number): RaumLicht => ({
	oben: [0.3, 0.36, 0.56],
	unten: [0.13, 0.14, 0.22],
	sonne: {richtung: [-0.4, 0.66, -0.7], farbe: [1.05, 1.08, 1.25], schatten: {mitte: [0, 3, 7], halb: 11}},
	dunst: {farbe: [0.022, 0.034, 0.1], dichte: 0.007, max: 0.8},
	himmel: {zenit: [0.006, 0.011, 0.042], horizont: [0.045, 0.072, 0.2], sterne: 0.3},
	lampen: [{pos: [0.6, 9.4, 3.6], farbe: [2.6 * ab, 1.3 * ab, 0.4 * ab], radius: 11}, {pos: [-5.5, 5, 0], farbe: [0.7, 1.0, 1.8], radius: 12}, {pos: [5.5, 4, 0], farbe: [0.7, 0.9, 1.6], radius: 12}],
	spiegel: 0.6,
	bloom: 0.8,
	saettigung: 1.1,
});
