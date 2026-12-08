/**
 * EINE Datenquelle für #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“ (FrankfurtRedNews, produziert 08.12.2026).
 * Ton (script.json), Bild (Szenen, Titelbild, Statistik-Dashboard = Infografik-PNG) und Test (tests/erklaert-alkohol-klinik.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-alkohol-klinikfaelle/sources.md (Kürzel DAK-HE25, DAK-BUND25, DAK-HE24, DAK-HE23, DAK-HE22, DESTATIS-ZdW, HALT).
 *
 * Grundsätze:
 * - Gezählt werden stationäre BEHANDLUNGSFÄLLE (Krankenhausstatistik, Hauptdiagnose akute Alkoholintoxikation) – keine Personen: Mehrfachzählungen
 *   einer Person sind möglich (Destatis, methodische Hinweise). Nie „586 Jugendliche“, „586 Abhängige“ oder „586 Frankfurter Schüler“.
 * - Hessen = Patientinnen und Patienten mit WOHNORT Hessen, die aus deutschen Krankenhäusern entlassen wurden (DAK-Fußnote) – nicht „in Hessen behandelt“.
 * - Bezugsjahr 2025, veröffentlicht am 07.12.2026. Kein „2026 gab es bereits …“, keine Prognose.
 * - Absolute Zahlen sind keine Risikoraten (keine Bevölkerungszahlen je Gruppe) → kein „doppeltes Risiko“.
 * - Alle Prozentwerte werden hier aus den absoluten Zahlen berechnet und im Test gegen die DAK-Angaben geprüft.
 * - Keine Frankfurter Fallzahlen (nicht veröffentlicht), keine Ursachen, keine Rangliste der Bundesländer.
 */

export const STAND = {date: '08.12.2026', time: '13:20', label: 'Recherchestand 08.12.2026, 13:20 Uhr', short: 'Stand: 08.12.2026'} as const;

/** Status-Kategorien laut Auftrag (jede Aussage trägt genau eine). */
export type Kategorie = 'amtlich' | 'rechnerisch' | 'befund' | 'historisch' | 'angebot' | 'ankuendigung' | 'offen';
export const KATEGORIE_LABEL: Record<Kategorie, string> = {
	amtlich: 'AMTLICHE STATISTIK · VERÖFFENTLICHT DURCH DIE DAK',
	rechnerisch: 'RECHNERISCH ABGELEITETE KENNZAHL',
	befund: 'WISSENSCHAFTLICHER BEFUND',
	historisch: 'HISTORISCHER VERGLEICH',
	angebot: 'BESTEHENDES UNTERSTÜTZUNGSANGEBOT',
	ankuendigung: 'INSTITUTIONELLE ANKÜNDIGUNG',
	offen: 'NICHT ABSCHLIESSEND GEKLÄRT',
};
/** Kurzform für Chips im Bild. */
export const KATEGORIE_KURZ: Record<Kategorie, string> = {
	amtlich: 'AMTLICHE STATISTIK',
	rechnerisch: 'EIGENE RECHNUNG',
	befund: 'WISSENSCHAFTLICHER BEFUND',
	historisch: 'HISTORISCHER VERGLEICH',
	angebot: 'BESTEHENDES ANGEBOT',
	ankuendigung: 'ANKÜNDIGUNG',
	offen: 'NICHT ABSCHLIESSEND GEKLÄRT',
};

