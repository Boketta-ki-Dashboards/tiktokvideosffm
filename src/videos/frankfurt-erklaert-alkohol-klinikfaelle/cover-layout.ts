/**
 * Titelbild-Layout #29 „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#28),
 * aber mit eigener Bildwelt (3D-Klinik statt Epochen-Skyline):
 * Serientitel 400–502, Kicker „ALKOHOLVERGIFTUNGEN · BEZUGSJAHR 2025“ 518–562, Schlagzeile zweizeilig 584–770, Zusatzzeile „Frankfurt & Hessen“
 * 782–826, freie Sicht auf das Bettenhaus mit Medizin-Symbol 830–996, große 3D-Zahl 586 + „+10,8 %“ vor dem Eingangspavillon 996–1182,
 * Plakette „STATIONÄRE BEHANDLUNGSFÄLLE 2025“ 1190–1240, Logo + Account 1248–1298;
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
	/** freie Sicht auf das Bettenhaus mit Medizin-Symbol (3D-Klinik). */
	buildingTop: 830,
	buildingBottom: 996,
	numberTop: 996,
	numberSize: 170,
	numberBottom: 1182,
	tagTop: 1190,
	tagBottom: 1240,
	metaTop: 1248,
	metaBottom: 1298,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;

/** Kamera des Titelbilds: Bettenhaus frontal leicht seitlich, Symbol im Sichtfenster `buildingTop`–`buildingBottom`. */
export const KLINIK_COVER_CAM = {x: 18, y: 20, z: -150, pitch: 0, yaw: -6, f: 1010, cy: 1020} as const;
