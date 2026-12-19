/**
 * EINE Datenquelle für #28 „Frankfurts Jugend: 2002 vs. 2026“ (MoSyD-Drogentrendstudie 2025/26, FrankfurtRedNews, Recherchestand 07.12.2026).
 * Ton (script.json), Bild (Szenen, Titelbild, Generationenvergleich, Infografik-PNG) und Test (tests/erklaert-mosyd-jugend.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-mosyd-jugend/sources.md (Kürzel HR-1203, RF-A, RF-B, FR-1203, FRIZZ, JB24 mit Seitenzahlen).
 *
 * Grundsätze:
 * - Lebenszeit-, 12-Monats-, 30-Tages- und täglicher Konsum sind verschiedene Kennzahlen und werden nie vermischt.
 * - 2002 und 2025/26 sind verschiedene Jahrgänge (Querschnitt), nicht dieselben Personen.
 * - Prozent ≠ Prozentpunkte; Kategorien der Mediennutzung werden nie addiert; Gruppen (Zigarette/E-Produkt) können sich überschneiden.
 * - Erklärungen des Studienleiters sind MÖGLICHE Gründe, keine bewiesenen Ursachen; keine Kausalpfeile.
 * - Psychische Probleme = Selbstauskunft, keine Diagnose.
 * - Nur selbst abgerufene Belege. Die Studienzusammenfassung und die Pressemitteilung auf frankfurt.de waren nicht abrufbar (HTTP 403, nicht umgangen);
 *   Angaben, die nur dort stehen sollen (z. B. 30-Tages-Abstinenz 2025/26, Konsummuster, Snus-Werte, Plattformen), werden NICHT verwendet.
 */

export const STAND = {date: '07.12.2026', time: '08:50', label: 'Recherchestand 07.12.2026, 08:50 Uhr', short: 'Stand: 07.12.2026'} as const;

/** Informationsarten laut Auftrag (Abschnitt 21). */
export type Kategorie = 'befund' | 'vergleich' | 'methode' | 'erklaerung' | 'herausforderung' | 'offen';
export const KATEGORIE_LABEL: Record<Kategorie, string> = {
	befund: 'WISSENSCHAFTLICHER BEFUND',
	vergleich: 'HISTORISCHER VERGLEICH',
	methode: 'METHODISCHER HINWEIS',
	erklaerung: 'MÖGLICHE ERKLÄRUNG',
	herausforderung: 'GESELLSCHAFTLICHE HERAUSFORDERUNG',
	offen: 'ZUSAMMENHANG NICHT BELEGT',
};

/** Quellen (Kürzel wie in sources.md). Zeiten MEZ. */
export const QUELLEN = {
	hr: {kuerzel: 'HR-1203', name: 'hessenschau (hr), dpa/lhe', veroeffentlicht: '03.12.2026, 17:17 Uhr'},
	rfA: {kuerzel: 'RF-A', name: 'Radio Frankfurt „Generation gesund“ (nach n-tv/dpa)', veroeffentlicht: '03.12.2026'},
	rfB: {kuerzel: 'RF-B', name: 'Radio Frankfurt „Frankfurter Jugend greift so selten zur Zigarette wie nie“', veroeffentlicht: '03.12.2026'},
	fr: {kuerzel: 'FR-1203', name: 'Frankfurter Rundschau (über Yahoo Nachrichten)', veroeffentlicht: '03.12.2026, aktualisiert 17:51 Uhr'},
	frizz: {kuerzel: 'FRIZZ', name: 'FRIZZ Frankfurt „Frankfurt zwischen Crack-Krise und Konsumverzicht“', veroeffentlicht: 'ohne Datum (Dezember 2026)'},
	jb24: {kuerzel: 'JB24', name: 'MoSyD-Jahresbericht 2024 (Martens, Werse, Friedrichs, Caspari, Klaus; Institut für Suchtforschung, Frankfurt UAS)', veroeffentlicht: 'PDF über idw, erstellt 17.11.2025'},
} as const;

/** Die Studie (Abschnitt 2). */
export const STUDIE = {
	name: 'MoSyD',
	langname: 'Monitoring-System Drogentrends',
	seit: 2002,
	welle: '2025/26',
	institut: 'Institut für Suchtforschung · Frankfurt UAS',
	leitung: 'Prof. Bernd Werse',
	foerderung: 'gefördert vom Drogenreferat der Stadt Frankfurt',
	vorgestellt: '03.12.2026',
	erhebung: 'Oktober 2025 – März 2026',
	/** ursprünglich Befragte (FR-1203: Klassen 10–12 und Berufsschulen). */
	teilnehmende: 1497,
	/** ausgewertete 15- bis 18-Jährige (HR-1203, RF-A, RF-B; FR-1203 nennt 1.155 → Abweichung in sources.md). */
	ausgewertet: 1144,
	schulen: 16,
	alter: [15, 18] as const,
	gewichtet: 'gewichtet nach Geschlecht, Schulform und Altersjahrgang (Verfahren laut JB24 S. 47; HR-1203: Daten gewichtet)',
	tablet: 'auf Tablets während einer Schulstunde (HR-1203)',
} as const;

