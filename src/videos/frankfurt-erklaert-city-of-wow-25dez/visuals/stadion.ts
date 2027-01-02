/**
 * Welt „Stadion“ (ILLUSTRATION · STILISIERT, bestehende Größe – keine Zukunftsplanung): Geometrie-Eckwerte aus `Waldstadion.tsx` (STADIUM), hier als
 * echte 3D-Schüssel mit zwei Rängen, Dachring, Videowürfel und gestaffeltem Flutlicht. Kein Publikum, keine Logos.
 */
import {STADIUM as S} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion.tsx';
import {hash, smoothstep, type V3} from '../../../world/math.ts';
import {einmal, ellipse, L, netz, quader, ringstueck, rohr} from './bau.ts';
import {type RaumLicht, type RaumObjekt, RM} from './raum.ts';

const N = 96;
const schuessel = einmal(() =>
	netz((b) => {
		const {bowlIn: i, bowlMid: m, bowlOut: o, roofOut: ro, roofIn: ri, pitch: p} = S;
		b.quad([-150, 0, -130], [150, 0, -130], [150, 0, 130], [-150, 0, 130], L('#23282F', RM.beton));
		b.quad([-p.a - 5, 0.02, -p.b - 5], [p.a + 5, 0.02, -p.b - 5], [p.a + 5, 0.02, p.b + 5], [-p.a - 5, 0.02, p.b + 5], L('#3FA048', RM.rasen));
		const w = L('#F4F8FF', RM.licht, 0.08);
		const st = (x0: number, x1: number, z0: number, z1: number) => b.quad([x0, 0.05, z0], [x1, 0.05, z0], [x1, 0.05, z1], [x0, 0.05, z1], w);
		const d = 0.09;
		st(-p.a, p.a, -p.b - d, -p.b + d); st(-p.a, p.a, p.b - d, p.b + d); st(-p.a - d, -p.a + d, -p.b, p.b); st(p.a - d, p.a + d, -p.b, p.b); st(-d, d, -p.b, p.b);
		const kreis = (cx: number, r: number, a: number, c: number) => ringstueck(b, r - d, r + d, a, c, 0, w, (u, rr) => [cx + Math.cos(u) * rr, 0.05, Math.sin(u) * rr], 72);
		kreis(0, 9.15, 0, Math.PI * 2);
		for (const s of [-1, 1]) {
			const g = s * p.a;
			const x = (v: number) => g - s * v;
			for (const [t, h] of [[16.5, 20.15], [5.5, 9.15]]) { st(Math.min(x(t) - d, x(t) + d), Math.max(x(t) - d, x(t) + d), -h, h); for (const zz of [-h, h]) st(Math.min(g, x(t)), Math.max(g, x(t)), zz - d, zz + d); }
			kreis(x(11), 9.15, s > 0 ? Math.PI - 0.925 : -0.925, s > 0 ? Math.PI + 0.925 : 0.925);
			// Tor mit Netz
			const l = L('#FFFFFF', RM.licht, 0.12);
			for (const zz of [-3.66, 3.66]) { rohr(b, [g, 0, zz], [g, 2.44, zz], 0.07, 0.07, l, 8); b.balken([g, 2.44, zz], [g + s * 2, 0, zz], 0.03, 0.03, l); }
			rohr(b, [g, 2.44, -3.66], [g, 2.44, 3.66], 0.07, 0.07, l, 8);
			for (let k = 0; k <= 14; k++) b.balken([g, 2.42, -3.66 + k * 0.523], [g + s * 2, 0.02, -3.66 + k * 0.523], 0.018, 0.018, L('#C9D6E8'), 2);
			for (let k = 1; k < 5; k++) b.balken([g + s * k * 0.4, 2.42 - k * 0.48, -3.66], [g + s * k * 0.4, 2.42 - k * 0.48, 3.66], 0.018, 0.018, L('#C9D6E8'), 2);
		}
		const rang = (a: {a: number; b: number; y: number}, c: {a: number; b: number; y: number}, farbe: (k: number) => string) => {
			const [A, C] = [ellipse(a.a, a.b, a.y, N), ellipse(c.a, c.b, c.y, N)];
			const l = Math.hypot(c.a - a.a, c.y - a.y);
			let u = 0;
			for (let k = 0; k < N; k++) {
				const k1 = (k + 1) % N;
				const br = Math.hypot(A[k1][0] - A[k][0], A[k1][2] - A[k][2]);
				const nn: V3 = [-Math.cos(((k + 0.5) / N) * Math.PI * 2) * 0.55, 0.83, -Math.sin(((k + 0.5) / N) * Math.PI * 2) * 0.55];
				const lk = k % 6 === 0 ? L('#7F8896', RM.beton) : L(farbe(k), RM.sitze, 0, k);
				const q = b.vert(A[k], nn, lk, u, 0, 9, 9);
				b.vert(A[k1], nn, lk, u + br, 0, 9, 9); b.vert(C[k1], nn, lk, u + br, l, 9, 9); b.vert(C[k], nn, lk, u, l, 9, 9);
				b.idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
				u += br;
			}
		};
		const wand = (a: {a: number; b: number}, y0: number, y1: number, l: ReturnType<typeof L>) => { const [A, C] = [ellipse(a.a, a.b, y0, N), ellipse(a.a, a.b, y1, N)]; for (let k = 0; k < N; k++) b.quad(A[k], A[(k + 1) % N], C[(k + 1) % N], C[k], l); };
		wand(i, 0, i.y, L('#B0263A', RM.metall));
		rang({...i}, {a: m.a - 3, b: m.b - 3, y: m.y - 2.4}, (k) => (hash(k * 7) > 0.8 ? '#C8CDD6' : k % 12 < 6 ? '#C2283E' : '#5A6272'));
		wand({a: m.a - 3, b: m.b - 3}, m.y - 2.4, m.y + 1.4, L('#2A303C', RM.beton));
		for (let k = 0; k < N; k++) { const A = ellipse(m.a - 3.1, m.b - 3.1, m.y - 0.3, N); const C = ellipse(m.a - 3.1, m.b - 3.1, m.y + 0.35, N); b.quad(A[k], A[(k + 1) % N], C[(k + 1) % N], C[k], L(k % 8 < 5 ? '#FF4A62' : '#FFFFFF', RM.licht, 0.22)); }
		rang({a: m.a - 3, b: m.b - 3, y: m.y + 1.4}, {a: o.a, b: o.b, y: o.y}, (k) => (k % 12 < 6 ? '#5A6272' : '#B02238'));
		wand(o, o.y, ro.y - 1, L('#39414F', RM.beton));
		// Dach: Membranfelder mit Speichenseilen, innen offen
		const [RO, RI] = [ellipse(ro.a, ro.b, ro.y, N), ellipse(ri.a, ri.b, ri.y, N)];
		for (let k = 0; k < N; k++) b.quad(RO[k], RO[(k + 1) % N], RI[(k + 1) % N], RI[k], L(k % 4 < 2 ? '#D9E1EC' : '#C6D0DE', RM.metall));
		for (let k = 0; k < N; k += 4) { b.balken([RO[k][0], RO[k][1] - 0.4, RO[k][2]], [RI[k][0], RI[k][1] - 0.5, RI[k][2]], 0.34, 0.6, L('#8FA0B8', RM.metall)); b.balken([RI[k][0], RI[k][1], RI[k][2]], [RI[k][0] * 0.09, S.cube.y1 + 1.6, RI[k][2] * 0.12], 0.09, 0.09, L('#9FB0C6', RM.metall)); }
		wand({a: ri.a, b: ri.b}, ri.y - 1.1, ri.y + 0.1, L('#AEBBCD', RM.metall));
		// Videowürfel mit abstrakter Fläche
		const c = S.cube.size / 2;
		quader(b, -c, c, S.cube.y0, S.cube.y1, -c * 0.8, c * 0.8, L('#1B2230', RM.metall));
		for (const z of [-1, 1]) { const zz = z * (c * 0.8 + 0.05); b.quad([-c + 0.5, S.cube.y0 + 0.7, zz], [c - 0.5, S.cube.y0 + 0.7, zz], [c - 0.5, S.cube.y1 - 0.7, zz], [-c + 0.5, S.cube.y1 - 0.7, zz], L('#B3122C', RM.licht, 0.3)); ringstueck(b, 1.5, 2.2, 0, Math.PI * 2, 0, L('#FFFFFF', RM.licht, 0.3), (u, r) => [Math.cos(u) * r, (S.cube.y0 + S.cube.y1) / 2 + Math.sin(u) * r, zz * 1.005], 40); }
		for (const x of [-1, 1]) { const xx = x * (c + 0.05); b.quad([xx, S.cube.y0 + 0.7, -c * 0.7], [xx, S.cube.y0 + 0.7, c * 0.7], [xx, S.cube.y1 - 0.7, c * 0.7], [xx, S.cube.y1 - 0.7, -c * 0.7], L('#B3122C', RM.licht, 0.3)); }
	}),
);
const LAMPEN = 48;
export const stadionObjekte = (licht: number): RaumObjekt[] => [
	{mesh: schuessel()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			const {roofIn: r} = S;
			for (let i = 0; i < LAMPEN; i++) {
				const an = smoothstep(0, 0.12, licht * 1.12 - i / LAMPEN);
				const w = -Math.PI / 2 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI * 2) / LAMPEN;
				const [x, z] = [Math.cos(w) * r.a * 0.995, Math.sin(w) * r.b * 0.995];
				const [tx, tz] = [-Math.sin(w), Math.cos(w)];
				const y = r.y - 1.6;
				b.balken([x - tx * 1.5, y, z - tz * 1.5], [x + tx * 1.5, y, z + tz * 1.5], 0.7, 0.9, an > 0.03 ? L('#FFF6E0', RM.licht, 0.25 + 0.75 * an) : L('#39414F', RM.metall));
				if (an > 0.03 && i % 2 === 0) rohr(b, [x, y, z], [x * 0.3, 0.5, z * 0.24], 0.8, 13, L('#3E4650', RM.strahl, 0.17 * an), 18, false);
			}
		}),
	},
];
export const stadionLicht = (licht: number): RaumLicht => ({
	oben: [0.14 + 0.36 * licht, 0.17 + 0.37 * licht, 0.27 + 0.37 * licht],
	unten: [0.09 + 0.16 * licht, 0.1 + 0.17 * licht, 0.15 + 0.18 * licht],
	dunst: {farbe: [0.05, 0.075, 0.16], dichte: 0.0022, max: 0.7},
	himmel: {zenit: [0.006, 0.014, 0.06], horizont: [0.05, 0.08, 0.2], glut: [0.1, 0.05, 0.06], sterne: 0.7},
	lampen: ([[-50, -34], [50, -34], [-50, 34], [50, 34], [0, -44], [0, 44]] as const).map(([x, z], i) => ({pos: [x, 35, z] as V3, farbe: [8.5, 8.3, 7.7].map((v) => v * smoothstep(0.08 + i * 0.12, 0.3 + i * 0.12, licht)) as V3, radius: 118, richtung: [-x * 0.8, -35, -z * 0.8] as V3, kegel: 0.3})),
	bloom: 0.9,
	saettigung: 1.14,
});
