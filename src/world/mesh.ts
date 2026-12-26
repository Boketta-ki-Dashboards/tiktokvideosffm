import {add, cross, hash, mul, norm, sub, type V2, type V3} from './math.ts';

/**
 * Mesh-Baukasten der Frankfurt World 2.0: Körper aus Wänden, Dächern, Trägern und Rohren mit Fassadenkoordinaten.
 * Grundrisse immer gegen den Uhrzeigersinn (Karte: x rechts/Osten, z oben/Norden).
 */

/** Material (Shader-Zweig). */
export const MAT = {matt: 0, fassade: 1, dach: 2, licht: 3, strasse: 4, gruen: 5, promenade: 6, mauer: 7, metall: 8, glas: 9, boden: 10, wasser: 11} as const;
export type Mat = (typeof MAT)[keyof typeof MAT];

/** 32 Byte je Vertex: pos f32×3 · normal i8×3+pad · farbe u8×3 + mat u8 · u,v,W,H i16×4 (2 cm) · stil, seed, flut, extra u8×4. */
export const STRIDE = 32;
export const UV = 50;

export type Farbe = string | readonly [number, number, number];
const cache = new Map<string, [number, number, number]>();
export const rgb = (c: Farbe): readonly [number, number, number] => {
	if (typeof c !== 'string') return c;
	let r = cache.get(c);
	if (!r) {
		const n = parseInt(c.slice(1), 16);
		r = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
		cache.set(c, r);
	}
	return r;
};
export const tint = (c: Farbe, k: number): [number, number, number] => {
	const [r, g, b] = rgb(c);
	const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
	return [f(r), f(g), f(b)];
};
export const mixRgb = (a: Farbe, b: Farbe, t: number): [number, number, number] => {
	const A = rgb(a);
	const B = rgb(b);
	return [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * t)) as [number, number, number];
};

export type Look = {
	farbe: Farbe;
	mat?: Mat;
	/** Fassadenstil (Index aus styles.ts). */
	stil?: number;
	/** 0–255, steuert die Verteilung beleuchteter Fenster. */
	seed?: number;
	/** 0–1 Anstrahlung bei Nacht (Wahrzeichen). */
	flut?: number;
	/** 0–1 Zusatzwert je Material (Licht: Stärke, Dach: Ziegelstruktur, Fassade: Laden im Erdgeschoss). */
	extra?: number;
	/** Fassadenhöhe am Wandfuß (für Aufsätze, die ihr Fensterraster fortsetzen). */
	v0?: number;
	/** Lichtkanten unterdrücken. */
	ohneKante?: boolean;
};

export class MeshBuilder {
	private buf = new ArrayBuffer(1 << 16);
	private f32 = new Float32Array(this.buf);
	private i16 = new Int16Array(this.buf);
	private i8 = new Int8Array(this.buf);
	private u8 = new Uint8Array(this.buf);
	idx: number[] = [];
	n = 0;
	min: V3 = [1e9, 1e9, 1e9];
	max: V3 = [-1e9, -1e9, -1e9];

	private grow() {
		const next = new ArrayBuffer(this.buf.byteLength * 2);
		new Uint8Array(next).set(this.u8);
		this.buf = next;
		this.f32 = new Float32Array(next);
		this.i16 = new Int16Array(next);
		this.i8 = new Int8Array(next);
		this.u8 = new Uint8Array(next);
	}

