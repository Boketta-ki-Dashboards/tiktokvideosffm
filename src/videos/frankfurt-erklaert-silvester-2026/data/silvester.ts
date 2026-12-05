/**
 * EINE Datenquelle für #23 „Silvester – zwei Monate nach Halloween“ (FrankfurtRedNews, Recherchestand 01.12.2026, 12:30 Uhr; Nachkontrolle 13:05 Uhr ohne Änderung).
 * Ton (script.json), Bild (Szenen, Titelbild, Karte) und Test (tests/erklaert-silvester.test.ts) lesen dieselben Werte.
 * Wortlaute: references/frankfurt-erklaert-silvester-2026/wortlaute-2026-12-01.md (Kürzel STADT-PM, DPA, TO-2026, TO-2025, POL-BILANZ,
 * IM-2111, HR-181, ZDF-17/5, HS-99); Belege und „Bewusst NICHT verwendet“: sources.md.
 *
 * Grundsätze:
 * - Die erweiterten Zonen wurden am 29.09.2026 per Allgemeinverfügung festgelegt (Amtsblatt Nr. 40) – VOR Halloween. Nie als Reaktion auf
 *   Halloween darstellen.
 * - Zonenkarte SCHEMATISCH nach der Beschreibung der Stadt (amtliche Kartenanlagen nicht abrufbar); keine Freigabeflächen, kein „außerhalb erlaubt“.
 * - Bilanz 2025/26 = vorläufige Polizeibilanz vom 01.01.2026 (Silvester 2025/26), nicht auf 2026/27 übertragen.
 */

export type LatLon = [number, number];

export const STAND = {date: '01.12.2026', time: '12:30', label: 'Recherchestand 01.12.2026, 12:30 Uhr'} as const;

/** Zeitleiste (Auftrag): 29.09. → 31.10. → 20.11. → 21.11. → 31.12. */
export type TimelineId = 'beschluss' | 'halloween' | 'protest' | 'ankuendigung' | 'silvester';
export const TIMELINE: {id: TimelineId; date: string; title: string; sub: string; src: string}[] = [
	{id: 'beschluss', date: '29.09.', title: 'ZONEN FESTGELEGT', sub: 'Allgemeinverfügung', src: 'STADT-PM'},
	{id: 'halloween', date: '31.10.', title: 'HALLOWEEN', sub: 'Ausschreitungen', src: 'HR-181'},
	{id: 'protest', date: '20.11.', title: 'PROTESTTAG', sub: 'Großeinsatz', src: 'IM-2111'},
	{id: 'ankuendigung', date: '21.11.', title: 'INNENMINISTERIUM', sub: 'Silvester: Großeinsatz', src: 'IM-2111'},
	{id: 'silvester', date: '31.12.', title: 'SILVESTER', sub: '20 bis 6 Uhr', src: 'STADT-PM'},
];

/** Halloween 31.10.2026 – nur offizielle Angaben, kurz und nüchtern. */
export const HALLOWEEN = {
	injured: 181,
	injuredBy: 'laut Innenminister · Innenausschuss 10.11.',
	shopsDamaged: 17,
	shopsLooted: 5,
	shopsBy: 'laut Innenminister/Einsatzleitung · 01.11.',
	suspects: 99,
	suspectsBy: 'laut Polizeipräsident · 18.11.',
} as const;

/** Vorläufige Bilanz Silvester 2025/26 (Polizeipräsidium Frankfurt, POL-F 260101-0001, 01.01.2026, 14:04 Uhr). */
export const BILANZ = {
	by: 'Polizeipräsidium Frankfurt · 01.01.2026',
	title: 'SILVESTER 2025/26 · VORLÄUFIGE BILANZ',
	tiles: [
		{id: 'kraefte', value: 700, prefix: 'über ', display: '700+', label: 'POLIZEIKRÄFTE', note: 'im gesamten Stadtgebiet', word: '700'},
		{id: 'kontrollen', value: 700, prefix: 'ca. ', display: '≈ 700', label: 'KONTROLLEN', note: 'kontrollierte Personen', word: '700'},
		{id: 'platzverweise', value: 200, prefix: 'ca. ', display: '≈ 200', label: 'PLATZVERWEISE', note: 'bis zum Morgen', word: '200'},
		{id: 'festnahmen', value: 73, prefix: '', display: '73', label: 'FESTNAHMEN', note: 'nach damaligem Stand', word: '73'},
	],
	reasons: 'Festnahmen v. a. wegen Schreckschusswaffen, nicht zugelassener Pyrotechnik, Körperverletzung',
	zones2025: 'Verbotszonen damals: Zeil + Eiserner Steg',
} as const;

