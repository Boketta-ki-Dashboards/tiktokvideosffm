/**
 * EINE Datenquelle für #32 „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“ (FrankfurtRedNews,
 * Produktion und Veröffentlichung Sa 12.12.2026, Fassung ZEITBEZUG 'heute'). Ton (script.json), Bild (Szenen, Titelbild, Bilanz-Dashboard/PNG)
 * und Test (tests/erklaert-genz-behoerdenbilanz.test.ts) lesen dieselben Werte.
 * Belege, Abrufzeiten, Abweichungen und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-genz-behoerdenbilanz-12dez/sources.md.
 *
 * Grundsätze:
 * - Erwartungen (500/300) sind behördliche ERWARTUNGEN, die 800 nur deren rechnerische Summe – keine gemessene Teilnehmerzahl.
 * - Der Verfassungsschutz sprach laut hessenschau von einem „linksextremistischen Personenpotenzial“ im „niedrigen dreistelligen
 *   Bereich“ (Mitteilung vom 11.12.) – Einschätzung VOR der Demo, keine Teilnehmerzahl, kein Nachweis von Straftaten, keine Einstufung
 *   der Demonstration. Keine Zahl und kein Prozentwert daraus ableiten.
 * - Tatsächliche Ergebnisse stehen in `ERGEBNIS` und sind bis zur Veröffentlichung belastbarer Angaben `{art: 'offen'}` –
 *   interne Felder, die im Video nur als „NOCH NICHT VERÖFFENTLICHT“ erscheinen (Auftrag: nichts vorwegnehmen, nichts erfinden).
 * - Kategorien der Polizei (Kräfte, Kontrollen, Platzverweise, Festnahmen, Ingewahrsamnahmen, Strafanzeigen, Ermittlungsverfahren,
 *   Ordnungswidrigkeiten) bleiben getrennt und werden nie addiert. Ermittlungsverfahren ≠ Verurteilung.
 * - Keine Zuordnung einer Initiative zu einer Versammlung im Video (Auftrag): neutral „Versammlung 1 (Start an der Messe)“ und
 *   „Versammlung 2 (Start Gallusanlage)“. Die Zuordnung „Gen Z regelt“ (hessenschau) steht nur in sources.md.
 */
import type {BilanzStatus, Messwert, VergleichsPosten, ZahlWert} from '../../../formats/frankfurt-erklaert/visuals/erwartung-bilanz';

/**
 * Zeitbezug der Fassung. Kanalbetreiber 12.12.2026, ca. 14:00 Uhr: Veröffentlichung HEUTE (Sa 12.12.), nicht erst am Sonntag →
 * 'heute' = Lage am Versammlungstag (Erwartungen, Einschätzung, Vorbereitung; tatsächliche Zahlen und Bilanz ausdrücklich NOCH OFFEN).
 * 'danach' = spätere Bilanz-Fassung, erst wenn Polizei/Innenministerium belastbare Ergebnisse veröffentlicht haben.
 */
export const ZEITBEZUG: 'heute' | 'danach' = 'heute';

/** Recherchestand (im Bild, nicht im Ton). `final` = letzter Faktencheck vor der Vertonung. */
export const STAND = {date: '12.12.2026', time: '14:15', label: 'Recherchestand 12.12.2026, 14:15 Uhr', short: 'Stand: 12.12.2026, 14:15 Uhr', final: true} as const;

export const DATEN = {
	produktion: 'Samstag, 12.12.2026',
	veroeffentlichung: 'Samstag, 12.12.2026',
	veranstaltung: 'Samstag, 12.12.2026',
	veranstaltungKurz: 'SAMSTAG · 12. DEZEMBER',
	veroeffentlichungKurz: 'SAMSTAG · 12. DEZEMBER',
} as const;