	vert(p: V3, nrm: V3, l: Look, u = 0, v = 0, W = 0, H = 0): number {
		if ((this.n + 1) * STRIDE > this.buf.byteLength) this.grow();
		const o = this.n * STRIDE;
		const f = o >> 2;
		this.f32[f] = p[0];
		this.f32[f + 1] = p[1];
		this.f32[f + 2] = p[2];
		this.i8[o + 12] = Math.round(nrm[0] * 127);
		this.i8[o + 13] = Math.round(nrm[1] * 127);
		this.i8[o + 14] = Math.round(nrm[2] * 127);
		const c = rgb(l.farbe);
		this.u8[o + 16] = c[0];
		this.u8[o + 17] = c[1];
		this.u8[o + 18] = c[2];
		this.u8[o + 19] = l.mat ?? MAT.matt;
		const s = (o + 20) >> 1;
		const k = l.ohneKante ? 0 : 1;
		this.i16[s] = Math.max(-32000, Math.min(32000, Math.round(u * UV)));
		this.i16[s + 1] = Math.max(-32000, Math.min(32000, Math.round(v * UV)));
		this.i16[s + 2] = Math.min(32000, Math.round(W * UV)) * k;
		this.i16[s + 3] = Math.min(32000, Math.round(H * UV)) * k;
		this.u8[o + 28] = l.stil ?? 0;
		this.u8[o + 29] = l.seed ?? 0;
		this.u8[o + 30] = Math.round((l.flut ?? 0) * 255);
		this.u8[o + 31] = Math.round((l.extra ?? 0) * 255);
		for (let i = 0; i < 3; i++) {
			if (p[i] < this.min[i]) this.min[i] = p[i];
			if (p[i] > this.max[i]) this.max[i] = p[i];
		}
		return this.n++;
	}

	tri(a: number, b: number, c: number) {
		this.idx.push(a, b, c);
	}

	/** Viereck a→b→c→d gegen den Uhrzeigersinn (von außen gesehen); u entlang a→b, v entlang a→d. */
	quad(a: V3, b: V3, c: V3, d: V3, l: Look, W?: number, H?: number) {
		const w = W ?? Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
		const h = H ?? Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
		const nrm = norm(cross(sub(d, a), sub(b, a)));
		const v0 = l.v0 ?? 0;
		const i = this.vert(a, nrm, l, 0, v0, w, h + v0);
		this.vert(b, nrm, l, w, v0, w, h + v0);
		this.vert(c, nrm, l, w, h + v0, w, h + v0);
		this.vert(d, nrm, l, 0, h + v0, w, h + v0);
		this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
	}

	/** Senkrechte Wand von p nach q (Außenseite rechts der Laufrichtung), Oberkante je Ende frei (Giebel, Pult). */
	wall(p: V2, q: V2, y0: number, yp: number, yq: number, l: Look, u0 = 0, W?: number, H?: number) {
		const w = Math.hypot(q[0] - p[0], q[1] - p[1]);
		if (w < 1e-3) return;
		const nrm: V3 = [(q[1] - p[1]) / w, 0, -(q[0] - p[0]) / w];
		const v0 = l.v0 ?? 0;
		const hh = H ?? Math.max(yp, yq) - y0 + v0;
		const ww = W ?? w;
		const i = this.vert([p[0], y0, p[1]], nrm, l, u0, v0, ww, hh);
		this.vert([q[0], y0, q[1]], nrm, l, u0 + w, v0, ww, hh);
		this.vert([q[0], yq, q[1]], nrm, l, u0 + w, yq - y0 + v0, ww, hh);
		this.vert([p[0], yp, p[1]], nrm, l, u0, yp - y0 + v0, ww, hh);
		this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
	}

	/** Ebenes Polygon im Raum (gegen den Uhrzeigersinn von außen), konkav erlaubt. */
	poly(pts: V3[], l: Look, nrm?: V3) {
		if (pts.length < 3) return;
		let nx = 0;
		let ny = 0;
		let nz = 0;
		for (let i = 0; i < pts.length; i++) {
			const a = pts[i];
			const b = pts[(i + 1) % pts.length];
			nx -= (a[1] - b[1]) * (a[2] + b[2]);
			ny -= (a[2] - b[2]) * (a[0] + b[0]);
			nz -= (a[0] - b[0]) * (a[1] + b[1]);
		}
		const nn = nrm ?? norm([nx, ny, nz]);
		const base = this.n;
		// Dachkoordinaten: v entlang der Falllinie, u quer dazu (Ziegelreihen)
		const up: V3 = Math.abs(nn[1]) > 0.999 ? [0, 0, 1] : norm(sub([0, 1, 0], mul(nn, nn[1])));
		const si = norm(cross(up, nn));
		const o = pts[0];
		for (const p of pts) {
			const d = sub(p, o);
			this.vert(p, nn, {...l, ohneKante: true}, d[0] * si[0] + d[1] * si[1] + d[2] * si[2], d[0] * up[0] + d[1] * up[1] + d[2] * up[2]);
		}
		for (const [a, b, c] of earclip(pts, nn)) this.idx.push(base + a, base + b, base + c);
	}

