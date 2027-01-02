import type {LichtPunkt} from '../gl/renderer.ts';
import {lerp, type V2, type V3} from '../math.ts';
import {type Look, MAT, MeshBuilder, type MeshData, rechteck, tint} from '../mesh.ts';

/**
 * Die acht Mainbrücken der Innenstadt als individuelle Modelle. Achsen und Fahrbahnhöhen aus ALKIS/LoD2 (Wasserspiegel = 0),
 * Tragwerk, Pfeiler, Farben und Beleuchtung nach Fotos. Der Eiserne Steg ist für Nahfahrten ausgearbeitet.
 */

type Bau = (b: MeshBuilder, p: LichtPunkt[]) => void;
const licht = (farbe: string, k = 1): Look => ({farbe, mat: MAT.licht, extra: k, ohneKante: true});
const stahl = (farbe: string, flut = 0): Look => ({farbe, mat: MAT.metall, flut});
const WARM: [number, number, number] = [1, 0.8, 0.5];

/** Lokales Koordinatensystem einer Brücke: s entlang der Achse (m), q quer (m, rechts der Achse), y Höhe. */
const achse = (a: V2, e: V2) => {
	const l = Math.hypot(e[0] - a[0], e[1] - a[1]);
	const d: V2 = [(e[0] - a[0]) / l, (e[1] - a[1]) / l];
	const n: V2 = [d[1], -d[0]];
	return {l, rot: Math.atan2(d[1], d[0]), P: (s: number, q: number, y: number): V3 => [a[0] + d[0] * s + n[0] * q, y, a[1] + d[1] * s + n[1] * q], F: (s: number, q: number): V2 => [a[0] + d[0] * s + n[0] * q, a[1] + d[1] * s + n[1] * q]};
};
type Achse = ReturnType<typeof achse>;

const strom = (b: MeshBuilder, A: Achse, s: number, halbS: number, halbQ: number, y0: number, y1: number, look: Look, spitz = 1.6) => {
	// Strompfeiler mit zugespitzten Köpfen (Eisbrecher)
	const foot: V2[] = [A.F(s - halbS, -halbQ), A.F(s, -halbQ - spitz * halbS), A.F(s + halbS, -halbQ), A.F(s + halbS, halbQ), A.F(s, halbQ + spitz * halbS), A.F(s - halbS, halbQ)];
	b.prism(foot.reverse(), y0, y1, look, {farbe: tint(look.farbe, 1.12)});
};

/** Fahrbahnplatte mit Gesimsband; `h(s)` = Oberkante. */
const platte = (b: MeshBuilder, A: Achse, s0: number, s1: number, halb: number, h: (s: number) => number, dicke: number, o: {n?: number; belag?: string; seite?: Look; gehweg?: number; bohlen?: boolean} = {}) => {
	const n = o.n ?? Math.max(2, Math.ceil((s1 - s0) / 9));
	const seite = o.seite ?? {farbe: '#B9B2A6'};
	for (let i = 0; i < n; i++) {
		const a = lerp(s0, s1, i / n);
		const c = lerp(s0, s1, (i + 1) / n);
		const ha = h(a);
		const hc = h(c);
		const g = o.gehweg ?? 0;
		if (g > 0) {
			b.quad(A.P(a, halb - g, ha), A.P(c, halb - g, hc), A.P(c, -halb + g, hc), A.P(a, -halb + g, ha), {farbe: o.belag ?? '#5F6268', mat: MAT.strasse, ohneKante: true});
			for (const q of [-1, 1]) b.quad(A.P(a, q > 0 ? halb : -halb + g, ha + 0.15), A.P(c, q > 0 ? halb : -halb + g, hc + 0.15), A.P(c, q > 0 ? halb - g : -halb, hc + 0.15), A.P(a, q > 0 ? halb - g : -halb, ha + 0.15), {farbe: '#A9A296', mat: MAT.promenade, ohneKante: true});
		} else b.quad(A.P(a, halb, ha), A.P(c, halb, hc), A.P(c, -halb, hc), A.P(a, -halb, ha), {farbe: o.belag ?? '#8C8478', mat: o.bohlen ? MAT.dach : MAT.promenade, extra: 1, ohneKante: true});
		for (const q of [-1, 1]) b.quad(A.P(q > 0 ? a : c, q * halb, (q > 0 ? ha : hc) - dicke), A.P(q > 0 ? c : a, q * halb, (q > 0 ? hc : ha) - dicke), A.P(q > 0 ? c : a, q * halb, (q > 0 ? hc : ha) + 0.2), A.P(q > 0 ? a : c, q * halb, (q > 0 ? ha : hc) + 0.2), {...seite, ohneKante: true});
		b.quad(A.P(a, -halb, ha - dicke), A.P(c, -halb, hc - dicke), A.P(c, halb, hc - dicke), A.P(a, halb, ha - dicke), {farbe: tint(seite.farbe, 0.55), ohneKante: true});
	}
};

