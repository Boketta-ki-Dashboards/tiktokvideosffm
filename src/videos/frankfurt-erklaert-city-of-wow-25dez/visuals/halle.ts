/**
 * Welt „Archiv → Projektionshalle“ (ILLUSTRATION, kein Nachbau der echten Räume): Hochregale mit neutralen Archivkartons (z < 0), zwei Regaltore
 * bei z = 0, dahinter die Halle mit einer U-förmigen, zehn Meter hohen Projektionsfläche über drei Seiten (= 270°, die vierte Seite bleibt offen).
 */
import {hash, type V3} from '../../../world/math.ts';
import {type MeshBuilder} from '../../../world/mesh.ts';
import {einmal, L, netz, quader, ringstueck, rohr} from './bau.ts';
import {baueZahl, type ZahlLook} from './achthundert.ts';
import {type RaumLicht, type RaumObjekt, RM, verschiebe} from './raum.ts';

/** Projektionsfläche: Grundriss des U (Meter), Höhe 10 m. */
export const LEINWAND = {x: 9.5, vorn: 4.5, hinten: 30, radius: 3.6, y0: 0.35, hoehe: 10} as const;
export const HALLE_MITTE: V3 = [0, 0, 17.5];

/** Lauf der Leinwand von vorn links über hinten nach vorn rechts. */
export const leinwandLauf = einmal(() => {
	const {x, vorn, hinten, radius: r} = LEINWAND;
	const p: [number, number][] = [[-x, vorn]];
	const n = 14;
	for (let i = 0; i <= n; i++) {
		const w = Math.PI - (i / n) * (Math.PI / 2);
		p.push([-x + r + r * Math.cos(w), hinten - r + r * Math.sin(w)]);
	}
	for (let i = 0; i <= n; i++) {
		const w = Math.PI / 2 - (i / n) * (Math.PI / 2);
		p.push([x - r + r * Math.cos(w), hinten - r + r * Math.sin(w)]);
	}
	p.push([x, vorn]);
	const s = [0];
	for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	return {p, s, laenge: s[s.length - 1]};
});

const KARTON = ['#A98B62', '#9C8262', '#8F9BAE', '#7F8CA3', '#B09A78', '#77839A', '#A7A296'];
const regal = (b: MeshBuilder, x0: number, x1: number, z0: number, bays: number, seite: 1 | -1, saat: number, detail: boolean) => {
	const [bw, hoch, fach] = [2.7, 8, 1.08];
	const stahl = L('#2F4C80', RM.metall);
	for (let i = 0; i <= bays; i++) for (const x of [x0, x1]) quader(b, x - 0.05, x + 0.05, 0, hoch * fach + 0.35, z0 + i * bw - 0.05, z0 + i * bw + 0.05, stahl, 'tu');
	for (let j = 0; j < hoch; j++) {
		const y = 0.16 + j * fach;
		quader(b, x0, x1, y - 0.08, y, z0, z0 + bays * bw, L('#40587F', RM.metall), 'ns');
		const xf = seite > 0 ? x0 - 0.03 : x1 + 0.03;
		b.quad([xf, y - 0.1, z0], [xf, y - 0.1, z0 + bays * bw], [xf, y + 0.02, z0 + bays * bw], [xf, y + 0.02, z0], L('#C97A34', RM.metall));
		for (let i = 0; i < bays; i++) {
			const m = detail ? 4 : 2;
			for (let k = 0; k < m; k++) {
				const q = saat + i * 97 + j * 13 + k * 5;
				if (hash(q) < 0.07) continue;
				const w = (bw - 0.3) / m;
				const z = z0 + i * bw + 0.15 + k * w;
				const h = 0.62 + 0.26 * hash(q + 1);
				const tief = 0.06 * hash(q + 2);
				const farbe = KARTON[Math.floor(hash(q + 3) * KARTON.length)];
				const a = seite > 0 ? x0 + tief : x0 + 0.1;
				const e = seite > 0 ? x1 - 0.1 : x1 - tief;
				quader(b, a, e, y, y + h, z + 0.03, z + w - 0.03, L(farbe, RM.karton, 0, Math.floor(hash(q + 4) * 255)), 'u');
				if (!detail) continue;
				const f = seite > 0 ? a - 0.006 : e + 0.006;
				const flaeche = (za: number, zb: number, ya: number, yb: number, c: string) => b.quad([f, ya, za], [f, ya, zb], [f, yb, zb], [f, yb, za], L(c));
				flaeche(z + w * 0.26, z + w * 0.74, y + h * 0.42, y + h * 0.76, '#ECEDEA');
				flaeche(z + w * 0.32, z + w * 0.62, y + h * 0.63, y + h * 0.67, '#7C8496');
				flaeche(z + w * 0.32, z + w * 0.68, y + h * 0.53, y + h * 0.56, '#A8AEBA');
				if (hash(q + 6) > 0.8) flaeche(z + w * 0.26, z + w * 0.74, y + h * 0.18, y + h * 0.26, '#D3324A');
			}
		}
	}
};

