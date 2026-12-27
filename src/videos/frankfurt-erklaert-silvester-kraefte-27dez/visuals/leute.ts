/** Abstrakte, gesichtslose Einsatzkräfte (Figurensystem aus #45) mit Helm, Reflexstreifen und Jacke – keine realen Personen, keine Abzeichen. */
import type {V3} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {type Kleidung, mensch, type Pose, stehen} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/mensch.ts';
import {kugel, L, RM, rohr} from './raum.ts';

const HAUT = ['#C98F68', '#8A5A3E', '#E3B28E', '#B47A54', '#DDA982'];
const kleid = (art: 'feuer' | 'rettung' | 'reinigung', i: number): Kleidung =>
	art === 'feuer' ? {haut: HAUT[i % 5], oben: '#27324F', hose: '#222B45', schuhe: '#14161D', haar: '#2B2024'} : art === 'rettung' ? {haut: HAUT[i % 5], oben: '#E8EF4A', hose: '#C9202C', schuhe: '#1B1E27', haar: ['#2B2024', '#7A4A2C', '#1D1718'][i % 3]} : {haut: HAUT[i % 5], oben: '#F07A12', hose: '#C65E08', schuhe: '#1B1E27', haar: '#2B2024', kappe: '#F07A12'};
/** Punkt der Figur in der Welt (Drehung wie `mensch`). */
const punkt = (x: number, z: number, p: Pose, q: V3): V3 => [x + q[0] * Math.cos(p.dreh) + q[2] * Math.sin(p.dreh), q[1], z - q[0] * Math.sin(p.dreh) + q[2] * Math.cos(p.dreh)];
export const kraft = (b: MeshBuilder, art: 'feuer' | 'rettung' | 'reinigung', x: number, z: number, i: number, pose: Pose) => {
	mensch(b, x, z, pose, kleid(art, i));
	const W = (q: V3) => punkt(x, z, pose, q);
	const reflex = L('#F6F3C8', RM.licht, 0.12);
	const m = (k: number): V3 => pose.becken.map((v, j) => v + (pose.brust[j] - v) * k) as V3;
	for (const [k, r] of [[0.52, 0.194], [0.9, 0.212]]) {
		const c = m(k);
		rohr(b, W([c[0], c[1] - 0.022, c[2]]), W([c[0], c[1] + 0.022, c[2]]), r, r, reflex, 18, false);
	}
	if (art === 'feuer') helm(b, W(pose.kopf), pose.dreh, 1);
};
/** Feuerwehrhelm mit Nackenschutz und Visier; `s` skaliert (Ausstellungsstück bzw. auf der Figur). */
export const helm = (b: MeshBuilder, c: V3, dreh: number, s: number) => {
	const P = (x: number, y: number, z: number): V3 => [c[0] + (x * Math.cos(dreh) + z * Math.sin(dreh)) * s, c[1] + y * s, c[2] + (-x * Math.sin(dreh) + z * Math.cos(dreh)) * s];
	const schale = L('#EEF2F8', RM.metall);
	kugel(b, P(0, 0.06, 0.012), 0.162 * s, schale, 26, 0.94);
	rohr(b, P(0, 0.015, 0.01), P(0, 0.045, 0.01), 0.182 * s, 0.168 * s, L('#DDE3EE', RM.metall), 26);
	b.balken(P(0, 0.2, 0.13), P(0, 0.228, 0), 0.05 * s, 0.03 * s, L('#D01A24', RM.metall));
	b.balken(P(0, 0.228, 0), P(0, 0.19, -0.14), 0.05 * s, 0.03 * s, L('#D01A24', RM.metall));
	// Visier (hochgeklappt), Reflexband, Lampe
	for (let i = -4; i < 4; i++) {
		const q = (k: number, y: number, r: number) => P(Math.sin((k / 4) * 1.15) * r, y, -Math.cos((k / 4) * 1.15) * r + 0.012);
		b.quad(q(i, 0.055, 0.19), q(i + 1, 0.055, 0.19), q(i + 1, 0.135, 0.178), q(i, 0.135, 0.178), L('#C08A2A', RM.metall));
	}
	for (const v of [-1, 1]) b.balken(P(v * 0.172, 0.075, -0.05), P(v * 0.172, 0.075, 0.09), 0.012 * s, 0.035 * s, L('#F3E93A', RM.licht, 0.2));
	rohr(b, P(0.185, 0.04, -0.1), P(0.185, 0.04, 0.0), 0.022 * s, 0.022 * s, L('#22283A', RM.metall), 10);
	// Nackentuch
	rohr(b, P(0, -0.09, 0.055), P(0, 0.02, 0.035), 0.165 * s, 0.158 * s, L('#1E2740', RM.matt), 20, false);
};
export const haltung = (t: number, i: number, dreh: number): Pose => stehen(t, i, dreh);
