/**
 * Titelbild-Layout #34 „GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#33):
 * Frankfurter Skyline am Winterabend (Main-Altstadt-Welt), Serientitel 400–502, „GEN Z REGELT:“ 516–604, „WARUM KOMMEN“ (extrudiert) 606–722,
 * „IMMER WENIGER?“ 724–828, Zeitachse 842–902, drei Datums-Säulen 916–1146, Hinweis 1156–1244, Logo + Account 1252–1298;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-rueckgang.test.ts.
 */
export const RUECKGANG_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 516,
	kickerBottom: 604,
	kickerSize: 80,
	heroTop: 606,
	heroBottom: 722,
	heroSize: 96,
	line3Top: 724,
	line3Bottom: 828,
	line3Size: 92,
	dateTop: 842,
	dateBottom: 902,
	viewTop: 916,
	viewBottom: 1146,
	sourceTop: 1156,
	sourceBottom: 1244,
	metaTop: 1252,
	metaBottom: 1298,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;

/** Kamera des Titelbilds: Blick vom Wasser östlich des Eisernen Stegs nach Westen auf Altstadt und Skyline (wie #32/#33). */
export const RUECKGANG_COVER_CAM = {x: 800, y: 26, z: -48, pitch: -1.5, yaw: -82, f: 2300, cy: 1420} as const;
