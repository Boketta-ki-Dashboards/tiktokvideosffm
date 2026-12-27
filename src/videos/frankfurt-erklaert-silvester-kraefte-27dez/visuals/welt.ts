/** Modelle für Frankfurt World 2.0: Fahrzeugbühne über dem Main (Titel) und die 555 mit Zeitbogen (Rückblick). ILLUSTRATION, kein Einsatzort. */
import {feuerwehr, rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import type {V3} from '../../../world';
import type {ZusatzModell} from '../../../world/FrankfurtWorld';
import {MAT, type MeshBuilder} from '../../../world/mesh.ts';
import {setze, WELT} from './raum.ts';

/** Schwebende Bühne in Flussmitte zwischen Eisernem Steg und Untermainbrücke; `dreh` zeigt zur Kamera (Blick auf das Bankenviertel). */
export const BUEHNE = {x: -100, y: 44, z: -61, dreh: -0.806} as const;
const lokal = (o: {x: number; y: number; z: number; dreh: number}) => (x: number, y: number, z: number): V3 => {
	const [c, s] = [Math.cos(o.dreh), Math.sin(o.dreh)];
	return [o.x + c * x + s * z, o.y + y, o.z - s * x + c * z];
};
export const buehnePunkt = lokal(BUEHNE);
const stelle = (x: number, y: number, z: number, ry: number) => {
	const p = buehnePunkt(x, y, z);
	return setze(p[0], p[1], p[2], BUEHNE.dreh + ry);
};
const scheibe = (b: MeshBuilder) => {
	b.zylinder([BUEHNE.x, BUEHNE.z], 9.4, 9.8, BUEHNE.y - 0.7, BUEHNE.y, {farbe: '#1C2748', mat: MAT.metall, flut: 0.4}, {n: 72, deckel: {farbe: '#2C3654', mat: MAT.metall, flut: 0.55}});
	for (let i = 0; i < 72; i++) {
		const w = (k: number) => (k / 72) * Math.PI * 2;
		const P = (k: number): V3 => [BUEHNE.x + Math.cos(w(k)) * 9.9, BUEHNE.y - 0.06, BUEHNE.z + Math.sin(w(k)) * 9.9];
		b.balken(P(i), P(i + 1), 0.16, 0.16, {farbe: '#FFC46B', mat: MAT.licht, extra: 0.8});
	}
};
export const TITEL_MODELLE: readonly ZusatzModell[] = [
	{id: 'buehne46', bau: scheibe, spiegelt: true},
	{id: 'loesch46', bau: (b) => feuerwehr(b, WELT, {blau: 0.7, licht: 0.8}), matrix: stelle(-3.7, 0.03, 0.9, -0.66), spiegelt: true},
	{id: 'rtw46', bau: (b) => rettungswagen(b, WELT, {blau: 0.7, licht: 0.8}), matrix: stelle(3.75, 0.03, 0.3, 0.66), spiegelt: true},
];

/** 555 über dem Main vor dem Bankenviertel, Zeitbogen 19 → 6 Uhr dahinter. */
export const ZAHL555 = {x: -300, y: 16, z: -150, dreh: -0.6, h: 46, r: 76} as const;
export const zahlPunkt = lokal(ZAHL555);
export const bogenOrt = (h: number, r: number = ZAHL555.r): V3 => {
	const w = Math.PI * (1.02 - (1.04 * (h - 19)) / 11);
	return zahlPunkt(Math.cos(w) * r, 8 + Math.sin(w) * r, 14);
};
const N = 44;
const ziffern = (b: MeshBuilder) => zahl3d(b, '555', ZAHL555.h, 9, {front: {farbe: '#FFD23E', mat: MAT.licht, extra: 0.3}, seite: {farbe: '#B97A12', mat: MAT.metall, flut: 0.8, ohneKante: true}, kante: {farbe: '#FFE9A8', mat: MAT.licht, extra: 0.8}});
/** `u` 0–1: Zeitbogen 19 → 6 Uhr läuft ein; `z` 0–1: die 555 wächst aus dem Main. */
export const bilanzModelle = (u: number, z: number): ZusatzModell[] => [
	{
		id: 'bogen46',
		spiegelt: true,
		bau: (b) => {
			for (let i = 0; i < N; i++) {
				const an = i < u * N;
				const [h0, h1] = [19 + (11 * i) / N, 19 + (11 * (i + 0.9)) / N];
				b.balken(bogenOrt(h0), bogenOrt(h1), an ? 2.6 : 1.1, an ? 2.6 : 1.1, {farbe: an ? '#FFC46B' : '#5F7FB8', mat: MAT.licht, extra: an ? 0.9 : 0.2});
			}
			for (let h = 19; h <= 30; h++) b.balken(bogenOrt(h, ZAHL555.r - 3.4), bogenOrt(h, ZAHL555.r + 3.4), 1, 1, {farbe: '#DDE9FF', mat: MAT.licht, extra: 0.6});
		},
	},
	...(z > 0.01 ? [{id: 'z555', matrix: setze(ZAHL555.x, ZAHL555.y - (1 - z) * 14, ZAHL555.z, ZAHL555.dreh, 0.25 + 0.75 * z), spiegelt: true, bau: ziffern}] : []),
];
