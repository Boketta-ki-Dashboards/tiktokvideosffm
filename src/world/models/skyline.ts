import type {LichtPunkt} from '../gl/renderer.ts';
import {EBENE} from '../stadt.ts';
import {lerp, type V2, type V3} from '../math.ts';
import {gerundet, type Look, MAT, MeshBuilder, type MeshData, mitte, rechteck, skaliert, tint} from '../mesh.ts';
import {stil, type StilName} from '../styles.ts';

/**
 * Individuelle Hochhausmodelle der Frankfurter Skyline. Grundrisse und Höhen: amtliches LoD2-Modell (Commerzbank, Messeturm, Omniturm, EZB …)
 * bzw. Kataster + Projektangaben (FOUR, ONE); Fassaden, Himmelsgärten, Kronen, Antennen und Licht nach Fotos selbst modelliert – ohne Logos.
 */

const G = EBENE.stadt;
const f = (farbe: Look['farbe'], st: StilName, seed = 1, o: Partial<Look> = {}): Look => ({farbe, mat: MAT.fassade, stil: stil(st), seed, ...o});
const licht = (farbe: string, k = 1): Look => ({farbe, mat: MAT.licht, extra: k, ohneKante: true});
const metall = (farbe: string): Look => ({farbe, mat: MAT.metall});

export type Teilmodell = {mesh: MeshData; punkte: LichtPunkt[]};
type Bau = (b: MeshBuilder, p: LichtPunkt[]) => void;

const WARNROT: [number, number, number] = [1, 0.16, 0.12];
const warnlicht = (p: LichtPunkt[], pos: V3, k = 1, blink = 9) => p.push({p: pos, farbe: WARNROT, groesse: 3.2, staerke: 1.15 * k, blink});

/** Rot-weiß gestreifter Antennenmast (Gittermast angedeutet durch vier Stiele + Diagonalen). */
const antenne = (b: MeshBuilder, c: V2, y0: number, y1: number, r: number, p: LichtPunkt[], streifen = 6) => {
	const n = streifen * 2;
	for (let i = 0; i < n; i++) {
		const a = lerp(y0, y1 - (y1 - y0) * 0.16, i / n);
		const e = lerp(y0, y1 - (y1 - y0) * 0.16, (i + 1) / n);
		const r0 = r * (1 - 0.45 * (i / n));
		const r1 = r * (1 - 0.45 * ((i + 1) / n));
		b.mast(c, a, e, r0, r1, {farbe: i % 2 ? '#E8E8E6' : '#C23A34', mat: MAT.metall}, 6);
	}
	b.mast(c, y1 - (y1 - y0) * 0.16, y1, r * 0.3, r * 0.14, metall('#D9DDE2'), 5);
	warnlicht(p, [c[0], y1 + 0.5, c[1]]);
	warnlicht(p, [c[0], lerp(y0, y1, 0.5), c[1]], 0.6);
};

/* ------------------------------------------------------------------ Commerzbank Tower */

/**
 * Dreieckiger Grundriss mit gerundeten Ecken: drei Eckkerne (Treppen/Aufzüge), dazwischen drei Büroflügel um ein Atrium. Neun viergeschossige
 * Himmelsgärten wandern spiralförmig um den Turm (je Seite drei, jeweils um vier Geschosse versetzt). Südwestlicher Kern als Turm mit Antenne.
 */
