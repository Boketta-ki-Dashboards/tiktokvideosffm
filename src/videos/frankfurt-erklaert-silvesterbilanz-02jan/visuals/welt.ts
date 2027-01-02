/** Titelbühne über dem Main: Fahrzeuge aus #46, die ab dem Auftakt leicht auseinanderrücken, und die räumliche 484 darüber. ILLUSTRATION, kein Einsatzort. */
import {feuerwehr, rettungswagen} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import type {ZusatzModell} from '../../../world/FrankfurtWorld';
import {MAT, type MeshBuilder} from '../../../world/mesh.ts';
import {setze, WELT} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum.ts';
import {BUEHNE, buehnePunkt, TITEL_MODELLE} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/welt.ts';

const stelle = (x: number, y: number, z: number, ry: number, s = 1) => {
	const p = buehnePunkt(x, y, z);
	return setze(p[0], p[1], p[2], BUEHNE.dreh + ry, s);
};
const loesch = (b: MeshBuilder) => feuerwehr(b, WELT, {blau: 0.7, licht: 0.8});
const rtw = (b: MeshBuilder) => rettungswagen(b, WELT, {blau: 0.7, licht: 0.8});
export const ZAHL = {x: 0, y: 4.05, z: 1.6, h: 3.1} as const;
const ziffern = (b: MeshBuilder) => zahl3d(b, '484', ZAHL.h, 0.8, {front: {farbe: '#FFD23E', mat: MAT.licht, extra: 0.3}, seite: {farbe: '#B97A12', mat: MAT.metall, flut: 0.8, ohneKante: true}, kante: {farbe: '#FFE9A8', mat: MAT.licht, extra: 0.8}});
/** `weg` 0–1: Fahrzeuge rücken auseinander · `z` 0–1: die 484 steigt auf. */
export const titelModelle = (weg: number, z: number): ZusatzModell[] => [
	TITEL_MODELLE[0],
	{id: 'loesch48', bau: loesch, matrix: stelle(-3.7 - 0.55 * weg, 0.03, 0.9 + 0.25 * weg, -0.66 + 0.1 * weg), spiegelt: true},
	{id: 'rtw48', bau: rtw, matrix: stelle(3.75 + 0.5 * weg, 0.03, 0.3 + 0.25 * weg, 0.66 - 0.1 * weg), spiegelt: true},
	...(z > 0.01 ? [{id: 'z484', bau: ziffern, matrix: stelle(ZAHL.x, ZAHL.y - (1 - z) * 1.6, ZAHL.z, 0, 0.3 + 0.7 * z), spiegelt: true}] : []),
];