const gelaender = (b: MeshBuilder, A: Achse, s0: number, s1: number, q: number, h: (s: number) => number, look: Look, schritt = 2.4, hoehe = 1.1) => {
	const n = Math.max(1, Math.round((s1 - s0) / schritt));
	for (let i = 0; i < n; i++) {
		const a = lerp(s0, s1, i / n);
		const c = lerp(s0, s1, (i + 1) / n);
		const ya = h(a) + 0.15;
		const yc = h(c) + 0.15;
		b.balken(A.P(a, q, ya + hoehe), A.P(c, q, yc + hoehe), 0.11, 0.09, look);
		b.balken(A.P(a, q, ya + hoehe * 0.5), A.P(c, q, yc + hoehe * 0.5), 0.05, 0.05, look, 2);
		b.balken(A.P(a, q, ya + 0.14), A.P(c, q, yc + 0.14), 0.05, 0.05, look, 2);
		b.balken(A.P(a, q, ya), A.P(a, q, ya + hoehe), 0.09, 0.09, look);
		for (let k = 1; k < 5; k++) {
			const m = lerp(a, c, k / 5);
			b.balken(A.P(m, q, h(m) + 0.29), A.P(m, q, h(m) + 0.1 + hoehe), 0.03, 0.03, look, 2);
		}
	}
};

const laternen = (b: MeshBuilder, p: LichtPunkt[], A: Achse, s0: number, s1: number, qs: number[], h: (s: number) => number, abstand: number, mast = 5.4, farbe = '#46524F') => {
	const n = Math.max(1, Math.round((s1 - s0) / abstand));
	for (let i = 0; i <= n; i++) {
		const s = lerp(s0, s1, i / n);
		for (const q of qs) {
			const y = h(s);
			const c = A.F(s, q);
			b.mast(c, y, y + mast, 0.13, 0.08, stahl(farbe), 6);
			b.zylinder(c, 0.26, 0.34, y + mast, y + mast + 0.55, {farbe: '#FFE9C0', mat: MAT.licht, extra: 0.8, ohneKante: true}, {n: 6});
			p.push({p: [c[0], y + mast + 0.3, c[1]], farbe: WARM, groesse: 2.4, staerke: 0.95});
		}
	}
};

/** Flacher Segmentbogen aus Stein oder Stahl zwischen zwei Pfeilern (Ansichtsfläche + Untersicht). */
const bogen = (b: MeshBuilder, A: Achse, s0: number, s1: number, halb: number, yKaempfer: number, yScheitel: number, h: (s: number) => number, look: Look, n = 12) => {
	const y = (s: number) => {
		const t = (2 * (s - s0)) / (s1 - s0) - 1;
		return yKaempfer + (yScheitel - yKaempfer) * Math.sqrt(Math.max(0, 1 - t * t * 0.96));
	};
	for (let i = 0; i < n; i++) {
		const a = lerp(s0, s1, i / n);
		const c = lerp(s0, s1, (i + 1) / n);
		b.quad(A.P(a, halb, y(a)), A.P(c, halb, y(c)), A.P(c, halb, h(c)), A.P(a, halb, h(a)), {...look, ohneKante: true});
		b.quad(A.P(c, -halb, y(c)), A.P(a, -halb, y(a)), A.P(a, -halb, h(a)), A.P(c, -halb, h(c)), {...look, ohneKante: true});
		b.quad(A.P(a, -halb, y(a)), A.P(c, -halb, y(c)), A.P(c, halb, y(c)), A.P(a, halb, y(a)), {farbe: tint(look.farbe, 0.5), flut: (look.flut ?? 0) * 0.7, ohneKante: true});
	}
};

/* ------------------------------------------------------------------ Eiserner Steg */

/**
 * Genieteter Auslegerträger (1868/1912): Der Obergurt ist über den beiden Strompfeilern am höchsten und hängt zur Mitte und zu den Enden durch –
 * genau diese „Kettenlinie“ macht den Steg unverwechselbar (die alte Welt hatte hier fälschlich einen Bogen). Portale über den Pfeilern,
 * graugrüner Stahl, Holzbohlen, Treppenanlagen beidseits.
 */
