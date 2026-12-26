/**
 * Titelbild-Layout #41 „80.000 FANS? – NEUES WALDSTADION?“ (y in px bei 1080 × 1920) – nach COVER_ZONE:
 * Serientitel 400–492, zwei Titelzeilen 506–724, Unterzeile 734–778, freies Stadion-/Skyline-Motiv 790–1176, Hinweis „Kein Beschluss“
 * 1190–1244, Logo + Account 1262–1300; im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-waldstadion.test.ts.
 */
export const WALD_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 506,
	line1Bottom: 634,
	line1Size: 118,
	line2Top: 642,
	line2Bottom: 724,
	line2Size: 72,
	subTop: 734,
	subBottom: 778,
	motivTop: 790,
	motivBottom: 1176,
	hinweisTop: 1190,
	hinweisBottom: 1244,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