const commerzbank: Bau = (b, p) => {
	const weiss = '#DCDEDD';
	const etage = 3.77;
	const kern = (foot: V2[], h: number, seed: number) => {
		b.prism(foot, G, G + h, f(weiss, 'coba_kern', seed), {farbe: '#A9ADAF', mat: MAT.dach}, {durchlaufend: false});
	};
	// Eckkerne nach amtlichem Umriss
	const sw: V2[] = [[-590.6, 315.6], [-589.5, 313], [-587.9, 311.4], [-585.7, 310.3], [-577.5, 309.4], [-568.9, 325.8], [-582.5, 325.6], [-587.6, 325.9], [-590.6, 318.5]];
	const so: V2[] = [[-543.2, 309.7], [-535, 310.8], [-532.4, 312.4], [-530.6, 315.1], [-530.1, 318], [-530.2, 319.2], [-533.5, 326.8], [-552.1, 326]];
	const no: V2[] = [[-567.6, 352.2], [-560.7, 340.5], [-551.1, 356.4], [-556.1, 362.9], [-558.7, 364.3], [-560.9, 364.6], [-563.5, 364.2], [-565.7, 362.8], [-570.4, 356.4]];
	kern(sw, 224.5, 21);
	kern(so, 207.5, 22);
	kern(no, 200.3, 23);
	// senkrechte Glasstreifen an den Eckkernen (Aufzugshallen, blaugrün)
	const glasband = (a: V2, c: V2, y1: number) => {
		const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
		const nx = ((c[1] - a[1]) / l) * 0.35;
		const nz = (-(c[0] - a[0]) / l) * 0.35;
		b.wall([a[0] + nx, a[1] + nz], [c[0] + nx, c[1] + nz], G + 6, G + y1, G + y1, f('#8FB3AE', 'glas', 77));
	};
	glasband([-589.2, 314], [-586.4, 311.6], 218);
	glasband([-533.6, 311.9], [-531.4, 314.4], 201);
	glasband([-557.4, 363.5], [-562.2, 364.2], 194);
	// Büroflügel mit Himmelsgärten: Außenkante, Höhe, Versatz der Gärten in Vier-Etagen-Schritten
	const innen: V2 = [-560, 331];
	const fluegel = (a: V2, c: V2, h: number, versatz: number, seed: number) => {
		const m: V2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
		const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
		const n: V2 = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l];
		// leicht nach außen gewölbte Seite: drei Facetten
		const pt = (t: number, tief = 0): V2 => {
			const bauch = 1.5 * (1 - (2 * t - 1) ** 2) - tief;
			return [a[0] + (c[0] - a[0]) * t + n[0] * bauch, a[1] + (c[1] - a[1]) * t + n[1] * bauch];
		};
		const seg = [0, 0.25, 0.5, 0.75, 1];
		const wand = (y0: number, y1: number, look: Look, tief: number) => {
			for (let i = 0; i < 4; i++) b.wall(pt(seg[i], tief), pt(seg[i + 1], tief), G + y0, G + y1, G + y1, {...look, v0: 0}, 0, undefined, undefined);
		};
		const gaerten: [number, number][] = [];
		for (let k = 0; k < 3; k++) {
			const y = 9 * etage + (k * 12 + versatz * 4) * etage;
			if (y + 4 * etage < h - 6) gaerten.push([y, y + 4 * etage]);
		}
		let y = 0;
		for (const [g0, g1] of [...gaerten, [h, h] as [number, number]]) {
			if (g0 > y + 0.5) wand(y, g0, f(weiss, 'commerzbank', seed), 0);
			if (g1 > g0) {
				// Garten: zurückgesetzte, hohe Verglasung mit Pflanzen dahinter, Decken- und Bodenplatte
				wand(g0, g1, f('#86A58E', 'glas', seed + 9, {}), 2.6);
				b.poly([...seg.map((t) => pt(t)), ...[...seg].reverse().map((t) => pt(t, 2.6))].map(([x, z]) => [x, G + g0, z] as V3), {farbe: '#BFC3C2'}, [0, 1, 0]);
				b.poly([...seg.map((t) => pt(t, 2.6)), ...[...seg].reverse().map((t) => pt(t))].map(([x, z]) => [x, G + g1, z] as V3), {farbe: '#8D9392'}, [0, -1, 0]);
				for (let i = 0; i < 7; i++) {
					const t = 0.12 + i * 0.127;
					const [x, z] = pt(t, 1.5);
					b.zylinder([x, z], 1.25, 0.5, G + g0 + 1.2, G + g0 + 5.4 + (i % 3) * 1.4, {farbe: i % 2 ? '#4F7A4C' : '#5E8A50', flut: 0.35, ohneKante: true}, {n: 6, deckel: {farbe: '#5E8A50', flut: 0.35}});
				}
				for (let i = 0; i < 4; i++) {
					const s0 = pt(seg[i], 2.3);
					const s1 = pt(seg[i + 1], 2.3);
					b.balken([s0[0], G + g1 - 0.6, s0[1]], [s1[0], G + g1 - 0.6, s1[1]], 0.3, 0.3, licht('#DDF5C8', 0.75));
				}
			}
			y = g1;
		}
		// Dach des Flügels bis zum Atrium
		b.poly([pt(0), pt(0.25), pt(0.5), pt(0.75), pt(1), [lerp(m[0], innen[0], 0.95), lerp(m[1], innen[1], 0.95)] as V2].map(([x, z]) => [x, G + h, z] as V3), {farbe: '#9A9EA1', mat: MAT.dach}, [0, 1, 0]);
	};
	fluegel([-577.5, 309.4], [-543.2, 309.7], 199, 0, 31); // Süd
	fluegel([-533.5, 326.8], [-551.1, 356.4], 187, 1, 32); // Nordost
	fluegel([-570.4, 356.4], [-587.6, 325.9], 195, 2, 33); // Nordwest
	// Atriumwände über den Flügeln
	b.prism([[-568.9, 325.8], [-552.1, 326], [-560.7, 340.5]], G + 150, G + 193, f('#AEB4B8', 'beton', 5), {farbe: '#7F858A', mat: MAT.dach});
	// Aufsatz des Südwestkerns: geriffelte dunkle Trommel, Antenne bis 300 m
	const c0: V2 = [-583.6, 318];
	b.zylinder(c0, 6.9, 6.9, G + 224.5, G + 259, f('#77777A', 'beton', 8), {n: 26, deckel: {farbe: '#4C4E52', mat: MAT.dach}});
	b.zylinder(c0, 7.15, 7.15, G + 224.5, G + 226, licht('#FFD66A', 0.7), {n: 26, deckel: null});
	b.zylinder(c0, 7.05, 7.05, G + 257.8, G + 259, licht('#FFE08A', 0.8), {n: 26, deckel: null});
	antenne(b, c0, G + 259, G + 300, 1.5, p, 5);
	// gelb hinterleuchtete Kernköpfe (Nachtbild), umlaufende Lichtfuge
	for (const [foot, y] of [
		[so, 207.5],
		[no, 200.3],
		[sw, 224.5],
	] as [V2[], number][]) {
		const o = skaliert(foot, 1.012);
		b.prism(o, G + y - 5.2, G + y - 4.4, licht('#FFD45E', 0.85), null);
		b.prism(o, G + y - 1.1, G + y - 0.4, licht('#FFD45E', 0.7), null);
	}
	warnlicht(p, [-537, G + 210, 317], 0.5);
	warnlicht(p, [-560, G + 203, 358], 0.5);
};

/* ------------------------------------------------------------------ Messeturm */

