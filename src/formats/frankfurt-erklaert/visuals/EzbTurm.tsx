import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import type {Obj} from './MainWelt';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from './Waldstadion';

/**
 * Stilisierter EZB-Doppelturm mit Großmarkthalle (Frankfurt-Ostend) als Detailmodell für `MainWelt` (ab #35, wiederverwendbar):
 * dieselben Weltkoordinaten (Meter; x Osten, z Norden, y oben, Ursprung Mitte Eiserner Steg). In `MainWelt` mit
 * `ausblenden={['ezb']}` (grober Platzhalterturm aus) und `zusatz={ezbZusatz({...})}` einsetzen.
 *
 * Modell: zwei gegeneinander verdrehte Glasscheiben (Nord- und Südturm) als Regelflächen – jede Seitenfläche wird in Bänder
 * zerlegt, Pfosten sind gerade Linien zwischen Fuß- und Dachpunkt (wie bei einem hyperbolischen Paraboloid), schräg
 * abgeschnittene Dächer, Atrium zwischen den Türmen, Antenne auf dem Nordturm; davor die Großmarkthalle mit 15 Tonnengewölben,
 * beleuchteten Stirnseiten und zwei Kopfbauten. ILLUSTRATION · STILISIERT – keine Vermessung, keine Höhenangaben im Bild.
 */

type V3 = [number, number, number];
type V2 = [number, number];

type Scheibe = {id: string; cx: number; cz: number; halbX: number; halbZ: number; h0: number; gx: number; gz: number; drall: number};

export const EZB_MODELL = {
	nord: {id: 'nord', cx: 1400, cz: 278, halbX: 30, halbZ: 12, h0: 180, gx: -0.11, gz: 0.32, drall: 7} as Scheibe,
	sued: {id: 'sued', cx: 1400, cz: 246, halbX: 30, halbZ: 12, h0: 158, gx: 0.14, gz: -0.34, drall: -7} as Scheibe,
	antenne: 201,
	halle: {x0: 1338, x1: 1552, z0: 168, z1: 214, h: 19, gewoelbe: 15, stich: 4.6},
	kopfbauten: [
		{x0: 1318, x1: 1338},
		{x0: 1552, x1: 1572},
	],
	kopfZ: [162, 220] as V2,
	kopfH: 25,
	gelaende: [
		[1290, 140],
		[1610, 140],
		[1610, 330],
		[1290, 330],
	] as V2[],
} as const;

/** Bezugspunkte für 2D-Beschriftungen (per `projectWorld`) und Kamerafahrten. */
export const EZB_PUNKTE = {
	fuss: [1400, 0, 262] as V3,
	mitte: [1400, 92, 262] as V3,
	dach: [1400, 186, 270] as V3,
	antenne: [1392, 201, 282] as V3,
	halle: [1445, 24, 168] as V3,
	ufer: [1440, 2, 140] as V3,
} as const;

