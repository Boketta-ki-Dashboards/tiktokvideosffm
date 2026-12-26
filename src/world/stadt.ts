import {hash, type V2, type V3} from './math.ts';
import {type Look, MAT, MeshBuilder, type MeshData, mixRgb, tint} from './mesh.ts';
import {stil, type StilName} from './styles.ts';

/**
 * Stadtmodell aus amtlichen Geobasisdaten (HVBG LoD2/ALKIS, siehe references/frankfurt-world-2/sources.md):
 * dekodiert `public/world/frankfurt-stadt.bin` und baut daraus Gebäude, Boden, Kaimauern, Laternen und Bäume.
 */

export const EBENE = {wasser: 0, tief: 2, stadt: 5.6} as const;

type Kopf = {version: number; stadt: number; tief: number; boden: Record<string, [number, number, number]>; landmarken: string[]; sektionen: Record<string, [number, number, string]>};
export type StadtDaten = {kopf: Kopf; sek: (n: string) => Uint8Array | Uint16Array | Int16Array | Uint32Array};

export const dekodiere = (buf: ArrayBuffer): StadtDaten => {
	const dv = new DataView(buf);
	if (dv.getUint32(0, false) !== 0x46465732) throw new Error('Frankfurt World 2.0: Stadtdatei hat ein unbekanntes Format');
	const hl = dv.getUint32(4, true);
	const kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))) as Kopf;
	const base = 8 + hl;
	return {
		kopf,
		sek: (n) => {
			const s = kopf.sektionen[n];
			if (!s) throw new Error(`Frankfurt World 2.0: Sektion ${n} fehlt`);
			const [o, len, t] = s;
			if (t === 'uint8') return new Uint8Array(buf, base + o, len);
			if (t === 'uint16') return new Uint16Array(buf, base + o, len);
			if (t === 'int16') return new Int16Array(buf, base + o, len);
			return new Uint32Array(buf, base + o, len);
		},
	};
};

const undelta = (a: ArrayLike<number>, k = 0.1, neu = -1): Float32Array => {
	const out = new Float32Array(a.length);
	let v = 0;
	for (let i = 0; i < a.length; i++) {
		if (i === neu) v = 0;
		const z = a[i];
		v += z & 1 ? -((z + 1) / 2) : z / 2;
		out[i] = v * k;
	}
	return out;
};

export type Kachel = {mesh: MeshData; spiegelt: boolean};

/** Albedo-Paletten (Tageslichtfarben; Nachtstimmung entsteht durch das Licht). */
const PUTZ = ['#D9CDB8', '#CDBFA8', '#D8D2C6', '#C9B7A0', '#D6C2A6', '#C7C4BC', '#CBB3A0', '#DAD6CC', '#BFB4A4', '#D3BFB0', '#C5CACC', '#CDB99A'];
const ALTSTADT = ['#D8C3A4', '#C99F86', '#D9CDB4', '#B98C78', '#C9B48C', '#D2B9A8', '#BFA58E', '#DCD2C0'];
const SANDSTEIN = '#B07C6A';
const BUERO = ['#B9BDC2', '#C9C7C0', '#9FA7B0', '#ADA79C', '#8E969F', '#C2BBB0', '#A7ADB6'];
const SCHIEFER = ['#474C58', '#50525C', '#3F4550', '#565560', '#4A4448'];
const ZIEGEL = ['#8A4A38', '#7A4436', '#93553F', '#6E4238'];
const FLACH = ['#8B8C8E', '#7D7F84', '#989690', '#76777C', '#A09C94'];
const KUPFER = '#6FA08C';

export type LandmarkStil = {id: string; stil: StilName; farbe: string; flut?: number; extra?: number; /** Eigener Stil je Gebäudeteil (Höhe über Straße, Mittelpunkt, Punktzahl). */ teil?: (h: number, x: number, z: number, punkte: number) => {stil: StilName; farbe?: string} | null};