/** Quadratischer Schaft mit Mittelrisalit → Zylinder → gestufter Kranz → Pyramide (256,5 m): „der Bleistift“. Roter Granit, Lichtlinien an der Spitze. */
const messeturm: Bau = (b, p) => {
	const c: V2 = [-2107.4, 471.2];
	const rot = Math.atan2(25.7, -22.9) - Math.PI / 2;
	const granit = '#B47C6A';
	const sq = (h: number) => rechteck(c, h, h, rot);
	const half = 17.4;
	// Lobby: zurückgesetzt, hohe Verglasung zwischen Eckpfeilern
	b.prism(sq(half - 3.2), G, G + 17, f('#8A5A4C', 'glas', 3), null);
	for (const q of sq(half - 2)) b.box(q, 2, 2, G, G + 17, {farbe: tint(granit, 0.95)}, rot);
	// Schaft mit eingekerbten Ecken (zwölfeckiger Umriss)
	const kerbe = 3.1;
	const foot: V2[] = [];
	const ax: V2 = [Math.cos(rot), Math.sin(rot)];
	const az: V2 = [-Math.sin(rot), Math.cos(rot)];
	const P = (x: number, z: number): V2 => [c[0] + ax[0] * x + az[0] * z, c[1] + ax[1] * x + az[1] * z];
	const k = half - kerbe;
	for (const [x, z] of [
		[-k, -half], [k, -half], [k, -k], [half, -k], [half, k], [k, k], [k, half], [-k, half], [-k, k], [-half, k], [-half, -k], [-k, -k],
	] as V2[]) foot.push(P(x, z));
	b.prism(foot, G + 17, G + 176, f(granit, 'messeturm', 41), {farbe: '#7C4C40', mat: MAT.dach});
	// Eckstufen: Schaft verjüngt sich in zwei Schritten zum Zylinder
	b.prism(skaliert(foot, 0.955, c), G + 176, G + 183, f(granit, 'messeturm', 42), {farbe: '#7C4C40', mat: MAT.dach});
	// Mittelrisalite: vorgewölbte Glaserker über die ganze Höhe
	for (let s = 0; s < 4; s++) {
		const a = (s * Math.PI) / 2 + rot;
		const m: V2 = [c[0] + Math.cos(a) * half, c[1] + Math.sin(a) * half];
		b.zylinder(m, 4.4, 4.4, G + 20, G + 190, f('#6E4A44', 'glas', 60 + s), {n: 8, von: a - Math.PI / 2, bis: a + Math.PI / 2, deckel: {farbe: '#5B4540', mat: MAT.dach}});
	}
	// Zylinder und Kranz
	b.zylinder(c, 19.6, 19.6, G + 176, G + 211, f(granit, 'messeturm', 43), {n: 40, deckel: {farbe: '#6D453C', mat: MAT.dach}});
	b.zylinder(c, 17.4, 17.4, G + 211, G + 217, f('#8C5648', 'messeturm', 44), {n: 40, deckel: {farbe: '#5F4038', mat: MAT.dach}});
	b.zylinder(c, 19.75, 19.75, G + 209.2, G + 210.2, licht('#FFD98C', 0.55), {n: 40, deckel: null});
	// Pyramide aus drei Stufen mit umlaufenden Lichtbändern
	const py = rechteck(c, 11.9, 11.9, Math.atan2(4, 23) + Math.PI / 2);
	const ring = (y: number, kk: number) => skaliert(py, kk, c).map((q) => [q[0], y, q[1]] as V3);
	const h0 = G + 217;
	const H = 39.5;
	b.ringe([ring(h0, 1), ring(h0 + H * 0.985, 0.015)], f('#5C4A4C', 'glas', 47));
	for (const t of [0, 0.3, 0.56, 0.8]) {
		const r0 = ring(h0 + H * t + 0.1, (1 - t) * 1.035);
		for (let i = 0; i < 4; i++) b.balken(r0[i], r0[(i + 1) % 4], 0.55, 0.55, licht('#FFDF7A', 1));
	}
	for (let i = 0; i < 4; i++) b.balken(ring(h0, 1.02)[i], [c[0], h0 + H, c[1]], 0.42, 0.42, licht('#FFC95E', 0.7));
	b.mast(c, h0 + H, h0 + H + 2.4, 0.4, 0.1, metall('#E6D9C8'), 5);
	p.push({p: [c[0], h0 + H + 1.4, c[1]], farbe: [1, 0.24, 0.16], groesse: 4.6, staerke: 1.4});
};

/* ------------------------------------------------------------------ Omniturm */

/** Drei Zonen: gerader Sockelturm, der „Hüftschwung“ (acht spiralförmig nach außen verschobene Wohngeschosse), darüber wieder gerader Turm. */
const omniturm: Bau = (b, p) => {
	const foot: V2[] = [[-681.8, 382.4], [-655.5, 344.3], [-619.6, 365.7], [-645.5, 401.2]];
	const F = gerundet(foot, 0.8, 1);
	const c = mitte(foot);
	const y1 = 57;
	const e = 3.75;
	const n = 9;
	b.prism(F, G, G + y1, f('#8FA3B2', 'omniturm', 51), {farbe: '#5D666E', mat: MAT.dach});
	// Hüftschwung: Verschiebung wächst und dreht sich
	for (let i = 0; i < n; i++) {
		const t = (i + 0.5) / n;
		const w = 4.9 * Math.sin(Math.PI * t) ** 0.8;
		const a = -2.5 + t * Math.PI * 1.35;
		const d: V2 = [Math.cos(a) * w, Math.sin(a) * w];
		const s = foot.map((q) => [q[0] + d[0], q[1] + d[1]] as V2);
		const y = G + y1 + i * e;
		// auskragende Deckenplatte (dunkle Balkone) + zurückgesetzte Wohnfassade + Glasbrüstung
		b.prism(skaliert(s, 1.035, [c[0] + d[0], c[1] + d[1]]), y, y + 0.55, {farbe: '#3A4046'}, {farbe: '#4A5157'}, {boden: true});
		b.prism(skaliert(s, 0.965, [c[0] + d[0], c[1] + d[1]]), y + 0.55, y + e, f('#4A5058', 'omni_wohnen', 70 + i), null);
		const br = skaliert(s, 1.03, [c[0] + d[0], c[1] + d[1]]);
		for (let k = 0; k < 4; k++) {
			const q0 = br[k];
			const q1 = br[(k + 1) % 4];
			b.balken([q0[0], y + 1.55, q0[1]], [q1[0], y + 1.55, q1[1]], 0.12, 0.12, metall('#AAB7C2'), 2);
		}
	}
	const y2 = G + y1 + n * e;
	b.prism(skaliert(foot, 1.02), y2, y2 + 0.6, {farbe: '#3A4046'}, {farbe: '#4A5157'}, {boden: true});
	b.prism(F, y2 + 0.6, G + 186.5, f('#9FB2C0', 'omniturm', 52), {farbe: '#5D666E', mat: MAT.dach});
	// verglaste Dachkrone
	b.prism(F, G + 186.5, G + 190, f('#B4C6D2', 'glas', 53), null);
	b.prism(skaliert(F, 1.006), G + 189.4, G + 189.9, licht('#CFE4FF', 0.45), null);
	b.box(c, 9, 7, G + 186.5, G + 189.2, {farbe: '#6B7278'}, 0.55);
	warnlicht(p, [c[0], G + 193, c[1]], 0.7);
};

