/**
 * EINE Datenquelle für #30 „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben – was wird aus dem Strafverfahren?“
 * (FrankfurtRedNews, produziert 09.12.2026). Ton (script.json), Bild (Szenen, Titelbild, Statusübersicht) und Test
 * (tests/erklaert-abschiebung-zeil.test.ts) lesen dieselben Werte – kein Verfahrensstand ist doppelt hinterlegt.
 * Belege, Abrufzeiten und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-abschiebung-zeil/sources.md.
 *
 * Grundsätze:
 * - Abschiebung (Aufenthaltsrecht) ≠ Strafverfahren ≠ Strafurteil; Einstellung ≠ Freispruch.
 * - Alle Vorwürfe nur als Verdacht mit Urheber (Innenministerium bzw. hr), keine Tatbeteiligung dargestellt.
 * - Einstellung NUR als Bericht des Wiesbadener Kuriers unter Berufung auf die Staatsanwaltschaft (Artikel für uns nicht abrufbar,
 *   keine unabhängige Bestätigung gefunden). Einstellungsdatum und konkrete Rechtsgrundlage: öffentlich nicht bestätigt.
 * - § 154b Abs. 3 StPO nur als allgemeine gesetzliche Möglichkeit („kann“), nie als bestätigte Grundlage im Einzelfall.
 * - Kein Name, kein Foto, kein Gesicht, kein Alter im Video, keine Vorgeschichte, keine Aussagen über Herkunftsgruppen.
 * - 09.12. = Datum der BERICHTERSTATTUNG, nicht das Datum der Einstellung.
 */

export const STAND = {date: '09.12.2026', time: '15:10', label: 'Recherchestand 09.12.2026, 15:10 Uhr', short: 'Stand: 09.12.2026'} as const;

/** Informationsstatus (Auftrag Abschnitt 16 D) – immer mit Textbeschriftung, nie nur Farbe. */
export type Status = 'bestaetigt' | 'verdacht' | 'bericht' | 'recht' | 'angekuendigt' | 'einschaetzung' | 'offen';
export const STATUS_LABEL: Record<Status, string> = {
	bestaetigt: 'BESTÄTIGT',
	verdacht: 'TATVERDACHT',
	bericht: 'LAUT BERICHT',
	recht: 'ALLGEMEINE RECHTSLAGE',
	angekuendigt: 'POLITISCH ANGEKÜNDIGT',
	einschaetzung: 'EINSCHÄTZUNG',
	offen: 'OFFEN',
};

/** Quellen (Kürzel wie in sources.md). Zeiten MEZ. */
export const QUELLEN = {
	im: {
		kuerzel: 'IM-1207',
		name: 'Hessisches Innenministerium, Pressemitteilung',
		titel: 'Hessen schiebt Tatverdächtigen nach Krawallen auf der Zeil ab',
		url: 'https://innen.hessen.de/presse/hessen-schiebt-tatverdaechtigen-nach-krawallen-auf-der-zeil-ab',
		veroeffentlicht: '07.12.2026 (ohne Uhrzeit)',
		abgerufen: '09.12.2026, 14:45 und 15:05 Uhr',
	},
	hr: {
		kuerzel: 'HR-1207',
		name: 'hessenschau.de (hr, mit dpa/lhe)',
		titel: 'Hessen schiebt Tatverdächtigen nach Zeil-Krawallen ab',
		url: 'https://www.hessenschau.de/panorama/hessen-schiebt-tatverdaechtigen-nach-randale-auf-frankfurter-zeil-ab-v2,abschiebung-nach-zeil-krawallen-100.html',
		veroeffentlicht: '07.12.2026, 17:16 Uhr (Stand 17:28 Uhr)',
		abgerufen: '09.12.2026, 14:46 Uhr',
	},
	fr: {
		kuerzel: 'FR-1207',
		name: 'Frankfurter Rundschau (über Yahoo Nachrichten)',
		titel: '25-Jähriger nach Krawallnacht in Frankfurt abgeschoben',
		url: 'https://de.nachrichten.yahoo.com/25-j%C3%A4hriger-krawallnacht-frankfurt-abgeschoben-142506324.html',
		veroeffentlicht: '07.12.2026, 15:25 Uhr (aktualisiert)',
		abgerufen: '09.12.2026, 15:00 Uhr',
	},
	fl: {
		kuerzel: 'FL-1208',
		name: 'Frankfurt-Live',
		titel: 'Hessen schiebt ersten Tatverdächtigen nach Zeil-Krawallen ab',
		url: 'https://www.frankfurt-live.com/hessen-schiebt-ersten-tatverdaechtigen-nach-zeil-krawallen-ab',
		veroeffentlicht: '08.12.2026',
		abgerufen: '09.12.2026, 15:00 Uhr',
	},
	wk: {
		kuerzel: 'WK-1209',
		name: 'Wiesbadener Kurier',
		titel: 'Frankfurter Krawalle: Warum Poseck die Abschiebung so betont',
		url: 'https://www.wiesbadener-kurier.de/politik/politik-hessen/frankfurter-krawalle-warum-poseck-die-abschiebung-so-betont-7318931',
		veroeffentlicht: '09.12.2026, 05:00 Uhr',
		abgerufen: 'für uns nicht abrufbar (Abruf vom Werkzeug abgelehnt, 09.12.2026, 14:47 Uhr); Kernaussage aus der Vorgabe des Kanalbetreibers',
	},
	gii: {
		kuerzel: 'GII',
		name: 'Gesetzestexte: § 58 AufenthG (gesetze-im-internet.de), § 154b StPO (dejure.org, amtliche Seite HTTP 503), §§ 125, 125a StGB',
		url: 'https://www.gesetze-im-internet.de',
		veroeffentlicht: '–',
		abgerufen: '09.12.2026, 14:48–15:02 Uhr',
	},
} as const;

