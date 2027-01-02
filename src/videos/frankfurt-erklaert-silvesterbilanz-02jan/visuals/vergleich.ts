/** Einsatzvergleich als 3D-Säulen über dem Innenstadtmodell: 1 Ebene = 10 Einsätze, gemeinsame Nullbasis, gleiche Breite und Tiefe (keine Volumentäuschung). */
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import {L, netz, quader, type RaumObjekt, RM, setze} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum.ts';
import {EINSAETZE} from '../data/fakten.ts';

/** Höhe je 10 Einsätze (Modelleinheiten). */
export const EBENE = 0.17;
export const hoehe = (n: number) => (n / 10) * EBENE;
export const SAEULE = {alt: -3.2, neu: 3.2, z: -12.5, b: 1.75} as const;
const LUFT = 0.034;
type Farben = {ebene: string; kante: string; zahl: string; seite: string; plus?: string};
const ALT: Farben = {ebene: '#4F86C8', kante: '#9CCBFF', zahl: '#DDEBFF', seite: '#4A78B4'};
const NEU: Farben = {ebene: '#C23A1C', kante: '#FFC46B', zahl: '#FFD23E', seite: '#B97A12', plus: '#FFB52E'};
const cache = new Map<string, ReturnType<typeof netz>>();
const ziffern = (text: string, f: Farben) => {
	let m = cache.get(text);
	if (!m) cache.set(text, (m = netz((b) => zahl3d(b, text, 1.75, 0.5, {front: L(f.zahl, RM.licht, 0.16), seite: L(f.seite, RM.metall)}))));
	return m;
};
/** `u` 0–1 hebt die 38 zusätzlichen Einsätze (oberhalb der Vorjahreshöhe) farblich ab. */
const saeule = (x: number, anteil: number, soll: number, f: Farben, u = 0): RaumObjekt[] => {
	if (anteil <= 0.005) return [];
	const {z, b: B} = SAEULE;
	const wert = anteil * soll;
	const n = wert / 10;
	return [
		{
			fluechtig: true,
			mesh: netz((b) => {
				quader(b, x - B - 0.3, x + B + 0.3, 0.02, 0.12, z - B - 0.3, z + B + 0.3, L('#141B33', RM.metall));
				const teil = (von: number, bis: number, farbe: string, k: number, i: number) => bis - von > 0.06 && quader(b, x - B, x + B, 0.14 + von * EBENE, 0.14 + bis * EBENE - LUFT, z - B, z + B, L(farbe, k > 0 ? RM.licht : RM.metall, k, i));
				const grenze = EINSAETZE.alt / 10;
				for (let i = 0; i < Math.ceil(n); i++) {
					const ende = Math.min(i + 1, n);
					if (!f.plus || u < 0.02 || ende <= grenze) teil(i, ende, f.ebene, 0, i);
					else {
						if (i < grenze) teil(i, grenze, f.ebene, 0, i);
						teil(Math.max(i, grenze), ende, f.plus, 0.05 + 0.2 * u, i);
					}
				}
				const oben = 0.14 + n * EBENE - LUFT;
				for (const s of [-1, 1]) {
					b.balken([x - B - 0.04, oben, z + s * (B + 0.04)], [x + B + 0.04, oben, z + s * (B + 0.04)], 0.06, 0.06, L(f.kante, RM.licht, 0.6));
					b.balken([x + s * (B + 0.04), oben, z - B - 0.04], [x + s * (B + 0.04), oben, z + B + 0.04], 0.06, 0.06, L(f.kante, RM.licht, 0.6));
				}
			}),
		},
		{mesh: ziffern(String(soll), f), matrix: setze(x, 0.34 + hoehe(wert), z - B + 0.32, 0, 0.55 + 0.45 * anteil)},
	];
};
/** Messlinie in Vorjahreshöhe (446) von der linken zur rechten Säule. */
const linie = (u: number): RaumObjekt[] => {
	if (u <= 0.02) return [];
	const {alt, neu, z, b: B} = SAEULE;
	const y = 0.14 + hoehe(EINSAETZE.alt) + 0.02;
	const [x0, x1] = [alt + B + 0.2, alt + B + 0.2 + (neu + B + 0.5 - (alt + B + 0.2)) * u];
	return [
		{
			fluechtig: true,
			mesh: netz((b) => {
				const n = 22;
				for (let i = 0; i < n; i++) b.balken([x0 + ((x1 - x0) * i) / n, y, z - B - 0.14], [x0 + ((x1 - x0) * (i + 0.6)) / n, y, z - B - 0.14], 0.06, 0.06, L('#DDEBFF', RM.licht, 0.7));
			}),
		},
	];
};
export const vergleichObjekte = (alt: number, neu: number, u: number): RaumObjekt[] => [...saeule(SAEULE.alt, alt, EINSAETZE.alt, ALT), ...saeule(SAEULE.neu, neu, EINSAETZE.neu, NEU, u), ...linie(u)];
