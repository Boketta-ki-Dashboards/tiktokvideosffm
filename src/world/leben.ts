import type {Dynamisch, LichtPunkt} from './gl/renderer.ts';
import {hash, normalizeCam, type V2, type V3, type WorldCam} from './math.ts';
import {type Look, MAT, MeshBuilder, type MeshData, rechteck, tint} from './mesh.ts';
import {EBENE, flussPunkt} from './stadt.ts';
import {stil} from './styles.ts';

/** Dezente Bewegung: Schiffe auf dem Main und Verkehrslichter – vollständig aus `t` berechnet (deterministisch, keine Zufallssprünge). */

const licht = (farbe: string, k = 1): Look => ({farbe, mat: MAT.licht, extra: k, ohneKante: true});

/** Schiffskörper entlang der x-Achse, Bug bei +x, Wasserlinie y = 0. */
const rumpf = (b: MeshBuilder, l: number, w: number, h: number, look: Look, deck: Look) => {
	const foot: V2[] = [[-l / 2, -w / 2], [l * 0.36, -w / 2], [l * 0.46, -w * 0.3], [l / 2, 0], [l * 0.46, w * 0.3], [l * 0.36, w / 2], [-l / 2, w / 2]];
	b.prism(foot, -0.5, h, look, deck);
};
const ausflugsschiff = (): MeshData => {
	const b = new MeshBuilder();
	rumpf(b, 46, 9, 1.7, {farbe: '#E9ECEE', ohneKante: true}, {farbe: '#A98F70'});
	b.prism([[-19, -4.51], [15, -4.51], [15, 4.51], [-19, 4.51]], 0.9, 1.25, {farbe: '#3C6FA6', ohneKante: true}, null);
	const f: Look = {farbe: '#EEF1F2', mat: MAT.fassade, stil: stil('laden'), seed: 9};
	b.box([-1, 0], 17, 3.9, 1.7, 4.3, f, 0, {farbe: '#C9CFD3'});
	b.box([4, 0], 7, 3.3, 4.3, 6.1, f, 0, {farbe: '#E4E8EA'});
	for (const s of [-3.8, 3.8]) {
		b.balken([-18, 5.3, s], [-3, 5.3, s], 0.08, 0.08, {farbe: '#DDE3E6', mat: MAT.metall}, 2);
		b.balken([-18, 4.45, s], [16, 4.45, s], 0.12, 0.1, licht('#FFE2AE', 0.8), 2);
	}
	b.mast([12, 0], 6.1, 7.4, 0.08, 0.05, {farbe: '#DDE3E6'}, 5);
	return b.data();
};
const frachter = (): MeshData => {
	const b = new MeshBuilder();
	rumpf(b, 84, 9.5, 1.5, {farbe: '#3A4654', ohneKante: true}, {farbe: '#5E5A54'});
	b.box([6, 0], 30, 3.9, 1.5, 2.8, {farbe: '#7C4A3C', ohneKante: true}, 0, {farbe: '#8A5C4C'});
	b.box([-34, 0], 5, 3.6, 1.5, 4.6, {farbe: '#DDE0E0', mat: MAT.fassade, stil: stil('buero'), seed: 4}, 0, {farbe: '#C5CACC'});
	b.box([-32.5, 0], 2.6, 2.8, 4.6, 6.4, {farbe: '#EEF0F0', mat: MAT.fassade, stil: stil('laden'), seed: 5}, 0, {farbe: '#AEB5B8'});
	return b.data();
};
const flotte: {mesh: MeshData; id: string; s0: number; v: number; quer: number}[] = [];
const holeFlotte = () => {
	if (flotte.length === 0) {
		const a = ausflugsschiff();
		const f = frachter();
		flotte.push(
			{mesh: a, id: 'boot-1', s0: 2430, v: 0.085, quer: -24},
			{mesh: f, id: 'boot-2', s0: 3420, v: -0.075, quer: 24},
			{mesh: a, id: 'boot-3', s0: 1290, v: -0.07, quer: 20},
			{mesh: f, id: 'boot-4', s0: 560, v: 0.08, quer: -18},
			{mesh: a, id: 'boot-5', s0: 4350, v: 0.07, quer: -12},
		);
	}
	return flotte;
};

