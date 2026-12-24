import type {LichtPunkt} from '../gl/renderer.ts';
import {EBENE} from '../stadt.ts';
import {lerp, type V2, type V3} from '../math.ts';
import {type Look, MAT, MeshBuilder, type MeshData, rechteck, skaliert, tint, vieleck} from '../mesh.ts';
import {stil, type StilName} from '../styles.ts';

/**
 * Altstadt und Innenstadt: Römer mit Treppengiebeln, Ostzeile, Domturm, Nikolaikirche, Paulskirche, Alte Oper, Hauptbahnhof, Hauptwache,
 * MyZeil, Großmarkthalle. Lage und Baukörper amtlich (LoD2), Giebel, Türme, Portale, Fachwerk, Gewölbe und Licht selbst modelliert.
 */

type Bau = (b: MeshBuilder, p: LichtPunkt[]) => void;
const G = EBENE.stadt;
const f = (farbe: Look['farbe'], st: StilName, seed = 1, o: Partial<Look> = {}): Look => ({farbe, mat: MAT.fassade, stil: stil(st), seed, ...o});
const licht = (farbe: string, k = 1): Look => ({farbe, mat: MAT.licht, extra: k, ohneKante: true});
const WARM: [number, number, number] = [1, 0.78, 0.46];
const ROT = '#A8604E';
const SCHIEFER = '#474C58';

/** Rechteckfläche auf einer Fassade: Ursprung a, Richtung e (Einheitsvektor im Grundriss), Außennormale n, Abstand t. */
const flaeche = (a: V2, e: V2) => {
	const l = Math.hypot(e[0] - a[0], e[1] - a[1]);
	const d: V2 = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
	const n: V2 = [d[1], -d[0]];
	const P = (u: number, y: number, t = 0): V3 => [a[0] + d[0] * u + n[0] * t, y, a[1] + d[1] * u + n[1] * t];
	return {l, d, n, P};
};
type Flaeche = ReturnType<typeof flaeche>;
const feld = (b: MeshBuilder, F: Flaeche, u0: number, u1: number, y0: number, y1: number, t: number, look: Look) => b.quad(F.P(u0, y0, t), F.P(u1, y0, t), F.P(u1, y1, t), F.P(u0, y1, t), {...look, ohneKante: true});
/** Fenster/Portal mit Spitz- oder Rundbogen als Polygon. */
const bogenfeld = (b: MeshBuilder, F: Flaeche, um: number, w: number, y0: number, y1: number, t: number, look: Look, spitz = false) => {
	const pts: V3[] = [F.P(um - w / 2, y0, t), F.P(um + w / 2, y0, t)];
	const r = w / 2;
	const n = 7;
	const hoehe = spitz ? r * 1.7 : r;
	for (let i = 0; i <= n; i++) {
		const a = (Math.PI * i) / n;
		const x = Math.cos(a) * r;
		const y = spitz ? hoehe * (1 - Math.abs(Math.cos(a)) ** 1.7) : Math.sin(a) * r;
		pts.push(F.P(um + x, y1 - hoehe + y, t));
	}
	b.poly(pts, {...look, ohneKante: true}, [F.n[0], 0, F.n[1]]);
};

/* ------------------------------------------------------------------ Römer */

