/**
 * Titelbild-Layout #27 „EINTRACHT-FANZINE VOR GERICHT?“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#26):
 * Serientitel 400–502, Kicker „FALL FÜR DIE JUSTIZ“ 518–562, Schlagzeile zweizeilig 584–770, Zusatzzeile „ANKLAGE WEGEN TEXT VON 2023“ 782–826,
 * 3D-Heft vor dem nächtlichen Stadion im Stadtwald 846–1138, Plakette „ANKLAGE GEGEN MUTMASSLICHEN AUTOR“ 1150–1206, Logo + Account 1236–1290;
 * im PNG zusätzlich „TATVORWURF LAUT STAATSANWALTSCHAFT · STAND 05.12.2026“ 1340–1410. Test: tests/erklaert-eintracht-fanzine.test.ts.
 */
export const FANZINE_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 36,
	kickerBottom: 562,
	heroTop: 584,
	heroBottom: 770,
	bigSize: 74,
	heroMaxWidth: 888,
	zusatzTop: 782,
	zusatzSize: 32,
	zusatzBottom: 826,
	visualTop: 846,
	magazineWidth: 168,
	visualBottom: 1138,
	tagTop: 1150,
	tagBottom: 1206,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
