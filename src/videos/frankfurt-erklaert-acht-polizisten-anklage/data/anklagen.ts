/**
 * EINE Datenquelle für #24 „Acht Frankfurter Polizisten angeklagt – was wird ihnen vorgeworfen?“ (FrankfurtRedNews, Recherchestand 02.12.2026).
 * Ton (script.json), Bild (Szenen, Titelbild, Grafiken) und Test (tests/erklaert-acht-polizisten.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-acht-polizisten-anklage/sources.md (Kürzel IM, TO, FR, OHN, VO, LKA, PP, HS, GDP, POL), Wortlaute in
 * wortlaute-2026-12-02.md.
 *
 * Grundsätze:
 * - Verfahrensstand: Anklage erhoben → ANGESCHULDIGTE; Zulassung/Eröffnung offen. Anklage ≠ Verurteilung, Unschuldsvermutung.
 * - Vorwürfe sind Vorwürfe der Staatsanwaltschaft (über Medienberichte bzw. eine wiedergegebene Pressemitteilung); keine nachgestellte Gewalt.
 * - Strafrecht (Anklagen, Einstellungen) und Dienstrecht (Entlassungen, Verbote, Disziplinarverfahren) bleiben getrennt und werden nie addiert.
 */

export type LatLon = [number, number];

export const STAND = {date: '02.12.2026', time: '12:40', label: 'Recherchestand 02.12.2026, 12:40 Uhr'} as const;
export const BEKANNT = {date: '01.12.2026', label: 'Bekannt gegeben am 01.12.2026'} as const;

/** 1. Polizeirevier, Zeil 33 (Polizei Hessen; OSM way 80140087, Nominatim 02.12.2026). */
export const REVIER = {
	name: '1. POLIZEIREVIER',
	address: 'Zeil 33',
	at: [50.11455, 8.68965] as LatLon,
	/** Gebäude-Umriss aus der Nominatim-Boundingbox (schematisch). */
	bbox: {minLat: 50.11439, maxLat: 50.11469, minLon: 8.68944, maxLon: 8.6898},
} as const;

/** Orientierungspunkte für die Kamerafahrt (OSM). */
export const ORTE = {
	hauptwache: [50.11372, 8.67895] as LatLon,
	konstablerwache: [50.1144, 8.6868] as LatLon,
	zeilMitte: [50.11472, 8.6838] as LatLon,
} as const;

/** Zeil zwischen Hauptwache und dem Revier (schematisch nach OSM-Straßenpunkten). */
export const ZEIL_LINE: LatLon[] = [
	[50.1139, 8.6791], [50.11405, 8.6801], [50.11438, 8.68172], [50.11465, 8.68326], [50.11478, 8.68484], [50.11479, 8.68626], [50.1148, 8.6875],
	[50.11479, 8.68856], [50.11478, 8.6895],
];

/** Gesamtzahlen des Ermittlungskomplexes (IM, TO, FR, LKA, HS). */
export const ERMITTLUNG = {
	zeitraum: 'FEBRUAR – ENDE APRIL 2025',
	tatkomplexe: 15,
	geschaedigte: 6,
	beschuldigtOktober: 17,
	beschuldigtGesamt: 18,
	angeschuldigte: 8,
	anklagen: 3,
	eingestellt: 10,
	ausloeser: 'Internes Monitoring der Amtsdelikte und Widerstände',
	video: 'Zu einigen Taten gibt es Aufnahmen polizeieigener Videosysteme',
	videoBy: 'LKA + StA · 10.10.2025',
} as const;

/** Zeitleiste: Vorfälle → öffentlich bekannt → ausgeweitet → Anklagen. */
export type TimelineId = 'vorfaelle' | 'bekannt' | 'ausgeweitet' | 'anklagen';
export const TIMELINE: {id: TimelineId; date: string; title: string; sub: string; src: string}[] = [
	{id: 'vorfaelle', date: 'FEB–APR 2025', title: 'UNTERSUCHTE VORFÄLLE', sub: '15 Tatkomplexe', src: 'IM, TO'},
	{id: 'bekannt', date: '10.10.2025', title: 'ÖFFENTLICH BEKANNT', sub: 'Ermittlungen gegen 17', src: 'LKA, PP'},
	{id: 'ausgeweitet', date: '30.01.2026', title: 'AUSGEWEITET', sub: '→ 18 Beschuldigte', src: 'HS'},
	{id: 'anklagen', date: '01.12.2026', title: 'DREI ANKLAGEN', sub: '8 Angeschuldigte', src: 'IM'},
];

/** Die drei Anklagen – Aufteilung 5 + 2 + 1. Tatbestände gelten für den Komplex, nicht pauschal für jede Person. */
export type Anklage = {
	nr: 1 | 2 | 3;
	personen: number;
	zusammensetzung: string;
	gericht: string;
	spruchkoerper: string;
	vorwuerfe: string[];
	tatbestaende: string[];
	src: string;
};

