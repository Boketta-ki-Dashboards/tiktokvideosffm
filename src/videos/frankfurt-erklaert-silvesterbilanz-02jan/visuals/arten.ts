/** Eine zusammenhängende Bühne mit drei Bereichen: Brände · Rettungsdienst · Hilfeleistungen, je Vorjahreszahl → aktuelle Zahl räumlich. Symbole, kein Einsatzort. */
import {rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {flamme, tonne} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/arten.ts';
import {helm} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/leute.ts';
import {einmal, L, netz, quader, RAUM, type RaumLicht, type RaumObjekt, RM, rohr, setze} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum.ts';
import {ARTEN} from '../data/fakten.ts';

export const ORT = {braende: -9, rettung: 0, hilfe: 9} as const;
const RING = {braende: '#FF7A3C', rettung: '#7FC8FF', hilfe: '#7FE0A0'} as const;
/** Verkehrskegel und Werkzeugkiste als Zeichen für technische Hilfe. */
const kegel = (b: MeshBuilder, x: number, z: number) => {
	quader(b, x - 0.36, x + 0.36, 0.2, 0.27, z - 0.36, z + 0.36, L('#D8431F'));
	const ab = [0.28, 0.52, 0.74, 0.96, 1.16];
	for (let i = 0; i < 4; i++) rohr(b, [x, ab[i], z], [x, ab[i + 1], z], 0.27 - i * 0.055, 0.27 - (i + 1) * 0.055, i % 2 ? L('#F4F2EA', RM.licht, 0.05) : L('#F0561F'), 28, false);
	rohr(b, [x, 1.15, z], [x, 1.2, z], 0.055, 0.05, L('#F0561F'), 20);
};
const kiste = (b: MeshBuilder, x: number, z: number) => {
	quader(b, x - 0.95, x + 0.95, 0.22, 0.92, z - 0.42, z + 0.42, L('#C8202E', RM.metall));
	quader(b, x - 0.99, x + 0.99, 0.94, 1.08, z - 0.46, z + 0.46, L('#8E1620', RM.metall));
	for (const s of [-1, 1]) quader(b, x + s * 0.55 - 0.1, x + s * 0.55 + 0.1, 0.78, 1.0, z - 0.53, z - 0.3, L('#D9DEE8', RM.metall));
	for (const s of [-1, 1]) b.balken([x + s * 0.34, 1.08, z], [x + s * 0.34, 1.34, z], 0.07, 0.07, L('#20242F', RM.metall));
	b.balken([x - 0.37, 1.36, z], [x + 0.37, 1.36, z], 0.1, 0.1, L('#20242F', RM.metall));
};
const kulisse = einmal(() =>
	netz((b) => {
		b.quad([-90, 0, -30], [90, 0, -30], [90, 0, 150], [-90, 0, 150], L('#3A415B', RM.boden));
		for (const k of ['braende', 'rettung', 'hilfe'] as const) {
			const [x, r] = [ORT[k], 4.0];
			rohr(b, [x, 0.02, 5], [x, 0.18, 5], r, r - 0.05, L('#232A42', RM.metall), 72);
			for (let i = 0; i < 72; i++) {
				const w = (q: number) => (q / 72) * Math.PI * 2;
				b.balken([x + Math.cos(w(i)) * (r + 0.06), 0.13, 5 + Math.sin(w(i)) * (r + 0.06)], [x + Math.cos(w(i + 1)) * (r + 0.06), 0.13, 5 + Math.sin(w(i + 1)) * (r + 0.06)], 0.06, 0.06, L(RING[k], RM.licht, 0.7));
			}
		}
		const f = ORT.braende;
		rohr(b, [f, 0.2, 5], [f, 0.62, 5], 1.45, 1.36, L('#262E48', RM.metall), 48);
		rohr(b, [f, 0.64, 5], [f, 0.71, 5], 1.3, 1.3, L('#FF7A2E', RM.licht, 0.25), 48);
		const h = ORT.hilfe;
		kiste(b, h + 0.1, 4.4);
		kegel(b, h - 2.0, 3.6);
		kegel(b, h + 2.2, 4.2);
		rohr(b, [h - 0.9, 0.2, 6.2], [h - 0.9, 1.5, 6.2], 0.5, 0.46, L('#2A3350', RM.metall), 40);
		helm(b, [h - 0.9, 1.88, 6.2], -0.35, 2.6);
		[[-62, 14, 48], [-46, 14, 66], [-30, 12, 96], [-15, 13, 72], [0, 12, 120], [15, 14, 86], [31, 12, 108], [47, 15, 70], [64, 14, 54]].forEach(([x, w, hh], i) => turm(b, x, 92 + (i % 3) * 9, w, hh, i * 31 + 8, 0.16));
	}),
);
const muell = einmal(() => netz((b) => tonne(b, 0, 0)));
const rtw = einmal(() => netz((b) => rettungswagen(b, RAUM, {blau: 0.5, licht: 0.5})));
const ziffer = (text: string, h: number, front: string, seite: string) => einmal(() => netz((b) => zahl3d(b, text, h, h * 0.26, {front: L(front, RM.licht, 0.2), seite: L(seite, RM.metall)})));
const GROSS = 1.72;
const KLEIN = 1.12;
const ZIFFERN = {
	braende: [ziffer(String(ARTEN.braende.alt), KLEIN, '#BFD3F2', '#4A6A9C'), ziffer(String(ARTEN.braende.neu), GROSS, '#FFB23E', '#B2560F')],
	rettung: [ziffer(String(ARTEN.rettung.alt), KLEIN, '#BFD3F2', '#4A6A9C'), ziffer(String(ARTEN.rettung.neu), GROSS, '#CFE8FF', '#3F78B8')],
	hilfe: [ziffer(String(ARTEN.hilfe.alt), KLEIN, '#BFD3F2', '#4A6A9C'), ziffer(String(ARTEN.hilfe.neu), GROSS, '#B8F5CC', '#2F8A58')],
} as const;
const pfeil = einmal(() =>
	netz((b) => {
		const l = L('#FFFFFF', RM.licht, 0.35);
		b.balken([-0.34, 0, 0], [0.3, 0, 0], 0.13, 0.13, l);
		b.balken([0.02, 0.32, 0.01], [0.36, 0, 0.01], 0.13, 0.12, l);
		b.balken([0.02, -0.32, 0.02], [0.36, 0, 0.02], 0.13, 0.11, l);
	}),
);
type Paar = readonly [number, number];
export type Auf = Record<'braende' | 'rettung' | 'hilfe', Paar>;
/** `auf` je Bereich [Vorjahreszahl, Pfeil + aktuelle Zahl], jeweils 0–1. */
export const artenObjekte = (auf: Auf, t: number): RaumObjekt[] => [
	{mesh: kulisse()},
	{mesh: muell(), matrix: setze(ORT.braende + 2.5, 0.04, 4.6, -0.3)},
	{mesh: rtw(), matrix: setze(ORT.rettung, 0.18, 5.4, 0.74, 0.92)},
	...(['braende', 'rettung', 'hilfe'] as const).flatMap((k): RaumObjekt[] => {
		const [a, c] = auf[k];
		if (a <= 0.01) return [];
		const [x, y, z] = [ORT[k], 4.15, 4.6];
		return [
			{mesh: ZIFFERN[k][0](), matrix: setze(x - 2.5, y + 0.3 - (1 - a) * 0.6, z, 0, Math.max(0.05, a))},
			...(c > 0.01 ? [{mesh: pfeil(), matrix: setze(x - 0.68, y + 0.86, z, 0, Math.max(0.05, c))}, {mesh: ZIFFERN[k][1](), matrix: setze(x + 1.95, y - (1 - c) * 0.7, z - 0.1, 0, Math.max(0.05, c))}] : []),
		];
	}),
	{fluechtig: true, mesh: netz((b) => flamme(b, ORT.braende, 0.74, 5, 2.2, t))},
];
export const artenLicht = (t: number): RaumLicht => ({
	oben: [0.3, 0.35, 0.52],
	unten: [0.12, 0.13, 0.2],
	sonne: {richtung: [-0.35, 0.72, -0.62], farbe: [1.28, 1.2, 1.1], schatten: {mitte: [0, 0, 5], halb: 18}},
	dunst: {farbe: [0.02, 0.032, 0.09], dichte: 0.0062, max: 0.8},
	himmel: {zenit: [0.006, 0.01, 0.038], horizont: [0.045, 0.07, 0.19], sterne: 0.3},
	lampen: [
		{pos: [ORT.braende, 2.1, 3.3], farbe: [3.2 + 0.25 * Math.sin(t * 0.16), 1.45, 0.4], radius: 8},
		{pos: [ORT.braende + 2.2, 5.5, 0], farbe: [1.5, 1.4, 1.5], radius: 9},
		{pos: [ORT.rettung - 2.4, 5.2, -0.6], farbe: [1.8, 2.0, 2.4], radius: 11},
		{pos: [ORT.rettung + 1.8, 3.4, 1.2], farbe: [0.2, 0.55, 1.9 + 0.3 * Math.sin(t * 0.08)], radius: 7},
		{pos: [ORT.hilfe, 4.8, 0.4], farbe: [2.2, 2.0, 1.7], radius: 10},
	],
	spiegel: 0.6,
	bloom: 0.75,
	saettigung: 1.1,
});