/** Regalwand quer zum Gang (Tor): Front nach Süden. */
const tor = (b: MeshBuilder, x0: number, x1: number, saat: number) => {
	const [bw, hoch, fach] = [2.1, 8, 1.08];
	const n = Math.round((x1 - x0) / bw);
	const stahl = L('#2F4C80', RM.metall);
	for (let i = 0; i <= n; i++) for (const z of [-0.95, 0]) quader(b, x0 + i * bw - 0.05, x0 + i * bw + 0.05, 0, hoch * fach + 0.35, z - 0.05, z + 0.05, stahl, 'tu');
	for (let j = 0; j < hoch; j++) {
		const y = 0.16 + j * fach;
		quader(b, x0, x1, y - 0.08, y, -0.95, 0, L('#40587F', RM.metall));
		quader(b, x0, x1, y - 0.1, y + 0.02, -1.02, -0.97, L('#C97A34', RM.metall), 'n');
		for (let i = 0; i < n; i++)
			for (let k = 0; k < 3; k++) {
				const q = saat + i * 71 + j * 17 + k * 3;
				if (hash(q) < 0.05) continue;
				const w = (bw - 0.24) / 3;
				const x = x0 + i * bw + 0.12 + k * w;
				const h = 0.62 + 0.26 * hash(q + 1);
				quader(b, x + 0.03, x + w - 0.03, y, y + h, -0.93, -0.05, L(KARTON[Math.floor(hash(q + 3) * KARTON.length)], RM.karton, 0, Math.floor(hash(q + 4) * 255)), 'u');
				const f = (a: number, e: number, u: number, v: number, c: string) => b.quad([x + w * a, y + h * u, -0.936], [x + w * e, y + h * u, -0.936], [x + w * e, y + h * v, -0.936], [x + w * a, y + h * v, -0.936], L(c));
				f(0.24, 0.76, 0.42, 0.76, '#ECEDEA');
				f(0.3, 0.6, 0.63, 0.67, '#7C8496');
				f(0.3, 0.68, 0.53, 0.56, '#A8AEBA');
				if (hash(q + 6) > 0.8) f(0.24, 0.76, 0.18, 0.26, '#D3324A');
			}
	}
};

