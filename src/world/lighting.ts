import {norm, type V3} from './math.ts';

/**
 * Licht- und Atmosphärensystem: sieben wiederverwendbare Varianten. `night` ist der klassische FrankfurtRedNews-Look (Standard).
 * Farben linear gemischt im Shader (0–1), Sonnenrichtung = Richtung ZUR Lichtquelle (x Osten, y oben, z Norden).
 * Jahreszeit (Bäume/Wiesen) und Wetter sind getrennt steuerbar – keine Variante bringt Schnee, Regen oder Weihnachtsdeko mit.
 */

type C = [number, number, number];

export type Licht = {
	id: LichtId;
	name: string;
	sonne: V3;
	sonnenfarbe: C;
	/** Umgebungslicht von oben, Horizont und unten (Bodenreflexion/Stadtlicht). */
	oben: C;
	seite: C;
	unten: C;
	himmel: {zenit: C; mitte: C; horizont: C; glut: C; glutStaerke: number; glutBreite: number};
	/** Atmosphärische Tiefenstaffelung. */
	dunst: {farbe: C; dichte: number; max: number};
	/** 0–1 beleuchtete Fenster, Laternen, Anstrahlung der Wahrzeichen. */
	fenster: number;
	laternen: number;
	flut: number;
	wasser: {tief: C; flach: C; spiegel: number; glanz: number};
	sterne: number;
	wolken: number;
	wolkenfarbe: C;
	/** Illustrations-Lichtkanten (Farbe, Stärke). */
	kante: {farbe: C; staerke: number};
	/** 0–1 Stärke des Schlagschattens der Sonne. */
	schatten: number;
	bloom: number;
	/** Sättigung und Kontrast der Endfassung. */
	saettigung: number;
};

export const LICHT_IDS = ['night', 'blueHour', 'goldenHour', 'day', 'sunrise', 'winter', 'summer'] as const;
export type LichtId = (typeof LICHT_IDS)[number];