/** Quellen (Kurzlabels für die Quellenzeile; Volltitel, URL und Abrufzeit in sources.md). */
export const QUELLEN = {
	ordnungsamt: {kurz: 'Ordnungsamt Frankfurt, 10.12.2026', weg: 'über Radio Frankfurt (10.12.) und hessenschau (11.12.)', abrufbar: false},
	hessenschau: {kurz: 'hessenschau, Stand 12.12.2026, 13:32 Uhr', abrufbar: true},
	dpa: {kurz: 'dpa/lhe, 12.12.2026', abrufbar: true},
	radioFrankfurt: {kurz: 'Radio Frankfurt, 10.12.2026', abrufbar: true},
	polizei1526: {kurz: 'Polizei Frankfurt, Meldung 1526 vom 11.12.2026, 13:12 Uhr', abrufbar: true},
	lfv: {kurz: 'Mitteilung LfV Hessen vom 11.12. laut hessenschau', abrufbar: false},
	nahverkehr: {kurz: 'Stadt Frankfurt / RMV / traffiQ (Aktion Weihnachtsshopping)', abrufbar: true},
} as const;

const ERW = (wert: number): ZahlWert => ({art: 'zahl', wert, urheber: 'ordnungsamt', quelle: QUELLEN.ordnungsamt.kurz, stand: '10.12.2026', status: 'ERWARTUNG'});

/** Die zwei angemeldeten Versammlungen laut Ordnungsamt (über Radio Frankfurt 10.12. / hessenschau 11.12.). */
export const VERSAMMLUNGEN = [
	{
		id: 'v1',
		nr: 1,
		label: 'VERSAMMLUNG 1',
		start: 'START AN DER MESSE',
		startDetail: 'Auftakt 14 Uhr vor der Messe (Vorplatz Festhalle)',
		erwartet: ERW(500),
		/** Für diese Versammlung wurden keine eigenen Auflagen veröffentlicht (Stand Vorab-Recherche). */
		auflagen: [] as AuflageId[],
	},
	{
		id: 'v2',
		nr: 2,
		label: 'VERSAMMLUNG 2',
		start: 'START GALLUSANLAGE',
		startDetail: 'Start 14 Uhr Gallusanlage, Aufbruch gegen 15 Uhr (laut Radio Frankfurt)',
		erwartet: ERW(300),
		auflagen: ['alkohol', 'glas', 'pyro', 'laerm', 'vermummung'] as AuflageId[],
	},
] as const;

export type VersammlungId = (typeof VERSAMMLUNGEN)[number]['id'];

/** Rechnerische Summe der Erwartungen (Status ERWARTUNG, eigene Addition – keine gemessene Gesamtzahl). */
export const ERWARTUNG_SUMME = {wert: VERSAMMLUNGEN[0].erwartet.wert + VERSAMMLUNGEN[1].erwartet.wert, hinweis: 'Summe der Erwartungen – keine Zählung'} as const;

export type AuflageId = 'alkohol' | 'glas' | 'pyro' | 'laerm' | 'vermummung';

/**
 * Beschränkungsverfügung der Versammlungsbehörde – nur Versammlung 2 (Start Gallusanlage) laut Radio Frankfurt (mit Berufung auf
 * frankfurt.de) und hessenschau. Lautstärke 75 dB(A) nur bei Radio Frankfurt; Vermummung gilt laut hessenschau ohnehin gesetzlich.
 */
export const AUFLAGEN: {id: AuflageId; text: string; sub?: string}[] = [
	{id: 'alkohol', text: 'KEIN ALKOHOL'},
	{id: 'glas', text: 'KEINE GLASFLASCHEN'},
	{id: 'pyro', text: 'KEINE PYROTECHNIK'},
	{id: 'laerm', text: 'MAX. 75 DB(A)', sub: 'Lautstärke'},
	{id: 'vermummung', text: 'VERMUMMUNGSVERBOT', sub: 'gilt ohnehin gesetzlich'},
];

/**
 * Online-Ankündigungen (hessenschau, Stand 12.12., 13:32 Uhr: „zehnmal so viele“ wie die 500 erwarteten) – im Ton und im Bild nur
 * „deutlich mehr“: KEINE Teilnehmerzahl, keine eigene Hochrechnung, kein Multiplikator im Bild.
 */