/* ------------------------------------------------------------------ Europäische Zentralbank */

/** Zwei gegeneinander verdrehte Glastürme (Regelflächen nach amtlichen Fuß-/Dachpunkten), Atrium mit Verbindungsebenen, Antenne; Großmarkthalle davor. */
const ezb: Bau = (b, p) => {
	const y0 = G;
	const ring = (u: V3[], d: V3[], n: number) => {
		const out: V3[][] = [];
		for (let i = 0; i <= n; i++) {
			const t = i / n;
			out.push(u.map((q, k) => [lerp(q[0], d[k][0], t), lerp(q[1], d[k][1], t), lerp(q[2], d[k][2], t)] as V3));
		}
		return out;
	};
	const V = (x: number, z: number, y: number): V3 => [x, y, z];
	// Südturm: Fuß um rund 27° gegen das Dach verdreht
	const su = [V(1451, 74, y0), V(1500.5, 37.4, y0), V(1517, 57, y0), V(1468.4, 88.5, y0)];
	const sd = [V(1448.4, 55.5, y0 + 163), V(1504.8, 46.9, y0 + 165), V(1507.9, 67.7, y0 + 171), V(1451.2, 75.4, y0 + 173)];
	b.ringe(ring(su, sd, 16), f('#A9C4D2', 'ezb', 81));
	b.poly(sd, {farbe: '#7F97A4', mat: MAT.dach});
	// Nordturm, 185 m, gegenläufig verdreht
	const nu = [V(1469, 91, y0), V(1546.5, 75.5, y0), V(1549.5, 95, y0), V(1471, 107.2, y0)];
	const nd = [V(1467.6, 83.4, y0 + 180), V(1520.1, 82, y0 + 181), V(1523.3, 108.4, y0 + 188), V(1469.5, 97.2, y0 + 187)];
	b.ringe(ring(nu, nd, 16), f('#B2CCD8', 'ezb', 82));
	b.poly(nd, {farbe: '#7F97A4', mat: MAT.dach});
	// Atrium: Glasband + Verbindungsebenen („Umsteigeplattformen“)
	b.ringe(ring([V(1462, 84, y0), V(1523, 61, y0), V(1528, 77, y0), V(1470, 95, y0)], [V(1455, 74, y0 + 160), V(1508, 66, y0 + 160), V(1513, 84, y0 + 160), V(1468, 88, y0 + 160)], 6), f('#C9DDE6', 'glas', 83));
	for (const y of [46, 92, 136]) {
		const t = y / 165;
		const q = (a: V3, c: V3): V3 => [lerp(a[0], c[0], t), y0 + y, lerp(a[2], c[2], t)];
		b.balken(q(su[2], sd[2]), q(nu[1], nd[1]), 7, 2.4, {farbe: '#DDE8EE', flut: 0.3});
		b.balken(q(su[3], sd[3]), q(nu[0], nd[0]), 7, 2.4, {farbe: '#DDE8EE', flut: 0.3});
	}
	// Kantenlicht der Dachlinien, Antenne auf dem Nordturm
	for (const r of [sd, nd]) for (let i = 0; i < 4; i++) b.balken(r[i], r[(i + 1) % 4], 0.4, 0.4, licht('#CDE6FF', 0.5));
	antenne(b, [1476, 95], y0 + 184, y0 + 201, 0.7, p, 3);
	warnlicht(p, [1521, y0 + 190, 106], 0.6);
	// Eingangsbauwerk, das die Großmarkthalle schräg durchstößt
	b.prism([[1497, 108], [1520, 104], [1512, 226], [1497, 228]], y0 + 9, y0 + 24, f('#D5DEE2', 'glas', 84), {farbe: '#C9D2D6', mat: MAT.dach}, {boden: true});
};

/* ------------------------------------------------------------------ FOUR Frankfurt */