const roemer: Bau = (b, p) => {
	// Fünf Bürgerhäuser am Römerberg, Fassaden nach Osten (Reihenfolge von Süd nach Nord)
	const front: V2[] = [[-35.8, 232.5], [-36.1, 242.2], [-32.4, 251.6], [-28.3, 261.4], [-24.8, 271.4], [-21.9, 283]];
	const haus = [
		{farbe: '#DCC7AE', traufe: 15.5, giebel: 12.5, stufen: 6, achsen: 4},
		{farbe: '#E3D3BE', traufe: 16.2, giebel: 14.5, stufen: 7, achsen: 4},
		{farbe: '#DCC7AE', traufe: 15.8, giebel: 13, stufen: 6, achsen: 4},
		{farbe: '#D6BFA4', traufe: 15.2, giebel: 11.5, stufen: 5, achsen: 4},
		{farbe: '#CFB095', traufe: 15.6, giebel: 13.2, stufen: 6, achsen: 5},
	];
	const glut = licht('#FFC97E', 0.62);
	haus.forEach((h, i) => {
		const F = flaeche(front[i], front[i + 1]);
		const w = F.l;
		const t = 1.1;
		const wand: Look = {farbe: h.farbe, flut: 0.75, seed: i, ohneKante: true};
		const stein: Look = {farbe: ROT, flut: 0.7, ohneKante: true};
		const y0 = G;
		const yT = G + h.traufe;
		// Fassadenscheibe mit Rückseite und Flanken
		const seite = (u0: number, u1: number, a: number, c: number) => {
			b.quad(F.P(u0, a, t), F.P(u1, a, t), F.P(u1, c, t), F.P(u0, c, t), wand);
			b.quad(F.P(u1, a, -0.4), F.P(u0, a, -0.4), F.P(u0, c, -0.4), F.P(u1, c, -0.4), wand);
			b.quad(F.P(u1, a, t), F.P(u1, a, -0.4), F.P(u1, c, -0.4), F.P(u1, c, t), wand);
			b.quad(F.P(u0, a, -0.4), F.P(u0, a, t), F.P(u0, c, t), F.P(u0, c, -0.4), wand);
			b.quad(F.P(u0, c, t), F.P(u1, c, t), F.P(u1, c, -0.4), F.P(u0, c, -0.4), stein);
		};
		seite(0.05, w - 0.05, y0, yT);
		// Treppengiebel
		for (let k = 0; k < h.stufen; k++) {
			const a = (w / 2) * (k / h.stufen) * 0.96;
			seite(a + 0.25, w - a - 0.25, yT + (h.giebel * k) / h.stufen, yT + (h.giebel * (k + 1)) / h.stufen);
			if (k > 0) for (const u of [a + 0.55, w - a - 0.55]) b.box([F.P(u, 0, 0.35)[0], F.P(u, 0, 0.35)[2]], 0.28, 0.4, yT + (h.giebel * k) / h.stufen, yT + (h.giebel * (k + 1)) / h.stufen + 0.5, stein, Math.atan2(F.d[1], F.d[0]));
		}
		// Satteldach hinter dem Giebel
		const tief = 17;
		const kopf = yT + h.giebel * 0.9;
		for (const s of [0, 1]) {
			const u = s ? w : 0;
			const A = F.P(u, yT, 0);
			const B = F.P(w / 2, kopf, 0);
			const C = F.P(w / 2, kopf, -tief);
			const D = F.P(u, yT, -tief);
			b.poly(s ? [A, D, C, B] : [D, A, B, C], {farbe: SCHIEFER, mat: MAT.dach, extra: 0.9});
		}
		// Gesimse
		for (const y of [y0 + 5.9, y0 + 11.1, yT]) feld(b, F, 0.05, w - 0.05, y - 0.22, y + 0.2, t + 0.16, stein);
		// Erdgeschoss: spitzbogige Portale
		const nP = i === 1 ? 2 : 3;
		for (let k = 0; k < nP; k++) {
			const u = (w * (k + 0.5)) / nP;
			bogenfeld(b, F, u, w / nP - 1.2, y0, y0 + 5.1, t + 0.05, stein, true);
			bogenfeld(b, F, u, w / nP - 1.9, y0, y0 + 4.7, t + 0.1, i === 1 ? licht('#FFB765', 0.6) : {farbe: '#3B2A26', flut: 0.1}, true);
		}
		// Obergeschosse: gotische Fenstergruppen mit rotem Gewände, erleuchtet (Kaisersaal im Haus Römer)
		const reihe = (y: number, hh: number, n: number, breite: number, spitz: boolean) => {
			for (let k = 0; k < n; k++) {
				const u = (w * (k + 0.5)) / n;
				bogenfeld(b, F, u, breite + 0.5, y - 0.25, y + hh + 0.3, t + 0.07, stein, spitz);
				bogenfeld(b, F, u, breite, y, y + hh, t + 0.12, glut, spitz);
				feld(b, F, u - 0.06, u + 0.06, y, y + hh, t + 0.16, stein);
				feld(b, F, u - breite / 2, u + breite / 2, y + hh * 0.55, y + hh * 0.55 + 0.11, t + 0.16, stein);
			}
		};
		reihe(y0 + 6.8, 3.6, h.achsen, i === 1 ? 1.6 : 1.35, i <= 2);
		reihe(y0 + 12, 2.6, h.achsen, 1.2, false);
		for (let k = 0; k < 3; k++) {
			const n = 3 - k;
			for (let j = 0; j < n; j++) {
				const u = w / 2 + (j - (n - 1) / 2) * 1.9;
				bogenfeld(b, F, u, 1, yT + 1.2 + k * 3.5, yT + 3 + k * 3.5, t + 0.1, k === 1 && j === 0 ? licht('#FFD9A0', 0.5) : {farbe: '#3A3540'}, false);
			}
		}
		if (i === 1) {
			// Balkon des Hauses Römer und Uhr im Giebel
			b.balken(F.P(0.6, y0 + 6.1, t + 0.8), F.P(w - 0.6, y0 + 6.1, t + 0.8), 1.5, 0.35, stein);
			for (let u = 0.7; u < w - 0.6; u += 0.55) b.balken(F.P(u, y0 + 6.2, t + 1.45), F.P(u, y0 + 7.2, t + 1.45), 0.13, 0.13, stein, 2);
			b.balken(F.P(0.6, y0 + 7.25, t + 1.45), F.P(w - 0.6, y0 + 7.25, t + 1.45), 0.22, 0.16, stein);
			const c = F.P(w / 2, yT + 6.4, t + 0.14);
			const ring = (r: number, tt: number, look: Look) => b.poly(Array.from({length: 18}, (_, k) => F.P(w / 2 + Math.cos((k / 18) * 6.283) * r, yT + 6.4 + Math.sin((k / 18) * 6.283) * r, t + tt)), {...look, ohneKante: true}, [F.n[0], 0, F.n[1]]);
			ring(1.25, 0.16, {farbe: '#2F4F7A', flut: 0.5});
			ring(1.02, 0.2, {farbe: '#E9D9A8', flut: 0.9});
			void c;
			// Türmchen (Langer Franz angedeutet)
			b.spitze(rechteck([F.P(w / 2, 0, 0.3)[0], F.P(w / 2, 0, 0.3)[2]], 0.6, 0.6), yT + h.giebel + 0.4, [F.P(w / 2, 0, 0.3)[0], yT + h.giebel + 3.4, F.P(w / 2, 0, 0.3)[2]], {farbe: SCHIEFER});
		}
		p.push({p: F.P(w / 2, y0 + 3, t + 3), farbe: WARM, groesse: 3.4, staerke: 0.35});
	});
	// Gerechtigkeitsbrunnen: achteckiges Becken, Pfeiler, Figur (stilisiert)
	const br: V2 = [-6, 238];
	b.prism(vieleck(br, 4.3, 8, 0.39), G, G + 1.05, {farbe: ROT, flut: 0.4}, {farbe: '#C28D78'});
	b.prism(vieleck(br, 3.7, 8, 0.39), G + 1.05, G + 1.1, {farbe: '#4E6E86', mat: MAT.glas}, {farbe: '#4E6E86', mat: MAT.glas});
	b.box(br, 0.75, 0.75, G + 1, G + 3.4, {farbe: ROT, flut: 0.5});
	b.zylinder(br, 0.3, 0.42, G + 3.4, G + 5.1, {farbe: '#5F6F5E', flut: 0.6}, {n: 8});
	b.balken([br[0] - 0.9, G + 4.8, br[1]], [br[0] + 0.9, G + 4.9, br[1]], 0.14, 0.14, {farbe: '#5F6F5E', flut: 0.6});
	// Ostzeile: sechs Fachwerkhäuser gegenüber dem Römer (Fassaden nach Westen)
	const west: V2[] = [[27.4, 262.4], [27.9, 256.4], [28.4, 249.6], [28.7, 243.2], [29, 236.6], [29.2, 230.6], [29.4, 224.2]];
	const putz = ['#E8DCC6', '#D9C29E', '#E4D3B6', '#CFA98C', '#E2D6C0', '#D8BC96'];
	for (let i = 0; i < 6; i++) {
		const F = flaeche(west[i], west[i + 1]);
		const w = F.l;
		const hT = 15 + (i % 3) * 0.9;
		const hG = 8.5 + ((i * 2) % 3) * 0.6;
		const holz: Look = {farbe: i % 2 ? '#5A3A2E' : '#6E3B30', flut: 0.35, ohneKante: true};
		const t = 0.55;
		const wand: Look = {farbe: putz[i], flut: 0.6, ohneKante: true};
		feld(b, F, 0, w, G, G + hT, t, wand);
		b.poly([F.P(0, G + hT, t), F.P(w, G + hT, t), F.P(w / 2, G + hT + hG, t)], wand);
		b.poly([F.P(w, G + hT, -0.4), F.P(0, G + hT, -0.4), F.P(w / 2, G + hT + hG, -0.4)], wand);
		for (const s of [0, 1]) {
			const A = F.P(s ? w + 0.3 : -0.3, G + hT - 0.3, t + 0.5);
			const B = F.P(w / 2, G + hT + hG + 0.2, t + 0.5);
			const C = F.P(w / 2, G + hT + hG + 0.2, -9);
			const D = F.P(s ? w + 0.3 : -0.3, G + hT - 0.3, -9);
			b.poly(s ? [A, D, C, B] : [D, A, B, C], {farbe: SCHIEFER, mat: MAT.dach, extra: 0.9});
		}
		// Erdgeschoss mit Bogenfenstern, darüber Fachwerkraster mit Streben und Andreaskreuzen
		for (let k = 0; k < 3; k++) bogenfeld(b, F, (w * (k + 0.5)) / 3, w / 3 - 0.55, G + 0.2, G + 3.5, t + 0.05, licht('#FFC47A', 0.6), false);
		const et = [4, 7.6, 11.2, hT];
		for (const y of et) b.balken(F.P(0, G + y, t + 0.05), F.P(w, G + y, t + 0.05), 0.2, 0.3, holz, 4);
		for (let e = 0; e < 3; e++) {
			const ya = G + et[e];
			const yb = G + et[e + 1];
			const n = 4;
			for (let k = 0; k <= n; k++) b.balken(F.P((w * k) / n, ya, t + 0.04), F.P((w * k) / n, yb, t + 0.04), 0.2, 0.16, holz, 2);
			b.balken(F.P(0, ya + 1.05, t + 0.04), F.P(w, ya + 1.05, t + 0.04), 0.14, 0.14, holz, 2);
			for (let k = 0; k < n; k++) {
				const u0 = (w * k) / n;
				const u1 = (w * (k + 1)) / n;
				b.balken(F.P(u0, ya, t + 0.04), F.P(u1, ya + 1.05, t + 0.04), 0.1, 0.12, holz, 2);
				b.balken(F.P(u1, ya, t + 0.04), F.P(u0, ya + 1.05, t + 0.04), 0.1, 0.12, holz, 2);
				feld(b, F, u0 + 0.25, u1 - 0.25, ya + 1.3, Math.min(yb - 0.35, ya + 3), t + 0.03, (k + e + i) % 3 === 0 ? {farbe: '#2F3440'} : licht('#FFD08E', 0.5));
				feld(b, F, (u0 + u1) / 2 - 0.05, (u0 + u1) / 2 + 0.05, ya + 1.3, Math.min(yb - 0.35, ya + 3), t + 0.07, holz);
			}
		}
		for (const u of [0.3, 0.5, 0.7]) b.balken(F.P(w * u, G + hT, t + 0.04), F.P(w * u, G + hT + hG * (1 - Math.abs(2 * u - 1)) - 0.3, t + 0.04), 0.14, 0.16, holz, 2);
		b.balken(F.P(w * 0.22, G + hT + hG * 0.42, t + 0.04), F.P(w * 0.78, G + hT + hG * 0.42, t + 0.04), 0.16, 0.18, holz, 2);
		feld(b, F, w / 2 - 0.45, w / 2 + 0.45, G + hT + 0.9, G + hT + 2.6, t + 0.08, licht('#FFD08E', 0.45));
	}
};

