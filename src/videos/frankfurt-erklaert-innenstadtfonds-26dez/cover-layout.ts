/**
 * Titel im Videoeinstieg #45 „EIN KINO IN DER BRÜCKE?“ (y in px bei 1080 × 1920) – nach COVER_ZONE: Serientitel 392–480, Titel 494–716, Frage-Plakette 736–820,
 * Motiv (Schnitt durch den Brückenpfeiler) 840–1210, Logo + Account 1230–1272; thumbTop/thumbBottom ungenutzt im Video.
 * Rahmen nur im bereits gerenderten Video (Lauf #216); das PNG-Titelbild nutzt FONDS_THUMB_LAYOUT. Test: tests/erklaert-innenstadtfonds.test.ts.
 */
export const FONDS_COVER_LAYOUT = {
	rahmenTop: 372,
	rahmenBottom: 842,
	rahmenSide: 92,
	brandTop: 394,
	brandBottom: 476,
	line1Top: 488,
	line1Bottom: 604,
	line1Size: 122,
	line2Top: 604,
	line2Bottom: 716,
	line2Size: 92,
	subTop: 734,
	subBottom: 820,
	motivTop: 850,
	motivBottom: 1210,
	metaTop: 1230,
	metaBottom: 1272,
	thumbTop: 1330,
	thumbBottom: 1396,
	sideMin: 96,
} as const;

/**
 * PNG-Titelbild im klassischen Stil der Folgen bis #43 (Wunsch des Kanalbetreibers, 26.12.2026): KEIN Rahmen, große Schrift direkt auf dem abgedunkelten
 * Motiv. Serientitel 400–492, zwei Titelzeilen 500–752, weiße Plakette 766–826, Motiv 840–1176, Hinweis 1190–1244, Logo + Account 1262–1300, Standzeile 1340–1396.
 */
export const FONDS_THUMB_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 500,
	line1Bottom: 646,
	line1Size: 152,
	line2Top: 648,
	line2Bottom: 752,
	line2Size: 100,
	subTop: 766,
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
