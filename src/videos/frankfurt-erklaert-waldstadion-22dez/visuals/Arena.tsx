import React from 'react';
import {interpolate, random} from 'remotion';
import {clamp} from '../../../lib/animation';
import {projectWorld, STADIUM, type WorldCam, worldPolygon} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {FARBE} from '../data/fakten';

/**
 * #41 – detailliertes Arena-Modell in der Waldstadion-Welt (gleiche Weltkoordinaten: Meter, Mitte (0, 0, 0), Längsachse x).
 * Grundmaße aus `STADIUM` (stilisiert, KEIN amtlicher Grundriss). Drei klar getrennte Zustände:
 * - BESTAND: massiv, helles Dach, warmes Licht, zwei Ränge mit Sitzreihen und Aufgängen.
 * - AUFSTOCKUNG (`rang3` 0–1): durchscheinender, gestrichelter dritter Rang über dem Bestand, Dach hebt sich schematisch.
 * - NEUBAU (`zustand[g].neu` 0–1 je Tribüne): blaues Architekturmodell ohne Fassadengestaltung – bewusst abstrakt.
 * `zustand` steuert vier Tribünen getrennt (Ost, Süd, West, Nord) für das Prinzip „Tribüne für Tribüne“ – keine reale Reihenfolge.
 * Lichtpunkte auf den Rängen sind Illustration, keine Zuschauerzählung. Immer mit „ILLUSTRATION – KEINE GENEHMIGTE BAUPLANUNG“ kennzeichnen,
 * sobald `rang3` oder `neu` sichtbar ist.
 */

type V3 = [number, number, number];
type Ring = {a: number; b: number; y: number};
export type Tribuene = {alt: number; neu: number; hub?: number; warm?: number};
export const BESTAND: Tribuene[] = [0, 1, 2, 3].map(() => ({alt: 1, neu: 0}));
export const NEUBAU: Tribuene[] = [0, 1, 2, 3].map(() => ({alt: 0, neu: 1}));

const TAU = Math.PI * 2;
const N = 64;

/** Kamera auf einer Kreisbahn: 0° = Blick von Norden nach Süden, 180° = von Süden nach Norden (Skyline im Hintergrund). */
export const orbitCam = (deg: number, dist: number, y: number, o: {ty?: number; f?: number; cx?: number; cy?: number; tx?: number; tz?: number} = {}): WorldCam => {
	const r = (deg * Math.PI) / 180;
	const ty = o.ty ?? 14;
	return {x: (o.tx ?? 0) - Math.sin(r) * dist, y, z: (o.tz ?? 0) - Math.cos(r) * dist, yaw: deg, pitch: (Math.atan2(y - ty, dist) * 180) / Math.PI, f: o.f ?? 1000, cx: o.cx ?? 540, cy: o.cy ?? 960};
};

const mixRing = (p: Ring, q: Ring, t: number): Ring => ({a: p.a + (q.a - p.a) * t, b: p.b + (q.b - p.b) * t, y: p.y + (q.y - p.y) * t});
const at = (r: Ring, th: number, dy = 0): V3 => [r.a * Math.cos(th), r.y + dy, r.b * Math.sin(th)];

/** Profil des Bestands (zwei Ränge) – abgeleitet aus STADIUM. */
const ALT = {
	in: STADIUM.bowlIn as Ring,
	mid: {a: 86, b: 68, y: 14},
	mid2: {a: 88, b: 70, y: 17.5},
	top: STADIUM.bowlOut as Ring,
	fac: STADIUM.facade as Ring,
	roofOut: STADIUM.roofOut as Ring,
	roofKnick: {a: 101, b: 84, y: 41.5},
	roofIn: STADIUM.roofIn as Ring,
};
/** Schematischer dritter Rang (diskutierte Aufstockung) + angehobenes Dach. */
const RANG3 = {in: {a: 103, b: 86, y: 39}, top: {a: 134, b: 116, y: 63}, roofOut: {a: 143, b: 125, y: 73}, roofKnick: {a: 112, b: 95, y: 74}, roofIn: {a: 74, b: 58, y: 70}};
/** Abstraktes Neubaumodell: durchgehend steilere Schüssel, neutrale Hülle – keine Gestaltung, kein Entwurf. */
const NEU = {in: {a: 60, b: 42, y: 1.5}, m1: {a: 88, b: 70, y: 19}, m2: {a: 112, b: 94, y: 38}, top: {a: 131, b: 113, y: 57}, hull: {a: 139, b: 121, y: 59}, roofOut: {a: 146, b: 128, y: 66}, roofIn: {a: 76, b: 60, y: 63}};

