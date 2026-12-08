/**
 * Titelbild-Layout #29 „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#28),
 * aber mit eigener Bildwelt (3D-Klinik statt Epochen-Skyline):
 * Serientitel 400–502, Kicker „ALKOHOLVERGIFTUNGEN · BEZUGSJAHR 2025“ 518–562, Schlagzeile zweizeilig 584–770, Zusatzzeile „Frankfurt & Hessen“
 * 782–826, große 3D-Zahl 586 + „+10,8 %“ über der Klinik 846–1138, Plakette „STATIONÄRE BEHANDLUNGSFÄLLE 2025“ 1150–1206, Logo + Account 1236–1290;
 * im PNG zusätzlich die Quellenzeile 1340–1410. Test: tests/erklaert-alkohol-klinik.test.ts.
 */
export const KLINIK_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 32,
	kickerBottom: 562,
	heroTop: 584,
	heroBottom: 770,
	bigSize: 72,
	heroMaxWidth: 888,
	zusatzTop: 782,
	zusatzSize: 34,
	zusatzBottom: 826,
	visualTop: 846,
	numberSize: 190,
	visualBottom: 1138,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
