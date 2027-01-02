import {SCHEINE} from './data/fakten.ts';

/**
 * #35 – testbare Geometrie (Bildschirm-px bei 1080 × 1920): Raster der sechs offiziellen Rückseiten im GLEICHEN Maßstab (die EZB-Abbildungen
 * sind proportional zu den Scheingrößen, 5 € → 200 €) und Lage der Meilensteine der 3D-Zeitachse. Test: tests/erklaert-20euro-schein.test.ts.
 */

/** Maßstab der Rückseiten im Raster: Anzeigebreite = Originalbreite × SCHEINE_MASSSTAB (gleich für alle sechs → echte Größenverhältnisse). */
export const SCHEINE_MASSSTAB = 0.235;

/** Rasterplätze der sechs Rückseiten (2 Spalten × 3 Reihen, Bildschirm-px). */
export const scheinRaster = () => {
	const reihen = [0, 1, 2].map((r) => {
		const a = SCHEINE[r * 2];
		const b = SCHEINE[r * 2 + 1];
		return Math.max((a.breite * SCHEINE_MASSSTAB) / a.ratio, (b.breite * SCHEINE_MASSSTAB) / b.ratio);
	});
	const top0 = 452;
	const abstand = 40;
	const tops = [top0, top0 + reihen[0] + abstand, top0 + reihen[0] + reihen[1] + 2 * abstand];
	return SCHEINE.map((s, i) => {
		const w = s.breite * SCHEINE_MASSSTAB;
		const h = w / s.ratio;
		const spalte = i % 2;
		const cx = spalte === 0 ? 282 : 714;
		return {wert: s.wert, bild: s.bild, ratio: s.ratio, w, h, left: cx - w / 2, top: tops[Math.floor(i / 2)] + (reihen[Math.floor(i / 2)] - h) / 2};
	});
};

/** Meilensteine der Zeitachse (Weltkoordinaten): in die Tiefe gestaffelt, Abstände zeigen nur die Reihenfolge, kein Maßstab in Jahren. */
export const ZEIT_PUNKTE: {x: number; z: number}[] = [
	{x: -230, z: 0},
	{x: -80, z: 260},
	{x: 70, z: 540},
	{x: 240, z: 920},
];
