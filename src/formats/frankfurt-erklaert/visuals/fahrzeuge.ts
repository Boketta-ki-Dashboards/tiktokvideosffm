/**
 * Stilisierte 3D-Einsatz- und Kommunalfahrzeuge (Löschfahrzeug, Rettungswagen, Kehrmaschine) – eigene Modelle, wiederverwendbar in lokalen 3D-Räumen und
 * in Frankfurt World 2.0 (`zusatz`). Keine Kennzeichen, keine Logos, kein Nachbau eines bestimmten Fahrzeugs; im Bild immer „ILLUSTRATION“.
 * Maße in Metern, Front nach −z, Räder auf y = 0. Aufliegende Teile stehen mindestens 0,02 m vor (kein Z-Fighting).
 */
import {add, cross, mul, norm, sub, type V3} from '../../../world/math.ts';
import type {Look, MeshBuilder} from '../../../world/mesh.ts';
import {zahl3d} from './ziffern3d.ts';

/** Oberflächen je Umgebung: matt, metall (Lack, Glas, Chrom), licht (leuchtend, k 0–1). */
export type Oberflaeche = (farbe: string, art: 'matt' | 'metall' | 'licht', k?: number) => Look;

type V2 = [number, number];
const box = (b: MeshBuilder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, l: Look) => {
	b.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], l);
	b.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], l);
	b.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], l);
	b.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], l);
	b.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], l);
	b.quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], l);
};
/** Rundstab von a nach c. */
const stab = (b: MeshBuilder, a: V3, c: V3, r0: number, r1: number, l: Look, n = 14, deckel = true) => {
	const d = norm(sub(c, a));
	const s = norm(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d));
	const t = cross(d, s);
	const base = b.n;
	for (let i = 0; i <= n; i++) {
		const w = (i / n) * Math.PI * 2;
		const nn = add(mul(s, Math.cos(w)), mul(t, Math.sin(w)));
		b.vert(add(a, mul(nn, r0)), nn, l, i * 0.1, 0);
		b.vert(add(c, mul(nn, r1)), nn, l, i * 0.1, 1);
	}
	for (let i = 0; i < n; i++) b.idx.push(base + i * 2, base + i * 2 + 2, base + i * 2 + 3, base + i * 2, base + i * 2 + 3, base + i * 2 + 1);
	if (!deckel) return;
	for (const [m, r, nn] of [[a, r0, mul(d, -1)], [c, r1, d]] as [V3, number, V3][]) {
		const k = b.vert(m, nn, l);
		for (let i = 0; i <= n; i++) b.vert(add(m, add(mul(s, Math.cos((i / n) * Math.PI * 2) * r), mul(t, Math.sin((i / n) * Math.PI * 2) * r))), nn, l);
		for (let i = 1; i <= n; i++) b.idx.push(k, k + i, k + i + 1);
	}
};
/** Karosserie aus einem Seitenprofil (z, y), entlang x ausgezogen; `ein` zieht die Dachkanten nach innen (weiche Silhouette). */
const profil = (b: MeshBuilder, p: V2[], x: number, l: Look, ein = 0, yEin = 99) => {
	const X = (y: number) => x - (y > yEin ? ein : 0);
	for (const s of [-1, 1]) b.poly((s > 0 ? p : [...p].reverse()).map(([z, y]) => [s * X(y), y, z] as V3), l, [s, 0, 0]);
	p.forEach(([z0, y0], i) => {
		const [z1, y1] = p[(i + 1) % p.length];
		b.quad([-X(y0), y0, z0], [X(y0), y0, z0], [X(y1), y1, z1], [-X(y1), y1, z1], l);
	});
};
/** Rad mit mehrteiliger Felge; `w` Drehwinkel. */
const rad = (b: MeshBuilder, S: Oberflaeche, x: number, z: number, r: number, breite: number, w: number, felge = '#C9D0DC') => {
	const s = Math.sign(x);
	const a = x - (s * breite) / 2;
	const c = x + (s * breite) / 2;
	stab(b, [a, r, z], [c, r, z], r, r, S('#14161D', 'matt'), 28);
	stab(b, [c - s * 0.02, r, z], [c + s * 0.03, r, z], r * 0.95, r * 0.8, S('#22252F', 'matt'), 28);
	stab(b, [c, r, z], [c + s * 0.055, r, z], r * 0.62, r * 0.56, S(felge, 'metall'), 24);
	stab(b, [c + s * 0.03, r, z], [c + s * 0.085, r, z], r * 0.4, r * 0.3, S('#5B6476', 'metall'), 20);
	stab(b, [c + s * 0.05, r, z], [c + s * 0.12, r, z], r * 0.17, r * 0.13, S('#E3E8F0', 'metall'), 14);
	for (let i = 0; i < 8; i++) {
		const q = w + (i / 8) * Math.PI * 2;
		stab(b, [c + s * 0.04, r + Math.sin(q) * r * 0.5, z + Math.cos(q) * r * 0.5], [c + s * 0.082, r + Math.sin(q) * r * 0.5, z + Math.cos(q) * r * 0.5], r * 0.055, r * 0.05, S('#39404F', 'metall'), 6);
	}
};
/** Dunkler Radkasten als Halbring auf der Seitenwand. */
const radkasten = (b: MeshBuilder, S: Oberflaeche, x: number, z: number, y: number, r: number, l = S('#1B1E27', 'matt')) => {
	const n = 18;
	const s = Math.sign(x);
	const mitte: V3 = [x, y, z];
	for (let i = 0; i < n; i++) {
		const [p, q] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI].map((w) => [x, y + Math.sin(w) * r, z + Math.cos(w) * r] as V3);
		b.quad(mitte, s > 0 ? q : p, s > 0 ? p : q, mitte, l);
		b.balken([x + s * 0.025, p[1], p[2]], [x + s * 0.025, q[1], q[2]], 0.07, 0.06, S('#2B303C', 'matt'), 4);
	}
};
const schrift = (b: MeshBuilder, text: string, x: number, y: number, z: number, h: number, l: Look) => {
	const s = Math.sign(x);
	// Lesbar von außen: rechte Seite läuft nach +z, linke nach −z
	zahl3d(b, text, h, 0.02, {front: l, seite: l}, (u, v, d) => [x + s * (0.045 - d), y + v, z + s * u]);
};
const blaulicht = (b: MeshBuilder, S: Oberflaeche, x: number, y: number, z: number, w: number, k: number) => {
	box(b, x - w / 2, x + w / 2, y, y + 0.05, z - 0.16, z + 0.16, S('#20242F', 'metall'));
	box(b, x - w / 2 + 0.03, x + w / 2 - 0.03, y + 0.03, y + 0.19, z - 0.12, z + 0.12, S('#2E7BFF', 'licht', 0.18 + 0.6 * k));
};