/** Quellen (Kürzel wie in sources.md). Zeiten MEZ. */
export const QUELLEN = {
	dakHe25: {kuerzel: 'DAK-HE25', name: 'DAK-Gesundheit Hessen, PM „Hessen: Wieder mehr jugendliche Rauschtrinker“', veroeffentlicht: '07.12.2026', daten: 'Hessisches Statistisches Landesamt'},
	dakBund25: {kuerzel: 'DAK-BUND25', name: 'DAK-Gesundheit, PM „Trendwende beim Rauschtrinken …“', veroeffentlicht: '07.12.2026', daten: 'Statistisches Bundesamt'},
	dakHe24: {kuerzel: 'DAK-HE24', name: 'DAK-Gesundheit Hessen, PM vom 15.12.2025', veroeffentlicht: '15.12.2025', daten: 'Hessisches Statistisches Landesamt'},
	dakHe23: {kuerzel: 'DAK-HE23', name: 'DAK-Gesundheit Hessen, PM vom 18.11.2024', veroeffentlicht: '18.11.2024', daten: 'Statistisches Bundesamt (GBE), Stand 13.11.2024'},
	dakHe22: {kuerzel: 'DAK-HE22', name: 'DAK-Gesundheit Hessen, PM vom 01.12.2023', veroeffentlicht: '01.12.2023', daten: 'Hessisches Statistisches Landesamt'},
	destatis: {kuerzel: 'DESTATIS-ZdW', name: 'Destatis, Zahl der Woche Nr. 09 vom 25.02.2025 (methodische Hinweise)', veroeffentlicht: '25.02.2025', daten: 'Krankenhausstatistik, ICD-10 F10.0'},
	halt: {kuerzel: 'HALT', name: 'JJ e.V. – Jugendberatung und Suchthilfe Am Merianplatz, Seite „Hart am Limit (HaLT)“', veroeffentlicht: 'ohne Datum, abgerufen 08.12.2026', daten: '–'},
} as const;

/** Definition der gezählten Fälle. */
export const DEFINITION = {
	was: 'Stationäre Behandlungsfälle',
	diagnose: 'Akute Alkoholintoxikation (ICD-10 F10.0)',
	hessen: 'Wohnort Hessen · aus deutschen Krankenhäusern entlassen',
	alter: '10 bis unter 20 Jahre',
	alterKurz: '10–19 Jahre',
	mehrfach: 'Fälle ≠ Personen: Mehrfachbehandlungen einer Person werden mehrfach gezählt',
	bezugsjahr: 2025,
	veroeffentlicht: '07.12.2026',
} as const;

export type Jahr = 2022 | 2023 | 2024 | 2025;
/** Hessen 10–19 Jahre, stationäre Behandlungsfälle (DAK-HE22 … DAK-HE25). */
export const HESSEN_VERLAUF: Record<Jahr, number> = {2022: 668, 2023: 552, 2024: 529, 2025: 586};
export const JAHRE: Jahr[] = [2022, 2023, 2024, 2025];

/** Hessen 2024 → 2025 nach Altersgruppe und Geschlecht (DAK-HE25; 2024 identisch mit DAK-HE24). */
export const HESSEN_GRUPPEN = {
	jungen1014: {label: 'Jungen 10–14', v2024: 27, v2025: 29},
	maedchen1014: {label: 'Mädchen 10–14', v2024: 58, v2025: 60},
	jungen1519: {label: 'Jungen 15–19', v2024: 232, v2025: 273},
	maedchen1519: {label: 'Mädchen 15–19', v2024: 212, v2025: 224},
} as const;
export type GruppeKey = keyof typeof HESSEN_GRUPPEN;

/** Deutschland 10–19 Jahre (DAK-BUND25 nach Destatis). */
export const BUND = {
	gesamt: {v2024: 8781, v2025: 9438},
	alter1014: {v2024: 1419, v2025: 1553},
	alter1519: {v2024: 7362, v2025: 7885},
} as const;

/** Veränderung in Prozent, auf eine Nachkommastelle (kaufmännisch). */
export const prozent = (alt: number, neu: number) => Math.round(((neu - alt) / alt) * 1000) / 10;
/** Anteil in Prozent, auf eine Nachkommastelle. */
export const anteil = (teil: number, ganz: number) => Math.round((teil / ganz) * 1000) / 10;
/** Deutsche Zahl: 9438 → „9.438“, 10.8 → „10,8“. */
export const de = (n: number, digits = 0) => n.toLocaleString('de-DE', {minimumFractionDigits: digits, maximumFractionDigits: digits});
/** Vorzeichen-Prozent: 10.8 → „+10,8 %“. */
export const plusProzent = (n: number) => `${n >= 0 ? '+' : '−'}${de(Math.abs(n), 1)} %`;