export const LAMPEN_Z = [-40, -34.5, -29, -23.5, -18, -12.5, -7, -2.4];
const archiv = einmal(() =>
	netz((b) => {
		b.quad([-20, 0, -52], [20, 0, -52], [20, 0, 0], [-20, 0, 0], L('#7E8696', RM.boden));
		for (const s of [1, -1] as const) {
			regal(b, s > 0 ? 1.95 : -3.0, s > 0 ? 3.0 : -1.95, -46, 16, s, s > 0 ? 1000 : 9000, true);
			regal(b, s > 0 ? 3.15 : -4.2, s > 0 ? 4.2 : -3.15, -46, 16, s, s > 0 ? 3000 : 7000, false);
			b.quad([s * 1.62, 0.012, -46], [s * 1.7, 0.012, -46], [s * 1.7, 0.012, -2], [s * 1.62, 0.012, -2], L('#D9A63A'));
			for (let z = -41; z < 0; z += 8.1) quader(b, s * 4.75 - 0.35, s * 4.75 + 0.35, 0, 10.6, z - 0.35, z + 0.35, L('#A9ADB4', RM.beton), 'tu');
		}
		quader(b, -13, 13, 10.6, 10.9, -46, -1.2, L('#7C8494', RM.beton), 't');
		for (let z = -45; z < -1; z += 2.7) quader(b, -13, 13, 10.05, 10.6, z - 0.14, z + 0.14, L('#8A93A5', RM.metall), 't');
		for (const x of [-3.6, 3.6]) rohr(b, [x, 9.7, -46], [x, 9.7, -1.5], 0.22, 0.22, L('#6A7180', RM.metall), 10, false);
		for (const z of LAMPEN_Z) {
			quader(b, -0.16, 0.16, 9.18, 9.28, z - 1.15, z + 1.15, L('#FFD9A0', RM.licht, 0.75), 't');
			quader(b, -0.24, 0.24, 9.28, 9.4, z - 1.25, z + 1.25, L('#2A2F3B', RM.metall), 'u');
			for (const dz of [-0.9, 0.9]) quader(b, -0.012, 0.012, 9.4, 10.6, z + dz - 0.012, z + dz + 0.012, L('#2A2F3B'), 'tu');
		}
	}),
);
const torL = einmal(() => netz((b) => tor(b, -12.6, 0, 4000)));
const torR = einmal(() => netz((b) => tor(b, 0, 12.6, 5000)));

