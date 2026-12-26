/** Abstrakte, gesichtslose Figuren mit echten Gelenken (Zwei-Knochen-IK für Arme und Beine) – keine realen Personen. */
import {add, cross, dot, len, mul, norm, sub, type V3} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {kugel, L, RM, rohr} from './raum.ts';

export type Pose = {becken: V3; brust: V3; kopf: V3; haende: [V3, V3]; fuesse: [V3, V3]; dreh: number};
export type Kleidung = {haut: string; oben: string; hose: string; schuhe: string; haar: string; kappe?: string};
/** Mittelgelenk zwischen a und c (Längen l1, l2), Beugung in Richtung `nach`. */
const gelenk = (a: V3, c: V3, l1: number, l2: number, nach: V3): V3 => {
	const d = sub(c, a);
	const D = Math.min(l1 + l2 - 0.004, Math.max(0.05, len(d)));
	const e = norm(d);
	const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
	const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
	const q = norm(sub(nach, mul(e, dot(nach, e))));
	return add(add(a, mul(e, x)), mul(q, h));
};
/** Zeichnet eine 1,75-m-Figur an (x, z); `s` skaliert. */
export const mensch = (b: MeshBuilder, x: number, z: number, p: Pose, k: Kleidung, s = 1) => {
	const c = Math.cos(p.dreh);
	const n = Math.sin(p.dreh);
	const W = (q: V3): V3 => [x + (q[0] * c + q[2] * n) * s, q[1] * s, z + (-q[0] * n + q[2] * c) * s];
	const o = L(k.oben, RM.matt);
	const h = L(k.hose, RM.matt);
	const haut = L(k.haut, RM.matt);
	const achse = norm(sub(p.brust, p.becken));
	const quer = norm(cross(achse, [0, 0, 1]));
	const R = (r: number) => r * s;
	const glied = (a: V3, m: V3, e: V3, r0: number, r1: number, r2: number, l: ReturnType<typeof L>) => {
		rohr(b, W(a), W(m), R(r0), R(r1), l, 12, false);
		rohr(b, W(m), W(e), R(r1), R(r2), l, 12, false);
		kugel(b, W(a), R(r0), l, 10);
		kugel(b, W(m), R(r1 * 1.02), l, 10);
	};
	// Rumpf
	const taille = add(p.becken, mul(achse, 0.12));
	rohr(b, W(sub(p.becken, mul(achse, 0.07))), W(taille), R(0.155), R(0.15), h, 14);
	rohr(b, W(taille), W(add(p.brust, mul(achse, -0.02))), R(0.16), R(0.2), o, 16);
	rohr(b, W(add(p.brust, mul(achse, -0.02))), W(add(p.brust, mul(achse, 0.13))), R(0.2), R(0.1), o, 16);
	const hals = add(p.brust, mul(achse, 0.12));
	rohr(b, W(hals), W(p.kopf), R(0.06), R(0.06), haut, 10);
	kugel(b, W(p.kopf), R(0.118), haut, 14, 1.14);
	const ko = add(p.kopf, [0, 0.032, 0.012]);
	kugel(b, W(ko), R(0.128), L(k.kappe ?? k.haar, RM.matt), 14, 0.98);
	if (k.kappe) rohr(b, W(add(p.kopf, [0, 0.055, -0.08])), W(add(p.kopf, [0, 0.04, -0.21])), R(0.085), R(0.075), L(k.kappe, RM.matt), 12);
	for (const i of [0, 1] as const) {
		const v = i ? 1 : -1;
		const hu = add(p.becken, mul(quer, v * -0.1));
		const f = p.fuesse[i];
		const kn = gelenk(hu, add(f, [0, 0.09, 0]), 0.44, 0.44, [v * 0.35, 0, -1]);
		glied(hu, kn, add(f, [0, 0.09, 0]), 0.105, 0.085, 0.075, h);
		kugel(b, W(add(f, [0, 0.055, 0.02])), R(0.062), L(k.schuhe, RM.matt), 9);
		rohr(b, W(add(f, [0, 0.045, 0.03])), W(add(f, [v * 0.03, 0.04, -0.17])), R(0.06), R(0.048), L(k.schuhe, RM.matt), 10);
		const sch = add(add(p.brust, mul(achse, 0.045)), mul(quer, v * -0.215));
		const ha = p.haende[i];
		const el = gelenk(sch, ha, 0.29, 0.27, [v * 0.7, -0.5, 0.6]);
		glied(sch, el, ha, 0.076, 0.056, 0.045, o);
		kugel(b, W(ha), R(0.054), haut, 9);
	}
};
export const stehen = (t: number, i: number, dreh: number, geste = 0): Pose => {
	const w = Math.sin(t * 0.05 + i * 2);
	return {dreh, becken: [0.02 * w, 0.9, 0], brust: [0.03 * w, 1.33, -0.01], kopf: [0.035 * w, 1.62, -0.02], haende: [[-0.24, 0.86 + geste * (0.34 + 0.06 * w), -0.1 - 0.2 * geste], [0.24, 0.86, -0.08]], fuesse: [[-0.12, 0, 0], [0.13, 0, 0.04]]};
};
/** Hip-Hop-Grundbewegungen im Takt (18 Bilder = ein Schlag bei 100 BPM): 0 Seitschritt, 1 Armwelle mit Drehung, 2 Twostep mit tiefem Schwerpunkt. */
export const tanz = (t: number, art: number, dreh: number): Pose => {
	const w = (t / 36) * Math.PI * 2;
	const s = Math.sin(w);
	const c = Math.cos(w);
	const wipp = 0.5 - 0.5 * Math.cos(w * 2);
	if (art === 0) {
		const x = 0.2 * s;
		return {dreh: dreh + 0.18 * s, becken: [x, 0.86 - 0.07 * wipp, 0], brust: [x * 0.6, 1.28 - 0.06 * wipp, -0.05], kopf: [x * 0.8, 1.56 - 0.05 * wipp, -0.09], haende: [[-0.42 + 0.16 * c, 1.1 + 0.3 * s, -0.24], [0.42 + 0.16 * c, 1.1 - 0.3 * s, -0.24]], fuesse: [[-0.3 + 0.16 * Math.max(0, s), 0.1 * Math.max(0, c) * Math.max(0, s), 0], [0.3 + 0.16 * Math.min(0, s), 0.1 * Math.max(0, -c) * Math.max(0, -s), 0]]};
	}
	if (art === 1) {
		return {dreh: dreh + 0.5 * Math.sin(w / 2), becken: [0.05 * c, 0.87 - 0.05 * wipp, 0], brust: [-0.06 * s, 1.3 - 0.05 * wipp, -0.03], kopf: [-0.09 * s, 1.59 - 0.05 * wipp, -0.05], haende: [[-0.62, 1.42 + 0.24 * Math.sin(w), -0.06], [0.62, 1.42 + 0.24 * Math.sin(w + 2.1), -0.06]], fuesse: [[-0.24, 0.08 * Math.max(0, s), -0.05], [0.24, 0.08 * Math.max(0, -s), 0.06]]};
	}
	return {dreh: dreh - 0.24 * s, becken: [0.12 * c, 0.76 - 0.06 * wipp, 0.04], brust: [0.16 * c, 1.17 - 0.06 * wipp, -0.13], kopf: [0.14 * c, 1.43 - 0.05 * wipp, -0.22], haende: [[-0.36, 0.9 + 0.36 * wipp, -0.4], [0.3 + 0.1 * s, 1.5 - 0.3 * wipp, -0.24]], fuesse: [[-0.34, 0, -0.06 + 0.1 * s], [0.36, 0, -0.02 - 0.1 * s]]};
};
export const LOOKS: Kleidung[] = [
	{haut: '#C98F68', oben: '#E23A58', hose: '#2A3458', schuhe: '#F2F4FA', haar: '#2B2024', kappe: '#1C2444'},
	{haut: '#8A5A3E', oben: '#F2C14A', hose: '#4A5674', schuhe: '#E9EDF8', haar: '#1D1718'},
	{haut: '#E3B28E', oben: '#6F5BE0', hose: '#22293F', schuhe: '#FF8A4A', haar: '#7A4A2C'},
	{haut: '#B47A54', oben: '#3FA6C8', hose: '#5B4A44', schuhe: '#DDE3F2', haar: '#33262A'},
	{haut: '#DDA982', oben: '#5FAE6E', hose: '#3B4560', schuhe: '#F2F4FA', haar: '#4A2F22'},
];