/** Begründung laut Stadt (STADT-PM). */
export const GRUENDE = [
	{icon: 'users', title: 'GROSSE MENSCHENMENGEN', sub: 'Sicherheitsabstände nicht einhaltbar'},
	{icon: 'flare', title: 'ANGRIFFE MIT PYROTECHNIK', sub: 'auf Polizei, Feuerwehr, Rettungsdienst'},
] as const;

/** Zeitfenster und Verbot (STADT-PM). */
export const REGEL = {
	from: '20:00',
	to: '06:00',
	fromLabel: '31.12., 20 UHR',
	toLabel: '01.01., 6 UHR',
	hours: 10,
	category: 'F2',
	categorySub: 'klassisches Silvesterfeuerwerk',
	examples: ['Raketen', 'Batterien', 'Fontänen', 'Knallkörper'],
	banned: ['VERWENDEN', 'OFFEN BEREITHALTEN'],
	prev: 'Vorjahr am Eisernen Steg: nur bis 3 Uhr',
	prevBy: 't-online, 15.12.2025',
} as const;

/** Zonen: „bisher“ (Silvester 2025/26) und „Erweiterung 2026/27“ – Linien schematisch aus OpenStreetMap-Straßen (`frankfurt-silvester-innenstadt-main.json`). */
export type ZoneKind = 'bisher' | 'neu';
export type ZoneLine = {id: string; kind: ZoneKind; label: string; pts: LatLon[]; width: number};

/** Nördliches Mainufer Holbeinsteg → Alte Brücke (Untermainkai, Mainkai). */
const NORTH_BANK: LatLon[] = [
	[50.10513, 8.67116], [50.10554, 8.67184], [50.10587, 8.67238], [50.10652, 8.67344], [50.107, 8.6744], [50.1074, 8.67539], [50.10759, 8.67595],
	[50.10775, 8.67654], [50.1081, 8.6779], [50.10841, 8.67906], [50.10861, 8.67991], [50.10878, 8.68058], [50.10899, 8.68168], [50.10928, 8.68332],
	[50.10944, 8.6852], [50.10953, 8.68625], [50.10957, 8.68695], [50.10959, 8.68709],
];
/** Südliches Mainufer Holbeinsteg → Alte Brücke (Schaumainkai, Sachsenhäuser Ufer). */
const SOUTH_BANK: LatLon[] = [
	[50.10316, 8.67282], [50.10382, 8.67393], [50.10423, 8.67483], [50.10513, 8.67704], [50.10542, 8.67778], [50.10588, 8.67887], [50.10612, 8.67945],
	[50.10666, 8.6808], [50.10689, 8.68151], [50.10707, 8.68248], [50.1072, 8.68308], [50.10733, 8.68369], [50.10746, 8.68477], [50.10746, 8.68544],
	[50.10738, 8.68634], [50.10725, 8.68703], [50.10719, 8.68776],
];
/** Zeil zwischen Hauptwache und Konstablerwache (Fußgängerzone, schematisch). */
const ZEIL: LatLon[] = [
	[50.1139, 8.6791], [50.11405, 8.6801], [50.11438, 8.68172], [50.11465, 8.68326], [50.11478, 8.68484], [50.11479, 8.68626], [50.1148, 8.6875],
];

export const BRIDGES = {
	holbeinsteg: {name: 'HOLBEINSTEG', pts: [[50.1048, 8.67088], [50.10331, 8.67277]] as LatLon[]},
	untermainbruecke: {name: 'UNTERMAINBRÜCKE', pts: [[50.10738, 8.67587], [50.1056, 8.67761]] as LatLon[]},
	eisernersteg: {name: 'EISERNER STEG', pts: [[50.10882, 8.68187], [50.10729, 8.68241]] as LatLon[]},
	altebruecke: {name: 'ALTE BRÜCKE', pts: [[50.10948, 8.68771], [50.10734, 8.68776]] as LatLon[]},
} as const;

