/**
 * Geometrie der Statistik-Bausteine (`Stats.tsx`, ab #28) – reine Funktionen, damit Tests prüfen können, dass
 * Vergleiche auf IDENTISCHER Skala liegen (Höhe ∝ Wert, gemeinsames Maximum), das 100er-Raster genau 100 Personen zählt
 * und Zeitreihen nur echte Messpunkte verbinden (keine Glättung, keine Extrapolation).
 */

/** Balkenhöhe auf gemeinsamer Skala (0 … `max`). */
export const barHeight = (value: number, max: number, fullHeight: number) => (Math.max(0, Math.min(value, max)) / max) * fullHeight;

/** 10 × 10-Raster: Position der Person `i` (0–99), zeilenweise von oben links. */
export const GRID = {cols: 10, rows: 10, total: 100} as const;
export const gridCell = (i: number) => ({col: i % GRID.cols, row: Math.floor(i / GRID.cols)});

/** Gruppen im Raster nacheinander füllen: gibt für jede Person die Gruppe (Index) oder -1 (nicht markiert) zurück. */
export const gridAssign = (counts: number[]): number[] => {
	const out = new Array<number>(GRID.total).fill(-1);
	let i = 0;
	counts.forEach((c, g) => {
		for (let k = 0; k < c && i < GRID.total; k++, i++) out[i] = g;
	});
	return out;
};

export type TrendPoint = {label: string; value: number};

/** Bildpunkte einer Zeitreihe: gleichmäßige x-Abstände (= Reihenfolge der Erhebungen), y linear zwischen `min` und `max`. */
export const trendPoints = (points: TrendPoint[], width: number, height: number, min: number, max: number) =>
	points.map((p, i) => ({
		...p,
		x: points.length === 1 ? width / 2 : (i / (points.length - 1)) * width,
		y: height - ((p.value - min) / (max - min)) * height,
	}));

/** Faktor zwischen zwei Anteilen (z. B. 28 / 4 = 7) und Differenz in Prozentpunkten (≠ Prozent). */
export const factor = (a: number, b: number) => b / a;
export const percentagePoints = (a: number, b: number) => b - a;