const sum = (a: number, b: number) => a + b;
const G = HESSEN_GRUPPEN;

/** Alle Kennzahlen – aus den absoluten Zahlen berechnet. */
export const KENNZAHLEN = {
	gesamt2025: HESSEN_VERLAUF[2025],
	gesamt2024: HESSEN_VERLAUF[2024],
	differenzVorjahr: HESSEN_VERLAUF[2025] - HESSEN_VERLAUF[2024],
	prozentVorjahr: prozent(HESSEN_VERLAUF[2024], HESSEN_VERLAUF[2025]),
	differenz2022: HESSEN_VERLAUF[2025] - HESSEN_VERLAUF[2022],
	prozent2022: prozent(HESSEN_VERLAUF[2022], HESSEN_VERLAUF[2025]),
	alter1014: {v2024: sum(G.jungen1014.v2024, G.maedchen1014.v2024), v2025: sum(G.jungen1014.v2025, G.maedchen1014.v2025)},
	alter1519: {v2024: sum(G.jungen1519.v2024, G.maedchen1519.v2024), v2025: sum(G.jungen1519.v2025, G.maedchen1519.v2025)},
	jungen: {v2024: sum(G.jungen1014.v2024, G.jungen1519.v2024), v2025: sum(G.jungen1014.v2025, G.jungen1519.v2025)},
	maedchen: {v2024: sum(G.maedchen1014.v2024, G.maedchen1519.v2024), v2025: sum(G.maedchen1014.v2025, G.maedchen1519.v2025)},
	gruppe: Object.fromEntries(Object.entries(G).map(([k, g]) => [k, {diff: g.v2025 - g.v2024, prozent: prozent(g.v2024, g.v2025)}])) as Record<GruppeKey, {diff: number; prozent: number}>,
	/** 41 der 57 zusätzlichen Fälle entfallen rechnerisch auf Jungen 15–19 (≈ 71,9 %) – ein Anteil am ZUWACHS, kein Risiko. */
	jungen1519AnteilZuwachs: {teil: G.jungen1519.v2025 - G.jungen1519.v2024, ganz: HESSEN_VERLAUF[2025] - HESSEN_VERLAUF[2024], prozent: anteil(G.jungen1519.v2025 - G.jungen1519.v2024, HESSEN_VERLAUF[2025] - HESSEN_VERLAUF[2024])},
	/** 497 von 586 Fällen = 84,8 % der FÄLLE (nicht der Jugendlichen). */
	alter1519AnteilFaelle: anteil(sum(G.jungen1519.v2025, G.maedchen1519.v2025), HESSEN_VERLAUF[2025]),
	bundProzent: prozent(BUND.gesamt.v2024, BUND.gesamt.v2025),
	bund1014Prozent: prozent(BUND.alter1014.v2024, BUND.alter1014.v2025),
	bund1519Prozent: prozent(BUND.alter1519.v2024, BUND.alter1519.v2025),
} as const;
/** Abstand Hessen ↔ Deutschland in Prozentpunkten (eigene Rechnung, keine Rangliste). */
export const ABSTAND_PP = Math.round((KENNZAHLEN.prozentVorjahr - KENNZAHLEN.bundProzent) * 10) / 10;