/** Baut alle Gebäudekacheln. `landmarken`: Stil je Zuordnungsindex; diese Gebäude landen in eigenen Kacheln (ausblendbar). */
export const baueGebaeude = (d: StadtDaten, landmarken: Map<string, LandmarkStil>): {kacheln: Kachel[]; wahrzeichen: Map<string, MeshData>} => {
	const cls = d.sek('b_cls');
	const lm = d.sek('b_lm');
	const np = d.sek('b_np');
	const nv = d.sek('p_nv');
	const X = undelta(d.sek('v_x'));
	const Z = undelta(d.sek('v_z'));
	const Y = undelta(d.sek('v_y'));
	const F = d.sek('e_f');
	const cells = new Map<string, MeshBuilder>();
	const wz = new Map<string, MeshBuilder>();
	const G = EBENE.stadt;
	let p0 = 0;
	let v0 = 0;
	for (let b = 0; b < cls.length; b++) {
		const c = cls[b] & 7;
		const nah = (cls[b] >> 3) & 1;
		const n = np[b];
		const s0 = v0;
		let cnt = 0;
		for (let i = 0; i < n; i++) cnt += nv[p0 + i];
		let top = 0;
		let low = 1e9;
		let mx = 0;
		let mz = 0;
		let x0 = 1e9;
		let x1 = -1e9;
		let z0 = 1e9;
		let z1 = -1e9;
		for (let i = s0; i < s0 + cnt; i++) {
			top = Math.max(top, Y[i]);
			low = Math.min(low, Y[i]);
			mx += X[i];
			mz += Z[i];
			x0 = Math.min(x0, X[i]);
			x1 = Math.max(x1, X[i]);
			z0 = Math.min(z0, Z[i]);
			z1 = Math.max(z1, Z[i]);
		}
		mx /= cnt;
		mz /= cnt;
		const area = (x1 - x0) * (z1 - z0);
		const r = hash(Math.round(mx * 7) * 7919 + Math.round(mz * 5));
		const r2 = hash(Math.round(mx * 3) * 104729 + Math.round(mz * 11) + 5);
		const schraeg = top - low > 1.6 && n > 1;
		const lmId = lm[b] ? d.kopf.landmarken[lm[b] - 1] : null;
		const ls = lmId ? landmarken.get(lmId) : undefined;
		const altstadt = mx > -330 && mx < 430 && mz > 60 && mz < 420;
		const sachs = mz < -90 && mx > -100 && mx < 700 && mz > -420;
		// Stil und Farbe
		let st: StilName = 'altbau';
		let farbe: string | [number, number, number] = PUTZ[Math.floor(r * PUTZ.length)];
		let flut = 0;
		let laden = 0;
		if (ls) {
			st = ls.stil;
			farbe = ls.farbe;
			flut = ls.flut ?? 0;
			const t = ls.teil?.(top, mx, mz, cnt);
			if (t) {
				st = t.stil;
				farbe = t.farbe ?? farbe;
			}
		} else if (c === 3) {
			st = 'kirche';
			farbe = SANDSTEIN;
			flut = 0.45;
		} else if (c === 4) {
			st = 'halle';
			farbe = BUERO[Math.floor(r * BUERO.length)];
		} else if (c === 5) {
			st = 'halle';
			farbe = '#8F9298';
		} else if (top > 34) {
			st = r2 < 0.34 ? 'glas' : r2 < 0.68 ? 'bueroband' : 'beton';
			farbe = BUERO[Math.floor(r * BUERO.length)];
		} else if (c === 1) {
			st = schraeg ? 'altbau' : r2 < 0.42 ? 'buero' : r2 < 0.78 ? 'bueroband' : 'neubau';
			farbe = schraeg ? farbe : BUERO[Math.floor(r * BUERO.length)];
			laden = r2 < 0.7 ? 1 : 0;
		} else if (c === 2) {
			st = schraeg ? 'museum' : 'buero';
		} else {
			st = schraeg ? (altstadt || sachs ? 'altstadt' : r2 < 0.72 ? 'altbau' : 'nachkrieg') : r2 < 0.55 ? 'nachkrieg' : 'neubau';
			if (altstadt || sachs) farbe = ALTSTADT[Math.floor(r * ALTSTADT.length)];
			laden = (altstadt || (mz > 60 && mz < 900 && mx > -1300 && mx < 500)) && r2 > 0.35 ? 1 : 0;
		}
		const seed = Math.floor(r * 251) + 1;
		const wand: Look = {farbe, mat: MAT.fassade, stil: stil(st), seed, flut, extra: laden};
		const brand: Look = {farbe: tint(farbe, 0.86), mat: MAT.matt, seed, ohneKante: true};
		const dachF = lmId === 'paulskirche' ? KUPFER : c === 3 || ls ? (r < 0.16 && !ls ? KUPFER : SCHIEFER[0]) : r2 < 0.62 ? SCHIEFER[Math.floor(r * SCHIEFER.length)] : ZIEGEL[Math.floor(r * ZIEGEL.length)];
		const flachF = r < 0.12 ? '#6C7F62' : FLACH[Math.floor(r2 * FLACH.length)];
		let mb: MeshBuilder;
		if (lmId) {
			mb = wz.get(lmId) ?? new MeshBuilder();
			wz.set(lmId, mb);
		} else {
			const key = `${Math.floor(mx / 300)}:${Math.floor(mz / 300)}`;
			mb = cells.get(key) ?? new MeshBuilder();
			cells.set(key, mb);
		}
		let bestRidge: [V3, V3] | null = null;
		let ridge = 0;
		let flat: V3[] | null = null;
		let flatA = 0;
		for (let i = 0; i < n; i++) {
			const m = nv[p0 + i];
			const pts: V3[] = [];
			for (let k = 0; k < m; k++) pts.push([X[v0 + k], G + Y[v0 + k], Z[v0 + k]]);
			let hmin = 1e9;
			let hmax = -1e9;
			for (const p of pts) {
				hmin = Math.min(hmin, p[1]);
				hmax = Math.max(hmax, p[1]);
			}
			const eben = hmax - hmin < 0.35;
			mb.poly(pts, eben ? {farbe: ls ? tint(farbe, 0.7) : flachF, mat: MAT.dach, seed, extra: 0} : {farbe: dachF, mat: MAT.dach, seed, extra: 0.9});
			if (eben) {
				let a = 0;
				for (let k = 0; k < m; k++) a += pts[k][0] * pts[(k + 1) % m][2] - pts[(k + 1) % m][0] * pts[k][2];
				if (a / 2 > flatA) {
					flatA = a / 2;
					flat = pts;
				}
			}
			for (let k = 0; k < m; k++) {
				const fl = F[v0 + k];
				const p = pts[k];
				const q = pts[(k + 1) % m];
				if (p[1] > G + top - 0.4 && q[1] > G + top - 0.4 && !eben) {
					const l = Math.hypot(p[0] - q[0], p[2] - q[2]);
					if (l > ridge) {
						ridge = l;
						bestRidge = [p, q];
					}
				}
				if (!fl) continue;
				mb.wall([p[0], p[2]], [q[0], q[2]], G, p[1], q[1], fl === 2 ? brand : wand);
			}
			v0 += m;
		}
		// Dachlandschaft: Schornsteine auf Steildächern, Technikaufbauten auf Flachdächern (nur im Nahbereich, deterministisch)
		if (nah && !ls && c !== 3) {
			if (bestRidge && ridge > 4 && area < 1500) {
				const cnt2 = 1 + Math.floor(r * 2.4);
				for (let k = 0; k < cnt2; k++) {
					const t = (k + 0.3 + 0.4 * hash(b * 13 + k)) / cnt2;
					const [A, B] = bestRidge;
					const px = A[0] + (B[0] - A[0]) * t;
					const pz = A[2] + (B[2] - A[2]) * t;
					const rot = Math.atan2(B[2] - A[2], B[0] - A[0]);
					mb.box([px, pz], 0.75, 0.42, A[1] - 1.6, A[1] + 1.15, {farbe: r2 < 0.5 ? '#7A4B3E' : '#8E857C', seed}, rot, {farbe: '#2A2A30'});
				}
			} else if (flat && flatA > 190) {
				const cnt2 = 1 + Math.floor(Math.min(4, flatA / 420));
				const e = flat[0];
				const e2 = flat[1];
				const rot = Math.atan2(e2[2] - e[2], e2[0] - e[0]);
				const cx: V2 = [flat.reduce((s, p) => s + p[0], 0) / flat.length, flat.reduce((s, p) => s + p[2], 0) / flat.length];
				for (let k = 0; k < cnt2; k++) {
					const w = Math.min(7, Math.sqrt(flatA) * 0.16) * (0.6 + 0.7 * hash(b * 17 + k));
					const ox = (hash(b * 19 + k) - 0.5) * Math.sqrt(flatA) * 0.42;
					const oz = (hash(b * 23 + k) - 0.5) * Math.sqrt(flatA) * 0.3;
					const c2: V2 = [cx[0] + ox * Math.cos(rot) - oz * Math.sin(rot), cx[1] + ox * Math.sin(rot) + oz * Math.cos(rot)];
					if (!innen(c2, flat)) continue;
					mb.box(c2, w * 0.5, w * 0.34, flat[0][1] - 0.1, flat[0][1] + 1.6 + 1.6 * hash(b * 29 + k), {farbe: k % 2 ? '#8C9096' : '#A5A6A6', seed}, rot, {farbe: '#6E7076', mat: MAT.dach});
				}
			}
		}
		p0 += n;
	}
	const kacheln: Kachel[] = [];
	for (const mb of cells.values()) {
		const mesh = mb.data();
		const cx = (mesh.min[0] + mesh.max[0]) / 2;
		const cz = (mesh.min[2] + mesh.max[2]) / 2;
		kacheln.push({mesh, spiegelt: flussAbstand(cx, cz) < 420});
	}
	const wahrzeichen = new Map<string, MeshData>();
	for (const [k, mb] of wz) wahrzeichen.set(k, mb.data());
	return {kacheln, wahrzeichen};
};

