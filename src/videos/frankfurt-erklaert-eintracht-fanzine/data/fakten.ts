/**
 * EINE Datenquelle für #27 „Eintracht-Fanzine wird zum Fall für die Justiz“ (FrankfurtRedNews, Recherchestand 05.12.2026, 21:50 Uhr).
 * Ton (script.json), Bild (Szenen, Titelbild) und Test (tests/erklaert-eintracht-fanzine.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-eintracht-fanzine/sources.md (Kürzel HR-1203, RF-1203, DFB-PAOK, EF-PAOK, BL-STU, STA-1205, OG-1205, GII-…).
 *
 * Grundsätze:
 * - Anklage ≠ Verurteilung; alle Vorwürfe nur als Angaben der Staatsanwaltschaft.
 * - Keine Namen, keine Fotos, keine identifizierenden Merkmale (kein Beruf/Arbeitgeber/Wohnort/Nationalität, keine Rolle im Heft).
 * - Keine Überschrift, keine Zitate aus dem Heft, keine Absatznummern, keine Aktenzeichen, keine Gerichtstermine.
 * - 3.500 = Auflage (gedruckte Exemplare), keine Leser- oder Empfängerzahl.
 * - Anklage im August 2026 ≠ Medienberichte am 03.12.2026; kein „Verschweigen“ unterstellt.
 */

export const STAND = {date: '05.12.2026', time: '21:50', label: 'Recherchestand 05.12.2026, 21:50 Uhr', short: 'Stand: 05.12.2026'} as const;

/** Kategorien laut Auftrag. */
export type Kategorie = 'historisch' | 'behoerde' | 'vorwurf' | 'schritt' | 'offen';
export const KATEGORIE_LABEL: Record<Kategorie, string> = {
	historisch: 'HISTORISCH DOKUMENTIERT',
	behoerde: 'BEHÖRDLICHE AUSKUNFT',
	vorwurf: 'TATVORWURF',
	schritt: 'BESTÄTIGTER VERFAHRENSSCHRITT',
	offen: 'OFFENER VERFAHRENSSTAND',
};

export type Pruefstatus = 'belegt' | 'laut-sta' | 'offen';

/** Quellen (Kürzel wie in sources.md). Zeiten MEZ. */
export const QUELLEN = {
	hr: {
		kuerzel: 'HR-1203',
		name: 'hessenschau (hr)',
		url: 'https://www.hessenschau.de/panorama/eintracht-frankfurt-autor-von-ultra-zeitschrift-wegen-volksverhetzung-angeklagt-v1,eintracht-ultras-volksverhetzung-100.html',
		veroeffentlicht: '03.12.2026, 17:59 Uhr',
		abgerufen: '05.12.2026, 21:47 Uhr',
	},
	rf: {
		kuerzel: 'RF-1203',
		name: 'Radio Frankfurt (unter Berufung auf die FAZ)',
		url: 'https://radiofrankfurt.de/eintracht-ultra-wegen-volksverhetzung-angeklagt-was-dem-42-jaehrigen-vorgeworfen-wird/',
		veroeffentlicht: '03.12.2026, 18:27 Uhr',
		abgerufen: '05.12.2026, 21:47 Uhr',
	},
	dfb: {kuerzel: 'DFB-PAOK', name: 'DFB-Datencenter', url: 'https://www.dfb.de/datencenter', veroeffentlicht: '–', abgerufen: '05.12.2026, 21:47 Uhr'},
	bl: {kuerzel: 'BL-STU', name: 'bundesliga.com, 12. Spieltag 2023/24', url: 'https://www.bundesliga.com', veroeffentlicht: '–', abgerufen: '05.12.2026, 21:48 Uhr'},
	sta: {kuerzel: 'STA-1205', name: 'Staatsanwaltschaften Hessen, Presse', url: 'https://staatsanwaltschaften.hessen.de/presse', veroeffentlicht: '–', abgerufen: '05.12.2026, 21:49 Uhr'},
	og: {kuerzel: 'OG-1205', name: 'Ordentliche Gerichtsbarkeit Hessen, Presse', url: 'https://ordentliche-gerichtsbarkeit.hessen.de/presse', veroeffentlicht: '–', abgerufen: '05.12.2026, 21:49 Uhr'},
	gii: {kuerzel: 'GII', name: 'gesetze-im-internet.de (§§ 130, 140 StGB; § 203 StPO)', url: 'https://www.gesetze-im-internet.de', veroeffentlicht: '–', abgerufen: '05.12.2026, 21:50–21:51 Uhr'},
} as const;

/** Abschnitt 1 – Einstieg. */
export const EINSTIEG = {
	titel: ['EINTRACHT-FANZINE', 'VOR GERICHT?'],
	zusatz: 'Anklage wegen Text von 2023',
	subline: 'Anklage gegen mutmaßlichen Autor',
	stadion: 'WALDSTADION',
	stadionSub: 'Stadion im Frankfurter Stadtwald',
} as const;

/** Abschnitt 2 – Bundesligaspiel gegen Stuttgart (BL-STU, HR-1203, RF-1203). */
export const SPIEL_STUTTGART = {
	tag: 25,
	monat: 11,
	monatName: 'NOVEMBER',
	jahr: 2023,
	datum: '25.11.2023',
	wettbewerb: 'BUNDESLIGA',
	paarung: ['EINTRACHT FRANKFURT', 'VFB STUTTGART'],
	hinweis: 'Ausschreitungen im Zusammenhang mit dem Spiel',
	ordner: 'HINTERGRUND DES SPÄTEREN ARTIKELS',
	kategorie: 'historisch' as Kategorie,
	status: 'belegt' as Pruefstatus,
	quelle: 'bundesliga.com (Spieltermin) · hessenschau 03.12.2026',
} as const;

