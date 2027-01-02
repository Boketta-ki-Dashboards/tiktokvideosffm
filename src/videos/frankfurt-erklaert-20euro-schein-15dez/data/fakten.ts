/**
 * #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“ – EINE Datenquelle für Ton, Szenen, Titelbild, Infografik und Tests.
 * Belege mit Wortlaut: references/frankfurt-erklaert-20euro-schein-15dez/sources.md, Bildrechte: medienrechte.md.
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Ausgewählter GESTALTUNGSENTWURF ≠ fertiger Geldschein; offizielle Abbildungen nur unverändert und gekennzeichnet.
 * - Kein Datum für den 20-Euro-Schein (die EZB nennt nur „voraussichtlich Anfang der 2030er Jahre“ für die ERSTEN Stückelungen).
 * - „fast 10 Millionen ANTWORTEN“ einer Online-Umfrage (keine Abstimmung); entschieden hat der EZB-Rat.
 * - Bisherige Scheine behalten ihren Wert (Wortlaut EZB) – kein „Umtausch“.
 */

export const STAND = 'Recherchestand 15.12.2026, 11:52 Uhr';
export const STAND_KURZ = 'Stand 15.12.2026';

export const ENTSCHEIDUNG = {
	datum: '14.12.2026',
	wochentag: 'Montag',
	entscheider: 'EZB-Rat',
	entwurf: 'H',
	thema: 'Flüsse und Vögel: Stark durch Vielfalt',
	themaKurz: ['FLÜSSE UND VÖGEL', 'STARK DURCH VIELFALT'] as const,
	atelier: 'Atelier Goppel-Toperngpong',
	sitz: 'Regensburg',
	technik: 'analoge Aquarelle, eingescannt und zu digitalen Collagen komponiert (laut Atelier, hessenschau)',
	urheber: 'EZB, Pressemitteilung vom 14.12.2026',
} as const;

export const AUSWAHL = {
	vorschlaege: 10,
	vorgestellt: 'Juli 2026',
	wettbewerb: 'EU-weiter Designwettbewerb',
	jury: 'unabhängige Jury des Designwettbewerbs',
	onlineAntworten: {text: 'fast 10 Millionen', kurz: 'FAST 10 MIO.', wert: 10_000_000, fast: true},
	repraesentativ: 21_000,
	urheber: 'EZB',
} as const;

export const ZEITPLAN = {
	ersteScheine: 'voraussichtlich Anfang der 2030er-Jahre',
	ersteScheineKurz: 'ANFANG DER 2030ER',
	wert: 'Die Banknoten der vorherigen Serien werden ihren Wert behalten und neben der neuen Serie in Umlauf bleiben.',
	schritte: [
		{id: 'auswahl', kurz: '14.12.2026', titel: 'DESIGN AUSGEWÄHLT', status: 'erledigt', quelle: 'EZB'},
		{id: 'entwicklung', kurz: 'ALS NÄCHSTES', titel: 'SICHERHEITSMERKMALE', status: 'angekuendigt', quelle: 'EZB'},
		{id: 'druck', kurz: 'DANACH', titel: 'DRUCK · AUTOMATEN', status: 'angekuendigt', quelle: 'EZB-FAQ'},
		{id: 'umlauf', kurz: 'ZIEL', titel: 'ERSTE NEUE SCHEINE', status: 'prognose', quelle: 'EZB'},
	],
	keinDatum: 'KEIN DATUM FÜR DEN 20-EURO-SCHEIN GENANNT',
} as const;

export const GROESSE_FARBE = {text: 'GLEICHE GRÖSSEN · GLEICHE HAUPTFARBEN', urheber: 'laut EZB-FAQ', zwanzigerFarbe: 'BLAU'} as const;

/** Motive aller sechs Scheine (Vorderseite · Rückseite) laut hessenschau, gegengeprüft an den offiziellen Rückseiten der EZB. */
export const SCHEINE = [
	{wert: 5, vogel: 'Mauerläufer', gebaeude: 'Europäisches Parlament', ort: null, bild: 'ezb-entwurf/h-5-back.jpg', breite: 1418, ratio: 900 / 465},
	{wert: 10, vogel: 'Eisvogel', gebaeude: 'EU-Kommission', ort: 'Brüssel', bild: 'ezb-entwurf/h-10-back.jpg', breite: 1500, ratio: 900 / 475},
	{wert: 20, vogel: 'Bienenfresser', gebaeude: 'Europäische Zentralbank', ort: 'Frankfurt', bild: 'ezb-entwurf/h-20-back.jpg', breite: 1571, ratio: 1200 / 650},
	{wert: 50, vogel: 'Weißstorch', gebaeude: 'Europäischer Gerichtshof', ort: 'Luxemburg', bild: 'ezb-entwurf/h-50-back.jpg', breite: 1654, ratio: 900 / 495},
	{wert: 100, vogel: 'Säbelschnäbler', gebaeude: 'Europa-Gebäude (Rat der EU)', ort: null, bild: 'ezb-entwurf/h-100-back.jpg', breite: 1736, ratio: 900 / 472},
	{wert: 200, vogel: 'Basstölpel', gebaeude: 'Europäischer Rechnungshof', ort: null, bild: 'ezb-entwurf/h-200-back.jpg', breite: 1807, ratio: 900 / 453},
] as const;

/** Offizielle Abbildungen des 20-Euro-Scheins (Gestaltungsentwurf H, unverändert verkleinert). */
export const ZWANZIGER = {
	vorne: 'ezb-entwurf/h-20-front.jpg',
	hinten: 'ezb-entwurf/h-20-back.jpg',
	ratio: 1200 / 650,
} as const;

/** Orte der Europakarte (nur im Ton genannte Institutionen + Frankfurt). */
export const ORTE = [
	{id: 'frankfurt', name: 'FRANKFURT', institution: 'EZB', lon: 8.702, lat: 50.11, wert: 20},
	{id: 'bruessel', name: 'BRÜSSEL', institution: 'EU-KOMMISSION', lon: 4.383, lat: 50.843, wert: 10},
	{id: 'luxemburg', name: 'LUXEMBURG', institution: 'EU-GERICHTSHOF', lon: 6.14, lat: 49.62, wert: 50},
] as const;
