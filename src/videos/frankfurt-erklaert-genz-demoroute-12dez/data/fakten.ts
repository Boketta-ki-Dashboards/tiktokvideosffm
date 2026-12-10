/**
 * EINE Datenquelle für #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“ (FrankfurtRedNews, produziert 10.12.2026).
 * Ton (script.json), Bild (Szenen, Titelbild, Infografik) und Test (tests/erklaert-genz-demoroute.test.ts) lesen dieselben Werte.
 * Belege, Abrufzeiten und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-genz-demoroute-12dez/sources.md.
 *
 * Grundsätze:
 * - Primärquelle ist die schriftliche Auskunft der Veranstaltungsleitung und Anmelderin auf unsere eigene Anfrage (privater Chat,
 *   Nutzung von Route, Zeiten und Programm sowie Nennung ausdrücklich erlaubt). Der Chat selbst wird NICHT gezeigt, nicht
 *   nachgebaut und nicht im Repository abgelegt.
 * - Alles steht „laut Veranstaltungsleitung“. Eine Bestätigung von Polizei oder Stadt liegt uns nicht vor – das heißt NICHT,
 *   dass die Versammlung nicht angemeldet wäre.
 * - Keine Teilnehmerzahlen, keine Ankunftszeit am Friedberger Platz, kein offizielles Ende („Musik bis 18:30 Uhr“ ≠ Versammlungsende),
 *   kein Aufruf zur Teilnahme, keine Bezüge zu Generation Aufbruch, Halloween oder früheren Treffpunkten.
 * - Zwischenstraßen nannte die Veranstaltungsleitung nicht → Verlauf auf der Karte SCHEMATISCH zwischen den genannten Punkten.
 */

export const STAND = {date: '10.12.2026', time: '15:00', label: 'Recherchestand 10.12.2026, 15:00 Uhr', short: 'Stand: 10.12.2026'} as const;

/** Veranstaltung laut Veranstaltungsleitung. */
export const VERANSTALTUNG = {
	gruppe: 'Gen Z FFM',
	datum: 'Samstag, 12. Dezember 2026',
	datumKurz: 'SAMSTAG · 12. DEZEMBER',
	/** Öffentlich freigegebener Benutzername der Ansprechpartnerin (Freigabe des Kanalbetreibers). */
	handle: '@beagegenrechts',
	rolle: 'Veranstaltungsleitung und Anmelderin',
	quelle: 'Direkte Auskunft der Veranstaltungsleitung',
} as const;

/** Zeiten laut Veranstaltungsleitung – „ca.“ bleibt erhalten, keine erfundenen Zwischenzeiten. */
export const ZEITEN = {
	auftakt: {zeit: '14:00 UHR', text: 'Auftaktkundgebung'},
	start: {zeit: 'CA. 14:30 UHR', text: 'Beginn des Demonstrationszugs'},
	musik: {zeit: 'BIS 18:30 UHR', text: 'Musik laut Veranstaltungsleitung'},
} as const;

/** Auftaktort: „Messeturm – Vorplatz Festhalle neben Maritim“ (Auskunft wörtlich, Schreibweise vereinheitlicht). */
export const AUFTAKT = {
	ort: 'MESSETURM',
	detail: 'Vorplatz der Festhalle · neben dem Maritim',
	auskunft: 'Messeturm – Vorplatz Festhalle neben Maritim',
} as const;

type LatLon = readonly [number, number];

/**
 * Genannte Routenpunkte in der Reihenfolge der Auskunft. `at` = Kartenpunkt (Kreuzung aus OpenStreetMap,
 * src/data/maps/frankfurt-innenstadt-nordwest.json; Landmarken nach Lagekoordinaten). `teil` 1 = bis Alte Oper, 2 = ab Reuterweg.
 */
export const ROUTE = [
	{id: 'start', name: 'Messeturm / Festhalle', kurz: 'MESSETURM', at: [50.112, 8.6512] as LatLon, teil: 1, genannt: true},
	{id: 'fea', name: 'Friedrich-Ebert-Anlage', kurz: 'FRIEDRICH-EBERT-ANLAGE', at: [50.1128, 8.6536] as LatLon, teil: 1, genannt: true},
	{id: 'pdr', name: 'Platz der Republik', kurz: 'PLATZ DER REPUBLIK', at: [50.10947, 8.6606] as LatLon, teil: 1, genannt: true},
	{id: 'mainzer', name: 'Mainzer Landstraße', kurz: 'MAINZER LANDSTRASSE', at: [50.11329, 8.66851] as LatLon, teil: 1, genannt: true},
	{id: 'oper', name: 'Alte Oper', kurz: 'ALTE OPER', at: [50.1157, 8.6721] as LatLon, teil: 1, genannt: true},
	{id: 'reuter', name: 'Reuterweg', kurz: 'REUTERWEG', at: [50.12159, 8.6704] as LatLon, teil: 2, genannt: true},
	{id: 'grueneburg', name: 'Grüneburgweg', kurz: 'GRÜNEBURGWEG', at: [50.12093, 8.67573] as LatLon, teil: 2, genannt: true},
	{id: 'tor', name: 'Eschenheimer Tor', kurz: 'ESCHENHEIMER TOR', at: [50.11784, 8.67897] as LatLon, teil: 2, genannt: true},
	{id: 'bleich', name: 'Bleichstraße', kurz: 'BLEICHSTRASSE', at: [50.11788, 8.68821] as LatLon, teil: 2, genannt: true},
	{id: 'friedberger', name: 'Friedberger Landstraße', kurz: 'FRIEDBERGER LANDSTRASSE', at: [50.1207, 8.6898] as LatLon, teil: 2, genannt: true},
	{id: 'ziel', name: 'Friedberger Platz', kurz: 'FRIEDBERGER PLATZ', at: [50.1232, 8.6912] as LatLon, teil: 2, genannt: true},
] as const;

