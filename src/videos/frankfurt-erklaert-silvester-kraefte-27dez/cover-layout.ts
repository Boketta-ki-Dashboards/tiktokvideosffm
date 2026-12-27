/**
 * Titel-Layout #46 „490 KRÄFTE FÜR SILVESTER“ (y in px bei 1080 × 1920) – klassischer Stil ohne Rahmen für Videoanfang UND PNG-Titelbild (Regel ab #46):
 * Serientitel 400–492, zwei Titelzeilen 500–740, weiße Plakette 752–826, Fahrzeuge vor der Skyline 840–1176, Hinweis 1190–1244, Logo + Account 1262–1300;
 * nur im PNG zusätzlich die Standzeile 1340–1396 (im Video liegt dort der Untertitel). Test: tests/erklaert-silvester-kraefte.test.ts.
 */
export const SILV_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 500,
	line1Bottom: 630,
	line1Size: 134,
	line2Top: 634,
	line2Bottom: 738,
	line2Size: 104,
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
