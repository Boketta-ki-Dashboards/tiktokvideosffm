/** Tischkalender als 3D-Objekt: blättert von Silvester 2026 zurück zu Silvester 2025 (Kalenderdaten geprüft: 31.12.2026 = Donnerstag, 31.12.2025 = Mittwoch). */
import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import type {V3} from '../../../world/math.ts';
import {turm} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/kulisse.ts';
import {einmal, L, netz, quader, type RaumLicht, type RaumObjekt, RM} from './raum.ts';

const MON = ['JANUAR', 'FEBRUAR', 'MÄRZ', 'APRIL', 'MAI', 'JUNI', 'JULI', 'AUGUST', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DEZEMBER'];
const TAGE = ['SONNTAG', 'MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG'];
/** Blatt k Monate vor Dezember 2026 (Monatsletzter). */
export const blatt = (k: number) => {
	const d = new Date(Date.UTC(2026, 12 - k, 0));
	return {tag: d.getUTCDate(), monat: MON[d.getUTCMonth()], jahr: d.getUTCFullYear(), woche: TAGE[d.getUTCDay()]};
};
const [W, H] = [900, 1000];
let flaeche: HTMLCanvasElement | null = null;
let zuletzt = '';
/** Links das liegende Blatt, rechts das umschlagende Blatt. */
export const maleKalender = (liegt: number, faellt: number, schrift: boolean): HTMLCanvasElement => {
	const c = (flaeche ??= Object.assign(document.createElement('canvas'), {width: W * 2, height: H}));
	const key = `${liegt}|${faellt}|${schrift}`;
	if (key === zuletzt) return c;
	zuletzt = key;
	const g = c.getContext('2d') as CanvasRenderingContext2D;
	[liegt, faellt].forEach((k, i) => {
		const x = i * W;
		const q = blatt(Math.max(0, Math.min(12, k)));
		const rueck = q.jahr === 2025;
		g.fillStyle = '#F4F0E8';
		g.fillRect(x, 0, W, H);
		g.fillStyle = rueck ? '#1F3E73' : '#C81E2B';
		g.fillRect(x, 0, W, 250);
		g.textAlign = 'center';
		g.fillStyle = '#FFFFFF';
		g.font = '900 104px Montserrat';
		g.fillText(q.monat, x + W / 2, 142);
		g.font = '800 66px Montserrat';
		g.fillText(String(q.jahr), x + W / 2, 220);
		g.fillStyle = '#141B33';
		g.font = '900 520px Montserrat';
		g.fillText(String(q.tag), x + W / 2 - 8, 742);
		g.fillStyle = rueck ? '#1F3E73' : '#C81E2B';
		g.font = '800 78px Montserrat';
		g.fillText(q.woche, x + W / 2, 890);
		g.strokeStyle = 'rgba(20,27,51,0.18)';
		g.lineWidth = 6;
		g.strokeRect(x + 3, 3, W - 6, H - 6);
	});
	return c;
};
const [B, HO] = [2.25, 5.0];
const y0 = 0.75;
const raum = einmal(() =>
	netz((b) => {
		b.quad([-60, 0, -20], [60, 0, -20], [60, 0, 120], [-60, 0, 120], L('#2C3250', RM.boden));
		// Block, Ständer, Ringe
		quader(b, -B - 0.16, B + 0.16, 0.32, y0 + HO + 0.3, 3.1, 3.62, L('#20294A', RM.metall));
		quader(b, -B, B, y0 - 0.04, y0 + HO - 0.02, 2.94, 3.08, L('#D9D3C6', RM.matt));
		quader(b, -B - 0.5, B + 0.5, 0.02, 0.32, 2.3, 4.6, L('#2A3560', RM.metall));
		for (let i = 0; i < 9; i++) {
			const x = -1.92 + i * 0.48;
			for (let j = 0; j < 9; j++) {
				const w = (k: number) => (k / 9) * Math.PI * 1.7 - 0.5;
				b.balken([x, y0 + HO + 0.04 + Math.sin(w(j)) * 0.17, 2.96 - Math.cos(w(j)) * 0.17], [x, y0 + HO + 0.04 + Math.sin(w(j + 1)) * 0.17, 2.96 - Math.cos(w(j + 1)) * 0.17], 0.055, 0.055, L('#D8DEE9', RM.metall));
			}
		}
		[[-34, 11, 56], [-22, 9, 80], [-10, 11, 62], [3, 10, 98], [15, 11, 70], [27, 10, 88], [39, 12, 54]].forEach(([x, w, h], i) => turm(b, x, 78 + (i % 3) * 8, w, h, i * 41 + 9, 0.3));
	}),
);
/** `u` 0–12: Zahl der zurückgeblätterten Monate. Das umschlagende Blatt dreht sich um die Ringe nach oben hinten. */
export const kalenderObjekte = (u: number): RaumObjekt[] => {
	const k = Math.min(12, Math.floor(u));
	const q = k >= 12 ? 0 : u - k;
	return [
		{mesh: raum()},
		{
			fluechtig: true,
			mesh: netz((b) => {
				const seite = (teil: 0 | 1, w: number, z: number) => {
					// ab ≈ 81° zeigt das umschlagende Blatt der Kamera seine leere Rückseite
					const l = w > 1.42 ? L('#E4DFD4', RM.matt) : L('#FFFFFF', RM.leinwand);
					const P = (x: number, h: number): V3 => [x, y0 + HO - Math.cos(w) * (HO - h), z - Math.sin(w) * (HO - h)];
					const n: V3 = [0, Math.sin(w) * 0.99, -Math.cos(w)];
					// Atlas: linke Hälfte = liegendes Blatt, rechte Hälfte = umschlagendes Blatt
					const v = (x: number, h: number, a: number, c: number) => b.vert(P(x, h), n, l, (teil + a) * B * 2, c * HO, B * 4, HO);
					const i = v(-B, 0, 0, 0);
					v(B, 0, 1, 0);
					v(B, HO, 1, 1);
					v(-B, HO, 0, 1);
					b.tri(i, i + 1, i + 2);
					b.tri(i, i + 2, i + 3);
				};
				seite(0, 0, 2.9);
				if (q > 0.001) seite(1, q * q * 2.7, 2.84);
			}),
		},
	];
};
export const kalenderBlaetter = (u: number): [number, number] => {
	const k = Math.min(12, Math.floor(u));
	return k >= 12 ? [12, 12] : u - k > 0.001 ? [k + 1, k] : [k, k];
};
/** `r` 0–1: Farbtemperatur wechselt vom warmen Heute ins kühle Dunkelblau des Rückblicks. */
export const kalenderLicht = (r: number): RaumLicht => ({
	oben: [0.42 - 0.12 * r, 0.42, 0.52 + 0.1 * r],
	unten: [0.16, 0.16, 0.22],
	sonne: {richtung: [-0.4, 0.6, -0.7], farbe: [1.35 - 0.45 * r, 1.16 - 0.12 * r, 0.94 + 0.32 * r], schatten: {mitte: [0, 2, 3], halb: 8}},
	dunst: {farbe: [0.02, 0.03, 0.085], dichte: 0.008, max: 0.8},
	himmel: {zenit: [0.006, 0.01, 0.036], horizont: [0.04, 0.062, 0.17], sterne: 0.3},
	lampen: [{pos: [-3.4, 6.4, -0.6], farbe: [2.0 - 1.1 * r, 1.5 - 0.3 * r, 0.9 + 0.8 * r], radius: 10}, {pos: [3.6, 3.2, -0.4], farbe: [0.5, 0.7, 1.3], radius: 8}],
	spiegel: 0.55,
	bloom: 0.55,
	saettigung: 1.06,
});
/** Die Kalenderblätter werden auf ein Canvas gezeichnet – erst malen, wenn die Hausschrift wirklich geladen ist. */
export const useSchrift = (): boolean => {
	const [da, setDa] = useState(false);
	const [handle] = useState(() => delayRender('Kalenderschrift wird geladen'));
	useEffect(() => {
		Promise.all(['900 100px Montserrat', '800 100px Montserrat'].map((f) => document.fonts.load(f, 'ÄMR0123456789'))).then(
			() => setDa(true),
			(e: unknown) => cancelRender(e instanceof Error ? e : new Error(String(e))),
		);
	}, []);
	useEffect(() => {
		if (da) continueRender(handle);
	}, [da, handle]);
	return da;
};
