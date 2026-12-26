/**
 * Titelbild-Layout #35 „FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten
 * Stil (#15–#34): Main-Welt am Abend mit EZB-Turm, Serientitel 400–500, drei Titelzeilen 514–806, Datumszeile 818–872,
 * offizielle Rückseite als Bildtafel 896–1162 mit Kennzeichnung 1174–1250, Logo + Account 1262–1300; im PNG zusätzlich die
 * Standzeile 1340–1410. Test: tests/erklaert-20euro-schein.test.ts.
 */
export const SCHEIN_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 500,
	line1Top: 514,
	line1Bottom: 608,
	line1Size: 84,
	line2Top: 610,
	line2Bottom: 694,
	line2Size: 74,
	line3Top: 696,
	line3Bottom: 806,
	line3Size: 90,
	dateTop: 818,
	dateBottom: 872,
	panelTop: 896,
	panelWidth: 490,
	panelBottom: 1162,
	labelTop: 1174,
	labelBottom: 1250,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;

/** Kamera des Titelbilds: Blick von Osten über den Main, EZB-Doppelturm rechts neben der Bildtafel, Skyline links dahinter. */
export const SCHEIN_COVER_ORBIT = {psi: -70, d: 900, y: 30, pitch: 2, f: 1900, cx: 850, cy: 1290} as const;
