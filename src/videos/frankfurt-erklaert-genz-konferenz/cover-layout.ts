/**
 * Titelbild-Layout #26 „GEN Z TRIFFT SICH IN FRANKFURT!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#25):
 * Serientitel 400–502, Kicker „BUNDESWEITE KONFERENZ“ 518–562, Schlagzeile zweizeilig 584–790, zwei 3D-Kalenderkarten 5.12. / 12.12. über der
 * nächtlichen Skyline 812–1132, Plakette „EINE WOCHE VOR DEM 12.12.“ 1150–1206, Logo + Account 1236–1290; im PNG zusätzlich
 * „VERANSTALTERANKÜNDIGUNG · STAND 04.12.2026“ 1340–1410. Test: tests/erklaert-genz-konferenz.test.ts.
 */
export const KONFERENZ_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 36,
	kickerBottom: 562,
	heroTop: 584,
	heroBottom: 790,
	bigSize: 78,
	heroMaxWidth: 888,
	cardsTop: 812,
	cardWidth: 232,
	cardsBottom: 1132,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