const four: Bau = (b, p) => {
	// Sockelbau nach Kataster (vereinfacht), 25 m
	const sockel: V2[] = [[-521.6, 445.2], [-508, 489.2], [-592.4, 515.3], [-635.1, 514.7], [-641.5, 494.3], [-682, 493.3], [-660.2, 462.5], [-643.6, 441.1], [-626.8, 415.5], [-632.8, 411.9], [-611.8, 376.7], [-568.6, 401.8], [-542.6, 415.1], [-534, 419.4]];
	const S = [...sockel];
	b.prism(S, G, G + 9, f('#C9BFAE', 'laden', 90, {extra: 1}), null);
	b.prism(S, G + 9, G + 25, f('#D6CFC2', 'opernturm', 91), {farbe: '#7F8286', mat: MAT.dach});
	const turm = (u: V2[], o: V2[], knick: number, h: number, st: StilName, farbe: string, seed: number, krone: number) => {
		// geknickte Hülle: unten breiter, ab `knick` schräge Facetten zum schlankeren Schaft
		const nah = u.map((q, i) => [lerp(q[0], o[i][0], 0.35), lerp(q[1], o[i][1], 0.35)] as V2);
		const lauf = (foot: V2[], y0: number, y1: number, look: Look) => b.prism(foot, y0, y1, look, null);
		lauf(nah, G + 25, G + knick, f(farbe, st, seed));
		b.ringe([nah.map((q) => [q[0], G + knick, q[1]] as V3), o.map((q) => [q[0], G + knick + (h - knick) * 0.5, q[1]] as V3)], f(farbe, st, seed + 1));
		lauf(o, G + knick + (h - knick) * 0.5, G + h - krone, f(farbe, st, seed + 2));
		// Krone: heller Rahmen, zurückgesetzter Dachaufbau
		b.prism(skaliert(o, 1.004), G + h - krone, G + h, f('#E8ECEE', 'four', seed + 3, {flut: 0.12}), null);
		b.prism(skaliert(o, 0.97), G + h - 2.2, G + h - 2.1, {farbe: '#8B9196', mat: MAT.dach}, {farbe: '#8B9196', mat: MAT.dach});
		b.prism(skaliert(o, 1.01), G + h - 0.7, G + h - 0.15, licht('#DCEBFF', 0.45), null);
	};
	const T1: V2[] = [[-633.5, 419.5], [-609, 434], [-606, 446], [-616.5, 465.5], [-638.5, 453.5], [-642.5, 435.5]];
	const T1u: V2[] = [[-628, 411.6], [-604.8, 423.6], [-597, 452.6], [-608.6, 469], [-638.3, 453.6], [-642.2, 435.2]];
	turm(T1u, T1, 52, 233, 'four', '#DDE2E4', 101, 7);
	warnlicht(p, [-624, G + 236, 443], 0.9);
	const T2u: V2[] = [[-573.4, 411], [-557.2, 406.4], [-537, 418.6], [-538, 427], [-544, 438], [-561, 442], [-581, 430], [-582, 424.5]];
	const T2o: V2[] = [[-569, 413.6], [-560, 411.5], [-542, 422], [-538.8, 427], [-541.6, 432.4], [-563, 438], [-580, 430.4], [-581, 425]];
	turm(T2u, T2o, 60, 173, 'four_wohnen', '#D5DADC', 111, 6);
	warnlicht(p, [-560, G + 176, 425], 0.6);
	const T3: V2[] = [[-541.6, 453.4], [-531, 458], [-525, 477], [-534, 494.6], [-543, 490], [-552, 464], [-546.8, 454.6]];
	turm([[-541.8, 453], [-523.4, 463], [-514.4, 491.6], [-532, 495.8], [-549, 487], [-553.8, 469.4], [-546.6, 454]], T3, 40, 124, 'four_wohnen', '#E1E3E2', 121, 4);
	const T4: V2[] = [[-590, 484.8], [-569, 495.6], [-567.4, 500], [-571.4, 507.4], [-591, 514.6], [-606.4, 508.2], [-613.6, 503.6], [-606, 489.4]];
	turm([[-590, 479], [-566.6, 491.6], [-566.2, 499], [-572, 509.8], [-591, 515.8], [-611, 505.4], [-614, 498.4], [-607, 484.4]], T4, 36, 104, 'four_wohnen', '#D9D6CE', 131, 4);
};

/* ------------------------------------------------------------------ ONE */

/** Leicht gestaffelter Quader; das obere Drittel kragt auf einer Seite schräg aus (markanter „Knick“ unter der Skybar). */
const one: Bau = (b, p) => {
	const foot: V2[] = [[-2072, 217.1], [-2045, 198.3], [-2006.6, 253.5], [-2033.6, 272.2]];
	const c = mitte(foot);
	b.prism([[-2110.4, 266.6], [-2106, 240.2], [-2072, 217.1], [-2045, 198.3], [-2006.6, 253.5], [-2041.9, 278]], G, G + 19, f('#BFC5CA', 'one', 141, {extra: 1}), {farbe: '#75797E', mat: MAT.dach});
	const schmal = skaliert(foot, 0.93, c);
	b.prism(schmal, G + 19, G + 122, f('#AEB7BF', 'one', 142), null);
	b.ringe([schmal.map((q) => [q[0], G + 122, q[1]] as V3), foot.map((q, i) => [q[0], G + (i === 0 || i === 3 ? 150 : 132), q[1]] as V3)], f('#98A3AD', 'one', 143));
	b.ringe([foot.map((q, i) => [q[0], G + (i === 0 || i === 3 ? 150 : 132), q[1]] as V3), foot.map((q) => [q[0], G + 185, q[1]] as V3)], f('#B9C0C6', 'one', 144));
	b.prism(foot, G + 185, G + 191, f('#C9D3DA', 'glas', 145), {farbe: '#6C7278', mat: MAT.dach});
	b.prism(skaliert(foot, 1.006), G + 185, G + 185.6, licht('#FFE2AE', 0.6), null);
	warnlicht(p, [c[0], G + 194, c[1]], 0.7);
};

/* ------------------------------------------------------------------ Details zu amtlichen Baukörpern */

