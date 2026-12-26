/**
 * EINE Datenquelle für #21 (Christmas Edition): Kartenmarker, Marktszenen und Schlussübersicht lesen nur diese Datei
 * (Test: `tests/erklaert-weihnachtsmaerkte.test.ts`). Recherchestand 28.11.2026, 18:45 Uhr – Belege in
 * `references/frankfurt-erklaert-weihnachtsmaerkte/sources.md` (Kürzel in `sources`). Koordinaten aus OpenStreetMap (Nominatim 28.11.2026; Südende Eiserner Steg aus `frankfurt-altstadt-oepnv.json`).
 */

export type MarketId = 'hauptmarkt' | 'hoechst' | 'goetheturm' | 'cityalm' | 'mainzauber' | 'klassikstadt';
/** Laufzeit-Kategorie für die deutliche Unterscheidung im Bild. */
export type RunKind = 'wochenende' | 'advent' | 'jahreswechsel';
export type MarkerKind = 'tree' | 'fachwerk' | 'tower' | 'alm' | 'bridge' | 'car';

export type Market = {
	id: MarketId;
	/** Name im Bild (Hauptzeile) */
	name: string;
	/** Kurzname für Kartenmarker */
	short: string;
	/** obere Textzeile: Stadtteil / Ort */
	district: string;
	address: string;
	lat: number;
	lon: number;
	start: string;
	end: string;
	/** Datumszeile im Bild */
	dates: string;
	run: RunKind;
	/** bestätigte Öffnungszeiten (nur wenn vom Veranstalter belegt), sonst null */
	hours: string[] | null;
	/** Besonderheit (kurze Zusatzzeile) */
	special: string;
	features: string[];
	organizer: string;
	sources: string[];
	stand: string;
	marker: MarkerKind;
	color: string;
};

export const RECHERCHE = {date: '28.11.2026', time: '18:45'} as const;

export const RUN_LABEL: Record<RunKind, string> = {
	wochenende: 'NUR AM 1. ADVENTSWOCHENENDE',
	advent: 'BIS KURZ VOR WEIHNACHTEN',
	jahreswechsel: 'ÜBER DEN JAHRESWECHSEL',
};

export const MARKETS: Market[] = [
	{
		id: 'hauptmarkt',
		name: 'FRANKFURTER WEIHNACHTSMARKT',
		short: 'RÖMERBERG',
		district: 'INNENSTADT · RÖMERBERG BIS MAINKAI',
		address: 'Römerberg, Paulsplatz, Liebfrauenberg, Mainkai, Hauptwache, Roßmarkt, Friedrich-Stoltze-Platz',
		lat: 50.11021,
		lon: 8.68217,
		start: '2026-11-23',
		end: '2026-12-22',
		dates: '23.11.–22.12.2026',
		run: 'advent',
		hours: ['Mo–Sa 10–21 Uhr', 'So 11–21 Uhr'],
		special: 'Rund 250 Stände · Baum „Nikolaus“',
		features: ['rund 250 Stände', 'Weihnachtsbaum Nikolaus (27 m)', 'Kinder-Weihnachtsmarkt am Mainkai', 'Rosa Weihnacht am Friedrich-Stoltze-Platz'],
		organizer: 'Tourismus+Congress GmbH Frankfurt',
		sources: ['TCF-PM', 'TCF-WM', 'FFH'],
		stand: '12.11.2026',
		marker: 'tree',
		color: '#FFD166',
	},
	{
		id: 'hoechst',
		name: 'HÖCHSTER WEIHNACHTSMARKT',
		short: 'HÖCHST',
		district: 'HÖCHST · SCHLOSSPLATZ & JUSTINUSKIRCHPLATZ',
		address: 'Höchster Schlossplatz und Justinuskirchplatz',
		lat: 50.09864,
		lon: 8.54749,
		start: '2026-11-28',
		end: '2026-11-29',
		dates: '28.–29. NOVEMBER',
		run: 'wochenende',
		hours: null,
		special: 'Erstmals mit Kinderweihnachtsmarkt',
		features: ['1. Höchster Kinderweihnachtsmarkt', 'historische Fachwerkkulisse', 'ehrenamtlich organisiert'],
		organizer: 'Vereinsring Höchst am Main',
		sources: ['VR-HOE', 'PRO-HOE'],
		stand: '28.11.2026',
		marker: 'fachwerk',
		color: '#FF9F6E',
	},
	{
		id: 'goetheturm',
		name: 'WEIHNACHTSMARKT AM GOETHETURM',
		short: 'GOETHETURM',
		district: 'SACHSENHAUSEN · AM STADTWALD',
		address: 'Am Goetheturm, Sachsenhäuser Landwehrweg',
		lat: 50.08899,
		lon: 8.71137,
		start: '2026-11-16',
		end: '2026-12-20',
		dates: '16.11.–20.12.',
		run: 'advent',
		hours: ['Mo–Do 16–21 Uhr', 'Fr 16–22 Uhr', 'Sa 13–22 Uhr', 'So 13–21 Uhr'],
		special: 'Mitten am Frankfurter Stadtwald',
		features: ['Kunsthandwerk', 'Kinderkarussell', 'großer Spielpark', 'Lichterketten'],
		organizer: 'Sachsenhäuser Weihnachtsmarkt am Goetheturm',
		sources: ['GOE'],
		stand: '28.11.2026',
		marker: 'tower',
		color: '#9BE38B',
	},
	{
		id: 'cityalm',
		name: 'CITYALM',
		short: 'CITYALM',
		district: 'KONSTABLERWACHE · PARKHAUSDACH',
		address: 'Carl-Theodor-Reiffenstein-Platz 5, Parkhaus Konstabler (Zugang Ebene 5)',
		lat: 50.11395,
		lon: 8.6842,
		start: '2026-11-05',
		end: '2026-12-23',
		dates: '05.11.–23.12.',
		run: 'advent',
		hours: ['Mo–Fr 16–23 Uhr', 'Sa 14–23 Uhr', 'So 14–21 Uhr'],
		special: 'Rooftop-Weihnachtsmarkt',
		features: ['Weihnachtsmarkt über den Dächern', 'Almhütten', 'Blick auf die Skyline'],
		organizer: 'CityAlm (WTG City GmbH)',
		sources: ['ALM'],
		stand: '28.11.2026',
		marker: 'alm',
		color: '#FF6B8B',
	},
	{
		id: 'mainzauber',
		name: 'MAIN WEIHNACHTSZAUBER',
		short: 'EISERNER STEG',
		district: 'SACHSENHÄUSER UFER · ANLEGER EISERNER STEG',
		address: 'Anleger Eiserner Steg, Schaumainkai 5',
		lat: 50.10735,
		lon: 8.68236,
		start: '2026-11-01',
		end: '2027-01-06',
		dates: 'BIS 6. JANUAR 2027',
		run: 'jahreswechsel',
		hours: ['Mo–Fr 16–23 Uhr', 'Sa 14–23 Uhr', 'So 14–21 Uhr'],
		special: 'Am Eisernen Steg · seit 1.11.',
		features: ['direkt am Main', 'Blick auf die Skyline', 'Sachsenhäuser Ufer'],
		organizer: 'main terrasse GmbH',
		sources: ['MAIN'],
		stand: '28.11.2026',
		marker: 'bridge',
		color: '#6FD3FF',
	},
	{
		id: 'klassikstadt',
		name: 'KLASSIKSTADT',
		short: 'KLASSIKSTADT',
		district: 'FECHENHEIM · ORBER STRASSE 4A',
		address: 'Orber Straße 4a',
		lat: 50.13193,
		lon: 8.75513,
		start: '2026-11-28',
		end: '2026-11-29',
		dates: '28.–29. NOVEMBER',
		run: 'wochenende',
		hours: ['Sa 12–20 Uhr', 'So 10–18 Uhr'],
		special: 'Oldtimer & Weihnachtsmarkt · Eintritt frei',
		features: ['Kunsthandwerk', 'Automobiliabörse', 'Plätzchenbackstube', 'Weihnachtsmann', 'So: Mädchenflohmarkt'],
		organizer: 'Klassikstadt',
		sources: ['KS-SA', 'KS-SO', 'KS-KONZ'],
		stand: '28.11.2026',
		marker: 'car',
		color: '#C9A2FF',
	},
];

