/**
 * Titelbild-Layout #28 „FRANKFURTS JUGEND / 2002 VS. 2026“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#27):
 * Serientitel 400–502, Kicker „DROGENTRENDSTUDIE MoSyD“ 518–562, Schlagzeile zweizeilig 584–770, Zusatzzeile „WIE SICH EINE GENERATION VERÄNDERT“
 * 782–826, Zahlen „4 % → 28 %“ über der geteilten Skyline (links 2002 warm, rechts 2026 kühl) 846–1138, Plakette „NOCH NIE ALKOHOL, TABAK ODER DROGEN“
 * 1150–1206, Logo + Account 1236–1290; im PNG zusätzlich „LAUT FRANKFURTER DROGENTRENDSTUDIE MoSyD · STAND 07.12.2026“ 1340–1410.
 * Test: tests/erklaert-mosyd-jugend.test.ts.
 */
export const JUGEND_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 34,
	kickerBottom: 562,
	heroTop: 584,
	heroBottom: 770,
	bigSize: 70,
	heroMaxWidth: 888,
	zusatzTop: 782,
	zusatzSize: 30,
	zusatzBottom: 826,
	visualTop: 846,
	numberSize: 150,
	visualBottom: 1138,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
	/** Zeitscheibe (Naht zwischen 2002 und 2026) im Titelbild. */
	seamX: 540,
} as const;
