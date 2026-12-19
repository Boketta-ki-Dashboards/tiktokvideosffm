/**
 * Titelbild-Layout #22 „Nur noch 34 Städte?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#20):
 * Serientitel 400–502, Kicker „GEN Z REGELT · PROTESTTAG 12.12.“ 518–566, Schlagzeile „NUR NOCH 34 / STÄDTE?“ (zweizeilig) 582–786,
 * räumliche Zahlen „73 → 34“ über der 2,5D-Deutschlandkarte 806–1050, Plakette „LAUT WEBSITE · 73 → 34“ 1066–1126, Logo + Account 1236–1290;
 * im PNG zusätzlich „73 STÄDTE – JETZT NUR NOCH 34?“ 1340–1410. Test: tests/erklaert-34-staedte.test.ts.
 */
export const STAEDTE_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 42,
	kickerBottom: 566,
	bigTop: 582,
	bigSize: 96,
	bigBottom: 786,
	bigMaxWidth: 900,
	numTop: 806,
	numSize: 190,
	numBottom: 1050,
	tagTop: 1066,
	tagBottom: 1126,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