/** Aussagen mit Status-Kategorie (Auftrag: jede Information trägt eine Kategorie). */
export const AUSSAGEN: {id: string; text: string; kategorie: Kategorie; quelle: keyof typeof QUELLEN | 'eigen' | 'mosyd'}[] = [
	{id: 'gesamt', text: '586 stationäre Behandlungsfälle 2025 (10–19 Jahre, Wohnort Hessen)', kategorie: 'amtlich', quelle: 'dakHe25'},
	{id: 'plus', text: '+10,8 % gegenüber 2024 (529)', kategorie: 'rechnerisch', quelle: 'eigen'},
	{id: 'verlauf', text: '2022: 668 · 2023: 552 · 2024: 529 · 2025: 586 – 2025 weiter unter 2022', kategorie: 'historisch', quelle: 'dakHe22'},
	{id: 'jungen1519', text: 'Jungen 15–19: 232 → 273 (+17,7 %)', kategorie: 'amtlich', quelle: 'dakHe25'},
	{id: 'zuwachs', text: '41 von 57 zusätzlichen Fällen: Jungen 15–19', kategorie: 'rechnerisch', quelle: 'eigen'},
	{id: 'juenger', text: '10–14: 60 Fälle bei Mädchen, 29 bei Jungen', kategorie: 'amtlich', quelle: 'dakHe25'},
	{id: 'bund', text: 'Deutschland: 8.781 → 9.438 (+7,5 %)', kategorie: 'amtlich', quelle: 'dakBund25'},
	{id: 'mosyd', text: 'MoSyD: 15–18 Jahre, Schulbefragung, Selbstauskunft, Erhebung 2025/26', kategorie: 'befund', quelle: 'mosyd'},
	{id: 'ursachen', text: 'Ursachen des hessischen Anstiegs', kategorie: 'offen', quelle: 'eigen'},
	{id: 'frankfurt', text: 'Frankfurter Kliniktrend 2025 nicht separat belegt', kategorie: 'offen', quelle: 'eigen'},
	{id: 'halt', text: 'HaLT – Hart am Limit (Jugendberatung und Suchthilfe Am Merianplatz)', kategorie: 'angebot', quelle: 'halt'},
	{id: 'kampagne', text: 'DAK-Kampagne „bunt statt blau“ 2027 fortgesetzt', kategorie: 'ankuendigung', quelle: 'dakHe25'},
];

/** MoSyD (nur zur Abgrenzung, Werte aus #28 – keine Wiederholung der Konsumzahlen). */
export const MOSYD = {
	name: 'MoSyD',
	ort: 'FRANKFURT',
	alter: '15–18 Jahre',
	art: 'Schulbefragung',
	messung: 'Selbstberichteter Konsum',
	zeitraum: 'Erhebung 2025/26',
} as const;
export const KLINIK = {
	name: 'KLINIKSTATISTIK',
	ort: 'HESSEN',
	alter: '10–19 Jahre',
	art: 'Stationäre Behandlungen',
	messung: 'Krankenhausfälle',
	zeitraum: 'Bezugsjahr 2025',
} as const;

/** HaLT (Quelle HALT) – bestehendes Angebot, keine Wirksamkeitszahlen. */
export const HALT = {
	name: 'HaLT',
	lang: 'HART AM LIMIT',
	traeger: 'Frankfurter Jugendberatung und Suchthilfe',
	ort: 'Am Merianplatz · Nordend',
	seit: 2012,
	module: [
		{titel: 'MEDIZINISCHE VERSORGUNG', text: 'Behandlung in der Klinik – Bereitschaftsdienst besucht beteiligte Kliniken (seit 2012)'},
		{titel: 'BERATUNG', text: 'Brückengespräch zeitnah nach dem Ereignis'},
		{titel: 'UNTERSTÜTZUNG FÜR FAMILIEN', text: 'Elterngespräch'},
		{titel: 'WEITERFÜHRENDE HILFE', text: 'längere Begleitung, Vermittlung bei Bedarf'},
	],
} as const;

/** DAK-Kampagne 2027 (Quelle DAK-HE25) – nur als Ankündigung, ohne Preisgeld, ohne Aufruf zur Teilnahme. */
export const KAMPAGNE = {
	jahr: 2027,
	name: '„bunt statt blau“',
	traeger: 'DAK-Gesundheit',
	alter: '12–17 Jahre',
	hessen: 'Schirmherrin in Hessen: Gesundheitsministerin Diana Stolz',
} as const;
