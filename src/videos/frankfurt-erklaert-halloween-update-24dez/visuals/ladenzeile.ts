import type {V2, V3} from '../../../world/math.ts';
import {type Look, MAT, type MeshBuilder, tint} from '../../../world/mesh.ts';
import {stil} from '../../../world/styles.ts';

/**
 * #43 – neutrale Ladenzeile und Zeitleiste als Zusatzmodelle der Frankfurt World 2.0 (richtig verdeckt, beleuchtet und gespiegelt).
 * Lage: Nordseite der Zeil neben MyZeil, vor der vorhandenen niedrigen Ladenfront (amtlicher Grundriss (72,5 | 713) → (14 | 702)); kein Gebäude
 * wird verschoben. Fünf erfundene Geschäfte ohne Namen, Logos, Personen und Schäden – im Bild „ILLUSTRATION“.
 */
const O: V2 = [73.5, 713.2];
const L0 = Math.hypot(58.5, 11.9);
/** Richtung entlang der Front (nach Westen) und Außennormale (zur Straße, nach Süden). */
const E: V2 = [-58.5 / L0, -11.9 / L0];
const N: V2 = [11.9 / L0, -58.5 / L0];
const Y = 5.6;
const ROT = Math.atan2(E[1], E[0]);

/** Punkt der Ladenzeile: u entlang der Front (0 = Osten), d nach außen, h über Straße. */
export const ladenPunkt = (u: number, d: number, h: number): V3 => [O[0] + E[0] * u + N[0] * d, Y + h, O[1] + E[1] * u + N[1] * d];
const p2 = (u: number, d: number): V2 => [O[0] + E[0] * u + N[0] * d, O[1] + E[1] * u + N[1] * d];

const TIEF = 4.4;
const B = 10.6;
export const LADEN_BREITE = B;
/** Linke Kante (Osten) je Geschäft. */
export const LADEN_U = [1, 2, 3, 4, 5].map((_, i) => 1.2 + i * (B + 0.55));

const matt = (farbe: string, flut = 0): Look => ({farbe, flut, ohneKante: true});
const licht = (farbe: string, k = 0.8): Look => ({farbe, mat: MAT.licht, extra: k, ohneKante: true});
const ALU: Look = {farbe: '#AEB8C6', mat: MAT.metall, flut: 0.35, ohneKante: true};
const DUNKEL: Look = {farbe: '#2A3040', mat: MAT.metall, flut: 0.18, ohneKante: true};

type Art = 'mode' | 'laden' | 'cafe' | 'buch' | 'schuh';
type Laden = {art: Art; wand: string; schild: string; akzent: string; tuer: number; markise?: string};
export const LAEDEN: Laden[] = [
	{art: 'mode', wand: '#E9D3B4', schild: '#1F2C4C', akzent: '#7FD6CB', tuer: 3},
	{art: 'cafe', wand: '#D9A877', schild: '#4A2A22', akzent: '#FFC46B', tuer: 0, markise: '#B8483C'},
	{art: 'laden', wand: '#DDE3E8', schild: '#23413F', akzent: '#8FB6EA', tuer: 2},
	{art: 'buch', wand: '#E6C79A', schild: '#3A2B4E', akzent: '#E9A0A8', tuer: 1},
	{art: 'schuh', wand: '#E8DFD0', schild: '#2B3346', akzent: '#FFD27A', tuer: 3},
];

const PRODUKT = ['#D96C5F', '#6FB7C9', '#E8B65A', '#7C8FD0', '#8FBF86', '#D9D3C5', '#B77FB0', '#5E6C8F'];
/** Kleiner deterministischer Streuwert. */
const w = (n: number) => {
	const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
	return s - Math.floor(s);
};

