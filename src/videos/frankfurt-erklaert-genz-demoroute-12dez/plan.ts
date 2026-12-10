import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“ (Informationsteil ≈ 65 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * 1 Titelbild → Skyline, Quellenkarte „EIGENE ANFRAGE“ [einstieg]
 * 2 Messeturm · Festhalle · Maritim (Illustration), Zeitmodule 14:00 / ca. 14:30 [auftakt]
 * 3 2,5D-Stadtkarte: Messe → Friedrich-Ebert-Anlage → Platz der Republik → Mainzer Landstraße → Alte Oper (Wahrzeichen, kein Halt) [route1]
 * 4 Reuterweg → Grüneburgweg → Eschenheimer Tor (Turm) → Bleichstraße → Friedberger Landstraße → Friedberger Platz, Gesamtroute [route2]
 * 5 Friedberger Platz: Abschlusskundgebung, Programm laut Veranstalter (symbolisch) [platz]
 * 6 Quelle + Dank: Informationen aus erster Hand, keine Behördenbestätigung [quelle] → Kommentarfrage + Abo-Aufruf [outro].
 */
export const ROUTE_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'auftakt', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'route1', segmentIds: ['c1', 'c2', 'c3'], transitionInFrames: 8},
	{id: 'route2', segmentIds: ['d1', 'd1b', 'd2'], transitionInFrames: 6},
	{id: 'platz', segmentIds: ['e1', 'e2', 'e3'], transitionInFrames: 8},
	{id: 'quelle', segmentIds: ['f1', 'f2', 'f3'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const ROUTE_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Demoroute', 'Samstag', '12.', 'Dezember', 'steht', 'Veranstaltungsleitung', 'Gen', 'direkte', 'Anfrage', 'geschrieben'],
	auftakt: ['Los', 'Veranstaltungsleitung', '14', 'Uhr', 'Auftaktkundgebung', 'Messeturm', 'Vorplatz', 'Festhalle', 'Maritim', 'Gegen', '14:30', 'Demonstrationszug', 'starten'],
	route1: ['Route', 'Friedrich-Ebert-Anlage', 'Platz', 'Republik', 'Mainzer', 'Landstraße', 'Von', 'Alten', 'Oper', 'Zwischenstraßen', 'genannt', 'Verlauf', 'schematisch'],
	route2: ['Danach', 'Reuterweg', 'Grüneburgweg', 'Eschenheimer', 'Tor', 'mittelalterliche', 'Turm', 'Dann', 'Bleichstraße', 'Friedberger', 'Landstraße', 'Platz'],
	platz: ['Dort', 'Abschlusskundgebung', 'geplant', 'Musik', '18:30', 'Musikact', 'Gordie', 'angekündigt', 'Außerdem', 'Weihnachtsmann', 'Sticker'],
	quelle: ['Wichtig', 'Angaben', 'direkt', 'Anmelderin', 'zusätzliche', 'Bestätigung', 'Behörden', 'bislang', 'Vielen', 'Dank', 'Auskunft'],
	outro: ['Sollen', 'Samstag', 'Entwicklungen', 'Laufenden', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