export type RouteId = (typeof ROUTE)[number]['id'];

/** Reihenfolge der Auskunft (Namen wie in der Nachricht, „Eschersheimer Tor“ → Platz Eschenheimer Tor, siehe sources.md). */
export const ROUTE_AUSKUNFT = ['Friedrich-Ebert-Anlage', 'Platz der Republik', 'Mainzer Landstraße', 'Alte Oper', 'Reuterweg', 'Grüneburgweg', 'Eschenheimer Tor', 'Bleichstraße', 'Friedberger Landstraße', 'Friedberger Platz'] as const;

/** Schreibweise in der Auskunft ≠ Kartenname: offen gekennzeichnet. */
export const SCHREIBWEISE = {auskunft: 'Eschersheimer Tor', karte: 'Eschenheimer Tor', hinweis: 'In der Auskunft „Eschersheimer Tor“ – gemeint ist laut Lage der Platz Eschenheimer Tor (eigene Zuordnung)'} as const;

/** Lage der Gebäude am Auftaktort (Kartenorientierung, gerundet). */
export const MESSE_ORTE = {
	messeturm: [50.1122, 8.6528] as LatLon,
	festhalle: [50.1113, 8.6495] as LatLon,
	maritim: [50.1134, 8.6503] as LatLon,
} as const;

/** Wahrzeichen am Weg – nur Orientierung, KEINE Stationen der Demo. */
export const WAHRZEICHEN = {
	oper: {name: 'ALTE OPER', note: 'Wahrzeichen am Weg – kein angekündigter Halt'},
	turm: {name: 'ESCHENHEIMER TURM', note: 'Steht am Eschenheimer Tor – Orientierung, kein Halt'},
} as const;

/** Abschlusskundgebung + Programm laut Veranstaltungsleitung (keine Auftrittszeiten, keine Biografie, kein Porträt). */
export const PROGRAMM = {
	ort: 'FRIEDBERGER PLATZ',
	titel: 'ABSCHLUSSKUNDGEBUNG',
	punkte: [
		{id: 'musik', titel: 'MUSIK BIS 18:30 UHR', sub: 'laut Veranstaltungsleitung · kein offizielles Versammlungsende'},
		{id: 'gordie', titel: 'GORDIE', sub: 'Angekündigter Musikact'},
		{id: 'weihnachtsmann', titel: 'GEN-Z-WEIHNACHTSMANN', sub: 'Stickerverteilung angekündigt'},
	],
} as const;

/** Status der Angaben (immer Textlabel, nie nur Farbe). */
export const STATUS = {
	veranstalter: {label: 'LAUT VERANSTALTUNGSLEITUNG', text: 'Route, Zeiten und Programm'},
	behoerde: {label: 'BEHÖRDENBESTÄTIGUNG', text: 'liegt uns bislang nicht vor'},
	hinweis: 'Fehlende öffentliche Bestätigung heißt nicht „nicht angemeldet“',
} as const;

/** Geprüfte offizielle Stellen (begrenzte Prüfung laut Auftrag, 10.12.2026). */
export const BEHOERDEN_CHECK = [
	{stelle: 'Polizeipräsidium Frankfurt (presseportal.de, Nr. 4970)', ergebnis: 'Meldungen bis Nr. 1525 vom 10.12.2026 durchgesehen – keine Mitteilung zur Versammlung am 12.12.'},
	{stelle: 'Polizei Hessen (polizei.hessen.de/presse)', ergebnis: 'erreichbar, kein Treffer zum 12.12.'},
	{stelle: 'Stadt Frankfurt (frankfurt.de)', ergebnis: 'HTTP 403 (Bot-Schutz) – nicht umgangen'},
	{stelle: 'Websuche (Polizei/Stadt/Medien, 12.12.2026)', ergebnis: 'keine Meldung zu Route oder Verkehr gefunden'},
] as const;