const eisernerSteg: Bau = (b, p) => {
	const A = achse([-24.7, 66.2], [12.9, -104]);
	const L = A.l;
	const gruen = '#6F8479';
	const st = stahl(gruen, 0.32);
	const st2 = stahl('#5C7067', 0.28);
	const halb = 2.75;
	// Pfeiler nach OSM-Lage: rund 41 m und 124 m ab Nordende
	const p1 = 42.5;
	const p2 = 124.5;
	const deck = (s: number) => 8 + 0.75 * Math.sin((Math.PI * s) / L);
	const hoehe = (s: number) => {
		// Obergurt über Deck: Pfeiler 8,4 m, Feldmitte 2,1 m, Enden 2,1 m
		const f = (d: number, w: number) => 2.1 + 6.3 * Math.max(0, 1 - d / w) ** 1.65;
		if (s <= p1) return f(p1 - s, p1);
		if (s >= p2) return f(s - p2, L - p2);
		return s < (p1 + p2) / 2 ? f(s - p1, (p2 - p1) / 2) : f(p2 - s, (p2 - p1) / 2);
	};
	platte(b, A, 0, L, halb, deck, 0.45, {n: 48, belag: '#8A7660', bohlen: true, seite: st2});
	const n = 56;
	const S = Array.from({length: n + 1}, (_, i) => (L * i) / n);
	for (const q of [-halb, halb]) {
		for (let i = 0; i < n; i++) {
			const a = S[i];
			const c = S[i + 1];
			// Ober- und Untergurt (genietete Kastenprofile), Zwischengurt
			b.balken(A.P(a, q, deck(a) + hoehe(a)), A.P(c, q, deck(c) + hoehe(c)), 0.42, 0.5, st);
			b.balken(A.P(a, q, deck(a) - 0.2), A.P(c, q, deck(c) - 0.2), 0.36, 0.55, st);
			// Pfosten + gekreuzte Diagonalen
			b.balken(A.P(a, q, deck(a)), A.P(a, q, deck(a) + hoehe(a)), 0.2, 0.26, st);
			b.balken(A.P(a, q, deck(a) + 0.1), A.P(c, q, deck(c) + hoehe(c) - 0.1), 0.13, 0.16, st2, 2);
			b.balken(A.P(a, q, deck(a) + hoehe(a) - 0.1), A.P(c, q, deck(c) + 0.1), 0.13, 0.16, st2, 2);
			// Knotenbleche mit Nieten
			if (i % 2 === 0) {
				const k = A.P(a, q * 1.02, deck(a) + hoehe(a));
				b.balken([k[0], k[1] - 0.45, k[2]], [k[0], k[1] + 0.3, k[2]], 0.62, 0.12, st);
			}
		}
		b.balken(A.P(L, q, deck(L)), A.P(L, q, deck(L) + hoehe(L)), 0.3, 0.3, st);
		gelaender(b, A, 0, L, q * 0.94, deck, stahl('#4F5F58'), 2.6, 1.15);
		// Lichtband im Handlauf
		for (let i = 0; i < n; i++) b.balken(A.P(S[i], q * 0.92, deck(S[i]) + 1.02), A.P(S[i + 1], q * 0.92, deck(S[i + 1]) + 1.02), 0.05, 0.05, licht('#FFDFA8', 0.55), 2);
	}
	// Portale über den Strompfeilern: Rahmen mit Querriegel und Tafel, Auflagerturm
	for (const s of [p1, p2]) {
		const y = deck(s) + hoehe(s);
		for (const q of [-halb, halb]) b.balken(A.P(s, q, deck(s) - 0.8), A.P(s, q, y + 0.9), 0.62, 0.62, st);
		b.balken(A.P(s, -halb, y + 0.5), A.P(s, halb, y + 0.5), 0.5, 0.7, st);
		b.balken(A.P(s, -halb, y - 1.3), A.P(s, halb, y - 1.3), 0.35, 0.4, st);
		b.balken(A.P(s, -halb * 0.8, y - 0.4), A.P(s, halb * 0.8, y - 0.4), 0.16, 1.2, {farbe: '#4F5E5B', ohneKante: true}); // Inschrifttafel bewusst dunkel und ohne Text
		for (const q of [-1, 1]) b.balken(A.P(s, q * halb, y - 2.6), A.P(s, q * halb * 0.2, y - 1.4), 0.2, 0.26, st);
		for (const q of [-halb, halb]) p.push({p: A.P(s, q, y + 1.5), farbe: WARM, groesse: 2.6, staerke: 0.8});
		// Sandsteinpfeiler mit Eisbrecher, Sockel und Abdeckplatte
		const stein: Look = {farbe: '#A98472', mat: MAT.mauer, seed: 33, flut: 0.3};
		strom(b, A, s, 2.9, 5.2, -2, 2.4, stein);
		strom(b, A, s, 2.3, 4.4, 2.4, 6.6, stein);
		strom(b, A, s, 2.6, 4.7, 6.6, 7.2, {farbe: '#C0A48F', flut: 0.3});
	}
	// Queraussteifung unter dem Deck
	for (let i = 0; i <= n; i += 2) b.balken(A.P(S[i], -halb, deck(S[i]) - 0.55), A.P(S[i], halb, deck(S[i]) - 0.55), 0.2, 0.3, st2);
	// Treppentürme: Nordseite (beidseits) und Südseite, Sandstein mit Stufen
	const treppe = (s: number, seite: number, richtung: number, yUnten: number) => {
		const stein: Look = {farbe: '#A98472', mat: MAT.mauer, seed: 7};
		const stufen = 14;
		for (let i = 0; i < stufen; i++) {
			const q0 = seite * (halb + i * 0.55);
			const q1 = seite * (halb + (i + 1) * 0.55);
			const y = lerp(deck(s), yUnten + 0.3, (i + 1) / stufen);
			const f: V2[] = [A.F(s - richtung * 0.2, q0), A.F(s + richtung * 5.4, q0), A.F(s + richtung * 5.4, q1), A.F(s - richtung * 0.2, q1)];
			b.prism(seite * richtung > 0 ? f.reverse() : f, yUnten - 0.2, y, i % 2 ? stein : {...stein, farbe: '#B08B78'}, {farbe: '#C4AE98'});
		}
	};
	b.prism([A.F(-6, -4.4), A.F(1.2, -4.4), A.F(1.2, 4.4), A.F(-6, 4.4)].reverse(), 1.5, deck(0) - 0.1, {farbe: '#A98472', mat: MAT.mauer, seed: 5}, {farbe: '#B9A892', mat: MAT.promenade});
	treppe(-5.4, 1, 1, 2.2);
	treppe(-5.4, -1, 1, 2.2);
	b.prism([A.F(L - 1.2, -4.4), A.F(L + 6, -4.4), A.F(L + 6, 4.4), A.F(L - 1.2, 4.4)].reverse(), 1.5, deck(L) - 0.1, {farbe: '#A98472', mat: MAT.mauer, seed: 6}, {farbe: '#B9A892', mat: MAT.promenade});
	treppe(L, 1, 1, 2.2);
	treppe(L, -1, 1, 2.2);
	laternen(b, p, A, 8, L - 8, [-halb * 0.96, halb * 0.96], deck, 22, 3.4, '#4F5F58');
};