export const marketById = (id: MarketId): Market => {
	const m = MARKETS.find((x) => x.id === id);
	if (!m) throw new Error(`Markt ${id} fehlt`);
	return m;
};

/** Teilbereiche des großen Weihnachtsmarkts – Reihenfolge wie bei Frankfurt Tourismus („vom WeihnachtsRoßmarkt über die Hauptwache, den Friedrich-Stoltze-Platz … bis hinunter zum Römerberg und den Mainkai“) = Aufleuchten. */
export const MAIN_AREAS: {name: string; lat: number; lon: number}[] = [
	{name: 'Roßmarkt', lat: 50.11229, lon: 8.67668},
	{name: 'Hauptwache', lat: 50.11403, lon: 8.67837},
	{name: 'Friedrich-Stoltze-Platz', lat: 50.11271, lon: 8.67974},
	{name: 'Liebfrauenberg', lat: 50.11271, lon: 8.68171},
	{name: 'Paulsplatz', lat: 50.11116, lon: 8.6815},
	{name: 'Römerberg', lat: 50.11021, lon: 8.68217},
	{name: 'Mainkai', lat: 50.10933, lon: 8.68371},
];

/** Weitere Orte (OSM) für Szenen und Karte. */
export const PLACES = {
	historischesMuseum: {lat: 50.1096, lon: 8.68244},
	nikolaikirche: {lat: 50.10997, lon: 8.68236},
	eisernerSteg: {lat: 50.10808, lon: 8.68213},
	konstablerwache: {lat: 50.11463, lon: 8.68683},
	justinuskirche: {lat: 50.09887, lon: 8.54882},
	altesSchloss: {lat: 50.09828, lon: 8.54709},
	braubachstrasse: {lat: 50.11176, lon: 8.68484},
} as const;

/** Themenveranstaltung – bewusst NICHT Teil der Familien-Übersicht (keine Adresse, kein Marker). */
export const THEMA = {
	name: 'HIGHNACHTSMARKT',
	kind: 'Themenveranstaltung rund um Cannabis',
	dates: '5.–6. DEZEMBER',
	weekend: '2. ADVENTSWOCHENENDE',
	stands: 'laut Eintrag etwa 40 Stände',
	source: 'Termineintrag Deutscher Hanfverband (18.11.2026)',
	inOverview: false,
} as const;

/** Weitere Märkte am 1. Advent (nur Hinweis in der Übersicht, kein Marker; TCF-WM, ABG). */
export const AUCH_AM_WOCHENENDE = ['Finnischer Weihnachtsbasar (Dornbusch)', 'Schwedischer Julmarknad (Preungesheim)'] as const;