export const ONLINE = {text: 'ONLINE DEUTLICH MEHR ANGEKÜNDIGT', bezug: 'laut hessenschau (Stand 12.12., 13:32 Uhr)', hinweis: 'ONLINE-ANKÜNDIGUNG ≠ TEILNAHME'} as const;

/** Verfassungsschutz Hessen – Einschätzung VOR den Demonstrationen (laut hessenschau, Mitteilung der Behörde vom Freitag, 11.12.). */
export const LFV = {
	behoerde: 'VERFASSUNGSSCHUTZ HESSEN',
	datum: '11.12.2026',
	wochentag: 'FREITAG',
	warnung: 'WARNUNG VOR MÖGLICHER EXTREMISTISCHER EINFLUSSNAHME',
	bezug: 'auf die geplante Gen-Z-Demonstration in Frankfurt (laut hessenschau)',
	zitat: ['„linksextremistisches', 'Personenpotenzial“', 'im „niedrigen dreistelligen', 'Bereich“'],
	zitatEinzeilig: '„linksextremistisches Personenpotenzial“ im „niedrigen dreistelligen Bereich“',
	status: 'BEHÖRDLICHE EINSCHÄTZUNG' as BilanzStatus,
	keine: ['KEINE TEILNEHMERZAHL', 'KEIN NACHWEIS VON STRAFTATEN', 'KEINE EINSTUFUNG DER DEMO'],
} as const;

/** Polizei VOR dem Einsatztag (Meldung 1526 vom 11.12., 13:12 Uhr; hessenschau 11.12.). Keine Zahl der Einsatzkräfte veröffentlicht. */
export const POLIZEI_VORAB = {
	grosseinsatz: 'GROSSEINSATZ ANGEKÜNDIGT',
	grosseinsatzText: 'Großeinsatz angekündigt',
	kraefte: {art: 'text', text: 'zahlreiche Einsatzkräfte', urheber: 'polizei', quelle: QUELLEN.hessenschau.kurz, stand: '11.12.2026', status: 'BESTÄTIGTE PLANUNG'} as Messwert,
	zeitfenster: 'VERSAMMLUNGEN ZWISCHEN 14:00 UND 18:30 UHR',
	abend: 'BIS IN DEN SPÄTEN ABEND MIT ZAHLREICHEN EINSATZKRÄFTEN',
	verkehr: 'GANZTÄGIG ERHEBLICHE VERKEHRSEINSCHRÄNKUNGEN ERWARTET',
	rat: 'ÖFFENTLICHE VERKEHRSMITTEL NUTZEN',
	quelle: QUELLEN.polizei1526.kurz,
} as const;

/** Kostenloser Nahverkehr (Aktion der Stadt zum Weihnachtsshopping; Recherche #19 vom 26.11., Gegenprobe RMV/traffiQ in sources.md). */
export const NAHVERKEHR = {
	tage: ['SA 12.12.', 'SA 19.12.'],
	bereich: 'TARIFGEBIET 5000',
	ausnahme: 'FLUGHAFEN (5090) AUSGENOMMEN',
	hinweis: 'nächster Aktionstag: Samstag, 19. Dezember',
} as const;

/* ------------------------------------------------------------------ Ergebnisse (erst nach Veröffentlichung belastbarer Angaben) */

const OFFEN: Messwert = {art: 'offen'};

/** Polizeiliche Kennzahlen – getrennte Kategorien, nie addiert. `null` = Kategorie nicht veröffentlicht (nicht im Bild). */
export type KennzahlId = 'teilnehmer' | 'kraefte' | 'kontrollen' | 'platzverweise' | 'festnahmen' | 'gewahrsam' | 'anzeigen' | 'verfahren' | 'owi' | 'verletzte';

