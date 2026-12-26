/** Welt „Techno-Kultur“ (ILLUSTRATION, kein bestehender Club): Industriehalle aus Beton und Stahl, langsam geführte Lichtkegel, abstrakte Klangwelle. Kein Stroboskop. */
import {hash, type V3} from '../../../world/math.ts';
import {einmal, L, netz, quader, rohr} from './bau.ts';
import {type RaumLicht, type RaumObjekt, RM} from './raum.ts';

const [B, T, H] = [10, 58, 9.4];
const halle = einmal(() =>
	netz((b) => {
		b.quad([-B, 0, -12], [B, 0, -12], [B, 0, T], [-B, 0, T], L('#2C2F3D', RM.boden));
		for (const s of [-1, 1]) {
			b.quad([s * B, 0, -12], [s * B, 0, T], [s * B, H, T], [s * B, H, -12], L('#767A88', RM.beton));
			for (let z = -8; z < T; z += 7) {
				quader(b, s * B - 0.55, s * B + 0.55, 0, H, z - 0.45, z + 0.45, L('#8A8E9B', RM.beton), 'tu');
				b.quad([s * (B - 0.57), 0.6, z - 0.07], [s * (B - 0.57), 0.6, z + 0.07], [s * (B - 0.57), H - 1.2, z + 0.07], [s * (B - 0.57), H - 1.2, z - 0.07], L(s < 0 ? '#5FE0FF' : '#FF4FD8', RM.licht, 0.8));
				for (let k = 0; k < 3; k++) b.quad([s * (B - 0.02), 5.6, z + 1.4 + k * 1.5], [s * (B - 0.02), 5.6, z + 2.6 + k * 1.5], [s * (B - 0.02), 7.8, z + 2.6 + k * 1.5], [s * (B - 0.02), 7.8, z + 1.4 + k * 1.5], L('#22304E', RM.glas, 0.25, k * 40 + 9));
			}
			// Lautsprecherstapel (neutral)
			for (let k = 0; k < 4; k++) { quader(b, s * 7.2 - 1.1, s * 7.2 + 1.1, k * 1.25, k * 1.25 + 1.2, 41, 43, L('#171A24', RM.karton), 'u'); for (const d of [-0.52, 0.52]) { rohr(b, [s * 7.2 + d, k * 1.25 + 0.6, 40.99], [s * 7.2 + d, k * 1.25 + 0.6, 40.9], 0.42, 0.42, L('#2E3444', RM.metall), 20); rohr(b, [s * 7.2 + d, k * 1.25 + 0.6, 40.89], [s * 7.2 + d, k * 1.25 + 0.6, 40.86], 0.15, 0.15, L('#0E1018', RM.metall), 14); } }
		}
		b.quad([-B, 0, T], [B, 0, T], [B, H, T], [-B, H, T], L('#5C606E', RM.beton));
		b.quad([-B, H + 1.6, -12], [B, H + 1.6, -12], [B, H + 1.6, T], [-B, H + 1.6, T], L('#1C202B', RM.metall));
		// Stahlfachwerkbinder
		const st = L('#5A6478', RM.metall);
		for (let z = -6; z < T; z += 6) {
			for (const dz of [-0.35, 0.35]) { b.balken([-B, H, z + dz], [B, H, z + dz], 0.13, 0.13, st); b.balken([-B, H - 1.15, z + dz], [B, H - 1.15, z + dz], 0.13, 0.13, st); for (let i = 0; i < 13; i++) { const x = -B + (i * 2 * B) / 13; const e = (2 * B) / 13; b.balken([x, i % 2 ? H : H - 1.15, z + dz], [x + e, i % 2 ? H - 1.15 : H, z + dz], 0.07, 0.07, st); } }
			for (let i = 0; i < 14; i++) b.balken([-B + (i * 2 * B) / 13, H - 1.15, z - 0.35], [-B + (i * 2 * B) / 13, H - 1.15, z + 0.35], 0.06, 0.06, st);
		}
		quader(b, -5.4, 5.4, 0, 1.0, 44, 49, L('#20242F', RM.beton), 'u');
	}),
);
const FARBEN = ['#29C8FF', '#FF2FC4', '#8E4BFF', '#29C8FF', '#FF5AA8'];
export const technoObjekte = (t: number, auf = 1): RaumObjekt[] => [
	{mesh: halle()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			// geführte Lichtkegel: sehr ruhige Schwenks
			for (let i = 0; i < 20; i++) {
				const z = 6 + Math.floor(i / 4) * 6;
				const x = -6.6 + (i % 4) * 4.4;
				const w = 0.5 * Math.sin(t * 0.021 + i * 1.3) * (i % 2 ? 1 : -1);
				const v = 0.32 * Math.cos(t * 0.017 + i * 0.9) - 0.12;
				const o: V3 = [x, H - 1.55, z];
				const l = 10.5;
				const e: V3 = [x + Math.sin(w) * l, o[1] - Math.cos(w) * l * 0.92, z + v * l];
				const c = FARBEN[(i + Math.floor(i / 4)) % 5];
				rohr(b, [x, H - 1.15, z], [x, H - 1.6, z], 0.2, 0.26, L('#161A24', RM.metall), 12);
				rohr(b, o, [o[0] + (e[0] - o[0]) * 0.01, o[1] - 0.04, o[2]], 0.17, 0.17, L(c, RM.licht, 1), 12);
				rohr(b, o, e, 0.16, 1.75, L(c, RM.strahl, 0.2 * auf), 22, false);
				rohr(b, o, e, 0.05, 0.42, L('#FFFFFF', RM.strahl, 0.1 * auf), 14, false);
			}
			// abstrakte Klangwelle auf der Bühne
			for (let i = 0; i < 61; i++) {
				const q = (i - 30) / 30;
				const h = 0.35 + 3.9 * Math.exp(-q * q * 1.9) * (0.42 + 0.34 * Math.abs(Math.sin(i * 0.61 + t * 0.055)) + 0.24 * Math.abs(Math.sin(i * 1.37 - t * 0.041))) * auf;
				const x = q * 5.2;
				quader(b, x - 0.05, x + 0.05, 3.5 - h * 0.62, 3.5 + h, 46.4 - 1.4 * q * q, 46.5 - 1.4 * q * q, L(i % 3 === 0 ? '#FFFFFF' : q < 0 ? '#5FE0FF' : '#FF6FD0', RM.licht, 0.7), 'n');
			}
			// Lichtlinien am Boden, die in die Tiefe führen
			for (const x of [-4.6, 4.6]) b.quad([x - 0.05, 0.02, -10], [x + 0.05, 0.02, -10], [x + 0.05, 0.02, 43], [x - 0.05, 0.02, 43], L(x < 0 ? '#5FE0FF' : '#FF4FD8', RM.licht, 0.7));
			for (let i = 0; i < 60; i++) { const g = 0.012; const x = -7 + 14 * hash(i * 3); const y = 0.5 + 7 * hash(i * 5); const z = 2 + 34 * hash(i * 7) ; b.quad([x - g, y - g, z], [x + g, y - g, z], [x + g, y + g, z], [x - g, y + g, z], L('#D9B8FF', RM.licht, 0.2)); }
		}),
	},
];
export const technoLicht = (t: number, auf = 1): RaumLicht => ({
	oben: [0.06, 0.05, 0.11],
	unten: [0.045, 0.03, 0.075],
	dunst: {farbe: [0.05, 0.022, 0.1], dichte: 0.016, max: 0.8},
	himmel: {zenit: [0.004, 0.003, 0.012], horizont: [0.02, 0.01, 0.045]},
	lampen: [
		...[2, 14, 26, 38].flatMap((z, i) => [
			{pos: [-8.2, 5, z] as V3, farbe: [0.25, 1.5, 2.3].map((v) => v * auf * (0.8 + 0.2 * Math.sin(t * 0.03 + i))) as V3, radius: 15},
			{pos: [8.2, 5, z] as V3, farbe: [2.3, 0.35, 1.7].map((v) => v * auf * (0.8 + 0.2 * Math.cos(t * 0.026 + i))) as V3, radius: 15},
		]),
		{pos: [0, 5, 43] as V3, farbe: [1.7 * auf, 1.4 * auf, 2.4 * auf] as V3, radius: 18},
	],
	spiegel: 0.8,
	bloom: 1.0,
	saettigung: 1.16,
});
