/**
 * Titelbild-Layout #36 „GEN Z REGELT AN SILVESTER?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#35):
 * winterliche Main-Welt bei Nacht, Serientitel 400–500, 3D-Datum „31.12.2026“ 514–676, zwei Titelzeilen 690–890, Unterzeile 904–956,
 * Hinweis „Treffpunkt · Uhrzeit · Route: nicht veröffentlicht“ 974–1030, freie Skyline 1040–1250, Logo + Account 1262–1300;
 * im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-silvester.test.ts.
 */
export const SILVESTER_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 500,
	dateTop: 514,
	dateBottom: 676,
	dateSize: 138,
	line1Top: 690,
	line1Bottom: 786,
	line1Size: 88,
	line2Top: 788,
	line2Bottom: 890,
	line2Size: 94,
	subTop: 904,
	subBottom: 956,
	hinweisTop: 974,
	hinweisBottom: 1030,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