const STRASSEN: {p: V2[]; y: number; n: number}[] = [
	{p: [[1180, 92], [980, 104], [780, 112], [600, 133], [400, 160], [200, 142], [60, 110], [0, 88], [-100, 56], [-200, 16], [-300, -24], [-400, -64], [-470, -96], [-600, -172], [-780, -300]], y: EBENE.stadt + 0.8, n: 46},
	{p: [[-455, -91], [-331, -290]], y: 9.4, n: 9},
	{p: [[396, 162], [396, -118]], y: 10.2, n: 9},
	{p: [[768, 86], [728, -152]], y: 9.2, n: 10},
	{p: [[866, 74], [922, -172]], y: 10, n: 8},
	{p: [[-1226, -648], [-1026, -910]], y: 9.2, n: 12},
];

export type Leben = {dynamisch: Dynamisch[]; lichter: LichtPunkt[]};

export const leben = (o: {t: number; cam: WorldCam; boote?: number; verkehr?: number}): Leben => {
	const dynamisch: Dynamisch[] = [];
	const lichter: LichtPunkt[] = [];
	const cam = normalizeCam(o.cam);
	if ((o.boote ?? 1) > 0.01) {
		for (const s of holeFlotte()) {
			const {p, richtung} = flussPunkt(s.s0 + s.v * o.t, s.quer);
			const vor = flussPunkt(s.s0 + s.v * o.t + 30, s.quer).p;
			const w = Math.atan2(vor[1] - p[1], vor[0] - p[0]) + (s.v < 0 ? Math.PI : 0);
			void richtung;
			const c = Math.cos(w);
			const n = Math.sin(w);
			const y = 0.12 * Math.sin(o.t * 0.05 + s.s0);
			// Modell: x' = x·c − z·n, z' = x·n + z·c
			dynamisch.push({id: s.id, mesh: s.mesh, matrix: new Float32Array([c, 0, n, 0, 0, 1, 0, 0, -n, 0, c, 0, p[0], y, p[1], 1])});
			lichter.push({p: [p[0] + c * 12, 7, p[1] + n * 12], farbe: [1, 0.95, 0.85], groesse: 1.4, staerke: 0.7});
		}
	}
	const k = o.verkehr ?? 0.7;
	if (k > 0.01) {
		STRASSEN.forEach((st, si) => {
			const seg: number[] = [0];
			for (let i = 1; i < st.p.length; i++) seg.push(seg[i - 1] + Math.hypot(st.p[i][0] - st.p[i - 1][0], st.p[i][1] - st.p[i - 1][1]));
			const L = seg[seg.length - 1];
			for (let i = 0; i < st.n; i++) {
				const r = hash(si * 997 + i * 31);
				if (r > k + 0.15) continue;
				const dir = i % 2 ? 1 : -1;
				const v = (0.3 + 0.12 * hash(i * 7 + si)) * dir;
				const s = (((r * L * 7.3 + i * (L / st.n) + v * o.t) % L) + L) % L;
				let j = 1;
				while (j < seg.length - 1 && s > seg[j]) j++;
				const a = st.p[j - 1];
				const b = st.p[j];
				const u = (s - seg[j - 1]) / (seg[j] - seg[j - 1]);
				const dx = (b[0] - a[0]) / (seg[j] - seg[j - 1]);
				const dz = (b[1] - a[1]) / (seg[j] - seg[j - 1]);
				const q = 2.6 * dir;
				const p: V3 = [a[0] + (b[0] - a[0]) * u + dz * q, st.y, a[1] + (b[1] - a[1]) * u - dx * q];
				const zu = ((cam.x - p[0]) * dx + (cam.z - p[2]) * dz) * dir;
				const w = 0.5 + 0.5 * Math.tanh(zu / 60);
				const rand = Math.min(1, s / 40, (L - s) / 40);
				lichter.push({p, farbe: [1, 0.2 + 0.72 * w, 0.12 + 0.62 * w], groesse: 1.5, staerke: (0.55 + 0.5 * w) * rand});
			}
		});
	}
	return {dynamisch, lichter};
};