	/** Prisma über einem Grundriss: Wände + Dach (und optional Boden). */
	prism(foot: V2[], y0: number, y1: number, wall: Look, roof?: Look | null, o: {boden?: boolean; durchlaufend?: boolean} = {}) {
		const n = foot.length;
		let per = 0;
		if (o.durchlaufend) for (let i = 0; i < n; i++) per += Math.hypot(foot[(i + 1) % n][0] - foot[i][0], foot[(i + 1) % n][1] - foot[i][1]);
		let u = 0;
		for (let i = 0; i < n; i++) {
			const a = foot[i];
			const b = foot[(i + 1) % n];
			this.wall(a, b, y0, y1, y1, wall, o.durchlaufend ? u : 0, o.durchlaufend ? per : undefined);
			u += Math.hypot(b[0] - a[0], b[1] - a[1]);
		}
		if (roof !== null) this.poly(foot.map((p) => [p[0], y1, p[1]] as V3), roof ?? {farbe: tint(wall.farbe, 0.8), mat: MAT.dach});
		if (o.boden) this.poly([...foot].reverse().map((p) => [p[0], y0, p[1]] as V3), {farbe: tint(wall.farbe, 0.6)});
	}

	/** Runder Körper mit weichen Normalen (Zylinder/Kegelstumpf); Fassadenraster läuft um den Umfang. */
	zylinder(c: V2, r0: number, r1: number, y0: number, y1: number, l: Look, o: {n?: number; von?: number; bis?: number; deckel?: Look | null} = {}) {
		const n = o.n ?? 36;
		const a0 = o.von ?? 0;
		const a1 = o.bis ?? Math.PI * 2;
		const v0 = l.v0 ?? 0;
		const W = Math.abs(a1 - a0) * Math.max(r0, r1);
		const H = y1 - y0 + v0;
		const sl = (r0 - r1) / Math.max(0.01, y1 - y0);
		const base = this.n;
		for (let i = 0; i <= n; i++) {
			const a = a0 + ((a1 - a0) * i) / n;
			const nn = norm([Math.cos(a), sl, Math.sin(a)]);
			const u = (W * i) / n;
			this.vert([c[0] + r0 * Math.cos(a), y0, c[1] + r0 * Math.sin(a)], nn, l, u, v0, W, H);
			this.vert([c[0] + r1 * Math.cos(a), y1, c[1] + r1 * Math.sin(a)], nn, l, u, H, W, H);
		}
		for (let i = 0; i < n; i++) {
			const k = base + i * 2;
			this.idx.push(k, k + 2, k + 3, k, k + 3, k + 1);
		}
		if (o.deckel !== null && r1 > 0.05) {
			const pts: V3[] = [];
			for (let i = 0; i < n + (a1 - a0 < 6.28 ? 1 : 0); i++) {
				const a = a0 + ((a1 - a0) * i) / n;
				pts.push([c[0] + r1 * Math.cos(a), y1, c[1] + r1 * Math.sin(a)]);
			}
			this.poly(pts, o.deckel ?? {farbe: tint(l.farbe, 0.8), mat: MAT.dach}, [0, 1, 0]);
		}
	}

	/** Pyramide/Zeltdach über einem Grundriss. */
	spitze(foot: V2[], y0: number, apex: V3, l: Look) {
		const n = foot.length;
		for (let i = 0; i < n; i++) {
			const a = foot[i];
			const b = foot[(i + 1) % n];
			const A: V3 = [a[0], y0, a[1]];
			const B: V3 = [b[0], y0, b[1]];
			const nn = norm(cross(sub(apex, A), sub(B, A)));
			const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
			const h = Math.hypot(apex[0] - (a[0] + b[0]) / 2, apex[1] - y0, apex[2] - (a[1] + b[1]) / 2);
			const k = this.vert(A, nn, l, 0, 0, 0, 0);
			this.vert(B, nn, l, w, 0, 0, 0);
			this.vert(apex, nn, l, w / 2, h, 0, 0);
			this.idx.push(k, k + 1, k + 2);
		}
	}

