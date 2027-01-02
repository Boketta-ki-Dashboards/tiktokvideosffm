/** Lokale 3D-Räume: Renderer und Zeichenhilfen aus #44 (unverändert wiederverwendet, siehe dort `visuals/raum.ts`). */
export {type RaumLicht, type RaumObjekt, RM, verschiebe} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/raum.ts';
export {einmal, figur, kiste, kugel, L, netz, quader, ringstueck, rohr} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/bau.ts';

/** Wie `verschiebe`, zusätzlich gleichmäßig skaliert. */
export const setze = (x: number, y: number, z: number, ry = 0, s = 1): Float32Array => {
	const c = Math.cos(ry) * s;
	const n = Math.sin(ry) * s;
	return new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, x, y, z, 1]);
};