const innen = (p: V2, poly: V3[]) => {
	let c = false;
	for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
		if (poly[i][2] > p[1] !== poly[j][2] > p[1] && p[0] < ((poly[j][0] - poly[i][0]) * (p[1] - poly[i][2])) / (poly[j][2] - poly[i][2]) + poly[i][0]) c = !c;
	}
	return c;
};

/** Mittellinie des Mains im Bereich der Welt (aus ALKIS, gerundet) – für Boote, Kamerafahrten und Abstände. */
export const FLUSS: V2[] = [
	[2500, -330],
	[1900, -190],
	[1500, -150],
	[1100, -100],
	[760, -45],
	[400, 25],
	[200, 45],
	[0, 5],
	[-160, -45],
	[-340, -145],
	[-560, -300],
	[-800, -500],
	[-1080, -760],
	[-1350, -950],
	[-1800, -1180],
	[-2600, -1500],
];
export const flussAbstand = (x: number, z: number) => {
	let best = 1e9;
	for (let i = 0; i < FLUSS.length - 1; i++) {
		const [ax, az] = FLUSS[i];
		const [bx, bz] = FLUSS[i + 1];
		const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
		best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t));
	}
	return best;
};
/** Punkt auf der Flussmittellinie: s in Metern flussabwärts ab dem östlichen Weltrand, `quer` Meter nach Süden (+)/Norden (−) versetzt. */
export const flussPunkt = (s: number, quer = 0): {p: V2; richtung: number} => {
	let rest = Math.max(0, s);
	for (let i = 0; i < FLUSS.length - 1; i++) {
		const [ax, az] = FLUSS[i];
		const [bx, bz] = FLUSS[i + 1];
		const l = Math.hypot(bx - ax, bz - az);
		if (rest <= l || i === FLUSS.length - 2) {
			const t = rest / l;
			const dx = (bx - ax) / l;
			const dz = (bz - az) / l;
			return {p: [ax + (bx - ax) * t - dz * quer, az + (bz - az) * t + dx * quer], richtung: Math.atan2(dz, dx)};
		}
		rest -= l;
	}
	return {p: FLUSS[FLUSS.length - 1], richtung: 0};
};

