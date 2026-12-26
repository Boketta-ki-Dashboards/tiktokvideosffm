/**
 * Titelbild-Layout #25 „SCHON WIEDER EINE EXPLOSION!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#24):
 * Serientitel 400–502, Kicker „BERGER STRASSE · FRANKFURT-NORDEND“ 518–562, Schlagzeile zweizeilig 584–790, abstrahierte Gastronomie-Front
 * (ILLUSTRATION) über der nächtlichen Skyline 812–1132, Plakette „GEWALT AUF BESTELLUNG?“ 1150–1206, Logo + Account 1236–1290;
 * im PNG zusätzlich „POLIZEI FRANKFURT · 03.12.2026“ 1340–1410. Test: tests/erklaert-explosion-berger.test.ts.
 */
export const EXPLOSION_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 34,
	kickerBottom: 562,
	heroTop: 584,
	heroBottom: 790,
	bigSize: 86,
	heroMaxWidth: 888,
	frontTop: 812,
	frontWidth: 372,
	frontBottom: 1132,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