const LIGHT = ((): V3 => {
	const v: V3 = [0.35, 0.55, -0.76];
	const l = Math.hypot(...v);
	return [v[0] / l, v[1] / l, v[2] / l];
})();
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
	const l = Math.hypot(a[0], a[1], a[2]) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mean = (pts: V3[]): V3 => {
	const s = pts.reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]] as V3, [0, 0, 0] as V3);
	return [s[0] / pts.length, s[1] / pts.length, s[2] / pts.length];
};
const hex = (h: string): V3 => {
	const n = parseInt(h.slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: string, b: string, t: number, k = 1) => {
	const A = hex(a);
	const B = hex(b);
	const c = (i: number) => Math.max(0, Math.min(255, Math.round((A[i] + (B[i] - A[i]) * t) * k)));
	return `rgb(${c(0)},${c(1)},${c(2)})`;
};

/** Fuß- und Dachpunkte einer Turmscheibe (Dach verdreht und schräg abgeschnitten). */
export const scheibenEcken = (s: Scheibe): {fuss: V3[]; dach: V3[]} => {
	const local: V2[] = [
		[-s.halbX, -s.halbZ],
		[s.halbX, -s.halbZ],
		[s.halbX, s.halbZ],
		[-s.halbX, s.halbZ],
	];
	const r = (s.drall * Math.PI) / 180;
	return {
		fuss: local.map(([dx, dz]) => [s.cx + dx, 0, s.cz + dz] as V3),
		dach: local.map(([dx, dz]) => [s.cx + dx * Math.cos(r) - dz * Math.sin(r), s.h0 + s.gx * dx + s.gz * dz, s.cz + dx * Math.sin(r) + dz * Math.cos(r)] as V3),
	};
};

type Teil = {depth: number; nodes: React.ReactNode[]};

export type EzbOptionen = {
	/** 0–1 beleuchtete Büros (Fenster) und Hallenlicht. */
	licht?: number;
	/** Frame (für sanftes Flimmern der Fenster, Antennenlicht). */
	t?: number;
	/** 0–1 Leuchtkante (Dachkanten, Ecken) – Akzent bei der Enthüllung. */
	kante?: number;
	/** 0–1 Deckkraft des ganzen Modells. */
	deckkraft?: number;
	/** Farbe der Leuchtkante. */
	kantenFarbe?: string;
};

const BANDS = 30;

const scheibeTeil = (c: WorldCam, s: Scheibe, ym: number, o: Required<EzbOptionen>, detail: boolean): Teil | null => {
	const {fuss, dach} = scheibenEcken(s);
	const ctr: V3 = [s.cx, 90 * ym, s.cz];
	const depth = worldToCam(c, ctr)[2];
	if (depth < -60) return null;
	const nodes: React.ReactNode[] = [];
	const cam: V3 = [c.x, c.y, c.z];
	const Y = (p: V3): V3 => [p[0], p[1] * ym, p[2]];
	for (let i = 0; i < 4; i++) {
		const b0 = fuss[i];
		const b1 = fuss[(i + 1) % 4];
		const t0 = dach[i];
		const t1 = dach[(i + 1) % 4];
		const breit = i % 2 === 0;
		// Sichtbarkeit über die Flächenmitte (Normale nach außen)
		const fm = mean([b0, b1, t1, t0]);
		let n = norm(cross(sub(lerp3(b1, t1, 0.5), lerp3(b0, t0, 0.5)), sub(lerp3(b0, t0, 0.8), lerp3(b0, t0, 0.2))));
		if (dot(n, sub(fm, [s.cx, fm[1], s.cz])) < 0) n = [-n[0], -n[1], -n[2]];
		const nn: V3 = [n[0], n[1] * ym, n[2]];
		if (dot(nn, sub(cam, Y(fm))) <= 0) continue;
		const k = 0.45 + 0.55 * Math.max(0, dot(n, LIGHT));
		const cols = breit ? 14 : 6;
		for (let j = 0; j < BANDS; j++) {
			const v0 = j / BANDS;
			const v1 = (j + 1) / BANDS;
			const A = lerp3(b0, t0, v0);
			const B = lerp3(b1, t1, v0);
			const C = lerp3(b1, t1, v1);
			const D = lerp3(b0, t0, v1);
			const p = worldPolygon(c, [A, B, C, D].map(Y));
			if (!p) continue;
			// Glas: unten tief nachtblau, oben Himmelsreflex; leichte Wellen durch die Verdrehung
			const sky = Math.pow(v0, 1.3) * 0.85 + 0.08 * Math.sin(j * 0.9 + i);
			const fill = mix('#14244E', breit ? '#6E9BE0' : '#4C78C4', Math.max(0, Math.min(1, sky)), k * (ym < 0 ? 0.8 : 1));
			nodes.push(<polygon key={`${s.id}-${i}-${j}`} points={p.d} fill={fill} />);
			if (!detail || ym < 0) continue;
			// beleuchtete Büros (deterministisch), nur in der Nähe
			for (let q = 0; q < cols; q++) {
				const seed = `ezb-${s.id}-${i}-${j}-${q}`;
				if (random(seed) > 0.34 * o.licht) continue;
				const u0 = (q + 0.12) / cols;
				const u1 = (q + 0.88) / cols;
				const w0 = v0 + (v1 - v0) * 0.18;
				const w1 = v0 + (v1 - v0) * 0.78;
				const P = (u: number, v: number) => lerp3(lerp3(b0, b1, u), lerp3(t0, t1, u), v);
				const cell = worldPolygon(c, [P(u0, w0), P(u1, w0), P(u1, w1), P(u0, w1)]);
				if (!cell) continue;
				const warm = random(`${seed}-w`) < 0.62;
				nodes.push(<polygon key={`${seed}-c`} points={cell.d} fill={warm ? '#FFD9A0' : '#D6ECFF'} opacity={(0.55 + 0.35 * random(`${seed}-o`)) * (0.9 + 0.1 * Math.sin(o.t / 40 + q + j))} />);
			}
		}
		if (ym < 0) continue;
		// Geschosslinien und Pfosten (gerade Linien zwischen Fuß und Dach = Regelfläche)
		if (detail) {
			for (let j = 1; j < BANDS * 2; j++) {
				const v = j / (BANDS * 2);
				const pa = projectWorld(c, lerp3(b0, t0, v));
				const pb = projectWorld(c, lerp3(b1, t1, v));
				if (pa && pb) nodes.push(<line key={`${s.id}-${i}-g${j}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="#BFD8FF" strokeOpacity={0.12} strokeWidth={Math.max(0.5, 0.18 * pa.scale)} />);
			}
		}
		for (let q = 0; q <= cols; q++) {
			const u = q / cols;
			const pa = projectWorld(c, Y(lerp3(b0, b1, u)));
			const pb = projectWorld(c, Y(lerp3(t0, t1, u)));
			if (pa && pb) nodes.push(<line key={`${s.id}-${i}-p${q}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="#CFE2FF" strokeOpacity={q === 0 || q === cols ? 0.55 : 0.16} strokeWidth={Math.max(0.6, (q === 0 || q === cols ? 0.35 : 0.14) * pa.scale)} />);
		}
		// Leuchtkante (Dachlinie)
		const ka = projectWorld(c, t0);
		const kb = projectWorld(c, t1);
		if (ka && kb && o.kante > 0.01) {
			nodes.push(<line key={`${s.id}-${i}-k`} x1={ka.x} y1={ka.y} x2={kb.x} y2={kb.y} stroke={o.kantenFarbe} strokeOpacity={0.9 * o.kante} strokeWidth={Math.max(1.2, 0.5 * ka.scale)} />);
			nodes.push(<line key={`${s.id}-${i}-kg`} x1={ka.x} y1={ka.y} x2={kb.x} y2={kb.y} stroke={o.kantenFarbe} strokeOpacity={0.22 * o.kante} strokeWidth={Math.max(4, 2.2 * ka.scale)} />);
		}
	}
	// Dachfläche (nur von oben sichtbar)
	const roof = dach.map(Y);
	let rn = norm(cross(sub(dach[1], dach[0]), sub(dach[3], dach[0])));
	if (rn[1] < 0) rn = [-rn[0], -rn[1], -rn[2]];
	if (dot([rn[0], rn[1] * ym, rn[2]], sub(cam, mean(roof))) > 0) {
		const p = worldPolygon(c, roof);
		if (p) nodes.push(<polygon key={`${s.id}-roof`} points={p.d} fill="#1B2550" stroke={withAlpha('#9FC4FF', 0.4)} strokeWidth={1} />);
	}
	return {depth, nodes};
};

/** Atrium zwischen den Türmen: Glasfelder an den Stirnseiten (heller, Querstreben). */
const atriumTeil = (c: WorldCam, ym: number, seite: 0 | 1): Teil | null => {
	const n = scheibenEcken(EZB_MODELL.nord);
	const s = scheibenEcken(EZB_MODELL.sued);
	// seite 0 = West (Ecken 3 der Südscheibe / 0 der Nordscheibe), 1 = Ost (2 / 1)
	const a0 = seite === 0 ? s.fuss[3] : s.fuss[2];
	const a1 = seite === 0 ? n.fuss[0] : n.fuss[1];
	const top0 = lerp3(seite === 0 ? s.fuss[3] : s.fuss[2], seite === 0 ? s.dach[3] : s.dach[2], 0.9);
	const top1 = lerp3(seite === 0 ? n.fuss[0] : n.fuss[1], seite === 0 ? n.dach[0] : n.dach[1], 0.9);
	const Y = (p: V3): V3 => [p[0], p[1] * ym, p[2]];
	const quad = [a0, a1, top1, top0];
	const depth = worldToCam(c, Y(mean(quad)))[2];
	if (depth < -60) return null;
	const nodes: React.ReactNode[] = [];
	const p = worldPolygon(c, quad.map(Y));
	if (p) nodes.push(<polygon key={`atr-${seite}`} points={p.d} fill={withAlpha('#8FB6F0', ym < 0 ? 0.25 : 0.42)} stroke={withAlpha('#DCEBFF', 0.35)} strokeWidth={1} />);
	if (ym > 0) {
		for (let j = 1; j < 14; j++) {
			const pa = projectWorld(c, lerp3(a0, top0, j / 14));
			const pb = projectWorld(c, lerp3(a1, top1, j / 14));
			if (pa && pb) nodes.push(<line key={`atr-${seite}-${j}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="#E6F1FF" strokeOpacity={0.3} strokeWidth={Math.max(0.6, 0.3 * pa.scale)} />);
		}
	}
	return {depth, nodes};
};

const boxTeil = (c: WorldCam, id: string, x0: number, x1: number, z0: number, z1: number, h: number, ym: number, farbe: string, fenster: {reihen: number; licht: number}, detail: boolean): Teil | null => {
	const ctr: V3 = [(x0 + x1) / 2, (h / 2) * ym, (z0 + z1) / 2];
	const depth = worldToCam(c, ctr)[2];
	if (depth < -60) return null;
	const nodes: React.ReactNode[] = [];
	const cam: V3 = [c.x, c.y, c.z];
	const foot: V2[] = [
		[x0, z0],
		[x1, z0],
		[x1, z1],
		[x0, z1],
	];
	for (let i = 0; i < 4; i++) {
		const [ax, az] = foot[i];
		const [bx, bz] = foot[(i + 1) % 4];
		const f: V3[] = [
			[ax, 0, az],
			[bx, 0, bz],
			[bx, h * ym, bz],
			[ax, h * ym, az],
		];
		const nrm: V3 = norm([bz - az, 0, -(bx - ax)]);
		const out: V3 = dot(nrm, sub([(ax + bx) / 2, 0, (az + bz) / 2], [ctr[0], 0, ctr[2]])) < 0 ? [-nrm[0], 0, -nrm[2]] : nrm;
		if (dot(out, sub(cam, mean(f))) <= 0) continue;
		const k = 0.5 + 0.5 * Math.max(0, dot(out, LIGHT));
		const p = worldPolygon(c, f);
		if (p) nodes.push(<polygon key={`${id}-w${i}`} points={p.d} fill={mix(farbe, farbe, 0, k * (ym < 0 ? 0.75 : 1))} stroke={withAlpha('#E8D8C0', 0.18)} strokeWidth={1} />);
		if (!detail || ym < 0) continue;
		const len = Math.hypot(bx - ax, bz - az);
		const cols = Math.max(2, Math.round(len / 6));
		for (let r = 0; r < fenster.reihen; r++) {
			const v0 = (r + 0.3) / (fenster.reihen + 0.2);
			const v1 = (r + 0.75) / (fenster.reihen + 0.2);
			for (let q = 0; q < cols; q++) {
				const seed = `${id}-${i}-${r}-${q}`;
				const on = random(seed) < fenster.licht;
				const u0 = (q + 0.18) / cols;
				const u1 = (q + 0.82) / cols;
				const P = (u: number, v: number): V3 => [ax + (bx - ax) * u, h * v, az + (bz - az) * u];
				const cell = worldPolygon(c, [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
				if (cell) nodes.push(<polygon key={seed} points={cell.d} fill={on ? withAlpha('#FFD9A0', 0.78) : '#2A2C44'} />);
			}
		}
	}
	return {depth, nodes};
};

/** Großmarkthalle: Wände (Fensterbänder), 15 Tonnengewölbe, beleuchtete Stirnseiten. */
const halleTeil = (c: WorldCam, ym: number, o: Required<EzbOptionen>, detail: boolean): Teil | null => {
	const H = EZB_MODELL.halle;
	const base = boxTeil(c, 'gmh', H.x0, H.x1, H.z0, H.z1, H.h, ym, '#857B6E', {reihen: 3, licht: 0.55 * o.licht}, detail);
	if (!base) return null;
	const cam: V3 = [c.x, c.y, c.z];
	const w = (H.x1 - H.x0) / H.gewoelbe;
	const S = 6;
	const roof: {depth: number; node: React.ReactNode}[] = [];
	for (let g = 0; g < H.gewoelbe; g++) {
		const xa = H.x0 + g * w;
		const yAt = (s: number) => H.h + H.stich * Math.sin((Math.PI * s) / S);
		for (let s = 0; s < S; s++) {
			const xs0 = xa + (w * s) / S;
			const xs1 = xa + (w * (s + 1)) / S;
			const f: V3[] = [
				[xs0, yAt(s) * ym, H.z0],
				[xs1, yAt(s + 1) * ym, H.z0],
				[xs1, yAt(s + 1) * ym, H.z1],
				[xs0, yAt(s) * ym, H.z1],
			];
			const n: V3 = norm([-(yAt(s + 1) - yAt(s)), xs1 - xs0, 0]);
			if (dot([n[0], n[1] * ym, n[2]], sub(cam, mean(f))) <= 0) continue;
			const k = 0.55 + 0.45 * Math.max(0, dot(n, LIGHT));
			const p = worldPolygon(c, f);
			if (p) roof.push({depth: p.depth, node: <polygon key={`gw${g}-${s}`} points={p.d} fill={mix('#5E5B66', '#9A93A0', 0.5, k * (ym < 0 ? 0.75 : 1))} stroke={withAlpha('#2A2838', 0.5)} strokeWidth={0.6} />});
		}
		// Stirnseite (Süd) als beleuchtetes Halbrund
		if (ym > 0 && dot([0, 0, -1], sub(cam, [xa + w / 2, H.h, H.z0])) > 0) {
			const arc: V3[] = [];
			for (let s = 0; s <= S; s++) arc.push([xa + (w * s) / S, H.h + H.stich * Math.sin((Math.PI * s) / S), H.z0 - 0.2]);
			const p = worldPolygon(c, arc);
			if (p) roof.push({depth: p.depth - 0.5, node: <polygon key={`st${g}`} points={p.d} fill={withAlpha('#FFD9A0', 0.35 + 0.35 * o.licht)} stroke={withAlpha('#F0E2C8', 0.5)} strokeWidth={0.8} />});
		}
	}
	roof.sort((a, b) => b.depth - a.depth);
	return {depth: base.depth, nodes: [...base.nodes, ...roof.map((r) => r.node)]};
};

/**
 * Das komplette Modell als ein tiefensortiertes `MainWelt`-Objekt (Teile untereinander nach Tiefe sortiert).
 * `ym = −1` liefert die Spiegelung im Wasser (ohne Details).
 */
export const ezbModell = (c: WorldCam, ym: 1 | -1, opt: EzbOptionen = {}): Obj[] => {
	const o: Required<EzbOptionen> = {licht: 1, t: 0, kante: 0, deckkraft: 1, kantenFarbe: '#7FE0FF', ...opt};
	if (o.deckkraft <= 0.01) return [];
	const zentrum = worldToCam(c, [1440, 60 * ym, 230])[2];
	if (zentrum < -200) return [];
	const detail = zentrum < 2600;
	const teile: Teil[] = [];
	const add = (t: Teil | null) => {
		if (t) teile.push(t);
	};
	add(halleTeil(c, ym, o, detail));
	for (const [i, k] of EZB_MODELL.kopfbauten.entries()) add(boxTeil(c, `kopf${i}`, k.x0, k.x1, EZB_MODELL.kopfZ[0], EZB_MODELL.kopfZ[1], EZB_MODELL.kopfH, ym, '#7A7062', {reihen: 5, licht: 0.6 * o.licht}, detail));
	add(scheibeTeil(c, EZB_MODELL.sued, ym, o, detail));
	add(scheibeTeil(c, EZB_MODELL.nord, ym, o, detail));
	add(atriumTeil(c, ym, 0));
	add(atriumTeil(c, ym, 1));
	teile.sort((a, b) => b.depth - a.depth);
	const nodes: React.ReactNode[] = [];
	// Gelände (Boden, Lichtinseln) zuerst
	if (ym > 0) {
		const g = worldPolygon(c, EZB_MODELL.gelaende.map(([x, z]) => [x, 0.06, z] as V3));
		if (g) nodes.push(<polygon key="gel" points={g.d} fill="#141B38" />);
		for (const [i, p] of ([[1400, 262], [1445, 150], [1360, 150], [1520, 150]] as V2[]).entries()) {
			const q = projectWorld(c, [p[0], 0.1, p[1]]);
			if (q && q.scale > 0.15) nodes.push(<ellipse key={`pool${i}`} cx={q.x} cy={q.y} rx={Math.min(260, 26 * q.scale)} ry={Math.min(70, 7 * q.scale)} fill={withAlpha('#FFC86A', 0.12 * o.licht)} />);
		}
	}
	for (const t of teile) nodes.push(...t.nodes);
	// Antenne mit Warnlicht
	if (ym > 0) {
		const nd = scheibenEcken(EZB_MODELL.nord).dach;
		const top = mean(nd);
		const a0 = projectWorld(c, [top[0] - 8, top[1] + 2, top[2] + 3]);
		const a1 = projectWorld(c, [top[0] - 8, EZB_MODELL.antenne, top[2] + 3]);
		if (a0 && a1) {
			nodes.push(<line key="ant" x1={a0.x} y1={a0.y} x2={a1.x} y2={a1.y} stroke="#B9CBEF" strokeWidth={Math.max(1, 0.45 * a0.scale)} />);
			nodes.push(<circle key="ant-l" cx={a1.x} cy={a1.y} r={Math.max(1.8, 0.9 * a1.scale)} fill="#FF6B6B" opacity={0.5 + 0.45 * (Math.sin(o.t / 9) > 0 ? 1 : 0.2)} />);
		}
	}
	const depth = worldToCam(c, [1440, 60 * ym, 240])[2];
	return [{depth, node: <g key={`ezb${ym}`} opacity={o.deckkraft}>{nodes}</g>}];
};

/** Bequemer Adapter für `MainWelt.zusatz`. */
export const ezbZusatz = (opt: EzbOptionen = {}) => (c: WorldCam, ym: 1 | -1) => ezbModell(c, ym, opt);

/* ------------------------------------------------------------------ Kamera um den Turm */

/** Kamera auf einer Kreisbahn um einen Zielpunkt: `psi` = Blickrichtung (Grad, 0 = Norden, 90 = Osten), `d` = Abstand. */
export type OrbitCam = {psi: number; d: number; y: number; pitch: number; f: number; cx: number; cy: number; ziel?: V2};

export const orbitToCam = (o: OrbitCam): WorldCam => {
	const [tx, tz] = o.ziel ?? [EZB_PUNKTE.fuss[0], EZB_PUNKTE.fuss[2]];
	const r = (o.psi * Math.PI) / 180;
	return {x: tx - o.d * Math.sin(r), y: o.y, z: tz - o.d * Math.cos(r), pitch: o.pitch, yaw: o.psi, f: o.f, cx: o.cx, cy: o.cy};
};

/** Weiche Interpolation der Kreisbahn (alle Größen inkl. Bildmitte `cx/cy`, Abstand logarithmisch). */
export const interpolateOrbit = (frame: number, keys: {frame: number; cam: OrbitCam}[], ease: (t: number) => number): OrbitCam => {
	if (frame <= keys[0].frame) return keys[0].cam;
	const last = keys[keys.length - 1];
	if (frame >= last.frame) return last.cam;
	let i = 0;
	while (i < keys.length - 2 && frame > keys[i + 1].frame) i++;
	const a = keys[i];
	const b = keys[i + 1];
	const t = ease(Math.max(0, Math.min(1, (frame - a.frame) / Math.max(1, b.frame - a.frame))));
	const m = (u: number, v: number) => u + (v - u) * t;
	return {
		psi: m(a.cam.psi, b.cam.psi),
		d: Math.exp(m(Math.log(a.cam.d), Math.log(b.cam.d))),
		y: m(a.cam.y, b.cam.y),
		pitch: m(a.cam.pitch, b.cam.pitch),
		f: m(a.cam.f, b.cam.f),
		cx: m(a.cam.cx, b.cam.cx),
		cy: m(a.cam.cy, b.cam.cy),
		ziel: a.cam.ziel && b.cam.ziel ? [m(a.cam.ziel[0], b.cam.ziel[0]), m(a.cam.ziel[1], b.cam.ziel[1])] : (b.cam.ziel ?? a.cam.ziel),
	};
};

/**
 * Kameras: `osten` = vom Wasser östlich des Turms nach Westen (EZB vorn rechts, Skyline dahinter), `anflug` = näher, über dem Fluss,
 * `sueden` = frontal von der Sachsenhausener Seite, `abgleich` = Blick von Südwesten, bei dem der Turm exakt dort steht, wo er auf der
 * offiziellen Rückseiten-Abbildung (Bildtafel x 64–944, y 610–1087) erscheint (Match-Cut, siehe `EZB_ABGLEICH`).
 */
export const EZB_ORBITS = {
	osten: {psi: -64, d: 720, y: 34, pitch: 3, f: 1450, cx: 540, cy: 1180},
	anflug: {psi: -40, d: 600, y: 46, pitch: 6, f: 1380, cx: 520, cy: 1150},
	sueden: {psi: 8, d: 560, y: 38, pitch: 5, f: 1300, cx: 470, cy: 1110},
	abgleich: {psi: 55, d: 501, y: 20, pitch: 0.5, f: 1200, cx: 352, cy: 1050},
} satisfies Record<string, OrbitCam>;

/** Lage des Turms auf der Bildtafel im Match-Cut (Turm-Fuß/-Dach im Bild, px bei 1080 × 1920). */
export const EZB_ABGLEICH = {tafel: {left: 64, top: 610, width: 880}, turmX: 352, dachY: 644, fussY: 1087} as const;
