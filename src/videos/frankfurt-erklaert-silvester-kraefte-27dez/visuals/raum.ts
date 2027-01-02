/** Lokale 3D-Räume (Renderer aus #44, Zeichenhilfen aus #45, unverändert) und Oberflächen für die Fahrzeuge in Raum und Welt. */
import type {Oberflaeche} from '../../../formats/frankfurt-erklaert/visuals/fahrzeuge.ts';
import {MAT} from '../../../world/mesh.ts';
import {L, RM} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/raum.ts';

export {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, ringstueck, RM, rohr, setze} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/raum.ts';
export const RAUM: Oberflaeche = (farbe, art, k = 0) => L(farbe, art === 'licht' ? RM.licht : art === 'metall' ? RM.metall : RM.matt, k);
/** Frankfurt World 2.0: Lack und Glas werden nachts angestrahlt (`flut`). */
export const WELT: Oberflaeche = (farbe, art, k = 0) => (art === 'licht' ? {farbe, mat: MAT.licht, extra: k} : {farbe, mat: art === 'metall' ? MAT.metall : MAT.matt, flut: art === 'metall' ? 0.95 : 0.7, ohneKante: true});
