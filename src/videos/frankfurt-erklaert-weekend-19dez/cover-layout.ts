/**
 * Titelbild-Layout #38 „WAS GEHT AM WOCHENENDE?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#37):
 * nächtliche Main-Welt, Serientitel 400–500, zwei Titelzeilen 520–736, Unterzeile 748–800, zwei Kalenderfenster (SA Stadion gold |
 * SO Bühne cyan) 826–1150, „1 TIPP KOSTENLOS“ 1168–1228, Logo + Account 1252–1292; im PNG zusätzlich die Themenzeile 1340–1410.
 * Test: tests/erklaert-weekend.test.ts.
 */
export const WEEKEND_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 500,
	line1Top: 520,
	line1Bottom: 620,
	line1Size: 86,
	line2Top: 624,
	line2Bottom: 736,
	line2Size: 98,
	subTop: 748,
	subBottom: 800,
	kartenTop: 826,
	kartenBottom: 1150,
	kartenScale: 0.72,
	freiTop: 1168,
	freiBottom: 1228,
	metaTop: 1252,
	metaBottom: 1292,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
