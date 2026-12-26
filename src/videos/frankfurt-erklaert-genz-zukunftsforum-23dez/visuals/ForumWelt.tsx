import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import type {WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {ZeilWelt} from '../../../formats/frankfurt-erklaert/visuals/ZeilWelt';
import {withAlpha} from '../../../lib/color';
import {figur, klemm, mikrofon, mix, type Obj, shade, sortiert, stuhl, TOENE, type V3, type Werkbank, werkbank} from './Welt3D';

/**
 * #42 – eine zusammenhängende Welt: Zeil und Hauptwache (`ZeilWelt`, gleiche Koordinaten: z = Westen, x = Norden, Meter), darunter die
 * Zwischenebene mit dem MOMEM. Der Platz vor dem Wachgebäude öffnet sich als architektonischer Schnitt, die Kamera sinkt hinein und fährt
 * durch ein Lichtportal in einen Dialograum mit rundem Podium. Alles schematisch: kein Bauplan, keine echte Innenarchitektur, keine
 * echte Sitzordnung, keine Schilder/Logos (Beschriftungen nur als 2D-Ebene mit Kennzeichnung „Schematische Illustration“).
 */
export const EBENE = {boden: -5, decke: -0.9, x: 13, z0: 398, z1: 428, portal: 4.5, portalH: -1.7} as const;
export const SAAL = {x: 10, z0: 428, z1: 449, boden: -5, decke: -0.7} as const;
/** Podium: Kreisbogen um (0, zc), geöffnet zum Publikum (−z). */
export const PODIUM = {zc: 438.2, r: 5, tiefe: 0.72, h: 0.76, stufe: 0.25} as const;
/** Sitzplätze auf dem Bogen (Grad, 0 = Mitte): links Jugendvertretungen, Mitte Moderation, rechts Politik – schematisch. */
export const PLAETZE = [
	{id: 'j1', w: -60, ton: 'jugend'},
	{id: 'j2', w: -44, ton: 'jugend'},
	{id: 'j3', w: -28, ton: 'jugend'},
	{id: 'j4', w: -13, ton: 'jugend'},
	{id: 'm', w: 4, ton: 'moderation'},
	{id: 'p1', w: 25, ton: 'politik'},
	{id: 'p2', w: 45, ton: 'politik'},
] as const;

const bogen = (grad: number, r: number): [number, number] => {
	const a = (grad * Math.PI) / 180;
	return [Math.sin(a) * r, PODIUM.zc + Math.cos(a) * r];
};
/** Weltpunkt über einem Sitzplatz (für 2D-Beschriftungen). */
export const platzPunkt = (id: (typeof PLAETZE)[number]['id'], h = 1.75): V3 => {
	const p = PLAETZE.find((x) => x.id === id) ?? PLAETZE[0];
	const [x, z] = bogen(p.w, PODIUM.r + 0.82);
	return [x, SAAL.boden + PODIUM.stufe + h, z];
};
export const tischMitte: V3 = [0, SAAL.boden + PODIUM.stufe + PODIUM.h, PODIUM.zc + 1.6];

const F = {
	beton: '#4A5480',
	betonD: '#2A3160',
	boden: '#232A54',
	wand: '#171D44',
	wandH: '#222A5E',
	violett: '#8E6BFF',
	cyan: '#4FD8FF',
	warm: '#FFD9A0',
	holz: '#6B4A3A',
} as const;

/* ------------------------------------------------------------------ Lichtspur (Leitmotiv, abstrakt – keine Route) */

const SPUR: V3[] = [
	[-14, 1, -520],
	[-6, 0.6, -330],
	[3, 0.5, -170],
	[-2, 0.5, -20],
	[2, 0.5, 130],
	[-1, 0.5, 270],
	[0, 0.5, 360],
	[0, 0.4, 392],
	[0, 0.2, 398],
	[0, -2.2, 401],
	[0, -4.6, 406],
	[0, -4.95, 412],
	[0, -4.95, 428],
	[0, -4.95, 436],
	[0, -4.95, PODIUM.zc + PODIUM.r - 1.1],
];
const spurPunkt = (u: number): V3 => {
	const n = SPUR.length - 1;
	const s = klemm(u) * n;
	const i = Math.min(n - 1, Math.floor(s));
	const t = s - i;
	const g = (k: number) => SPUR[Math.max(0, Math.min(n, k))];
	const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
	return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as V3;
};
/** Anteil der Spur, ab dem sie unter dem Platz verläuft (Punkt 8 von 14). */
const SPUR_UNTEN = 8 / 14;

const spurNode = (w: Werkbank, von: number, bis: number, t: number, key: string): React.ReactNode => {
	const n = 70;
	const seg: React.ReactNode[] = [];
	const pts: {x: number; y: number; s: number; u: number}[] = [];
	for (let i = 0; i <= n; i++) {
		const u = mix(von, bis, i / n);
		const p = w.P(spurPunkt(u));
		if (p) pts.push({x: p.x, y: p.y, s: p.scale, u});
	}
	if (pts.length < 2) return null;
	for (let i = 1; i < pts.length; i++) {
		const a = pts[i - 1];
		const b = pts[i];
		const m = Math.min(9, Math.max(2.6, 0.06 * b.s));
		const puls = 0.7 + 0.3 * Math.sin(b.u * 60 - t / 5);
		const farbe = b.u > SPUR_UNTEN ? F.cyan : '#FFE7B0';
		seg.push(<line key={`${key}a${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={withAlpha(farbe, 0.13 * puls)} strokeWidth={m * 5} />);
		seg.push(<line key={`${key}b${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={withAlpha(farbe, 0.36)} strokeWidth={m * 2.1} />);
		seg.push(<line key={`${key}c${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#FFFFFF" strokeWidth={m * 0.8} strokeLinecap="round" opacity={0.9} />);
	}
	const k = pts[pts.length - 1];
	if (bis < 0.995) seg.push(<circle key={`${key}k`} cx={k.x} cy={k.y} r={Math.min(60, Math.max(16, 0.7 * k.s))} fill="url(#fw-kopf)" />);
	return <g key={key}>{seg}</g>;
};

/* ------------------------------------------------------------------ Zwischenebene (Schnitt unter dem Platz) */

const zwischenebene = (w: Werkbank, auf: number, licht: number, t: number): React.ReactNode[] => {
	const {boden: B, x: X, z0: Z0, z1: Z1, portal: PX, portalH: PH} = EBENE;
	const out: React.ReactNode[] = [];
	const add = (o: Obj | null) => {
		if (o) out.push(o.node);
	};
	// Boden mit Fliesenraster und Lichtteppich aus dem Portal
	add(w.poly('zb', [[-X, B, Z0], [X, B, Z0], [X, B, Z1], [-X, B, Z1]], 'url(#fw-zboden)'));
	for (let x = -X + 2.6; x < X; x += 2.6) add(w.linie(`zr${x}`, [x, B + 0.01, Z0 + 2], [x, B + 0.01, Z1], 'rgba(150,176,255,0.16)', 0.012, {min: 0.8}));
	for (let z = Z0 + 3; z < Z1; z += 3) add(w.linie(`zq${z}`, [-X, B + 0.01, z], [X, B + 0.01, z], 'rgba(150,176,255,0.14)', 0.012, {min: 0.8}));
	add(w.poly('zl1', [[-PX, B + 0.02, Z1], [PX, B + 0.02, Z1], [PX + 3.4, B + 0.02, Z1 - 15], [-PX - 3.4, B + 0.02, Z1 - 15]], withAlpha(F.violett, 0.16 * licht)));
	add(w.poly('zl2', [[-PX, B + 0.03, Z1], [PX, B + 0.03, Z1], [PX + 1.4, B + 0.03, Z1 - 7], [-PX - 1.4, B + 0.03, Z1 - 7]], withAlpha(F.cyan, 0.2 * licht)));
	// Seitenwände (Innenflächen) mit Paneelen und Lichtband
	for (const s of [-1, 1]) {
		if ((w.cam.x - s * X) * s >= 0) continue;
		for (let i = 0; i < 10; i++) {
			const a = Z0 + i * 3;
			add(w.poly(`zw${s}${i}`, [[s * X, B, a], [s * X, B, a + 3], [s * X, 0, a + 3], [s * X, 0, a]], shade(F.beton, (i % 2 ? 0.52 : 0.6) + 0.02 * i), {stroke: 'rgba(8,12,34,0.7)', sw: 1.2}));
		}
		add(w.poly(`zs${s}`, [[s * X, -0.7, Z0], [s * X, -0.7, Z1], [s * X, 0, Z1], [s * X, 0, Z0]], 'url(#fw-schnitt)', {stroke: withAlpha('#FFFFFF', 0.35), sw: 1.4}));
		add(w.poly(`zg${s}`, [[s * (X - 0.02), -1.1, Z0], [s * (X - 0.02), -1.1, Z1], [s * (X - 0.02), -0.86, Z1], [s * (X - 0.02), -0.86, Z0]], withAlpha(F.warm, 0.75 * licht)));
	}
	// Stirnwand unter dem Wachgebäude mit Lichtportal (Saal dahinter bereits gezeichnet)
	const wand = (k: string, x0: number, x1: number, y0: number, y1: number, f: string) => add(w.poly(k, [[x0, y0, Z1], [x1, y0, Z1], [x1, y1, Z1], [x0, y1, Z1]], f, {stroke: 'rgba(8,12,34,0.6)', sw: 1.2}));
	for (let i = 0; i < 4; i++) {
		const b = (X - PX) / 4;
		wand(`zfl${i}`, -X + i * b, -X + (i + 1) * b, B, PH, shade(F.beton, 0.66 + 0.05 * i));
		wand(`zfr${i}`, PX + i * b, PX + (i + 1) * b, B, PH, shade(F.beton, 0.81 - 0.05 * i));
	}
	wand('zft', -X, X, PH, -0.7, shade(F.beton, 0.7));
	add(w.poly('zfs', [[-X, -0.7, Z1], [X, -0.7, Z1], [X, 0, Z1], [-X, 0, Z1]], 'url(#fw-schnitt)', {stroke: withAlpha('#FFFFFF', 0.4), sw: 1.6}));
	for (const [i, d] of [0, 0.42, 0.84].entries()) {
		const puls = 0.78 + 0.22 * Math.sin(t / 11 - i * 0.9);
		const f = i % 2 ? F.cyan : F.violett;
		const r: V3[] = [[-PX - d, B, Z1 - 0.05], [-PX - d, PH + d, Z1 - 0.05], [PX + d, PH + d, Z1 - 0.05], [PX + d, B, Z1 - 0.05]];
		for (let k = 0; k < 3; k++) {
			add(w.linie(`zpg${i}${k}`, r[k], r[k + 1], withAlpha(f, 0.28 * licht * puls), 0.17, {min: 3}));
			add(w.linie(`zpk${i}${k}`, r[k], r[k + 1], withAlpha(i === 0 ? '#FFFFFF' : f, (0.95 - 0.2 * i) * licht * puls), 0.04, {min: 1.4}));
		}
	}
	// Treppe links, Rolltreppen rechts (schematisch)
	const obj: (Obj | null)[] = [];
	const n = 17;
	for (let i = 0; i < n; i++) {
		const y = -((i + 0.6) / n) * 5;
		obj.push(w.box(`tr${i}`, {x: -10.7, z: 404 + (i + 0.5) * 0.86, bx: 3.9, bz: 0.86, y0: B, y1: y}, F.beton, {top: shade(F.beton, 1.42), stroke: 'rgba(8,12,34,0.45)', sw: 0.8}));
	}
	const st = out.length;
	out.push(...sortiert(obj));
	void st;
	for (const xs of [9.2, 11.4]) {
		add(w.poly(`rt${xs}`, [[xs - 0.8, 0, 404], [xs + 0.8, 0, 404], [xs + 0.8, B, 419], [xs - 0.8, B, 419]], '#1A2146', {stroke: withAlpha('#FFFFFF', 0.2), sw: 1}));
		for (let i = 0; i < 22; i++) {
			const u = ((i + (t / 14) * (xs < 10 ? 1 : -1)) / 22 + 2) % 1;
			add(w.linie(`rs${xs}${i}`, [xs - 0.74, -5 * u + 0.02, 404 + 15 * u], [xs + 0.74, -5 * u + 0.02, 404 + 15 * u], 'rgba(168,188,240,0.6)', 0.03, {min: 0.8}));
		}
		for (const s of [-1, 1]) {
			add(w.poly(`rg${xs}${s}`, [[xs + s * 0.86, 0, 404], [xs + s * 0.86, B, 419], [xs + s * 0.86, B + 0.95, 419], [xs + s * 0.86, 0.95, 404]], withAlpha(F.cyan, 0.12)));
			add(w.linie(`rh${xs}${s}`, [xs + s * 0.86, 0.95, 404], [xs + s * 0.86, B + 0.95, 419], '#0C1130', 0.06, {min: 1.5}));
			add(w.linie(`ri${xs}${s}`, [xs + s * 0.86, 0.02, 404], [xs + s * 0.86, B + 0.05, 419], withAlpha(F.cyan, 0.8 * licht), 0.025, {min: 1}));
		}
	}
	add(w.linie('trh', [-8.7, 0.95, 404], [-8.7, B + 0.95, 418.6], '#C9D4F6', 0.03, {min: 1.4}));
	add(w.linie('trh2', [-12.7, 0.95, 404], [-12.7, B + 0.95, 418.6], '#C9D4F6', 0.03, {min: 1.4}));
	void auf;
	return out;
};

/** Oberkante der Öffnung: Lichtlinie, Glasgeländer an drei Seiten. */
const gelaender = (w: Werkbank, auf: number): React.ReactNode[] => {
	const {x: X, z0: Z0, z1: Z1} = EBENE;
	const x = X * auf;
	const o: (Obj | null)[] = [];
	const k = klemm(auf * 1.4 - 0.4);
	for (const s of [-1, 1]) {
		o.push(w.linie(`gl${s}`, [s * x, 0.05, Z0], [s * x, 0.05, Z1], withAlpha('#FFFFFF', 0.9 * k), 0.07, {min: 1.6}));
		o.push(w.poly(`gg${s}`, [[s * x, 0.05, Z0], [s * x, 0.05, Z1], [s * x, 1.05, Z1], [s * x, 1.05, Z0]], withAlpha(F.cyan, 0.13 * k), {stroke: withAlpha('#DDF6FF', 0.6 * k), sw: 1.4}));
	}
	o.push(w.linie('glz', [-x, 0.05, Z1], [x, 0.05, Z1], withAlpha('#FFFFFF', 0.95 * k), 0.08, {min: 2}));
	o.push(w.poly('ggz', [[-x, 0.05, Z1], [x, 0.05, Z1], [x, 1.05, Z1], [-x, 1.05, Z1]], withAlpha(F.cyan, 0.16 * k), {stroke: withAlpha('#DDF6FF', 0.7 * k), sw: 1.6}));
	o.push(w.linie('gln', [-x, 0.05, Z0], [x, 0.05, Z0], withAlpha('#FFFFFF', 0.8 * k), 0.05, {min: 1.4}));
	return sortiert(o);
};

/* ------------------------------------------------------------------ Dialograum */

const huelle = (w: Werkbank, licht: number, t: number): React.ReactNode[] => {
	const {x: X, z0: Z0, z1: Z1, boden: B, decke: D} = SAAL;
	const out: React.ReactNode[] = [];
	const add = (o: Obj | null) => {
		if (o) out.push(o.node);
	};
	add(w.poly('sb', [[-X, B, Z0 - 0.5], [X, B, Z0 - 0.5], [X, B, Z1], [-X, B, Z1]], 'url(#fw-sboden)'));
	// Spiegelung der Lichtwand im Boden
	for (let i = 0; i < 6; i++) add(w.poly(`sr${i}`, [[-5.6 + i * 1.9, B + 0.01, Z1 - 0.1], [-4.2 + i * 1.9, B + 0.01, Z1 - 0.1], [-4.4 + i * 1.95, B + 0.01, Z1 - 9], [-6 + i * 1.95, B + 0.01, Z1 - 9]], withAlpha(i % 2 ? F.cyan : F.violett, 0.055 * licht)));
	// Rückwand: Akustikpaneele + Lichtfläche mit abstrakter Klangwelle (kein Text, kein Logo)
	if (w.cam.z < Z1) {
		for (let i = 0; i < 20; i++) add(w.poly(`sw${i}`, [[-X + i, B, Z1], [-X + i + 1, B, Z1], [-X + i + 1, D, Z1], [-X + i, D, Z1]], shade(F.wand, 0.9 + 0.28 * ((i * 7) % 3) + 0.25 * licht)));
		add(w.poly('sl', [[-6.4, -3.72, Z1 - 0.05], [6.4, -3.72, Z1 - 0.05], [6.4, -1.15, Z1 - 0.05], [-6.4, -1.15, Z1 - 0.05]], 'url(#fw-lwand)', {stroke: withAlpha(F.cyan, 0.7 * licht), sw: 2}));
		for (let i = 0; i < 44; i++) {
			const x = -6.1 + i * 0.283;
			const h = (0.12 + 0.88 * Math.abs(Math.sin(i * 0.53 + t / 26) * Math.sin(i * 0.21 - t / 41))) * 1.02;
			add(w.linie(`sk${i}`, [x, -2.43 - h, Z1 - 0.08], [x, -2.43 + h, Z1 - 0.08], withAlpha(i < 22 ? '#B79CFF' : '#8CE8FF', (0.35 + 0.35 * licht) * (0.7 + 0.3 * random(`sk${i}`))), 0.055, {min: 1}));
		}
		add(w.linie('so', [-X, D - 0.12, Z1 - 0.06], [X, D - 0.12, Z1 - 0.06], withAlpha(F.violett, 0.85 * licht), 0.05, {min: 2}));
	}
	for (const s of [-1, 1]) {
		if ((w.cam.x - s * X) * s >= 0) continue;
		for (let i = 0; i < 21; i++) {
			const a = Z0 + i;
			const k = (i % 2 ? 0.92 : 1.24) + 0.03 * i * licht;
			add(w.poly(`sv${s}${i}`, [[s * X, B, a], [s * X, B, a + 1], [s * X, D, a + 1], [s * X, D, a]], shade(F.wand, k), {stroke: 'rgba(5,8,26,0.5)', sw: 1}));
		}
		for (const [j, y] of [B + 0.12, -2.1].entries()) {
			const f = j ? (s < 0 ? F.violett : F.cyan) : F.warm;
			add(w.linie(`sh${s}${j}`, [s * (X - 0.04), y, Z0], [s * (X - 0.04), y, Z1], withAlpha(f, 0.24 * licht), 0.18, {min: 4}));
			add(w.linie(`si${s}${j}`, [s * (X - 0.04), y, Z0], [s * (X - 0.04), y, Z1], withAlpha(f, 0.95 * licht), 0.03, {min: 1.4}));
		}
	}
	if (w.cam.y < D) {
		add(w.poly('sd', [[-X, D, Z0 - 0.5], [X, D, Z0 - 0.5], [X, D, Z1], [-X, D, Z1]], '#0D1230'));
		for (let i = 0; i < 11; i++) add(w.poly(`sq${i}`, [[-X, D - 0.02, Z0 + 1 + i * 1.9], [X, D - 0.02, Z0 + 1 + i * 1.9], [X, D - 0.02, Z0 + 1.5 + i * 1.9], [-X, D - 0.02, Z0 + 1.5 + i * 1.9]], '#171E48'));
		for (const x of [-6.2, 6.2]) {
			add(w.poly(`sg${x}`, [[x - 0.5, D - 0.04, Z0 + 1], [x + 0.5, D - 0.04, Z0 + 1], [x + 0.5, D - 0.04, Z1 - 1], [x - 0.5, D - 0.04, Z1 - 1]], withAlpha('#CFE0FF', 0.12 * licht)));
			add(w.poly(`se${x}`, [[x - 0.12, D - 0.05, Z0 + 1], [x + 0.12, D - 0.05, Z0 + 1], [x + 0.12, D - 0.05, Z1 - 1], [x - 0.12, D - 0.05, Z1 - 1]], withAlpha('#F2F7FF', 0.7 * licht)));
		}
		// Deckensegel als leuchtender Bogen über dem Podium
		for (const [i, q] of [3.4, 4.3].entries()) add(w.scheibe(`sz${i}`, 0, PODIUM.zc + 1.4, D - 0.06, q, 'none', {stroke: withAlpha(i ? F.violett : F.warm, 0.6 * licht), sw: 3}));
	}
	return out;
};

type Platz = {id: string; w: number; ton: keyof typeof TOENE};
export type RundeProps = {plaetze?: readonly Platz[]; winkel?: number; held?: number; licht?: number; publikum?: number; figuren?: number; hell?: {jugend?: number; politik?: number}; ringe?: number; mikro?: number};

/** Podium mit Bogentisch, neutralen Figuren, Mikrofonen und (optional) Publikum. */
export const runde = (w: Werkbank, t: number, {plaetze = PLAETZE, winkel = 66, held = 0, licht = 1, publikum = 1, figuren = 1, hell = {}, ringe = 1, mikro = 1}: RundeProps = {}): React.ReactNode[] => {
	const B = SAAL.boden;
	const Y = B + PODIUM.stufe;
	const {r: R, tiefe: T, h: H} = PODIUM;
	const out: React.ReactNode[] = [];
	const add = (o: Obj | null) => {
		if (o) out.push(o.node);
	};
	// Podest (Kreissektor) mit Lichtkante
	const sektor = (r0: number, r1: number, y: number, a0: number, a1: number): V3[] => {
		const p: V3[] = [];
		for (let i = 0; i <= 30; i++) {
			const [x, z] = bogen(mix(a0, a1, i / 30), r1);
			p.push([x, y, z]);
		}
		for (let i = 30; i >= 0; i--) {
			const [x, z] = bogen(mix(a0, a1, i / 30), r0);
			p.push([x, y, z]);
		}
		return p;
	};
	if (publikum > 0.01) for (const [i, q] of [3.6, 3, 2.3, 1.5].entries()) add(w.scheibe(`pg${i}`, 0, PODIUM.zc + 0.4, B + 0.015 + i * 0.002, q, withAlpha('#FFE9C2', 0.055 * licht), {n: 72}));
	if (ringe > 0) for (const [i, q] of [2.9, 3.5].entries()) add(w.scheibe(`pr${i}`, 0, PODIUM.zc + 0.4, B + 0.025, q + 0.06 * Math.sin(t / 18 + i), 'none', {stroke: withAlpha(i ? F.violett : F.cyan, 0.65 * licht * ringe), sw: 2.4}));
	for (let i = 0; i < 30; i++) {
		const a = mix(-winkel - 8, winkel + 8, i / 30);
		const b = mix(-winkel - 8, winkel + 8, (i + 1) / 30);
		const [x0, z0] = bogen(a, R - 0.95);
		const [x1, z1] = bogen(b, R - 0.95);
		add(w.poly(`pk${i}`, [[x0, B, z0], [x1, B, z1], [x1, Y, z1], [x0, Y, z0]], shade('#38427E', 0.8 + 0.25 * licht)));
	}
	add(w.poly('pp', sektor(R - 0.95, R + 2.3, Y, -winkel - 8, winkel + 8), 'url(#fw-podest)', {stroke: withAlpha(F.cyan, 0.75 * licht), sw: 2}));

	const obj: (Obj | null)[] = [];
	const j = hell.jugend ?? 1;
	const p = hell.politik ?? 1;
	if (figuren > 0.01) {
		for (const [i, s] of plaetze.entries()) {
			const [x, z] = bogen(s.w, R + 0.82);
			const auf = klemm(figuren * 1.6 - i * 0.08);
			if (auf <= 0) continue;
			const l = (s.ton === 'jugend' ? j : s.ton === 'politik' ? p : 1) * (0.75 + 0.25 * licht);
			obj.push(stuhl(w, `ps${i}`, x, Y, z, 180 + s.w));
			const f = figur(w, `pf${i}`, x, Y, z, 180 + s.w, TOENE[s.ton], {t, seed: i, arme: 'tisch', licht: l, opacity: auf * (0.45 + 0.55 * l)});
			if (f) obj.push({...f, depth: f.depth - 0.05});
		}
	}
	// Tisch: einzelne Bogenstücke, damit Figuren richtig davor/dahinter liegen
	const n = 26;
	for (let i = 0; i < n; i++) {
		const a = mix(-winkel, winkel, i / n);
		const b = mix(-winkel, winkel, (i + 1) / n);
		const [ax, az] = bogen(a, R - T / 2);
		const [bx, bz] = bogen(b, R - T / 2);
		const [cx, cz] = bogen(b, R + T / 2);
		const [dx, dz] = bogen(a, R + T / 2);
		const m = (a + b) / 2;
		const e = w.P([(ax + cx) / 2, Y + H, (az + cz) / 2]);
		if (!e) continue;
		const kk = 0.86 + 0.2 * Math.cos(((m + 20) * Math.PI) / 180);
		obj.push({
			depth: e.depth - 0.16,
			node: (
				<g key={`t${i}`}>
					{w.poly(`ta${i}`, [[ax, Y + 0.06, az], [bx, Y + 0.06, bz], [bx, Y + H, bz], [ax, Y + H, az]], shade('#46539A', kk))?.node}
					{w.poly(`tl${i}`, [[ax, Y + H - 0.15, az], [bx, Y + H - 0.15, bz], [bx, Y + H - 0.09, bz], [ax, Y + H - 0.09, az]], withAlpha(m < -5 ? '#FFC870' : m > 14 ? '#7FD4FF' : '#E8E2FF', 0.95 * licht))?.node}
					{w.poly(`tt${i}`, [[ax, Y + H, az], [bx, Y + H, bz], [cx, Y + H, cz], [dx, Y + H, dz]], shade('#8794D8', kk * (0.86 + 0.2 * licht)), {stroke: shade('#8794D8', kk * 0.98), sw: 1})?.node}
				</g>
			),
		});
	}
	if (mikro > 0) {
		for (const [i, s] of plaetze.entries()) {
			const [x, z] = bogen(s.w, R - 0.06);
			const [fx, fz] = bogen(s.w, R + 0.82);
			const o = mikrofon(w, `mi${i}`, x, Y + H, z, fx, fz, s.ton === 'jugend' ? '#FFC870' : s.ton === 'politik' ? '#7FD4FF' : '#D8CFFF');
			if (o) obj.push({...o, depth: o.depth - 0.4});
		}
	}
	// Leuchtendes Standmikrofon in der Mitte (Titelbild)
	if (held > 0) {
		const hz = PODIUM.zc + 2.6;
		const s = w.P([0, B + 1.5 * held, hz]);
		if (s) obj.push({depth: s.depth, node: <g key="held"><circle cx={s.x} cy={s.y} r={1.5 * s.scale} fill="url(#fw-kopf)" opacity={0.55} />{w.scheibe('hf', 0, hz, B + 0.03, 0.42, '#1B2350', {stroke: '#FFFFFF', sw: 2})?.node}{w.linie('hs', [0, B, hz], [0, B + 1.25 * held, hz], '#C9D4F6', 0.03, {min: 3})?.node}{w.kapsel('hk', [0, B + 1.3 * held, hz], [0, B + 1.62 * held, hz], '#5B678F', 0.13 * held, '#FFFFFF', 1.4)?.node}{w.linie('hr', [-0.13 * held, B + 1.36 * held, hz - 0.02], [0.13 * held, B + 1.36 * held, hz - 0.02], '#FFD23F', 0.02, {min: 4})?.node}</g>});
	}
	if (publikum > 0.01) {
		for (let q = 0; q < 4; q++) {
			for (let k = 0; k < 10; k++) {
				const x = (k - 4.5) * 1.16 + (k > 4 ? 0.55 : -0.55);
				const z = 435.9 - q * 1.55 - Math.abs(k - 4.5) * 0.1;
				const e = w.P([x, B + 0.8, z]);
				if (!e || e.depth < 1.9) continue;
				const nah = klemm((e.depth - 1.9) / 0.9) * publikum;
				const dreh = Math.max(-18, Math.min(18, -x * 3.2));
				const st = stuhl(w, `us${q}${k}`, x, B, z, dreh);
				if (st) obj.push({depth: st.depth - 0.12, node: <g key={`usg${q}${k}`} opacity={nah}>{st.node}</g>});
				obj.push(figur(w, `uf${q}${k}`, x, B, z, dreh, TOENE.publikum, {t, seed: q * 10 + k, arme: 'schoss', licht: 0.8 * licht, opacity: nah}));
			}
		}
	}
	out.push(...sortiert(obj));
	return out;
};

/* ------------------------------------------------------------------ Gesamtwelt */

export const ForumDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<radialGradient id="fw-kopf">
				<stop offset="0" stopColor="#FFFFFF" />
				<stop offset="0.25" stopColor="rgba(255,240,205,0.8)" />
				<stop offset="1" stopColor="rgba(255,220,150,0)" />
			</radialGradient>
			<linearGradient id="fw-zboden" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#39407A" />
				<stop offset="1" stopColor="#1A2048" />
			</linearGradient>
			<linearGradient id="fw-sboden" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#2C2F6B" />
				<stop offset="0.5" stopColor="#1B2150" />
				<stop offset="1" stopColor="#12173A" />
			</linearGradient>
			<linearGradient id="fw-podest" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0" stopColor="#333C7C" />
				<stop offset="1" stopColor="#4A559C" />
			</linearGradient>
			<linearGradient id="fw-lwand" x1="0" x2="1" y1="0" y2="0">
				<stop offset="0" stopColor="#3B2A86" />
				<stop offset="0.5" stopColor="#23306F" />
				<stop offset="1" stopColor="#145070" />
			</linearGradient>
			<pattern id="fw-schnitt" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<rect width={14} height={14} fill="#8C97C4" />
				<rect width={5} height={14} fill="#6E79AA" />
			</pattern>
			<radialGradient id="fw-schein">
				<stop offset="0" stopColor="rgba(190,170,255,0.55)" />
				<stop offset="0.5" stopColor="rgba(110,150,255,0.16)" />
				<stop offset="1" stopColor="rgba(80,140,255,0)" />
			</radialGradient>
		</defs>
	</svg>
);

const SvgEbene: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, ...style}}>
		{children}
	</svg>
);

export type ForumWeltProps = {
	cam: WorldCam;
	t: number;
	/** 0–1 Öffnung des Platzes (Schnitt). */
	auf?: number;
	/** 0–1 Licht in der Zwischenebene/im Saal. */
	licht?: number;
	/** 0–1 Fortschritt der Lichtspur. */
	spur?: number;
	/** Beginn der sichtbaren Lichtspur (0–1) – lässt den Schweif nachlaufen. */
	spurVon?: number;
	stadtlicht?: number;
	runde?: RundeProps;
	/** Zusätzliche Objekte oberirdisch (z. B. Personen auf der Zeil), tiefensortiert. */
	oben?: (w: Werkbank) => (Obj | null)[];
	id?: string;
};

export const ForumWelt: React.FC<ForumWeltProps> = ({cam, t, auf = 1, licht = 1, spur = 1, spurVon = 0, stadtlicht = 1, runde: rp, oben, id = 'fw'}) => {
	const w = werkbank(cam);
	const ueber = cam.y > 0.04;
	const imSaal = cam.z > SAAL.z0 + 0.4 || (cam.y > SAAL.decke && cam.z > 420 && cam.pitch > 30);
	const {x: X, z0: Z0, z1: Z1} = EBENE;
	/** Kamera steht schon in der Öffnung → keine Maske mehr nötig (alles darunter liegt unter y = 0). */
	const innen = cam.y < 1.5 && cam.z > EBENE.z0 + 0.6;
	const loch = ueber && !innen && !imSaal ? w.poly('loch', [[-X * auf, 0.02, Z0], [X * auf, 0.02, Z0], [X * auf, 0.02, Z1], [-X * auf, 0.02, Z1]], '#FFFFFF') : null;
	const portal = w.P([0, -3.2, EBENE.z1]);
	const unten = auf > 0.01;
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#070A20'}}>
			{!imSaal ? <ZeilWelt camera={{...cam, y: Math.max(0.6, cam.y)}} t={t} lights={stadtlicht} glow={0.4 + 0.3 * auf} /> : null}
			{!imSaal ? (
				<SvgEbene>
					{spurVon < SPUR_UNTEN && spur > spurVon ? spurNode(w, spurVon, Math.min(spur, SPUR_UNTEN + 0.002), t, `${id}so`) : null}
					{oben ? sortiert(oben(w)) : null}
				</SvgEbene>
			) : null}
			{unten ? (
				<SvgEbene>
					{loch ? (
						<defs>
							<clipPath id={`${id}-loch`}>{loch.node}</clipPath>
						</defs>
					) : null}
					<g clipPath={loch ? `url(#${id}-loch)` : undefined} opacity={ueber && !innen && !loch && !imSaal ? 0 : 1}>
						{!imSaal && ueber && !innen ? <rect width={1080} height={1920} fill="#0B1030" /> : null}
						{huelle(w, licht, t)}
						{runde(w, t, {licht, ...rp})}
						{!imSaal ? zwischenebene(w, auf, licht, t) : null}
						{!imSaal && portal ? <circle cx={portal.x} cy={portal.y} r={Math.min(900, 9 * portal.scale)} fill="url(#fw-schein)" opacity={0.75 * licht} /> : null}
						{spur > SPUR_UNTEN && spurVon < 0.995 ? spurNode(w, Math.max(spurVon, SPUR_UNTEN), spur, t, `${id}su`) : null}
					</g>
					{!imSaal && ueber ? gelaender(w, auf) : null}
				</SvgEbene>
			) : null}
		</AbsoluteFill>
	);
};

/** Freistehende Runde (Titelbild, Übersicht): Podium ohne Wände vor beliebigem Hintergrund. */
export const RundeFrei: React.FC<{cam: WorldCam; t: number; licht?: number; rp?: RundeProps; boden?: number; style?: React.CSSProperties}> = ({cam, t, licht = 1, rp, boden = 0.86, style}) => {
	const w = werkbank(cam);
	return (
		<SvgEbene style={style}>
			{w.scheibe('rfs', 0, PODIUM.zc + 1.2, SAAL.boden - 0.01, 6.6, `rgba(10,15,46,${boden})`, {stroke: withAlpha(F.cyan, 0.75), sw: 3, rz: 5.2, n: 72})?.node}
			{runde(w, t, {licht, publikum: 0, ...rp})}
		</SvgEbene>
	);
};

/* ------------------------------------------------------------------ Kamerafahrt Skyline → Zeil → Hauptwache → Zwischenebene → Saal */

export const FAHRT: WorldCam[] = [
	{x: -20, y: 168, z: -560, pitch: 9, yaw: -4, f: 1040, cy: 1060},
	{x: -10, y: 74, z: -300, pitch: 9, yaw: -2, f: 1030, cy: 1050},
	{x: -2, y: 14, z: -92, pitch: 4, yaw: 0, f: 1010, cy: 1060},
	{x: 2, y: 15, z: 130, pitch: 4, yaw: 0, f: 1000, cy: 1060},
	{x: 4, y: 27, z: 310, pitch: 11, yaw: -1, f: 990, cy: 1040},
	{x: 1, y: 14.5, z: 379, pitch: 24, yaw: 0, f: 980, cy: 1010},
	{x: 0, y: 1.6, z: 402, pitch: 13, yaw: 0, f: 960, cy: 1010},
	{x: 0, y: -2.9, z: 416, pitch: 1, yaw: 0, f: 940, cy: 1010},
	{x: 0, y: -3.05, z: 426, pitch: 1.5, yaw: 0, f: 930, cy: 1010},
	{x: 0, y: -2.55, z: 431.6, pitch: 5, yaw: 0, f: 930, cy: 1010},
];
/** Weiche Bahn durch die Fahrtpunkte (Catmull-Rom), u in Punkten 0…9. */
export const fahrt = (u: number): WorldCam => {
	const n = FAHRT.length - 1;
	const s = Math.max(0, Math.min(n, u));
	const i = Math.min(n - 1, Math.floor(s));
	const t = s - i;
	const g = (k: number) => FAHRT[Math.max(0, Math.min(n, k))];
	const v = (q: (c: WorldCam) => number) => {
		const [a, b, c, d] = [q(g(i - 1)), q(g(i)), q(g(i + 1)), q(g(i + 2))];
		return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
	};
	return {x: v((c) => c.x), y: v((c) => c.y), z: v((c) => c.z), pitch: v((c) => c.pitch), yaw: v((c) => c.yaw ?? 0), f: v((c) => c.f ?? 1000), cx: 540, cy: v((c) => c.cy ?? 1000)};
};
/** Glatte Bahn durch (Frame, Wert)-Paare (monotone Hermite-Abschnitte), `va` = Anfangsgeschwindigkeit für ruckfreie Anschlüsse. */
export const bahn = (f: number, k: readonly (readonly [number, number])[], va: number, vb: number): number => {
	const n = k.length - 1;
	const sek = k.slice(1).map((p, i) => (p[1] - k[i][1]) / (p[0] - k[i][0]));
	const v = k.map((_, i) => (i === 0 ? va : i === n ? vb : (2 * sek[i - 1] * sek[i]) / (sek[i - 1] + sek[i])));
	let i = 0;
	while (i < n - 1 && f > k[i + 1][0]) i++;
	return verlauf(f - k[i][0], k[i + 1][0] - k[i][0], k[i][1], k[i + 1][1], v[i], v[i + 1]);
};
/** Kubischer Verlauf mit vorgegebenen Anfangs-/Endgeschwindigkeiten (für ruckfreie Szenenanschlüsse). */
export const verlauf = (f: number, T: number, a: number, b: number, va: number, vb: number): number => {
	if (f <= 0) return a + va * f;
	if (f >= T) return b + vb * (f - T);
	const s = f / T;
	const s2 = s * s;
	const s3 = s2 * s;
	return a * (2 * s3 - 3 * s2 + 1) + va * T * (s3 - 2 * s2 + s) + b * (-2 * s3 + 3 * s2) + vb * T * (s3 - s2);
};

/** Saal-Kameras (Meter, Welt wie oben). */
export const SAAL_CAMS = {
	ankunft: FAHRT[FAHRT.length - 1],
	runde: {x: 0, y: -2.5, z: 433.4, pitch: 8, yaw: 0, f: 1000, cy: 1000} as WorldCam,
	politik: {x: -1.2, y: -2.95, z: 436.3, pitch: 5, yaw: 27, f: 1000, cy: 985} as WorldCam,
	jugend: {x: 1.7, y: -2.95, z: 436.1, pitch: 5, yaw: -35, f: 1000, cy: 985} as WorldCam,
	publikum: {x: 2.6, y: -3.2, z: 431, pitch: 3, yaw: -14, f: 1000, cy: 1010} as WorldCam,
	dialog: {x: 0, y: -1.5, z: 431.2, pitch: 13, yaw: 0, f: 1010, cy: 990} as WorldCam,
	drauf: {x: 0, y: 3.6, z: 434.6, pitch: 58, yaw: 0, f: 1050, cy: 940} as WorldCam,
};