/* ------------------------------------------------------------------ Kaiserdom: Westturm */

/** Domturm (95 m): zwei quadratische Geschosse, Achteck mit Maßwerkfenstern und Strebepfeilern, gerippte Kuppel mit Laterne und Kreuz. */
const domturm: Bau = (b, p) => {
	const c: V2 = [195.8, 267.9];
	const rot = -0.137;
	const stein = (k = 1): Look => ({farbe: tint('#B06A56', k), flut: 0.85, mat: MAT.mauer, seed: 12, ohneKante: true});
	const geschoss = (h: number, y0: number, y1: number, k: number) => {
		const foot = rechteck(c, h, h, rot);
		b.prism(foot, G + y0, G + y1, {farbe: tint('#A8604E', k), flut: 0.8}, {farbe: '#7B4A40'});
		for (let i = 0; i < 4; i++) {
			const F = flaeche(foot[i], foot[(i + 1) % 4]);
			// Eckstrebepfeiler mit Fialen
			for (const u of [0.4, F.l - 0.4]) {
				const q = F.P(u, 0, 0.7);
				b.box([q[0], q[2]], 0.95, 0.95, G + y0, G + y1 + 1.2, stein(1.05), rot);
				b.spitze(rechteck([q[0], q[2]], 0.95, 0.95, rot), G + y1 + 1.2, [q[0], G + y1 + 5.4, q[2]], stein(1.1));
			}
			// hohe Maßwerkfenster und Blendbögen
			const n = 2;
			for (let k2 = 0; k2 < n; k2++) {
				const u = (F.l * (k2 + 0.5)) / n;
				bogenfeld(b, F, u, F.l / n - 2.4, G + y0 + (y1 - y0) * 0.2, G + y1 - 2.2, 0.12, stein(1.2), true);
				bogenfeld(b, F, u, F.l / n - 3.3, G + y0 + (y1 - y0) * 0.22, G + y1 - 2.9, 0.2, {farbe: '#33201F', flut: 0.12}, true);
				feld(b, F, u - 0.14, u + 0.14, G + y0 + (y1 - y0) * 0.22, G + y1 - 3.6, 0.28, stein(1.15));
			}
			feld(b, F, 0, F.l, G + y1 - 0.7, G + y1 + 0.3, 0.4, stein(1.25));
		}
	};
	geschoss(8.6, 0, 27, 0.95);
	geschoss(8.1, 27, 47, 1);
	// Achteckgeschoss
	const okt = vieleck(c, 7.7, 8, Math.PI / 8 + rot);
	b.prism(okt, G + 47, G + 70, {farbe: '#AE6855', flut: 0.9}, {farbe: '#7B4A40'});
	for (let i = 0; i < 8; i++) {
		const F = flaeche(okt[i], okt[(i + 1) % 8]);
		bogenfeld(b, F, F.l / 2, F.l - 1.7, G + 50, G + 68, 0.12, stein(1.25), true);
		bogenfeld(b, F, F.l / 2, F.l - 2.6, G + 50.6, G + 67, 0.2, {farbe: '#33201F', flut: 0.15}, true);
		feld(b, F, F.l / 2 - 0.13, F.l / 2 + 0.13, G + 50.6, G + 65.6, 0.28, stein(1.2));
		feld(b, F, 0, F.l, G + 69.3, G + 70.4, 0.35, stein(1.3));
		const q = okt[i];
		b.box(q, 0.7, 0.7, G + 47, G + 71, stein(1.1), rot);
		b.spitze(rechteck(q, 0.8, 0.8, rot), G + 71, [q[0], G + 77.5, q[1]], stein(1.15));
	}
	// Kuppelhaube: acht Rippen, steil gewölbt, Laterne
	const ring = (r: number, y: number) => vieleck(c, r, 8, Math.PI / 8 + rot).map((q) => [q[0], G + y, q[1]] as V3);
	const prof: [number, number][] = [[7.1, 70], [6.7, 74], [5.8, 78], [4.4, 81.6], [2.7, 84.6], [1.7, 86.2]];
	b.ringe(prof.map(([r, y]) => ring(r, y)), {farbe: '#8A5548', flut: 0.8, ohneKante: true});
	for (let i = 0; i < 8; i++) for (let k = 0; k < prof.length - 1; k++) b.balken(ring(prof[k][0] * 1.02, prof[k][1])[i], ring(prof[k + 1][0] * 1.02, prof[k + 1][1])[i], 0.42, 0.42, stein(1.3), 4);
	b.prism(vieleck(c, 1.5, 8, 0.39), G + 86, G + 90.4, stein(1.15), null);
	b.spitze(vieleck(c, 1.7, 8, 0.39), G + 90.4, [c[0], G + 95, c[1]], stein(1.1));
	b.mast(c, G + 94.4, G + 97.4, 0.14, 0.08, {farbe: '#E9C46A', mat: MAT.licht, extra: 0.5}, 5);
	b.balken([c[0] - 0.7, G + 96.4, c[1]], [c[0] + 0.7, G + 96.4, c[1]], 0.14, 0.14, licht('#E9C46A', 0.5));
	for (let i = 0; i < 4; i++) {
		const q = vieleck(c, 13, 4, rot)[i];
		p.push({p: [q[0], G + 1.5, q[1]], farbe: WARM, groesse: 3.6, staerke: 0.4});
	}
	// Dachreiter über der Vierung
	const v: V2 = [231, 271];
	b.spitze(vieleck(v, 1.5, 8), G + 41, [v[0], G + 56, v[1]], {farbe: '#6E7F78'});
};

