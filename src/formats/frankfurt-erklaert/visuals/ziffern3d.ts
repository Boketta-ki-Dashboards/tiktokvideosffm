/**
 * Plastische 3D-Zahlen aus der Hausschrift (Montserrat Black) für lokale 3D-Räume und Frankfurt World 2.0 (`zusatz`). Wiederverwendbar.
 * Front zeigt nach −z (zum Betrachter bei Blick in +z); Mitte der Zahl liegt auf x = 0, Unterkante auf y = 0. Oberflächen kommen vom Aufrufer.
 */
import type {V3} from '../../../world/math.ts';
import type {Look, MeshBuilder} from '../../../world/mesh.ts';
import {GLYPHEN} from './ziffern-daten.ts';

export type ZahlFlaechen = {front: Look; seite: Look; kante?: Look};
export type ZahlPunkt = (x: number, y: number, z: number) => V3;
/** Breite der Zahl bei Ziffernhöhe `h` (Laufweite −2 %). */
export const zahlBreite = (text: string, h: number) => [...text].reduce((s, c) => s + (GLYPHEN[c]?.w ?? 0.3) - 0.02, 0.02) * h;
/** `kante` legt eine schmale Leuchtkante vor die Front (0,018 h Abstand – nie deckungsgleich). */
export const zahl3d = (b: MeshBuilder, text: string, h: number, tiefe: number, f: ZahlFlaechen, p: ZahlPunkt = (x, y, z) => [x, y, z]) => {
	let x = -zahlBreite(text, h) / 2;
	for (const c of text) {
		const g = GLYPHEN[c];
		if (!g) throw new Error(`ziffern3d: Zeichen „${c}“ fehlt`);
		const pkt = g.k.flat();
		for (const [z, vorn] of [[0, true], [tiefe, false]] as [number, boolean][]) {
			const P = pkt.map((q) => p(x + q[0] * h, q[1] * h, z));
			const a = p(0, 0, 0);
			const n1 = p(0, 0, vorn ? -1 : 1);
			const nrm: V3 = [n1[0] - a[0], n1[1] - a[1], n1[2] - a[2]];
			const base = b.n;
			P.forEach((q, i) => b.vert(q, nrm, f.front, pkt[i][0] * h, pkt[i][1] * h, 0, 0));
			for (let i = 0; i < g.t.length; i += 3) b.tri(base + g.t[i], base + g.t[i + 1], base + g.t[i + 2]);
		}
		for (const k of g.k)
			k.forEach((q, i) => {
				const r = k[(i + 1) % k.length];
				const [x0, y0, x1, y1] = [x + q[0] * h, q[1] * h, x + r[0] * h, r[1] * h];
				b.quad(p(x0, y0, 0), p(x1, y1, 0), p(x1, y1, tiefe), p(x0, y0, tiefe), f.seite);
				if (f.kante) b.balken(p(x0, y0, -h * 0.018), p(x1, y1, -h * 0.018), h * 0.018, h * 0.018, f.kante, 2);
			});
		x += (g.w - 0.02) * h;
	}
};
