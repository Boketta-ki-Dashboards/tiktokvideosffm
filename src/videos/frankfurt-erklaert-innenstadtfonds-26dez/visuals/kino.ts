/**
 * Kinoraum im nördlichen Brückenpfeiler (Widerlager) der Alten Brücke – eigene, schematische Illustration nach den öffentlich dokumentierten Merkmalen
 * (ovaler Gewölberaum, wellig verlegte blaue Teppiche, orangefarbene Sitzkissen, Leinwand); keine Maße, kein Bauplan, keine Personen, kein Originalfilm.
 * Lokales System: x nach Norden, y nach oben, z durch die Schnittebene (z = 0, Ostseite des Pfeilers) nach Westen ins Mauerwerk.
 */
import {hash, type V3, type WorldCam} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, rohr} from './raum.ts';

/** Schnittebene in Weltkoordinaten: Ostseite des Widerlagers (x), Mitte der Öffnung (z), Boden des Raums (y). */
export const SCHNITT = {x: 405.3, z: 147.5, y: 1.35} as const;
export const zuWelt = (p: V3): V3 => [SCHNITT.x - p[2], SCHNITT.y + p[1], SCHNITT.z + p[0]];
/** Weltkamera → Kamera im Kinoraum (gleiche Brennweite und Bildmitte, um 90° gedreht). */
export const kinoCam = (c: WorldCam): WorldCam => ({...c, x: c.z - SCHNITT.z, y: c.y - SCHNITT.y, z: SCHNITT.x - c.x, yaw: (c.yaw ?? 0) + 90});

const TIEFE = 14.4;
/** Halbe Breite und Scheitelhöhe des ovalen Gewölbes in der Tiefe z. */
const b0 = (z: number) => 7.1 * Math.sqrt(Math.max(0.05, 1 - ((z - 5.2) / 11) ** 2));
const h0 = (z: number) => 5.75 * Math.sqrt(Math.max(0.05, 1 - ((z - 4) / 15.5) ** 2));
const FUSS = 0.7;
const bogen = (z: number, u: number, k = 0): V3 => {
	const w = u * Math.PI;
	const c = Math.cos(w);
	const s = Math.sin(w);
	return [(b0(z) + k) * Math.sign(c) * Math.abs(c) ** 0.86, FUSS + (h0(z) - FUSS + k) * s ** 0.9, z];
};
/** Umriss der Schnittöffnung (geschlossen, inkl. Boden); `k` Meter weiter außen. */
export const schnittUmriss = (k = 0, n = 34): V3[] => {
	const p = new Array(n + 1).fill(0).map((_, i) => bogen(0, i / n, k));
	return [...p, [-(b0(0) + k), -0.25 - k * 0.6, 0], [b0(0) + k, -0.25 - k * 0.6, 0]];
};
export const STEIN_K = 0.95;
/** Leinwand im Raum. */
export const LEINWAND = {z: 12.4, x: 2.75, y0: 1.15, y1: 4.25} as const;

const welle = (x: number, z: number) => 0.1 + 0.1 * Math.sin(z * 0.9 + Math.sin(x * 0.7) * 1.1) + Math.max(0, Math.abs(x) - b0(z) * 0.72) ** 2 * 0.42;
/** Weiches Kissen (abgerundeter Quader mit Naht). */
const kissen = (b: MeshBuilder, x: number, y: number, z: number, g: number, dreh: number, seed: number, neig = 0) => {
	const f = ['#F0692C', '#E85A20', '#F67B3A', '#DE5420'][seed % 4];
	const c = Math.cos(dreh);
	const s = Math.sin(dreh);
	const ring = (k: number, h: number): V3[] =>
		new Array(16).fill(0).map((_, i) => {
			const w = (i / 16) * Math.PI * 2;
			const q = (t: number) => Math.sign(t) * Math.min(1, Math.abs(t) * 1.28) ** 0.72;
			const px = q(Math.cos(w)) * g * k;
			const pz = q(Math.sin(w)) * g * k;
			return [x + px * c - pz * s, y + h + px * neig, z + px * s + pz * c] as V3;
		}).reverse();
	const l = L(f, RM.matt, 0, seed);
	b.ringe([ring(0.9, 0), ring(1, 0.05), ring(1.01, 0.11), ring(0.94, 0.17), ring(0.55, 0.2), ring(0.02, 0.205)], l);
};

