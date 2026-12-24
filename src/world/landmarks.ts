import type {V3} from './math.ts';
import type {StilName} from './styles.ts';

/**
 * LandmarkRegistry – zentrale geografische Datenbasis aller wiederverwendbaren Bauwerke. Einmal definiert, aus jeder Perspektive richtig:
 * Lage und Grundriss aus dem amtlichen LoD2-Modell (HVBG, Stand 26.06.2026), Höhen/Baujahre nach Wikipedia/Betreiberangaben (sources.md).
 * Koordinaten: Meter, x Osten, z Norden, Ursprung Eiserner Steg (ETRS89/UTM32 477277/5550712). `hoehe` über Straße, `spitze` mit Antenne/Aufbau.
 *
 * `modell`: `eigen` = individuell modelliert (models/*.ts) · `amtlich` = amtlicher Baukörper + eigener Fassadenstil (und ggf. Details).
 */
export type Landmarke = {
	id: string;
	name: string;
	art: 'hochhaus' | 'bruecke' | 'altstadt' | 'platz' | 'kultur' | 'verkehr' | 'turm';
	x: number;
	z: number;
	hoehe: number;
	spitze?: number;
	/** Lage der Spitze, wenn sie nicht über der Grundrissmitte liegt (Antenne, höchster Turm einer Gruppe) – für Beschriftungen. */
	hochpunkt?: readonly [number, number];
	/** Fertigstellung (Jahr) und ggf. Abriss – für zeitlich korrekte Skylines (`jahr`-Prop). */
	gebaut: number;
	abriss?: number;
	/** Zustand Ende 2026. */
	stand?: 'fertig' | 'im Bau';
	modell: 'eigen' | 'amtlich' | 'zone';
	stil?: StilName;
	farbe?: string;
	flut?: number;
	/** Bevorzugte Blickhöhe (Meter über Wasser) für Kameraziele. */
	zielHoehe?: number;
};