/** Boden: Stadtebene, Tiefkai, Straßen, Wege, Plätze, Grün, Bahn, Wasserfläche, Kaimauern. */
export const baueBoden = (d: StadtDaten): {schichten: {mesh: MeshData; ebene: number; wasser: boolean}[]; mauern: MeshData} => {
	const L: Record<string, {look: Look; ebene: number}> = {
		land: {look: {farbe: '#8A8478', mat: MAT.boden}, ebene: 0},
		tief: {look: {farbe: '#A59A88', mat: MAT.promenade}, ebene: 0},
		gruen: {look: {farbe: '#5C7A46', mat: MAT.gruen}, ebene: 1},
		bahn: {look: {farbe: '#6B6058', mat: MAT.boden}, ebene: 1},
		strasse: {look: {farbe: '#6F7278', mat: MAT.strasse}, ebene: 2},
		platz: {look: {farbe: '#B0A592', mat: MAT.promenade}, ebene: 3},
		weg: {look: {farbe: '#A79C8A', mat: MAT.promenade}, ebene: 3},
		teich: {look: {farbe: '#4F6F80', mat: MAT.glas}, ebene: 4},
		wasser: {look: {farbe: '#1A3050', mat: MAT.wasser}, ebene: 0},
	};
	const schichten: {mesh: MeshData; ebene: number; wasser: boolean}[] = [];
	for (const [n, [nVert, nIdx, y]] of Object.entries(d.kopf.boden)) {
		const typ = n.split('_')[0];
		const {look, ebene} = L[typ];
		const v = undelta(d.sek(`g_${n}_v`), 0.1, nVert);
		const idx = undelta(d.sek(`g_${n}_i`), 1);
		const mb = new MeshBuilder();
		for (let i = 0; i < nVert; i++) mb.vert([v[i], y, v[nVert + i]], [0, 1, 0], {...look, ohneKante: true}, v[i], v[nVert + i]);
		for (let i = 0; i < nIdx; i += 3) mb.tri(idx[i], idx[i + 1], idx[i + 2]);
		schichten.push({mesh: mb.data(), ebene, wasser: typ === 'wasser'});
	}
	// Ferne Fläche + verlängerter Fluss außerhalb der amtlichen Kacheln
	const fern = new MeshBuilder();
	const W: Look = {farbe: '#8A8478', mat: MAT.boden, ohneKante: true};
	const flat = (x0: number, x1: number, z0: number, z1: number) => fern.poly([[x0, 5.5, z0], [x1, 5.5, z0], [x1, 5.5, z1], [x0, 5.5, z1]], W);
	flat(-14000, 14000, 2580, 16000);
	flat(-14000, 14000, -16000, -2380);
	flat(-14000, -3880, -2380, 2580);
	flat(2980, 14000, -2380, 2580);
	schichten.push({mesh: fern.data(), ebene: 0, wasser: false});
	const q = d.sek('q');
	const m = q.length / 6;
	const mb = new MeshBuilder();
	for (let i = 0; i < m; i++) {
		const g = (k: number) => q[k * m + i] / 10;
		const [ax, az, bx, bz, y0, y1] = [g(0), g(1), g(2), g(3), g(4), g(5)];
		const stein: Look = {farbe: y0 < 1 ? '#9A6A58' : '#A07A66', mat: MAT.mauer, seed: i % 200, ohneKante: true}; // ohne Lichtkante: Segmente schließen nahtlos an
		// Vorder- und Rückseite, damit die Laufrichtung keine Rolle spielt; Abdeckstein als heller Streifen
		mb.wall([ax, az], [bx, bz], y0 - 0.5, y1, y1, stein);
		mb.wall([bx, bz], [ax, az], y0 - 0.5, y1, y1, stein);
		mb.balken([ax, y1 + 0.12, az], [bx, y1 + 0.12, bz], 0.55, 0.28, {farbe: '#B9A892'}, 4);
	}
	return {schichten, mauern: mb.data()};
};