/* ------------------------------------------------------------------ Saisonale Elemente (standardmäßig AUS) */

/** Weihnachtsmarkt auf dem Römerberg und am Mainkai: Buden, Lichterketten, beleuchteter Baum. Nur auf ausdrücklichen Wunsch einer Folge. */
export const weihnachtsmarkt = (): {mesh: MeshData; punkte: LichtPunkt[]} => {
	const b = new MeshBuilder();
	const punkte: LichtPunkt[] = [];
	const G = EBENE.stadt;
	const dach = ['#8C3A36', '#3E6250', '#6A4A30', '#7A3448'];
	const bude = (c: V2, rot: number, k: number) => {
		b.prism(rechteck(c, 2.4, 1.6, rot), G, G + 2.4, {farbe: '#7A5B42', flut: 0.25, ohneKante: true}, null);
		const co = Math.cos(rot);
		const si = Math.sin(rot);
		const P = (x: number, y: number, z: number): V3 => [c[0] + x * co - z * si, G + y, c[1] + x * si + z * co];
		b.quad(P(-2.1, 0.9, -1.64), P(2.1, 0.9, -1.64), P(2.1, 2.2, -1.64), P(-2.1, 2.2, -1.64), licht('#FFC777', 0.85));
		for (const s of [-1, 1]) b.poly(s < 0 ? [P(-2.8, 2.3, -2.1), P(2.8, 2.3, -2.1), P(2.8, 3.7, 0), P(-2.8, 3.7, 0)] : [P(2.8, 2.3, 2.1), P(-2.8, 2.3, 2.1), P(-2.8, 3.7, 0), P(2.8, 3.7, 0)], {farbe: dach[k % 4], mat: MAT.dach, flut: 0.2});
		for (let i = 0; i <= 6; i++) punkte.push({p: P(-2.7 + i * 0.9, 2.3, -2.15), farbe: [1, 0.86, 0.56], groesse: 0.5, staerke: 0.55});
	};
	for (let i = 0; i < 14; i++) {
		const a = (i / 14) * Math.PI * 2;
		bude([-3 + Math.cos(a) * 21, 236 + Math.sin(a) * 17], a - Math.PI / 2 + Math.PI, i);
	}
	for (let i = 0; i < 18; i++) bude([70 + i * 7.4, 122 + i * 1.7], 0.23, i);
	// Baum (30 m)
	const c: V2 = [14, 222];
	const ring = (r: number, y: number) => Array.from({length: 14}, (_, i) => [c[0] + Math.cos((i / 14) * 6.283) * r, G + y, c[1] + Math.sin((i / 14) * 6.283) * r] as V3);
	for (let i = 0; i < 7; i++) b.ringe([ring(6.6 * (1 - i / 7.6), 2 + i * 3.7), ring(6.6 * (1 - (i + 1.7) / 8), 2 + (i + 1.35) * 3.7)], {farbe: tint('#3F6A48', 0.85 + 0.05 * i), flut: 0.25, ohneKante: true});
	for (let i = 0; i < 90; i++) {
		const t = hash(i * 3 + 1);
		const a = hash(i * 5 + 2) * 6.283;
		const r = 6.4 * (1 - t) + 0.3;
		punkte.push({p: [c[0] + Math.cos(a) * r, G + 2.5 + t * 26, c[1] + Math.sin(a) * r], farbe: i % 5 ? [1, 0.82, 0.48] : [1, 1, 1], groesse: 0.9, staerke: 0.8});
	}
	punkte.push({p: [c[0], G + 30.5, c[1]], farbe: [1, 0.92, 0.6], groesse: 3.4, staerke: 1.2});
	return {mesh: b.data(), punkte};
};