/* ------------------------------------------------------------------ Alte Brücke */

const alteBruecke: Bau = (b, p) => {
	const A = achse([396, 162], [396, -118]);
	const deck = (s: number) => 7.6 + 2.4 * Math.sin((Math.PI * Math.min(A.l, Math.max(0, s))) / A.l);
	const rot: Look = {farbe: '#A5604C', mat: MAT.mauer, seed: 40, flut: 0.35};
	platte(b, A, -14, A.l + 14, 9.4, deck, 0.7, {gehweg: 2.6, seite: {farbe: '#B77A66', flut: 0.35}});
	// Nordbögen (Sandstein), stählernes Mittelfeld zwischen den Pylonpfeilern, Südbögen zur Maininsel
	const pf = [26, 58, 128, 160, 192, 222, 250];
	bogen(b, A, 26, 58, 9.2, 1.2, 6.2, (s) => deck(s) - 0.4, rot);
	for (const [a, c] of [
		[160, 192],
		[192, 222],
		[222, 250],
	])
		bogen(b, A, a, c, 9.2, 1.2, 6.4, (s) => deck(s) - 0.4, rot);
	b.prism([A.F(-14, -9.2), A.F(26, -9.2), A.F(26, 9.2), A.F(-14, 9.2)].reverse(), 0, 6.6, rot, null);
	b.prism([A.F(250, -9.2), A.F(294, -9.2), A.F(294, 9.2), A.F(250, 9.2)].reverse(), 0, 6.6, rot, null);
	// Stahlträger des Schifffahrtsfelds (leicht gevoutet)
	const voute = (s: number) => deck(s) - 1.5 - 1.6 * Math.abs((2 * (s - 58)) / 70 - 1) ** 2;
	for (let i = 0; i < 16; i++) {
		const a = 58 + (70 * i) / 16;
		const c = 58 + (70 * (i + 1)) / 16;
		for (const q of [-9.1, -3, 3, 9.1]) b.quad(A.P(q > 0 ? a : c, q, voute(q > 0 ? a : c)), A.P(q > 0 ? c : a, q, voute(q > 0 ? c : a)), A.P(q > 0 ? c : a, q, deck(q > 0 ? c : a) - 0.5), A.P(q > 0 ? a : c, q, deck(q > 0 ? a : c) - 0.5), stahl('#8A9296', 0.3));
	}
	for (const [a, c] of [
		[128, 160],
	])
		bogen(b, A, a, c, 9.2, 1.2, 6.2, (s) => deck(s) - 0.4, rot);
	for (const s of pf) strom(b, A, s, 2.4, 10.4, -2, 4.2, rot);
	// Sandstein-Pylone am Mittelfeld
	for (const s of [58, 128])
		for (const q of [-1, 1]) {
			const c = A.F(s, q * 10.6);
			b.box(c, 1.9, 1.5, 0, deck(s) + 1.4, rot, A.rot);
			const r = (k: number, y: number) => rechteck(c, 1.7 * k, 1.3 * k, A.rot).map((e) => [e[0], y, e[1]] as V3);
			b.ringe([r(1, deck(s) + 1.4), r(0.72, deck(s) + 9.6)], rot);
			b.box(c, 1.05, 0.85, deck(s) + 9.6, deck(s) + 10.4, {farbe: '#E3DED2', flut: 0.8}, A.rot);
		}
	for (const q of [-9.2, 9.2]) gelaender(b, A, -8, A.l + 8, q, deck, stahl('#4B5557'), 4.8, 1.15);
	laternen(b, p, A, 0, A.l, [-8.9, 8.9], deck, 28, 6);
};

