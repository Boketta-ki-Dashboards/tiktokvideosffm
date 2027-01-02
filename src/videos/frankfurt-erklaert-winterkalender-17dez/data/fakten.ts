/**
 * #37 „Frankfurts Winterkalender 2026“ – EINZIGE Datenquelle für Szenen, Titelbild, Kalenderübersicht (PNG) und Tests.
 * Belege mit Abrufzeit und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-winterkalender-17dez/sources.md.
 * Grundsatz: nur Angaben der Veranstalter/Stadt; Marktende (22.12.) ≠ Laufzeit der Projektion (bis 24.12.); Zeitraum 27.–30.12. ist
 * UNSER Besuchsvorschlag, keine Veranstaltungsdauer; keine Preise, keine Platz-/Ticketgarantie, kein Originalton.
 */

export const STAND = 'Recherchestand 17.12.2026, 16:45 Uhr';
export const STAND_KURZ = 'Stand 17.12.2026';

/** Vier Kalenderblätter (zeitliche Reihenfolge = Reihenfolge im Video). */
export type TippId = 'markt' | 'gelaeut' | 'dff' | 'winterlichter';
export const TIPPS: {id: TippId; datum: string; datumLang: string; titel: string; ort: string; zusatz: string; farbe: string}[] = [
	{id: 'markt', datum: 'BIS 22.12.', datumLang: 'bis Di 22. Dezember', titel: 'Weihnachtsmarkt + Adventskalender', ort: 'Römerberg · Mainkai', zusatz: 'Projektion bis 24.12.', farbe: '#FFC86A'},
	{id: 'gelaeut', datum: '24.12.', datumLang: 'Do 24. Dezember', titel: 'Großes Stadtgeläute', ort: 'Innenstadtkirchen', zusatz: '17:00–17:30 Uhr', farbe: '#FFE3A6'},
	{id: 'dff', datum: '25.–26.12.', datumLang: '1. und 2. Weihnachtsfeiertag', titel: 'DFF – Ausstellungen', ort: 'Museumsufer', zusatz: '11–18 Uhr', farbe: '#9EC2F0'},
	{id: 'winterlichter', datum: '27.–30.12.', datumLang: 'unser Besuchstipp', titel: 'Winterlichter', ort: 'Palmengarten', zusatz: 'Lichter 17–21 Uhr', farbe: '#7FE0C0'},
];

/** Frankfurter Weihnachtsmarkt – Tourismus+Congress GmbH, Pressemitteilung 12.11.2026. */
export const MARKT = {
	ende: '22.12.',
	endeLang: 'BIS 22. DEZEMBER',
	wochentag: 'DIENSTAG',
	name: 'Frankfurter Weihnachtsmarkt',
	zeitraum: '23.11. – 22.12.2026',
	oeffnung: [
		{tage: 'Mo–Sa', zeit: '10–21 Uhr'},
		{tage: 'So', zeit: '11–21 Uhr'},
	],
	staende: 'rund 250 Stände',
	gebiet: 'Roßmarkt bis Mainkai',
	quelle: 'Tourismus+Congress GmbH Frankfurt, 12.11.2026',
} as const;

/** Adventskalender als Lichtprojektion – Frankfurt Tourismus, Meldung 27.11.2026 + Programm. */
export const KALENDER = {
	ort: 'Historisches Museum',
	fassade: 'mainseitige Fassade',
	zeiten: ['17:05', '18:05', '19:05', '20:05', '21:05'] as const,
	stuendlich: 'STÜNDLICH EIN NEUES TÜRCHEN',
	laufzeit: '1.–24.12.',
	bis: 'ADVENTSKALENDER BIS 24.12.',
	projektion: 'Projektion täglich 15:00–21:15 Uhr',
	tuerchen: 24,
	/** heutiges Türchen am Veröffentlichungstag (nur als Kalenderzahl, keine Aussage über den Inhalt). */
	heute: 17,
	quelle: 'Frankfurt Tourismus, Meldung 27.11.2026',
} as const;

/** Großes Stadtgeläute – Programm des Weihnachtsmarkts (Frankfurt Tourismus) + Stadt Frankfurt (Mitteilung 16.12.2026). */
export const GELAEUT = {
	datum: '24. DEZEMBER',
	tag: 'HEILIGABEND',
	von: '17:00',
	bis: '17:30',
	minuten: 30,
	glocken: 50,
	kirchen: 10,
	auftakt: {glocke: 'Bürgerglocke', kirche: 'Paulskirche'},
	finale: {glocke: 'Gloriosa', kirche: 'Kaiserdom', gewicht: 'knapp 12 Tonnen'},
	hoerorte: ['Paulsplatz', 'Eiserner Steg'] as const,
	quelleProgramm: 'Frankfurt Tourismus, Programm Weihnachtsmarkt 2026',
	quelleStadt: 'Stadt Frankfurt, Pressemitteilung 16.12.2026 (frankfurt.de nicht abrufbar; wiedergegeben von t-online, 16.12.2026, 16:01 Uhr)',
	/** Weitere beliebte Hörorte laut t-online 16.12.2026 (dieselben fünf nannte die Stadt 2022/2023). */
	weitereHoerorte: ['Römerberg', 'Liebfrauenberg', 'Hauptwache'] as const,
} as const;