/* ------------------------------------------------------------------ Paulskirche, Nikolaikirche, Katharinenkirche, Dreikönigskirche */

const kirchtuerme: Bau = (b, p) => {
	// Katharinenkirche: barocke Haube mit Laterne (54 m)
	const k: V2 = [-204.4, 567.5];
	const s: Look = {farbe: '#B98A74', flut: 0.6};
	b.box(k, 4, 4, G + 30, G + 37.6, s, 0.47, {farbe: SCHIEFER, mat: MAT.dach});
	const kr = (r: number, y: number) => vieleck(k, r, 8, 0.47 + Math.PI / 8).map((q) => [q[0], G + y, q[1]] as V3);
	b.ringe([kr(4.6, 37.6), kr(4.2, 39.6), kr(2.7, 41.6), kr(1.9, 43)], {farbe: SCHIEFER, mat: MAT.dach, extra: 0.5});
	b.prism(vieleck(k, 1.7, 8, 0.4), G + 43, G + 46.4, s, null);
	b.ringe([kr(2.2, 46.4), kr(1.9, 47.6), kr(0.6, 50.2), kr(0.08, 54)], {farbe: SCHIEFER, mat: MAT.dach});
	p.push({p: [k[0], G + 45, k[1]], farbe: WARM, groesse: 2.4, staerke: 0.5});
	// Hauptwache: Dachgauben + Lichtband
	const F = flaeche([-258, 586.1], [-236.6, 582.5]);
	for (let i = 0; i < 5; i++) bogenfeld(b, F, (F.l * (i + 0.5)) / 5, 2.5, G + 0.2, G + 4.2, 0.15, licht('#FFC47A', 0.55), false);
	feld(b, F, 0, F.l, G + 5.2, G + 5.8, 0.25, {farbe: ROT, flut: 0.6});
	for (const u of [0.35, F.l - 0.35]) feld(b, F, u - 0.35, u + 0.35, G, G + 5.6, 0.2, {farbe: ROT, flut: 0.6});
	// Eschenheimer Turm (47 m): runder Wehrturm mit Haupthelm und vier Ecktürmchen
	const e: V2 = [-268, 905];
	b.zylinder(e, 5, 4.9, G, G + 27, {farbe: '#B79C84', mat: MAT.mauer, flut: 0.6, seed: 4, ohneKante: true}, {n: 24});
	b.zylinder(e, 5.8, 5.8, G + 27, G + 29.4, {farbe: '#C6AE96', flut: 0.6}, {n: 24});
	b.zylinder(e, 4.9, 0.05, G + 29.4, G + 47, {farbe: SCHIEFER, mat: MAT.dach, extra: 0.6}, {n: 24});
	for (let i = 0; i < 4; i++) {
		const q: V2 = [e[0] + Math.cos(0.7 + (i * Math.PI) / 2) * 5.2, e[1] + Math.sin(0.7 + (i * Math.PI) / 2) * 5.2];
		b.zylinder(q, 1.2, 1.2, G + 25, G + 32, {farbe: '#C6AE96', flut: 0.6}, {n: 10});
		b.zylinder(q, 1.5, 0.03, G + 32, G + 38, {farbe: SCHIEFER, mat: MAT.dach}, {n: 10});
	}
};

