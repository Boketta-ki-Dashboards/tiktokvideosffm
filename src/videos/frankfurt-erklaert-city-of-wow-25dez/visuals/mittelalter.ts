/**
 * Welt „Handel & Messe“ – stilisierte mittelalterliche Handelsstadt (HISTORISCHE ILLUSTRATION, keine Rekonstruktion): Gasse mit Fachwerkhäusern,
 * Marktstände, Handkarren, am Ende der Main mit Lastschiff und Kran. Und der Fassadenwandel: Fachwerkfeld → Hochhausfassade.
 */
import {hash, lerp, smoothstep, type V3} from '../../../world/math.ts';
import {mixRgb, type MeshBuilder, tint} from '../../../world/mesh.ts';
import {einmal, fass, figur, kiste, kugel, L, netz, quader, rohr} from './bau.ts';
import {type RaumLicht, type RaumObjekt, RM, verschiebe} from './raum.ts';

const HOLZ = '#4B2D1B';
type Haus = {x: number; z: number; w: number; tief: number; etagen: number; putz: string; dach: string; laden: string; seite: 1 | -1; saat: number};
/** Haus mit Giebel zur Gasse; Front bei x, Tiefe von der Gasse weg. `seite` 1 = rechts der Gasse. */
const haus = (b: MeshBuilder, h: Haus) => {
	const s = h.seite;
	let y = 0;
	const f = (o: number) => h.x - s * o; // o = Vorsprung in die Gasse
	const eh = 3.1;
	const balken = (o: number, za: number, ya: number, zb: number, yb: number, d = 0.2) => {
		const x = f(o + 0.05);
		const l = Math.hypot(zb - za, yb - ya) || 1;
		const nz = (-(yb - ya) / l) * (d / 2);
		const ny = ((zb - za) / l) * (d / 2);
		const hl = L(HOLZ, RM.holz, 0, Math.floor(hash(h.saat + za * 13 + ya * 7) * 255));
		b.quad([x, ya - ny, za - nz], [x, yb - ny, zb - nz], [x, yb + ny, zb + nz], [x, ya + ny, za + nz], hl);
		// Kante für Tiefe
		b.quad([x, ya + ny, za + nz], [x, yb + ny, zb + nz], [f(o), yb + ny, zb + nz], [f(o), ya + ny, za + nz], hl);
		b.quad([x, ya - ny, za - nz], [x, yb - ny, zb - nz], [f(o), yb - ny, zb - nz], [f(o), ya - ny, za - nz], hl);
	};
	const fenster = (o: number, z0: number, z1: number, y0: number, y1: number, hell: number) => {
		const x = f(o + 0.02);
		b.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], hell > 0.45 ? L('#F2B45A', RM.licht, 0.12) : L('#2B2A30', RM.metall));
		const r = L('#E9DCC0', RM.holz);
		for (const [a, c, u, v] of [[z0 - 0.06, z1 + 0.06, y1, y1 + 0.08], [z0 - 0.1, z1 + 0.1, y0 - 0.1, y0], [(z0 + z1) / 2 - 0.03, (z0 + z1) / 2 + 0.03, y0, y1], [z0, z1, (y0 + y1) / 2 - 0.025, (y0 + y1) / 2 + 0.025]]) b.quad([x - s * 0.03, u, a], [x - s * 0.03, u, c], [x - s * 0.03, v, c], [x - s * 0.03, v, a], r);
		const w = (z1 - z0) * 0.5;
		for (const [a, c] of [[z0 - w - 0.05, z0 - 0.05], [z1 + 0.05, z1 + w + 0.05]]) { b.quad([f(o + 0.09), y0, a], [f(o + 0.09), y0, c], [f(o + 0.09), y1, c], [f(o + 0.09), y1, a], L(h.laden, RM.holz, 0, 90)); }
	};
	// Erdgeschoss: Bruchstein mit Tor und Fenster
	const z0 = h.z - h.w / 2;
	const z1 = h.z + h.w / 2;
	const koerper = (o: number, a: number, c: number, putz: string, m: 5 | 10) => quader(b, Math.min(f(o), h.x + s * h.tief), Math.max(f(o), h.x + s * h.tief), a, c, z0, z1, L(putz, m, 0, h.saat % 255), 'tu');
	koerper(0, 0, eh, '#B9A48A', 10);
	const tz = h.z + (hash(h.saat) > 0.5 ? 1 : -1) * h.w * 0.2;
	b.quad([f(0.03), 0, tz - 0.65], [f(0.03), 0, tz + 0.65], [f(0.03), 2.25, tz + 0.65], [f(0.03), 2.25, tz - 0.65], L('#5C3820', RM.holz, 0, 40));
	balken(0, tz - 0.75, 0, tz - 0.75, 2.4, 0.18);
	balken(0, tz + 0.75, 0, tz + 0.75, 2.4, 0.18);
	balken(0, tz - 0.9, 2.38, tz + 0.9, 2.38, 0.24);
	const fz = 2 * h.z - tz;
	fenster(0, fz - 0.45, fz + 0.45, 1.15, 2.15, hash(h.saat + 1));
	y = eh;
	let o = 0;
	const gh = 2.75;
	for (let e = 0; e < h.etagen; e++) {
		o += 0.38;
		koerper(o, y, y + gh, h.putz, 5);
		// Unterseite des Überstands und Knaggen
		b.quad([f(o), y, z0], [f(o), y, z1], [f(o - 0.38), y, z1], [f(o - 0.38), y, z0], L(HOLZ, RM.holz));
		const n = Math.max(3, Math.round(h.w / 1.35));
		for (let i = 0; i <= n; i++) {
			const z = lerp(z0 + 0.1, z1 - 0.1, i / n);
			balken(o, z, y + 0.1, z, y + gh - 0.1);
			b.balken([f(o - 0.38), y - 0.42, z], [f(o - 0.04), y - 0.02, z], 0.13, 0.13, L(HOLZ, RM.holz));
		}
		balken(o, z0, y + 0.13, z1, y + 0.13, 0.26);
		balken(o, z0, y + gh - 0.12, z1, y + gh - 0.12, 0.22);
		balken(o, z0, y + 0.98, z1, y + 0.98, 0.16);
		for (let i = 0; i < n; i++) {
			const a = lerp(z0 + 0.1, z1 - 0.1, i / n);
			const c = lerp(z0 + 0.1, z1 - 0.1, (i + 1) / n);
			const r = hash(h.saat + e * 17 + i * 5);
			if (i === 0 || i === n - 1) balken(o, i === 0 ? a : c, y + 0.2, i === 0 ? c : a, y + gh - 0.2, 0.18);
			else if (r > 0.3) fenster(o, a + 0.36, c - 0.36, y + 1.12, y + 2.2, hash(h.saat + e * 7 + i));
			if (r < 0.65) { balken(o, a, y + 0.2, c, y + 0.92, 0.13); balken(o, c, y + 0.2, a, y + 0.92, 0.13); }
		}
		y += gh;
	}
	// Giebel
	o += 0.3;
	const gi = h.w * 0.62;
	const x = f(o);
	b.poly([[x, y, z0], [x, y, z1], [x, y + gi, h.z]], L(h.putz, RM.putz, 0, h.saat % 255));
	balken(o, z0, y + 0.1, z1, y + 0.1, 0.26);
	balken(o, z0 + 0.1, y + 0.06, h.z, y + gi - 0.08, 0.24);
	balken(o, z1 - 0.1, y + 0.06, h.z, y + gi - 0.08, 0.24);
	balken(o, h.z, y, h.z, y + gi, 0.18);
	balken(o, z0 + h.w * 0.21, y + gi * 0.42, z1 - h.w * 0.21, y + gi * 0.42, 0.18);
	for (const q of [0.3, 0.7]) balken(o, lerp(z0, z1, q), y, lerp(z0, z1, q), y + gi * 0.58, 0.14);
	fenster(o, h.z - 0.95, h.z - 0.35, y + 0.7, y + 1.5, 0.9);
	fenster(o, h.z + 0.35, h.z + 0.95, y + 0.7, y + 1.5, 0.2);
	// Dachflächen mit Überstand
	const ue = 0.45;
	const xv = f(o + 0.42);
	const xh = h.x + s * (h.tief + 0.3);
	const fy = (ue / (h.w / 2)) * gi;
	b.quad([xv, y - fy, z0 - ue], [xh, y - fy, z0 - ue], [xh, y + gi + 0.12, h.z], [xv, y + gi + 0.12, h.z], L(h.dach, RM.ziegel, 0, h.saat % 255));
	b.quad([xh, y - fy, z1 + ue], [xv, y - fy, z1 + ue], [xv, y + gi + 0.12, h.z], [xh, y + gi + 0.12, h.z], L(h.dach, RM.ziegel, 0, h.saat % 255));
	b.balken([xv, y - fy, z0 - ue], [xv, y + gi + 0.1, h.z], 0.1, 0.26, L(HOLZ, RM.holz));
	b.balken([xv, y - fy, z1 + ue], [xv, y + gi + 0.1, h.z], 0.1, 0.26, L(HOLZ, RM.holz));
	quader(b, h.x + s * h.tief * 0.45 - 0.35, h.x + s * h.tief * 0.45 + 0.35, y + gi * 0.5, y + gi + 1.1, h.z + h.w * 0.16, h.z + h.w * 0.16 + 0.8, L('#8E5A44', RM.beton), 'u');
};

