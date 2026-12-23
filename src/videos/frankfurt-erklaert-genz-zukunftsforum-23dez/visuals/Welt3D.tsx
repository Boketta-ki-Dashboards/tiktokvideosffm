import React from 'react';
import {projectWorld, type WorldCam, worldPolygon} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';

/**
 * Kleine 3D-Werkbank für #42 (Dialograum, Zwischenebene, Schulmodell): gleiche Kamera wie `ZeilWelt`/`MainWelt` (`WorldCam`, Meter),
 * intern um K vergrößert, damit die Nahebene der gemeinsamen Projektion (6 Einheiten) in Innenräumen bei 0,6 m liegt.
 * Alles wird deterministisch als SVG gezeichnet (Maler-Algorithmus: Objekte nach Tiefe, Flächen mit Rückseiten-Test).
 */
export type V3 = [number, number, number];
export type V2 = [number, number];
export type Obj = {depth: number; node: React.ReactNode};

const K = 10;
const skal = (c: WorldCam): WorldCam => ({...c, x: c.x * K, y: c.y * K, z: c.z * K});
const up = (p: V3): V3 => [p[0] * K, p[1] * K, p[2] * K];

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const klemm = (t: number) => Math.max(0, Math.min(1, t));

export const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
	return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

type PolyOpt = {stroke?: string; sw?: number; dash?: string; opacity?: number};

export type Werkbank = ReturnType<typeof werkbank>;

