/** Welt „Flughafen“ (ILLUSTRATION, allgemeiner Großflughafen): Terminal mit Glasfassade, Fluggastbrücken, Tower, Rollweg – ein neutrales Passagierflugzeug ohne Lackierung. */
import {hash, type V3} from '../../../world/math.ts';
import {type MeshBuilder} from '../../../world/mesh.ts';
import {einmal, kugel, L, netz, quader, ringstueck, rohr} from './bau.ts';
import {type RaumLicht, type RaumObjekt, RM, verschiebe} from './raum.ts';

/** Zweistrahliges Großraumflugzeug, Nase nach +x, Fahrwerk auf y = 0. */
export const flugzeug = einmal(() =>
	netz((b) => {
		const y = 4.35;
		const R = 2.45;
		const n = 26;
		const ring = (x: number, r: number, dy = 0): V3[] => new Array(n).fill(0).map((_, i) => [x, y + dy + r * Math.sin((i / n) * Math.PI * 2), -r * Math.cos((i / n) * Math.PI * 2)] as V3);
		const prof: [number, number, number][] = [[-29, 0.32, 1.5], [-26, 0.95, 1.15], [-22, 1.6, 0.72], [-17, 2.2, 0.26], [-12, R, 0], [14, R, 0], [19, 2.36, -0.04], [22.4, 2.0, -0.2], [25, 1.42, -0.42], [26.7, 0.78, -0.62], [27.6, 0.12, -0.72]];
		// glatte Normalen: Rumpf als Folge von Rohrabschnitten
		for (let k = 0; k < prof.length - 1; k++) {
			const [a, c] = [prof[k], prof[k + 1]];
			rohr(b, [a[0], y + a[2], 0], [c[0], y + c[2], 0], a[1], c[1], L('#EEF3FA', RM.metall), n, k === 0);
		}
		void ring;
		// Fensterband, Türen, Cockpit (beidseitig)
		for (const s of [1, -1]) {
			const zf = (yy: number, r = R) => s * Math.sqrt(Math.max(0, r * r - (yy - y) ** 2)) * 1.004;
			for (let i = 0; i < 46; i++) {
				const x = -16.5 + i * 0.74;
				if ([10, 11, 30].includes(i)) continue;
				const [u, v] = [y + 0.42, y + 0.8];
				b.quad([x, u, zf(u)], [x + 0.34, u, zf(u)], [x + 0.34, v, zf(v)], [x, v, zf(v)], L('#FFE0AE', RM.licht, 0.42));
			}
			for (const x of [-18.6, -8.9, 5.6, 16.8]) for (let j = 0; j < 5; j++) { const [u, v] = [y - 0.62 + j * 0.4, y - 0.62 + (j + 1) * 0.4]; for (const e of [0, 0.86]) b.quad([x + e, u, zf(u) * 1.002], [x + e + 0.05, u, zf(u) * 1.002], [x + e + 0.05, v, zf(v) * 1.002], [x + e, v, zf(v) * 1.002], L('#8FA3BF')); }
			// Bauch dunkler
			for (let j = 0; j < 6; j++) { const w0 = -Math.PI / 2 + j * 0.13; const w1 = w0 + 0.13; const p = (w: number): [number, number] => [y + Math.sin(w) * R * 1.003, s * Math.cos(w) * R * 1.003]; const [q, r] = [p(w0), p(w1)]; b.quad([-14, q[0], q[1]], [15, q[0], q[1]], [15, r[0], r[1]], [-14, r[0], r[1]], L('#B9C6D8', RM.metall)); }
		}
		for (let i = 0; i < 6; i++) { const w = -0.85 + i * 0.3; const p = (ww: number, x: number, r: number, yy: number): V3 => [x, y + yy, Math.sin(ww) * r]; b.quad(p(w, 24.7 + 0.35 * Math.cos(w), 1.42, 0.28), p(w + 0.24, 24.7 + 0.35 * Math.cos(w + 0.24), 1.42, 0.28), p(w + 0.24, 23.7 + 0.3 * Math.cos(w + 0.24), 1.42, 0.98), p(w, 23.7 + 0.3 * Math.cos(w), 1.42, 0.98), L('#16233E', RM.metall)); }
		const fluegel = (wurzel: [V3, V3], spitze: [V3, V3], d0: number, d1: number, l = L('#DCE5F1', RM.metall)) => {
			const [a, c] = wurzel;
			const [e, f] = spitze;
			const o = (p: V3, d: number): V3 => [p[0], p[1] + d, p[2]];
			const m = (p: V3, q: V3, t: number, d: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + d, p[2] + (q[2] - p[2]) * t];
			b.quad(a, m(a, c, 0.35, d0), m(e, f, 0.35, d1), e, l); b.quad(m(a, c, 0.35, d0), c, f, m(e, f, 0.35, d1), l);
			b.quad(a, m(a, c, 0.35, -d0 * 0.6), m(e, f, 0.35, -d1 * 0.6), e, L('#B9C6D8', RM.metall)); b.quad(m(a, c, 0.35, -d0 * 0.6), c, f, m(e, f, 0.35, -d1 * 0.6), L('#B9C6D8', RM.metall));
			b.quad(e, m(e, f, 0.35, d1), f, m(e, f, 0.35, -d1 * 0.6), l); void o;
		};
		for (const s of [1, -1]) {
			fluegel([[8.4, 3.1, s * 1.9], [-3.6, 3.0, s * 1.9]], [[-7.6, 5.0, s * 26.5], [-10.4, 5.0, s * 26.5]], 0.62, 0.16);
			fluegel([[-7.6, 5.0, s * 26.5], [-10.4, 5.0, s * 26.5]], [[-9.9, 7.2, s * 27.9], [-11.5, 7.2, s * 27.9]], 0.14, 0.06);
			fluegel([[-21.4, 5.6, s * 1.2], [-26.4, 5.7, s * 0.7]], [[-26.6, 6.3, s * 9.6], [-28.6, 6.3, s * 9.6]], 0.24, 0.08);
			// Triebwerk
			const ez = s * 8.7;
			rohr(b, [6.6, 1.95, ez], [2.4, 1.95, ez], 1.42, 1.5, L('#D5DFEC', RM.metall), 22, false); rohr(b, [2.4, 1.95, ez], [-1.6, 2.05, ez], 1.5, 0.92, L('#C4D0E0', RM.metall), 22, false); rohr(b, [-1.6, 2.05, ez], [-3.2, 2.05, ez], 0.62, 0.16, L('#59667C', RM.metall), 16);
			rohr(b, [6.62, 1.95, ez], [6.4, 1.95, ez], 1.5, 1.28, L('#8FA0B8', RM.metall), 22, false); rohr(b, [6.0, 1.95, ez], [5.9, 1.95, ez], 1.3, 1.3, L('#101A2E', RM.metall), 22); kugel(b, [6.0, 1.95, ez], 0.34, L('#7C8CA4', RM.metall), 10);
			b.balken([1.2, 3.6, ez], [3.4, 3.1, ez], 0.24, 0.9, L('#C4D0E0', RM.metall));
			quader(b, -10.3, -9.8, 5.0, 5.14, s * 26.2 - 0.12, s * 26.2 + 0.12, L(s < 0 ? '#54FF8E' : '#FF4A5E', RM.licht, 0.9));
			for (const x of [-1.6, -3.0]) for (const d of [-0.42, 0.42]) rohr(b, [x, 0.62, s * 3.7 + d - 0.2], [x, 0.62, s * 3.7 + d + 0.2], 0.62, 0.62, L('#1B2230'), 16);
			b.balken([-2.3, 0.7, s * 3.7], [-2.2, 3.0, s * 3.2], 0.3, 0.3, L('#8FA0B8', RM.metall));
		}
		for (const d of [-0.32, 0.32]) rohr(b, [20.6, 0.5, d - 0.16], [20.6, 0.5, d + 0.16], 0.5, 0.5, L('#1B2230'), 14);
		b.balken([20.6, 0.6, 0], [20.5, 2.4, 0], 0.24, 0.24, L('#8FA0B8', RM.metall));
		// Seitenleitwerk: neutraler Verlauf ohne Zeichen
		const leit = (x0: number, x1: number, x2: number, x3: number, y0: number, y1: number, c: string) => { for (const z of [-0.16, 0.16]) b.quad([x0, y0, z], [x1, y0, z], [x2, y1, z * 0.5], [x3, y1, z * 0.5], L(c, RM.metall)); b.quad([x0, y0, -0.16], [x0, y0, 0.16], [x3, y1, 0.08], [x3, y1, -0.08], L(c, RM.metall)); b.quad([x1, y0, -0.16], [x1, y0, 0.16], [x2, y1, 0.08], [x2, y1, -0.08], L(c, RM.metall)); };
		leit(-18.6, -27.2, -27.9, -21.4, 6.2, 9.0, '#C9D8EC'); leit(-21.4, -27.9, -28.9, -24.6, 9.0, 12.4, '#6F9BD4'); leit(-24.6, -28.9, -29.4, -26.2, 12.4, 14.0, '#3D6CB4');
		quader(b, -1, -0.7, 6.8, 6.95, -0.12, 0.12, L('#FF5A5A', RM.licht, 0.9));
	}),
);

