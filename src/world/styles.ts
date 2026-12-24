/**
 * Fassadenstile der Frankfurt World 2.0 – EINE Tabelle für Stadtgebäude und Wahrzeichen (Shader liest sie als Textur).
 * Maße in Metern, nach Fotos der realen Gebäude angenähert (siehe references/frankfurt-world-2/sources.md).
 */

export type Stil = {
	/** Achsmaß (Fensterabstand) und Geschosshöhe. */
	achse: number;
	geschoss: number;
	/** Fensteranteil in der Breite/Höhe eines Felds. */
	breite: number;
	hoehe: number;
	/** Sockelhöhe ohne Fensterraster. */
	sockel?: number;
	/** Anteil beleuchteter Fenster bei Nacht und Anteil warmer Lichtfarbe. */
	licht: number;
	warm: number;
	/** Glasfarbe bei Tag. */
	glas: [number, number, number];
	/** Spiegelung 0–1. */
	spiegel: number;
	/** Senkrechte Lisenen/Pfosten 0–1 (Betonung der Achsen). */
	lisene?: number;
	/** Brüstungsband 0–1 (Betonung der Geschosse). */
	band?: number;
	/** Fensterform: 0 rechteckig, 1 Rundbogen/Spitzbogen. */
	bogen?: number;
	/** Sprossen je Fenster (Nahansicht). */
	sprossen?: number;
	/** Räumlich zusammenhängendes Bürolicht 0–1 (ganze Etagenabschnitte leuchten gemeinsam). */
	gruppe?: number;
	/** Helligkeit der Fenster bei Nacht. */
	kraft?: number;
};

const G = {
	nacht: [38, 52, 78] as [number, number, number],
	blau: [58, 98, 142] as [number, number, number],
	hellblau: [110, 150, 180] as [number, number, number],
	gruen: [62, 108, 112] as [number, number, number],
	silber: [150, 165, 180] as [number, number, number],
	dunkel: [30, 34, 42] as [number, number, number],
	bronze: [72, 58, 46] as [number, number, number],
};