	/** Regelfläche zwischen zwei Ringen gleicher Punktzahl (verdrehte Türme, Hauben, Kuppeln). */
	ringe(rings: V3[][], l: Look, o: {offen?: boolean; weich?: boolean} = {}) {
		const n = rings[0].length;
		const v0 = l.v0 ?? 0;
		let H = 0;
		for (let r = 1; r < rings.length; r++) H += Math.max(0.01, Math.hypot(rings[r][0][0] - rings[r - 1][0][0], rings[r][0][1] - rings[r - 1][0][1], rings[r][0][2] - rings[r - 1][0][2]));
		const m = o.offen ? n - 1 : n;
		for (let i = 0; i < m; i++) {
			let v = v0;
			for (let r = 0; r < rings.length - 1; r++) {
				const a = rings[r][i];
				const b = rings[r][(i + 1) % n];
				const c = rings[r + 1][(i + 1) % n];
				const d = rings[r + 1][i];
				const W = Math.hypot(b[0] - a[0], b[2] - a[2]);
				const h = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
				let nn = cross(sub(d, a), sub(b, a));
				if (Math.hypot(...nn) < 1e-6) nn = cross(sub(c, b), sub(a, b)).map((x) => -x) as V3;
				const nz = norm(nn);
				const k = this.vert(a, nz, l, 0, v, W, H + v0);
				this.vert(b, nz, l, W, v, W, H + v0);
				this.vert(c, nz, l, W, v + h, W, H + v0);
				this.vert(d, nz, l, 0, v + h, W, H + v0);
				this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
				v += h;
			}
		}
	}

	/** Achsparalleler oder gedrehter Quader (Mitte, halbe Maße, Drehung um y in rad). */
	box(c: V2, hx: number, hz: number, y0: number, y1: number, l: Look, rot = 0, roof?: Look | null) {
		this.prism(rechteck(c, hx, hz, rot), y0, y1, l, roof === undefined ? {...l, mat: l.mat === MAT.fassade ? MAT.dach : l.mat} : roof);
	}

	/** Träger mit Rechteckquerschnitt zwischen zwei Punkten (Stahlfachwerk, Seile, Geländer). */
	balken(a: V3, b: V3, w: number, h: number, l: Look, seiten: 2 | 4 = 4) {
		const d = norm(sub(b, a));
		const ref: V3 = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
		const s = mul(norm(cross(ref, d)), w / 2);
		const u = mul(norm(cross(d, s)), h / 2);
		const p = (o: V3, i: number, j: number) => add(add(o, mul(s, i)), mul(u, j));
		const k: Look = {...l, ohneKante: true};
		const face = (i0: number, j0: number, i1: number, j1: number) => this.quad(p(a, i0, j0), p(b, i0, j0), p(b, i1, j1), p(a, i1, j1), k);
		face(1, -1, 1, 1);
		face(-1, 1, -1, -1);
		if (seiten === 4) {
			face(1, 1, -1, 1);
			face(-1, -1, 1, -1);
		}
	}

	/** Dünnes Rohr/Mast (n-eckig). */
	mast(c: V2, y0: number, y1: number, r0: number, r1: number, l: Look, n = 8) {
		this.zylinder(c, r0, r1, y0, y1, {...l, ohneKante: true}, {n, deckel: null});
	}

	data() {
		return {vert: new Uint8Array(this.buf, 0, this.n * STRIDE), idx: new Uint32Array(this.idx), n: this.n, min: this.min, max: this.max};
	}
}

export type MeshData = ReturnType<MeshBuilder['data']>;

/* ------------------------------------------------------------------ Grundrisse */

