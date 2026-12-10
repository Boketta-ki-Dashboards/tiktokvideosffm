/**
 * Titelbild-Layout #31 „DIE NEUE / DEMOROUTE / STEHT!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#30):
 * Skyline in der blauen Stunde (Zeil-Welt), Serientitel 400–502, Kicker 518–560, „DIE NEUE“ 572–634, „DEMOROUTE“ (extrudiert) 638–764,
 * „STEHT!“ (gelb) 768–870, Datum 884–944, Mini-Route (schematisch) 952–1150, Quellenkarte „EIGENE ANFRAGE“ 1156–1244, Logo + Account 1252–1298;
 * im PNG zusätzlich die Quellenzeile 1340–1410. Test: tests/erklaert-genz-demoroute.test.ts.
 */
export const ROUTE_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 32,
	kickerBottom: 560,
	line1Top: 572,
	line1Bottom: 634,
	line1Size: 60,
	heroTop: 638,
	heroBottom: 764,
	heroSize: 126,
	line3Top: 768,
	line3Bottom: 870,
	line3Size: 100,
	dateTop: 884,
	dateBottom: 944,
	viewTop: 952,
	viewBottom: 1150,
	sourceTop: 1156,
	sourceBottom: 1244,
	metaTop: 1252,
	metaBottom: 1298,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;

/** Kamera des Titelbilds: erhöhter Blick auf die Skyline (Zeil-Welt). */
export const ROUTE_COVER_CAM = {x: -10, y: 150, z: -470, pitch: 8, yaw: -4, f: 1030, cy: 1090} as const;
