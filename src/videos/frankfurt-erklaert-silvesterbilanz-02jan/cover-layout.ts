/**
 * Titel-Layout #48 (y in px bei 1080 × 1920) – klassischer Stil ohne Rahmen für Videoanfang UND PNG (Regel ab #46): Serientitel 400–492, zwei Titelzeilen
 * 500–738, Plakette 752–826 (Video) bzw. räumliche 484 (PNG), Fahrzeuge vor der Skyline bis 1176, Hinweis 1190–1244, Logo + Account 1262–1300;
 * nur im PNG zusätzlich die Standzeile 1340–1396. Test: tests/erklaert-silvesterbilanz.test.ts.
 */
export const BILANZ_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 500,
	line1Bottom: 616,
	line1Size: 108,
	line2Top: 620,
	line2Bottom: 738,
	line2Size: 100,
	thumb1Top: 492,
	thumb1Size: 104,
	thumb2Top: 594,
	thumb2Size: 116,
	zahlText: 934,
	subTop: 752,
	subBottom: 826,
	motivTop: 840,
	motivBottom: 1176,
	hinweisTop: 1190,
	hinweisBottom: 1244,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1396,
	sideMin: 96,
} as const;