export const werkbank = (cam: WorldCam) => {
	const c = skal(cam);
	/** Bildpunkt; scale = px pro Meter, depth in Metern. */
	const P = (p: V3) => {
		const q = projectWorld(c, up(p));
		return q ? {x: q.x, y: q.y, scale: q.scale * K, depth: q.depth / K} : null;
	};
	const poly = (key: string, pts: V3[], fill: string, o: PolyOpt = {}): Obj | null => {
		const q = worldPolygon(c, pts.map(up));
		if (!q) return null;
		return {depth: q.depth / K, node: <polygon key={key} points={q.d} fill={fill} stroke={o.stroke} strokeWidth={o.sw} strokeDasharray={o.dash} strokeLinejoin="round" opacity={o.opacity} />};
	};
	/** Quader um die Hochachse gedreht: Mitte (x, z), Maße (bx, bz), y0…y1. */
	const box = (key: string, m: {x: number; z: number; bx: number; bz: number; y0: number; y1: number; rot?: number}, farbe: string, o: PolyOpt & {top?: string; front?: string; glow?: number} = {}): Obj | null => {
		const r = ((m.rot ?? 0) * Math.PI) / 180;
		const cs = Math.cos(r);
		const sn = Math.sin(r);
		const e = (u: number, v: number, y: number): V3 => [m.x + u * m.bx * 0.5 * cs + v * m.bz * 0.5 * sn, y, m.z - u * m.bx * 0.5 * sn + v * m.bz * 0.5 * cs];
		const seiten: {p: V3[]; n: V2; k: number}[] = [
			{p: [e(-1, -1, m.y0), e(1, -1, m.y0), e(1, -1, m.y1), e(-1, -1, m.y1)], n: [-sn, -cs], k: 0.95},
			{p: [e(1, -1, m.y0), e(1, 1, m.y0), e(1, 1, m.y1), e(1, -1, m.y1)], n: [cs, -sn], k: 0.72},
			{p: [e(1, 1, m.y0), e(-1, 1, m.y0), e(-1, 1, m.y1), e(1, 1, m.y1)], n: [sn, cs], k: 0.6},
			{p: [e(-1, 1, m.y0), e(-1, -1, m.y0), e(-1, -1, m.y1), e(-1, 1, m.y1)], n: [-cs, sn], k: 0.8},
		];
		const els: React.ReactNode[] = [];
		for (const [i, s] of seiten.entries()) {
			const mx = (s.p[0][0] + s.p[1][0]) / 2;
			const mz = (s.p[0][2] + s.p[1][2]) / 2;
			if ((cam.x - mx) * s.n[0] + (cam.z - mz) * s.n[1] <= 0) continue;
			const q = poly(`${key}s${i}`, s.p, i === 0 && o.front ? o.front : shade(farbe, s.k * (o.glow ?? 1)), {stroke: o.stroke, sw: o.sw, dash: o.dash});
			if (q) els.push(q.node);
		}
		if (cam.y > m.y1) {
			const q = poly(`${key}t`, [e(-1, -1, m.y1), e(1, -1, m.y1), e(1, 1, m.y1), e(-1, 1, m.y1)], o.top ?? shade(farbe, 1.28 * (o.glow ?? 1)), {stroke: o.stroke, sw: o.sw, dash: o.dash});
			if (q) els.push(q.node);
		} else if (cam.y < m.y0) {
			const q = poly(`${key}b`, [e(-1, -1, m.y0), e(1, -1, m.y0), e(1, 1, m.y0), e(-1, 1, m.y0)], shade(farbe, 0.5), {stroke: o.stroke, sw: o.sw});
			if (q) els.push(q.node);
		}
		const mp = P([m.x, (m.y0 + m.y1) / 2, m.z]);
		if (!els.length) return null;
		return {depth: mp?.depth ?? 0.7, node: <g key={key} opacity={o.opacity}>{els}</g>};
	};
	const linie = (key: string, a: V3, b: V3, farbe: string, r: number, o: {cap?: 'round' | 'butt'; min?: number; opacity?: number; dash?: string} = {}): Obj | null => {
		const p = P(a);
		const q = P(b);
		if (!p || !q) return null;
		const s = (p.scale + q.scale) / 2;
		return {depth: (p.depth + q.depth) / 2, node: <line key={key} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={farbe} strokeWidth={Math.max(o.min ?? 0.6, r * 2 * s)} strokeLinecap={o.cap ?? 'round'} strokeDasharray={o.dash} opacity={o.opacity} />};
	};
	/** Kapsel (Arm, Rumpf, Lehne): Grundton + Kernlicht von oben links + Randlicht. */
	const kapsel = (key: string, a: V3, b: V3, farbe: string, r: number, rand = '#9FC4FF', licht = 1): Obj | null => {
		const p = P(a);
		const q = P(b);
		if (!p || !q) return null;
		const s = (p.scale + q.scale) / 2;
		const w = Math.max(0.8, r * 2 * s);
		const d = w * 0.2;
		return {
			depth: (p.depth + q.depth) / 2,
			node: (
				<g key={key} strokeLinecap="round">
					<line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={shade(farbe, 0.62)} strokeWidth={w} />
					<line x1={p.x - d * 0.55} y1={p.y - d * 0.3} x2={q.x - d * 0.55} y2={q.y - d * 0.3} stroke={farbe} strokeWidth={w * 0.72} />
					<line x1={p.x - d} y1={p.y - d * 0.6} x2={q.x - d} y2={q.y - d * 0.6} stroke={withAlpha(rand, 0.34 * licht)} strokeWidth={w * 0.26} />
				</g>
			),
		};
	};
	const kugel = (key: string, p: V3, r: number, farbe: string, rand = '#9FC4FF', licht = 1): Obj | null => {
		const q = P(p);
		if (!q) return null;
		const R = Math.max(0.8, r * q.scale);
		return {
			depth: q.depth,
			node: (
				<g key={key}>
					<circle cx={q.x} cy={q.y} r={R} fill={shade(farbe, 0.66)} />
					<circle cx={q.x - R * 0.12} cy={q.y - R * 0.12} r={R * 0.8} fill={farbe} />
					<ellipse cx={q.x - R * 0.34} cy={q.y - R * 0.42} rx={R * 0.34} ry={R * 0.24} fill={withAlpha(rand, 0.5 * licht)} />
				</g>
			),
		};
	};
	/** Waagerechte Scheibe / Ring als Polygon. */
	const scheibe = (key: string, x: number, z: number, y: number, r: number, fill: string, o: PolyOpt & {rz?: number; n?: number} = {}): Obj | null =>
		poly(
			key,
			new Array(o.n ?? 40).fill(0).map((_, i) => {
				const a = (i / (o.n ?? 40)) * Math.PI * 2;
				return [x + Math.cos(a) * r, y, z + Math.sin(a) * (o.rz ?? r)] as V3;
			}),
			fill,
			o,
		);
	/** Zylindersockel mit Mantel. */
	const sockel = (key: string, x: number, z: number, r: number, y0: number, y1: number, farbe: string, o: PolyOpt & {top?: string; kante?: string} = {}): Obj | null => {
		const n = 36;
		const els: React.ReactNode[] = [];
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2;
			const b = ((i + 1) / n) * Math.PI * 2;
			const m = (a + b) / 2;
			if ((cam.x - x - Math.cos(m) * r) * Math.cos(m) + (cam.z - z - Math.sin(m) * r) * Math.sin(m) <= 0) continue;
			const q = poly(`${key}m${i}`, [[x + Math.cos(a) * r, y0, z + Math.sin(a) * r], [x + Math.cos(b) * r, y0, z + Math.sin(b) * r], [x + Math.cos(b) * r, y1, z + Math.sin(b) * r], [x + Math.cos(a) * r, y1, z + Math.sin(a) * r]], shade(farbe, 0.62 + 0.3 * Math.max(0, -Math.sin(m) * 0.6 - Math.cos(m) * 0.5)));
			if (q) els.push(q.node);
		}
		const t = scheibe(`${key}t`, x, z, y1, r, o.top ?? shade(farbe, 1.25), {stroke: o.kante, sw: o.kante ? 3 : undefined});
		if (t) els.push(t.node);
		const mp = P([x, y1, z]);
		return mp && els.length ? {depth: mp.depth + r * 0.6, node: <g key={key} opacity={o.opacity}>{els}</g>} : null;
	};
	return {cam, P, poly, box, linie, kapsel, kugel, scheibe, sockel};
};