const halle = einmal(() =>
	netz((b) => {
		b.quad([-40, 0, 0], [40, 0, 0], [40, 0, 62], [-40, 0, 62], L('#48536F', RM.boden));
		const {p, s, laenge} = leinwandLauf();
		const {y0, hoehe} = LEINWAND;
		for (let i = 0; i < p.length - 1; i++) {
			const [a, c] = [p[i], p[i + 1]];
			const l = L('#FFFFFF', RM.leinwand);
			// eigene Eckpunkte: durchlaufende Koordinate über alle Abschnitte
			const k = b.vert([a[0], y0, a[1]], [0, 0, -1], l, s[i], 0, laenge, hoehe);
			b.vert([c[0], y0, c[1]], [0, 0, -1], l, s[i + 1], 0, laenge, hoehe);
			b.vert([c[0], y0 + hoehe, c[1]], [0, 0, -1], l, s[i + 1], hoehe, laenge, hoehe);
			b.vert([a[0], y0 + hoehe, a[1]], [0, 0, -1], l, s[i], hoehe, laenge, hoehe);
			b.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
			for (const [u, v, f] of [
				[0, y0, '#151A28'],
				[y0 + hoehe, y0 + hoehe + 0.28, '#1B2233'],
			] as const)
				b.quad([a[0], u, a[1]], [c[0], u, c[1]], [c[0], v, c[1]], [a[0], v, a[1]], L(f, RM.metall));
		}
		// Betonstützen an der offenen Seite: Verbindung zum Lagergebäude
		for (const x of [-10.6, 10.6]) quader(b, x - 0.45, x + 0.45, 0, 13.5, 2.2, 3.1, L('#A9ADB4', RM.beton), 'u');
		// Traversen mit Projektoren über der Halle
		const st = L('#5D6880', RM.metall);
		for (const z of [8, 15.5, 23]) {
			for (const y of [12.2, 13.0]) for (const dz of [-0.3, 0.3]) b.balken([-11, y, z + dz], [11, y, z + dz], 0.1, 0.1, st);
			for (let i = 0; i < 22; i++) for (const dz of [-0.3, 0.3]) b.balken([-11 + i, i % 2 ? 12.2 : 13.0, z + dz], [-10 + i, i % 2 ? 13.0 : 12.2, z + dz], 0.05, 0.05, st);
			for (const x of [-6, 0, 6]) { quader(b, x - 0.42, x + 0.42, 11.55, 12.05, z - 0.55, z + 0.55, L('#232A3B', RM.metall)); quader(b, x - 0.13, x + 0.13, 11.68, 11.92, z + 0.55, z + 0.6, L('#CFE8FF', RM.licht, 0.9)); }
		}
		// Sitzwürfel
		for (let i = 0; i < 11; i++) {
			const x = -5.6 + 11.2 * hash(i * 13 + 5);
			const z = 15 + 11 * hash(i * 29 + 11);
			if (Math.abs(x) < 1.6) continue;
			const g = 0.27;
			quader(b, x - g, x + g, 0, 0.46, z - g, z + g, L(i % 3 ? '#4C5876' : '#B63A50', RM.karton, 0, i * 20), 'u');
		}
	}),
);
/** Interaktive Stationen (allgemein, ohne echte Inhalte). */
const stationen = einmal(() =>
	netz((b) => {
		for (const [x, z, c] of [
			[-4.4, 7.6, '#5FD6FF'],
			[0, 9.8, '#FFC65C'],
			[4.4, 7.6, '#FF7AB8'],
		] as const) {
			quader(b, x - 0.34, x + 0.34, 0, 0.98, z - 0.2, z + 0.24, L('#39435E', RM.metall), 'u');
			b.quad([x - 0.66, 0.96, z - 0.42], [x + 0.66, 0.96, z - 0.42], [x + 0.66, 1.36, z + 0.4], [x - 0.66, 1.36, z + 0.4], L('#0E1424', RM.metall));
			b.quad([x - 0.6, 0.985, z - 0.38], [x + 0.6, 0.985, z - 0.38], [x + 0.6, 1.365, z + 0.36], [x - 0.6, 1.365, z + 0.36], L(c, RM.licht, 0.14));
			for (let i = 0; i < 5; i++) {
				const u = x - 0.44 + i * 0.22;
				const h = 0.2 + 0.5 * hash(i * 7 + Math.round(x * 3));
				b.quad([u - 0.07, 1.03, z - 0.29], [u + 0.07, 1.03, z - 0.29], [u + 0.07, 1.03 + 0.3 * h, z - 0.29 + 0.6 * h], [u - 0.07, 1.03 + 0.3 * h, z - 0.29 + 0.6 * h], L('#FFFFFF', RM.licht, 0.3));
			}
			ringstueck(b, 1.05, 1.12, 0, Math.PI * 2, 0, L(c, RM.licht, 0.35), (w, r) => [x + Math.cos(w) * r, 0.02, z + Math.sin(w) * r]);
		}
	}),
);

export type HalleZustand = {
	/** 0–1 Regaltore geöffnet. */
	auf: number;
	/** 0–1 Helligkeit der Projektion (Raumlicht). */
	an: number;
	/** 0–1 Winkelbogen 270° und Maßlinien. */
	bogen?: number;
	masse?: number;
	stationen?: number;
	/** 0–1 Zeitring, `drittel` 0–1 hebt 20 von 60 Minuten hervor. */
	ring?: number;
	drittel?: number;
	archiv?: boolean;
};
/** Winkelbogen: 0° = Südwest-Ecke der Öffnung, im Uhrzeigersinn über West, Nord, Ost bis 270°. */
export const bogenPunkt = (grad: number, r: number, y = 0.06): V3 => {
	const w = ((225 + grad) * Math.PI) / 180;
	return [HALLE_MITTE[0] + Math.sin(w) * r, y, HALLE_MITTE[2] + Math.cos(w) * r];
};
/** Lage der Maßlinie an der rechten Wand. */
export const MASS_Z = 14;
export const RING = {y: 6.35, z: 21, r: 3.25} as const;

