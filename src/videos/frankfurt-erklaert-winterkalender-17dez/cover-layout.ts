/**
 * Titelbild-Layout #37 „FRANKFURT – 4 TIPPS BIS JAHRESENDE“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#36):
 * winterliche Main-Welt bei Nacht, Serientitel 400–500, 3D-„FRANKFURT“ 514–660, zwei Titelzeilen 672–872, Unterzeile 884–936,
 * vier Kalenderblätter 960–1236, Logo + Account 1262–1300; im PNG zusätzlich die Themenzeile 1340–1410.
 * Test: tests/erklaert-winterkalender.test.ts.
 */
export const WINTER_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 500,
	grossTop: 514,
	grossBottom: 660,
	grossSize: 132,
	line1Top: 672,
	line1Bottom: 770,
	line1Size: 92,
	line2Top: 772,
	line2Bottom: 872,
	line2Size: 96,
	subTop: 884,
	subBottom: 936,
	kartenTop: 960,
	kartenBottom: 1236,
	kartenScale: 0.86,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
