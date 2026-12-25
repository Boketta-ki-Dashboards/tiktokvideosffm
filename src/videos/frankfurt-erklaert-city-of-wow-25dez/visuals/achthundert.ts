/**
 * „800“ als begehbare Lichtinstallation über dem Main (ILLUSTRATION): 8 = Fachwerk, erste 0 = Hochhausfassade, zweite 0 = Licht (Landebahn/Flutlicht).
 * Modell für Frankfurt World 2.0 (`zusatz`): Mitte bei `ZAHL.pos`, Front nach Osten, Blickrichtung der Kamera −x.
 */
import {MAT, type MeshBuilder, type Look} from '../../../world/mesh.ts';
import {type V3} from '../../../world/math.ts';

export const ZAHL = {x: -330, z: -205, y0: 26, h: 74, w: 50, strich: 13.5, tiefe: 15, abstand: 58, dreh: 14} as const;
/** Ziffernebene → Welt: a nach rechts (vom Betrachter aus), y hoch, d nach hinten. Betrachter blickt nach Westen, leicht nach Norden gedreht. */
export const zahlPunkt = (a: number, y: number, d: number): V3 => {
	const w = (ZAHL.dreh * Math.PI) / 180;
	const r: [number, number] = [Math.sin(w), Math.cos(w)];
	const f: [number, number] = [-Math.cos(w), Math.sin(w)];
	return [ZAHL.x + r[0] * a + f[0] * d, ZAHL.y0 + y, ZAHL.z + r[1] * a + f[1] * d];
};
/** Mitte der letzten Null (Durchflug). */
export const NULL_MITTE = (d = 0) => zahlPunkt(ZAHL.abstand, ZAHL.h / 2, d);