/** Historischer Hintergrund – nur EIN kurzer Satz im Ton, keine alten Bilanzen. */
export const HINTERGRUND = {datum: '31.10.2026', label: 'Halloween-Ausschreitungen', status: 'bestaetigt' as Status} as const;

/** Abschnitt 1 + 2 – Abschiebung und Meldung (IM-1207, HR-1207, FR-1207). */
export const ABSCHIEBUNG = {
	datum: '04.12.2026',
	tag: 4,
	wochentag: 'Freitag',
	tageszeit: 'am Abend',
	ort: 'Flughafen Frankfurt am Main',
	ziel: 'Tunesien',
	erste: true,
	status: 'bestaetigt' as Status,
	quelle: 'Hessisches Innenministerium, 07.12.2026',
} as const;

export const MELDUNG = {
	datum: '07.12.2026',
	tag: 7,
	wochentag: 'Montag',
	von: 'Hessisches Innenministerium',
	abstandTage: 3,
	wortlaut: 'erstmals ein Tatverdächtiger aus diesem Zusammenhang in sein Heimatland abgeschoben',
} as const;

/** Laut Pressemitteilung beteiligte Behörden (nur als Hintergrund; keine Abläufe erfunden). */
export const BEHOERDEN = ['SOKO 3110 · Polizeipräsidium Frankfurt', 'Regierungspräsidium Darmstadt', 'Ausländerbehörde Offenbach', 'Staatsanwaltschaft Frankfurt', 'Bundespolizei'] as const;

/** Abschnitt 3 – damalige Tatvorwürfe (Verdacht, keine festgestellten Taten). */
export const VORWUERFE = [
	{key: 'landfrieden', titel: 'LANDFRIEDENSBRUCH', zeile: 'Verdacht eines besonders schweren Falls', norm: '§ 125a StGB', quelle: 'laut Innenministerium', haupt: true},
	{key: 'beleidigung', titel: 'BELEIDIGUNG', zeile: 'weiterer Vorwurf', norm: '', quelle: 'laut hr', haupt: false},
	{key: 'koerper', titel: 'KÖRPERVERLETZUNG', zeile: 'weiterer Vorwurf', norm: '', quelle: 'laut hr', haupt: false},
] as const;

export const VERURTEILUNG = {stand: '07.12.2026', text: 'KEINE VERURTEILUNG', zeile: 'laut hr-Stand vom 07.12.', wortlaut: 'Verurteilt wurde der Tunesier bislang nicht.'} as const;

/** Abschnitt 4 – neuer Verfahrensstand (WK-1209). */
export const EINSTELLUNG = {
	berichtDatum: '09.12.2026',
	berichtTag: 9,
	berichtZeit: '05:00 Uhr',
	medium: 'Wiesbadener Kurier',
	behoerde: 'Staatsanwaltschaft Frankfurt',
	status: 'bericht' as Status,
	text: 'ERMITTLUNGEN EINGESTELLT',
	zuschreibung: 'Laut Bericht unter Berufung auf die Staatsanwaltschaft',
	artikelAbrufbar: false,
	unabhaengigBestaetigt: false,
	/** Öffentlich nicht bekannt – nie ein Datum erfinden. */
	einstellungsDatum: null,
	/** Konkrete Rechtsgrundlage im Einzelfall: nicht bestätigt (Fall B/D des Auftrags). */
	grundlageBestaetigt: false,
} as const;

