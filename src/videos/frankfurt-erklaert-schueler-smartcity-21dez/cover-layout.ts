/**
 * Titelbild-Layout #40 „SCHÜLER PLANEN FRANKFURTS ZUKUNFT“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#39):
 * Main-Welt bei Nacht, Serientitel 400–492, Kette Daten-Ebene → Handy → Stadt 520–800, zwei Titelzeilen 812–994,
 * Unterzeile 1006–1056, Hinweis „Mitreden ≠ Entscheiden“ 1070–1124, freie Skyline bis 1250, Logo + Account 1262–1300;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-schueler-smartcity.test.ts.
 */
export const SMART_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	heroTop: 520,
	heroBottom: 800,
	phoneW: 128,
	line1Top: 812,
	line1Bottom: 896,
	line1Size: 76,
	line2Top: 898,
	line2Bottom: 994,
	line2Size: 72,
	subTop: 1006,
	subBottom: 1056,
	hinweisTop: 1070,
	hinweisBottom: 1124,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