/** Zeitpunkte. 2002 = erste Erhebung; 2024 = Vorbefragung (JB24); 2025/26 = aktuelle Welle. */
export type Jahr = '2002' | '2024' | '2025/26';
export type Wert = {jahr: Jahr; wert: number};

/** Abstinenz = noch nie Tabak, Alkohol oder (illegale) Drogen (JB24 S. 81; HR-1203: „weder geraucht, noch Alkohol, Cannabis oder andere Drogen“). */
export const ABSTINENZ = {
	label: 'Noch nie Alkohol, Tabak oder andere Drogen konsumiert',
	lebenszeit: {'2002': 4, '2024': 26, '2025/26': 28},
	faktor: 7,
	prozentpunkte: 24,
	/** JB24 S. 42 (erstmals 2024 gefragt): Gründe der komplett Abstinenten – Selbstauskunft, nicht die Hypothesen des Studienleiters. */
	gruende2024: [
		{text: 'kein Interesse', wert: 74},
		{text: 'Sorge um die Gesundheit', wert: 57},
		{text: 'religiöse Gründe', wert: 45},
	],
	methode: 'Fragen und erfasste Produkte wurden seit 2002 teils angepasst (JB24 S. 56, 58) – Langzeitvergleich mit Einschränkung',
} as const;

/** Alkohol (Abschnitt 3): 2002/2024 aus JB24 S. 64–65 (Abb. 13), 2025/26 aus HR-1203, RF-A, RF-B, FR-1203. */
export const ALKOHOL = {
	lebenszeit: {'2002': 94, '2024': 64, '2025/26': 63},
	monat: {'2002': 78, '2024': 44, '2025/26': 40},
	haeufig: {'2002': 18, '2024': 5, '2025/26': 3},
	betrunken: {'2002': 48, '2024': 30, '2025/26': 26},
	haeufigLabel: 'mindestens 10-mal in 30 Tagen',
} as const;

/** Cannabis (Abschnitt 4): 2002/2024 aus JB24 S. 71–72 (Abb. 17), 2025/26 aus HR-1203, RF-A, FR-1203 (30 Tage: 9 → 10). */
export const CANNABIS = {
	lebenszeit: {'2002': 46, '2024': 22, '2025/26': 20},
	nieProbiert: {'2002': 54, '2025/26': 80},
	monat: {'2002': 21, '2024': 9, '2025/26': 10},
	teillegalisierung: 'April 2024: Teillegalisierung für Erwachsene',
	vierVonFuenf: [4, 5] as const,
} as const;

/** Rauchen und E-Produkte (Abschnitt 5). Täglich 2002 = irgendein Tabakprodukt (JB24 S. 58, Fußnote Abb. 10). */
export const NIKOTIN = {
	taeglichRauchen: {'2002': 36, '2024': 10, '2025/26': 8},
	zigarettenNie: 69,
	zigarettenLebenszeit: {'2024': 37, '2025/26': 31},
	eLebenszeit: {'2024': 37, '2025/26': 31},
	eTaeglich: {'2024': 9, '2025/26': 10},
	fussnote2002: '2002: tägliches Rauchen irgendwelcher Tabakprodukte',
	eHinweis: 'E-Produkte = alle E-Zigaretten und weiteren E-Produkte, auch ohne Nikotin',
} as const;

/** Mögliche Gründe laut Studienleiter (HR-1203, dpa) – Erklärungsansätze, keine bewiesenen Ursachen. */
export const GRUENDE = [
	{key: 'freizeit', titel: 'VERÄNDERTE FREIZEIT', text: 'mehr Zeit zu Hause, mehr digitale Kommunikation – weniger Gelegenheit'},
	{key: 'akzeptanz', titel: 'ABSTINENZ AKZEPTIERTER', text: 'Verzicht gilt als „nicht mehr so uncool“ – weniger Gruppendruck'},
	{key: 'gesundheit', titel: 'GESUNDHEIT & FITNESS', text: 'Sport und Ernährung sind vielen wichtiger'},
] as const;

