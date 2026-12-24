/**
 * Titelbild-Layout #43 „HALLOWEEN-UPDATE“ (y in px bei 1080 × 1920) – nach COVER_ZONE: Serientitel 400–492, zwei Titelzeilen 506–698,
 * Hilfe-Plakette 716–872, Ladenzeile (Motiv) 880–1200, Logo + Account 1230–1272; im PNG zusätzlich die Standzeile 1330–1396.
 * Test: tests/erklaert-halloween-update.test.ts.
 */
export const HALLO_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 508,
	line1Bottom: 604,
	line1Size: 78,
	line2Top: 606,
	line2Bottom: 696,
	line2Size: 73,
	subTop: 716,
	subBottom: 872,
	motivTop: 880,
	motivBottom: 1200,
	metaTop: 1230,
	metaBottom: 1272,
	thumbTop: 1330,
	thumbBottom: 1396,
	sideMin: 96,
} as const;