/** Löschfahrzeug (≈ 8,3 m). `blau` 0–1 Helligkeit der Lichtmodule (dezent, kein Blitzen), `licht` Scheinwerfer. */
export const feuerwehr = (b: MeshBuilder, S: Oberflaeche, o: {blau?: number; licht?: number; beschriftung?: boolean} = {}) => {
	const {blau = 0.5, licht = 0.6, beschriftung = true} = o;
	const rot = S('#D01A24', 'metall');
	const rotD = S('#A5121B', 'metall');
	const dunkel = S('#171A23', 'matt');
	const glas = S('#101B33', 'metall');
	const alu = S('#B9C2D0', 'metall');
	const reflex = S('#F4F0C2', 'licht', 0.1);
	const weiss = S('#F3F6FB', 'metall');
	// Rahmen, Tank, Trittbretter
	box(b, -0.95, 0.95, 0.48, 0.94, -3.9, 4.0, dunkel);
	for (const s of [-1, 1]) box(b, s > 0 ? 0.95 : -1.2, s > 0 ? 1.2 : -0.95, 0.46, 0.86, -1.7, 1.55, S('#2A2F3B', 'metall'));
	// Fahrerhaus mit geneigter Frontscheibe
	profil(b, [[-1.42, 0.62], [-4.12, 0.62], [-4.2, 1.52], [-3.94, 2.78], [-3.74, 2.98], [-1.42, 2.98]], 1.23, rot, 0.07, 2.9);
	b.quad([-1.08, 1.6, -4.225], [1.08, 1.6, -4.225], [1.03, 2.66, -4.005], [-1.03, 2.66, -4.005], glas);
	box(b, -0.025, 0.025, 1.6, 2.6, -4.27, -4.0, dunkel);
	for (const s of [-1, 1]) {
		b.balken([s * 0.9, 1.63, -4.27], [s * 0.18, 1.74, -4.25], 0.035, 0.035, dunkel, 2);
		// Seitenfenster, Türen, Griffe
		const x = s * 1.255;
		const fenster = (z0: number, z1: number, y0: number, y1: number, l: Look) => (s > 0 ? b.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], l) : b.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], l));
		fenster(-3.74, -2.92, 1.7, 2.62, glas);
		fenster(-2.66, -1.62, 1.7, 2.62, glas);
		for (const z of [-3.88, -2.79, -1.5]) b.balken([x, 0.72, z], [x, 2.86, z], 0.022, 0.022, rotD, 4);
		for (const z of [-2.98, -1.72]) box(b, s > 0 ? 1.25 : -1.3, s > 0 ? 1.3 : -1.25, 1.44, 1.5, z - 0.12, z + 0.12, alu);
		// Spiegel
		b.balken([s * 1.22, 2.5, -4.0], [s * 1.52, 2.42, -4.18], 0.04, 0.04, dunkel, 4);
		box(b, s > 0 ? 1.44 : -1.64, s > 0 ? 1.64 : -1.44, 1.86, 2.44, -4.24, -4.12, dunkel);
		// Scheinwerfer
		box(b, s > 0 ? 0.74 : -1.12, s > 0 ? 1.12 : -0.74, 0.92, 1.14, -4.27, -4.1, S('#FFF3D2', 'licht', licht));
		box(b, s > 0 ? 0.74 : -1.12, s > 0 ? 1.12 : -0.74, 0.8, 0.88, -4.27, -4.1, S('#FF9C2E', 'licht', 0.12));
		// Frontblitzer
		box(b, s > 0 ? 0.42 : -0.6, s > 0 ? 0.6 : -0.42, 1.2, 1.28, -4.27, -4.1, S('#2E7BFF', 'licht', 0.15 + 0.45 * blau));
	}
	// Kühlergrill, Stoßfänger
	box(b, -0.62, 0.62, 0.92, 1.16, -4.245, -4.1, dunkel);
	for (let i = 0; i < 4; i++) box(b, -0.58, 0.58, 0.95 + i * 0.055, 0.97 + i * 0.055, -4.27, -4.2, alu);
	box(b, -1.26, 1.26, 0.42, 0.76, -4.36, -3.9, weiss);
	box(b, -1.28, 1.28, 0.52, 0.62, -4.385, -4.0, S('#D01A24', 'matt'));
	box(b, -1.1, 1.1, 1.36, 1.46, -4.245, -4.15, reflex);
	// Aufbau mit Rollläden
	box(b, -1.24, 1.24, 0.94, 3.08, -1.36, 4.05, rot);
	box(b, -1.27, 1.27, 3.02, 3.14, -1.38, 4.08, rotD);
	for (const s of [-1, 1]) {
		const S0 = (a: number, c: number): V2 => (s > 0 ? [a, c] : [-c, -a]);
		[[-1.12, 0.5], [0.62, 1.5], [3.05, 3.86]].forEach(([z0, z1]) => {
			const [x0, x1] = S0(1.2, 1.262);
			box(b, x0, x1, 1.06, 2.5, z0, z1, alu);
			const [r0, r1] = S0(1.2, 1.282);
			for (let y = 1.14; y < 2.48; y += 0.105) box(b, r0, r1, y, y + 0.018, z0 + 0.02, z1 - 0.02, S('#7E8899', 'metall'));
			const [g0, g1] = S0(1.2, 1.31);
			box(b, g0, g1, 1.1, 1.14, (z0 + z1) / 2 - 0.2, (z0 + z1) / 2 + 0.2, dunkel);
		});
		const [a0, a1] = S0(1.2, 1.262);
		box(b, a0, a1, 1.62, 2.5, 1.62, 2.93, alu);
		for (let y = 1.7; y < 2.48; y += 0.105) {
			const [r0, r1] = S0(1.2, 1.282);
			box(b, r0, r1, y, y + 0.018, 1.64, 2.91, S('#7E8899', 'metall'));
		}
		// Reflexstreifen und Schriftzug
		const [q0, q1] = S0(1.2, 1.275);
		box(b, q0, q1, 0.95, 1.03, -1.34, 1.45, reflex);
		box(b, q0, q1, 2.94, 3.0, -1.3, 4.0, reflex);
		if (beschriftung) schrift(b, 'FEUERWEHR', s * 1.24, 2.585, 1.4, 0.29, weiss);
		radkasten(b, S, s * 1.262, 2.28, 0.86, 0.66);
		radkasten(b, S, s * 1.262, -2.6, 0.78, 0.63);
		rad(b, S, s * 1.13, 2.28, 0.54, 0.34, 0.2);
		rad(b, S, s * 1.13, -2.6, 0.54, 0.34, 0.5);
		// Rückleuchten
		box(b, s > 0 ? 0.92 : -1.16, s > 0 ? 1.16 : -0.92, 1.1, 1.5, 4.0, 4.09, S('#FF3B3B', 'licht', 0.3));
	}
	// Dach: Lichtbalken, Leiter, Kasten, Lichtmast
	for (const s of [-1, 1]) blaulicht(b, S, s * 0.72, 2.97, -3.36, 0.72, blau);
	blaulicht(b, S, -0.86, 3.13, 3.72, 0.4, blau);
	blaulicht(b, S, 0.86, 3.13, 3.72, 0.4, blau);
	box(b, -0.98, -0.36, 3.13, 3.4, -0.9, 1.6, S('#8D97A8', 'metall'));
	for (const x of [0.28, 0.86]) b.balken([x, 3.36, -1.1], [x, 3.36, 3.3], 0.07, 0.09, alu, 4);
	for (let z = -0.95; z < 3.3; z += 0.36) b.balken([0.28, 3.36, z], [0.86, 3.36, z], 0.045, 0.045, alu, 4);
};

