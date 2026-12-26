/**
 * Titelbild-Layout #45 „EIN KINO IN DER BRÜCKE?“ (y in px bei 1080 × 1920) – nach COVER_ZONE: Serientitel 392–480, Titel 494–716, Frage-Plakette 736–820,
 * Motiv (Schnitt durch den Brückenpfeiler) 840–1210, Logo + Account 1230–1272; im PNG zusätzlich die Zusatzzeile 1330–1396.
 * Enger Rahmen (Wunsch Kanalbetreiber): umschließt nur Serientitel bis Plakette. Test: tests/erklaert-innenstadtfonds.test.ts.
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
