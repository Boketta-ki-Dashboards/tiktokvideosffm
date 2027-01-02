/**
 * Architekturmodell der Frankfurter Innenstadt (Maßstab 1:40 im Raum): dieselben amtlichen Gebäudedaten wie Frankfurt World 2.0, umgefärbt –
 * innerhalb der Wallanlagen warmes Porzellan, außen Schieferblau. Der Verlauf der Wallanlagen ist SCHEMATISCH (eigene Punkte entlang der Anlagen).
 */
import {hash, type V2, type V3} from '../../../world/math.ts';
import {MAT, type MeshBuilder, type MeshData, STRIDE} from '../../../world/mesh.ts';
import {baueWelt} from '../../../world/welt.ts';
import {einmal, L, netz, type RaumLicht, RM} from './raum.ts';

export const MASS = 0.025;
const O: V2 = [30, 470];
/** Weltkoordinaten (Meter) → Modell. */
export const M = (x: number, z: number, y = 0): V3 => [(x - O[0]) * MASS, y, (z - O[1]) * MASS];

/** Wallanlagen von der Untermainbrücke über Taunusanlage, Opernplatz, Eschenheimer und Friedberger Tor bis zur Obermainanlage. */
export const WALL: V2[] = [[-455, -92], [-560, -20], [-672, 134], [-752, 256], [-866, 435], [-918, 646], [-762, 872], [-498, 985], [-262, 962], [60, 1138], [418, 1107], [774, 861], [916, 494], [985, 193], [914, -14]];
const UFER: V2[] = [[760, 22], [400, 92], [200, 110], [0, 68], [-160, 18], [-340, -70]];
const GEBIET = [...WALL, ...UFER];
export const imGebiet = (x: number, z: number) => {
	let r = false;
	for (let i = 0, j = GEBIET.length - 1; i < GEBIET.length; j = i++) if (GEBIET[i][1] > z !== GEBIET[j][1] > z && x < ((GEBIET[j][0] - GEBIET[i][0]) * (z - GEBIET[i][1])) / (GEBIET[j][1] - GEBIET[i][1]) + GEBIET[i][0]) r = !r;
	return r;
};

/** Orte der sechs umgesetzten Projekte (Hauptwache, Alte Brücke aus dem Wahrzeichen-Register; Eschenheimer Anlage und Roßmarkt aus Geokoordinaten; mobile Aktionen ohne festen Ort in der Altstadt). */
export const ORT = {hauptwache: [-245, 560], anlage: [60, 1138], bruecke: [396, 150], rossmarkt: [-336, 444], buecher: [40, 420], hueter: [120, 700]} as const satisfies Record<string, V2>;

const ZIEL: Record<number, number> = {[MAT.matt]: RM.matt, [MAT.fassade]: RM.matt, [MAT.dach]: RM.matt, [MAT.licht]: RM.licht, [MAT.strasse]: RM.asphalt, [MAT.gruen]: RM.matt, [MAT.promenade]: RM.matt, [MAT.mauer]: RM.matt, [MAT.metall]: RM.matt, [MAT.glas]: RM.metall, [MAT.boden]: RM.matt, [MAT.wasser]: RM.wasser};

/**
 * Höhenstaffelung der Bodenschichten im Modell. In der Stadtdatei liegen Land, Wiese, Straße, Platz und Weg auf EXAKT derselben Höhe; der Welt-Renderer trennt
 * sie per Polygon-Offset je `ebene`, der Raum-Renderer nicht. Ohne diese Staffelung flackerten die Uferwiesen am Main (Z-Fighting, Video vom 26.12.2026).
 */
export const STAFFEL = 0.016;

