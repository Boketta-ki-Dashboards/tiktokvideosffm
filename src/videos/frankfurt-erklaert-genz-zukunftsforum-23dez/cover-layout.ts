/**
 * Titelbild-Layout #42 „GEN Z TRIFFT DIE POLITIK – WAS KAM RAUS?“ (y in px bei 1080 × 1920) – nach COVER_ZONE:
 * Serientitel 400–492, zwei Titelzeilen 506–748, Frage 758–816, Gesprächstisch vor der Skyline 822–1176, Hinweis 1190–1244,
 * Logo + Account 1262–1300; im PNG zusätzlich die Standzeile 1340–1410. Test: tests/erklaert-genz-zukunftsforum.test.ts.
 */
export const FORUM_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 492,
	line1Top: 506,
	line1Bottom: 626,
	line1Size: 116,
	line2Top: 630,
	line2Bottom: 748,
	line2Size: 116,
	subTop: 758,
	subBottom: 816,
	motivTop: 822,
	motivBottom: 1176,
	hinweisTop: 1190,
	hinweisBottom: 1244,
	metaTop: 1262,
	metaBottom: 1300,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
