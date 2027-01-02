/**
 * Titelbild-Layout #33 „GEN Z REGELT: WIE VIELE KAMEN WIRKLICH?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#32):
 * Frankfurter Skyline am Winterabend (Main-Altstadt-Welt), Serientitel 400–502, „GEN Z REGELT:“ 516–604, „WIE VIELE“ (extrudiert) 606–730,
 * „KAMEN WIRKLICH?“ 732–828, Datum 842–902, Deutschland-Miniatur mit Säulen 916–1146, Quellenkarte 1156–1244, Logo + Account 1252–1298;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-bundesbilanz.test.ts.
 */
export const BUNDES_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 516,
	kickerBottom: 604,
	kickerSize: 80,
	heroTop: 606,
	heroBottom: 730,
	heroSize: 108,
	line3Top: 732,
	line3Bottom: 828,
	line3Size: 82,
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

/** Kamera des Titelbilds: Blick vom Wasser östlich des Eisernen Stegs nach Westen auf Altstadt und Skyline (wie #32). */
export const BUNDES_COVER_CAM = {x: 800, y: 26, z: -48, pitch: -1.5, yaw: -82, f: 2300, cy: 1420} as const;