export const KENNZAHL_LABEL: Record<KennzahlId, string> = {
	teilnehmer: 'TEILNEHMENDE',
	kraefte: 'EINSATZKRÄFTE',
	kontrollen: 'PERSONENKONTROLLEN',
	platzverweise: 'PLATZVERWEISE',
	festnahmen: 'FESTNAHMEN',
	gewahrsam: 'INGEWAHRSAMNAHMEN',
	anzeigen: 'STRAFANZEIGEN',
	verfahren: 'ERMITTLUNGSVERFAHREN',
	owi: 'ORDNUNGSWIDRIGKEITEN',
	verletzte: 'VERLETZTE',
};

export const ERGEBNIS: {
	/** Gesamtstatus der Bilanz: NOCH OFFEN → VORLÄUFIGER STAND → TATSÄCHLICHE BILANZ. */
	status: BilanzStatus;
	stand: string | null;
	durchgefuehrt: Record<VersammlungId, boolean | null>;
	teilnahme: Record<VersammlungId, Messwert[]>;
	/** Nur falls eine Quelle ausschließlich eine Gesamtzahl für beide Versammlungen nennt (dann Vergleich mit der Summe 800). */
	teilnahmeGesamt: Messwert[];
	verlauf: {text: string; quelle: string} | null;
	polizei: {id: KennzahlId; wert: Messwert}[];
	auflagenVerstoesse: Messwert;
	lfvNachtraeglich: Messwert;
	verkehr: Messwert;
	handel: Messwert;
} = {
	status: 'NOCH OFFEN',
	stand: null,
	durchgefuehrt: {v1: null, v2: null},
	teilnahme: {v1: [], v2: []},
	teilnahmeGesamt: [],
	verlauf: null,
	polizei: [],
	auflagenVerstoesse: OFFEN,
	lfvNachtraeglich: OFFEN,
	verkehr: OFFEN,
	handel: OFFEN,
};

/** Vergleichsposten für die Erwartung-⇄-Bilanz-Bühne (gleiche Skala, Basis 0). */
export const POSTEN: VergleichsPosten[] = VERSAMMLUNGEN.map((v) => ({
	id: v.id,
	label: v.label,
	sub: v.start,
	erwartet: v.erwartet,
	tatsaechlich: ERGEBNIS.teilnahme[v.id],
	vergleichbar: false,
}));

/**
 * Posten der Verlaufs-Szene: je Versammlung, sobald für mindestens eine Versammlung eine eigene Angabe vorliegt; nennt eine Quelle nur
 * eine Gesamtzahl, wird sie mit der SUMME der Erwartungen verglichen (ein Posten „BEIDE VERSAMMLUNGEN“). Nie beides gemischt.
 */
const PRO_VERSAMMLUNG = VERSAMMLUNGEN.some((v) => ERGEBNIS.teilnahme[v.id].length > 0);
export const VERLAUF_POSTEN: VergleichsPosten[] =
	!PRO_VERSAMMLUNG && ERGEBNIS.teilnahmeGesamt.length > 0
		? [
				{
					id: 'gesamt',
					label: 'BEIDE VERSAMMLUNGEN',
					sub: 'SUMME DER ERWARTUNGEN',
					erwartet: {...VERSAMMLUNGEN[0].erwartet, wert: ERWARTUNG_SUMME.wert, urheber: 'eigene-rechnung'},
					tatsaechlich: ERGEBNIS.teilnahmeGesamt,
					vergleichbar: false,
				},
			]
		: POSTEN;

/** Was zum Recherchestand offen ist (Fassung 'heute': Zahlen, Verlauf und Bilanz stehen noch aus). */
export const OFFENE_FRAGEN =
	ZEITBEZUG === 'heute'
		? (['Tatsächliche Teilnehmerzahlen', 'Verlauf und Bilanz der Polizei', 'Ob sich die Einschätzung des Verfassungsschutzes bestätigt'] as const)
		: (['Nachträgliche Einordnung des Verfassungsschutzes', 'Ausgang möglicher Ermittlungsverfahren'] as const);
