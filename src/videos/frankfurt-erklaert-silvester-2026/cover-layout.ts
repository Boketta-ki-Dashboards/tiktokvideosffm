/**
 * Titelbild-Layout #23 „Frankfurt verschärft Feuerwerksverbot!“ (y in px bei 1080 × 1920) – nach COVER_ZONE, im etablierten Stil (#15–#22):
 * Serientitel 400–502, Kicker „SILVESTER · 2 MONATE SPÄTER“ 518–566, Schlagzeile „FRANKFURT / VERSCHÄRFT / FEUERWERKSVERBOT!“ (dreizeilig)
 * 582–852, Verbotssymbol + „20–6 UHR“ über der nächtlichen 2,5D-Zonenkarte 870–1050, Plakette „VERBOTSZONEN AM MAIN AUSGEWEITET“ 1066–1126,
 * Logo + Account 1236–1290; im PNG zusätzlich „ZEIL + MAINUFER · 31.12., 20 BIS 6 UHR“ 1340–1410. Test: tests/erklaert-silvester.test.ts.
 */
export const SILVESTER_COVER_LAYOUT = {
	brandTop: 400,
	brandBottom: 502,
	kickerTop: 518,
	kickerSize: 40,
	kickerBottom: 566,
	bigTop: 582,
	bigSize: 92,
	bigSmallSize: 70,
	bigBottom: 852,
	bigMaxWidth: 888,
	signTop: 870,
	signSize: 170,
	signBottom: 1050,
	tagTop: 1066,
	tagBottom: 1126,
	metaTop: 1236,
	metaBottom: 1290,
	thumbTop: 1340,
	thumbBottom: 1410,
	sideMin: 96,
} as const;