/** Allgemeine Rechtslage (Gesetzestexte, nicht der Einzelfall). */
export const RECHT = {
	p154b: {norm: '§ 154b Abs. 3 StPO', kurz: 'Absehen von Anklage möglich', kann: 'KANN – MUSS ABER NICHT', abs4: 'Abs. 4: nach erhobener Anklage vorläufige Einstellung durch das Gericht'},
	p58: {norm: '§ 58 AufenthG', kurz: 'Abschiebung bei vollziehbarer Ausreisepflicht'},
	p125a: {norm: '§ 125a StGB', kurz: 'Besonders schwerer Fall des Landfriedensbruchs'},
} as const;

/** Aufenthaltsrechtliche Ebene – was bestätigt ist und was nicht. */
export const AUFENTHALT = {
	status: 'bestaetigt' as Status,
	text: 'ABSCHIEBUNG BESTÄTIGT',
	offen: 'Konkrete Rechtsgrundlage öffentlich nicht erläutert',
} as const;

/** Die zwei Kernunterschiede (nacheinander, je ausreichend lange lesbar). */
export const UNTERSCHIEDE = [
	{links: 'ABSCHIEBUNG', rechts: 'STRAFURTEIL'},
	{links: 'EINSTELLUNG', rechts: 'FREISPRUCH'},
] as const;

/** Abschnitt 5 – zwei politische Perspektiven, gleichwertig. */
export const POLITIK = {
	ministerium: {
		titel: 'INNENMINISTERIUM',
		person: 'Innenminister Roman Poseck',
		zeile: 'Weitere rechtliche Möglichkeiten nutzen',
		detail: 'bei Tatverdächtigen ohne Bleiberecht',
		status: 'angekuendigt' as Status,
		statusText: 'Ankündigung vom 07.12.',
		zitat: '„Die erste Abschiebung im Zusammenhang mit den Ausschreitungen ist ein wichtiger Erfolg und ein klares Signal.“',
	},
	fluechtlingsrat: {
		titel: 'HESSISCHER FLÜCHTLINGSRAT',
		person: 'Geschäftsführer laut hr',
		zeile: 'Kritik an politischer Kommunikation',
		detail: 'vermutet: schon vorher ausreisepflichtig',
		status: 'einschaetzung' as Status,
		statusText: 'Einschätzung laut hr, 07.12.',
		zusatz: 'Abschiebung an sich „wohl rechtens“',
	},
} as const;

/** Abschnitt 6 – Statusübersicht (muss mit der Recherche übereinstimmen; Test). */
export const UEBERSICHT = [
	{status: 'bestaetigt' as Status, kopf: 'BESTÄTIGT', text: 'Abschiebung am 4. Dezember'},
	{status: 'bericht' as Status, kopf: 'NEU BERICHTET', text: 'Ermittlungen eingestellt (Wiesbadener Kurier)'},
	{status: 'angekuendigt' as Status, kopf: 'ANGEKÜNDIGT', text: 'Weitere rechtliche Möglichkeiten nutzen'},
	{status: 'offen' as Status, kopf: 'NOCH OFFEN', text: 'Weitere Abschiebungen · Einzelfalldetails'},
] as const;

export const WEITERE_ABSCHIEBUNGEN = {bestaetigt: 0, text: 'bislang nicht öffentlich bestätigt', stand: '09.12.2026, 15:10 Uhr'} as const;

/** Zeitleiste (Meilensteine, NICHT maßstabsgetreu). Typ: Ereignis · Veröffentlichung · Bericht. */
export const CHRONIK = [
	{datum: '31.10.', tag: 31, monat: 'OKT', titel: 'AUSSCHREITUNGEN', sub: 'Hintergrund', typ: 'ereignis', status: 'bestaetigt' as Status, klein: true},
	{datum: '04.12.', tag: 4, monat: 'DEZ', titel: 'ABSCHIEBUNG VOLLZOGEN', sub: 'Tunesien', typ: 'ereignis', status: 'bestaetigt' as Status, klein: false},
	{datum: '07.12.', tag: 7, monat: 'DEZ', titel: 'ÖFFENTLICH BESTÄTIGT', sub: 'Hessisches Innenministerium', typ: 'veroeffentlichung', status: 'bestaetigt' as Status, klein: false},
	{datum: '09.12.', tag: 9, monat: 'DEZ', titel: 'NEUER VERFAHRENSSTAND', sub: 'Bericht: Wiesbadener Kurier', typ: 'bericht', status: 'bericht' as Status, klein: false},
] as const;