/** Rettungswagen (Kastenaufbau, ≈ 6,3 m), neutral beschriftet. */
export const rettungswagen = (b: MeshBuilder, S: Oberflaeche, o: {blau?: number; licht?: number; beschriftung?: boolean} = {}) => {
	const {blau = 0.5, licht = 0.6, beschriftung = true} = o;
	const weiss = S('#EEF2F8', 'metall');
	const rot = S('#DB2430', 'metall');
	const gelb = S('#E9F25A', 'licht', 0.08);
	const glas = S('#111D36', 'metall');
	const dunkel = S('#191C25', 'matt');
	const alu = S('#B9C2D0', 'metall');
	box(b, -0.82, 0.82, 0.36, 0.66, -2.8, 3.0, dunkel);
	// Kabine mit Motorhaube
	profil(b, [[-0.72, 0.42], [-3.14, 0.42], [-3.22, 0.86], [-3.08, 1.12], [-2.42, 1.36], [-1.62, 2.3], [-1.36, 2.42], [-0.72, 2.42]], 0.99, weiss, 0.09, 2.2);
	b.quad([-0.86, 1.43, -2.405], [0.86, 1.43, -2.405], [0.78, 2.2, -1.745], [-0.78, 2.2, -1.745], glas);
	for (const s of [-1, 1]) {
		const x = s * 1.012;
		const fl = (p: V2[], l: Look) => b.poly((s > 0 ? p : [...p].reverse()).map(([z, y]) => [x, y, z] as V3), l, [s, 0, 0]);
		fl([[-0.98, 1.42], [-2.12, 1.42], [-1.5, 2.18], [-0.98, 2.18]], glas);
		b.balken([x, 0.6, -0.86], [x, 2.3, -0.86], 0.02, 0.02, alu, 4);
		b.balken([x, 0.6, -2.2], [x, 1.36, -2.24], 0.02, 0.02, alu, 4);
		box(b, s > 0 ? 1.0 : -1.05, s > 0 ? 1.05 : -1.0, 1.2, 1.26, -1.22, -0.98, dunkel);
		b.balken([s * 0.98, 1.5, -1.98], [s * 1.22, 1.52, -2.06], 0.05, 0.05, dunkel, 4);
		box(b, s > 0 ? 1.14 : -1.36, s > 0 ? 1.36 : -1.14, 1.42, 1.8, -2.12, -2.0, dunkel);
		box(b, s > 0 ? 0.62 : -0.95, s > 0 ? 0.95 : -0.62, 0.86, 1.06, -3.25, -2.95, S('#FFF3D2', 'licht', licht));
		box(b, s > 0 ? 0.36 : -0.52, s > 0 ? 0.52 : -0.36, 0.92, 1.0, -3.27, -3.0, S('#2E7BFF', 'licht', 0.15 + 0.45 * blau));
		// Tagesleucht- und Rotstreifen Kabine
		box(b, s > 0 ? 0.97 : -1.018, s > 0 ? 1.018 : -0.97, 0.78, 1.0, -2.2, -0.74, rot);
	}
	box(b, -0.5, 0.5, 0.64, 0.84, -3.245, -3.1, dunkel);
	box(b, -1.0, 1.0, 0.36, 0.56, -3.3, -2.9, S('#3A404E', 'matt'));
	box(b, -0.7, 0.7, 1.09, 1.13, -3.12, -2.96, rot);
	// Kofferaufbau
	const K = 1.12;
	profil(b, [[-0.78, 0.5], [-0.78, 2.72], [-0.42, 3.04], [3.02, 3.04], [3.16, 2.9], [3.16, 0.5]].reverse() as V2[], K, weiss, 0.1, 2.95);
	blaulicht(b, S, -0.62, 2.86, -0.5, 0.74, blau);
	blaulicht(b, S, 0.62, 2.86, -0.5, 0.74, blau);
	box(b, -1.06, 1.06, 2.62, 2.8, -0.84, -0.7, rot);
	for (const s of [-1, 1]) {
		const B = (a: number, c: number): V2 => (s > 0 ? [a, c] : [-c, -a]);
		const [r0, r1] = B(1.08, K + 0.024);
		box(b, r0, r1, 0.82, 1.34, -0.74, 3.12, rot);
		const [g0, g1] = B(1.08, K + 0.044);
		for (let i = 0; i < 9; i++) box(b, g0, g1, 0.6, 0.76, -0.7 + i * 0.43, -0.5 + i * 0.43, gelb);
		box(b, g0, g1, 1.38, 1.44, -0.74, 3.12, gelb);
		// Seitentür, Fenster
		const [w0, w1] = B(1.08, K + 0.03);
		box(b, w0, w1, 1.72, 2.28, -0.42, 0.26, glas);
		box(b, w0, w1, 1.72, 2.28, 2.3, 2.86, glas);
		const X = s * (K + 0.012);
		for (const z of [-0.56, 0.4]) b.balken([X, 0.66, z], [X, 2.62, z], 0.02, 0.03, alu, 4);
		if (beschriftung) schrift(b, 'RETTUNGSDIENST', s * K, 2.42, 1.44, 0.235, rot);
		radkasten(b, S, s * (K + 0.066), 2.05, 0.6, 0.5);
		radkasten(b, S, s * 1.045, -2.1, 0.56, 0.47);
		rad(b, S, s * 1.06, 2.05, 0.4, 0.26, 0.3);
		rad(b, S, s * 0.94, -2.1, 0.4, 0.26, 0.7);
		box(b, s > 0 ? 0.84 : -1.06, s > 0 ? 1.06 : -0.84, 0.74, 1.3, 3.12, 3.2, S('#FF3B3B', 'licht', 0.3));
	}
};