/**
 * Beteiligte Kirchen mit Glockenzahl laut Programm des Weihnachtsmarkts (Summe = 50, Test) und Lage (OpenStreetMap/Nominatim, gerundet).
 * Die Reihenfolge ist KEINE Läutreihenfolge – nur Bürgerglocke (Auftakt) und Gloriosa (Abschluss) sind belegt.
 */
export const KIRCHEN: {id: string; name: string; kurz: string; glocken: number; at: [number, number]}[] = [
	{id: 'dom', name: 'Kaiserdom St. Bartholomäus', kurz: 'KAISERDOM', glocken: 9, at: [50.11067, 8.68534]},
	{id: 'katharinen', name: 'St. Katharinenkirche', kurz: 'KATHARINEN', glocken: 4, at: [50.11319, 8.67937]},
	{id: 'paul', name: 'Paulskirche', kurz: 'PAULSKIRCHE', glocken: 6, at: [50.11117, 8.68076]},
	{id: 'peter', name: 'Peterskirche', kurz: 'PETERS', glocken: 4, at: [50.1175, 8.68379]},
	{id: 'dreikoenig', name: 'Dreikönigskirche', kurz: 'DREIKÖNIG', glocken: 5, at: [50.10723, 8.68505]},
	{id: 'liebfrauen', name: 'Liebfrauenkirche', kurz: 'LIEBFRAUEN', glocken: 5, at: [50.11304, 8.6814]},
	{id: 'leonhard', name: 'St. Leonhardskirche', kurz: 'LEONHARD', glocken: 6, at: [50.10891, 8.68015]},
	{id: 'nikolai', name: 'Alte Nikolaikirche', kurz: 'NIKOLAI', glocken: 4, at: [50.10997, 8.68236]},
	{id: 'dominikaner', name: 'Dominikanerkloster', kurz: 'DOMINIKANER', glocken: 3, at: [50.1121, 8.68685]},
	{id: 'karmeliter', name: 'Karmeliterkloster', kurz: 'KARMELITER', glocken: 4, at: [50.10913, 8.67811]},
];

/** Zwei mögliche Hörorte laut Stadt (OpenStreetMap/Nominatim). Keine Aussage über „beste Akustik“. */
export const HOERORTE: {id: string; name: string; at: [number, number]}[] = [
	{id: 'paulsplatz', name: 'PAULSPLATZ', at: [50.11116, 8.6815]},
	{id: 'steg', name: 'EISERNER STEG', at: [50.10808, 8.68213]},
];

/** DFF – Öffnungszeiten der Ausstellungen an den Feiertagen (dff.film, Öffnungszeiten, Abruf 17.12.2026). */
export const DFF = {
	name: 'DFF',
	lang: 'Deutsches Filminstitut & Filmmuseum',
	ort: 'Museumsufer · Schaumainkai',
	tage: '25. & 26. DEZEMBER',
	feiertage: '1. & 2. Weihnachtsfeiertag',
	bereich: 'AUSSTELLUNGEN',
	zeit: '11:00–18:00 UHR',
	geschlossen: '24. & 31.12. geschlossen',
	hinweis: 'Öffnungszeiten der Ausstellungen – nicht das Kinoprogramm',
	quelle: 'DFF, Öffnungszeiten an den Feiertagen 2026',
} as const;

/** Winterlichter im Palmengarten – FAQ Winterlichter 2026/27 (PDF) + Palmengarten-Seite. */
export const WINTERLICHTER = {
	name: 'WINTERLICHTER',
	ort: 'Palmengarten',
	tipp: '27.–30. DEZEMBER',
	tippLabel: 'UNSER BESUCHSTIPP',
	saison: '05.12.2026 – 10.01.2027',
	saisonKurz: 'Laufzeit bis 10.01.2027',
	zeiten: [
		{zeit: '16:00', text: 'ERSTER EINLASS'},
		{zeit: '17–21', text: 'WINTERLICHTER'},
		{zeit: '20:00', text: 'LETZTER EINLASS'},
	] as const,
	geschlossen: '24. & 31.12. GESCHLOSSEN',
	tickets: 'Tickets mit Zeitfenster, Kontingent begrenzt',
	/** Einlass-Zeitfenster laut FAQ (Stunden als Dezimalzahl, 17.5 = 17:30). */
	einlassFenster: [
		{von: 16, bis: 17, text: '16–17 Uhr'},
		{von: 17.5, bis: 18.5, text: '17:30–18:30 Uhr'},
		{von: 19, bis: 20, text: '19–20 Uhr'},
	] as const,
	quelle: 'Palmengarten – Winterlichter 2026/27 (FAQ)',
} as const;

/** Zusammenfassung (Szene F + Kalenderübersicht). */
export const UEBERSICHT = {
	titel: 'FRANKFURTS WINTERKALENDER 2026',
	komplett: 'DER KALENDER IST KOMPLETT',
} as const;