export const rechteck = (c: V2, hx: number, hz: number, rot = 0): V2[] => {
	const co = Math.cos(rot);
	const si = Math.sin(rot);
	return (
		[
			[-hx, -hz],
			[hx, -hz],
			[hx, hz],
			[-hx, hz],
		] as V2[]
	).map(([x, z]) => [c[0] + x * co - z * si, c[1] + x * si + z * co]);
};
export const vieleck = (c: V2, r: number, n: number, rot = 0): V2[] => new Array(n).fill(0).map((_, i) => [c[0] + r * Math.cos(rot + (i / n) * Math.PI * 2), c[1] + r * Math.sin(rot + (i / n) * Math.PI * 2)] as V2);
/** Grundriss zur Mitte hin skalieren. */
export const skaliert = (foot: V2[], k: number, c?: V2): V2[] => {
	const m = c ?? mitte(foot);
	return foot.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]);
};
export const mitte = (foot: V2[]): V2 => {
	const s = foot.reduce((a, p) => [a[0] + p[0], a[1] + p[1]] as V2, [0, 0] as V2);
	return [s[0] / foot.length, s[1] / foot.length];
};
export const ccw = (foot: V2[]): V2[] => {
	let a = 0;
	for (let i = 0; i < foot.length; i++) {
		const p = foot[i];
		const q = foot[(i + 1) % foot.length];
		a += p[0] * q[1] - q[0] * p[1];
	}
	return a < 0 ? [...foot].reverse() : foot;
};
/** Ecken eines Grundrisses abrunden (k Punkte je Ecke). */
export const gerundet = (foot: V2[], r: number, k = 4): V2[] => {
	const out: V2[] = [];
	const n = foot.length;
	for (let i = 0; i < n; i++) {
		const a = foot[(i + n - 1) % n];
		const b = foot[i];
		const c = foot[(i + 1) % n];
		const la = Math.hypot(a[0] - b[0], a[1] - b[1]);
		const lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
		const rr = Math.min(r, la * 0.45, lc * 0.45);
		const p: V2 = [b[0] + ((a[0] - b[0]) / la) * rr, b[1] + ((a[1] - b[1]) / la) * rr];
		const q: V2 = [b[0] + ((c[0] - b[0]) / lc) * rr, b[1] + ((c[1] - b[1]) / lc) * rr];
		for (let j = 0; j <= k; j++) {
			const t = j / k;
			out.push([(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * b[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * b[1] + t * t * q[1]]);
		}
	}
	return out;
};

/* ------------------------------------------------------------------ Triangulierung */

/** Ohren-Abschneiden für einfache (auch konkave) Polygone in ihrer Ebene. */
export const earclip = (pts: V3[], nrm: V3): [number, number, number][] => {
	const n = pts.length;
	if (n === 3) return [[0, 1, 2]];
	const ax = Math.abs(nrm[0]);
	const ay = Math.abs(nrm[1]);
	const az = Math.abs(nrm[2]);
	const P: V2[] = pts.map((p) => (ay >= ax && ay >= az ? [p[0], p[2] * Math.sign(nrm[1])] : ax >= az ? [p[2] * Math.sign(nrm[0]), p[1]] : [-p[0] * Math.sign(nrm[2]), p[1]]));
	let area = 0;
	for (let i = 0; i < n; i++) area += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1];
	const s = area < 0 ? -1 : 1;
	const cr = (a: V2, b: V2, c: V2) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * s;
	const ids = P.map((_, i) => i);
	const out: [number, number, number][] = [];
	if (n === 4 && cr(P[0], P[1], P[2]) > 0 && cr(P[0], P[2], P[3]) > 0) {
		return [
			[0, 1, 2],
			[0, 2, 3],
		];
	}
	let guard = 0;
	while (ids.length > 3 && guard++ < 2000) {
		let cut = -1;
		let best = 1e18;
		for (let i = 0; i < ids.length; i++) {
			const a = P[ids[(i + ids.length - 1) % ids.length]];
			const b = P[ids[i]];
			const c = P[ids[(i + 1) % ids.length]];
			const k = cr(a, b, c);
			if (k <= 1e-9) {
				if (k > -1e-9) {
					cut = i;
					best = -1;
					break;
				}
				continue;
			}
			let ok = true;
			for (const j of ids) {
				const p = P[j];
				if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue;
				if (cr(a, b, p) >= -1e-9 && cr(b, c, p) >= -1e-9 && cr(c, a, p) >= -1e-9) {
					ok = false;
					break;
				}
			}
			if (ok) {
				const d = Math.hypot(a[0] - c[0], a[1] - c[1]);
				if (d < best) {
					best = d;
					cut = i;
				}
				if (ids.length > 24) break;
			}
		}
		if (cut < 0) cut = 0;
		if (best !== -1) out.push([ids[(cut + ids.length - 1) % ids.length], ids[cut], ids[(cut + 1) % ids.length]]);
		ids.splice(cut, 1);
	}
	out.push([ids[0], ids[1], ids[2]]);
	return out;
};

export const seedOf = (n: number) => Math.floor(hash(n) * 255);
