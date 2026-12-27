/** Mainkai am Neujahrsmorgen: eine abstrakte Figur steckt Flasche und Verpackung in ihre Tasche. ILLUSTRATION, keine reale Person. */
import type {V3} from '../../../world/math.ts';
import {bank, baum, laterne, turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {type Kleidung, mensch, type Pose} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/mensch.ts';
import {einmal, L, netz, quader, type RaumLicht, type RaumObjekt, RM} from './raum.ts';
import {FLASCHE} from './strasse.ts';

const kai = einmal(() =>
	netz((b) => {
		quader(b, -40, 40, -0.6, 0, -20, 7, L('#A29A98', RM.pflaster));
		quader(b, -40, 40, -0.5, 0.42, 7.02, 7.5, L('#B7A79B', RM.ziegel));
		quader(b, -40, 40, 0.44, 0.54, 6.96, 7.56, L('#CFC4BA', RM.beton));
		b.quad([-120, -1.4, 7.5], [120, -1.4, 7.5], [120, -1.4, 74], [-120, -1.4, 74], L('#2C4668', RM.wasser));
		quader(b, -120, 120, -1.5, 1.2, 74, 92, L('#8B8078', RM.beton));
		[[-50, 11, 34], [-38, 12, 58], [-26, 11, 44], [-15, 11, 76], [-3, 10, 60], [7, 12, 92], [20, 11, 66], [32, 12, 50], [45, 11, 70]].forEach(([x, w, h], i) => turm(b, x, 94 + (i % 3) * 8, w, h, i * 19 + 8, 0.2));
		for (const x of [-9.5, 7.8]) laterne(b, x, 6.2, 4.8);
		for (const x of [-6.2, 4.9, 12.5]) baum(b, x, 5.6, 5.4, ['#6A5846'], Math.round(x) + 20, 0);
		bank(b, -1.65, 2.3, 0, 1.9);
	}),
);
const TASCHE: V3 = [0.56, 0.36, 1.32];
const LOOK: Kleidung = {haut: '#C98F68', oben: '#2F5FA8', hose: '#2A3247', schuhe: '#E8EBF2', haar: '#2B2024', kappe: '#C9483A'};
const lerp = (a: V3, c: V3, u: number): V3 => a.map((v, i) => v + (c[i] - v) * u) as V3;
const weich = (u: number) => {
	const k = Math.max(0, Math.min(1, u));
	return k * k * (3 - 2 * k);
};
/** Zwei Griffe: `a` 0–1 Flasche, `c` 0–1 Verpackung (jeweils von der Bank in die Tasche). */
export const kaiObjekte = (a: number, c: number): RaumObjekt[] => [
	{mesh: kai()},
	{
		fluechtig: true,
		mesh: netz((b) => {
			const [fx, fz] = [0.12, 1.62];
			// Hand: Bank (links) → über die Öffnung der Tasche (rechts vorn)
			const bankOrt: V3 = [-0.74, 0.72, 1.86];
			const ueber: V3 = [0.5, 0.98, 1.26];
			const zug = (u: number): V3 => {
				const q = lerp(bankOrt, ueber, weich(u));
				return [q[0], q[1] + 0.24 * Math.sin(Math.PI * weich(u)), q[2] - 0.18 * Math.sin(Math.PI * weich(u))];
			};
			const erst = a < 1;
			const u = erst ? Math.min(1, a / 0.78) : c <= 0 ? 1 : c < 0.28 ? 1 - c / 0.28 : Math.min(1, (c - 0.28) / 0.5);
			const hand = zug(u);
			const L1 = (q: V3): V3 => [q[0] - fx, q[1], q[2] - fz];
			const vor = weich(Math.abs(u - 1)) * 0.5;
			const pose: Pose = {dreh: 0, becken: [0, 0.9, 0], brust: [-0.1 * vor, 1.32, -0.06], kopf: [-0.06 * vor, 1.6, -0.12], haende: [L1(hand), L1([TASCHE[0] + 0.02, 0.98, TASCHE[2] + 0.03])], fuesse: [[-0.14, 0, 0.02], [0.14, 0, -0.04]]};
			mensch(b, fx, fz, pose, LOOK);
			// Stofftasche mit offenem Rand und Henkeln
			const [tx, ty, tz] = TASCHE;
			const st = L('#E7DCC2', RM.stoff);
			quader(b, tx - 0.25, tx + 0.25, ty - 0.24, ty - 0.2, tz - 0.13, tz + 0.13, st);
			quader(b, tx - 0.25, tx + 0.25, ty - 0.22, ty + 0.22, tz - 0.15, tz - 0.125, st);
			quader(b, tx - 0.25, tx + 0.25, ty - 0.22, ty + 0.22, tz + 0.125, tz + 0.15, st);
			for (const s of [-1, 1]) quader(b, tx + s * 0.25 - 0.012, tx + s * 0.25 + 0.012, ty - 0.22, ty + 0.22, tz - 0.14, tz + 0.14, st);
			for (const z of [-0.14, 0.14]) for (const s of [-1, 1]) b.balken([tx + s * 0.13, ty + 0.2, tz + z], [tx + 0.02 + s * 0.03, 0.97, tz + z * 0.25], 0.035, 0.012, st);
			// Gegenstände: in der Hand, danach fallen sie in die Tasche
			const flasche = (p: V3, w: number) => FLASCHE(b, p, w);
			const karton = (p: V3) => quader(b, p[0] - 0.12, p[0] + 0.12, p[1] - 0.09, p[1] + 0.09, p[2] - 0.08, p[2] + 0.08, L('#B98A5A'));
			if (erst) {
				const f = weich((a - 0.78) / 0.22);
				flasche([hand[0], hand[1] - 0.02 - 0.55 * f, hand[2] - 0.05], (1 - weich(u)) * 0.1);
				karton([-1.05, 0.66, 1.92]);
			} else {
				const f = weich((c - 0.78) / 0.22);
				if (c < 0.28) karton([-1.05 + 0.31 * weich(c / 0.28), 0.66 + 0.02 * weich(c / 0.28), 1.92 - 0.1 * weich(c / 0.28)]);
				else karton([hand[0], hand[1] - 0.05 - 0.52 * f, hand[2] - 0.05]);
			}
		}),
	},
];
export const kaiLicht = (): RaumLicht => ({
	oben: [0.54, 0.55, 0.7],
	unten: [0.32, 0.27, 0.27],
	sonne: {richtung: [0.55, 0.46, -0.7], farbe: [1.8, 1.28, 0.9], schatten: {mitte: [0, 0, 3], halb: 9}},
	dunst: {farbe: [0.5, 0.38, 0.38], dichte: 0.006, max: 0.6},
	himmel: {zenit: [0.16, 0.24, 0.5], horizont: [0.86, 0.56, 0.44], glut: [0.7, 0.34, 0.14], glutAz: 0.15, wolken: 0.6},
	lampen: [{pos: [0.4, 2.6, -0.8], farbe: [1.2, 1.0, 0.8], radius: 6}],
	spiegel: 0.35,
	bloom: 0.5,
	saettigung: 1.12,
});
