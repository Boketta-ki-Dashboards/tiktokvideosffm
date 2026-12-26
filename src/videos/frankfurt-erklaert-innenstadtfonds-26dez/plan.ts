import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #45 (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) – „FRANKFURTS MITTE GEHÖRT ALLEN“:
 * Alte Brücke mit Kino → sechs Projekte im Stadtmodell → Treffpunkte → Fonds → 58/11/6 → 17.000 € → Hauptwache → Saftladen → Main und Brückenschnitt →
 * Kinderkino → Schaufenster → Buch und Stadterkundung → 2027 → offene Frage → Skyline.
 */
export const FONDS_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1'], minSeconds: 1},
	{id: 'sechs', segmentIds: ['a2'], transitionInFrames: 8},
	{id: 'platz', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'fonds', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'ideen', segmentIds: ['d1', 'd2'], transitionInFrames: 6},
	{id: 'geld', segmentIds: ['d3'], transitionInFrames: 6},
	{id: 'hiphop', segmentIds: ['e1'], transitionInFrames: 7},
	{id: 'saft', segmentIds: ['f1'], transitionInFrames: 7},
	{id: 'bruecke', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'kino', segmentIds: ['g2'], transitionInFrames: 4},
	{id: 'laden', segmentIds: ['h1'], transitionInFrames: 8},
	{id: 'werkstatt', segmentIds: ['i1'], transitionInFrames: 8},
	{id: 'ausblick', segmentIds: ['k1'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['k2'], transitionInFrames: 6},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 9},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Zahl und Einheit stehen mit geschütztem Leerzeichen als EINE Untertitel-Einheit im Skript. */
export const WORT = {ideen: '58\u00A0Vorschläge', geld: '17.000\u00A0Euro', wann: 'Halbjahr\u00A02027'} as const;

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const FONDS_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Mitten', 'Brücke', 'Kino'],
	sechs: ['eine', 'sechs', 'umgesetzt'],
	platz: ['Wo', 'treffen', 'kaufen'],
	fonds: ['erstmals', 'Innenstadtfonds', 'Einzelpersonen', 'Ideen'],
	ideen: [WORT.ideen, 'Elf', 'sechs', 'umgesetzt'],
	geld: ['alle', 'elf', WORT.geld],
	hiphop: ['Hauptwache', 'gemeinsam', 'Hip-Hop'],
	saft: ['Eschenheimer', 'kostenlose', 'Säfte', 'Stand', 'Kinder'],
	bruecke: ['Pfeiler', 'Brücke', 'entstand', 'Kino'],
	kino: ['orangefarbenen', 'Kurzfilme', 'Sprachen'],
	laden: ['Roßmarkt', 'Schaufenster', 'Kunstfläche'],
	werkstatt: ['mobile', 'Buchwerkstatt', 'Stadterkundung'],
	ausblick: ['Weitere', 'Projekte', WORT.wann],
	offen: ['Fonds', 'dauerhaft', 'prüft'],
	frage: ['fehlt', 'Innenstadt', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
