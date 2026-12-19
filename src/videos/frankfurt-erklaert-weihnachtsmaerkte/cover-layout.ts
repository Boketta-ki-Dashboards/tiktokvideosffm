/**
 * Titelbild-Layout #21 Christmas Edition (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#20):
 * Serientitel 400–502, Kicker „CHRISTMAS EDITION · 1. ADVENT“ 518–570, Schlagzeile „MEHR ALS NUR DER RÖMERBERG“ (zweizeilig) 586–790,
 * Plakette „6 WEIHNACHTSMÄRKTE · 1.300+ STERNE“ 806–866, nächtliche 2,5D-Innenstadt mit Sternen 880–1222, Logo + Account 1236–1290;
 * im PNG zusätzlich „FRANKFURTS WEIHNACHTSMÄRKTE 2026“ 1340–1410. Test: tests/erklaert-weihnachtsmaerkte.test.ts.
 */
export const XMAS_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 44,
	kickerBottom: 570,
	bigTop: 586,
	bigSize: 92,
	bigBottom: 790,
	bigMaxWidth: 900,
	tagTop: 806,
	tagBottom: 866,
	artTop: 880,
	artBottom: 1222,
	artRight: 900,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