const rgb = (hex: string, k: number, warm = 0) => {
	const n = parseInt(hex.slice(1), 16);
	const m = (v: number, w: number) => Math.max(0, Math.min(255, Math.round(v * k + w * warm)));
	return `rgb(${m((n >> 16) & 255, 26)},${m((n >> 8) & 255, 18)},${m(n & 255, 6)})`;
};

type El = React.ReactNode;

export type ArenaProps = {
	cam: WorldCam;
	t?: number;
	/** 0–1 Dachdeckkraft (0 = offen, Blick in die Ränge). */
	dach?: number;
	/** 0–1 diskutierter dritter Rang (durchscheinend). */
	rang3?: number;
	zustand?: Tribuene[];
	/** 0–1 Licht auf Rängen und Feld. */
	licht?: number;
	/** 0–1 Lichtpunkte auf den Rängen (Illustration). */
	funken?: number;
	/** Vorplatz zeichnen. */
	platz?: boolean;
	/** 0–1 umlaufender Lichtstreif auf der Dachkante. */
	sweep?: number;
	/** 0–1 gestrichelte Kontur einer möglichen größeren Arena (Titelbild/Fazit) – nur Umriss, kein Entwurf. */
	kontur?: number;
	/** Schlüssel-Präfix bei mehreren Modellen im selben Bild. */
	id?: string;
};

