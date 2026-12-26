import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import type {FullCam} from '../../../world';
import {klemm, mix, type Obj, type V3, werkbank} from '../../frankfurt-erklaert-genz-zukunftsforum-23dez/visuals/Welt3D';
import {FARBE} from '../data/fakten';

/**
 * Werkstatt #43 – eine zusammenhängende Modellwelt für die praktische Hilfe: Schaufenster als Reparaturmodell (Rahmen, Glas, Befestigung, Rechnung,
 * Versicherung) → Schreibtisch mit drei Unterlagengruppen. Eine Kamera (`PFADE.werk`), alles deterministisch. Beispielhafte Reparatur: kein echter
 * Schaden, keine Entstehung, keine Beträge, keine Namen, keine Prozentaufteilung.
 */
export const WerkDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<linearGradient id="h43glas" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#CFEBFF" stopOpacity="0.5" />
				<stop offset="0.45" stopColor="#8FC4F0" stopOpacity="0.14" />
				<stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0.34" />
				<stop offset="1" stopColor="#7FB4E8" stopOpacity="0.2" />
			</linearGradient>
			<linearGradient id="h43wand" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#FFE2AE" />
				<stop offset="1" stopColor="#C98F55" />
			</linearGradient>
			<linearGradient id="h43tisch" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#1C2852" />
				<stop offset="1" stopColor="#2E3F78" />
			</linearGradient>
			<radialGradient id="h43warm">
				<stop offset="0" stopColor="#FFC46B" stopOpacity="0.42" />
				<stop offset="1" stopColor="#FFC46B" stopOpacity="0" />
			</radialGradient>
		</defs>
	</svg>
);

export const TISCH_X = 12;
const TY = 0.8;
/** Bildpunkte für 2D-Beschriftungen. */
export const WERK_PUNKT = {
	glas: [0, 3.5, 0] as V3,
	rechnung: [3.35, 2.5, -0.6] as V3,
	fotos: [TISCH_X - 2.15, TY, 0.1] as V3,
	belege: [TISCH_X, TY, 0.1] as V3,
	brief: [TISCH_X + 2.15, TY, 0.1] as V3,
};
const WARE = ['#D96C5F', '#6FB7C9', '#E8B65A', '#7C8FD0', '#8FBF86', '#D9D3C5', '#B77FB0'];

/** Risslinien der beschädigten Scheibe (vereinfachte Illustration) in Scheibenkoordinaten u 0–1, v 0–1. */
const MITTE: [number, number] = [0.62, 0.58];
const RISSE = new Array(13).fill(0).map((_, i) => {
	const a = (i / 13) * Math.PI * 2 + random(`h43r${i}`) * 0.3;
	const p: [number, number][] = [MITTE];
	for (let k = 1; k <= 4; k++) {
		const r = k * (0.12 + 0.05 * random(`h43l${i}${k}`));
		const b = a + (random(`h43b${i}${k}`) - 0.5) * 0.45;
		p.push([klemm(MITTE[0] + Math.cos(b) * r), klemm(MITTE[1] + Math.sin(b) * r * 1.2)]);
	}
	return p;
});

export type WerkstattProps = {
	cam: FullCam;
	t: number;
	/** 0–1 beschädigte Scheibe herausgehoben · neue Scheibe eingesetzt · Befestigung · Rechnung + Versicherung */
	alt: number;
	neu: number;
	halter: number;
	rechnung: number;
	/** 0–1 je Unterlagengruppe */
	gruppen: [number, number, number];
};