/* ------------------------------------------------------------------ Untermainbrücke */

const untermainbruecke: Bau = (b, p) => {
	const A = achse([-455, -91.5], [-331.5, -290.5]);
	const deck = (s: number) => 7.2 + 1.5 * Math.sin((Math.PI * Math.min(A.l, Math.max(0, s))) / A.l);
	platte(b, A, -12, A.l + 12, 7.9, deck, 0.8, {gehweg: 2.4, seite: stahl('#7F9296', 0.4)});
	const n = 5;
	const w = (A.l - 16) / n;
	const stein: Look = {farbe: '#B08A74', mat: MAT.mauer, seed: 52, flut: 0.35};
	for (let i = 0; i < n; i++) {
		const a = 8 + i * w;
		// flache Stahlbögen: Bogenscheiben + Ständer
		const y = (s: number) => 2.6 + (deck(s) - 1.4 - 2.6) * Math.sqrt(Math.max(0, 1 - ((2 * (s - a)) / w - 1) ** 2 * 0.94));
		const m = 14;
		for (const q of [-7.6, -2.6, 2.6, 7.6]) {
			for (let k = 0; k < m; k++) {
				const s0 = a + (w * k) / m;
				const s1 = a + (w * (k + 1)) / m;
				b.balken(A.P(s0, q, y(s0)), A.P(s1, q, y(s1)), 0.4, 0.62, stahl('#7F9296', 0.4));
				if (Math.abs(q) > 5 && k > 0) b.balken(A.P(s0, q, y(s0)), A.P(s0, q, deck(s0) - 0.7), 0.16, 0.2, stahl('#74878B', 0.4), 2);
			}
		}
		for (let k = 1; k < 5; k++) p.push({p: A.P(a + (w * k) / 5, 8.1, y(a + (w * k) / 5) - 0.2), farbe: [1, 0.78, 0.46], groesse: 1.5, staerke: 0.35});
	}
	for (let i = 0; i <= n; i++) strom(b, A, 8 + i * w, i === 0 || i === n ? 3 : 1.9, 8.6, -2, i === 0 || i === n ? 6.4 : 5, stein, i === 0 || i === n ? 0 : 1.7);
	for (const q of [-7.7, 7.7]) gelaender(b, A, -8, A.l + 8, q, deck, stahl('#5B6B6E'), 4.6, 1.15);
	laternen(b, p, A, 0, A.l, [-7.4, 7.4], deck, 24, 5.6);
};

/* ------------------------------------------------------------------ Holbeinsteg */