export const sortiert = (objs: (Obj | null)[]): React.ReactNode[] =>
	(objs.filter(Boolean) as Obj[])
		.sort((a, b) => b.depth - a.depth)
		.map((o) => o.node);

/* ------------------------------------------------------------------ Figuren und Möbel */

export type Ton = {rumpf: string; bein: string; kopf: string; rand: string};
/** Neutrale, gesichtslose Figuren – Farbe kennzeichnet nur die Gesprächsebene (Jugend warm, Politik kühl, Publikum gedämpft). */
export const TOENE: Record<'jugend' | 'politik' | 'moderation' | 'publikum', Ton> = {
	jugend: {rumpf: '#C98A3C', bein: '#5B4A3E', kopf: '#E9C9A0', rand: '#FFE4B0'},
	politik: {rumpf: '#3F7DB8', bein: '#2E4668', kopf: '#C9DDF2', rand: '#D6ECFF'},
	moderation: {rumpf: '#8E86C8', bein: '#46446E', kopf: '#DCD8F4', rand: '#EDE9FF'},
	publikum: {rumpf: '#46507E', bein: '#2A3052', kopf: '#7E89B4', rand: '#A9B8E8'},
};

/** Figur aus Kapseln. `blick` = Blickrichtung in Grad (0 = +z, 90 = +x). */
export const figur = (w: Werkbank, key: string, x: number, y: number, z: number, blick: number, ton: Ton, o: {pose?: 'sitz' | 'steh'; t?: number; seed?: number; arme?: 'tisch' | 'schoss' | 'hoch'; licht?: number; opacity?: number} = {}): Obj | null => {
	const r = (blick * Math.PI) / 180;
	const f: V2 = [Math.sin(r), Math.cos(r)];
	const s: V2 = [Math.cos(r), -Math.sin(r)];
	const at = (vor: number, seit: number, h: number): V3 => [x + f[0] * vor + s[0] * seit, y + h, z + f[1] * vor + s[1] * seit];
	const mitte = w.P(at(0, 0, 0.8));
	if (!mitte || mitte.scale < 4) return null;
	const wieg = Math.sin((o.t ?? 0) / 34 + (o.seed ?? 0) * 2.1) * 0.012;
	const sitz = (o.pose ?? 'sitz') === 'sitz';
	const hh = sitz ? 0.5 : 0.92;
	const sh = hh + 0.52;
	const L = o.licht ?? 1;
	const teile: (Obj | null)[] = [];
	for (const k of [-1, 1]) {
		if (sitz) {
			teile.push(w.kapsel(`${key}o${k}`, at(0, k * 0.1, hh), at(0.42, k * 0.12, hh - 0.02), ton.bein, 0.08, ton.rand, L));
			teile.push(w.kapsel(`${key}u${k}`, at(0.42, k * 0.12, hh - 0.04), at(0.44, k * 0.12, 0.06), ton.bein, 0.058, ton.rand, L));
		} else teile.push(w.kapsel(`${key}b${k}`, at(0, k * 0.1, hh), at(0.02, k * 0.12, 0.05), ton.bein, 0.075, ton.rand, L));
		const hand: V3 = o.arme === 'hoch' && k === 1 ? at(0.24, 0.3, sh + 0.42) : o.arme === 'tisch' ? at(0.46, k * 0.17, sh - 0.27) : sitz ? at(0.34, k * 0.12, hh + 0.12) : at(0.06, k * 0.27, sh - 0.52);
		const ell: V3 = o.arme === 'hoch' && k === 1 ? at(0.18, 0.32, sh + 0.08) : at(0.14, k * 0.27, sh - 0.27);
		teile.push(w.kapsel(`${key}a${k}`, at(0, k * 0.22, sh - 0.05), ell, ton.rumpf, 0.065, ton.rand, L * 0.7));
		teile.push(w.kapsel(`${key}h${k}`, ell, hand, ton.rumpf, 0.055, ton.rand, L * 0.7));
	}
	// Rumpf als geschlossene Form (Silhouette aus dem Umriss, von jeder Seite gleich breit genug)
	const rumpf: (Obj | null)[] = [];
	for (const q of [-1, 1, 0]) rumpf.push(w.kapsel(`${key}r${q}`, at(0, q * 0.075, hh + 0.06), at(wieg, q * 0.11, sh - 0.1), ton.rumpf, 0.13, ton.rand, q === 0 ? L : 0));
	rumpf.push(w.kapsel(`${key}s`, at(wieg, -0.17, sh - 0.04), at(wieg, 0.17, sh - 0.04), ton.rumpf, 0.095, ton.rand, L));
	const rm = w.P(at(0, 0, (hh + sh) / 2));
	if (rm) teile.push({depth: rm.depth, node: <g key={`${key}R`}>{rumpf.map((q) => q?.node)}</g>});
	const hals = w.kapsel(`${key}n`, at(wieg, 0, sh), at(wieg, 0, sh + 0.08), ton.kopf, 0.055, ton.rand, 0);
	const kopf = w.kugel(`${key}k`, at(0.02 + wieg * 1.6, 0, sh + 0.2), 0.128, ton.kopf, ton.rand, L);
	if (rm) teile.push({depth: rm.depth - 0.02, node: <g key={`${key}K`}>{hals?.node}{kopf?.node}</g>});
	return {depth: mitte.depth, node: <g key={key} opacity={o.opacity}>{sortiert(teile)}</g>};
};