export const halleObjekte = (h: HalleZustand, t: number): RaumObjekt[] => {
	const o: RaumObjekt[] = [{mesh: halle()}];
	if (h.archiv !== false) o.push({mesh: archiv()}, {mesh: torL(), matrix: verschiebe(-12.4 * h.auf, 0, 0)}, {mesh: torR(), matrix: verschiebe(12.4 * h.auf, 0, 0)});
	if ((h.stationen ?? 0) > 0.01) o.push({mesh: stationen()});
	const dyn = netz((b) => {
		const {p} = leinwandLauf();
		if (h.auf > 0.002 && h.auf < 0.999) {
			// Lichtspalt zwischen den Toren
			const x = 12.4 * h.auf;
			for (const s of [-1, 1]) quader(b, s * x - 0.035, s * x + 0.035, 0.05, 8.9, -1.0, -0.94, L('#FFD08A', RM.licht, 0.95));
		}
		const bg = h.bogen ?? 0;
		if (bg > 0.003) {
			const n = Math.ceil(54 * bg);
			for (let i = 0; i < n; i++) {
				const g0 = i * 5;
				const g1 = Math.min(270 * bg, g0 + 5);
				if (g1 <= g0) break;
				const c = g0 < 90 ? '#5FD6FF' : g0 < 180 ? '#FFFFFF' : '#FF6D84';
				b.quad(bogenPunkt(g0, 6.6), bogenPunkt(g1, 6.6), bogenPunkt(g1, 7.4), bogenPunkt(g0, 7.4), L(c, RM.licht, 0.62));
				b.quad(bogenPunkt(g0, 7.4), bogenPunkt(g1, 7.4), bogenPunkt(g1, 7.4, 0.5), bogenPunkt(g0, 7.4, 0.5), L(c, RM.licht, 0.3));
			}
			for (const g of [0, 90, 180, 270]) if (270 * bg >= g - 1) b.balken(bogenPunkt(g, 1.0), bogenPunkt(g, 8.1), 0.09, 0.05, L('#FFFFFF', RM.licht, 0.4));
			rohr(b, [0, 0.03, HALLE_MITTE[2]], [0, 0.12, HALLE_MITTE[2]], 0.5, 0.5, L('#FFD23F', RM.licht, 0.7), 24);
		}
		const m = h.masse ?? 0;
		if (m > 0.003) {
			const x = LEINWAND.x - 0.45;
			const z = MASS_Z;
			const top = LEINWAND.y0 + LEINWAND.hoehe * m;
			const l = L('#FFD23F', RM.licht, 0.8);
			quader(b, x - 0.09, x + 0.09, LEINWAND.y0, top, z - 0.09, z + 0.09, l);
			for (let i = 0; i <= 10; i++) if (LEINWAND.y0 + i <= top + 0.01) quader(b, x - (i % 5 ? 0.4 : 0.8), x + 0.07, LEINWAND.y0 + i - 0.04, LEINWAND.y0 + i + 0.04, z - 0.05, z + 0.05, l);
		}
		if (h.an > 0.05) for (const [x, z, tx, tz] of [[-6, 8, -9.2, 15], [6, 8, 9.2, 15], [-6, 15.5, -9.2, 23], [6, 15.5, 9.2, 23], [0, 23, 0, 29.8]] as const) rohr(b, [x, 11.8, z + 0.5], [tx, 5.6, tz], 0.12, 4.2, L('#6FA6E8', RM.strahl, 0.075 * h.an), 18, false);
		if (h.an > 0.02) {
			// Lichtkante entlang der Projektionsfläche
			const y = LEINWAND.y0 - 0.06;
			for (let i = 0; i < p.length - 1; i++) b.balken([p[i][0] * 0.995, y, p[i][1] - 0.05], [p[i + 1][0] * 0.995, y, p[i + 1][1] - 0.05], 0.05, 0.05, L('#7FC8FF', RM.licht, 0.5 * h.an));
		}
		const r = h.ring ?? 0;
		if (r > 0.003) {
			const pt = (w: number, rr: number, d: number): V3 => [Math.sin(w) * rr, RING.y + Math.cos(w) * rr, RING.z + d];
			const tau = Math.PI * 2;
			ringstueck(b, RING.r - 0.46, RING.r + 0.46, 0, tau * r, 0.5, L('#2B4A86', RM.metall), pt, 90);
			ringstueck(b, RING.r - 0.3, RING.r + 0.3, 0, tau * r, 0, L('#6FCBFF', RM.licht, 0.34), (w, rr) => pt(w, rr, -0.03), 90);
			for (let i = 0; i < 60; i++) if (i / 60 <= r) ringstueck(b, RING.r + 0.62, RING.r + (i % 5 ? 0.82 : 1.05), (tau * i) / 60 - 0.012, (tau * i) / 60 + 0.012, 0, L('#FFFFFF', RM.licht, i % 5 ? 0.25 : 0.6), pt, 300);
			const q = h.drittel ?? 0;
			if (q > 0.003) ringstueck(b, RING.r - 0.52, RING.r + 0.52, 0, (tau / 3) * q, 0.62, L('#FF8420', RM.licht, 0.34), (w, rr, d) => pt(w, rr, d - 0.1), 90);
		}
		// Staub im Licht
		for (let i = 0; i < 70; i++) {
			const x = -1.8 + 3.6 * hash(i * 3 + 1) + 0.25 * Math.sin(t * 0.012 + i);
			const y = 0.6 + ((8 * hash(i * 5 + 2) + t * (0.002 + 0.004 * hash(i))) % 8);
			const z = -44 + 42 * hash(i * 7 + 3);
			const g = 0.006 + 0.008 * hash(i * 11);
			b.quad([x - g, y - g, z], [x + g, y - g, z], [x + g, y + g, z], [x - g, y + g, z], L('#FFE2B5', RM.licht, 0.25));
		}
	});
	o.push({mesh: dyn, fluechtig: true});
	return o;
};

