import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #44 (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) – „FRANKFURT: 800 JAHRE IN EINER WELT“:
 * Skyline mit begehbarer 800 → Aktenlager → Halle öffnet sich → 270° → Mittelalter → Hochhäuser → Flughafen → Stadion → Techno → Zeitring → 18.000 →
 * Kalender → Gutleutviertel → Skyline.
 */
export const WOW_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1'], minSeconds: 1},
	{id: 'archiv', segmentIds: ['b1'], transitionInFrames: 4},
	{id: 'halle', segmentIds: ['b2'], transitionInFrames: 4},
	{id: 'grad', segmentIds: ['c1', 'c2'], transitionInFrames: 6},
	{id: 'mittelalter', segmentIds: ['d1'], transitionInFrames: 9},
	{id: 'finanzen', segmentIds: ['d2'], transitionInFrames: 9},
	{id: 'flughafen', segmentIds: ['e1'], transitionInFrames: 9},
	{id: 'stadion', segmentIds: ['e2'], transitionInFrames: 8},
	{id: 'techno', segmentIds: ['e3'], transitionInFrames: 8},
	{id: 'dauer', segmentIds: ['f1', 'f2'], transitionInFrames: 9},
	{id: 'besucher', segmentIds: ['f3'], transitionInFrames: 6},
	{id: 'kalender', segmentIds: ['g1', 'g2'], transitionInFrames: 8},
	{id: 'besuch', segmentIds: ['h1', 'h2'], transitionInFrames: 9},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Zahlen, Maße und Daten stehen mit geschütztem Leerzeichen als EINE Untertitel-Einheit im Skript. */
export const WORT = {jahre: '800\u00A0Jahre', flaeche: '1.200\u00A0Quadratmetern', grad: '270\u00A0Grad', minuten: '20\u00A0Minuten', menschen: '18.000\u00A0Menschen', datum: '12.\u00A0Januar\u00A02027'} as const;

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const WOW_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Wusstest', 'Bankarchiv', WORT.jahre, 'Stadtgeschichte'],
	archiv: ['Gutleutviertel', 'Gutleutstraße', 'Dresdner', 'früher', 'Akten'],
	halle: ['Heute', 'Ausstellung', 'City', 'WOW'],
	grad: [WORT.flaeche, 'umgeben', 'Meter', 'Projektionen', WORT.grad, 'Dazu', 'Stationen', 'Stadtgeschichte'],
	mittelalter: ['Reise', 'mittelalterliche', 'Handel', 'Messen'],
	finanzen: ['weiter', 'modernen', 'Finanzmetropole'],
	flughafen: ['Auch', 'Flughafen', 'gehört'],
	stadion: ['Genauso', 'Geschichte', 'Eintracht'],
	techno: ['sogar', 'Frankfurter', 'Techno-Kultur'],
	dauer: ['gesamten', 'Stunde', 'Hauptshow', WORT.minuten],
	besucher: ['Über', WORT.menschen, 'Frankfurt'],
	kalender: ['Eigentlich', 'Jahresende', 'Jetzt', WORT.datum, 'verlängert'],
	besuch: ['Tickets', 'Zeitfenster', 'Anbieter', 'Fever', 'warm', 'Gebäude'],
	frage: ['Welche', 'Zeit', 'erleben', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