export const Werkstatt: React.FC<WerkstattProps> = ({cam, t, alt, neu, halter, rechnung, gruppen}) => {
	const w = werkbank(cam);
	const o: (Obj | null)[] = [];
	const n = (x: Obj | null) => o.push(x);
	const fenster = cam.x < 9.5;
	const tisch = cam.x > 1.2;
	// Boden: feines Raster, warmer Schein unter dem Modell
	for (let x = -8; x <= 20; x += 1) n(w.linie(`bx${x}`, [x, -0.3, -4], [x, -0.3, 9], withAlpha('#8FB0F0', 0.1), 0.006, {min: 1}));
	for (let z = -4; z <= 9; z += 1) for (let x = -8; x < 20; x += 7) n(w.linie(`bz${z}-${x}`, [x, -0.3, z], [x + 7, -0.3, z], withAlpha('#8FB0F0', 0.1), 0.006, {min: 1}));
	if (fenster) {
		n(w.scheibe('sch', 0, 0.6, -0.29, 4.6, 'url(#h43warm)'));
		n(w.sockel('so', 0, 0.7, 2.9, -0.28, 0, '#33437A', {top: '#3E5190', kante: withAlpha(FARBE.hilfe, 0.9)}));
		// Innenraum hinter dem Fenster: Rückwand, Seiten, Boden, Lichtleiste, Regale mit Ware
		const [x0, x1, y0, y1, zi] = [-1.8, 1.8, 0.12, 3.2, 1.75];
		n(w.poly('ri', [[x0, y0, zi], [x1, y0, zi], [x1, y1, zi], [x0, y1, zi]], 'url(#h43wand)'));
		n(w.poly('rl', [[x0, y0, 0], [x0, y0, zi], [x0, y1, zi], [x0, y1, 0]], '#B98450'));
		n(w.poly('rr', [[x1, y0, zi], [x1, y0, 0], [x1, y1, 0], [x1, y1, zi]], '#A97743'));
		n(w.poly('rb', [[x0, y0, 0], [x1, y0, 0], [x1, y0, zi], [x0, y0, zi]], '#8D6239'));
		n(w.poly('rd', [[x0, y1, zi], [x1, y1, zi], [x1, y1, 0], [x0, y1, 0]], '#F1D9AE'));
		n(w.box('ll', {x: 0, z: 0.9, bx: 2.9, bz: 0.1, y0: 3.08, y1: 3.14}, '#FFF3D6', {glow: 1}));
		for (let r = 0; r < 3; r++) {
			const h = 0.72 + r * 0.78;
			n(w.box(`rg${r}`, {x: 0, z: 1.52, bx: 3.3, bz: 0.4, y0: h - 0.06, y1: h}, '#7B5636'));
			for (let k = 0; k < 9; k++) {
				const hh = 0.22 + 0.3 * random(`h43w${r}${k}`);
				n(w.box(`wa${r}${k}`, {x: -1.42 + k * 0.355, z: 1.46, bx: 0.24, bz: 0.24, y0: h, y1: h + hh}, WARE[Math.floor(random(`h43c${r}${k}`) * 7)]));
			}
		}
		n(w.box('po1', {x: -0.85, z: 0.75, bx: 0.7, bz: 0.55, y0: 0.12, y1: 0.62}, '#EFE6D6'));
		n(w.box('po2', {x: 0.75, z: 0.8, bx: 0.8, bz: 0.55, y0: 0.12, y1: 0.42}, '#EFE6D6'));
		n(w.box('wa1', {x: -0.85, z: 0.75, bx: 0.34, bz: 0.26, y0: 0.62, y1: 1.02}, '#6FB7C9'));
		n(w.box('wa2', {x: 0.62, z: 0.8, bx: 0.26, bz: 0.26, y0: 0.42, y1: 0.98}, '#D96C5F'));
		n(w.box('wa3', {x: 0.98, z: 0.8, bx: 0.22, bz: 0.22, y0: 0.42, y1: 0.76}, '#E8B65A'));
		// Neue Scheibe gleitet von rechts vor den Rahmen und rastet ein
		const glas = (k: string, dx: number, dz: number, rot: number, op: number, risse: boolean) => {
			if (op <= 0.01) return;
			const [gx0, gx1, gy0, gy1] = [-1.62, 1.62, 0.36, 3.02];
			const c = Math.cos(rot);
			const s = Math.sin(rot);
			const p = (u: number, v: number, d = 0): V3 => {
				const lx = mix(gx0, gx1, u);
				return [lx * c + dx - d * s, mix(gy0, gy1, v), lx * s + dz + d * c];
			};
			n(w.poly(`${k}k`, [p(1, 0), p(1, 0, 0.06), p(1, 1, 0.06), p(1, 1)], withAlpha('#BFE6FF', 0.75 * op)));
			n(w.poly(`${k}g`, [p(0, 0), p(1, 0), p(1, 1), p(0, 1)], risse ? withAlpha('#9FC4E8', 0.26) : 'url(#h43glas)', {stroke: withAlpha('#E6F6FF', 0.95), sw: 2.6, opacity: op}));
			if (risse) {
				RISSE.forEach((r, i) => {
					for (let q = 0; q < r.length - 1; q++) n(w.linie(`${k}r${i}${q}`, p(...r[q]), p(...r[q + 1]), withAlpha('#FFFFFF', 0.95 * op), 0.011 - q * 0.0018, {min: 1.4}));
				});
				for (let ring = 1; ring < 4; ring++) for (let i = 0; i < RISSE.length; i++) if (random(`h43q${ring}${i}`) > 0.24) n(w.linie(`${k}q${ring}${i}`, p(...RISSE[i][ring]), p(...RISSE[(i + 1) % RISSE.length][ring]), withAlpha('#EAF6FF', 0.7 * op), 0.006, {min: 1.1}));
			} else {
				const g = ((t % 90) / 90) * 1.5 - 0.25;
				if (g > 0 && g < 0.92) n(w.poly(`${k}gl`, [p(g, 0), p(Math.min(1, g + 0.09), 0), p(Math.min(1, g + 0.2), 1), p(Math.min(1, g + 0.11), 1)], withAlpha('#FFFFFF', 0.24 * op)));
			}
		};
		// Rahmen (Aluminium): hinten Laibung, vorn Profile
		const ALU = '#AEBBD0';
		const rahmen = () => {
			n(w.box('fr-u', {x: 0, z: -0.02, bx: 3.76, bz: 0.26, y0: 0.08, y1: 0.36}, ALU, {stroke: withAlpha('#FFFFFF', 0.35), sw: 1}));
			n(w.box('fr-o', {x: 0, z: -0.02, bx: 3.76, bz: 0.26, y0: 3.02, y1: 3.3}, ALU, {stroke: withAlpha('#FFFFFF', 0.35), sw: 1}));
			n(w.box('fr-l', {x: -1.75, z: -0.02, bx: 0.26, bz: 0.26, y0: 0.36, y1: 3.02}, ALU, {stroke: withAlpha('#FFFFFF', 0.35), sw: 1}));
			n(w.box('fr-r', {x: 1.75, z: -0.02, bx: 0.26, bz: 0.26, y0: 0.36, y1: 3.02}, ALU, {stroke: withAlpha('#FFFFFF', 0.35), sw: 1}));
			n(w.box('sb', {x: 0, z: -0.02, bx: 3.76, bz: 0.34, y0: 3.3, y1: 3.82}, '#22315F', {stroke: withAlpha(FARBE.hilfe, 0.7), sw: 1.6}));
			n(w.poly('sbl', [[-1.5, 3.47, -0.2], [1.5, 3.47, -0.2], [1.5, 3.65, -0.2], [-1.5, 3.65, -0.2]], withAlpha(FARBE.hilfe, 0.55)));
		};
		if (neu >= 0.98) glas('ng', 0, -0.03, 0, 1, false);
		rahmen();
		if (neu > 0.01 && neu < 0.98) glas('ng', mix(4.6, 0, neu), mix(-1.5, -0.03, Math.max(0, neu * 2 - 1)), mix(-0.5, 0, neu), Math.min(1, neu * 3), false);
		if (alt < 0.99) glas('ag', mix(0, -3.6, Math.max(0, alt * 1.5 - 0.5)), mix(-0.1, -1.7, Math.min(1, alt * 2)), mix(0, 0.55, Math.max(0, alt * 1.4 - 0.4)), 1 - Math.max(0, alt * 2.4 - 1.4), true);
		// Befestigung: vier Glashalter
		if (halter > 0.01) for (const [i, [hx, hy]] of ([[-1.6, 0.42], [1.6, 0.42], [-1.6, 2.96], [1.6, 2.96]] as const).entries()) n(w.box(`ha${i}`, {x: hx, z: mix(-1.1, -0.2, halter), bx: 0.24, bz: 0.12, y0: hy - 0.1, y1: hy + 0.1}, '#FFD27A', {opacity: Math.min(1, halter * 2)}));
		// Rechnung und zwei gleich große Blöcke (keine Aufteilung in Prozent)
		if (rechnung > 0.01) {
			const r = rechnung;
			const hub = (1 - r) * -1.1;
			const doc = (k: string, a: number, b2: number, c2: number, d2: number, z: number, f: string, st?: string) => n(w.poly(k, [[2.55 + a, 1.12 + c2 + hub, -0.7 + z], [2.55 + b2, 1.12 + c2 + hub, -0.7 + z], [2.55 + b2, 1.12 + d2 + hub, -0.55 + z], [2.55 + a, 1.12 + d2 + hub, -0.55 + z]], f, {stroke: st, sw: 1.6, opacity: r}));
			n(w.sockel('rs', 3.35, -0.4, 1.35, -0.28, -0.08, '#33437A', {top: '#3E5190', kante: withAlpha(FARBE.info, 0.9)}));
			doc('re0', 0.06, 1.66, -0.06, 2.04, 0.05, 'rgba(3,6,20,0.45)');
			doc('re1', 0, 1.6, 0, 2.1, 0, '#F3F6FF', '#FFFFFF');
			doc('re2', 0.16, 0.9, 1.78, 1.92, -0.005, '#7C93CC');
			for (let i = 0; i < 5; i++) {
				doc(`rz${i}`, 0.16, 0.16 + 0.7 * (0.7 + 0.3 * random(`h43rz${i}`)), 1.42 - i * 0.2, 1.51 - i * 0.2, -0.005, '#B7C4E2');
				doc(`rb${i}`, 1.16, 1.44, 1.42 - i * 0.2, 1.51 - i * 0.2, -0.005, '#D5DDF0');
			}
			doc('rsu', 0.9, 1.44, 0.2, 0.36, -0.005, withAlpha(FARBE.hilfe, 0.95));
			n(w.box('b1', {x: 2.98, z: -0.62, bx: 0.7, bz: 0.62, y0: -0.08, y1: mix(-0.08, 0.86, r)}, '#3FBFAE', {stroke: '#CFFBF3', sw: 1.6}));
			n(w.box('b2', {x: 3.78, z: -0.62, bx: 0.7, bz: 0.62, y0: -0.08, y1: mix(-0.08, 0.86, r)}, '#E0A04A', {stroke: '#FFEBC4', sw: 1.6}));
		}
	}
	if (tisch) {
		const X = TISCH_X;
		n(w.box('ti', {x: X, z: 0.5, bx: 8.6, bz: 5.4, y0: TY - 0.14, y1: TY - 0.02}, '#2A3868', {top: 'url(#h43tisch)', stroke: withAlpha('#A9C4F5', 0.8), sw: 2.4}));
		// liegendes Blatt: Mitte, Maße, Drehung, Höhe
		const blatt = (k: string, x: number, z: number, bw: number, bh: number, rot: number, h: number, f: string, op = 1, st = 'rgba(255,255,255,0.9)') => {
			const c = Math.cos(rot);
			const s = Math.sin(rot);
			const p = (u: number, v: number, y = 0): V3 => [x + u * bw * 0.5 * c - v * bh * 0.5 * s, TY + h + y, z + u * bw * 0.5 * s + v * bh * 0.5 * c];
			n(w.poly(`${k}s`, [p(-1, -1.04, -0.01), p(1.04, -1.04, -0.01), p(1.04, 0.98, -0.01), p(-1, 0.98, -0.01)], 'rgba(4,8,26,0.42)', {opacity: op}));
			n(w.poly(k, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], f, {stroke: st, sw: 1.4, opacity: op}));
			return (a: number, b: number, c2: number, d: number, f2: string, key: string) => n(w.poly(`${k}${key}`, [p(a, c2, 0.003), p(b, c2, 0.003), p(b, d, 0.003), p(a, d, 0.003)], f2, {opacity: op}));
		};
		const fall = (g: number, i: number) => klemm(g * 1.9 - i * 0.22);
		// 1 Schadensfotos: neutrale Schaufenster-Illustration
		[[-2.45, 1.02, -0.13], [-1.85, 0.42, 0.1], [-2.3, -0.42, -0.05]].forEach(([dx, z, r], i) => {
			const f = fall(gruppen[0], i);
			if (f <= 0.01) return;
			const q = blatt(`fo${i}`, X + dx, z, 1.36, 1.02, r, 0.01 + i * 0.03 + (1 - f) * 1.4, '#F6F8FF', Math.min(1, f * 1.6));
			q(-0.9, 0.9, -0.84, 0.86, '#27386F', 'a');
			q(-0.72, 0.72, -0.62, 0.42, '#F3C98A', 'b');
			q(-0.72, -0.02, -0.62, 0.42, '#9CC8E8', 'c');
			q(0.04, 0.72, -0.62, 0.42, '#C5DDF0', 'd');
			q(-0.8, 0.8, 0.46, 0.68, '#FFC46B', 'e');
			if (i !== 1) {
				q(0.24, 0.29, -0.4, 0.3, '#FFFFFF', 'f');
				q(0.1, 0.62, -0.08, -0.03, '#FFFFFF', 'g');
			}
		});
		// 2 Rechnungen und Belege
		[[0.16, 0.62, 0.09], [-0.12, 0.36, -0.07], [0.04, 0.2, 0.02]].forEach(([dx, z, r], i) => {
			const f = fall(gruppen[1], i);
			if (f <= 0.01) return;
			const q = blatt(`be${i}`, X + dx, z, 1.42, 2.02, r, 0.01 + i * 0.035 + (1 - f) * 1.4, i === 2 ? '#F6F8FF' : '#D3DCF2', Math.min(1, f * 1.6));
			if (i < 2) return;
			q(-0.8, 0.1, 0.72, 0.84, '#7C93CC', 'k');
			for (let k = 0; k < 6; k++) {
				q(-0.8, -0.8 + 1.0 * (0.7 + 0.3 * random(`h43bz${k}`)), 0.44 - k * 0.17, 0.51 - k * 0.17, '#B7C4E2', `z${k}`);
				q(0.48, 0.8, 0.44 - k * 0.17, 0.51 - k * 0.17, '#D5DDF0', `y${k}`);
			}
			q(0.2, 0.8, -0.78, -0.64, FARBE.hilfe, 's');
		});
		// 3 Schreiben der Versicherung: Umschlag und Brief mit Schutzschild
		{
			const f = fall(gruppen[2], 0);
			if (f > 0.01) {
				const b = blatt('br', X + 2.25, 0.86, 1.5, 1.5, -0.06, 0.02 + (1 - f) * 1.4, '#F6F8FF', Math.min(1, f * 1.6));
				b(-0.78, 0.2, 0.62, 0.78, '#4FB9AB', 'k');
				for (let k = 0; k < 4; k++) b(-0.78, 0.78 - 0.3 * random(`h43br${k}`), 0.32 - k * 0.2, 0.42 - k * 0.2, '#B7C4E2', `z${k}`);
				const f2 = fall(gruppen[2], 1);
				if (f2 > 0.01) {
					const u = blatt('um', X + 2.15, -0.2, 1.74, 1.06, 0.08, 0.06 + (1 - f2) * 1.4, '#DCE6FA', Math.min(1, f2 * 1.6));
					u(-0.98, 0.98, 0.9, 0.96, '#A9BCE4', 'k');
					u(0.62, 0.86, 0.3, 0.72, '#4FB9AB', 'm');
					u(-0.6, 0.2, -0.2, -0.08, '#A9BCE4', 'a');
					u(-0.6, 0.02, -0.46, -0.34, '#A9BCE4', 'b');
				}
			}
		}
	}
	return (
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#060A1C 0%, #0D1536 40%, #16204C 60%, #080D26 100%)'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<ellipse cx={540} cy={940} rx={720} ry={480} fill="url(#h43warm)" opacity={0.36} />
				{o.map((x) => x?.node ?? null)}
			</svg>
		</div>
	);
};
