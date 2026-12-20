/**
 * Titelbild-Layout #39 „GEN Z IN FRANKFURT – WAS IST BELEGT?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#38):
 * Main-Welt bei Nacht, Serientitel 400–492, zwei 3D-Kalenderblätter 31.12.2026 | 16.01.2027 520–790 (Blatt 206 + Beschriftung 64), zwei Titelzeilen 800–984,
 * Unterzeile 996–1046, Hinweis „Lokaler Aufruf ≠ Bundesinitiative“ 1060–1114, freie Skyline bis 1250, Logo + Account 1262–1300;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-silvester-januar.test.ts.
 */
export const JANUAR_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	sheetsTop: 520,
	sheetsBottom: 790,
	sheetW: 210,
	sheetH: 206,
	sheetGap: 70,
	line1Top: 800,
	line1Bottom: 886,
	line1Size: 70,
	line2Top: 888,
	line2Bottom: 984,
	line2Size: 88,
	subTop: 996,
	subBottom: 1046,
	hinweisTop: 1060,
	hinweisBottom: 1114,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