/** Main Tower: Aussichtsplattform, umlaufender Glaskranz, rot-weiße Antenne; der amtliche Baukörper liefert Zylinder und kantigen Turm. */
const maintowerDetail: Bau = (b, p) => {
	const c: V2 = [-713.4, 468.6];
	const r = 15.4;
	b.zylinder(c, r + 0.15, r + 0.15, G + 195.3, G + 200, f('#C2D2DE', 'glas', 201), {n: 40, deckel: null});
	b.zylinder(c, r + 0.4, r + 0.4, G + 199.2, G + 199.9, licht('#BFE0FF', 0.7), {n: 40, deckel: null});
	b.zylinder(c, r + 0.25, r + 0.25, G + 187.6, G + 188.4, licht('#BFE0FF', 0.4), {n: 40, deckel: null});
	b.zylinder(c, 7, 7, G + 195.3, G + 203, f('#8D99A5', 'bueroband', 202), {n: 20});
	b.zylinder(c, 3.2, 2.6, G + 203, G + 209, metall('#C9D0D6'), {n: 12});
	antenne(b, c, G + 209, G + 240, 1.25, p, 5);
	// Lisenen am kantigen Turm
	for (const q of [[-734.9, 498.1], [-711.7, 511.9], [-697.4, 486.8]] as V2[]) b.mast(q, G, G + 178, 0.7, 0.7, {farbe: '#59636E'}, 4);
	b.prism([[-734.5, 497.8], [-725.3, 482.3], [-697.8, 487], [-711.8, 511.4]], G + 176.5, G + 180, f('#6A7580', 'beton', 203), {farbe: '#4F565E', mat: MAT.dach});
};

/** Westendstraße 1: die auskragende Strahlenkrone (Anspielung auf die Kaiserkrönung), nach Osten zum Dom gerichtet. */
const westendKrone: Bau = (b, p) => {
	const c: V2 = [-1429, 268.3];
	const von = -2.05;
	const bis = 1.45;
	const n = 22;
	const y = G + 196;
	const P = (a: number, r: number, yy: number): V3 => [c[0] + Math.cos(a) * r, yy, c[1] + Math.sin(a) * r];
	for (let i = 0; i < n; i++) {
		const a0 = von + ((bis - von) * i) / n;
		const a1 = von + ((bis - von) * (i + 1)) / n;
		// Kronenring: schmaler, nach außen ansteigender Kragen mit Speichen
		b.quad(P(a0, 25.8, y + 6.2), P(a1, 25.8, y + 6.2), P(a1, 27.6, y + 7.4), P(a0, 27.6, y + 7.4), {farbe: '#E4E8EB', flut: 0.9, ohneKante: true});
		b.quad(P(a1, 25.8, y + 5.6), P(a0, 25.8, y + 5.6), P(a0, 27.6, y + 6.8), P(a1, 27.6, y + 6.8), {farbe: '#C9CFD4', flut: 0.9, ohneKante: true});
		b.balken(P(a0, 19.4, y + 0.8), P(a0, 27.4, y + 7), 0.5, 1.5, {farbe: '#DDE2E6', flut: 0.8});
		b.balken(P(a0, 19.4, y + 5.4), P(a0, 26.4, y + 6.7), 0.35, 0.5, {farbe: '#DDE2E6', flut: 0.8});
		b.balken(P(a0, 27.6, y + 7.2), P(a1, 27.6, y + 7.2), 0.35, 0.35, licht('#E8F2FF', 0.8));
	}
	b.zylinder(c, 19.2, 19.2, y, y + 6, f('#C8CFD5', 'westendstrasse', 211), {n: 24, von, bis, deckel: {farbe: '#868D93', mat: MAT.dach}});
	warnlicht(p, [-1425, G + 211, 280], 0.7);
};

/** Trianon: umgekehrte, zwischen den drei Ecktürmen aufgehängte Pyramide. */
const trianonDetail: Bau = (b, p) => {
	const o: V2[] = [[-1118.8, 480.6], [-1083, 506.2], [-1122.2, 527.4]];
	const c = mitte(o);
	const spitz: V3 = [c[0], G + 171.5, c[1]];
	const oben = o.map((q) => [lerp(q[0], c[0], 0.08), G + 186.3, lerp(q[1], c[1], 0.08)] as V3);
	for (let i = 0; i < 3; i++) b.poly([oben[(i + 1) % 3], oben[i], spitz], {farbe: '#C7D3DB', mat: MAT.metall, flut: 0.55});
	b.poly(oben, {farbe: '#8E9AA3', mat: MAT.dach});
	for (let i = 0; i < 3; i++) b.balken(oben[i], oben[(i + 1) % 3], 0.6, 0.6, licht('#CFE8FF', 0.7));
	warnlicht(p, [c[0], G + 190, c[1]], 0.6);
};

/** Japan Center: weit ausladendes, nach oben auskragendes Dach (an japanische Steinlaternen angelehnt). */
const japanDetail: Bau = (b) => {
	const foot: V2[] = [[-724.3, 357.4], [-705.9, 318.6], [-668.6, 333.7], [-693, 375.6]];
	const c = mitte(foot);
	const k = (s: number, y: number) => skaliert(foot, s, c).map((q) => [q[0], G + y, q[1]] as V3);
	b.ringe([k(1.0, 108), k(1.17, 112.5)], {farbe: '#4A3F42', ohneKante: true});
	b.ringe([k(1.17, 112.5), k(1.17, 113.6)], {farbe: '#5B4C4E'});
	b.poly(k(1.17, 113.6), {farbe: '#3F383C', mat: MAT.dach});
	b.prism(skaliert(foot, 0.55, c), G + 113.6, G + 117, f('#6A5355', 'beton', 221), {farbe: '#3F383C', mat: MAT.dach});
	b.prism(skaliert(foot, 1.01, c), G + 107.2, G + 107.7, licht('#FFD9A0', 0.4), null);
};

