/** Personalvergleich als 3D-Säulen über dem Innenstadtmodell: 1 Ebene = 10 Kräfte, gemeinsame Nullbasis, gleiche Grundfläche (keine Volumentäuschung). */
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d.ts';
import {KRAEFTE} from '../data/fakten.ts';
import {L, netz, quader, type RaumObjekt, RM, setze} from './raum.ts';

/** Höhe je 10 Kräfte (Modelleinheiten). */
export const EBENE = 0.18;
export const hoehe = (n: number) => (n / 10) * EBENE;
export const SAEULE = {normal: -3.35, silvester: 3.35, z: -12.5, b: 1.75} as const;
const LUFT = 0.034;

type Farben = {ebene: string; kante: string; zahl: string; seite: string};
const NORMAL: Farben = {ebene: '#4F86C8', kante: '#9CCBFF', zahl: '#DDEBFF', seite: '#4A78B4'};
const SILV: Farben = {ebene: '#D8431F', kante: '#FFC46B', zahl: '#FFD23E', seite: '#B97A12'};

const saeule = (x: number, wert: number, soll: number, f: Farben, text: string, t: number): RaumObjekt[] => {
	if (wert <= 0.5) return [];
	const {z, b: B} = SAEULE;
	const n = wert / 10;
	const oben = hoehe(wert);
	const fertig = Math.min(1, wert / soll);
	return [
		{
			fluechtig: true,
			mesh: netz((b) => {
				quader(b, x - B - 0.3, x + B + 0.3, 0.02, 0.12, z - B - 0.3, z + B + 0.3, L('#141B33', RM.metall));
				for (let i = 0; i < Math.ceil(n); i++) {
					const y0 = 0.14 + i * EBENE;
					const h = Math.min(1, n - i) * EBENE - LUFT;
					if (h <= 0.01) continue;
					quader(b, x - B, x + B, y0, y0 + h, z - B, z + B, L(f.ebene, RM.metall, 0, i));
					if (i % 10 === 9 || i === soll / 10 - 1) for (const s of [-1, 1]) {
						b.balken([x - B - 0.03, y0 + h, z + s * (B + 0.03)], [x + B + 0.03, y0 + h, z + s * (B + 0.03)], 0.045, 0.045, L(f.kante, RM.licht, 0.55));
						b.balken([x + s * (B + 0.03), y0 + h, z - B - 0.03], [x + s * (B + 0.03), y0 + h, z + B + 0.03], 0.045, 0.045, L(f.kante, RM.licht, 0.55));
					}
				}
			}),
		},
		{mesh: ziffern(text, f), matrix: setze(x, 0.3 + oben, z - B + 0.32, 0.03 * Math.sin(t * 0.05 + x), 0.55 + 0.45 * fertig)},
	];
};
const cache = new Map<string, ReturnType<typeof netz>>();
const ziffern = (text: string, f: Farben) => {
	let m = cache.get(text);
	if (!m) cache.set(text, (m = netz((b) => zahl3d(b, text, 1.75, 0.5, {front: L(f.zahl, RM.licht, 0.16), seite: L(f.seite, RM.metall)}))));
	return m;
};
/** Zweite 230er-Höhe als gestrichelter Rahmen über der linken Säule plus Messlinie zur rechten: 2 × 230 = 460 < 490. */
const doppelt = (u: number): RaumObjekt[] => {
	if (u <= 0.01) return [];
	const {normal: x, silvester: X, z, b: B} = SAEULE;
	const [y0, y1] = [0.14 + hoehe(230), 0.14 + hoehe(230) + hoehe(230) * u];
	const l = L('#BFE0FF', RM.licht, 0.6);
	return [
		{
			fluechtig: true,
			mesh: netz((b) => {
				const strich = (p: [number, number, number], q: [number, number, number], n: number) => {
					for (let i = 0; i < n; i++) {
						const m = (k: number) => p.map((v, j) => v + (q[j] - v) * k) as [number, number, number];
						b.balken(m(i / n), m((i + 0.58) / n), 0.05, 0.05, l);
					}
				};
				for (const sx of [-1, 1]) for (const sz of [-1, 1]) strich([x + sx * B, y0, z + sz * B], [x + sx * B, y1, z + sz * B], 10);
				for (const sz of [-1, 1]) strich([x - B, y1, z + sz * B], [x + B, y1, z + sz * B], 8);
				for (const sx of [-1, 1]) strich([x + sx * B, y1, z - B], [x + sx * B, y1, z + B], 8);
				if (u > 0.98) strich([x + B, y1, z - B - 0.05], [X + B + 0.25, y1, z - B - 0.05], 14);
			}),
		},
	];
};
export const saeulenObjekte = (a: number, c: number, u: number, t: number): RaumObjekt[] => [...saeule(SAEULE.normal, a * KRAEFTE.normal, KRAEFTE.normal, NORMAL, '230', t), ...saeule(SAEULE.silvester, c * KRAEFTE.silvester, KRAEFTE.silvester, SILV, '490', t), ...doppelt(u)];