export const ZONES: ZoneLine[] = [
	{id: 'zeil', kind: 'bisher', label: 'ZEIL', pts: ZEIL, width: 90},
	{id: 'eisernersteg', kind: 'bisher', label: 'EISERNER STEG', pts: BRIDGES.eisernersteg.pts, width: 46},
	{id: 'nordufer', kind: 'neu', label: 'NÖRDLICHES MAINUFER', pts: NORTH_BANK, width: 70},
	{id: 'suedufer', kind: 'neu', label: 'SÜDLICHES MAINUFER', pts: SOUTH_BANK, width: 70},
	{id: 'holbeinsteg', kind: 'neu', label: 'HOLBEINSTEG', pts: BRIDGES.holbeinsteg.pts, width: 40},
	{id: 'untermainbruecke', kind: 'neu', label: 'UNTERMAINBRÜCKE', pts: BRIDGES.untermainbruecke.pts, width: 46},
	{id: 'altebruecke', kind: 'neu', label: 'ALTE BRÜCKE', pts: BRIDGES.altebruecke.pts, width: 46},
];

/** Plätze (Bodenkreise) – laut Stadt ausdrücklich Teil der Zeil-Zone. */
export const SQUARES: {id: string; label: string; at: LatLon}[] = [
	{id: 'hauptwache', label: 'HAUPTWACHE', at: [50.11372, 8.67895]},
	{id: 'konstablerwache', label: 'KONSTABLERWACHE', at: [50.1144, 8.6868]},
];

/** Orientierungspunkte (ohne Zonenbezug). */
export const LANDMARKS: {id: string; label: string; at: LatLon}[] = [
	{id: 'roemer', label: 'RÖMERBERG', at: [50.1104, 8.6819]},
];

export const LEGEND = {bisher: 'Bisheriger Verbotsbereich', neu: 'Erweiterung 2026/27'} as const;
export const MAP_NOTE = 'SCHEMATISCH nach Beschreibung der Stadt · maßgeblich sind die offiziellen Karten der Stadt';
export const MAP_CREDIT = 'Karte: © OpenStreetMap-Mitwirkende';

/** Vorher / nachher (Tabelle in sources.md). */
export const VORHER_NACHHER = {
	bisher: ['Zeil, Hauptwache, Konstablerwache', 'Eiserner Steg (bis 3 Uhr)'],
	neu: ['Beide Mainufer Holbeinsteg – Alte Brücke', 'Holbeinsteg, Untermainbrücke, Eiserner Steg, Alte Brücke', 'Zeil, Hauptwache, Konstablerwache wie bisher'],
} as const;

/** Maßnahmen – nur allgemein (keine Positionen, keine Kräftezahl). */
export const MASSNAHMEN = [
	{id: 'kontrollen', icon: 'shield', title: 'VERSTÄRKTE KONTROLLEN', sub: 'Landes- und Stadtpolizei · laut Stadt', kind: 'ANGEKÜNDIGT'},
	{id: 'grosseinsatz', icon: 'alert', title: 'ERNEUT GROSSEINSATZ', sub: 'laut Innenministerium · 21.11.', kind: 'ANGEKÜNDIGT'},
	{id: 'sperrungen', icon: 'route', title: 'SPERRUNGEN AM MAIN', sub: 'nördlich und südlich · laut Stadt', kind: 'ANGEKÜNDIGT'},
] as const;
export const OEPNV = {title: 'BUS UND BAHN EMPFOHLEN', sub: 'Bereich weiträumig umfahren · laut Stadt'} as const;
export const KRAEFTE_OFFEN = 'Zahl der Einsatzkräfte für Silvester: noch nicht veröffentlicht';

/** Status-Übersicht (Ausblick). */
export const STATUS = {
	bestaetigt: ['Zonen + Zeiten (Allgemeinverfügung 29.09.)', 'F2: Verwenden + Bereithalten verboten', 'Mehr Kontrollen + Großeinsatz angekündigt'],
	offen: ['Zahl der Einsatzkräfte', 'Wie voll es wird', 'Wie die Nacht verläuft'],
} as const;