export const ANKLAGEN: Anklage[] = [
	{
		nr: 1,
		personen: 5,
		zusammensetzung: '4 Beamte + 1 Beamtin',
		gericht: 'LANDGERICHT FRANKFURT',
		spruchkoerper: 'Große Strafkammer',
		vorwuerfe: ['Mutmaßlich grundlose Schläge gegen einen kontrollierten Mann', 'Falsche Dienstberichte: Messerdrohung laut Ermittlungen erfunden', 'Verfahren gegen den Betroffenen eingeleitet', 'Kollegin soll weiteren Übergriff nicht angezeigt haben'],
		tatbestaende: ['Gefährliche Körperverletzung im Amt', 'Verfolgung Unschuldiger', 'Strafvereitelung im Amt', 'Sachbeschädigung'],
		src: 't-online, FR, Osthessen-News · 01./02.12.2026',
	},
	{
		nr: 2,
		personen: 2,
		zusammensetzung: '1 Beamter + 1 Beamtin',
		gericht: 'AMTSGERICHT FRANKFURT',
		spruchkoerper: 'Schöffengericht',
		vorwuerfe: ['Mutmaßlicher Faustschlag gegen einen Festgenommenen', 'Kollegin soll es gesehen und nicht gemeldet haben', 'Falsche Beschuldigung: Mann habe nach der Beamtin getreten'],
		tatbestaende: ['Gefährliche Körperverletzung im Amt', 'Strafvereitelung im Amt', 'Verfolgung Unschuldiger'],
		src: 't-online, FR · 01./02.12.2026',
	},
	{
		nr: 3,
		personen: 1,
		zusammensetzung: '1 Beamter',
		gericht: 'AMTSGERICHT FRANKFURT',
		spruchkoerper: 'Einzelrichter',
		vorwuerfe: ['Mutmaßliche Ohrfeige im Streifenwagen', 'Laut StA ohne Schmerzen beim Betroffenen'],
		tatbestaende: ['Versuchte Körperverletzung im Amt', 'Tätliche Beleidigung'],
		src: 't-online, FR, Osthessen-News · 01./02.12.2026',
	},
];

/** Gründe der Einstellungen (FR, TO, OHN) – keine Paragrafen-Zuordnung, keine Aufschlüsselung (Personen in mehreren Verfahren). */
export const EINSTELLUNG = {
	gruende: ['u. a. mangels hinreichenden Tatverdachts', 'in einem Fall wegen geringer Schuld'],
	hinweis: 'Einstellung ≠ Freispruch',
	src: 'FR, t-online, Innenministerium · 01./02.12.2026',
} as const;

/** Dienstrecht (IM, 01.12.2026) – eigene Kategorien, nie addiert. */
export const DIENSTRECHT = {
	disziplinarEingeleitet: 17,
	disziplinarFortgesetzt: 8,
	entlassungen: 3,
	entlassungBestandskraeftig: 1,
	entlassungAngefochten: 2,
	verboteUrspruenglich: 6,
	verboteWeiter: 2,
	wiederImDienst: 1,
	freiwilligAusgeschieden: 1,
	src: 'Hessisches Innenministerium · 01.12.2026',
} as const;

/** Neuaufstellung (IM, 01.12.2026) mit Status. */
export type MassnahmeStatus = 'umgesetzt' | 'in-umsetzung' | 'geplant';
export const NEUAUFSTELLUNG: {text: string; status: MassnahmeStatus; main?: boolean}[] = [
	{text: 'NEUE REVIERLEITUNG', status: 'umgesetzt', main: true},
	{text: 'DIENSTGRUPPE NEU AUFGESTELLT', status: 'umgesetzt', main: true},
	{text: 'MEHR ERFAHRENE KRÄFTE', status: 'geplant', main: true},
	{text: 'INTERNE KONTROLLE + PRÄVENTION', status: 'umgesetzt', main: true},
	{text: 'Personalgespräche + Supervision', status: 'umgesetzt'},
	{text: 'BAO Zeil + Anzeigenaufnahmedienst', status: 'umgesetzt'},
	{text: 'Zentrale Meldestelle (seit 12/2025)', status: 'umgesetzt'},
	{text: 'Umbau Wachbereich', status: 'in-umsetzung'},
];

/** Stellungnahmen – wörtlich bzw. ausdrücklich als sinngemäß markiert. */
export const STELLUNGNAHMEN = [
	{who: 'INNENMINISTER POSECK', quote: '„Fehlverhalten muss Konsequenzen haben.“', date: '01.12.2026', verbatim: true},
	{who: 'GdP HESSEN · MOHRHERR', quote: '„Eine Anklage ist kein Schuldspruch …“', date: '01.12.2026', verbatim: true},
] as const;

/** Verfahrensschritte (StPO): bestätigt ist nur die Anklageerhebung. */
export const VERFAHREN: {text: string; done: boolean}[] = [
	{text: 'ANKLAGE ERHOBEN', done: true},
	{text: 'GERICHTLICHE PRÜFUNG', done: false},
	{text: 'MÖGLICHE HAUPTVERHANDLUNG', done: false},
];