/** Umriss eines gerundeten Ovals (Halbachsen a, b, Superellipse). */
const oval = (a: number, b: number, w: number): [number, number] => {
	const c = Math.cos(w);
	const s = Math.sin(w);
	const e = 2 / 2.7;
	return [a * Math.sign(c) * Math.abs(c) ** e, b * Math.sign(s) * Math.abs(s) ** e];
};
type Stil = 'fachwerk' | 'glas' | 'licht';
/** Oberflächen je Welt: Frankfurt World 2.0 oder lokaler Raum (`raum.ts`). */
export type ZahlLook = (farbe: string, art: 'matt' | 'metall' | 'licht', k: number) => Look;
const WELT_LOOK: ZahlLook = (farbe, art, k) => (art === 'licht' ? {farbe, mat: MAT.licht, extra: k} : {farbe, mat: art === 'metall' ? MAT.metall : MAT.matt, flut: k});
type Punkt = (a: number, y: number, d: number) => V3;
const ringZiffer = (b: MeshBuilder, punkt: Punkt, S: ZahlLook, g: number, mx: number, my: number, hw: number, hh: number, st: number, stil: Stil, n = 64) => {
	const D = ZAHL.tiefe;
	const front = stil === 'fachwerk' ? S('#F1D9A8', 'matt', 0.9) : stil === 'glas' ? S('#22437A', 'metall', 0.75) : S('#DCEBFF', 'licht', 0.3);
	const seite = stil === 'fachwerk' ? S('#8A4B2C', 'matt', 0.6) : stil === 'glas' ? S('#3E6FB8', 'metall', 0.6) : S('#7FC4FF', 'licht', 0.22);
	const P = (a: [number, number], d: number) => punkt(mx + a[0], my + a[1], d);
	for (let i = 0; i < n; i++) {
		const w0 = (i / n) * Math.PI * 2;
		const w1 = ((i + 1) / n) * Math.PI * 2;
		const [A0, A1, I0, I1] = [oval(hw, hh, w0), oval(hw, hh, w1), oval(hw - st, hh - st, w0), oval(hw - st, hh - st, w1)];
		b.quad(P(I0, 0), P(A0, 0), P(A1, 0), P(I1, 0), front);
		b.quad(P(I0, D), P(I1, D), P(A1, D), P(A0, D), front);
		b.quad(P(A0, 0), P(A0, D), P(A1, D), P(A1, 0), seite);
		b.quad(P(I0, 0), P(I1, 0), P(I1, D), P(I0, D), seite);
		// Lichtkanten
		const k = S(stil === 'fachwerk' ? '#FFC768' : stil === 'glas' ? '#8FD0FF' : '#FFFFFF', 'licht', 0.75);
		b.balken(P(A0, -0.2), P(A1, -0.2), 0.7 * g, 0.7 * g, k, 2);
		b.balken(P(I0, -0.2), P(I1, -0.2), 0.7 * g, 0.7 * g, k, 2);
		const mi = (u: [number, number], v: [number, number], t: number): [number, number] => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
		if (stil === 'fachwerk') {
			const h = S('#5A301B', 'matt', 0.55);
			for (const q of [0.09, 0.91]) b.balken(P(mi(I0, A0, q), -0.32), P(mi(I1, A1, q), -0.32), 1.5 * g, 0.7 * g, h, 2);
			if (i % 4 === 0) b.balken(P(I0, -0.35), P(A0, -0.35), 1.7 * g, 0.7 * g, h, 2);
			if (i % 8 === 0) { const A4 = oval(hw, hh, ((i + 4) / n) * Math.PI * 2); b.balken(P(I0, -0.35), P(A4, -0.35), 1.2 * g, 0.7 * g, h, 2); }
			if (i % 4 === 2) { const [q, r] = [mi(I0, A0, 0.3), mi(I0, A0, 0.7)]; const [q1, r1] = [mi(I1, A1, 0.3), mi(I1, A1, 0.7)]; b.quad(P(q, -0.45), P(r, -0.45), P(r1, -0.45), P(q1, -0.45), S('#FFC45A', 'licht', 0.5)); }
		} else if (stil === 'glas') {
			for (let j = 0; j < 4; j++) { if ((i * 7 + j * 5) % 11 < 3) continue; const [q, r, q1, r1] = [mi(I0, A0, 0.08 + j * 0.23), mi(I0, A0, 0.26 + j * 0.23), mi(I1, A1, 0.08 + j * 0.23), mi(I1, A1, 0.26 + j * 0.23)]; b.quad(P(q, -0.3), P(r, -0.3), P(r1, -0.3), P(q1, -0.3), S((i + j) % 3 ? '#FFD79A' : '#CFE8FF', 'licht', 0.35)); }
		} else if (i % 2 === 0) {
			const [q, r] = [mi(I0, A0, 0.42), mi(I0, A0, 0.58)]; const [q1, r1] = [mi(I1, A1, 0.42), mi(I1, A1, 0.58)];
			b.quad(P(q, -0.4), P(r, -0.4), P(r1, -0.4), P(q1, -0.4), S(i % 8 === 0 ? '#FF4A62' : '#2F7FE8', 'licht', 1));
		}
	}
};
/** Ganze Zahl; `g` = Maßstab der Kanten und Balken (1 = 74 m hoch über dem Main). */
export const baueZahl = (b: MeshBuilder, punkt: Punkt, S: ZahlLook, g = 1) => {
	const {h, w, strich: s, abstand: a} = ZAHL;
	ringZiffer(b, punkt, S, g, -a, h * 0.27, w / 2, h * 0.27 + 1.4, s * 0.92, 'fachwerk', 48);
	ringZiffer(b, punkt, S, g, -a, h * 0.745, w * 0.45, h * 0.255 + 1.4, s * 0.86, 'fachwerk', 48);
	ringZiffer(b, punkt, S, g, 0, h / 2, w / 2, h / 2, s, 'glas');
	ringZiffer(b, punkt, S, g, a, h / 2, w / 2, h / 2, s, 'licht');
};
export const ACHTHUNDERT = {id: 'achthundert', spiegelt: true, bau: (b: MeshBuilder) => baueZahl(b, zahlPunkt, WELT_LOOK)};
/** Innerer Umriss der letzten Null (für den Blick durch die Öffnung ins Archiv). */
export const nullUmriss = (n = 56): V3[] => new Array(n).fill(0).map((_, i) => {
	const [x, y] = oval(ZAHL.w / 2 - ZAHL.strich, ZAHL.h / 2 - ZAHL.strich, (i / n) * Math.PI * 2);
	return zahlPunkt(ZAHL.abstand + x, ZAHL.h / 2 + y, 0);
});
/** Ehemaliges Lagergebäude Gutleutstraße 324 (SCHEMATISCH, richtige Lage am Westrand der Welt): zwei Hallen und ein Kopfbau. */
export const GEBAEUDE: V3 = [-2918, 6, -1324];
export const GUTLEUT = {
	id: 'gutleut324',
	spiegelt: false,
	bau: (b: MeshBuilder) => {
		const rot = 0.62;
		const c = Math.cos(rot);
		const q = Math.sin(rot);
		const m = (x: number, z: number): [number, number] => [GEBAEUDE[0] + x * c - z * q, GEBAEUDE[2] + x * q + z * c];
		b.box(m(-34, 0), 30, 26, 5.6, 20, {farbe: '#B9C0CC', mat: MAT.mauer, flut: 0.75}, rot);
		b.box(m(30, 4), 26, 22, 5.6, 17, {farbe: '#AEB7C6', mat: MAT.mauer, flut: 0.7}, rot);
		b.box(m(4, -30), 44, 7, 5.6, 14, {farbe: '#D6DAE2', mat: MAT.fassade, stil: 2, seed: 40, flut: 0.6}, rot);
		b.box(m(4, -37.4), 40, 0.4, 7, 8.2, {farbe: '#FFC46B', mat: MAT.licht, extra: 0.9}, rot);
		b.box(m(4, -37.4), 5, 0.5, 5.8, 9.8, {farbe: '#6FD3FF', mat: MAT.licht, extra: 0.8}, rot);
	},
};