export const bauLadenzeile = (b: MeshBuilder) => {
	/** Quader in Frontkoordinaten: u0–u1 entlang, d0–d1 nach außen, h0–h1 Höhe. */
	const q = (u0: number, u1: number, d0: number, d1: number, h0: number, h1: number, l: Look, dach?: Look | null) => b.box(p2((u0 + u1) / 2, (d0 + d1) / 2), (u1 - u0) / 2, (d1 - d0) / 2, Y + h0, Y + h1, l, ROT, dach);
	/** Fläche parallel zur Front, nach außen gerichtet. */
	const front = (u0: number, u1: number, d: number, h0: number, h1: number, l: Look) => b.quad(ladenPunkt(u1, d, h0), ladenPunkt(u0, d, h0), ladenPunkt(u0, d, h1), ladenPunkt(u1, d, h1), l);
	const boden = (u0: number, u1: number, d0: number, d1: number, h: number, l: Look) => b.quad(ladenPunkt(u1, d1, h), ladenPunkt(u0, d1, h), ladenPunkt(u0, d0, h), ladenPunkt(u1, d0, h), l);
	const decke = (u0: number, u1: number, d0: number, d1: number, h: number, l: Look) => b.quad(ladenPunkt(u1, d0, h), ladenPunkt(u0, d0, h), ladenPunkt(u0, d1, h), ladenPunkt(u1, d1, h), l);

	// Gehwegplatten vor der Front: warmer Lichtschein der Schaufenster, nach außen auslaufend
	for (let i = 0; i < 29; i++)
		for (let k = 0; k < 7; k++) {
			const nah = 1 - k / 7;
			boden(i * 2 + 0.03, i * 2 + 1.97, TIEF + 0.1 + k * 1.5, TIEF + 1.55 + k * 1.5, 0.06, {farbe: tint('#7C7F8C', 0.9 + 0.2 * w(i * 7 + k)), flut: 0.62 * nah * nah + 0.05, ohneKante: true});
		}

	LAEDEN.forEach((l, i) => {
		const u0 = LADEN_U[i];
		const u1 = u0 + B;
		const H = 3.75;
		// Raum: Boden, Rückwand, Decke mit Lichtbändern
		boden(u0, u1, 0.3, TIEF, 0.16, matt('#B99C7C', 0.55));
		front(u0, u1, 0.35, 0.16, H, matt(l.wand, 0.95));
		decke(u0, u1, 0.3, TIEF, H, matt('#E8E4DC', 0.5));
		for (const d of [1.2, 2.5, 3.6]) q(u0 + 0.6, u1 - 0.6, d - 0.05, d + 0.05, H - 0.09, H - 0.03, licht('#FFE3B4', 0.75));
		// Pfeiler und Seitenwände
		q(u0 - 0.55, u0, 0, TIEF + 0.35, 0, 5.1, {farbe: '#59607A', flut: 0.22, ohneKante: true});
		b.quad(ladenPunkt(u0 + 0.01, TIEF, 0.16), ladenPunkt(u0 + 0.01, 0.35, 0.16), ladenPunkt(u0 + 0.01, 0.35, H), ladenPunkt(u0 + 0.01, TIEF, H), matt(l.wand, 0.72));
		b.quad(ladenPunkt(u1 - 0.01, 0.35, 0.16), ladenPunkt(u1 - 0.01, TIEF, 0.16), ladenPunkt(u1 - 0.01, TIEF, H), ladenPunkt(u1 - 0.01, 0.35, H), matt(l.wand, 0.72));
		if (i === LAEDEN.length - 1) q(u1, u1 + 0.55, 0, TIEF + 0.35, 0, 5.1, {farbe: '#59607A', flut: 0.22, ohneKante: true});
		// Schildband ohne Schrift, darunter Lichtkante, darüber Gesims
		q(u0 - 0.02, u1 + 0.02, TIEF - 0.2, TIEF + 0.45, H, H + 1.25, {farbe: l.schild, flut: 0.3, ohneKante: true}, matt('#3B4258'));
		front(u0 + 0.5, u1 - 0.5, TIEF + 0.47, H + 0.4, H + 0.84, licht(l.akzent, 0.42));
		q(u0 + 0.1, u1 - 0.1, TIEF + 0.3, TIEF + 0.42, H - 0.08, H - 0.01, licht('#FFD9A0', 0.9));
		q(u0 - 0.6, u1 + 0.6, TIEF - 0.3, TIEF + 0.62, H + 1.25, H + 1.42, {farbe: '#8088A0', flut: 0.3, ohneKante: true});
		// Schaufensterrahmen: Sockel, Pfosten, Riegel, Oberlicht aus spiegelndem Glas
		const felder = 4;
		const bf = B / felder;
		for (let f = 0; f < felder; f++) {
			const a = u0 + f * bf;
			const tuer = f === l.tuer;
			if (!tuer) q(a + 0.05, a + bf - 0.05, TIEF - 0.12, TIEF + 0.12, 0, 0.42, DUNKEL);
			front(a + 0.09, a + bf - 0.09, TIEF + 0.02, 3.02, H - 0.1, {farbe: '#20304E', mat: MAT.glas, ohneKante: true});
			q(a + 0.02, a + bf - 0.02, TIEF - 0.07, TIEF + 0.09, 2.92, 3.02, ALU);
			if (tuer) {
				// Eingang: zurückgesetzter Rahmen, zwei Flügel, Griffe
				for (const x of [a + 0.18, a + bf / 2, a + bf - 0.18]) q(x - 0.05, x + 0.05, TIEF - 0.5, TIEF - 0.38, 0.1, 2.9, ALU);
				q(a + 0.18, a + bf - 0.18, TIEF - 0.5, TIEF - 0.38, 2.78, 2.9, ALU);
				for (const x of [a + bf / 2 - 0.2, a + bf / 2 + 0.2]) q(x - 0.025, x + 0.025, TIEF - 0.36, TIEF - 0.3, 0.9, 1.7, licht('#F4F6FF', 0.25));
				boden(a + 0.2, a + bf - 0.2, TIEF - 0.4, TIEF + 0.9, 0.17, matt('#3C4152', 0.4));
			}
		}
		for (let f = 0; f <= felder; f++) q(u0 + f * bf - 0.06, u0 + f * bf + 0.06, TIEF - 0.1, TIEF + 0.14, 0, H, ALU);
		if (l.markise) {
			// Markise: gestreifte Schräge
			const n = 14;
			for (let s = 0; s < n; s++) {
				const a = u0 + (s * B) / n;
				const e = u0 + ((s + 1) * B) / n;
				b.quad(ladenPunkt(e, TIEF + 2.1, 2.95), ladenPunkt(a, TIEF + 2.1, 2.95), ladenPunkt(a, TIEF + 0.46, 3.72), ladenPunkt(e, TIEF + 0.46, 3.72), matt(s % 2 ? '#EFE6D6' : l.markise, 0.42));
				front(a, e, TIEF + 2.11, 2.68, 2.95, matt(s % 2 ? '#EFE6D6' : l.markise, 0.5));
			}
		}
		// Auslagen
		if (l.art === 'mode') {
			for (const [k, d] of [[0.9, 2.9], [3.5, 2.6], [6.1, 2.9]] as const) {
				const c = u0 + k;
				b.balken(ladenPunkt(c, d, 1.95), ladenPunkt(c + 1.9, d, 1.95), 0.05, 0.05, ALU);
				for (const x of [c, c + 1.9]) b.balken(ladenPunkt(x, d, 0.16), ladenPunkt(x, d, 1.95), 0.05, 0.05, ALU);
				for (let g = 0; g < 9; g++) q(c + 0.16 + g * 0.19, c + 0.27 + g * 0.19, d - 0.26, d + 0.26, 0.75 + 0.18 * w(g + k), 1.88, matt(PRODUKT[(g * 3 + Math.round(k)) % 8], 0.8));
			}
			q(u0 + 1.4, u0 + 2.6, 3.6, 4.05, 0.16, 0.75, matt('#F1EDE4', 0.9));
			q(u0 + 5, u0 + 6.2, 3.6, 4.05, 0.16, 0.75, matt('#F1EDE4', 0.9));
			for (const [x, f] of [[1.7, 0], [2.25, 3], [5.3, 1], [5.85, 2]] as const) q(u0 + x - 0.2, u0 + x + 0.2, 3.7, 3.95, 0.75, 1.12, matt(PRODUKT[f], 0.95));
		} else if (l.art === 'cafe') {
			q(u0 + 3.4, u1 - 0.8, 1.2, 1.9, 0.16, 1.2, matt('#6E4634', 0.7), matt('#E9D9C0', 0.85));
			q(u0 + 3.9, u0 + 4.7, 1.3, 1.8, 1.2, 1.75, ALU);
			for (let k = 0; k < 7; k++) q(u0 + 5.4 + k * 0.5, u0 + 5.62 + k * 0.5, 1.35, 1.6, 1.2, 1.42, matt(PRODUKT[k % 8], 0.9));
			for (let k = 0; k < 5; k++) {
				const x = u0 + 1.6 + k * 1.9;
				b.balken(ladenPunkt(x, 2.8, 3.7), ladenPunkt(x, 2.8, 2.7), 0.025, 0.025, DUNKEL, 2);
				b.box(p2(x, 2.8), 0.17, 0.17, Y + 2.44, Y + 2.7, licht('#FFCF85', 1), ROT);
			}
			for (const [x, d] of [[4.2, 3.2], [7.2, 3.2], [3.6, 7.1], [6.6, 7.4], [9.2, 7]] as const) {
				b.mast(p2(u0 + x, d), Y + 0.1, Y + 0.78, 0.05, 0.05, DUNKEL, 6);
				b.zylinder(p2(u0 + x, d), 0.42, 0.42, Y + 0.76, Y + 0.82, matt('#E3D2B5', 0.8), {n: 14, deckel: matt('#F0E2C8', 0.85)});
				for (const s of [-0.75, 0.75]) {
					q(u0 + x + s - 0.2, u0 + x + s + 0.2, d - 0.2, d + 0.2, 0.44, 0.5, matt('#8B5B43', 0.6));
					q(u0 + x + s * 1.24 - 0.03, u0 + x + s * 1.24 + 0.03, d - 0.2, d + 0.2, 0.5, 0.98, matt('#8B5B43', 0.6));
				}
			}
		} else {
			// Regalwand mit Fächern, dazu Tische im Vordergrund
			const reihen = l.art === 'buch' ? 5 : 4;
			for (let r = 0; r < reihen; r++) {
				const h = 0.45 + r * (2.7 / reihen);
				q(u0 + 0.35, u1 - 0.35, 0.38, 0.95, h, h + 0.06, matt('#7D6047', 0.75));
				const n = l.art === 'buch' ? 44 : l.art === 'schuh' ? 18 : 24;
				for (let k = 0; k < n; k++) {
					const bw = (B - 0.9) / n;
					const hh = l.art === 'buch' ? 0.26 + 0.16 * w(k * 3 + r * 17) : l.art === 'schuh' ? 0.17 : 0.2 + 0.2 * w(k + r * 31);
					if (w(k * 5 + r * 13 + i) > 0.1) q(u0 + 0.45 + k * bw, u0 + 0.45 + (k + (l.art === 'buch' ? 0.84 : 0.66)) * bw, 0.45, 0.88, h + 0.06, h + 0.06 + hh, matt(PRODUKT[Math.floor(w(k * 9 + r * 7 + i * 5) * 8)], 0.92));
				}
			}
			for (const x of [1.6, 5.2]) {
				q(u0 + x, u0 + x + 2.3, 2.6, 3.7, 0.72, 0.82, matt('#C79F74', 0.85));
				for (const [a2, d] of [[0.1, 2.7], [2.2, 2.7], [0.1, 3.6], [2.2, 3.6]] as const) q(u0 + x + a2 - 0.04, u0 + x + a2 + 0.04, d - 0.04, d + 0.04, 0.16, 0.72, DUNKEL);
				for (let k = 0; k < 6; k++) q(u0 + x + 0.16 + k * 0.36, u0 + x + 0.42 + k * 0.36, 2.85, 3.4, 0.82, 0.98 + 0.28 * w(k + x * 9 + i), matt(PRODUKT[(k + i * 2) % 8], 0.95));
			}
		}
	});
	// Stadtmobiliar: Pflanzkübel (winterlich), Bänke, Leuchten
	for (let i = 0; i < 6; i++) {
		const u = 0.9 + i * (B + 0.55);
		q(u - 0.55, u + 0.55, TIEF + 5.6, TIEF + 6.7, 0, 0.72, {farbe: '#6B7284', flut: 0.35, ohneKante: true}, matt('#3B3428', 0.3));
		for (let k = 0; k < 7; k++) {
			const a = (k / 7) * Math.PI * 2;
			b.balken(ladenPunkt(u, TIEF + 6.15, 0.7), ladenPunkt(u + Math.cos(a) * 0.42, TIEF + 6.15 + Math.sin(a) * 0.42, 1.35 + 0.35 * w(k + i * 9)), 0.035, 0.035, matt('#6A5A48', 0.55), 2);
		}
		if (i < 5) {
			const m = u + 5.6;
			q(m - 1.1, m + 1.1, TIEF + 5.9, TIEF + 6.4, 0.42, 0.5, matt('#A77C55', 0.5));
			for (const x of [m - 0.9, m + 0.9]) q(x - 0.05, x + 0.05, TIEF + 5.95, TIEF + 6.35, 0, 0.42, DUNKEL);
			b.mast(p2(m + 2.6, TIEF + 6.6), Y, Y + 4.5, 0.07, 0.05, DUNKEL, 7);
			b.box(p2(m + 2.6, TIEF + 6.6), 0.2, 0.2, Y + 4.5, Y + 4.86, licht('#FFE2B0', 1), ROT);
		}
	}
	// Obergeschoss-Blende der Zeile (schließt den Übergang zum vorhandenen Gebäude)
	b.wall(p2(L0 - 0.6, 1.1), p2(0.4, 1.1), Y + 5.15, Y + 8.6, Y + 8.6, {farbe: '#C9BBA4', mat: MAT.fassade, stil: stil('altbau'), seed: 17, flut: 0.12});
	boden(0.4, L0 - 0.6, 0, 1.1, 8.6, matt('#565C6E'));
};