/** Hängebrücke für Fußgänger (1990): zwei A-förmige, blaugrüne Pylone an den Ufern, dünnes, leicht gewölbtes Deck mit roter Untersicht. */
const holbeinsteg: Bau = (b, p) => {
	const A = achse([-771.5, -312], [-630, -508]);
	const L = A.l;
	const deck = (s: number) => 5.9 + 3.4 * Math.sin((Math.PI * Math.min(L, Math.max(0, s))) / L);
	const blau = stahl('#4F7F92', 0.5);
	platte(b, A, 0, L, 2.6, deck, 0.4, {n: 36, belag: '#8E8272', seite: {farbe: '#B04A3E', flut: 0.35}});
	b.balken(A.P(0, 0, deck(0) - 0.7), A.P(0, 0, deck(0) - 0.6), 0.1, 0.1, blau);
	const n = 36;
	for (let i = 0; i < n; i++) {
		const a = (L * i) / n;
		const c = (L * (i + 1)) / n;
		b.balken(A.P(a, 0, deck(a) - 0.9), A.P(c, 0, deck(c) - 0.9), 1.5, 0.8, {farbe: '#A8433A', flut: 0.4}, 4);
	}
	const t0 = 30;
	const t1 = L - 30;
	const top = 33;
	const kabel = (s: number) => {
		if (s < t0) return lerp(3, top, s / t0) - 1.6 * Math.sin((Math.PI * s) / t0);
		if (s > t1) return lerp(top, 3, (s - t1) / (L - t1)) - 1.6 * Math.sin((Math.PI * (s - t1)) / (L - t1));
		const u = (2 * (s - t0)) / (t1 - t0) - 1;
		return deck(L / 2) + 1.6 + (top - deck(L / 2) - 1.6) * u * u;
	};
	for (const s of [t0, t1]) {
		// A-Pylon: vier geneigte Stiele, Querriegel, Kopfstück
		for (const q of [-1, 1]) {
			b.balken(A.P(s - 3.2, q * 5.4, 1.2), A.P(s, q * 1.5, top), 0.75, 0.75, blau);
			b.balken(A.P(s + 3.2, q * 5.4, 1.2), A.P(s, q * 1.5, top), 0.75, 0.75, blau);
			p.push({p: A.P(s, q * 1.5, top + 1.2), farbe: [0.75, 0.92, 1], groesse: 2.6, staerke: 0.9});
		}
		for (const y of [11, 19, 27]) b.balken(A.P(s, -5.4 + ((y - 1.2) / (top - 1.2)) * 3.9, y), A.P(s, 5.4 - ((y - 1.2) / (top - 1.2)) * 3.9, y), 0.45, 0.45, blau);
		b.balken(A.P(s, -1.9, top), A.P(s, 1.9, top), 0.9, 1.1, blau);
		strom(b, A, s, 4.6, 7, -1, 2.6, {farbe: '#B9B2A4', mat: MAT.mauer, seed: 9}, 0.3);
	}
	const m = 60;
	for (const q of [-2.55, 2.55]) {
		for (let i = 0; i < m; i++) {
			const a = (L * i) / m;
			const c = (L * (i + 1)) / m;
			const qq = (s: number) => q * (Math.abs(s - t0) < 0.1 || Math.abs(s - t1) < 0.1 ? 0.6 : 1 - 0.4 * Math.max(0, (kabel(s) - 12) / (top - 12)));
			b.balken(A.P(a, qq(a), kabel(a)), A.P(c, qq(c), kabel(c)), 0.2, 0.2, stahl('#A9C2CC', 0.5));
			if (a > t0 + 2 && a < t1 - 2 && kabel(a) > deck(a) + 1.2) b.balken(A.P(a, qq(a), kabel(a)), A.P(a, q, deck(a)), 0.06, 0.06, stahl('#B9CCD4', 0.4), 2);
		}
		gelaender(b, A, 0, L, q, deck, stahl('#5E8494', 0.2), 2.6, 1.15);
		for (let i = 0; i < n; i++) b.balken(A.P((L * i) / n, q * 0.97, deck((L * i) / n) + 0.3), A.P((L * (i + 1)) / n, q * 0.97, deck((L * (i + 1)) / n) + 0.3), 0.06, 0.06, licht('#DDF2FF', 0.7), 2);
	}
};

/* ------------------------------------------------------------------ Friedensbrücke */

const friedensbruecke: Bau = (b, p) => {
	const A = achse([-1226, -648], [-1026, -910]);
	const deck = (s: number) => 7.6 + 0.9 * Math.sin((Math.PI * Math.min(A.l, Math.max(0, s))) / A.l);
	platte(b, A, 0, A.l, 13.2, deck, 1.0, {gehweg: 3.4, seite: {farbe: '#C9C4BA', flut: 0.3}});
	const w = (A.l - 70) / 4;
	for (let i = 0; i < 4; i++) {
		const a = 40 + i * w;
		// schlanke, gevoutete Hohlkastenträger (Nachkriegsbrücke)
		for (let k = 0; k < 12; k++) {
			const s0 = a + (w * k) / 12;
			const s1 = a + (w * (k + 1)) / 12;
			const y = (s: number) => deck(s) - 1.7 - 1.7 * Math.abs((2 * (s - a)) / w - 1) ** 2.2;
			for (const q of [-10.6, -3.6, 3.6, 10.6]) {
				b.quad(A.P(s0, q + 1.2, y(s0)), A.P(s1, q + 1.2, y(s1)), A.P(s1, q + 1.2, deck(s1) - 0.9), A.P(s0, q + 1.2, deck(s0) - 0.9), {farbe: '#AEB3B2', flut: 0.25, ohneKante: true});
				b.quad(A.P(s1, q - 1.2, y(s1)), A.P(s0, q - 1.2, y(s0)), A.P(s0, q - 1.2, deck(s0) - 0.9), A.P(s1, q - 1.2, deck(s1) - 0.9), {farbe: '#AEB3B2', flut: 0.25, ohneKante: true});
				b.quad(A.P(s0, q - 1.2, y(s0)), A.P(s1, q - 1.2, y(s1)), A.P(s1, q + 1.2, y(s1)), A.P(s0, q + 1.2, y(s0)), {farbe: '#6F7473', ohneKante: true});
			}
		}
	}
	for (let i = 0; i <= 4; i++) strom(b, A, 40 + i * w, 1.7, 12.6, -2, 4.4, {farbe: '#B8A590', mat: MAT.mauer, seed: 61, flut: 0.25}, 1.5);
	for (const q of [-13, 13]) gelaender(b, A, 0, A.l, q, deck, stahl('#6E787B'), 5.2, 1.15);
	laternen(b, p, A, 10, A.l - 10, [-12.4, 12.4], deck, 30, 7);
};

/* ------------------------------------------------------------------ Ignatz-Bubis-Brücke */