/* ------------------------------------------------------------------ Alte Oper */

const alteOper: Bau = (b, p) => {
	const F = flaeche([-747.8, 840.4], [-714.5, 827.6]);
	void F;
	const stein: Look = {farbe: '#DCC9AC', flut: 0.95, ohneKante: true};
	// Südfront zum Opernplatz: Loggia mit fünf Bögen, Säulenpaaren, Balustrade
	const V = flaeche([-741.5, 836.4], [-713.5, 826]);
	b.quad(V.P(0, G, 1.2), V.P(V.l, G, 1.2), V.P(V.l, G + 20.6, 1.2), V.P(0, G + 20.6, 1.2), stein);
	b.quad(V.P(0, G + 20.6, 1.2), V.P(V.l, G + 20.6, 1.2), V.P(V.l, G + 20.6, -6), V.P(0, G + 20.6, -6), stein);
	for (const u of [0, V.l]) b.quad(V.P(u, G, u ? 1.2 : -6), V.P(u, G, u ? -6 : 1.2), V.P(u, G + 20.6, u ? -6 : 1.2), V.P(u, G + 20.6, u ? 1.2 : -6), stein);
	for (let i = 0; i < 5; i++) {
		const u = (V.l * (i + 0.5)) / 5;
		bogenfeld(b, V, u, 4.2, G + 0.4, G + 7.6, 1.32, licht('#FFC98A', 0.7), false);
		bogenfeld(b, V, u, 4.4, G + 9.4, G + 17.6, 1.32, licht('#FFD39A', 0.85), false);
		feld(b, V, u - 0.08, u + 0.08, G + 9.4, G + 17.4, 1.42, stein);
		feld(b, V, u - 2.2, u + 2.2, G + 13.4, G + 13.6, 1.42, stein);
	}
	for (let i = 0; i <= 5; i++) {
		const u = Math.min(V.l - 0.5, Math.max(0.5, (V.l * i) / 5));
		const q = V.P(u, 0, 1.7);
		b.zylinder([q[0], q[2]], 0.42, 0.36, G + 9, G + 18.2, {...stein, farbe: '#EADBC2'}, {n: 10});
	}
	for (const [y, h] of [
		[8.2, 0.7],
		[18.4, 0.8],
		[20.6, 1.3],
	])
		feld(b, V, -0.3, V.l + 0.3, G + y, G + y + h, 2.1, stein);
	// Oberbau mit Dreiecksgiebel, Pegasus-Akzent (abstrahiert) auf dem First
	const H = flaeche([-738.6, 845], [-714.6, 836.1]);
	const gi = (t: number) => b.poly([H.P(-1, G + 31.6, t), H.P(H.l + 1, G + 31.6, t), H.P(H.l / 2, G + 38.6, t)], {...stein, farbe: '#D5BF9F'});
	gi(0.7);
	b.balken(H.P(-1.4, G + 31.6, 0.8), H.P(H.l / 2, G + 38.9, 0.8), 0.8, 0.8, stein);
	b.balken(H.P(H.l + 1.4, G + 31.6, 0.8), H.P(H.l / 2, G + 38.9, 0.8), 0.8, 0.8, stein);
	feld(b, H, 0, H.l, G + 21, G + 31.8, 0.55, stein);
	for (let i = 0; i < 5; i++) bogenfeld(b, H, (H.l * (i + 0.5)) / 5, 2.6, G + 23, G + 29.6, 0.62, licht('#FFD39A', 0.7), false);
	const o = H.P(H.l / 2, 0, 0);
	b.box([o[0], o[2]], 1.1, 0.8, G + 38.6, G + 40, {farbe: '#6B7F78', flut: 0.6}, -0.36);
	b.balken([o[0] - 1.6, G + 41.2, o[2] + 0.6], [o[0] + 1.6, G + 41.8, o[2] - 0.6], 0.8, 1.2, {farbe: '#6B7F78', flut: 0.6});
	b.balken([o[0], G + 41.6, o[2]], [o[0] - 1.2, G + 44.4, o[2] + 1], 0.25, 1.4, {farbe: '#6B7F78', flut: 0.6});
	b.balken([o[0], G + 41.6, o[2]], [o[0] + 0.9, G + 44.4, o[2] + 1.2], 0.25, 1.4, {farbe: '#6B7F78', flut: 0.6});
	// Opernplatz-Brunnen
	const br: V2 = [-700, 792];
	b.zylinder(br, 8.6, 8.6, G, G + 0.8, {farbe: '#B9AD98'}, {n: 32, deckel: {farbe: '#4E6E86', mat: MAT.glas}});
	b.zylinder(br, 0.8, 2.8, G + 0.8, G + 3, {farbe: '#C9BCA6', flut: 0.6}, {n: 16, deckel: {farbe: '#5E7E96', mat: MAT.glas}});
	p.push({p: [br[0], G + 3.6, br[1]], farbe: [0.8, 0.92, 1], groesse: 4.4, staerke: 0.5});
	for (const u of [2, V.l - 2]) p.push({p: V.P(u, G + 6, 6), farbe: WARM, groesse: 3.4, staerke: 0.6});
};

