/**
 * EINE Datenquelle für #25 „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (FrankfurtRedNews, Recherchestand 03.12.2026, 16:30 Uhr).
 * Ton (script.json), Bild (Szenen, Titelbild, Dashboard) und Test (tests/erklaert-explosion-berger.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-explosion-berger-strasse/sources.md (Kürzel PP-1203, HS-1203, PP-0917, PP-1119, IM-1130, IM-0918, EUCRIM …).
 *
 * Grundsätze:
 * - Ereignis · Ermittlungsansatz · mutmaßlicher Zusammenhang · Tatverdacht · Festnahme · U-Haft · Anklage · Verurteilung bleiben getrennt.
 * - Die Festnahmen von September/November sind HISTORISCH und werden nie als Tatverdächtige der heutigen Tat gezeigt.
 * - Keine Tatort-Rekonstruktion (kein Name des Lokals), keine Explosion, keine Technik, keine Anwerbewege, keine Bezahlung.
 * - Statistik: 117 / 31 / 65 nebeneinander, nie addiert, kein Kreisdiagramm.
 */

export const STAND = {date: '03.12.2026', time: '16:30', label: 'Recherchestand 03.12.2026, 16:30 Uhr'} as const;

/** Kategorien laut Auftrag. */
export type Kategorie = 'ereignis' | 'ansatz' | 'historisch' | 'massnahme' | 'vorschlag' | 'offen';
export const KATEGORIE_LABEL: Record<Kategorie, string> = {
	ereignis: 'BESTÄTIGTES EREIGNIS',
	ansatz: 'OFFIZIELLER ERMITTLUNGSANSATZ',
	historisch: 'HISTORISCHER ERMITTLUNGSFORTSCHRITT',
	massnahme: 'BESTEHENDE MASSNAHME',
	vorschlag: 'POLITISCHER VORSCHLAG',
	offen: 'OFFENE FRAGE',
};

/** Aktuelle Tat (PP-1203, HS-1203; Newsroom-Kontrolle 16:30 Uhr ohne Folgemeldung). */
export const EREIGNIS = {
	date: '03.12.2026',
	zeit: 'gegen 1:30 Uhr',
	strasse: 'Berger Straße',
	stadtteil: 'Nordend',
	objekt: 'Lokal',
	schaeden: ['Fensterscheibe beschädigt', 'Teile eines Mauersockels beschädigt'],
	verletzte: 0,
	festnahmen: 0,
	ermittler: 'Kriminalpolizei mit Unterstützung des HLKA',
	status: ['Keine Verletzten', 'Ermittlungen laufen', 'Bislang keine Festnahme'],
	quelle: 'Polizeipräsidium Frankfurt, Pressemitteilung 03.12.2026, 10:15 Uhr',
} as const;

/** Vorgeschichte September 2026 (IM-0918, PP-0917, PP-1119, TO-0913, HS-0918). */
export const SEPTEMBER = {
	monat: 'SEPTEMBER 2026',
	/** „fünf Sprengstoffexplosionen im Rhein-Main-Gebiet“ laut Innenministerium 18.09.2026. */
	faelle: 5,
	/** Tage laut Polizei (PM 19.11.2026): Explosionen am 13., 14. und 17.09.2026 in Frankfurt und Offenbach. */
	tage: [13, 14, 17],
	staedte: ['Frankfurt', 'Offenbach'],
	/** dasselbe Lokal am 17.09.2026 (PP-1203). */
	gleichesLokal: '17.09.2026',
	festgenommen: 2,
	festgenommenLabel: 'JUGENDLICHE TATVERDÄCHTIGE FESTGENOMMEN',
	quelle: 'Innenministerium 18.09.2026 · Polizei Frankfurt 17.09. und 19.11.2026',
} as const;

/** November 2026 (PP-1119). */
export const NOVEMBER = {
	festnahme: '17.11.2026',
	uhaft: '18.11.2026',
	meldung: '19.11.2026',
	alter: [17, 20] as const,
	ziel: 'dasselbe Lokal',
	meldestand: 'Zwei Beschuldigte in Untersuchungshaft – Meldestand 19.11.',
	quelle: 'Polizeipräsidium Frankfurt, Pressemitteilung 19.11.2026, 11:48 Uhr',
} as const;

