/** Neutrale Präsentationsbühne: Löschfahrzeug, Ehrenamtliche mit Helm, Rettungswagen. Kein Einsatzort, keine Verteilung, keine Taktik. */
import {feuerwehr, rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {haltung, helm, kraft} from './leute.ts';
import {einmal, L, netz, RAUM, type RaumLicht, type RaumObjekt, RM, rohr, setze} from './raum.ts';

export const PLATZ = {berufs: -8.6, ehren: 0, rettung: 8.4} as const;
const boden = einmal(() =>
	netz((b) => {
		b.quad([-90, 0, -30], [90, 0, -30], [90, 0, 150], [-90, 0, 150], L('#3C435C', RM.boden));
		for (const [x, r] of [[PLATZ.berufs, 5.6], [PLATZ.ehren, 3.2], [PLATZ.rettung, 5.0]]) {
			rohr(b, [x, 0.02, 4], [x, 0.16, 4], r, r - 0.05, L('#232A42', RM.metall), 72);
			for (let i = 0; i < 72; i++) {
				const w = (k: number) => (k / 72) * Math.PI * 2;
				b.balken([x + Math.cos(w(i)) * (r + 0.05), 0.12, 4 + Math.sin(w(i)) * (r + 0.05)], [x + Math.cos(w(i + 1)) * (r + 0.05), 0.12, 4 + Math.sin(w(i + 1)) * (r + 0.05)], 0.05, 0.05, L(x < -1 ? '#FF6A5C' : x > 1 ? '#7FC8FF' : '#FFC46B', RM.licht, 0.7));
			}
		}
		[[-46, 14, 62], [-30, 12, 92], [-15, 13, 70], [0, 12, 118], [15, 14, 84], [31, 12, 104], [47, 15, 66], [-62, 14, 48], [64, 14, 52]].forEach(([x, w, h], i) => turm(b, x, 92 + (i % 3) * 9, w, h, i * 37 + 5, 0.34));
	}),
);
const wagen = einmal(() => netz((b) => feuerwehr(b, RAUM, {blau: 0.55, licht: 0.55})));
const rtw = einmal(() => netz((b) => rettungswagen(b, RAUM, {blau: 0.55, licht: 0.55})));
const podest = einmal(() =>
	netz((b) => {
		rohr(b, [0, 0.18, 1.5], [0, 1.02, 1.5], 0.44, 0.4, L('#2A3350', RM.metall), 40);
		rohr(b, [0, 1.03, 1.5], [0, 1.08, 1.5], 0.46, 0.46, L('#FFC46B', RM.licht, 0.4), 40);
		helm(b, [0, 1.42, 1.5], -0.5, 2.6);
	}),
);
export const buehneObjekte = (t: number): RaumObjekt[] => [
	{mesh: boden()},
	{mesh: wagen(), matrix: setze(PLATZ.berufs, 0.18, 4.1, -0.72)},
	{mesh: rtw(), matrix: setze(PLATZ.rettung + 0.1, 0.18, 4.2, 0.74)},
	{mesh: podest()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			kraft(b, 'feuer', PLATZ.berufs + 3.9, 1.6, 0, haltung(t, 0, -0.35));
			for (const [x, z, i, d] of [[-1.75, 3.3, 1, -0.3], [-0.62, 4.1, 2, -0.08], [0.68, 4.0, 3, 0.12], [1.82, 3.2, 4, 0.32]]) kraft(b, 'feuer', x, z, i, haltung(t, i, d));
			kraft(b, 'rettung', PLATZ.rettung - 3.4, 1.9, 0, haltung(t, 6, 0.1));
			kraft(b, 'rettung', PLATZ.rettung - 2.4, 1.2, 2, haltung(t, 8, 0.4));
		}),
	},
];
export const buehneLicht = (t: number): RaumLicht => ({
	oben: [0.3, 0.35, 0.52],
	unten: [0.12, 0.13, 0.2],
	sonne: {richtung: [-0.35, 0.72, -0.62], farbe: [1.28, 1.2, 1.1], schatten: {mitte: [0, 0, 4], halb: 17}},
	dunst: {farbe: [0.02, 0.032, 0.09], dichte: 0.0062, max: 0.8},
	himmel: {zenit: [0.006, 0.01, 0.038], horizont: [0.045, 0.07, 0.19], sterne: 0.3},
	lampen: [
		{pos: [PLATZ.berufs - 2, 5.5, -1.5], farbe: [2.2, 1.9, 1.6], radius: 11},
		{pos: [0, 5, 0], farbe: [2.6, 2.1, 1.4], radius: 9},
		{pos: [PLATZ.rettung + 2, 5.5, -1.5], farbe: [1.7, 2.0, 2.4], radius: 11},
		// ruhiges blaues Streiflicht, kein Blitzen
		{pos: [PLATZ.berufs + 1.6, 3.4, 0.4], farbe: [0.2, 0.55, 1.9 + 0.35 * Math.sin(t * 0.08)], radius: 7},
		{pos: [PLATZ.rettung - 1.6, 3.4, 0.6], farbe: [0.2, 0.55, 1.9 + 0.35 * Math.sin(t * 0.08 + 1.5)], radius: 7},
	],
	spiegel: 0.62,
	bloom: 0.8,
	saettigung: 1.1,
});
