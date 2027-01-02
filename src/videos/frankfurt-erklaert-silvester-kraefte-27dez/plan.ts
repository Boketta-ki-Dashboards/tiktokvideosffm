import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #46 (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) – „FRANKFURT IN DER SILVESTERNACHT – DIE STADT HINTER DEN FEIERN“:
 * Titel → 490 neben 230 über dem Stadtmodell → wer dahintersteckt → Kalender zurück → 555 über dem Main → Brände und Rettungsdienst → zwei Stunden →
 * Rettungswege und Verbotszonen → Neujahrsmorgen, Kehrmaschine, 44 Tonnen → eigener Müll → offene Bilanz → Skyline im Morgenlicht.
 */
export const SILV_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1'], minSeconds: 1},
	{id: 'vergleich', segmentIds: ['a1', 'a2'], transitionInFrames: 7},
	{id: 'kraefte', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'rueckblick', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'bilanz', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'arten', segmentIds: ['d2', 'd2b'], transitionInFrames: 8},
	{id: 'stunden', segmentIds: ['d3'], transitionInFrames: 8},
	{id: 'service', segmentIds: ['e1'], transitionInFrames: 8},
	{id: 'morgen', segmentIds: ['f1', 'f2'], transitionInFrames: 9},
	{id: 'mitnehmen', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['g2'], transitionInFrames: 9},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

const S = '\u00A0';
/** Zahl und Einheit stehen mit geschütztem Leerzeichen als EINE Untertitel-Einheit im Skript. */
export const WORT = {ehrenamt: `180${S}Ehrenamtliche`, rettung: `120${S}Kräfte`, einsaetze: `555${S}Einsätze`, braende: `166${S}Brände`, zwei: `2${S}Uhr`, brandeinsaetze: `135${S}Brandeinsätze`, tonnen: `44${S}Tonnen`} as const;

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const SILV_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Frankfurt'],
	vergleich: ['490', '230', 'Silvester', 'doppelt', 'Rettungskräfte', 'sonst'],
	kraefte: ['Darunter', WORT.ehrenamt, 'Freiwilligen', WORT.rettung, 'Rettungsdienstes'],
	rueckblick: ['Warum', 'Blick', 'letzte', 'zeigt'],
	bilanz: ['Damals', 'Branddirektion', 'elf', 'Stunden', WORT.einsaetze],
	arten: ['Darunter', WORT.braende, '269', 'Häufig', 'Papierkörbe', 'Müllbehälter', 'Hecken'],
	stunden: ['Mitternacht', WORT.zwei, WORT.brandeinsaetze],
	service: ['Rettungswege', 'beachtet', 'Feuerwerksverbote', 'Zeil', 'Main'],
	morgen: ['Party', 'Arbeit', 'Neujahrstag', WORT.tonnen, 'Müll', 'Innenstadt'],
	mitnehmen: ['Flaschen', 'Verpackungen', 'mit'],
	offen: ['kommende', 'verläuft', 'neuen'],
	frage: ['verbringt', 'Silvester', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