export const LANDMARKEN = [
	{id: 'commerzbank', name: 'Commerzbank Tower', art: 'hochhaus', x: -560, z: 336, hoehe: 259, spitze: 300, hochpunkt: [-583.6, 318], gebaut: 1997, modell: 'eigen', stil: 'commerzbank', farbe: '#D9DBDB', zielHoehe: 170},
	{id: 'messeturm', name: 'Messeturm', art: 'hochhaus', x: -2108, z: 471, hoehe: 256.5, gebaut: 1990, modell: 'eigen', stil: 'messeturm', farbe: '#B47C6A', zielHoehe: 165},
	{id: 'maintower', name: 'Main Tower', art: 'hochhaus', x: -713, z: 474, hoehe: 200, spitze: 240, gebaut: 1999, modell: 'eigen', stil: 'maintower', farbe: '#B7C2CE', zielHoehe: 140},
	{id: 'westendstrasse1', name: 'Westend Tower (Westendstraße 1)', art: 'hochhaus', x: -1410, z: 265, hoehe: 208, gebaut: 1993, modell: 'eigen', stil: 'westendstrasse', farbe: '#C3C8CC', zielHoehe: 150},
	{id: 'omniturm', name: 'Omniturm', art: 'hochhaus', x: -652, z: 374, hoehe: 190, gebaut: 2019, modell: 'eigen', stil: 'omniturm', farbe: '#9FB2C0', zielHoehe: 110},
	{id: 'ezb', name: 'Europäische Zentralbank', art: 'hochhaus', x: 1487, z: 76, hoehe: 185, spitze: 201, gebaut: 2014, modell: 'eigen', stil: 'ezb', farbe: '#B7CBD6', zielHoehe: 100},
	{id: 'deutschebank', name: 'Deutsche-Bank-Hochhäuser', art: 'hochhaus', x: -1000, z: 612, hoehe: 155, gebaut: 1984, modell: 'amtlich', stil: 'deutschebank', farbe: '#A7B2BC', zielHoehe: 100},
	{id: 'four', name: 'FOUR Frankfurt (T1–T4)', art: 'hochhaus', x: -580, z: 450, hoehe: 233, hochpunkt: [-621, 440], gebaut: 2025, modell: 'eigen', stil: 'four', farbe: '#DDE1E2', zielHoehe: 130},
	{id: 'trianon', name: 'Trianon', art: 'hochhaus', x: -1104, z: 505, hoehe: 186, gebaut: 1993, modell: 'eigen', stil: 'trianon', farbe: '#8C98A4', zielHoehe: 120},
	{id: 'taunusturm', name: 'Taunusturm', art: 'hochhaus', x: -668, z: 281, hoehe: 170, gebaut: 2014, modell: 'amtlich', stil: 'taunusturm', farbe: '#DAD8D2', zielHoehe: 110},
	{id: 'opernturm', name: 'Opernturm', art: 'hochhaus', x: -866, z: 860, hoehe: 170, gebaut: 2009, modell: 'amtlich', stil: 'opernturm', farbe: '#D3C6AE', zielHoehe: 110},
	{id: 'silberturm', name: 'Silberturm', art: 'hochhaus', x: -935, z: 163, hoehe: 166, gebaut: 1978, modell: 'amtlich', stil: 'silberturm', farbe: '#CDD3D8', zielHoehe: 110},
	{id: 'tower185', name: 'Tower 185', art: 'hochhaus', x: -1882, z: 230, hoehe: 200, gebaut: 2011, modell: 'amtlich', stil: 'tower185', farbe: '#A2937F', zielHoehe: 120},
	{id: 'eurotower', name: 'Eurotower', art: 'hochhaus', x: -592, z: 140, hoehe: 148, gebaut: 1977, modell: 'amtlich', stil: 'eurotower', farbe: '#C4CACE', zielHoehe: 90},
	{id: 'japancenter', name: 'Japan Center', art: 'hochhaus', x: -696, z: 344, hoehe: 115, gebaut: 1996, modell: 'eigen', stil: 'japancenter', farbe: '#A5705F', zielHoehe: 80},
	{id: 'skyper', name: 'Skyper', art: 'hochhaus', x: -908, z: 244, hoehe: 154, gebaut: 2004, modell: 'amtlich', stil: 'skyper', farbe: '#93A8B6', zielHoehe: 100},
	{id: 'gallileo', name: 'Gallileo', art: 'hochhaus', x: -805, z: 125, hoehe: 136, gebaut: 2003, modell: 'amtlich', stil: 'gallileo', farbe: '#8FA6A6', zielHoehe: 90},
	{id: 'grandtower', name: 'Grand Tower', art: 'hochhaus', x: -1988, z: 40, hoehe: 180, gebaut: 2020, modell: 'amtlich', stil: 'grandtower', farbe: '#D8D5CE', zielHoehe: 110},
	{id: 'one', name: 'ONE', art: 'hochhaus', x: -2040, z: 236, hoehe: 191, gebaut: 2022, modell: 'eigen', stil: 'one', farbe: '#B9C0C6', zielHoehe: 120},
	{id: 'marienturm', name: 'Marienturm', art: 'hochhaus', x: -958, z: 440, hoehe: 155, gebaut: 2019, modell: 'amtlich', stil: 'marienturm', farbe: '#8D949D', zielHoehe: 100},
	{id: 'nextower', name: 'Nextower', art: 'hochhaus', x: -115, z: 800, hoehe: 136, gebaut: 2010, modell: 'amtlich', stil: 'taunusturm', farbe: '#CFD2D2', zielHoehe: 90},
	{id: 'gardentower', name: 'Garden Tower', art: 'hochhaus', x: -685, z: 432, hoehe: 127, gebaut: 1976, modell: 'amtlich', stil: 'beton', farbe: '#A7A399', zielHoehe: 80},
	{id: 'eurotheum', name: 'Eurotheum', art: 'hochhaus', x: -728, z: 552, hoehe: 110, gebaut: 1999, modell: 'amtlich', stil: 'bueroband', farbe: '#9DA7AF', zielHoehe: 70},
	{id: 'pollux', name: 'Pollux', art: 'hochhaus', x: -1945, z: 305, hoehe: 130, gebaut: 1997, modell: 'amtlich', stil: 'westendstrasse', farbe: '#D2D5D6', zielHoehe: 80},
	{id: 'kastor', name: 'Kastor', art: 'hochhaus', x: -1998, z: 375, hoehe: 95, gebaut: 1997, modell: 'amtlich', stil: 'glas', farbe: '#A6B0B8', zielHoehe: 60},
	{id: 'fbc', name: 'Frankfurter Büro Center', art: 'hochhaus', x: -1250, z: 367, hoehe: 142, gebaut: 1981, modell: 'amtlich', stil: 'beton', farbe: '#9F978B', zielHoehe: 90},
	{id: 'cityhaus', name: 'City-Haus I', art: 'hochhaus', x: -1590, z: 215, hoehe: 142, gebaut: 1974, modell: 'amtlich', stil: 'bueroband', farbe: '#85898E', zielHoehe: 90},
	{id: 'westendgate', name: 'Westend Gate', art: 'hochhaus', x: -2270, z: 712, hoehe: 159, gebaut: 1976, modell: 'amtlich', stil: 'bueroband', farbe: '#C5CCD2', zielHoehe: 100},
	{id: 'onefortywest', name: 'One Forty West', art: 'hochhaus', x: -2193, z: 884, hoehe: 145, gebaut: 2021, modell: 'eigen', stil: 'grandtower', farbe: '#D2D0CA', zielHoehe: 90},
	{id: 'senckenbergturm', name: 'Senckenberg-Turm', art: 'hochhaus', x: -2239, z: 917, hoehe: 106, gebaut: 2022, modell: 'eigen', stil: 'opernturm', farbe: '#CFC7B8', zielHoehe: 65},
	{id: 'thespin', name: 'The Spin', art: 'hochhaus', x: -1950, z: -57, hoehe: 128, gebaut: 2023, modell: 'eigen', stil: 'one', farbe: '#A9B0B5', zielHoehe: 80},
	{id: 'eden', name: 'Eden', art: 'hochhaus', x: -2047, z: -57, hoehe: 98, gebaut: 2022, modell: 'eigen', stil: 'neubau', farbe: '#D8D6CE', zielHoehe: 60},
	{id: 'messetorhaus', name: 'Messe-Torhaus', art: 'hochhaus', x: -2801, z: 390, hoehe: 117, gebaut: 1984, modell: 'amtlich', stil: 'glas', farbe: '#9AA7B2', zielHoehe: 70},
	{id: 'parktower', name: 'Park Tower', art: 'hochhaus', x: -826, z: 990, hoehe: 115, gebaut: 1972, modell: 'amtlich', stil: 'taunusturm', farbe: '#CFC9BD', zielHoehe: 70},
	{id: 'westhafentower', name: 'Westhafen Tower', art: 'hochhaus', x: -1278, z: -768, hoehe: 112, gebaut: 2003, modell: 'amtlich', stil: 'gallileo', farbe: '#7FA69C', zielHoehe: 60},
	{id: 'ibc', name: 'IBC', art: 'hochhaus', x: -2840, z: 735, hoehe: 112, gebaut: 2003, modell: 'amtlich', stil: 'buero', farbe: '#B5A48C', zielHoehe: 70},
	{id: 'winx', name: 'WINX', art: 'hochhaus', x: -428, z: 36, hoehe: 110, gebaut: 2018, modell: 'amtlich', stil: 'marienturm', farbe: '#A9A296', zielHoehe: 70},
	{id: 'globaltower', name: 'Global Tower', art: 'hochhaus', x: -606, z: 303, hoehe: 109, gebaut: 1974, modell: 'amtlich', stil: 'bueroband', farbe: '#5E636A', zielHoehe: 70},
	{id: 'mainplaza', name: 'Main Plaza', art: 'hochhaus', x: 961, z: -230, hoehe: 88, gebaut: 2001, modell: 'amtlich', stil: 'henninger', farbe: '#A9553F', zielHoehe: 55},
	{id: 'henninger', name: 'Neuer Henninger Turm', art: 'turm', x: 815, z: -1240, hoehe: 140, gebaut: 2017, modell: 'amtlich', stil: 'henninger', farbe: '#D9D6CD', zielHoehe: 110},
	{id: 'europaturm', name: 'Europaturm', art: 'turm', x: -1982, z: 3005, hoehe: 227, spitze: 337.5, gebaut: 1979, modell: 'eigen', zielHoehe: 200},
	/* ---- Brücken ---- */
	{id: 'eisernerSteg', name: 'Eiserner Steg', art: 'bruecke', x: -6, z: -19, hoehe: 8, spitze: 18, gebaut: 1868, modell: 'eigen', zielHoehe: 12},
	{id: 'alteBruecke', name: 'Alte Brücke', art: 'bruecke', x: 396, z: 20, hoehe: 9, gebaut: 1926, modell: 'eigen', zielHoehe: 9},
	{id: 'untermainbruecke', name: 'Untermainbrücke', art: 'bruecke', x: -392, z: -190, hoehe: 8, gebaut: 1874, modell: 'eigen', zielHoehe: 8},
	{id: 'holbeinsteg', name: 'Holbeinsteg', art: 'bruecke', x: -700, z: -418, hoehe: 7, spitze: 35, gebaut: 1990, modell: 'eigen', zielHoehe: 14},
	{id: 'friedensbruecke', name: 'Friedensbrücke', art: 'bruecke', x: -1125, z: -780, hoehe: 8, gebaut: 1951, modell: 'eigen', zielHoehe: 8},
	{id: 'ignatzBubisBruecke', name: 'Ignatz-Bubis-Brücke', art: 'bruecke', x: 750, z: -35, hoehe: 8, gebaut: 1878, modell: 'eigen', zielHoehe: 8},
	{id: 'floesserbruecke', name: 'Flößerbrücke', art: 'bruecke', x: 896, z: -48, hoehe: 9, spitze: 29, hochpunkt: [888, -24], gebaut: 1986, modell: 'eigen', zielHoehe: 18},
	{id: 'deutschherrnbruecke', name: 'Deutschherrnbrücke', art: 'bruecke', x: 1655, z: -150, hoehe: 14, spitze: 36, gebaut: 1913, modell: 'eigen', zielHoehe: 20},
	/* ---- Altstadt und Innenstadt ---- */
	{id: 'roemer', name: 'Römer', art: 'altstadt', x: -34, z: 252, hoehe: 24, gebaut: 1405, modell: 'eigen', zielHoehe: 18},
	{id: 'roemerberg', name: 'Römerberg', art: 'platz', x: -4, z: 240, hoehe: 0, gebaut: 1200, modell: 'zone', zielHoehe: 8},
	{id: 'dom', name: 'Kaiserdom St. Bartholomäus', art: 'altstadt', x: 200, z: 270, hoehe: 95, gebaut: 1415, modell: 'eigen', stil: 'kirche', farbe: '#B98472', flut: 0.4, zielHoehe: 60},
	{id: 'nikolaikirche', name: 'Alte Nikolaikirche', art: 'altstadt', x: 9, z: 194, hoehe: 47, gebaut: 1290, modell: 'amtlich', stil: 'kirche', farbe: '#E2D8C6', flut: 0.7, zielHoehe: 22},
	{id: 'paulskirche', name: 'Paulskirche', art: 'altstadt', x: -101, z: 328, hoehe: 58, gebaut: 1833, modell: 'amtlich', stil: 'oper', farbe: '#BC8672', flut: 0.55, zielHoehe: 28},
	{id: 'neueAltstadt', name: 'Neue Altstadt', art: 'altstadt', x: 60, z: 260, hoehe: 22, gebaut: 2018, modell: 'zone', zielHoehe: 16},
	{id: 'alteOper', name: 'Alte Oper', art: 'kultur', x: -725, z: 883, hoehe: 37, gebaut: 1880, modell: 'eigen', stil: 'oper', farbe: '#D8C3A2', flut: 0.6, zielHoehe: 24},
	{id: 'hauptwache', name: 'Hauptwache', art: 'platz', x: -245, z: 604, hoehe: 14, gebaut: 1730, modell: 'eigen', stil: 'altstadt', farbe: '#DCC8A6', flut: 0.7, zielHoehe: 12},
	{id: 'konstablerwache', name: 'Konstablerwache', art: 'platz', x: 320, z: 725, hoehe: 0, gebaut: 1886, modell: 'zone', zielHoehe: 10},
	{id: 'zeil', name: 'Zeil', art: 'platz', x: 60, z: 695, hoehe: 0, gebaut: 1330, modell: 'zone', zielHoehe: 12},
	{id: 'myzeil', name: 'MyZeil', art: 'kultur', x: -38, z: 685, hoehe: 40, gebaut: 2009, modell: 'eigen', zielHoehe: 20},
	{id: 'hauptbahnhof', name: 'Hauptbahnhof', art: 'verkehr', x: -1345, z: -130, hoehe: 33, gebaut: 1888, modell: 'eigen', stil: 'bahnhof', farbe: '#CDB694', flut: 0.6, zielHoehe: 20},
	{id: 'museumsufer', name: 'Museumsufer', art: 'kultur', x: -420, z: -330, hoehe: 0, gebaut: 1984, modell: 'zone', zielHoehe: 12},
	{id: 'sachsenhausen', name: 'Alt-Sachsenhausen', art: 'altstadt', x: 330, z: -220, hoehe: 0, gebaut: 1200, modell: 'zone', zielHoehe: 12},
	{id: 'dreikoenigskirche', name: 'Dreikönigskirche', art: 'altstadt', x: 190, z: -118, hoehe: 81, gebaut: 1881, modell: 'amtlich', stil: 'kirche', farbe: '#B07C6A', flut: 0.45, zielHoehe: 40},
	{id: 'katharinenkirche', name: 'Katharinenkirche', art: 'altstadt', x: -189, z: 559, hoehe: 54, gebaut: 1681, modell: 'eigen', stil: 'kirche', farbe: '#C9A48E', flut: 0.6, zielHoehe: 28},
	{id: 'leonhardskirche', name: 'Leonhardskirche', art: 'altstadt', x: -150, z: 76, hoehe: 30, gebaut: 1219, modell: 'amtlich', stil: 'kirche', farbe: '#C98E78', flut: 0.6, zielHoehe: 18},
	{id: 'markthalle', name: 'Großmarkthalle', art: 'kultur', x: 1535, z: 160, hoehe: 36, gebaut: 1928, modell: 'eigen', zielHoehe: 18},
	{id: 'portikus', name: 'Portikus (Maininsel)', art: 'kultur', x: 366, z: -28, hoehe: 24, gebaut: 2006, modell: 'amtlich', stil: 'backstein', farbe: '#A5432F', flut: 0.2, zielHoehe: 16},
] as const satisfies readonly Landmarke[];

export type LandmarkId = (typeof LANDMARKEN)[number]['id'];
export const landmarke = (id: LandmarkId): Landmarke => LANDMARKEN.find((l) => l.id === id) as Landmarke;
/** Kameraziel (Weltpunkt) einer Landmarke. */
export const ziel = (id: LandmarkId, hoehe?: number): V3 => {
	const l = landmarke(id);
	return [l.x, hoehe ?? l.zielHoehe ?? 10, l.z];
};
/** Spitze einer Landmarke (für Beschriftungen). */
export const spitze = (id: LandmarkId): V3 => {
	const l = landmarke(id);
	const [x, z] = l.hochpunkt ?? [l.x, l.z];
	return [x, 5.6 + (l.spitze ?? l.hoehe) + 6, z];
};
/** Landmarken, die im Jahr `jahr` noch nicht (oder nicht mehr) standen – für historische Folgen. */
export const nichtIm = (jahr: number): LandmarkId[] => LANDMARKEN.filter((l) => l.gebaut > jahr || ('abriss' in l && (l as Landmarke).abriss !== undefined && ((l as Landmarke).abriss as number) <= jahr)).map((l) => l.id);