/** Abschnitt 3 – Fanzine-Ausgabe vor dem Spiel gegen PAOK (HR-1203 laut Staatsanwaltschaft; DFB-PAOK, EF-PAOK). */
export const AUSGABE = {
	tag: 30,
	monat: 11,
	monatName: 'NOVEMBER',
	jahr: 2023,
	datum: '30.11.2023',
	wettbewerb: 'EUROPAPOKAL',
	wettbewerbLang: 'Conference League',
	gegner: 'PAOK SALONIKI',
	heft: 'Schwarz auf Weiß',
	/** Gedruckte Exemplare laut Staatsanwaltschaft (über hr). */
	auflage: 3500,
	auflageLabel: '3.500',
	auflageSub: 'Auflage laut Staatsanwaltschaft',
	keineLeserzahl: 'keine Leser- oder Empfängerzahl',
	verbreitung: 'vor dem Spiel verbreitet',
	kategorie: 'behoerde' as Kategorie,
	status: 'laut-sta' as Pruefstatus,
	quelle: 'Staatsanwaltschaft laut hessenschau, 03.12.2026',
} as const;

/** Tage zwischen dem Stuttgart-Spiel und der Ausgabe (eigene Rechnung, Test). */
export const TAGE_SPAETER = AUSGABE.tag - SPIEL_STUTTGART.tag;

/** Abschnitt 4 – Vorwürfe der Staatsanwaltschaft (HR-1203, RF-1203; Normtitel GII). Keine Absätze/Varianten. */
export const VORWUERFE = {
	titel: 'VORWÜRFE DER STAATSANWALTSCHAFT',
	alter: 42,
	alterLabel: '42 JAHRE',
	kern: 'soll Gewalt gegen Polizisten gerechtfertigt haben',
	module: [
		{id: 'volksverhetzung', title: 'VOLKSVERHETZUNG', norm: '§ 130 StGB'},
		{id: 'billigung', title: 'BILLIGUNG VON STRAFTATEN', norm: '§ 140 StGB'},
	],
	anzahl: 2,
	kategorie: 'vorwurf' as Kategorie,
	status: 'laut-sta' as Pruefstatus,
	quelle: 'Staatsanwaltschaft laut hessenschau und Radio Frankfurt, 03.12.2026',
} as const;

/** Abschnitt 5 – Zeitleiste (Meilensteine, nicht maßstabsgetreu). */
export const ZEITLEISTE = [
	{id: 'ausgabe', top: 'NOVEMBER 2023', title: 'FANZINE-AUSGABE', sub: '30.11.2023', kategorie: 'behoerde' as Kategorie},
	{id: 'anklage', top: 'AUGUST 2026', title: 'ANKLAGE ERHOBEN', sub: 'beim Amtsgericht Frankfurt', kategorie: 'schritt' as Kategorie},
	{id: 'berichte', top: '3. DEZEMBER 2026', title: 'MEDIENBERICHTE', sub: 'u. a. hessenschau, Radio Frankfurt', kategorie: 'historisch' as Kategorie},
] as const;
export const ERMITTLUNGEN = 'MEHRJÄHRIGE ERMITTLUNGEN';
export const ANKLAGE_MONAT = 'AUGUST 2026';
export const BERICHT_DATUM = '3. DEZEMBER 2026';

/** Abschnitt 6 – gerichtliches Verfahren (HR-1203, RF-1203, GII-203). */
export const VERFAHREN = {
	schritte: [
		{id: 'anklage', title: 'ANKLAGE ERHOBEN', sub: 'August 2026', status: 'done' as const},
		{id: 'pruefung', title: 'GERICHTLICHE PRÜFUNG', sub: 'Amtsgericht Frankfurt', status: 'active' as const},
		{id: 'entscheidung', title: 'ENTSCHEIDUNG ÜBER HAUPTVERFAHREN', sub: 'Nach zuletzt bekanntem Stand offen', status: 'open' as const},
	],
	norm: '§ 203 StPO',
	normText: 'Eröffnung nur bei hinreichendem Tatverdacht',
	gericht: 'AMTSGERICHT FRANKFURT',
	stellungnahme: {
		title: 'STELLUNGNAHME ANGEFRAGT',
		wer: 'Redaktion des Hefts',
		stand: 'Laut hr am 03.12. noch keine Antwort',
	},
	waage: {left: 'ANKLAGE', right: 'VERURTEILUNG', line: 'Unschuldsvermutung gilt'},
	kategorie: 'offen' as Kategorie,
	status: 'offen' as Pruefstatus,
	quelle: 'hessenschau und Radio Frankfurt, 03.12.2026 · § 203 StPO',
} as const;

/** Statistik-Werte im Bild (Test: jede Zahl kommt aus den Daten). */
export const STATISTIK = {
	tage: TAGE_SPAETER,
	auflage: AUSGABE.auflage,
	alter: VORWUERFE.alter,
	vorwuerfe: VORWUERFE.anzahl,
	anklage: ANKLAGE_MONAT,
	berichte: BERICHT_DATUM,
} as const;

/** Was im Video bewusst NICHT vorkommt (Test prüft Ton und sichtbare Texte). */
export const VERBOTEN = [
	'Meinhof',
	'Schweinebullen',
	'Durchsuchung',
	'durchsucht',
	'Landgericht',
	'gelesen',
	'Leser haben',
	'Gen Z',
	'Halloween',
	'verurteilt',
	'Aktenzeichen',
	'Vorwort',
	'verantwortlich',
	'Deutscher',
	'Urteile',
] as const;