export const STILE = {
	leer: {achse: 3, geschoss: 3, breite: 0, hoehe: 0, licht: 0, warm: 0, glas: G.nacht, spiegel: 0},
	altbau: {achse: 2.7, geschoss: 3.9, breite: 0.42, hoehe: 0.56, sockel: 0.6, licht: 0.5, warm: 0.92, glas: G.nacht, spiegel: 0.35, band: 0.35, sprossen: 1},
	altstadt: {achse: 1.9, geschoss: 3.1, breite: 0.52, hoehe: 0.5, sockel: 0.4, licht: 0.62, warm: 0.97, glas: G.nacht, spiegel: 0.25, band: 0.5, sprossen: 1},
	nachkrieg: {achse: 3.1, geschoss: 2.9, breite: 0.5, hoehe: 0.48, sockel: 0.5, licht: 0.46, warm: 0.88, glas: G.nacht, spiegel: 0.4, sprossen: 0.5},
	neubau: {achse: 3.6, geschoss: 3.1, breite: 0.62, hoehe: 0.7, sockel: 0.3, licht: 0.45, warm: 0.85, glas: G.blau, spiegel: 0.55, band: 0.2},
	buero: {achse: 2.3, geschoss: 3.5, breite: 0.62, hoehe: 0.52, sockel: 0.5, licht: 0.42, warm: 0.6, glas: G.nacht, spiegel: 0.5, gruppe: 0.5},
	bueroband: {achse: 1.6, geschoss: 3.6, breite: 0.94, hoehe: 0.52, sockel: 0.5, licht: 0.42, warm: 0.5, glas: G.blau, spiegel: 0.6, band: 0.5, gruppe: 0.75},
	glas: {achse: 1.5, geschoss: 3.7, breite: 0.92, hoehe: 0.84, licht: 0.4, warm: 0.55, glas: G.blau, spiegel: 0.85, gruppe: 0.7},
	kirche: {achse: 5.2, geschoss: 11, breite: 0.3, hoehe: 0.66, sockel: 2.2, licht: 0.7, warm: 1, glas: G.dunkel, spiegel: 0.1, bogen: 1, kraft: 0.55},
	halle: {achse: 5, geschoss: 5.5, breite: 0.7, hoehe: 0.34, sockel: 1.5, licht: 0.22, warm: 0.7, glas: G.nacht, spiegel: 0.3},
	laden: {achse: 4.2, geschoss: 4.2, breite: 0.86, hoehe: 0.74, licht: 0.9, warm: 0.95, glas: G.nacht, spiegel: 0.4},
	/* ---- Wahrzeichen ---- */
	commerzbank: {achse: 1.5, geschoss: 3.77, breite: 0.93, hoehe: 0.5, licht: 0.5, warm: 0.62, glas: [70, 84, 98], spiegel: 0.5, band: 0.55, gruppe: 0.6},
	coba_kern: {achse: 2.6, geschoss: 3.77, breite: 0.2, hoehe: 0.34, licht: 0.25, warm: 0.7, glas: [70, 84, 98], spiegel: 0.3},
	messeturm: {achse: 2.35, geschoss: 3.6, breite: 0.56, hoehe: 0.5, licht: 0.5, warm: 0.9, glas: [52, 44, 48], spiegel: 0.45, lisene: 0.25, gruppe: 0.3},
	maintower: {achse: 1.45, geschoss: 3.45, breite: 0.95, hoehe: 0.9, licht: 0.4, warm: 0.45, glas: [54, 104, 158], spiegel: 0.95, gruppe: 0.65},
	maintower_quader: {achse: 1.35, geschoss: 3.45, breite: 0.72, hoehe: 0.62, licht: 0.4, warm: 0.55, glas: [48, 70, 98], spiegel: 0.6, lisene: 0.3, gruppe: 0.5},
	westendstrasse: {achse: 1.5, geschoss: 3.65, breite: 0.9, hoehe: 0.56, licht: 0.42, warm: 0.5, glas: [92, 128, 158], spiegel: 0.65, band: 0.45, gruppe: 0.6},
	westend_kern: {achse: 2.2, geschoss: 3.65, breite: 0.45, hoehe: 0.44, licht: 0.4, warm: 0.6, glas: [66, 80, 96], spiegel: 0.4, gruppe: 0.4},
	omniturm: {achse: 1.35, geschoss: 3.9, breite: 0.93, hoehe: 0.86, licht: 0.46, warm: 0.5, glas: [66, 98, 126], spiegel: 0.9, gruppe: 0.7},
	omni_wohnen: {achse: 3.4, geschoss: 3.6, breite: 0.9, hoehe: 0.72, licht: 0.6, warm: 0.95, glas: [40, 44, 52], spiegel: 0.5, band: 0.9, kraft: 1.1},
	deutschebank: {achse: 1.6, geschoss: 3.55, breite: 0.95, hoehe: 0.86, licht: 0.3, warm: 0.6, glas: [104, 126, 146], spiegel: 1, gruppe: 0.55},
	four: {achse: 1.45, geschoss: 3.9, breite: 0.88, hoehe: 0.8, licht: 0.46, warm: 0.55, glas: [92, 128, 156], spiegel: 0.8, lisene: 0.55, gruppe: 0.6},
	four_wohnen: {achse: 3.1, geschoss: 3.3, breite: 0.84, hoehe: 0.62, licht: 0.52, warm: 0.92, glas: [70, 88, 104], spiegel: 0.6, band: 0.85, lisene: 0.2},
	trianon: {achse: 1.5, geschoss: 3.6, breite: 0.8, hoehe: 0.86, licht: 0.4, warm: 0.5, glas: [70, 104, 132], spiegel: 0.85, lisene: 0.5, gruppe: 0.6},
	taunusturm: {achse: 2.7, geschoss: 3.7, breite: 0.68, hoehe: 0.78, licht: 0.46, warm: 0.55, glas: [58, 78, 98], spiegel: 0.6, lisene: 0.35, gruppe: 0.55},
	opernturm: {achse: 2.7, geschoss: 3.8, breite: 0.56, hoehe: 0.74, licht: 0.46, warm: 0.7, glas: [62, 72, 82], spiegel: 0.5, lisene: 0.2, gruppe: 0.5},
	silberturm: {achse: 1.75, geschoss: 3.7, breite: 0.72, hoehe: 0.52, licht: 0.4, warm: 0.45, glas: [80, 112, 124], spiegel: 0.6, band: 0.4, gruppe: 0.6},
	silber_kern: {achse: 2.4, geschoss: 8, breite: 0.02, hoehe: 0.02, licht: 0, warm: 0, glas: [120, 130, 140], spiegel: 0.2, band: 0.12},
	tower185: {achse: 1.6, geschoss: 3.6, breite: 0.58, hoehe: 0.86, licht: 0.4, warm: 0.6, glas: [54, 58, 62], spiegel: 0.55, lisene: 0.8, gruppe: 0.5},
	eurotower: {achse: 1.9, geschoss: 3.6, breite: 0.78, hoehe: 0.5, licht: 0.42, warm: 0.55, glas: [74, 92, 108], spiegel: 0.45, lisene: 0.55, gruppe: 0.5},
	japancenter: {achse: 2.95, geschoss: 3.7, breite: 0.5, hoehe: 0.5, licht: 0.5, warm: 0.85, glas: [60, 58, 66], spiegel: 0.4, gruppe: 0.35},
	skyper: {achse: 1.35, geschoss: 3.7, breite: 0.94, hoehe: 0.92, licht: 0.34, warm: 0.7, glas: [70, 116, 146], spiegel: 0.95, gruppe: 0.4},
	gallileo: {achse: 1.45, geschoss: 3.55, breite: 0.94, hoehe: 0.92, licht: 0.42, warm: 0.5, glas: [70, 128, 128], spiegel: 0.95, gruppe: 0.6},
	grandtower: {achse: 3.2, geschoss: 3.3, breite: 0.88, hoehe: 0.74, licht: 0.55, warm: 0.95, glas: [96, 118, 138], spiegel: 0.7, band: 0.8},
	henninger: {achse: 2.6, geschoss: 3.2, breite: 0.42, hoehe: 0.6, licht: 0.55, warm: 0.95, glas: [70, 72, 78], spiegel: 0.35},
	one: {achse: 1.9, geschoss: 3.7, breite: 0.68, hoehe: 0.72, licht: 0.44, warm: 0.55, glas: [70, 88, 108], spiegel: 0.6, lisene: 0.4, gruppe: 0.5},
	marienturm: {achse: 1.5, geschoss: 3.8, breite: 0.86, hoehe: 0.9, licht: 0.44, warm: 0.5, glas: [38, 48, 66], spiegel: 0.8, lisene: 0.65, gruppe: 0.6},
	beton: {achse: 1.5, geschoss: 3.5, breite: 0.5, hoehe: 0.9, licht: 0.36, warm: 0.6, glas: [52, 54, 58], spiegel: 0.35, lisene: 0.85, gruppe: 0.5},
	ezb: {achse: 1.75, geschoss: 4.1, breite: 0.95, hoehe: 0.95, licht: 0.42, warm: 0.45, glas: [112, 158, 182], spiegel: 0.95, gruppe: 0.55},
	markthalle: {achse: 3.35, geschoss: 3.6, breite: 0.8, hoehe: 0.82, sockel: 1.2, licht: 0.75, warm: 0.95, glas: [70, 74, 80], spiegel: 0.25, sprossen: 1, kraft: 0.9},
	backstein: {achse: 3.1, geschoss: 3.5, breite: 0.5, hoehe: 0.44, sockel: 1, licht: 0.4, warm: 0.9, glas: G.dunkel, spiegel: 0.2, band: 0.25},
	roemer: {achse: 2.35, geschoss: 4.4, breite: 0.56, hoehe: 0.62, sockel: 0.4, licht: 0.85, warm: 1, glas: G.dunkel, spiegel: 0.2, sprossen: 1, band: 0.4, bogen: 0},
	oper: {achse: 4.6, geschoss: 9, breite: 0.52, hoehe: 0.7, sockel: 1, licht: 0.95, warm: 1, glas: G.dunkel, spiegel: 0.2, bogen: 1, band: 0.5},
	bahnhof: {achse: 4, geschoss: 7.2, breite: 0.56, hoehe: 0.62, sockel: 1.2, licht: 0.85, warm: 1, glas: G.dunkel, spiegel: 0.2, bogen: 1, band: 0.45},
	museum: {achse: 4.2, geschoss: 5.2, breite: 0.38, hoehe: 0.56, sockel: 1.2, licht: 0.5, warm: 1, glas: G.dunkel, spiegel: 0.3, band: 0.4},
} satisfies Record<string, Stil>;

export type StilName = keyof typeof STILE;
export const STIL_NAMEN = Object.keys(STILE) as StilName[];
export const stil = (n: StilName) => STIL_NAMEN.indexOf(n);

/** 4 Texel (RGBA32F) je Stil. */
export const stilTextur = (): {data: Float32Array; w: number; h: number} => {
	const h = STIL_NAMEN.length;
	const data = new Float32Array(4 * 4 * h);
	STIL_NAMEN.forEach((n, i) => {
		const s: Stil = STILE[n];
		data.set([s.achse, s.geschoss, s.breite, s.hoehe, s.sockel ?? 0, s.licht, s.warm, s.spiegel, s.glas[0] / 255, s.glas[1] / 255, s.glas[2] / 255, s.kraft ?? 1, s.lisene ?? 0, s.band ?? 0, s.bogen ?? 0, (s.gruppe ?? 0) + Math.round((s.sprossen ?? 0) * 2) * 2], i * 16);
	});
	return {data, w: 4, h};
};