/** Kompakte Kehrmaschine (≈ 4,6 m); `w` Raddrehung, `buerste` Drehwinkel der beiden Tellerbesen. */
export const kehrmaschine = (b: MeshBuilder, S: Oberflaeche, o: {w?: number; buerste?: number; warn?: number} = {}) => {
	const {w = 0, buerste = 0, warn = 0.5} = o;
	const orange = S('#F07A12', 'metall');
	const orangeD = S('#C65E08', 'metall');
	const dunkel = S('#1A1D26', 'matt');
	const glas = S('#152743', 'metall');
	const alu = S('#B9C2D0', 'metall');
	box(b, -0.62, 0.62, 0.38, 0.62, -1.9, 2.1, dunkel);
	// Kabine: große Panoramascheibe, runde Dachkante
	profil(b, [[-0.35, 0.5], [-1.92, 0.5], [-2.06, 0.86], [-1.94, 1.86], [-1.72, 2.12], [-0.35, 2.16]], 0.72, orange, 0.08, 2.0);
	b.quad([-0.63, 0.94, -2.085], [0.63, 0.94, -2.085], [0.58, 1.82, -1.975], [-0.58, 1.82, -1.975], glas);
	box(b, -0.7, 0.7, 2.1, 2.2, -1.8, -0.32, S('#F3F6FB', 'metall'));
	for (const s of [-1, 1]) {
		const x = s * 0.742;
		const fl = (p: V2[], l: Look) => b.poly((s > 0 ? p : [...p].reverse()).map(([z, y]) => [x, y, z] as V3), l, [s, 0, 0]);
		fl([[-0.52, 0.92], [-1.8, 0.92], [-1.74, 1.84], [-0.52, 1.88]], glas);
		b.balken([x, 0.56, -1.86], [x, 2.0, -1.8], 0.04, 0.04, orangeD, 4);
		box(b, s > 0 ? 0.3 : -0.56, s > 0 ? 0.56 : -0.3, 0.6, 0.76, -2.06, -1.8, S('#FFF3D2', 'licht', 0.75));
		b.balken([s * 0.7, 1.86, -1.86], [s * 0.98, 1.8, -2.0], 0.035, 0.035, dunkel, 4);
		box(b, s > 0 ? 0.9 : -1.06, s > 0 ? 1.06 : -0.9, 1.36, 1.8, -2.06, -1.97, dunkel);
		// Arm und Tellerbesen mit Borsten
		const bx = s * 0.82;
		const bz = -2.42;
		b.balken([s * 0.5, 0.5, -1.8], [bx, 0.46, bz], 0.09, 0.09, dunkel, 4);
		stab(b, [bx, 0.3, bz], [bx, 0.52, bz], 0.14, 0.12, alu, 14);
		stab(b, [bx, 0.22, bz], [bx, 0.31, bz], 0.36, 0.26, orangeD, 24);
		for (let i = 0; i < 30; i++) {
			const q = s * buerste + (i / 30) * Math.PI * 2;
			b.balken([bx + Math.cos(q) * 0.3, 0.24, bz + Math.sin(q) * 0.3], [bx + Math.cos(q + 0.16 * s) * 0.52, 0.025, bz + Math.sin(q + 0.16 * s) * 0.52], 0.045, 0.03, S(i % 3 ? '#3C4252' : '#5C6780', 'matt'), 4);
		}
		radkasten(b, S, s * 0.79, 1.3, 0.56, 0.47);
		radkasten(b, S, s * 0.742, -1.08, 0.52, 0.42);
		rad(b, S, s * 0.68, 1.3, 0.38, 0.24, w);
		rad(b, S, s * 0.64, -1.08, 0.36, 0.22, w);
	}
	// Sammelbehälter
	profil(b, [[2.2, 0.62], [-0.28, 0.62], [-0.28, 1.86], [0.05, 2.06], [1.95, 2.06], [2.26, 1.72]], 0.765, orange, 0.09, 1.95);
	for (const s of [-1, 1]) {
		const x = s * 0.785;
		b.balken([x, 1.0, -0.2], [x, 1.0, 2.14], 0.09, 0.03, S('#F4F0C2', 'licht', 0.1), 4);
		for (const z of [0.35, 1.05, 1.75]) b.balken([x, 1.12, z], [x, 1.9, z], 0.03, 0.03, orangeD, 4);
	}
	// Saugschacht, Ansaugrohr, Rundumleuchte
	box(b, -0.5, 0.5, 0.04, 0.34, -1.5, -0.9, dunkel);
	stab(b, [0.38, 0.4, -0.3], [0.38, 1.7, -0.32], 0.13, 0.13, dunkel, 14);
	stab(b, [-0.42, 2.18, -0.8], [-0.42, 2.26, -0.8], 0.1, 0.1, dunkel, 14);
	stab(b, [-0.42, 2.24, -0.8], [-0.42, 2.42, -0.8], 0.085, 0.07, S('#FFB42E', 'licht', 0.25 + 0.6 * warn), 14);
};