/* ------------------------------------------------------------------ Hauptbahnhof */

/** Fünf tonnengewölbte Bahnsteighallen (Stahl/Glas), Empfangsgebäude mit großem Rundbogenfenster, Uhr und Atlas-Gruppe (stilisiert). */
const hauptbahnhof: Bau = (b, p) => {
	const o: V2 = [-1568.8, -127];
	const d: V2 = [0.8469, 0.5318];
	const n: V2 = [0.5318, -0.8469];
	const L = 182;
	const P = (s: number, q: number, y: number): V3 => [o[0] + d[0] * s + n[0] * q, y, o[1] + d[1] * s + n[1] * q];
	const breiten = [25, 50.5, 50.5, 50.5, 25];
	let q0 = 0;
	breiten.forEach((w, k) => {
		const gross = w > 30;
		const yk = G + (gross ? 9 : 8);
		const pf = gross ? 19.6 : 11;
		const N = 16;
		const bog = (t: number) => {
			const a = Math.PI * (1 - t);
			return [w / 2 + (Math.cos(a) * w) / 2, yk + Math.sin(a) ** 0.86 * pf];
		};
		for (let i = 0; i < N; i++) {
			const [a, ya] = bog(i / N);
			const [c, yc] = bog((i + 1) / N);
			const glas = i > 2 && i < N - 3;
			b.quad(P(0, q0 + a, ya), P(0, q0 + c, yc), P(L, q0 + c, yc), P(L, q0 + a, ya), glas ? f('#8FA2AE', 'glas', 20 + k, {flut: 0.1}) : {farbe: '#6F7880', mat: MAT.dach});
			b.quad(P(L, q0 + a, ya - 0.3), P(L, q0 + c, yc - 0.3), P(0, q0 + c, yc - 0.3), P(0, q0 + a, ya - 0.3), {farbe: '#59626A', flut: 0.35, ohneKante: true});
		}
		// Binder
		for (let s = 0; s <= L + 0.1; s += L / 13) for (let i = 0; i < N; i++) {
			const [a, ya] = bog(i / N);
			const [c, yc] = bog((i + 1) / N);
			b.balken(P(s, q0 + a, ya + 0.15), P(s, q0 + c, yc + 0.15), 0.6, 0.5, {farbe: '#A9B4BC', mat: MAT.metall}, 2);
		}
		// verglaste Westschürzen
		const pts: V3[] = [];
		for (let i = 0; i <= N; i++) {
			const [a, ya] = bog(i / N);
			pts.push(P(0.4, q0 + a, ya));
		}
		b.poly(pts, licht('#CFE0EA', 0.25), [-d[0], 0, -d[1]]);
		q0 += w;
	});
	// Laterne/Oberlicht auf den Scheiteln
	// Empfangsgebäude: große Vorhalle mit Rundbogenfenster zum Kaiserstraßen-Platz (Osten)
	const E = flaeche([-1310.5, -158], [-1277, -104.8]);
	const stein: Look = {farbe: '#CDB694', flut: 0.8, ohneKante: true};
	const m = E.l / 2;
	b.quad(E.P(m - 17, G, 1), E.P(m + 17, G, 1), E.P(m + 17, G + 25, 1), E.P(m - 17, G + 25, 1), stein);
	b.poly([E.P(m - 17, G + 25, 1), E.P(m + 17, G + 25, 1), E.P(m + 12, G + 30.4, 1), E.P(m, G + 32.6, 1), E.P(m - 12, G + 30.4, 1)], stein);
	bogenfeld(b, E, m, 24, G + 6.2, G + 26.8, 1.2, stein, false);
	bogenfeld(b, E, m, 21, G + 7, G + 25.2, 1.35, licht('#FFD092', 0.75), false);
	for (let i = -3; i <= 3; i++) feld(b, E, m + i * 2.9 - 0.16, m + i * 2.9 + 0.16, G + 7, G + 15 + Math.sqrt(Math.max(0, 10.4 ** 2 - (i * 2.9) ** 2)), 1.5, {farbe: '#6E6458', flut: 0.3});
	for (const y of [11, 14.7]) feld(b, E, m - 10.4, m + 10.4, G + y, G + y + 0.35, 1.5, {farbe: '#6E6458', flut: 0.3});
	for (let i = 0; i < 5; i++) bogenfeld(b, E, m + (i - 2) * 6, 4.2, G, G + 5.2, 1.3, licht('#FFE0AE', 0.8), false);
	for (const s of [-1, 1]) {
		const q = E.P(m + s * 19.6, 0, -1.5);
		b.box([q[0], q[2]], 3.4, 3.4, G, G + 30, stein, Math.atan2(E.d[1], E.d[0]), {farbe: SCHIEFER, mat: MAT.dach});
		b.spitze(rechteck([q[0], q[2]], 3.6, 3.6, Math.atan2(E.d[1], E.d[0])), G + 30, [q[0], G + 37, q[2]], {farbe: SCHIEFER, mat: MAT.dach});
	}
	// Atlas mit Weltkugel
	const at = E.P(m, 0, 0.6);
	b.box([at[0], at[2]], 2.6, 1.2, G + 32.2, G + 34, stein, Math.atan2(E.d[1], E.d[0]));
	b.zylinder([at[0], at[2]], 0.9, 1, G + 34, G + 37, {farbe: '#5F7A70', flut: 0.6}, {n: 8});
	b.ringe(Array.from({length: 7}, (_, i) => vieleck([at[0], at[2]], Math.max(0.05, Math.sin((Math.PI * i) / 6) * 1.5), 10).map((q) => [q[0], G + 38.4 - Math.cos((Math.PI * i) / 6) * 1.5, q[1]] as V3)), {farbe: '#5F7A70', flut: 0.6, ohneKante: true});
	p.push({p: E.P(m, G + 4, 8), farbe: WARM, groesse: 5, staerke: 0.5});
};