const stand = (b: MeshBuilder, x: number, z: number, farbe: string, seite: 1 | -1, art: number) => {
	const [w, t] = [1.7, 1.05];
	const pf = L('#7A5231', RM.holz, 0, 60);
	for (const dz of [-w, w]) for (const dx of [-t, t]) quader(b, x + dx - 0.055, x + dx + 0.055, 0, dx * seite > 0 ? 2.75 : 2.3, z + dz - 0.055, z + dz + 0.055, pf, 'tu');
	quader(b, x - t, x + t, 0.84, 0.94, z - w, z + w, L('#9A6A3E', RM.holz, 0, 30));
	const vx = x - seite * (t + 0.03);
	b.quad([vx, 0.12, z - w], [vx, 0.12, z + w], [vx, 0.86, z + w], [vx, 0.86, z - w], L(farbe, RM.stoff));
	// Dachtuch: Streifen laufen über die Breite
	b.quad([x - seite * (t + 0.35), 2.18, z - w - 0.15], [x - seite * (t + 0.35), 2.18, z + w + 0.15], [x + seite * t, 2.86, z + w + 0.15], [x + seite * t, 2.86, z - w - 0.15], L(farbe, RM.stoff));
	b.quad([x - seite * (t + 0.35), 1.94, z - w - 0.15], [x - seite * (t + 0.35), 1.94, z + w + 0.15], [x - seite * (t + 0.35), 2.18, z + w + 0.15], [x - seite * (t + 0.35), 2.18, z - w - 0.15], L(farbe, RM.stoff));
	if (art === 0) { kiste(b, x - 0.25 * seite, z - 1.0, 0.94, 0.86, '#C23B2C', 11); kiste(b, x - 0.25 * seite, z - 0.05, 0.94, 0.86, '#D98A2B', 21); kiste(b, x - 0.25 * seite, z + 0.92, 0.94, 0.86, '#6E9A3A', 31); }
	if (art === 1) for (const [i, c] of ['#A8324A', '#2F6F8F', '#D9A441', '#5E3F86', '#3F7A55', '#B9552F'].entries()) rohr(b, [x - 0.62, 1.07 + (i > 3 ? 0.25 : 0), z - 1.2 + (i % 4) * 0.62 + (i > 3 ? 0.31 : 0)], [x + 0.55, 1.07 + (i > 3 ? 0.25 : 0), z - 1.2 + (i % 4) * 0.62 + (i > 3 ? 0.31 : 0)], 0.135, 0.135, L(c, RM.karton, 0, i * 30), 12);
	if (art === 2) for (let i = 0; i < 7; i++) { const zz = z - 1.35 + i * 0.44; rohr(b, [x - 0.2, 0.94, zz], [x - 0.2, 1.2 + 0.1 * (i % 3), zz], 0.13, 0.09, L(i % 2 ? '#B9743C' : '#8C4A2C', RM.matt), 12); }
};
const rad = (b: MeshBuilder, x: number, y: number, z: number, r: number) => {
	const h = L('#5A3820', RM.holz);
	const n = 16;
	for (let i = 0; i < n; i++) {
		const [a, c] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
		b.balken([x, y + Math.sin(a) * r, z + Math.cos(a) * r], [x, y + Math.sin(c) * r, z + Math.cos(c) * r], 0.09, 0.09, h);
		if (i % 2 === 0) b.balken([x, y, z], [x, y + Math.sin(a) * r, z + Math.cos(a) * r], 0.05, 0.05, h);
	}
};