/** Gewölbe, Bögen, Rückwand, Teppiche, Kissen, Leinwandgestell. */
export const kinoRaum = einmal(() =>
	netz((b) => {
		const nz = 30;
		const nu = 30;
		for (let i = 0; i < nz; i++) {
			const z0 = 0.02 + (TIEFE * i) / nz;
			const z1 = 0.02 + (TIEFE * (i + 1)) / nz;
			for (let j = 0; j < nu; j++) {
				const h = hash(i * 57 + j * 13);
				b.quad(bogen(z0, j / nu), bogen(z0, (j + 1) / nu), bogen(z1, (j + 1) / nu), bogen(z1, j / nu), L(['#8A785E', '#87755C', '#8D7B60', '#857359'][Math.floor(h * 4)], RM.putz, 0, Math.floor(h * 255)));
			}
			for (const s of [-1, 1]) b.quad([s * b0(z0), 0, z0], [s * b0(z1), 0, z1], [s * b0(z1), FUSS + 0.02, z1], [s * b0(z0), FUSS + 0.02, z0], L('#6F604C', RM.ziegel, 0, i));
		}
		// Natursteinbögen: einzelne Wölbsteine
		for (const z of [1.5, 4.3, 7.1, 9.9, 12.9]) {
			const n = 19;
			for (let j = 0; j < n; j++) {
				const h = hash(j * 31 + z * 7);
				const l = L(['#DCC6A0', '#CFB68E', '#E3D0AE', '#C6AC86'][Math.floor(h * 4)], RM.putz, 0, Math.floor(h * 255));
				const u0 = (j + 0.035) / n;
				const u1 = (j + 0.965) / n;
				const um = (u0 + u1) / 2;
				for (const [a, c] of [[u0, um], [um, u1]]) {
					const i0 = bogen(z - 0.34, a, -0.4);
					const i1 = bogen(z - 0.34, c, -0.4);
					const o0 = bogen(z - 0.34, a, 0.05);
					const o1 = bogen(z - 0.34, c, 0.05);
					const r0 = bogen(z + 0.34, a, -0.4);
					const r1 = bogen(z + 0.34, c, -0.4);
					b.quad(i0, i1, o1, o0, l);
					b.quad(r0, r1, i1, i0, l);
				}
			}
			for (const s of [-1, 1]) quader(b, s > 0 ? b0(z) - 0.42 : -b0(z), s > 0 ? b0(z) : -b0(z) + 0.42, 0, FUSS + 0.05, z - 0.36, z + 0.36, L('#C9AF88', RM.putz, 0, 9));
		}
		// Rückwand aus rötlichem Mauerwerk
		for (let j = 0; j < 40; j++) b.quad([0, 0.4, TIEFE], [0, 0.4, TIEFE], bogen(TIEFE, (j + 1) / 40), bogen(TIEFE, j / 40), L('#8A4A3C', RM.putz, 0, j));
		quader(b, -b0(TIEFE), b0(TIEFE), 0, 0.9, TIEFE - 0.02, TIEFE + 0.2, L('#7C4336', RM.ziegel));
		// Teppichbahnen in Wellen, an den Seiten hochgezogen
		const bahn = (k: number, z: number) => Math.max(-1, Math.min(1, k <= 0 ? -1 : k >= 7 ? 1 : -1 + (k * 2) / 7 + 0.13 * Math.sin(z * 0.62 + k * 0.35)));
		const nt = 40;
		const fein = 6;
		for (let i = 0; i < nt; i++) {
			const z0 = (TIEFE * i) / nt;
			const z1 = (TIEFE * (i + 1)) / nt;
			for (let k = 0; k < 7; k++)
				for (let j = 0; j < fein; j++) {
					const p = (q: number, z: number): V3 => {
						const u = bahn(k, z) + (bahn(k + 1, z) - bahn(k, z)) * q;
						return [u * b0(z) * 0.985, welle(u * b0(z), z), z];
					};
					b.quad(p(j / fein, z0), p((j + 1) / fein, z0), p((j + 1) / fein, z1), p(j / fein, z1), L(['#2358DA', '#3388EE', '#1C48BE'][k % 3], RM.matt, 0, k));
				}
		}
		// Kissen: lockere Gruppen, zur Leinwand hin dichter; Mittelgang für die Kamera frei
		let k = 0;
		for (let i = 0; i < 92; i++) {
			const z = 1.5 + 9.4 * hash(i * 3 + 2);
			const x = (hash(i * 7 + 5) * 2 - 1) * (b0(z) * 0.8);
			if (Math.abs(x) < 0.95 - z * 0.05 && z < 8.6) continue;
			kissen(b, x, welle(x, z) + 0.02, z, 0.36 + 0.07 * hash(i * 11), hash(i * 13) * 3, k++, (hash(i * 17) - 0.5) * 0.3);
			if (i % 5 === 0) kissen(b, x + 0.12, welle(x, z) + 0.2, z + 0.1, 0.36, hash(i * 19) * 3, k++, 0.12);
		}
		// Leinwand: Stange, Rand, Abspannung
		const S = LEINWAND;
		rohr(b, [-S.x - 0.3, S.y1 + 0.12, S.z], [S.x + 0.3, S.y1 + 0.12, S.z], 0.05, 0.05, L('#C9A36A', RM.holz), 10);
		quader(b, -S.x - 0.09, S.x + 0.09, S.y0 - 0.09, S.y1 + 0.1, S.z + 0.01, S.z + 0.04, L('#F6F2E8'));
		for (const s of [-1, 1]) b.balken([s * (S.x + 0.2), S.y1 + 0.12, S.z], [s * (S.x + 0.5), h0(S.z) - 0.6, S.z + 0.2], 0.025, 0.025, L('#8A7A62'));
		// Projektor auf Holzkiste
		quader(b, 1.5, 2.1, 0.2, 0.72, 1.7, 2.2, L('#A2703F', RM.holz, 0, 4));
		quader(b, 1.6, 2.0, 0.72, 0.9, 1.72, 2.12, L('#2B3148', RM.metall));
		rohr(b, [1.8, 0.81, 2.12], [1.8, 0.81, 2.2], 0.06, 0.07, L('#FFF2D0', RM.licht, 0.9), 12);
		// Lichterketten
		for (const s of [-1, 1])
			for (const [za, zb] of [[1.5, 4.3], [4.3, 7.1], [7.1, 9.9], [9.9, 12.9]]) {
				const a = bogen(za, s > 0 ? 0.24 : 0.76, -0.42);
				const c = bogen(zb, s > 0 ? 0.24 : 0.76, -0.42);
				for (let i = 0; i <= 9; i++) {
					const t = i / 9;
					kugel(b, [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - 0.7 * Math.sin(Math.PI * t), a[2] + (c[2] - a[2]) * t], 0.045, L('#FFD88A', RM.licht, 0.95), 6);
				}
			}
	}),
);
/** Schnittfläche des Mauerwerks mit einzelnen Steinen und leuchtender Schnittkante (`k` 0–1 Helligkeit der Kante). */
export const schnittkante = (k: number) =>
	netz((b) => {
		const n = 23;
		for (let j = 0; j < n; j++) {
			const u0 = (j + 0.03) / n;
			const u1 = (j + 0.97) / n;
			const h = hash(j * 77);
			for (let q = 0; q < 2; q++) {
				const a = u0 + ((u1 - u0) * q) / 2;
				const c = u0 + ((u1 - u0) * (q + 1)) / 2;
				b.quad(bogen(0, a), bogen(0, c), bogen(0, c, STEIN_K), bogen(0, a, STEIN_K), L(['#D9A98A', '#CF9C7C', '#E2B698'][Math.floor(h * 3)], RM.putz, 0, Math.floor(h * 255)));
			}
		}
		b.quad([-(b0(0) + STEIN_K), -0.9, 0.01], [b0(0) + STEIN_K, -0.9, 0.01], [b0(0) + STEIN_K, 0.02, 0.01], [-(b0(0) + STEIN_K), 0.02, 0.01], L('#B98468', RM.ziegel));
		for (const s of [-1, 1]) quader(b, s > 0 ? b0(0) : -b0(0) - STEIN_K, s > 0 ? b0(0) + STEIN_K : -b0(0), 0, FUSS, -0.005, 0.02, L('#CF9C7C', RM.putz, 0, 12));
		if (k > 0.01) {
			const p = new Array(41).fill(0).map((_, i) => bogen(-0.02, i / 40, 0.02));
			p.unshift([b0(0) + 0.02, 0, -0.02]);
			p.push([-(b0(0) + 0.02), 0, -0.02]);
			for (let i = 0; i < p.length - 1; i++) b.balken(p[i], p[i + 1], 0.07, 0.07, L('#FFE1A6', RM.licht, 0.8 * k), 2);
		}
	});