const dbDetail: Bau = (b, p) => {
	for (const q of [[-1014, 624], [-984, 648]] as V2[]) {
		b.box(q, 6, 5, G + 156, G + 159.4, {farbe: '#7C868F'}, 0.3);
		warnlicht(p, [q[0], G + 161, q[1]], 0.6);
	}
};

const kleineDetails: Bau = (b, p) => {
	// Tower 185: runder Glaskopf zwischen den Scheiben
	b.zylinder([-1881, 227], 11.4, 11.4, G + 200, G + 204.5, f('#6C6F72', 'glas', 231), {n: 26});
	b.zylinder([-1881, 227], 11.7, 11.7, G + 203.7, G + 204.4, licht('#FFE6B8', 0.6), {n: 26, deckel: null});
	warnlicht(p, [-1881, G + 208, 227], 0.8);
	// Opernturm: Lichtfuge unter der Attika; Taunusturm: Kristallkrone hinterleuchtet
	warnlicht(p, [-874, G + 174, 874], 0.6);
	warnlicht(p, [-668, G + 174, 281], 0.6);
	warnlicht(p, [-935, G + 169, 165], 0.6);
	warnlicht(p, [-592, G + 152, 144], 0.5);
	warnlicht(p, [-908, G + 157, 244], 0.5);
	warnlicht(p, [-1986, G + 183, 38], 0.6);
	warnlicht(p, [-2264, G + 162, 707], 0.6);
	warnlicht(p, [-124, G + 137, 825], 0.5);
	// Henninger Turm: Fass mit Bullaugenkranz
	b.zylinder([812, -1223], 14.2, 14.2, G + 132, G + 133, licht('#FFE2A8', 0.5), {n: 28, deckel: null});
};

/* ------------------------------------------------------------------ Europaturm */

const europaturm: Bau = (b, p) => {
	const c: V2 = [-1982, 3005];
	const beton = {farbe: '#C9C6BE'};
	b.zylinder(c, 10.2, 5.4, G, G + 120, beton, {n: 20, deckel: null});
	b.zylinder(c, 5.4, 3.6, G + 120, G + 295, beton, {n: 18, deckel: null});
	b.zylinder(c, 5, 17.5, G + 212, G + 217, {farbe: '#8D9299'}, {n: 32, deckel: null});
	b.zylinder(c, 17.5, 19.2, G + 217, G + 222, f('#A7AEB6', 'bueroband', 241), {n: 32, deckel: null});
	b.zylinder(c, 19.2, 13.5, G + 222, G + 227, {farbe: '#A9AEB3'}, {n: 32});
	b.zylinder(c, 19.4, 19.4, G + 221.4, G + 222.2, licht('#FF5AA8', 0.8), {n: 32, deckel: null});
	b.zylinder(c, 13.7, 13.7, G + 226.8, G + 227.4, licht('#FF5AA8', 0.6), {n: 32, deckel: null});
	for (const y of [235, 246, 257]) b.zylinder(c, 9.5, 9.5, G + y, G + y + 1.6, {farbe: '#B6BAC0'}, {n: 24});
	antenne(b, c, G + 262, G + 337.5, 1.7, p, 6);
};

/** Westhafen Tower: rundes Glashaus mit rautenförmigem Tragnetz („das Gerippte“, wie ein Apfelweinglas). */
const westhafen: Bau = (b) => {
	const c: V2 = [-1275, -768];
	const r = 19.3;
	const n = 16;
	const h = 109;
	for (let k = 0; k < 7; k++) {
		const y0 = G + 6 + (k * (h - 6)) / 7;
		const y1 = G + 6 + ((k + 1) * (h - 6)) / 7;
		for (let i = 0; i < n; i++) {
			const a = ((i + (k % 2 ? 0.5 : 0)) / n) * Math.PI * 2;
			for (const d of [-0.5, 0.5]) {
				const a1 = a + (d / n) * Math.PI * 2;
				b.balken([c[0] + Math.cos(a) * r, y0, c[1] + Math.sin(a) * r], [c[0] + Math.cos(a1) * r, y1, c[1] + Math.sin(a1) * r], 0.35, 0.35, metall('#CFE0DC'), 2);
			}
		}
	}
	b.zylinder(c, r + 0.1, r + 0.1, G + h - 0.6, G + h + 0.1, licht('#A8F0D8', 0.5), {n: 32, deckel: null});
};

/**
 * The Spin (Güterplatz, 128 m), der Wohnturm Eden (98 m), One Forty West (145 m) und der Senckenberg-Turm (106 m): im amtlichen LoD2-Stand noch
 * nicht enthalten, deshalb vereinfacht selbst modelliert.
 * The Spin: Hotelteil unten, darüber gegeneinander verschwenkte Geschosse, Büros oben; Eden: schmale Wohnscheibe mit begrünten Balkonbändern.
 */