/** Mediennutzung 2025/26 (FR-1203, HR-1203, RF-A/RF-B). Kategorien nicht addieren. */
export const MEDIEN = {
	video: {wert: 24.3, einheit: 'h / Woche', label: 'Videos, Serien, Fernsehen', vorjahr: 23.1},
	/** hessenschau: „rund 23 Stunden pro Woche“; FR-1203: 3,3 h pro Werktag (≈ 23 h/Woche) – im Bild die Wochenangabe, damit alle drei Kacheln dieselbe Einheit haben. */
	internet: {wert: 23, einheit: 'h / Woche', label: 'Internet (Infos, Social Media)', ca: true, werktag: 3.3},
	spiele: {wert: 6.5, einheit: 'h / Woche', label: 'Computerspiele'},
	hinweis: 'Kategorien können sich überschneiden – nicht addieren',
} as const;

/** Selbst berichtete nennenswerte psychische Probleme in den letzten 12 Monaten (JB24 S. 102–103; 2025/26: FR-1203, FRIZZ). */
export const PSYCHE = {
	/**
	 * Zeitreihe NUR mit echten Messpunkten. 2019 (in JB24 Abb. 33 enthalten) bewusst ausgelassen: JB24 S. 102 nennt die Abfrage mit Kategorien 2024
	 * „zum fünften Mal“ (also seit 2020) – die Vergleichbarkeit mit 2019 ist nicht gesichert.
	 */
	reihe: [
		{jahr: '2020', wert: 22},
		{jahr: '2021', wert: 24},
		{jahr: '2022', wert: 26},
		{jahr: '2023', wert: 22},
		{jahr: '2024', wert: 19},
		{jahr: '2025/26', wert: 21},
	],
	aktuell: 21,
	vorjahr: 19,
	hoechst: {jahr: '2022', wert: 26},
	label: 'berichten von nennenswerten psychischen Problemen',
	zeitraum: 'in den letzten 12 Monaten',
	hinweis: 'Selbstauskunft – keine ärztliche Diagnose',
} as const;

/** Prävention / Stadt (HR-1203, FR-1203, RF-A). */
export const STADT = {
	funke: 'Drogenreferat: Ergebnisse „sehr erfreulich“, kleine Gruppe intensiv Konsumierender bleibt im Blick',
	voitl: 'Gesundheitsdezernentin: sieht Kurs aus Aufklärung und Prävention bestätigt (politische Einschätzung)',
	beratung: 2,
} as const;

/** Generationenvergleich (Abschnitt 20) – dieselben Werte wie oben, nur zusammengestellt. */
export const VERGLEICH = [
	{key: 'abstinenz', label: 'Noch nie Alkohol, Tabak oder Drogen', kurz: 'LEBENSZEIT-ABSTINENZ', v2002: ABSTINENZ.lebenszeit['2002'], v2026: ABSTINENZ.lebenszeit['2025/26'], hoch: true},
	{key: 'alkohol', label: 'Alkohol in den letzten 30 Tagen', kurz: 'ALKOHOL IM LETZTEN MONAT', v2002: ALKOHOL.monat['2002'], v2026: ALKOHOL.monat['2025/26'], hoch: false},
	{key: 'cannabis', label: 'Cannabis mindestens einmal probiert', kurz: 'CANNABIS JEMALS', v2002: CANNABIS.lebenszeit['2002'], v2026: CANNABIS.lebenszeit['2025/26'], hoch: false},
	{key: 'rauchen', label: '2002: alle Tabakprodukte', kurz: 'TÄGLICH GERAUCHT', v2002: NIKOTIN.taeglichRauchen['2002'], v2026: NIKOTIN.taeglichRauchen['2025/26'], hoch: false},
] as const;

export const AKTUELL = [
	{key: 'e', wert: NIKOTIN.eTaeglich['2025/26'], label: 'nutzen täglich E-Produkte'},
	{key: 'psyche', wert: PSYCHE.aktuell, label: 'berichten psychische Probleme (12 Monate, Selbstauskunft)'},
] as const;

/** Bewusst NICHT im Video (Begründung in sources.md). */
export const NICHT_VERWENDET = [
	'30-Tages- und 12-Monats-Abstinenz 2025/26 (nur in der nicht abrufbaren Zusammenfassung)',
	'Alkohol-Konsummuster 2025/26 (60/29/7/3/1) – nicht selbst einsehbar',
	'Snus/Chewing Bags/Nikotin-Pouches 2025/26 (18 %/8 %) – nicht selbst einsehbar',
	'Plattform-Nutzung (WhatsApp, Instagram, TikTok, Snapchat) – nicht selbst einsehbar',
	'83 Klassen, Durchschnittsalter 16,6, 82 % Frankfurt – nicht selbst einsehbar',
	'DAK-Krankenhauszahlen Hessen 2025 (586, +11 %) – keine abrufbare Quelle (DAK-Hessen-Liste ohne Dezember-2026-Meldung; tagesschau, WELT, FFH gesperrt)',
	'Geschlechterverhältnis psychischer Probleme 2025/26 – laut Auftrag widersprüchlich, nicht prüfbar',
] as const;
