/** Mobile Buchwerkstatt (STADTBÜCHER) und Stadterkundung (Die Hüter der Mitte): Aus dem gebundenen Buch entsteht ein kleines Stadtmodell. */
import {hash, type V3} from '../../../world/math.ts';
import type {MeshBuilder} from '../../../world/mesh.ts';
import {einmal, kugel, L, netz, quader, type RaumLicht, type RaumObjekt, RM, ringstueck, rohr} from './raum.ts';

const FARBE = ['#E8556E', '#F0A840', '#4C86CC', '#5FAE8E', '#8A62C8'];
const stempel = (b: MeshBuilder, x: number, y: number, z: number, f: string) => {
	quader(b, x - 0.34, x + 0.34, y, y + 0.1, z - 0.26, z + 0.26, L(f));
	quader(b, x - 0.36, x + 0.36, y + 0.1, y + 0.3, z - 0.28, z + 0.28, L('#B98352', RM.holz, 0, 3));
	rohr(b, [x, y + 0.3, z], [x, y + 0.62, z], 0.1, 0.08, L('#B98352', RM.holz, 0, 7), 14);
	kugel(b, [x, y + 0.76, z], 0.2, L('#C9945F', RM.holz, 0, 9), 16);
};
const tisch = einmal(() =>
	netz((b) => {
		for (let i = 0; i < 9; i++) quader(b, -12, 12, -0.4, 0, -6 + i * 1.9, -6 + i * 1.9 + 1.86, L(['#A87A4E', '#B2845A', '#9E7046'][i % 3], RM.holz, 0, i * 23));
		// Papierfundstücke
		for (let i = 0; i < 34; i++) {
			const w = hash(i * 5) * 6.28;
			const r = 3.9 + hash(i * 3) * 2.4;
			const x = Math.cos(w) * r * 0.86;
			const z = 2.3 + Math.sin(w) * r * 0.8;
			const [s, d] = [0.28 + hash(i * 7) * 0.34, hash(i * 11) * 3];
			const f = ['#F4ECD8', '#F2D9A8', '#D9E6F2', '#F6C9BE', '#DDEBD2'][i % 5];
			b.box([x, z], s, s * (0.55 + hash(i * 13) * 0.5), 0.005 + i * 0.001, 0.02 + i * 0.001, L(f), d);
			if (i % 2) b.box([x, z], s * 0.55, s * 0.12, 0.021 + i * 0.001, 0.024 + i * 0.001, L(FARBE[i % 5]), d);
		}
		// Stempelkissen, Garn, Knete, Pinselglas
		quader(b, -4.6, -3.2, 0, 0.16, 0.1, 1.1, L('#2B3350', RM.metall));
		quader(b, -4.48, -3.32, 0.16, 0.2, 0.2, 1.0, L('#C23A56'));
		stempel(b, -4.3, 0, 2.1, '#2F5FA8');
		rohr(b, [3.9, 0, 0.7], [3.9, 0.62, 0.7], 0.3, 0.3, L('#E8556E', RM.stoff), 20);
		rohr(b, [3.9, 0.62, 0.7], [3.9, 0.7, 0.7], 0.38, 0.38, L('#B98352', RM.holz), 20);
		for (const [x, z, r, f] of [[4.6, 2.2, 0.36, '#5FAE8E'], [5.1, 2.8, 0.3, '#F0A840'], [4.4, 3.1, 0.26, '#8A62C8']] as const) kugel(b, [x, r * 0.72, z], r, L(f), 14, 0.76);
		rohr(b, [-5.3, 0, 4.4], [-5.3, 1.0, 4.4], 0.42, 0.48, L('#BFD3E8', RM.metall), 20);
		for (let i = 0; i < 6; i++) b.balken([-5.3 + (i - 2.5) * 0.07, 0.3, 4.4], [-5.3 + (i - 2.5) * 0.2, 2.2 + (i % 3) * 0.24, 4.4 + (i % 2) * 0.2], 0.07, 0.07, L(FARBE[i % 5], RM.holz));
	}),
);
/** `druck` 0–1 Stempeln, `seite` 0–1 Seiten blättern und Heftung, `stadt` 0–1 Modell wächst aus dem Buch. */
export const werkstattObjekte = (druck: number, seite: number, stadt: number, t: number): RaumObjekt[] => [
	{mesh: tisch()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			const w = (x: number) => {
				const q = Math.max(0, Math.min(1, x));
				return q * q * (3 - 2 * q);
			};
			const Z = 2.2;
			const [B, H] = [2.75, 1.95];
			const blatt = (winkel: number, y: number, l: ReturnType<typeof L>, muster: number) => {
				// Seite als gewölbte Fläche um den Buchrücken
				const n = 9;
				const p = (i: number): [number, number] => {
					const u = (i / n) * B;
					const a = winkel - 0.3 * Math.sin((i / n) * Math.PI) * Math.sin(winkel);
					return [Math.cos(a) * u, y + Math.sin(a) * u + 0.22 * Math.sin(Math.min(1, u / 0.9) * 1.57) * Math.abs(Math.cos(winkel))];
				};
				for (let i = 0; i < n; i++) {
					const [x0, y0] = p(i);
					const [x1, y1] = p(i + 1);
					b.quad([x0, y0, Z - H], [x1, y1, Z - H], [x1, y1, Z + H], [x0, y0, Z + H], l);
					if (muster >= 0 && i > 1 && i < 8) {
						const z = Z - 1.2 + (((i * 7 + muster * 3) % 5) / 5) * 2.3;
						const f = L(FARBE[(i + muster) % 5]);
						b.quad([x0, y0 + 0.012, z - 0.22], [x1, y1 + 0.012, z - 0.22], [x1, y1 + 0.012, z + 0.3], [x0, y0 + 0.012, z + 0.3], f);
						if (i % 3 === 0) b.quad([x0, y0 + 0.012, Z + 1.35], [x1, y1 + 0.012, Z + 1.35], [x1, y1 + 0.012, Z + 1.5], [x0, y0 + 0.012, Z + 1.5], L('#2B3350'));
					}
				}
			};
			quader(b, -B - 0.14, B + 0.14, 0.02, 0.12, Z - H - 0.12, Z + H + 0.12, L('#B23A54', RM.holz, 0, 2));
			for (let i = 0; i < 5; i++) for (const a of [0.03, Math.PI - 0.03]) blatt(a, 0.12 + i * 0.045, L(i % 2 ? '#FFF8EA' : '#F1E6CE'), i === 4 ? (a > 1 ? 2 : 0) : -1);
			// drei Seiten blättern nacheinander
			for (let i = 0; i < 3; i++) {
				const q = w(seite * 1.9 - i * 0.42);
				if (q > 0.01 && q < 0.995) blatt(0.05 + q * (Math.PI - 0.1), 0.34, L('#FFFDF4'), i + 1);
			}
			// Fadenheftung am Rücken
			const f = w(seite * 1.4);
			for (let i = 0; i < 7; i++) if (i / 7 < f) b.balken([0, 0.38, Z - 1.6 + i * 0.5], [0, 0.38, Z - 1.35 + i * 0.5], 0.05, 0.05, L('#E8556E'));
			// Stempel druckt auf die rechte Seite
			const s = druck < 0.999 ? Math.abs(Math.sin(druck * Math.PI * 2)) : 1;
			if (stadt < 0.02) stempel(b, 1.35 + druck * 0.5, 0.42 + s * 1.15, 1.5 + druck * 0.7, '#4C86CC');
			if (stadt > 0.01) {
				const g = (a: number) => w(stadt * 1.8 - a);
				const Y = 0.4;
				const h = (x: number, z: number, br: number, ho: number, fa: string, a: number, dach: string) => {
					const q = g(a);
					if (q < 0.02) return;
					quader(b, x - br / 2, x + br / 2, Y, Y + ho * q, z - 0.35, z + 0.35, L(fa, RM.putz, 0, 2));
					b.spitze([[x - br / 2 - 0.05, z - 0.4], [x + br / 2 + 0.05, z - 0.4], [x + br / 2 + 0.05, z + 0.4], [x - br / 2 - 0.05, z + 0.4]], Y + ho * q, [x, Y + ho * q + 0.55 * q, z], L(dach, RM.ziegel));
					for (let i = 0; i < 2; i++) for (let j = 0; j < Math.floor(ho / 0.55); j++) quader(b, x - br * 0.28 + i * br * 0.42, x - br * 0.28 + i * br * 0.42 + br * 0.2, Y + 0.22 * q + j * 0.5 * q, Y + 0.48 * q + j * 0.5 * q, z - 0.37, z - 0.35, L('#FFD88A', RM.licht, 0.12));
				};
				h(-2.1, 3.3, 0.8, 1.3, '#E8D6B4', 0, '#B4553C');
				h(-1.2, 3.5, 0.75, 1.75, '#D9A98C', 0.08, '#4B5268');
				h(1.3, 3.5, 0.85, 1.5, '#F1E4C8', 0.14, '#B4553C');
				h(2.2, 3.3, 0.7, 1.15, '#C9B79C', 0.2, '#4B5268');
				// Brunnen
				const q = g(0.2);
				if (q > 0.02) {
					rohr(b, [-1.15, Y, 1.9], [-1.15, Y + 0.28 * q, 1.9], 0.72, 0.76, L('#D7C7AE'), 30);
					rohr(b, [-1.15, Y + 0.24 * q, 1.9], [-1.15, Y + 0.29 * q, 1.9], 0.64, 0.64, L('#4FB4FF', RM.licht, 0.14), 28);
					rohr(b, [-1.15, Y, 1.9], [-1.15, Y + 1.0 * q, 1.9], 0.12, 0.09, L('#D7C7AE'), 14);
					rohr(b, [-1.15, Y + 0.95 * q, 1.9], [-1.15, Y + 1.05 * q, 1.9], 0.2, 0.32, L('#D7C7AE'), 20);
					for (let i = 0; i < 20; i++) {
						const a = (i % 10) * 0.628;
						const v = ((t * 0.04 + i * 0.37) % 1) * q;
						kugel(b, [-1.15 + Math.cos(a) * 0.5 * v, Y + 1.08 * q + 0.3 * v - 0.95 * v * v, 1.9 + Math.sin(a) * 0.5 * v], 0.035, L('#BFE6FF', RM.licht, 0.4), 6);
					}
				}
				// Skulptur
				const e = g(0.35);
				if (e > 0.02) {
					quader(b, 0.95, 1.65, Y, Y + 0.3 * e, 1.55, 2.25, L('#8E93A4', RM.beton));
					for (let i = 0; i < 3; i++) kugel(b, [1.3 + Math.sin(i * 1.4) * 0.12, Y + (0.55 + i * 0.4) * e, 1.9], (0.3 - i * 0.06) * e, L('#3FA58C', RM.metall), 18);
				}
				// Entdeckungspunkte und Lupe
				([[-1.15, 1.9, 1.75], [1.3, 1.9, 1.95], [-1.2, 3.5, 2.75]] as V3[]).forEach(([x, z, y], i) => {
					const m = g(0.5 + i * 0.12);
					if (m < 0.05) return;
					kugel(b, [x, Y + y + 0.06 * Math.sin(t * 0.12 + i), z], 0.17 * m, L('#FFD23F', RM.licht, 0.42), 14);
					b.spitze([[x - 0.1 * m, z - 0.1 * m], [x + 0.1 * m, z - 0.1 * m], [x + 0.1 * m, z + 0.1 * m], [x - 0.1 * m, z + 0.1 * m]], Y + y - 0.08 + 0.06 * Math.sin(t * 0.12 + i), [x, Y + y - 0.42 * m, z], L('#FFD23F', RM.licht, 0.36));
				});
				const l = g(0.45);
				if (l > 0.02) {
					const c: V3 = [1.05 - 0.5 * Math.cos(t * 0.045) , Y + 1.35 + 0.1 * Math.sin(t * 0.07) + (1 - l) * 2.6, 0.62];
					ringstueck(b, 0.56, 0.68, 0, Math.PI * 2, 0.1, L('#FFC46B', RM.metall), (a, r, d) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + d], 48);
					b.quad([c[0] - 0.24, c[1] + 0.2, c[2] - 0.01], [c[0] - 0.1, c[1] + 0.2, c[2] - 0.01], [c[0] + 0.14, c[1] + 0.46, c[2] - 0.01], [c[0], c[1] + 0.46, c[2] - 0.01], L('#FFFFFF', RM.licht, 0.1));
					rohr(b, [c[0] + 0.46, c[1] - 0.46, c[2] + 0.05], [c[0] + 1.15, c[1] - 1.15, c[2] - 0.1], 0.09, 0.12, L('#8A4B2C', RM.holz), 14);
				}
			}
		}),
	},
];
export const werkstattLicht = (stadt = 0): RaumLicht => ({
	oben: [0.42, 0.4, 0.44],
	unten: [0.24, 0.2, 0.18],
	sonne: {richtung: [-0.5, 0.72, -0.36], farbe: [1.5, 1.24, 0.92], schatten: {mitte: [0, 0.6, 2.4], halb: 6.6}},
	dunst: {farbe: [0.13, 0.085, 0.09], dichte: 0.03, max: 0.92},
	himmel: {zenit: [0.035, 0.03, 0.075], horizont: [0.17, 0.11, 0.11], glut: [0.22, 0.12, 0.06], glutAz: 0.3},
	lampen: [
		{pos: [0, 4.6, 0.4], farbe: [1.9, 1.5, 1.0], radius: 10},
		{pos: [0, 1.7, 2.4], farbe: [0.9 * stadt, 0.75 * stadt, 0.5 * stadt], radius: 4},
	],
	bloom: 0.55,
	saettigung: 1.12,
});