const h = (s: string): C => {
	const n = parseInt(s.slice(1), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const LICHT: Record<LichtId, Licht> = {
	night: {
		id: 'night',
		name: 'Night – klassischer FrankfurtRedNews-Look',
		sonne: norm([0.35, 0.62, -0.7]),
		sonnenfarbe: [0.15, 0.19, 0.37],
		oben: [0.108, 0.148, 0.318],
		seite: [0.1, 0.129, 0.288],
		unten: [0.2, 0.14, 0.13],
		himmel: {zenit: h('#040818'), mitte: h('#0B1744'), horizont: h('#253D7E'), glut: h('#F2A878'), glutStaerke: 0.2, glutBreite: 0.085},
		dunst: {farbe: h('#1A2A60'), dichte: 0.00016, max: 0.66},
		fenster: 1,
		laternen: 1,
		flut: 1,
		wasser: {tief: h('#071331'), flach: h('#12285A'), spiegel: 0.82, glanz: 0.25},
		sterne: 0.7,
		wolken: 0.16,
		wolkenfarbe: h('#26386F'),
		kante: {farbe: h('#9CC8FF'), staerke: 0.2},
		schatten: 0,
		bloom: 0.85,
		saettigung: 1.04,
	},
	blueHour: {
		id: 'blueHour',
		name: 'Blue Hour',
		sonne: norm([-0.7, 0.42, -0.35]),
		sonnenfarbe: [0.34, 0.3, 0.42],
		oben: [0.26, 0.35, 0.58],
		seite: [0.25, 0.31, 0.52],
		unten: [0.24, 0.18, 0.2],
		himmel: {zenit: h('#0E1C4A'), mitte: h('#2A4A92'), horizont: h('#8C93C8'), glut: h('#FF9A6A'), glutStaerke: 0.62, glutBreite: 0.2},
		dunst: {farbe: h('#5B6FAE'), dichte: 0.00023, max: 0.68},
		fenster: 0.85,
		laternen: 0.9,
		flut: 0.85,
		wasser: {tief: h('#12265A'), flach: h('#2C4C90'), spiegel: 0.8, glanz: 0.4},
		sterne: 0.25,
		wolken: 0.5,
		wolkenfarbe: h('#6C74B4'),
		kante: {farbe: h('#C6D6FF'), staerke: 0.16},
		schatten: 0,
		bloom: 0.7,
		saettigung: 1.05,
	},
	goldenHour: {
		id: 'goldenHour',
		name: 'Golden Hour',
		sonne: norm([-0.86, 0.3, -0.42]),
		sonnenfarbe: [1.28, 0.8, 0.46],
		oben: [0.36, 0.4, 0.56],
		seite: [0.42, 0.37, 0.44],
		unten: [0.32, 0.23, 0.2],
		himmel: {zenit: h('#31508F'), mitte: h('#A79DBE'), horizont: h('#F3BE98'), glut: h('#FF9C56'), glutStaerke: 0.72, glutBreite: 0.2},
		dunst: {farbe: h('#E0AE92'), dichte: 0.0002, max: 0.6},
		fenster: 0.28,
		laternen: 0.12,
		flut: 0.25,
		wasser: {tief: h('#2C3F66'), flach: h('#6E7898'), spiegel: 0.78, glanz: 1},
		sterne: 0,
		wolken: 0.75,
		wolkenfarbe: h('#FFC49A'),
		kante: {farbe: h('#FFE7C8'), staerke: 0.14},
		schatten: 1,
		bloom: 0.45,
		saettigung: 1.06,
	},
	day: {
		id: 'day',
		name: 'Day',
		sonne: norm([0.42, 0.72, -0.62]),
		sonnenfarbe: [0.92, 0.88, 0.8],
		oben: [0.46, 0.53, 0.66],
		seite: [0.42, 0.47, 0.56],
		unten: [0.3, 0.29, 0.28],
		himmel: {zenit: h('#2F6FBE'), mitte: h('#76ABDF'), horizont: h('#D3E4F1'), glut: h('#FFF4DC'), glutStaerke: 0.28, glutBreite: 0.4},
		dunst: {farbe: h('#C3D6E8'), dichte: 0.00016, max: 0.6},
		fenster: 0.04,
		laternen: 0,
		flut: 0,
		wasser: {tief: h('#2E4B55'), flach: h('#5F7F88'), spiegel: 0.62, glanz: 0.7},
		sterne: 0,
		wolken: 0.8,
		wolkenfarbe: h('#FFFFFF'),
		kante: {farbe: h('#FFFFFF'), staerke: 0.13},
		schatten: 1,
		bloom: 0.12,
		saettigung: 1.04,
	},
	sunrise: {
		id: 'sunrise',
		name: 'Sunrise',
		sonne: norm([0.9, 0.24, -0.3]),
		sonnenfarbe: [1.18, 0.68, 0.5],
		oben: [0.34, 0.38, 0.58],
		seite: [0.4, 0.35, 0.47],
		unten: [0.27, 0.21, 0.24],
		himmel: {zenit: h('#3A5896'), mitte: h('#A7A3CC'), horizont: h('#F6C0AE'), glut: h('#FF9E78'), glutStaerke: 0.68, glutBreite: 0.2},
		dunst: {farbe: h('#D9A9A8'), dichte: 0.00027, max: 0.7},
		fenster: 0.34,
		laternen: 0.3,
		flut: 0.2,
		wasser: {tief: h('#33426E'), flach: h('#7F7FA6'), spiegel: 0.8, glanz: 0.9},
		sterne: 0.05,
		wolken: 0.7,
		wolkenfarbe: h('#FFB49C'),
		kante: {farbe: h('#FFE0D2'), staerke: 0.14},
		schatten: 1,
		bloom: 0.45,
		saettigung: 1.04,
	},
	winter: {
		id: 'winter',
		name: 'Winter – klarer, kühler Nachmittag',
		sonne: norm([-0.55, 0.3, -0.72]),
		sonnenfarbe: [0.86, 0.74, 0.64],
		oben: [0.44, 0.51, 0.64],
		seite: [0.41, 0.46, 0.57],
		unten: [0.29, 0.29, 0.32],
		himmel: {zenit: h('#5C82B4'), mitte: h('#A3BBD6'), horizont: h('#E9E3DE'), glut: h('#FFE2BE'), glutStaerke: 0.5, glutBreite: 0.34},
		dunst: {farbe: h('#CFD6E0'), dichte: 0.00026, max: 0.7},
		fenster: 0.3,
		laternen: 0.1,
		flut: 0.1,
		wasser: {tief: h('#38536B'), flach: h('#8298AC'), spiegel: 0.7, glanz: 0.6},
		sterne: 0,
		wolken: 0.55,
		wolkenfarbe: h('#F4F3F6'),
		kante: {farbe: h('#FFFFFF'), staerke: 0.13},
		schatten: 1,
		bloom: 0.2,
		saettigung: 0.94,
	},
	summer: {
		id: 'summer',
		name: 'Summer – warmer, heller Abend',
		sonne: norm([-0.7, 0.55, -0.5]),
		sonnenfarbe: [1.08, 0.9, 0.66],
		oben: [0.44, 0.52, 0.64],
		seite: [0.43, 0.45, 0.5],
		unten: [0.33, 0.3, 0.24],
		himmel: {zenit: h('#2B72C4'), mitte: h('#7FB6E4'), horizont: h('#F3E6C8'), glut: h('#FFE3A2'), glutStaerke: 0.5, glutBreite: 0.36},
		dunst: {farbe: h('#D8D9CF'), dichte: 0.00017, max: 0.58},
		fenster: 0.08,
		laternen: 0,
		flut: 0.05,
		wasser: {tief: h('#304F52'), flach: h('#6A8A86'), spiegel: 0.62, glanz: 0.9},
		sterne: 0,
		wolken: 0.6,
		wolkenfarbe: h('#FFF6E6'),
		kante: {farbe: h('#FFF8E4'), staerke: 0.13},
		schatten: 1,
		bloom: 0.18,
		saettigung: 1.1,
	},
};

/** Jahreszeit der Bäume/Wiesen, die zur Lichtvariante passt, wenn nichts anderes angegeben ist. */
export type Jahreszeit = 'winter' | 'sommer' | 'herbst';
export const standardJahreszeit = (l: LichtId): Jahreszeit => (l === 'summer' || l === 'day' ? 'sommer' : l === 'winter' ? 'winter' : 'winter');

const mixC = (a: C, b: C, t: number): C => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Weicher Übergang zwischen zwei Lichtvarianten (Tag → Golden Hour → Nacht). */
export const mischeLicht = (a: Licht, b: Licht, t: number): Licht => {
	if (t <= 0) return a;
	if (t >= 1) return b;
	const n = (x: number, y: number) => x + (y - x) * t;
	const c = (x: C, y: C) => mixC(x, y, t);
	return {
		id: t < 0.5 ? a.id : b.id,
		name: `${a.name} → ${b.name}`,
		sonne: norm([n(a.sonne[0], b.sonne[0]), n(a.sonne[1], b.sonne[1]), n(a.sonne[2], b.sonne[2])]),
		sonnenfarbe: c(a.sonnenfarbe, b.sonnenfarbe),
		oben: c(a.oben, b.oben),
		seite: c(a.seite, b.seite),
		unten: c(a.unten, b.unten),
		himmel: {zenit: c(a.himmel.zenit, b.himmel.zenit), mitte: c(a.himmel.mitte, b.himmel.mitte), horizont: c(a.himmel.horizont, b.himmel.horizont), glut: c(a.himmel.glut, b.himmel.glut), glutStaerke: n(a.himmel.glutStaerke, b.himmel.glutStaerke), glutBreite: n(a.himmel.glutBreite, b.himmel.glutBreite)},
		dunst: {farbe: c(a.dunst.farbe, b.dunst.farbe), dichte: n(a.dunst.dichte, b.dunst.dichte), max: n(a.dunst.max, b.dunst.max)},
		fenster: n(a.fenster, b.fenster),
		laternen: n(a.laternen, b.laternen),
		flut: n(a.flut, b.flut),
		wasser: {tief: c(a.wasser.tief, b.wasser.tief), flach: c(a.wasser.flach, b.wasser.flach), spiegel: n(a.wasser.spiegel, b.wasser.spiegel), glanz: n(a.wasser.glanz, b.wasser.glanz)},
		sterne: n(a.sterne, b.sterne),
		wolken: n(a.wolken, b.wolken),
		wolkenfarbe: c(a.wolkenfarbe, b.wolkenfarbe),
		kante: {farbe: c(a.kante.farbe, b.kante.farbe), staerke: n(a.kante.staerke, b.kante.staerke)},
		schatten: n(a.schatten, b.schatten),
		bloom: n(a.bloom, b.bloom),
		saettigung: n(a.saettigung, b.saettigung),
	};
};