/** Raumlicht: warmes Archiv, dahinter das Licht der Projektion; `ton` 0 = Stadtblau, 1 = Epochen (warm links, violett rechts). */
export const halleLicht = (an: number, ton: number, archivK = 1): RaumLicht => ({
	oben: [0.17 + 0.05 * an, 0.2 + 0.07 * an, 0.27 + 0.1 * an],
	unten: [0.1 + 0.03 * an, 0.105 + 0.035 * an, 0.13 + 0.05 * an],
	dunst: {farbe: [0.012, 0.02, 0.048], dichte: 0.012, max: 0.82},
	himmel: {zenit: [0.004, 0.007, 0.02], horizont: [0.012, 0.02, 0.05]},
	lampen: [
		...LAMPEN_Z.slice(2).map((z) => ({pos: [0, 8.9, z] as V3, farbe: [6.4 * archivK, 4.9 * archivK, 3.2 * archivK] as V3, radius: 17})),
		{pos: [-7, 5, 17] as V3, farbe: [an * (0.9 + 1.9 * ton), an * (1.5 - 0.2 * ton), an * (2.6 - 2.0 * ton)] as V3, radius: 26},
		{pos: [0, 5, 27] as V3, farbe: [an * 0.8, an * 1.5, an * 2.7] as V3, radius: 26},
		{pos: [7, 5, 17] as V3, farbe: [an * (0.9 + 1.5 * ton), an * (1.5 - 0.9 * ton), an * (2.6 - 0.2 * ton)] as V3, radius: 26},
	],
	spiegel: 0.62,
	bloom: 0.85,
	saettigung: 1.08,
});

/** 3D-Zahl 800 in der Halle (nur Titelbild): 6,6 m hoch, zwischen den beiden Epochen. */
export const hallenZahl = einmal(() =>
	netz((b) => {
		const k = 0.086;
		const look: ZahlLook = (farbe, art, s) => farbe === '#F1D9A8' ? L('#EBC78A', RM.licht, 0.22) : L(farbe, art === 'licht' ? RM.licht : art === 'metall' ? RM.metall : RM.matt, art === 'licht' ? s * 0.55 : 0);
		baueZahl(b, (a, y, d) => [a * k, 0.12 + y * k, 13.9 + d * k], look, k);
	}),
);