/** Geländer an der oberen Kaikante, Laternenmasten – nur im Nahbereich des Flusses. */
export const baueGelaender = (d: StadtDaten): MeshData => {
	const mb = new MeshBuilder();
	const q = d.sek('q');
	const m = q.length / 6;
	const st: Look = {farbe: '#3E4A4A', mat: MAT.metall};
	for (let i = 0; i < m; i++) {
		const g = (k: number) => q[k * m + i] / 10;
		const [ax, az, bx, bz, , y1] = [g(0), g(1), g(2), g(3), g(4), g(5)];
		if (Math.abs(ax) > 1500 || y1 < 2.5) continue;
		const l = Math.hypot(bx - ax, bz - az);
		const y = y1 + 0.25;
		for (const h of [0.55, 1.05]) mb.balken([ax, y + h, az], [bx, y + h, bz], 0.07, 0.07, st, 2);
		const n = Math.max(1, Math.round(l / 2.6));
		for (let k = 0; k < n; k++) {
			const t = (k + 0.5) / n;
			const p: V3 = [ax + (bx - ax) * t, y, az + (bz - az) * t];
			mb.balken(p, [p[0], y + 1.08, p[2]], 0.08, 0.08, st, 2);
		}
	}
	return mb.data();
};

export type Punkte = {n: number; x: Float32Array; z: Float32Array; y: Float32Array; h?: Float32Array};
/** Freihaltezonen für Bäume und Laternen: Brückenachsen, Fahrtor, Römerberg, Opernplatz [x0, z0, x1, z1, Radius]. */
const FREI: [number, number, number, number, number][] = [
	[-32, 92, 20, -130, 13],
	[396, 185, 396, -150, 15],
	[-480, -60, -310, -325, 14],
	[-795, -280, -612, -540, 12],
	[-1245, -625, -1005, -940, 20],
	[772, 110, 722, -180, 16],
	[860, 100, 930, -200, 17],
	[1712, 190, 1620, -330, 13],
	[-14, 100, -12, 205, 9],
	[-20, 238, 14, 242, 24],
	[-752, 800, -748, 822, 16],
];
export const lesePunkte = (d: StadtDaten, name: 'lampen' | 'baeume'): Punkte => {
	const a = d.sek(name);
	const k = name === 'lampen' ? 3 : 4;
	const m = a.length / k;
	const ids: number[] = [];
	for (let i = 0; i < m; i++) {
		const x = a[i] / 10;
		const z = a[m + i] / 10;
		const frei = FREI.every(([x0, z0, x1, z1, r]) => {
			const l = (x1 - x0) ** 2 + (z1 - z0) ** 2;
			const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l));
			return Math.hypot(x - x0 - (x1 - x0) * t, z - z0 - (z1 - z0) * t) > r;
		});
		if (frei) ids.push(i);
	}
	const f = (j: number) => Float32Array.from(ids, (i) => a[j * m + i] / 10);
	return {n: ids.length, x: f(0), z: f(1), y: f(2), h: k === 4 ? f(3) : undefined};
};

export const kupferton = (t: number) => mixRgb(KUPFER, '#4C6A60', t);
