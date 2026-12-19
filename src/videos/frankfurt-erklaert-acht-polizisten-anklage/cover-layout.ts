/**
 * Titelbild-Layout #24 „8 POLIZISTEN ANGEKLAGT!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#23):
 * Serientitel 400–502, Kicker „1. POLIZEIREVIER FRANKFURT“ 518–566, Hauptzeile = räumliche „8“ links + „POLIZISTEN / ANGEKLAGT!“ rechts 590–880,
 * stilisierte Revier-Außenansicht an der Zeil 892–1141, Plakette „3 ANKLAGEN · ANKLAGE ≠ VERURTEILUNG“ 1150–1206, Logo + Account 1236–1290;
 * im PNG zusätzlich „STAATSANWALTSCHAFT FRANKFURT · 01.12.2026“ 1340–1410. Test: tests/erklaert-acht-polizisten.test.ts.
 */
export const ACHT_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 40,
	kickerBottom: 566,
	heroTop: 590,
	heroBottom: 880,
	numSize: 300,
	bigSize: 74,
	heroMaxWidth: 888,
	facadeTop: 892,
	facadeWidth: 400,
	facadeBottom: 1141,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