/* ------------------------------------------------------------------ Großmarkthalle */

const markthalle: Bau = (b, p) => {
	// Achse der Halle (Sonnemannstraße): 15 Tonnenschalen quer zur Längsachse, zwei Kopfbauten aus Klinker
	const a: V2 = [1443, 143];
	const e: V2 = [1628, 176];
	const l = Math.hypot(e[0] - a[0], e[1] - a[1]);
	const d: V2 = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
	const n: V2 = [d[1], -d[0]];
	const F = (s: number, q: number): V2 => [a[0] + d[0] * s + n[0] * q, a[1] + d[1] * s + n[1] * q];
	const klinker = '#9A5B46';
	const rot = Math.atan2(d[1], d[0]);
	const box = (s0: number, s1: number, h: number, y1: number, look: Look) => b.prism([F(s0, h), F(s1, h), F(s1, -h), F(s0, -h)], G, G + y1, look, {farbe: '#77736C', mat: MAT.dach});
	box(0, l, 25, 16.5, f('#B7A591', 'markthalle', 31, {flut: 0.35}));
	box(-20, 0, 27, 32, f(klinker, 'backstein', 32, {flut: 0.25}));
	box(l, l + 20, 27, 32, f(klinker, 'backstein', 33, {flut: 0.25}));
	box(-34, -20, 21, 19, f(klinker, 'backstein', 34));
	box(l + 20, l + 34, 21, 19, f(klinker, 'backstein', 35));
	for (const s of [-10, l + 10]) for (const q of [-19, 19]) b.box(F(s, q), 5.4, 5.4, G + 32, G + 36.5, f(klinker, 'backstein', 36), rot, {farbe: '#77736C', mat: MAT.dach});
	const N = 15;
	const w = l / N;
	const m = 8;
	for (let i = 0; i < N; i++) {
		for (let k = 0; k < m; k++) {
			const t0 = k / m;
			const t1 = (k + 1) / m;
			const y = (t: number) => G + 16.5 + Math.sin(Math.PI * t) * 6.4;
			const A = F(i * w + t0 * w, 25.6);
			const B = F(i * w + t1 * w, 25.6);
			const C = F(i * w + t1 * w, -25.6);
			const D = F(i * w + t0 * w, -25.6);
			b.quad([A[0], y(t0), A[1]], [B[0], y(t1), B[1]], [C[0], y(t1), C[1]], [D[0], y(t0), D[1]], {farbe: k % 2 ? '#C3BCAF' : '#CBC4B7', flut: 0.12, ohneKante: true});
		}
		for (const s of [1, -1]) {
			const G2 = s > 0 ? flaeche(F(i * w, 25.2), F((i + 1) * w, 25.2)) : flaeche(F((i + 1) * w, -25.2), F(i * w, -25.2));
			bogenfeld(b, G2, w / 2, w - 1.2, G + 16.5, G + 22.6, 0.1, licht('#FFE0B0', 0.4), false);
		}
	}
	p.push({p: [1535, G + 6, 118], farbe: WARM, groesse: 4, staerke: 0.3});
};