export const stuhl = (w: Werkbank, key: string, x: number, y: number, z: number, blick: number, farbe = '#2A3364', kante = '#7F93D8'): Obj | null => {
	const r = (blick * Math.PI) / 180;
	const f: V2 = [Math.sin(r), Math.cos(r)];
	const s: V2 = [Math.cos(r), -Math.sin(r)];
	const at = (vor: number, seit: number, h: number): V3 => [x + f[0] * vor + s[0] * seit, y + h, z + f[1] * vor + s[1] * seit];
	const m = w.P(at(0, 0, 0.5));
	if (!m || m.scale < 5) return null;
	const teile: (Obj | null)[] = [];
	for (const a of [-1, 1]) for (const b of [-1, 1]) teile.push(w.linie(`${key}l${a}${b}`, at(a * 0.18, b * 0.19, 0), at(a * 0.17, b * 0.18, 0.42), shade(farbe, 0.8), 0.016));
	teile.push(w.poly(`${key}s`, [at(-0.22, -0.23, 0.44), at(0.24, -0.23, 0.44), at(0.24, 0.23, 0.44), at(-0.22, 0.23, 0.44)], shade(farbe, 1.3), {stroke: withAlpha(kante, 0.4), sw: 1}));
	const lehne = w.poly(`${key}r`, [at(-0.23, -0.22, 0.5), at(-0.23, 0.22, 0.5), at(-0.29, 0.21, 0.92), at(-0.29, -0.21, 0.92)], farbe, {stroke: withAlpha(kante, 0.55), sw: 1.2});
	teile.push(lehne);
	return {depth: m.depth, node: <g key={key}>{sortiert(teile)}</g>};
};