const thespin: Bau = (b, p) => {
	const foot: V2[] = [[-1978.8, -45.8], [-1955.4, -84], [-1922.7, -66.1], [-1940.5, -29.4], [-1978.8, -31.7]];
	const c = mitte(foot);
	const unten = skaliert(foot, 0.95, c);
	const wand = f('#B9BFC3', 'one', 151, {extra: 1});
	b.prism(unten, G, G + 58, wand, null);
	// verschwenktes Zwischenstück: je Geschoss etwas weiter auskragend
	const n = 5;
	for (let k = 0; k < n; k++) {
		const w = (0.16 * Math.sin((Math.PI * (k + 0.5)) / n));
		const ring = skaliert(foot, 0.955 + 0.015 * k, c).map(([x, z]) => [c[0] + (x - c[0]) * Math.cos(w) - (z - c[1]) * Math.sin(w), c[1] + (x - c[0]) * Math.sin(w) + (z - c[1]) * Math.cos(w)] as V2);
		b.prism(ring, G + 58 + k * 3.8, G + 58 + (k + 1) * 3.8, f('#9AA3AA', 'glas', 152 + k), {farbe: '#7C8186', mat: MAT.dach}, {boden: true});
	}
	b.prism(foot, G + 77, G + 124, f('#C3C8CB', 'one', 158), {farbe: '#6C7278', mat: MAT.dach}, {boden: true});
	b.prism(skaliert(foot, 0.72, c), G + 124, G + 128, {farbe: '#8D949A', mat: MAT.metall}, {farbe: '#5E6469', mat: MAT.dach});
	p.push({p: [c[0], G + 129, c[1]], farbe: [1, 0.2, 0.24], groesse: 2.4, staerke: 0.8, blink: 14});
};
const eden: Bau = (b) => {
	const foot: V2[] = [[-2068.4, -54.1], [-2053.2, -77.5], [-2026.3, -60.5], [-2040.5, -37]];
	const c = mitte(foot);
	b.prism(foot, G, G + 90, f('#DAD8D0', 'four_wohnen', 161), {farbe: '#7F857E', mat: MAT.dach});
	b.prism(skaliert(foot, 0.72, c), G + 90, G + 98, f('#D3D1C9', 'four_wohnen', 162), {farbe: '#5F7A4A', mat: MAT.dach});
	for (let y = 9; y < 88; y += 6.6) b.prism(skaliert(foot, 1.02, c), G + y, G + y + 0.9, {farbe: '#55753F', mat: MAT.matt, ohneKante: true}, {farbe: '#5F8046'}, {boden: true});
};
const oneFortyWest: Bau = (b, p) => {
	const sockel: V2[] = [[-2231.1, 854.4], [-2180.4, 849.1], [-2174.2, 901.6], [-2205.7, 904.8], [-2227.4, 889.8]];
	const turm: V2[] = [[-2209.7, 865.5], [-2184, 862.9], [-2174.2, 901.6], [-2205.7, 904.8]];
	const c = mitte(turm);
	b.prism(sockel, G, G + 20, f('#CFCBC1', 'neubau', 171, {extra: 1}), {farbe: '#8A8C88', mat: MAT.dach});
	b.prism(skaliert(turm, 0.96, c), G + 20, G + 78, f('#D6D3CB', 'taunusturm', 172), null);
	// Wohngeschosse mit umlaufenden, leicht vor- und zurückspringenden Balkonbändern
	for (let k = 0; k < 9; k++) b.prism(skaliert(turm, k % 2 ? 1.02 : 0.97, c), G + 78 + k * 7, G + 85 + k * 7, f('#DCDAD3', 'four_wohnen', 173 + k), {farbe: '#A9A9A2', mat: MAT.dach}, {boden: true});
	b.prism(skaliert(turm, 0.7, c), G + 141, G + 145, {farbe: '#8D949A', mat: MAT.metall}, {farbe: '#5E6469', mat: MAT.dach});
	p.push({p: [c[0], G + 146, c[1]], farbe: [1, 0.2, 0.24], groesse: 2.4, staerke: 0.8, blink: 14});
};
const senckenberg: Bau = (b) => {
	const turm: V2[] = [[-2255.4, 896.9], [-2223.4, 900.6], [-2223.8, 933], [-2251.5, 935.9]];
	b.prism([[-2251.5, 935.9], [-2223.8, 933], [-2224, 952], [-2249.7, 954.5]], G, G + 24, f('#CFC7B8', 'opernturm', 181, {extra: 1}), {farbe: '#8A8C88', mat: MAT.dach});
	b.prism(turm, G, G + 102, f('#CFC7B8', 'opernturm', 182), {farbe: '#7F827E', mat: MAT.dach});
	b.prism(skaliert(turm, 0.7, mitte(turm)), G + 102, G + 106, {farbe: '#9A9C98', mat: MAT.metall}, {farbe: '#5E6469', mat: MAT.dach});
};

export const SKYLINE: {id: string; bau: Bau}[] = [
	{id: 'commerzbank', bau: commerzbank},
	{id: 'messeturm', bau: messeturm},
	{id: 'omniturm', bau: omniturm},
	{id: 'ezb', bau: ezb},
	{id: 'four', bau: four},
	{id: 'one', bau: one},
	{id: 'thespin', bau: thespin},
	{id: 'eden', bau: eden},
	{id: 'onefortywest', bau: oneFortyWest},
	{id: 'senckenbergturm', bau: senckenberg},
	{id: 'maintower', bau: maintowerDetail},
	{id: 'westendstrasse1', bau: westendKrone},
	{id: 'trianon', bau: trianonDetail},
	{id: 'japancenter', bau: japanDetail},
	{id: 'deutschebank', bau: dbDetail},
	{id: 'europaturm', bau: europaturm},
	{id: 'westhafentower', bau: westhafen},
	{id: '_skyline', bau: kleineDetails},
];

/** Baut alle Hochhausmodelle; Schlüssel mit `#` hinter der Landmarke werden zusammen mit ihr ausgeblendet. */
export const baueSkyline = (): {meshes: Map<string, MeshData>; punkte: Map<string, LichtPunkt[]>} => {
	const meshes = new Map<string, MeshData>();
	const punkte = new Map<string, LichtPunkt[]>();
	for (const {id, bau} of SKYLINE) {
		const b = new MeshBuilder();
		const p: LichtPunkt[] = [];
		bau(b, p);
		meshes.set(`${id}#modell`, b.data());
		punkte.set(id, p);
	}
	return {meshes, punkte};
};