/* ------------------------------------------------------------------ MyZeil */

/** Glasfassade zur Zeil mit Trichter („Vortex“): Dreiecksnetz, das sich an einer Stelle in das Gebäude hineinzieht. */
const myzeil: Bau = (b, p) => {
	const F = flaeche([-33, 657.3], [8, 670.7]);
	const h = 25;
	const nU = 14;
	const nY = 9;
	const trichter = (u: number, y: number) => {
		const r = Math.hypot((u - F.l * 0.56) / 9, (y - 12.5) / 7.5);
		return 0.9 - 9.5 * Math.max(0, 1 - r) ** 1.6 + 1.1 * Math.sin(u * 0.24) * Math.sin((y / h) * Math.PI);
	};
	const P = (i: number, j: number): V3 => {
		const u = (F.l * i) / nU;
		const y = (h * j) / nY;
		return F.P(u, G + y, trichter(u, y));
	};
	for (let i = 0; i < nU; i++)
		for (let j = 0; j < nY; j++) {
			const farbe = j > 6 ? '#8FC4E8' : j > 3 ? '#BFE3D8' : '#FFE2AE';
			const L = (k: number): Look => ({farbe, mat: MAT.licht, extra: 0.2 + 0.24 * k, ohneKante: true});
			b.poly([P(i, j), P(i + 1, j), P(i + 1, j + 1)], L((i * 7 + j * 3) % 3 === 0 ? 1 : 0.4));
			b.poly([P(i, j), P(i + 1, j + 1), P(i, j + 1)], L((i * 5 + j) % 4 === 0 ? 1 : 0.5));
			const s: Look = {farbe: '#D8DEE2', mat: MAT.metall, flut: 0.2};
			b.balken(P(i, j), P(i + 1, j), 0.12, 0.12, s, 2);
			b.balken(P(i, j), P(i, j + 1), 0.12, 0.12, s, 2);
			b.balken(P(i, j), P(i + 1, j + 1), 0.1, 0.1, s, 2);
		}
	p.push({p: F.P(F.l * 0.5, G + 5, 6), farbe: [1, 0.86, 0.62], groesse: 6, staerke: 0.5});
	void lerp;
	void skaliert;
};

export const ALTSTADT_MODELLE: {id: string; bau: Bau}[] = [
	{id: 'roemer', bau: roemer},
	{id: 'dom', bau: domturm},
	{id: '_tuerme', bau: kirchtuerme},
	{id: 'alteOper', bau: alteOper},
	{id: 'hauptbahnhof', bau: hauptbahnhof},
	{id: 'markthalle', bau: markthalle},
	{id: 'myzeil', bau: myzeil},
];

export const baueAltstadt = (): {meshes: Map<string, MeshData>; punkte: Map<string, LichtPunkt[]>} => {
	const meshes = new Map<string, MeshData>();
	const punkte = new Map<string, LichtPunkt[]>();
	for (const {id, bau} of ALTSTADT_MODELLE) {
		const b = new MeshBuilder();
		const p: LichtPunkt[] = [];
		bau(b, p);
		meshes.set(`${id}#modell`, b.data());
		punkte.set(id, p);
	}
	return {meshes, punkte};
};