/** Zeichnet das Arena-Modell als SVG-Gruppe (für `Waldstadion arena={…}` oder ein eigenes SVG 1080 × 1920). */
export const ArenaG: React.FC<ArenaProps> = ({cam, t = 0, dach = 1, rang3 = 0, zustand = BESTAND, licht = 1, funken = 1, platz = true, sweep = 0, kontur = 0, id = 'a'}) => {
	const pl = (pts: V3[]) => worldPolygon(cam, pts);
	const pt = (p: V3) => projectWorld(cam, p);
	const path = (pts: V3[]) => {
		let d = '';
		let pen = false;
		for (const p of pts) {
			const q = pt(p);
			if (!q) {
				pen = false;
				continue;
			}
			d += `${pen ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
			pen = true;
		}
		return d;
	};
	const mitte = pt([0, 10, 0]);
	const S = mitte ? mitte.scale : 3;
	const lw = (m: number, min = 0.5, max = 4) => Math.max(min, Math.min(max, m * S));
	const innen = cam.y < 36 && Math.hypot(cam.x / 118, cam.z / 100) < 1;

	const base: El[] = [];
	const poly = (key: string, pts: V3[], fill: string, extra: React.SVGProps<SVGPolygonElement> = {}) => {
		const p = pl(pts);
		return p ? <polygon key={`${id}${key}`} points={p.d} fill={fill} strokeLinejoin="round" {...extra} /> : null;
	};
	const ringPts = (r: Ring, n = 56, dy = 0): V3[] => new Array(n).fill(0).map((_, i) => at(r, (i / n) * TAU, dy));
	if (platz && !innen) {
		base.push(poly('schatten', ringPts({a: 176, b: 154, y: 0.1}), 'rgba(4,8,20,0.55)'));
		base.push(poly('platz', ringPts({a: 172, b: 150, y: 0.2}), '#27305A'));
		base.push(poly('platz2', ringPts({a: 158, b: 138, y: 0.3}), withAlpha('#8FA4E8', 0.12 + 0.08 * licht)));
		base.push(poly('platz3', ringPts({a: 136, b: 117, y: 0.35}), withAlpha('#FFDFA6', 0.2 * licht)));
	}
	// Spielfeld (105 × 68 m) mit Mähstreifen, Linien, Strafräumen, Toren
	const L = {a: 52.5, b: 34};
	base.push(poly('rand', [[-61, 0.6, -42.5], [61, 0.6, -42.5], [61, 0.6, 42.5], [-61, 0.6, 42.5]], '#20563F'));
	for (let i = 0; i < 14; i++) {
		const x0 = -L.a - 3 + ((2 * L.a + 6) * i) / 14;
		const x1 = -L.a - 3 + ((2 * L.a + 6) * (i + 1)) / 14;
		base.push(poly(`m${i}`, [[x0, 1, -L.b - 3], [x1, 1, -L.b - 3], [x1, 1, L.b + 3], [x0, 1, L.b + 3]], i % 2 ? '#347F55' : '#3C8E60'));
	}
	const linie = (key: string, pts: V3[], close = false) => {
		const d = path(pts);
		return d ? <path key={`${id}${key}`} d={close ? `${d}Z` : d} fill="none" stroke="rgba(255,255,255,0.86)" strokeWidth={lw(0.35, 0.7, 3)} /> : null;
	};
	const H = 1.15;
	base.push(linie('l0', [[-L.a, H, -L.b], [L.a, H, -L.b], [L.a, H, L.b], [-L.a, H, L.b]], true));
	base.push(linie('l1', [[0, H, -L.b], [0, H, L.b]]));
	base.push(linie('l2', new Array(29).fill(0).map((_, i) => [9.15 * Math.cos((i / 28) * TAU), H, 9.15 * Math.sin((i / 28) * TAU)] as V3)));
	for (const s of [-1, 1]) {
		base.push(linie(`p${s}`, [[s * L.a, H, -20.15], [s * (L.a - 16.5), H, -20.15], [s * (L.a - 16.5), H, 20.15], [s * L.a, H, 20.15]]));
		base.push(linie(`q${s}`, [[s * L.a, H, -9.15], [s * (L.a - 5.5), H, -9.15], [s * (L.a - 5.5), H, 9.15], [s * L.a, H, 9.15]]));
		base.push(linie(`t${s}`, [[s * L.a, H, -3.66], [s * L.a, 3.4, -3.66], [s * L.a, 3.4, 3.66], [s * L.a, H, 3.66]]));
	}
	base.push(poly('flut', ringPts({a: 50, b: 32, y: 1.2}, 40), withAlpha('#FFF6D8', 0.1 * licht)));

	/* Sektoren (fern → nah) */
	const sektoren = new Array(N).fill(0).map((_, i) => {
		const t0 = (i / N) * TAU;
		const t1 = ((i + 1) / N) * TAU;
		const tm = (t0 + t1) / 2;
		const g = Math.floor((((tm + Math.PI / 4) % TAU) / TAU) * 4) % 4;
		const m = at(ALT.top, tm);
		const dx = m[0] - cam.x;
		const dz = m[2] - cam.z;
		const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
		return {i, t0, t1, tm, g, depth: dx * Math.sin(yaw) + dz * Math.cos(yaw)};
	});
	sektoren.sort((p, q) => q.depth - p.depth);
	const mitteTiefe = (() => {
		const yaw = ((cam.yaw ?? 0) * Math.PI) / 180;
		return -cam.x * Math.sin(yaw) - cam.z * Math.cos(yaw);
	})();

	const r3 = rang3;
	const dachOut = mixRing(ALT.roofOut, RANG3.roofOut, r3);
	const dachKnick = mixRing(ALT.roofKnick, RANG3.roofKnick, r3);
	const dachIn = mixRing(ALT.roofIn, RANG3.roofIn, r3);

	const quad = (key: string, p: Ring, q: Ring, s: {t0: number; t1: number}, fill: string, extra: React.SVGProps<SVGPolygonElement> = {}, dy = 0) => poly(key, [at(p, s.t0, dy), at(p, s.t1, dy), at(q, s.t1, dy), at(q, s.t0, dy)], fill, extra);
	const sichtbarAussen = (r: Ring, tm: number) => {
		const m = at(r, tm);
		return (Math.cos(tm) / r.a) * (cam.x - m[0]) + (Math.sin(tm) / r.b) * (cam.z - m[2]) > 0;
	};
	const reihen = (p: Ring, q: Ring, s: {t0: number; t1: number}, n: number, dy = 0) => {
		let d = '';
		for (let k = 1; k < n; k++) {
			const r = mixRing(p, q, k / n);
			d += path([at(r, s.t0, dy), at(r, s.t1, dy)]);
		}
		return d;
	};

	/** Ein Sektor in getrennten Durchgängen (Ränge → Fassade → dritter Rang → Dach → Neubau), damit Nachbarsektoren sich nicht überzeichnen. */
	const zeichne = (s: (typeof sektoren)[number]): El[] => {
		const z = zustand[s.g];
		const hub = (z.hub ?? 0) * 46;
		const warm = (z.warm ?? 1) * licht;
		const hell = 0.74 + 0.26 * Math.cos(s.tm - 2.2);
		const treppe = s.i % 4 === 0;
		const grp = (key: string, opacity: number, els: El[]): El => (els.length && opacity > 0.01 ? <g key={`${id}${key}G${s.i}`} opacity={opacity < 0.995 ? opacity : undefined}>{els}</g> : null);
		const alt: El[] = [];
		const fas: El[] = [];
		if (z.alt > 0.01) {
			alt.push(quad(`u${s.i}`, ALT.in, ALT.mid, s, rgb('#6C74A6', hell, warm), {}, hub));
			alt.push(quad(`b${s.i}`, ALT.mid, ALT.mid2, s, rgb('#CBD3EE', 0.55 + 0.4 * hell, warm * 0.8), {}, hub));
			alt.push(quad(`o${s.i}`, ALT.mid2, ALT.top, s, rgb('#565E92', hell, warm), {}, hub));
			alt.push(<path key={`${id}r${s.i}`} d={reihen(ALT.in, ALT.mid, s, 8, hub) + reihen(ALT.mid2, ALT.top, s, 8, hub)} stroke={`rgba(18,22,52,${0.5 * Math.min(1, S / 2.2)})`} strokeWidth={lw(0.55, 0.4, 2.6)} fill="none" />);
			if (treppe) alt.push(<path key={`${id}s${s.i}`} d={path([at(ALT.in, s.t0, hub + 0.3), at(ALT.mid, s.t0, hub + 0.3)]) + path([at(ALT.mid2, s.t0, hub + 0.3), at(ALT.top, s.t0, hub + 0.3)])} stroke="rgba(226,232,255,0.6)" strokeWidth={lw(0.9, 0.6, 4)} fill="none" />);
			if (funken > 0.02) {
				let d1 = '';
				let d2 = '';
				for (let k = 0; k < 16; k++) {
					const u = random(`w41-${s.i}-${k}`);
					const v = random(`w41v-${s.i}-${k}`);
					const r = u < 0.5 ? mixRing(ALT.in, ALT.mid, u * 2) : mixRing(ALT.mid2, ALT.top, (u - 0.5) * 2);
					const q = pt(at(r, s.t0 + (s.t1 - s.t0) * v, hub + 1));
					if (!q || q.depth < 26) continue;
					const e = `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h0.01`;
					if (k % 2) d1 += e;
					else d2 += e;
				}
				const fl = Math.sin(t / 9 + s.i * 1.3);
				alt.push(<path key={`${id}f${s.i}`} d={d1} stroke="#FFE7B8" strokeLinecap="round" strokeWidth={lw(0.85, 1, 4)} opacity={funken * (0.55 + 0.3 * fl) * warm} />);
				alt.push(<path key={`${id}F${s.i}`} d={d2} stroke="#FFFFFF" strokeLinecap="round" strokeWidth={lw(0.7, 0.9, 3.4)} opacity={funken * (0.5 - 0.3 * fl) * warm} />);
			}
			// Umgang hinter dem Oberrang, Fassade (nur außen zur Kamera)
			alt.push(quad(`g${s.i}`, ALT.top, ALT.fac, s, rgb('#AEB7D8', 0.62 * hell + 0.2), {}, hub));
			if (!innen && sichtbarAussen(ALT.fac, s.tm)) {
				const F = ALT.fac;
				const k = 0.6 + 0.4 * hell;
				fas.push(quad(`w${s.i}`, {...F, y: 0}, F, s, rgb('#A9B4D6', 0.72 * k), {stroke: 'rgba(235,240,255,0.25)', strokeWidth: lw(0.2, 0.4, 1.4)}, hub));
				fas.push(quad(`w1${s.i}`, {a: F.a + 0.4, b: F.b + 0.4, y: 1}, {a: F.a + 0.4, b: F.b + 0.4, y: 7}, s, withAlpha('#FFDFA0', 0.3 + 0.5 * warm), {}, hub));
				fas.push(quad(`w2${s.i}`, {a: F.a + 0.4, b: F.b + 0.4, y: 11.5}, {a: F.a + 0.4, b: F.b + 0.4, y: 14}, s, withAlpha('#FFEFCB', 0.35 + 0.5 * warm), {}, hub));
				fas.push(quad(`w3${s.i}`, {a: F.a + 0.4, b: F.b + 0.4, y: 21}, {a: F.a + 0.4, b: F.b + 0.4, y: 22.6}, s, withAlpha('#FFFFFF', 0.25 + 0.35 * warm), {}, hub));
				fas.push(<path key={`${id}v${s.i}`} d={path([at({...F, y: 0}, s.t0, hub), at({...F, y: 33}, s.t0, hub)]) + path([at({...F, y: 15}, s.tm, hub), at({...F, y: 33}, s.tm, hub)])} stroke="rgba(28,34,70,0.4)" strokeWidth={lw(0.35, 0.4, 2)} />);
			}
		}
		const rang: El[] = [];
		if (r3 > 0.01) {
			const dy = (1 - r3) * 34;
			rang.push(quad(`3${s.i}`, RANG3.in, RANG3.top, s, withAlpha(FARBE.aufstockung, 0.26 * r3), {stroke: withAlpha(FARBE.aufstockung, 0.55 * r3), strokeWidth: lw(0.25, 0.5, 1.6)}, dy));
			rang.push(<path key={`${id}3r${s.i}`} d={reihen(RANG3.in, RANG3.top, s, 5, dy)} stroke={withAlpha(FARBE.aufstockung, 0.5 * r3)} strokeWidth={lw(0.35, 0.5, 2)} fill="none" />);
			if (s.i % 4 === 0) rang.push(<path key={`${id}3s${s.i}`} d={path([at(ALT.fac, s.t0), at(RANG3.top, s.t0, dy)])} stroke={withAlpha(FARBE.aufstockung, 0.9 * r3)} strokeWidth={lw(0.6, 0.8, 2.6)} strokeDasharray="7 6" />);
		}
		const dachEls: El[] = [];
		if (z.alt > 0.01 && dach > 0.01) {
			const k = innen ? 0.42 + 0.08 * Math.cos(s.tm) : 0.8 + 0.2 * hell;
			const o = dach * (1 - 0.5 * r3);
			const dy = hub * 1.25;
			if (!innen && sichtbarAussen(dachOut, s.tm)) dachEls.push(quad(`df${s.i}`, {...dachOut, y: dachOut.y - 3.2}, dachOut, s, rgb('#B9C2E0', 0.8 * hell + 0.1), {}, dy));
			dachEls.push(quad(`d${s.i}`, dachOut, dachKnick, s, rgb(innen ? '#8693CC' : '#F1F4FC', k), {stroke: 'rgba(130,142,186,0.55)', strokeWidth: lw(0.28, 0.5, 2)}, dy));
			dachEls.push(quad(`e${s.i}`, dachKnick, dachIn, s, rgb(innen ? '#7683BE' : '#DDE6FB', k * 0.96), {stroke: 'rgba(150,164,214,0.6)', strokeWidth: lw(0.22, 0.4, 1.6), fillOpacity: innen ? 0.9 : 0.8}, dy));
			if (s.i % 2 === 0) dachEls.push(<path key={`${id}dr${s.i}`} d={path([at(dachOut, s.t0, dy + 0.4), at(dachIn, s.t0, dy + 0.4)])} stroke={innen ? 'rgba(214,224,255,0.5)' : 'rgba(110,124,176,0.7)'} strokeWidth={lw(0.6, 0.6, 3)} />);
			dachEls.push(<path key={`${id}dk${s.i}`} d={path([at(dachIn, s.t0, dy - 0.6), at(dachIn, s.t1, dy - 0.6)])} stroke={withAlpha('#FFF3CF', 0.5 + 0.5 * warm)} strokeWidth={lw(1.1, 1.4, 7)} strokeLinecap="round" />);
			if (sweep > 0) {
				const w = Math.max(0, 1 - Math.abs((((s.tm / TAU - sweep) % 1) + 1.5) % 1 - 0.5) * 9);
				if (w > 0) dachEls.push(<path key={`${id}dw${s.i}`} d={path([at(dachOut, s.t0, dy + 1), at(dachOut, s.t1, dy + 1)])} stroke={withAlpha('#FFFFFF', w)} strokeWidth={lw(2, 2, 9)} strokeLinecap="round" />);
			}
			return [grp('a', z.alt, alt), grp('w', z.alt, fas), grp('r', 1, rang), grp('d', o * z.alt, dachEls), neubau(s, z)];
		}
		return [grp('a', z.alt, alt), grp('w', z.alt, fas), grp('r', 1, rang), null, neubau(s, z)];
	};

	/** Abstraktes Neubaumodell je Sektor: blaue, durchscheinende Ebenen mit technischen Linien. */
	const neubau = (s: (typeof sektoren)[number], z: Tribuene): El => {
		if (z.neu <= 0.01) return null;
		const c = FARBE.neubau;
		const dy = -(1 - z.neu) * 30;
		const o = z.neu;
		const hell = 0.7 + 0.3 * Math.cos(s.tm - 2.2);
		const st = {stroke: withAlpha(c, 0.55), strokeWidth: lw(0.22, 0.45, 1.6)};
		const aussen = sichtbarAussen(NEU.hull, s.tm);
		return (
			<g key={`${id}N${s.i}`} opacity={o}>
				{quad(`n1${s.i}`, NEU.in, NEU.m1, s, rgb('#5E8FD6', hell), {...st, fillOpacity: 0.78}, dy)}
				{quad(`n2${s.i}`, NEU.m1, NEU.m2, s, rgb('#4C7BC4', hell), {...st, fillOpacity: 0.7}, dy)}
				{quad(`n3${s.i}`, NEU.m2, NEU.top, s, rgb('#3F6AB2', hell), {...st, fillOpacity: 0.62}, dy)}
				<path d={reihen(NEU.in, NEU.m1, s, 6, dy) + reihen(NEU.m1, NEU.m2, s, 6, dy) + reihen(NEU.m2, NEU.top, s, 6, dy)} stroke={withAlpha('#DCEBFF', 0.34)} strokeWidth={lw(0.3, 0.4, 1.8)} fill="none" />
				{aussen ? quad(`nh${s.i}`, {...NEU.hull, y: 0}, NEU.hull, s, withAlpha(c, 0.13), {stroke: withAlpha(c, 0.5), strokeWidth: lw(0.22, 0.45, 1.5)}, dy) : null}
				{s.i % 4 === 0 ? <path d={path([at({...NEU.hull, y: 0}, s.t0, dy), at(NEU.hull, s.t0, dy), at(NEU.roofOut, s.t0, dy)])} stroke={withAlpha('#DCEBFF', aussen ? 0.75 : 0.3)} strokeWidth={lw(0.5, 0.7, 2.6)} fill="none" /> : null}
				{dach > 0.01 ? quad(`nd${s.i}`, NEU.roofOut, NEU.roofIn, s, withAlpha('#BFDBFF', 0.14 * dach), {stroke: withAlpha('#CFE4FF', 0.45 * dach), strokeWidth: lw(0.22, 0.45, 1.5)}, dy) : null}
				<path d={path([at(NEU.roofIn, s.t0, dy), at(NEU.roofIn, s.t1, dy)]) + path([at(NEU.roofOut, s.t0, dy), at(NEU.roofOut, s.t1, dy)])} stroke={withAlpha('#E6F1FF', 0.85)} strokeWidth={lw(0.6, 0.9, 3)} fill="none" />
			</g>
		);
	};

	const ebenen = (liste: typeof sektoren): El[] => {
		const teile = liste.map(zeichne);
		return [0, 1, 2, 3, 4].flatMap((k) => teile.map((x) => x[k]));
	};
	const fern = ebenen(sektoren.filter((s) => s.depth > mitteTiefe));
	const nah = ebenen(sektoren.filter((s) => s.depth <= mitteTiefe));

	/* Videowürfel an Seilen (nur solange Bestandsdach steht) */
	const wuerfel: El[] = [];
	const altAnteil = zustand.reduce((a, z) => a + z.alt, 0) / 4;
	if (altAnteil > 0.05 && dach > 0.05) {
		const h = 5.4;
		const hy = r3 * 28;
		const y0 = 23 + hy;
		const y1 = 32 + hy;
		for (let k = 0; k < 8; k++) {
			const th = (k / 8) * TAU + Math.PI / 8;
			wuerfel.push(<path key={`${id}k${k}`} d={path([[h * Math.sign(Math.cos(th)), y1, h * Math.sign(Math.sin(th))], at(dachIn, th)])} stroke="rgba(214,224,255,0.45)" strokeWidth={lw(0.25, 0.5, 1.6)} />);
		}
		const faces: {p: V3[]; n: V3}[] = [
			{p: [[-h, y0, -h], [h, y0, -h], [h, y1, -h], [-h, y1, -h]], n: [0, 0, -1]},
			{p: [[h, y0, -h], [h, y0, h], [h, y1, h], [h, y1, -h]], n: [1, 0, 0]},
			{p: [[h, y0, h], [-h, y0, h], [-h, y1, h], [h, y1, h]], n: [0, 0, 1]},
			{p: [[-h, y0, h], [-h, y0, -h], [-h, y1, -h], [-h, y1, h]], n: [-1, 0, 0]},
			{p: [[-h, y1, -h], [h, y1, -h], [h, y1, h], [-h, y1, h]], n: [0, 1, 0]},
			{p: [[-h, y0, -h], [h, y0, -h], [h, y0, h], [-h, y0, h]], n: [0, -1, 0]},
		];
		faces.forEach((f, k) => {
			const m = f.p[0];
			if (f.n[0] * (cam.x - m[0]) + f.n[1] * (cam.y - m[1]) + f.n[2] * (cam.z - m[2]) <= 0) return;
			wuerfel.push(poly(`W${k}`, f.p, f.n[1] !== 0 ? '#1B2146' : '#2C5FA6', {stroke: '#E4ECFF', strokeWidth: lw(0.3, 0.7, 5)}));
			if (f.n[1] === 0 && S > 1.6) {
				// Anzeige: stilisiertes Spielfeld (kein Text, kein Logo)
				const P = (u: number, v: number): V3 => [0, 1, 2].map((a) => f.p[0][a] + (f.p[1][a] - f.p[0][a]) * u + (f.p[3][a] - f.p[0][a]) * v) as V3;
				wuerfel.push(poly(`Wf${k}`, [P(0.1, 0.16), P(0.9, 0.16), P(0.9, 0.84), P(0.1, 0.84)], '#3C9A66', {stroke: '#EAF6FF', strokeWidth: lw(0.2, 0.6, 4)}));
				wuerfel.push(<path key={`${id}Wl${k}`} d={path([P(0.5, 0.16), P(0.5, 0.84)]) + path([P(0.1, 0.36), P(0.24, 0.36), P(0.24, 0.64), P(0.1, 0.64)]) + path([P(0.9, 0.36), P(0.76, 0.36), P(0.76, 0.64), P(0.9, 0.64)])} fill="none" stroke="#EAF6FF" strokeWidth={lw(0.18, 0.5, 4)} />);
			}
		});
	}
	return (
		<g>
			{base}
			{fern}
			{wuerfel.length ? <g opacity={Math.min(1, altAnteil * 1.4) * dach}>{wuerfel}</g> : null}
			{nah}
			{kontur > 0.01 ? (
				<g opacity={kontur} fill="none" stroke={FARBE.neubau} strokeLinecap="round">
					<path d={`${path(ringPts({a: 150, b: 132, y: 72}, 72))}Z`} strokeWidth={lw(1.3, 2.4, 6)} strokeDasharray={`${lw(7, 9, 26)} ${lw(5, 7, 20)}`} strokeDashoffset={-t * 0.6} />
					<path d={`${path(ringPts({a: 142, b: 124, y: 1}, 72))}Z`} strokeWidth={lw(0.7, 1.4, 4)} strokeDasharray={`${lw(5, 6, 18)} ${lw(5, 7, 20)}`} opacity={0.6} />
					{new Array(16).fill(0).map((_, i) => {
						const th = (i / 16) * TAU;
						return sichtbarAussen({a: 146, b: 128, y: 30}, th) ? <path key={i} d={path([at({a: 142, b: 124, y: 1}, th), at({a: 150, b: 132, y: 72}, th)])} strokeWidth={lw(0.6, 1.2, 3.4)} strokeDasharray={`${lw(3, 5, 14)} ${lw(3, 5, 14)}`} opacity={0.75} /> : null;
					})}
				</g>
			) : null}
		</g>
	);
};

/** Arena als eigenes, transparentes Vollbild-SVG (z. B. zwei Modelle nebeneinander). */
export const ArenaSvg: React.FC<ArenaProps & {opacity?: number}> = ({opacity = 1, ...p}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity}}>
		<ArenaG {...p} />
	</svg>
);

/** Zustand der vier Tribünen für das Prinzip „nacheinander“: `phase` 0–4, je Tribüne alt → neu (Reihenfolge nur beispielhaft). */
export const bauphase = (phase: number, order: number[] = [1, 0, 3, 2]): Tribuene[] =>
	[0, 1, 2, 3].map((g) => {
		const k = order.indexOf(g);
		const p = interpolate(phase, [k, k + 1], [0, 1], clamp);
		const alt = interpolate(p, [0.05, 0.42], [1, 0], clamp);
		const neu = interpolate(p, [0.5, 1], [0, 1], clamp);
		return {alt, neu, hub: interpolate(p, [0, 0.42], [0, 1], clamp), warm: interpolate(p, [0, 0.12], [1, 0.1], clamp)};
	});