export const kinoObjekte = (t: number, kante = 0): RaumObjekt[] => [
	{mesh: kinoRaum()},
	{mesh: schnittkante(kante), fluechtig: true},
	{
		fluechtig: true,
		mesh: netz((b) => {
			const S = LEINWAND;
			b.quad([-S.x, S.y0, S.z], [S.x, S.y0, S.z], [S.x, S.y1, S.z], [-S.x, S.y1, S.z], L('#FFFFFF', RM.leinwand));
			const q: V3 = [1.8, 0.81, 2.25];
			rohr(b, q, [0, (S.y0 + S.y1) / 2, S.z - 0.1], 0.07, 1.75, L('#CFE6FF', RM.strahl, 0.13 + 0.015 * Math.sin(t * 0.3)), 22, false);
			// Staub im Projektionslicht
			for (let i = 0; i < 46; i++) {
				const u = hash(i * 5 + 1);
				const r = (0.1 + 1.5 * u) * Math.sqrt(hash(i * 9 + 4));
				const w = hash(i * 3) * 6.28 + t * 0.006;
				const x = q[0] * (1 - u) + Math.cos(w) * r;
				const y = q[1] + (2.7 - q[1]) * u + Math.sin(w) * r;
				const z = q[2] + (S.z - q[2]) * u;
				b.quad([x - 0.012, y - 0.012, z], [x + 0.012, y - 0.012, z], [x + 0.012, y + 0.012, z], [x - 0.012, y + 0.012, z], L('#EAF4FF', RM.licht, 0.2));
			}
		}),
	},
];