/* ------------------------------------------------------------------ Zeitleiste in der Fußgängerzone */

export const STATIONEN: {x: number; z: number; farbe: string}[] = [
	{x: 196, z: 704.6, farbe: '#AEB8D8'},
	{x: 100, z: 698.4, farbe: '#8FB6EA'},
	{x: 40, z: 690, farbe: '#7FE0FF'},
];
export const STELE_HOEHE = 5.4;
const SPUR: V2[] = [[300, 716], [246, 711], [210, 705.6], [184, 702.4], [150, 701], [120, 699.8], [90, 697.6], [60, 693.6], [30, 688], [0, 681], [-40, 670]];

export const bauZeitleiste = (b: MeshBuilder) => {
	for (let i = 0; i < SPUR.length - 1; i++) {
		const [a, c] = [SPUR[i], SPUR[i + 1]];
		const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
		const n: V2 = [(-(c[1] - a[1]) / l) * 0.2, ((c[0] - a[0]) / l) * 0.2];
		const y = Y + 0.09;
		// Leuchtspur mit dunkler Fassung
		b.quad([a[0] + n[0] * 2.2, y - 0.02, a[1] + n[1] * 2.2], [a[0] - n[0] * 2.2, y - 0.02, a[1] - n[1] * 2.2], [c[0] - n[0] * 2.2, y - 0.02, c[1] - n[1] * 2.2], [c[0] + n[0] * 2.2, y - 0.02, c[1] + n[1] * 2.2], matt('#27304A', 0.1));
		b.quad([a[0] + n[0], y, a[1] + n[1]], [a[0] - n[0], y, a[1] - n[1]], [c[0] - n[0], y, c[1] - n[1]], [c[0] + n[0], y, c[1] + n[1]], licht('#6FA8F0', 0.42));
	}
	for (const s of STATIONEN) {
		b.zylinder([s.x, s.z], 1.7, 1.7, Y + 0.05, Y + 0.24, matt('#39435F', 0.3), {n: 26, deckel: matt('#4B577A', 0.35)});
		b.zylinder([s.x, s.z], 1.25, 1.25, Y + 0.24, Y + 0.28, licht(s.farbe, 0.7), {n: 26, deckel: licht(s.farbe, 0.6)});
		b.box([s.x, s.z], 0.16, 0.5, Y + 0.28, Y + STELE_HOEHE, {farbe: '#33405F', mat: MAT.metall, flut: 0.3});
		b.box([s.x + 0.17, s.z], 0.03, 0.2, Y + 0.6, Y + STELE_HOEHE - 0.3, licht(s.farbe, 0.6));
	}
};

/** Stabile Zusatzmodelle (Modulebene). */
export const ZEIL_MODELLE = [
	{id: 'ladenzeile', bau: bauLadenzeile},
	{id: 'zeitleiste', bau: bauZeitleiste},
] as const;
export const LADEN_MODELLE = [{id: 'ladenzeile', bau: bauLadenzeile}] as const;
