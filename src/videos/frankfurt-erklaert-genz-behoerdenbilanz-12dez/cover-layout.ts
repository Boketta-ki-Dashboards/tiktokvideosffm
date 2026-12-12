/**
 * Titelbild-Layout #32 „GEN Z: DIE BILANZ DER BEHÖRDEN“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#31):
 * Main-Skyline am Winterabend (Main-Altstadt-Welt), Serientitel 400–502, „GEN Z:“ 516–604, „DIE BILANZ“ (extrudiert) 606–730,
 * „DER BEHÖRDEN“ 732–828, Datum 842–902, Kalender + Erwartung/Bilanz-Miniatur 916–1146, Quellenkarte 1156–1244, Logo + Account 1252–1298;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-behoerdenbilanz.test.ts.
 */
export const BILANZ_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 516,
	kickerBottom: 604,
	kickerSize: 88,
	heroTop: 606,
	heroBottom: 730,
	heroSize: 118,
	line3Top: 732,
	line3Bottom: 828,
	line3Size: 84,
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

/** Kamera des Titelbilds: Blick vom Wasser östlich des Eisernen Stegs nach Westen auf Altstadt und Skyline (Main-Altstadt-Welt). */
export const BILANZ_COVER_CAM = {x: 800, y: 26, z: -48, pitch: -1.5, yaw: -82, f: 2300, cy: 1420} as const;