/** Baut aus der Stadtdatei das Modell (nur der Ausschnitt um die Innenstadt). */
export const baueStadtmodell = (buf: ArrayBuffer): MeshData[] => {
	const w = baueWelt(buf);
	const stadt: {m: MeshData; art: 'haus' | 'wahr' | 'boden' | 'wasser'; ebene?: number}[] = [
		...w.kacheln.map((k) => ({m: k.mesh, art: 'haus' as const})),
		...[...w.wahrzeichen.values()].map((m) => ({m, art: 'wahr' as const})),
		...w.schichten.map((s) => ({m: s.mesh, art: s.wasser ? ('wasser' as const) : ('boden' as const), ebene: s.ebene})),
	];
	const innen = (x: number, z: number, r = 0) => x > -1300 - r && x < 1400 + r && z > -430 - r && z < 1500 + r;
	const aus: MeshData[] = [];
	for (const {m, art, ebene = 0} of stadt) {
		if (art === 'wasser') continue;
		const f = new Float32Array(m.vert.buffer, m.vert.byteOffset, (m.n * STRIDE) >> 2);
		const neu = new Int32Array(m.n).fill(-1);
		const idx: number[] = [];
		const quelle: number[] = [];
		for (let i = 0; i < m.idx.length; i += 3) {
			const [a, b, c] = [m.idx[i], m.idx[i + 1], m.idx[i + 2]];
			const x = (f[a * 8] + f[b * 8] + f[c * 8]) / 3;
			const z = (f[a * 8 + 2] + f[b * 8 + 2] + f[c * 8 + 2]) / 3;
			if (!innen(x, z, art === 'boden' ? 150 : 0)) continue;
			for (const q of [a, b, c]) {
				if (neu[q] < 0) {
					neu[q] = quelle.length;
					quelle.push(q);
				}
				idx.push(neu[q]);
			}
		}
		if (!idx.length) continue;
		const vert = new Uint8Array(quelle.length * STRIDE);
		const g = new Float32Array(vert.buffer);
		quelle.forEach((q, i) => {
			vert.set(m.vert.subarray(q * STRIDE, (q + 1) * STRIDE), i * STRIDE);
			const o = i * 8;
			const x = f[q * 8];
			const z = f[q * 8 + 2];
			const y = f[q * 8 + 1];
			g[o] = (x - O[0]) * MASS;
			g[o + 1] = (y - 5.6) * MASS + ebene * STAFFEL;
			g[o + 2] = (z - O[1]) * MASS;
			const k = i * STRIDE;
			const alt = vert[k + 19];
			vert[k + 19] = ZIEL[alt] ?? RM.matt;
			const drin = imGebiet(x, z);
			if (alt === MAT.licht) return;
			const h = art === 'boden' ? 1 : 0.9 + 0.14 * hash(Math.round(x / 18) * 131 + Math.round(z / 18) * 17);
			const c =
				art === 'boden'
					? alt === MAT.gruen
						? drin || Math.hypot(x - 30, z - 520) < 760 ? [92, 148, 96] : [44, 84, 88]
						: drin ? [146, 140, 138] : [52, 64, 98]
					: drin ? (art === 'wahr' ? [255, 236, 204] : [240, 230, 214]) : art === 'wahr' ? [126, 150, 204] : [92, 110, 156];
			for (let j = 0; j < 3; j++) vert[k + 16 + j] = Math.min(255, Math.round(c[j] * h));
			vert[k + 31] = 0;
		});
		aus.push({vert, idx: new Uint32Array(idx), n: quelle.length, min: [0, 0, 0], max: [0, 0, 0]});
	}
	aus.push(wasserplatte());
	return aus;
};
const wasserplatte = einmal(() => netz((b) => b.quad([-60, -0.15, -40], [60, -0.15, -40], [60, -0.15, 50], [-60, -0.15, 50], L('#123A78', RM.wasser))));

/** Leuchtendes Band entlang der Wallanlagen (u 0–1 zeichnet es nach). */
export const wallBand = (b: MeshBuilder, u: number, k = 1) => {
	const p = [...WALL];
	let rest = u * (p.length - 1);
	for (let i = 0; i < p.length - 1 && rest > 0; i++, rest--) {
		const t = Math.min(1, rest);
		const e: V2 = [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t];
		b.balken(M(p[i][0], p[i][1], 0.55), M(e[0], e[1], 0.55), 0.34, 0.14, L('#5FE08A', RM.licht, 0.42 * k));
	}
};

export const modellLicht = (tag = 0): RaumLicht => ({
	oben: [0.34 + 0.12 * tag, 0.4 + 0.12 * tag, 0.56 + 0.08 * tag],
	unten: [0.1, 0.12, 0.2],
	sonne: {richtung: [-0.62, 0.52, -0.42], farbe: [1.62, 1.34, 1.04], schatten: {mitte: [0, 0, 1], halb: 31}},
	dunst: {farbe: [0.012, 0.022, 0.06], dichte: 0.012, max: 0.9},
	himmel: {zenit: [0.005, 0.01, 0.034], horizont: [0.02, 0.036, 0.1], sterne: 0.25},
	bloom: 0.75,
	saettigung: 1.06,
});