/** Weicher, runder Sessel (Beratung/Therapie). */
export const sessel = (w: Werkbank, key: string, x: number, y: number, z: number, blick: number, farbe: string, rand = '#E8FFF8'): Obj | null => {
	const r = (blick * Math.PI) / 180;
	const f: V2 = [Math.sin(r), Math.cos(r)];
	const s: V2 = [Math.cos(r), -Math.sin(r)];
	const at = (vor: number, seit: number, h: number): V3 => [x + f[0] * vor + s[0] * seit, y + h, z + f[1] * vor + s[1] * seit];
	const m = w.P(at(0, 0, 0.5));
	if (!m) return null;
	const t: (Obj | null)[] = [];
	for (const a of [-1, 1]) for (const b of [-1, 1]) t.push(w.linie(`${key}l${a}${b}`, at(a * 0.26, b * 0.28, 0), at(a * 0.24, b * 0.26, 0.24), '#8A6A48', 0.025));
	for (let i = -2; i <= 2; i++) t.push(w.kapsel(`${key}c${i}`, at(-0.22, i * 0.12, 0.4), at(0.3, i * 0.12, 0.4), shade(farbe, 1.08), 0.13, rand, 0.5));
	for (let i = -3; i <= 3; i++) t.push(w.kapsel(`${key}b${i}`, at(-0.3, i * 0.11, 0.42), at(-0.38, i * 0.1, 1.02 - Math.abs(i) * 0.03), farbe, 0.11, rand, 0.6));
	for (const k of [-1, 1]) t.push(w.kapsel(`${key}a${k}`, at(-0.26, k * 0.42, 0.62), at(0.28, k * 0.42, 0.58), shade(farbe, 0.94), 0.09, rand, 0.9));
	return {depth: m.depth, node: <g key={key}>{sortiert(t)}</g>};
};

export const pflanze = (w: Werkbank, key: string, x: number, y: number, z: number, h: number): Obj | null => {
	const m = w.P([x, y + h * 0.6, z]);
	if (!m) return null;
	const t: (Obj | null)[] = [w.kapsel(`${key}t`, [x, y + 0.06, z], [x, y + h * 0.22, z], '#C97B4A', 0.11 * h + 0.05, '#FFE2C4', 0.7)];
	for (let i = 0; i < 9; i++) {
		const a = i * 2.4;
		const l = h * (0.55 + 0.4 * ((i * 37) % 10) / 10);
		t.push(w.kapsel(`${key}b${i}`, [x, y + h * 0.25, z], [x + Math.cos(a) * 0.3 * h, y + h * 0.2 + l * 0.8, z + Math.sin(a) * 0.3 * h], i % 2 ? '#3E9C74' : '#2F7F62', 0.045 * h, '#B8FFD8', 0.6));
	}
	return {depth: m.depth, node: <g key={key}>{sortiert(t)}</g>};
};

/** Tischmikrofon mit Leuchtring. */
export const mikrofon = (w: Werkbank, key: string, x: number, y: number, z: number, zuX: number, zuZ: number, ring: string, gross = 1): Obj | null => {
	const d = Math.hypot(zuX - x, zuZ - z) || 1;
	const u: V2 = [(zuX - x) / d, (zuZ - z) / d];
	const top: V3 = [x + u[0] * 0.16 * gross, y + 0.36 * gross, z + u[1] * 0.16 * gross];
	const m = w.P(top);
	if (!m) return null;
	const kopf: V3 = [top[0] + u[0] * 0.07 * gross, top[1] + 0.05 * gross, top[2] + u[1] * 0.07 * gross];
	return {
		depth: m.depth,
		node: (
			<g key={key}>
				{w.scheibe(`${key}f`, x, z, y + 0.01, 0.075 * gross, '#10162E', {stroke: withAlpha(ring, 0.8), sw: Math.max(1, 0.012 * m.scale), n: 18})?.node}
				{w.linie(`${key}h`, [x, y, z], top, '#8C98C4', 0.011 * gross, {min: 1})?.node}
				{w.kapsel(`${key}k`, top, kopf, '#38415F', 0.042 * gross, '#FFFFFF', 0.9)?.node}
				{w.kugel(`${key}r`, top, 0.02 * gross, ring)?.node}
			</g>
		),
	};
};

/** Runder Sockel mit eigener Deckfarbe. */
export const sockel3 = (w: Werkbank, key: string, x: number, z: number, r: number, y0: number, y1: number, farbe: string, top: string): Obj | null => w.sockel(key, x, z, r, y0, y1, farbe, {top, kante: withAlpha('#FFFFFF', 0.7)});
