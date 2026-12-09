/**
 * Titelbild-Layout #30 „ABGESCHOBEN / WAS WIRD AUS DEM STRAFVERFAHREN?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#29),
 * eigene Bildwelt: Blick die Zeil hinunter zur Hauptwache mit Skyline (Zeil-Welt), drei räumliche Kalenderkarten 04. · 07. · 09. Dezember.
 * Serientitel 400–502, Kicker 518–560, „ABGESCHOBEN“ (extrudiert) 578–690, Frage zweizeilig 700–818, freie Sicht auf Zeil/Skyline 826–1000,
 * Kalenderkarten 1004–1176, Plakette „Neuer Stand vom 9. Dezember“ 1188–1240, Logo + Account 1248–1298; im PNG zusätzlich die Quellenzeile 1340–1410.
 * Test: tests/erklaert-abschiebung-zeil.test.ts.
 */
export const ZEIL_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 32,
	kickerBottom: 560,
	heroTop: 578,
	heroBottom: 690,
	bigSize: 112,
	heroMaxWidth: 900,
	frageTop: 700,
	frageSize: 50,
	frageBottom: 818,
	viewTop: 826,
	viewBottom: 1000,
	cardsTop: 1004,
	cardsBottom: 1176,
	tagTop: 1188,
	tagBottom: 1240,
	metaTop: 1248,
	metaBottom: 1298,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;

/** Kamera des Titelbilds: erhöht über der Zeil, Blick nach Westen auf Hauptwache und Skyline (Sichtfenster `viewTop`–`viewBottom`). */
export const ZEIL_COVER_CAM = {x: -4, y: 50, z: -215, pitch: 5, yaw: -3, f: 1000, cy: 1125} as const;