export type TLItem = {date: string; title: string; sub: string; kind: Kategorie};
/** Zeitleiste (Abschnitt 3): 17.09. → 17.11. → 19.11. → heute. */
export const TIMELINE: TLItem[] = [
	{date: '17.09.2026', title: 'Tat am selben Lokal', sub: 'eine von fünf Explosionen im September', kind: 'historisch'},
	{date: '17.11.2026', title: 'Tat laut Polizei verhindert', sub: 'Festnahme zweier Tatverdächtiger', kind: 'historisch'},
	{date: '19.11.2026', title: 'U-Haft seit 18.11.', sub: 'Pressemitteilung der Polizei', kind: 'historisch'},
	{date: '03.12.2026', title: 'Erneute Explosion', sub: 'bislang keine Festnahme', kind: 'ereignis'},
];

/** Violence as a Service (PP-1203: Ermittlungsansatz; IM-1130/IM-0918: Einordnung). */
export const VAAS = {
	begriff: ['VIOLENCE', 'AS A SERVICE'],
	deutsch: 'GEWALT ALS DIENSTLEISTUNG',
	ansatz: 'Ermittler ordnen die Tat derzeit diesem Phänomen zu',
	auftraggeber: 'KRIMINELLE AUFTRAGGEBER',
	auftraggeberSub: 'bleiben im Hintergrund',
	angeworben: 'ANGEWORBENE PERSONEN',
	angeworbenSub: 'häufig gezielt junge Menschen',
	quelleAnsatz: 'Polizei Frankfurt 03.12.2026',
	quelleEinordnung: 'Hessisches Innenministerium, 18.09. und 30.11.2026',
} as const;

/** Prävention (Abschnitt 4): allgemeiner Hinweis, keine Tatsachenbehauptung über Einzelne. */
export const RISIKEN = ['PERSÖNLICHE GEFAHR', 'STRAFRECHTLICHE FOLGEN', 'GEFÄHRDUNG DER ZUKUNFT'] as const;
export const HILFE = [
	{title: 'Vertrauensperson', sub: 'Familie, Schule, Freunde'},
	{title: 'Beratung', sub: 'Beratungsstellen vor Ort'},
	{title: 'Polizei', sub: 'im Notfall 110'},
] as const;

/** Statistik Hessen (IM-1130): drei getrennte Werte, nie addiert. */
export const STATISTIK = {
	titel: 'AUFTRAGSGEWALT IN HESSEN',
	sachverhalte: 117,
	sachverhalteLabel: 'Sachverhalte mit möglichem Bezug seit 2024',
	bestaetigt: 31,
	bestaetigtLabel: 'bestätigte Taten',
	pruefung: 65,
	pruefungLabel: 'Sachverhalte noch in Prüfung',
	rest: 'Übrige Sachverhalte: keine Aufschlüsselung veröffentlicht',
	meldestand: 'Meldestand: Anfang Oktober 2026',
	quelle: 'Hessisches Innenministerium · 30.11.2026',
	bund: 'Eine bundesweit zentrale Erfassung gibt es bislang nicht.',
} as const;

/** Innenministerkonferenz (IM-1130, DPA-IMK): Vorschläge ≠ Beschlüsse. */
export const IMK = {
	titel: 'INNENMINISTERKONFERENZ',
	nr: 226,
	ort: 'HAMBURG',
	datum: '02.–04.12.2026',
	forderung: 'Hessen fordert gemeinsame Strategie',
	vorschlaege: [
		{title: 'Informationsaustausch', sub: 'gemeinsames Lagebild, schnellerer Austausch'},
		{title: 'Internationale Zusammenarbeit', sub: 'Europol und europäische Partner'},
		{title: 'Jugendschutz und Prävention', sub: 'Anwerbung junger Menschen verhindern'},
	],
	empfehlungen: 'Handlungsempfehlungen bis Frühjahr 2027 vorgeschlagen',
	beschluss: 'Beschluss: noch offen',
} as const;

/** Bestehende Maßnahmen (IM-0918, PP-1119, EUCRIM). */
export const MASSNAHMEN = [
	{title: 'Hessische Taskforce', sub: 'im Landeskriminalamt seit 11/2025'},
	{title: 'Europol: Taskforce GRIMM', sub: 'seit 04/2025 · Deutschland beteiligt'},
] as const;

/** Abschluss (Abschnitt 6). */
export const BESTAETIGT = ['Erneute Explosion', 'Dasselbe Lokal betroffen', 'Ermittlungen laufen'] as const;
export const OFFEN = ['Tatverdächtige', 'Auftraggeber', 'Konkreter Zusammenhang'] as const;
