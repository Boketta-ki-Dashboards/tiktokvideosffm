/**
 * Titelbild-Layout #41 „80.000 FANS? – NEUES WALDSTADION?“ (y in px bei 1080 × 1920) – nach COVER_ZONE:
 * Serientitel 400–492, zwei Titelzeilen 508–744, Unterzeile + Hinweis 758–872, darunter freies Stadion-/Skyline-Motiv bis 1250,
 * Logo + Account 1262–1300; im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-waldstadion.test.ts.
 */
export const WALD_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 508,
	line1Bottom: 646,
	line1Size: 124,
	line2Top: 654,
	line2Bottom: 740,
	line2Size: 72,
	subTop: 756,
	subBottom: 802,
	hinweisTop: 814,
	hinweisBottom: 866,
	motivTop: 880,
	motivBottom: 1250,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