const fluggastbruecke = (b: MeshBuilder, x: number) => {
	quader(b, x - 1.5, x + 1.5, 4.0, 6.8, 38, 58, L('#C9D6E8', RM.metall));
	for (const s of [-1.51, 1.51]) for (let i = 0; i < 7; i++) b.quad([x + s, 4.7, 39 + i * 2.7], [x + s, 4.7, 41.2 + i * 2.7], [x + s, 6.2, 41.2 + i * 2.7], [x + s, 6.2, 39 + i * 2.7], L('#FFD9A0', RM.licht, 0.4));
	quader(b, x - 2.1, x + 2.1, 3.7, 7.1, 35.6, 39.2, L('#E2EAF4', RM.metall));
	for (const d of [-0.8, 0.8]) quader(b, x + d - 0.18, x + d + 0.18, 0, 3.9, 39.4, 39.8, L('#7C8CA4', RM.metall));
	quader(b, x - 1.0, x + 1.0, 0, 4, 52, 53.6, L('#9FB0C6', RM.beton));
};
const vorfeld = einmal(() =>
	netz((b) => {
		b.quad([-300, 0, -120], [300, 0, -120], [300, 0, 320], [-300, 0, 320], L('#6A7486', RM.asphalt));
		const gelb = L('#FFC22E', RM.licht, 0.1);
		const weiss = L('#E8EEF8', RM.licht, 0.06);
		const strich = (x0: number, x1: number, z0: number, z1: number, l = gelb) => b.quad([x0, 0.02, z0], [x1, 0.02, z0], [x1, 0.02, z1], [x0, 0.02, z1], l);
		strich(-220, 220, 17.85, 18.15);
		for (const x of [-44, 0, 44]) { strich(x - 0.15, x + 0.15, 18, 34); strich(x - 3.4, x + 3.4, 33.8, 34.1); ringstueck(b, 9.85, 10.15, Math.PI, Math.PI * 1.5, 0, gelb, (w, r) => [x + 10 + Math.cos(w) * r, 0.02, 28 + Math.sin(w) * r]); }
		for (const z of [4.6, 31.4]) for (let x = -200; x < 200; x += 3) strich(x, x + 2, z - 0.1, z + 0.1, gelb);
		// Start- und Landebahn im Vordergrund
		b.quad([-300, 0.01, -62], [300, 0.01, -62], [300, 0.01, -14], [-300, 0.01, -14], L('#4A5262', RM.asphalt));
		for (const z of [-60.5, -15.5]) strich(-300, 300, z - 0.45, z + 0.45, weiss);
		for (let x = -290; x < 290; x += 30) strich(x, x + 18, -38.45, -37.55, weiss);
		for (let x = -200; x <= 200; x += 7.5) { for (const z of [3.2, 32.8]) { quader(b, x - 0.09, x + 0.09, 0, 0.3, z - 0.09, z + 0.09, L('#3F8CFF', RM.licht, 1)); } if (x % 15 === 0) for (const z of [-12.6, -63.4]) quader(b, x - 0.13, x + 0.13, 0, 0.36, z - 0.13, z + 0.13, L('#FFE9C4', RM.licht, 1)); }
		// Terminal: Glasfront, geschwungenes Dach, Pfeiler
		b.quad([-120, 0, 58], [120, 0, 58], [120, 15.5, 57], [-120, 15.5, 57], L('#27406C', RM.glas, 0.74, 60));
		quader(b, -120, 120, 15.5, 16.4, 54.6, 92, L('#DCE5F1', RM.metall));
		for (let i = 0; i < 24; i++) { const x = -115 + i * 10; quader(b, x - 0.22, x + 0.22, 0, 15.5, 56.0, 56.5, L('#B9C6D8', RM.metall), 'tu'); b.balken([x, 12.4, 56.2], [x, 15.6, 53.4], 0.3, 0.3, L('#B9C6D8', RM.metall)); const h = (q: number) => 16.4 + 5.4 * Math.sin(Math.PI * q) ; for (let k = 0; k < 8; k++) b.quad([x - 5, h(k / 8), 55 + k * 4.6], [x + 5, h(k / 8), 55 + k * 4.6], [x + 5, h((k + 1) / 8), 59.6 + k * 4.6], [x - 5, h((k + 1) / 8), 59.6 + k * 4.6], L(i % 2 ? '#8FA6C6' : '#9DB3D0', RM.metall)); }
		quader(b, -120, 120, 15.0, 15.18, 54.5, 54.7, L('#BFE0FF', RM.licht, 0.7));
		for (const x of [-66, -22, 22, 66]) fluggastbruecke(b, x);
		// Tower (allgemein)
		b.zylinder([-38, 104], 4.2, 3.0, 0, 46, L('#C9D2DE', RM.beton) as never, {n: 20}); b.zylinder([-38, 104], 4.0, 8.2, 46, 50, L('#AEBBCD', RM.metall) as never, {n: 20}); b.zylinder([-38, 104], 8.2, 9.2, 50, 54.6, L('#BFE4FF', RM.licht, 0.5) as never, {n: 20}); b.zylinder([-38, 104], 9.6, 7.6, 54.6, 56.4, L('#8FA0B8', RM.metall) as never, {n: 20});
		quader(b, -38.1, -37.9, 56.4, 66, 103.9, 104.1, L('#DCE5F1', RM.metall)); quader(b, -38.3, -37.7, 65.6, 66.2, 103.7, 104.3, L('#FF4A5E', RM.licht, 1));
		// ferne Skyline
		for (let i = 0; i < 17; i++) { const x = 40 + i * 9 + 4 * hash(i); const h = 34 + 52 * hash(i * 7 + 2) * Math.exp(-(((i - 8) / 5) ** 2)); b.quad([x, 0, 300], [x + 6, 0, 300], [x + 6, h, 300], [x, h, 300], L('#1C2F58', RM.glas, 0.5, i * 13)); }
		// Vorfeldmaste und Schlepper
		for (const x of [-88, -44, 0, 44, 88]) { quader(b, x + 11 - 0.16, x + 11 + 0.16, 0, 21, 50, 50.3, L('#8FA0B8', RM.metall)); quader(b, x + 9, x + 13, 20.8, 21.5, 49.6, 50, L('#FFF2D8', RM.licht, 1)); }
		for (const [x, z, c] of [[-30, 27, '#E8EDF4'], [31, 26, '#F0C542'], [36, 27, '#E8EDF4']] as const) { quader(b, x, x + 3.4, 0.4, 1.5, z, z + 1.8, L(c, RM.metall)); quader(b, x + 0.3, x + 1.5, 1.5, 2.3, z + 0.1, z + 1.7, L('#1C2A44', RM.metall)); }
	}),
);
export const flughafenObjekte = (planeX: number, t: number): RaumObjekt[] => {
	const m = verschiebe(planeX, 0, 18);
	const licht = netz((b) => {
		// Scheinwerfer am Bug, ruhige Positionslichter
		quader(b, 21.2, 21.4, 2.6, 2.9, -0.5, 0.5, L('#FFF6DE', RM.licht, 1));
		rohr(b, [21.4, 2.7, 0], [52, 0.2, 0], 0.3, 7, L('#5A5648', RM.strahl, 0.3), 20, false);
	});
	void t;
	return [{mesh: vorfeld()}, {mesh: flugzeug(), matrix: m}, {mesh: licht, matrix: m, fluechtig: true}];
};
export const flughafenLicht = (planeX: number): RaumLicht => ({
	oben: [0.24, 0.34, 0.6],
	unten: [0.12, 0.15, 0.25],
	sonne: {richtung: [-0.7, 0.34, 0.5], farbe: [0.62, 0.42, 0.42]},
	dunst: {farbe: [0.11, 0.17, 0.36], dichte: 0.0026, max: 0.8},
	himmel: {zenit: [0.02, 0.05, 0.19], horizont: [0.26, 0.32, 0.56], glut: [0.5, 0.2, 0.08], glutAz: 0.35, sterne: 0.5, wolken: 0.6},
	lampen: [
		...[-33, 11, 55].map((x) => ({pos: [x, 20.5, 48] as V3, farbe: [3.0, 2.7, 2.2] as V3, radius: 62})),
		{pos: [planeX + 8, 13, -14] as V3, farbe: [6.4, 6.1, 6.0] as V3, radius: 56},
		{pos: [planeX - 18, 12, -6] as V3, farbe: [4.4, 4.3, 4.4] as V3, radius: 50},
	],
	spiegel: 0.34,
	bloom: 0.85,
	saettigung: 1.08,
});