const ignatzBubis: Bau = (b, p) => {
	const A = achse([768, 86], [728, -152]);
	const deck = (s: number) => 7.6 + 0.8 * Math.sin((Math.PI * Math.min(A.l, Math.max(0, s))) / A.l);
	platte(b, A, 0, A.l, 9.6, deck, 0.8, {gehweg: 2.6, seite: {farbe: '#C2A48C', flut: 0.5}});
	const stein: Look = {farbe: '#B98F78', mat: MAT.mauer, seed: 71, flut: 0.55};
	// drei flache Strombögen + Uferbögen, warm angestrahlt
	const felder: [number, number][] = [[14, 40], [46, 92], [97, 146], [151, 197], [202, 226]];
	for (const [a, c] of felder) bogen(b, A, a, c, 9.4, 1.6, 6, (s) => deck(s) - 0.4, {farbe: '#8D9A9B', mat: MAT.metall, flut: 0.6}, 14);
	for (const s of [43, 94.5, 148.5, 199.5]) {
		strom(b, A, s, 2.8, 10.4, -2, 4.6, stein, 1.4);
		for (const q of [-1, 1]) {
			b.box(A.F(s, q * 10.2), 2, 1.2, 4.6, deck(s) + 1.3, stein, A.rot);
			p.push({p: A.P(s, q * 11.6, 3), farbe: [1, 0.72, 0.4], groesse: 3, staerke: 0.5});
		}
	}
	for (const q of [-9.4, 9.4]) gelaender(b, A, 0, A.l, q, deck, stahl('#5E6A6C'), 4.6, 1.1);
	laternen(b, p, A, 8, A.l - 8, [-9, 9], deck, 24, 5.4);
};

/* ------------------------------------------------------------------ Flößerbrücke */

/**
 * Schrägseilbrücke (1986) mit zwei massiven, gelbgrünen Pylonen nahe dem Nordufer: breiter Schaft, der sich zum runden Kopf weitet, darüber
 * läuft je Pylon EIN steifes Tragband zu beiden Seiten in die Fahrbahn. Gemeinsamer keilförmiger Strompfeiler.
 */
const floesserbruecke: Bau = (b, p) => {
	const A = achse([866, 74], [922, -172]);
	const L = A.l;
	const deck = (s: number) => 8.6 + 0.7 * Math.sin((Math.PI * Math.min(L, Math.max(0, s))) / L);
	const gelb = stahl('#8FA045', 0.22);
	platte(b, A, 0, L, 10.6, deck, 0.6, {gehweg: 3, seite: gelb});
	const m = 40;
	// Hohlkasten, zum Südpfeiler hin gevoutet
	const kasten = (s: number) => 1.5 + 2.6 * Math.max(0, 1 - Math.abs(s - 205) / 34) ** 2 + 0.9 * Math.max(0, 1 - Math.abs(s - 100) / 26) ** 2;
	for (const q of [-8.6, 8.6])
		for (let i = 0; i < m; i++) {
			const a = (L * i) / m;
			const c = (L * (i + 1)) / m;
			const ka = kasten((a + c) / 2);
			b.balken(A.P(a, q, deck(a) - 0.5 - ka / 2), A.P(c, q, deck(c) - 0.5 - ka / 2), 1.3, ka, {farbe: '#8A9848', flut: 0.16, ohneKante: true});
		}
	const s0 = 100;
	const profil: V2[] = [[-2.3, 3.2], [2.3, 3.2], [2.3, 23], [3.3, 25.6]];
	for (let k = 0; k <= 10; k++) profil.push([3.3 * Math.cos((Math.PI * k) / 10), 25.6 + 3.3 * Math.sin((Math.PI * k) / 10)]);
	profil.push([-2.3, 23]);
	for (const q of [-11.4, 11.4]) {
		const ring = (d: number): V3[] => profil.map(([s, y]) => A.P(s0 + s, q + d, y));
		b.ringe([ring(-1.5), ring(1.5)], gelb);
		b.poly(ring(-1.5), gelb, [A.P(0, -1, 0)[0] - A.P(0, 0, 0)[0], 0, A.P(0, -1, 0)[2] - A.P(0, 0, 0)[2]]);
		b.poly(ring(1.5), gelb, [A.P(0, 1, 0)[0] - A.P(0, 0, 0)[0], 0, A.P(0, 1, 0)[2] - A.P(0, 0, 0)[2]]);
		for (const [ds, e] of [[-2.2, 40], [2.2, 163]]) b.balken(A.P(s0 + ds, q, 28.1), A.P(e, q, deck(e) - 0.2), 1.7, 1.15, gelb);
		p.push({p: A.P(s0, q, 30.4), farbe: [0.95, 1, 0.62], groesse: 3, staerke: 0.9});
	}
	strom(b, A, s0, 2.6, 13, -2, 5.2, {farbe: '#C6C2B4', mat: MAT.mauer, seed: 81, flut: 0.3}, 1.2);
	strom(b, A, 205, 1.8, 11, -2, 6.4, {farbe: '#C6C2B4', mat: MAT.mauer, seed: 82, flut: 0.3}, 1.2);
	for (const q of [-10.4, 10.4]) gelaender(b, A, 0, L, q, deck, stahl('#8F9468', 0.3), 4.8, 1.1);
	laternen(b, p, A, 10, L - 10, [-7.4, 7.4], deck, 28, 6.2);
};