const stadt = einmal(() =>
	netz((b) => {
		b.quad([-60, 0, -40], [60, 0, -40], [60, 0, 64], [-60, 0, 64], L('#9A8B78', RM.pflaster));
		const P = ['#F4EAD9', '#EBD8C0', '#F8F1E5', '#E8C9AE', '#F0E0CA', '#F6ECDC'];
		const D = ['#8C4330', '#7A3826', '#9A5038', '#6F3425'];
		const F = ['#3F6E54', '#7A2E2A', '#2F5572', '#6A4A28'];
		let i = 0;
		for (const seite of [1, -1] as const) {
			let z = seite > 0 ? -22 : -24;
			while (z < 47) {
				const w = 6.2 + 2.6 * hash(i * 11 + 3);
				const vor = z > 18 ? 2.2 : 0;
				haus(b, {x: seite * (5.6 + vor + 0.7 * hash(i * 5)), z: z + w / 2, w, tief: 9, etagen: 2 + Math.floor(hash(i * 7 + 1) * 1.7), putz: P[i % 6], dach: D[i % 4], laden: F[i % 4], seite, saat: 100 + i * 37});
				z += w + 0.35;
				i++;
			}
		}
		stand(b, 3.55, 4.2, '#B5382E', 1, 0);
		stand(b, -3.75, 9.6, '#2E6E86', -1, 1);
		stand(b, 3.9, 15.4, '#C78A2A', 1, 2);
		stand(b, -4.6, 21.5, '#7A3B7E', -1, 0);
		stand(b, 5.2, 27, '#2F7A58', 1, 1);
		fass(b, 2.2, 0.6, 0, 0.36, 0.92, 5); fass(b, 3.0, 0.15, 0, 0.36, 0.92, 15); fass(b, 2.62, 1.35, 0, 0.36, 0.92, 25);
		fass(b, -2.55, 6.6, 0, 0.36, 0.92, 45); fass(b, -3.25, 6.2, 0, 0.36, 0.92, 55);
		kiste(b, -2.9, 5.1, 0, 0.95, '#D9B23C', 61); kiste(b, 2.6, 11.7, 0, 0.95, '#B8412E', 71); kiste(b, 2.6, 11.7, 0.5, 0.85, '#7E9E3E', 81);
		for (const [x, z] of [[-3.9, 13.2], [-3.4, 13.9], [3.3, 20.2]]) { kugel(b, [x, 0.34, z], 0.42, L('#C9B083', RM.putz), 10, 0.85); rohr(b, [x, 0.62, z], [x, 0.84, z], 0.1, 0.16, L('#C9B083', RM.putz), 10); }
		figur(b, 1.75, 6.4, 1.68, '#6A3B2E', '#3F5E78', -0.6); figur(b, -2.0, 11.4, 1.74, '#3E4F3A', '#8A6A34', 0.7); figur(b, 1.5, 17.5, 1.7, '#5B2F48', '#7A5A3A', 0.2); figur(b, 0.2, 24.5, 1.72, '#40506A', '#9A4A34', 0); figur(b, -1.3, 26, 1.62, '#7C5A34', '#5E7A56', 0.4);
		// Kai, Main, Kran, Lastschiff
		quader(b, -60, 60, -1.6, 0.35, 63.4, 64.2, L('#A99C86', RM.beton), 'u');
		b.quad([-160, -1.1, 64], [160, -1.1, 64], [160, -1.1, 250], [-160, -1.1, 250], L('#3E6E86', RM.wasser));
		quader(b, 6.4, 7.0, 0, 8.4, 58, 58.6, L(HOLZ, RM.holz), 'u');
		b.balken([6.7, 8.2, 58.3], [1.6, 9.6, 66], 0.34, 0.4, L(HOLZ, RM.holz));
		b.balken([6.7, 4.6, 58.3], [3.6, 8.8, 62.9], 0.22, 0.22, L(HOLZ, RM.holz));
		b.balken([1.7, 9.5, 65.8], [1.7, 4.2, 65.8], 0.05, 0.05, L('#3A2A1E'));
		quader(b, 1.1, 2.3, 3.0, 4.2, 65.2, 66.4, L('#A2703F', RM.holz));
		const sx = -4.5; const sz = 76;
		b.ringe([[[-7, -1.2, 0], [-5, -1.3, 1.7], [5, -1.3, 1.7], [7.4, -1.1, 0], [5, -1.3, -1.7], [-5, -1.3, -1.7]].map(([x, y, z]) => [sx + x, y, sz + z] as V3), [[-8.4, 1.3, 0], [-5.6, 0.5, 2.4], [5.4, 0.5, 2.4], [9.2, 1.6, 0], [5.4, 0.5, -2.4], [-5.6, 0.5, -2.4]].map(([x, y, z]) => [sx + x, y, sz + z] as V3)], L('#6E4526', RM.holz));
		rohr(b, [sx, 0, sz], [sx, 13, sz], 0.2, 0.12, L(HOLZ, RM.holz), 8);
		for (let j = 0; j < 8; j++) { const [u, v] = [j / 8, (j + 1) / 8]; const zz = (q: number) => sz - 0.4 - 1.5 * Math.sin(q * Math.PI); b.quad([sx - 4.2, 2.6 + u * 8.6, zz(u)], [sx + 4.2, 2.6 + u * 8.6, zz(u)], [sx + 4.0, 2.6 + v * 8.6, zz(v)], [sx - 4.0, 2.6 + v * 8.6, zz(v)], L('#EBDCB8', RM.stoff)); }
		for (let j = 0; j < 5; j++) quader(b, sx - 4 + j * 1.7, sx - 2.7 + j * 1.7, 0.4, 1.5 + 0.4 * (j % 2), sz - 0.7, sz + 0.7, L('#A2703F', RM.karton, 0, j * 40));
		// gegenüberliegendes Ufer, Stadttürme im Dunst
		for (let j = 0; j < 26; j++) { const x = -110 + j * 9; const h = 5 + 5 * hash(j * 3); quader(b, x, x + 7, -1, h, 252, 260, L(P[j % 6], RM.putz)); b.poly([[x - 0.4, h, 251.9], [x + 7.4, h, 251.9], [x + 3.5, h + 5, 251.9]], L(D[j % 4])); }
		quader(b, 24, 31, 0, 46, 236, 243, L('#A5523C', RM.beton)); b.spitze([[23.6, 235.6], [31.4, 235.6], [31.4, 243.4], [23.6, 243.4]], 46, [27.5, 66, 239.5], L('#5E4038'));
	}),
);
const karren = einmal(() =>
	netz((b) => {
		quader(b, -0.62, 0.62, 0.72, 0.8, -1.1, 1.1, L('#8A5C34', RM.holz));
		for (const x of [-0.62, 0.58]) quader(b, x, x + 0.04, 0.8, 1.16, -1.1, 1.1, L('#8A5C34', RM.holz));
		rad(b, -0.74, 0.62, 0.1, 0.62); rad(b, 0.74, 0.62, 0.1, 0.62);
		for (const x of [-0.45, 0.45]) b.balken([x, 0.78, -1.1], [x * 0.9, 0.95, -2.3], 0.07, 0.07, L(HOLZ, RM.holz));
		kiste(b, -0.02, -0.55, 0.8, 1.0, '#D98A2B', 5); fass(b, -0.28, 0.45, 0.8, 0.27, 0.66, 8); fass(b, 0.3, 0.52, 0.8, 0.27, 0.66, 18);
	}),
);
export const mittelalterObjekte = (t: number): RaumObjekt[] => [{mesh: stadt()}, {mesh: karren(), matrix: verschiebe(-0.55 + 0.012 * Math.sin(t * 0.3), 0.006 * Math.sin(t * 0.7), 19.5 - t * 0.045, Math.PI)}];
export const mittelalterLicht = (abend = 0): RaumLicht => ({
	oben: [lerp(0.8, 0.3, abend), lerp(0.8, 0.38, abend), lerp(0.88, 0.62, abend)],
	unten: [0.52, 0.43, 0.36],
	sonne: {richtung: [-0.62, 0.62, -0.46], farbe: [lerp(1.95, 0.9, abend), lerp(1.56, 0.66, abend), lerp(1.12, 0.5, abend)], schatten: {mitte: [0, 4, 14], halb: 32}},
	dunst: {farbe: [0.86, 0.6, 0.36], dichte: 0.0062, max: 0.78},
	himmel: {zenit: [0.24, 0.42, 0.62], horizont: [0.98, 0.76, 0.48], glut: [0.42, 0.24, 0.08], glutAz: 0.1, wolken: 0.7},
	spiegel: 0.4,
	bloom: 0.5,
	saettigung: 1.12,
});

