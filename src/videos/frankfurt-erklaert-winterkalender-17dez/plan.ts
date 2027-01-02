import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #37 „Frankfurts Winterkalender 2026“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) – Reise durch einen räumlichen
 * Kalender: Skyline → Mainkai → Altstadt/Geläut → Museumsufer → Palmengarten → Skyline.
 * 1 Titelbild über dem winterlichen Main → vier Kalenderblätter „FRANKFURT 2026 – DAS KANNST DU NOCH MACHEN“ [einstieg]
 * 2 Mainkai mit Weihnachtsmarkt, „BIS 22. DEZEMBER“ (Dienstag) [markt]
 * 3 Mainseitige Museumsfassade: Projektion als Illustration, Zeitreihe 17:05 → 21:05, „Adventskalender bis 24.12.“ [museum]
 * 4 Heiligabend: 3D-Datum, Uhr 17:00–17:30 → Kirchenkarte mit 10 Kirchen/50 Glocken, „30 MINUTEN“ [gelaeut]
 * 5 Panorama Paulskirche (AUFTAKT: BÜRGERGLOCKE) → Kaiserdom (FINALE: GLORIOSA) mit Schallringen [kirchen]
 * 6 Karte: zwei mögliche Hörorte Paulsplatz · Eiserner Steg [hoerorte]
 * 7 Flug über den Main zum Museumsufer: Filmmuseum, Filmstreifen, „AUSSTELLUNGEN 11:00–18:00 UHR“ [dff]
 * 8 Lichterweg im Palmengarten: „27.–30. DEZEMBER · UNSER BESUCHSTIPP“, Zeitleiste 16 → 21 Uhr mit drei Einlass-Zeitfenstern [winterlichter]
 * 9 Kalender komplett über der Skyline (24./31.12. geschlossen) → Kommentarfrage [fazit] → Abo-Aufruf [outro]
 */
export const WINTER_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'markt', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'museum', segmentIds: ['b2', 'b3'], transitionInFrames: 8},
	{id: 'gelaeut', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'kirchen', segmentIds: ['c3'], transitionInFrames: 8},
	{id: 'hoerorte', segmentIds: ['c4'], transitionInFrames: 8},
	{id: 'dff', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'winterlichter', segmentIds: ['e1', 'e2', 'e3', 'e4'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['e5', 'q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const WINTER_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Jahreswechsel', 'nichts', 'vier', 'Tipps', 'Frankfurt'],
	markt: ['zentrale', 'Weihnachtsmarkt', 'Dienstag', '22.', 'Dezember'],
	museum: ['Extra-Tipp', 'Mainkai', 'Fassade', 'Historischen', 'Museums', 'leuchtenden', 'Adventskalender', '17:05', '21:05', 'stündlich', 'Türchen'],
	gelaeut: ['Heiligabend', 'besonders', '17', '17:30', 'erklingen', '50', 'Glocken', '10', 'Innenstadtkirchen'],
	kirchen: ['Bürgerglocke', 'Paulskirche', 'Anfang', 'Gloriosa', 'Kaiserdom', 'Abschluss'],
	hoerorte: ['Zuhören', 'Beispiel', 'Paulsplatz', 'Eisernen', 'Steg'],
	dff: ['ersten', 'zweiten', 'Weihnachtsfeiertag', 'Ausstellungen', 'DFF', 'Museumsufer', '11', '18', 'geöffnet'],
	winterlichter: ['danach', '27.', '30.', 'Winterlichter', 'Palmengarten', 'leuchten', '17', '21', 'Einlass', '16', 'spätestens', '20', 'Tickets', 'Zeitfenster'],
	fazit: ['Heiligabend', 'Silvester', 'geschlossen', 'Welchen', 'Tipps', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