/* ------------------------------------------------------------------ Deutschherrnbrücke */

/** Eisenbahnbrücke (1913) mit drei Fachwerkbögen; das mittlere Stromfeld ist am größten. Dunkler, genieteter Stahl. */
const deutschherrn: Bau = (b, p) => {
	const A = achse([1690, 60], [1636, -262]);
	const L = A.l;
	const deck = () => 13.6;
	const st = stahl('#5E6C70', 0.3);
	platte(b, A, -90, L + 60, 5.4, deck, 1.1, {belag: '#5C5650', seite: st});
	const feld = (a: number, w: number, pfeil: number) => {
		const n = Math.round(w / 8);
		const unt = (t: number) => 13.6 + pfeil * 0.82 * (1 - (2 * t - 1) ** 2);
		const ob = (t: number) => 13.6 + 6.2 + pfeil * (1 - (2 * t - 1) ** 2);
		for (const q of [-5.2, 5.2]) {
			for (let i = 0; i < n; i++) {
				const t0 = i / n;
				const t1 = (i + 1) / n;
				const s0 = a + w * t0;
				const s1 = a + w * t1;
				b.balken(A.P(s0, q, ob(t0)), A.P(s1, q, ob(t1)), 0.6, 0.75, st);
				b.balken(A.P(s0, q, unt(t0)), A.P(s1, q, unt(t1)), 0.6, 0.75, st);
				b.balken(A.P(s0, q, unt(t0)), A.P(s0, q, ob(t0)), 0.34, 0.4, st);
				b.balken(i % 2 ? A.P(s0, q, unt(t0)) : A.P(s0, q, ob(t0)), i % 2 ? A.P(s1, q, ob(t1)) : A.P(s1, q, unt(t1)), 0.28, 0.34, st, 2);
				if (i > 0) b.balken(A.P(s0, q, 13.6), A.P(s0, q, unt(t0)), 0.26, 0.3, st);
			}
			b.balken(A.P(a + w, q, 13.6), A.P(a + w, q, ob(1)), 0.5, 0.6, st);
			b.balken(A.P(a, q, 13), A.P(a + w, q, 13), 0.6, 1.4, st);
		}
		for (let i = 1; i < n; i++) if (ob(i / n) > 22) b.balken(A.P(a + (w * i) / n, -5.2, ob(i / n)), A.P(a + (w * i) / n, 5.2, ob(i / n)), 0.3, 0.4, st);
	};
	feld(16, 74, 9);
	feld(92, 132, 17);
	feld(226, 74, 9);
	const stein: Look = {farbe: '#A98A78', mat: MAT.mauer, seed: 91, flut: 0.15};
	for (const s of [15, 91, 225, 301]) strom(b, A, s, 2.9, 7, -2, 12.4, stein, s === 15 || s === 301 ? 0 : 1.3);
	for (let s = -84; s < 10; s += 16) b.box(A.F(s, 0), 1.3, 5, 2, 12.6, stein, A.rot);
	for (let s = 316; s < L + 58; s += 16) b.box(A.F(s, 0), 1.3, 5, 2, 12.6, stein, A.rot);
	for (let i = 0; i < 6; i++) p.push({p: A.P(110 + i * 19, 5.8, 14.6), farbe: WARM, groesse: 1.8, staerke: 0.5});
};

export const BRUECKEN: {id: string; bau: Bau}[] = [
	{id: 'eisernerSteg', bau: eisernerSteg},
	{id: 'alteBruecke', bau: alteBruecke},
	{id: 'untermainbruecke', bau: untermainbruecke},
	{id: 'holbeinsteg', bau: holbeinsteg},
	{id: 'friedensbruecke', bau: friedensbruecke},
	{id: 'ignatzBubisBruecke', bau: ignatzBubis},
	{id: 'floesserbruecke', bau: floesserbruecke},
	{id: 'deutschherrnbruecke', bau: deutschherrn},
];

export const baueBruecken = (): {meshes: Map<string, MeshData>; punkte: Map<string, LichtPunkt[]>} => {
	const meshes = new Map<string, MeshData>();
	const punkte = new Map<string, LichtPunkt[]>();
	for (const {id, bau} of BRUECKEN) {
		const b = new MeshBuilder();
		const p: LichtPunkt[] = [];
		bau(b, p);
		meshes.set(id, b.data());
		punkte.set(id, p);
	}
	return {meshes, punkte};
};