/** Fassadenwandel: Feld aus 7 × 24 Gefachen (2,6 m); die Welle `u` läuft von unten nach oben, Holz wird Stahl, Putz wird Glas. */
export const FASSADE = {spalten: 7, reihen: 26, feld: 2.6} as const;
export const fassadenObjekte = (u: number): RaumObjekt[] => {
	const {spalten: n, reihen: m, feld: q} = FASSADE;
	const x0 = (-n * q) / 2;
	const mesh = netz((b) => {
		for (let j = 0; j < m; j++) {
			const k = smoothstep(0, 1, u * 2.5 - (j / m) * 1.5);
			const holz = mixRgb(HOLZ, '#A9C6E8', k);
			const mat = k < 0.5 ? RM.holz : RM.metall;
			const d = lerp(0.3, 0.085, k);
			const vor = lerp(0.1, 0.2, k);
			const y0 = j * q;
			const reg = (ya: number, h: number) => quader(b, x0 - 0.1, -x0 + 0.1, ya - h / 2, ya + h / 2, -vor, 0, L(holz, mat, 0, j * 9), 'n');
			reg(y0, lerp(0.34, 0.16, k));
			for (let i = 0; i < n; i++) {
				const x = x0 + i * q;
				const r = hash(j * 31 + i * 7);
				const putz = mixRgb(['#F4EAD9', '#ECDBC6', '#F8F1E5'][(i + j) % 3], '#1D3F70', k);
				const an = r > 0.45;
				b.quad([x, y0, 0], [x + q, y0, 0], [x + q, y0 + q, 0], [x, y0 + q, 0], L(putz, k < 0.55 ? RM.putz : RM.metall, 0, Math.floor(r * 255)));
				// Fenster wächst zum Glasfeld
				const [rx, ry] = [lerp(0.8, 0.1, k), lerp(0.62, 0.12, k)];
				if (r > 0.3 || k > 0.02) {
					const g = r > 0.3 ? 1 : k;
					const [cx, cy] = [x + q / 2, y0 + q / 2 + lerp(0.12, 0, k)];
					const [hx, hy] = [(q / 2 - rx) * g, (q / 2 - ry) * g];
					const c = mixRgb(an ? '#F2B45A' : '#3A3640', an ? (r > 0.8 ? '#D6ECFF' : '#FFCB86') : '#16345F', k);
					b.quad([cx - hx, cy - hy, -0.03], [cx + hx, cy - hy, -0.03], [cx + hx, cy + hy, -0.03], [cx - hx, cy + hy, -0.03], an ? L(tint(c, 0.62 + 0.3 * hash(j * 7 + i * 13)), RM.licht, lerp(0.08, 0.1, k) * (0.5 + r * 0.6)) : L(c, RM.metall));
				}
				// Strebe richtet sich zum Fensterpfosten auf
				if (r < 0.62) {
					const l = lerp(1, 0.5, k);
					const xa = lerp(x + 0.1, x + q * 0.5, k);
					const xb = lerp(x + q - 0.1, x + q * 0.5, k);
					const [a, c] = r < 0.31 ? [xa, xb] : [xb, xa];
					b.balken([a, y0 + 0.12, -vor * 0.5], [c, y0 + q - 0.12, -vor * 0.5], d * 0.72 * l, 0.12, L(holz, mat, 0, i * 20));
				}
			}
			for (let i = 0; i <= n; i++) quader(b, x0 + i * q - d / 2, x0 + i * q + d / 2, y0, y0 + q, -vor - 0.02, 0, L(holz, mat, 0, i * 30 + j), 'n');
			if (k < 0.98) reg(y0 + q * 0.36, lerp(0.2, 0.02, k));
		}
	});
	return [{mesh, fluechtig: true}];
};
export const fassadenLicht = (u: number): RaumLicht => ({
	oben: [lerp(0.6, 0.2, u), lerp(0.56, 0.32, u), lerp(0.55, 0.6, u)],
	unten: [lerp(0.36, 0.12, u), lerp(0.28, 0.15, u), lerp(0.2, 0.28, u)],
	sonne: {richtung: [-0.55, 0.55, -0.62], farbe: [lerp(1.7, 0.42, u), lerp(1.36, 0.6, u), lerp(1.02, 1.1, u)]},
	dunst: {farbe: [lerp(0.86, 0.05, u), lerp(0.6, 0.1, u), lerp(0.36, 0.28, u)], dichte: 0.006, max: 0.6},
	himmel: {zenit: [lerp(0.24, 0.012, u), lerp(0.42, 0.03, u), lerp(0.62, 0.12, u)], horizont: [lerp(0.98, 0.1, u), lerp(0.76, 0.2, u), lerp(0.48, 0.46, u)], sterne: u},
	bloom: 0.7,
});