export const kinoLicht = (an = 1): RaumLicht => ({
	oben: [0.2, 0.18, 0.19],
	unten: [0.17, 0.13, 0.12],
	dunst: {farbe: [0.05, 0.034, 0.028], dichte: 0.008, max: 0.5},
	himmel: {zenit: [0.02, 0.016, 0.016], horizont: [0.03, 0.022, 0.02]},
	lampen: [
		...[1.5, 4.3, 7.1, 9.9].flatMap((z) => [-1, 1].map((s) => ({pos: [s * (b0(z) - 0.75), 0.75, z - 0.1] as V3, farbe: [3.7 * an, 2.55 * an, 1.45 * an] as V3, radius: 8.5}))),
		{pos: [0, 2.8, 10.6] as V3, farbe: [2.6 * an, 2.3 * an, 2.1 * an] as V3, radius: 13},
		{pos: [0, 5.2, -4.2] as V3, farbe: [3.4 * an, 2.7 * an, 2.1 * an] as V3, radius: 15},
	],
	bloom: 0.8,
	saettigung: 1.12,
});

let film: HTMLCanvasElement | null = null;
/** Eigene Zeichentrick-Illustration auf der Leinwand: Papierboot auf dem Main vor Brücke und geometrischer Stadt. */
export const maleFilm = (t: number): HTMLCanvasElement => {
	film ??= Object.assign(document.createElement('canvas'), {width: 1024, height: 576});
	const g = film.getContext('2d') as CanvasRenderingContext2D;
	const him = g.createLinearGradient(0, 0, 0, 380);
	him.addColorStop(0, '#FF9E5E');
	him.addColorStop(1, '#FFE3A3');
	g.fillStyle = him;
	g.fillRect(0, 0, 1024, 576);
	g.fillStyle = '#FFF6D8';
	g.beginPath();
	g.arc(760, 150, 62, 0, 7);
	g.fill();
	const zug = t * 0.35;
	const haus = (x: number, w: number, h: number, f: string, dach: 'flach' | 'spitz') => {
		g.fillStyle = f;
		g.fillRect(x, 372 - h, w, h);
		if (dach === 'spitz') {
			g.beginPath();
			g.moveTo(x - 8, 372 - h);
			g.lineTo(x + w / 2, 372 - h - w * 0.6);
			g.lineTo(x + w + 8, 372 - h);
			g.fill();
		}
		g.fillStyle = 'rgba(255,244,200,0.85)';
		for (let y = 372 - h + 16; y < 356; y += 30) for (let u = x + 11; u < x + w - 14; u += 26) g.fillRect(u, y, 12, 15);
	};
	([[40, 84, 170, '#3F6FB8', 'flach'], [136, 70, 250, '#2F5AA8', 'flach'], [220, 92, 120, '#D9624A', 'spitz'], [326, 64, 214, '#4C86CC', 'flach'], [404, 110, 96, '#E58A4E', 'spitz'], [528, 76, 150, '#C84F5A', 'spitz'], [622, 62, 270, '#365FAE', 'flach'], [700, 98, 130, '#E0764A', 'spitz'], [818, 72, 196, '#4579C2', 'flach'], [906, 92, 110, '#D35C52', 'spitz']] as const).forEach(([x, w, h, f, d]) => haus(((x - zug + 1100) % 1100) - 50, w, h, f, d));
	g.fillStyle = '#B5533F';
	const br = 330 - ((t * 0.7) % 1500) + 700;
	g.fillRect(br - 420, 300, 840, 30);
	for (let i = 0; i < 5; i++) {
		g.fillRect(br - 420 + i * 200, 320, 40, 90);
		g.beginPath();
		g.arc(br - 300 + i * 200, 402, 80, Math.PI, 0);
		g.lineWidth = 16;
		g.strokeStyle = '#B5533F';
		g.stroke();
	}
	for (let k = 0; k < 4; k++) {
		g.fillStyle = ['#4FA6F2', '#3C8FE6', '#2C78D6', '#205FC0'][k];
		g.beginPath();
		g.moveTo(0, 576);
		for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 372 + k * 48 + Math.sin(x * 0.018 + t * (0.05 + k * 0.012) + k * 1.7) * (7 + k * 2));
		g.lineTo(1024, 576);
		g.fill();
		if (k === 1) {
			const bx = 420 + Math.sin(t * 0.02) * 60;
			const by = 418 + Math.sin(t * 0.08) * 6;
			g.save();
			g.translate(bx, by);
			g.rotate(Math.sin(t * 0.07) * 0.06);
			for (const [f, p] of [['#FFFFFF', [[-96, -10], [96, -10], [58, 38], [-58, 38]]], ['#DCE6F4', [[-96, -10], [0, -10], [-20, 38], [-58, 38]]], ['#FFFFFF', [[-46, -14], [46, -14], [0, -92]]], ['#E4ECF8', [[-46, -14], [0, -14], [0, -92]]]] as [string, number[][]][]) {
				g.fillStyle = f;
				g.beginPath();
				p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
				g.fill();
			}
			g.restore();
		}
	}
	return film;
};
