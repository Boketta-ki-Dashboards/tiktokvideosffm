/**
 * Inhalte #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“ (FrankfurtRedNews, produziert 08.12.2026).
 * Alle Zahlen kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-alkohol-klinikfaelle/sources.md.
 */
import {DEFINITION, HESSEN_VERLAUF, KENNZAHLEN, plusProzent, STAND} from './data/fakten.ts';

export {STAND};

/** Titelbild (Auftrag): „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ + „Frankfurt & Hessen“, 3D-Klinik, große 586 – bewusst anders als #28 (keine Epochen-Skyline). */
export const COVER = {
	kicker: 'ALKOHOLVERGIFTUNGEN · BEZUGSJAHR 2025',
	big: ['WENIGER ALKOHOL', 'MEHR KLINIKFÄLLE?'],
	zusatz: 'Frankfurt & Hessen',
	zahl: HESSEN_VERLAUF[2025],
	zahlLabel: 'Klinikfälle · Hessen · 10–19 Jahre',
	plus: plusProzent(KENNZAHLEN.prozentVorjahr),
	tag: 'STATIONÄRE BEHANDLUNGSFÄLLE 2025',
	thumb: `LAUT DAK · DATEN: STATISTISCHES LANDESAMT · STAND ${STAND.date}`,
} as const;

/** Vorschau-Überschrift (Auftrag) – nur für Beschreibung/Prüfbogen. */
export const VORSCHAU = 'WENIGER ALKOHOL, MEHR KLINIKFÄLLE?';
export const TITEL = 'FRANKFURTS JUGEND TRINKT WENIGER – WARUM STEIGEN HESSENS KLINIKFÄLLE?';

/** Kommentarfrage (Auftrag, Variante 1) – keine Frage nach eigenem Konsum oder eigener Gesundheit. */
export const OUTRO = {
	question: ['WIRD AN SCHULEN GENUG ÜBER DIE', 'RISIKEN VON ALKOHOL AUFGEKLÄRT?'],
	comment: 'Schreibt eure Meinung in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Schlussbild. */
export const SCHLUSS = {
	lines: ['WENIGER KONSUM', 'RISIKEN BLEIBEN'],
	note: 'Die Ursachen des hessischen Anstiegs sind noch nicht abschließend geklärt.',
} as const;

const DAK_HE = 'DAK-Gesundheit Hessen, 07.12.2026 · Daten: Hessisches Statistisches Landesamt';

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'r1', text: 'Rückblick: Frankfurter Drogentrendstudie MoSyD 2025/26, vorgestellt am 03.12.2026'},
	{from: 'r2', text: `${DAK_HE}`},
	{from: 'h1', text: `${DAK_HE} · ${DEFINITION.mehrfach.split(':')[0]}`},
	{from: 'h2', text: 'DAK-Gesundheit Hessen, Mitteilungen 2023–2026 · +10,8 % = eigene Rechnung aus 529 und 586'},
	{from: 'g1', text: `${DAK_HE} · Prozentwerte eigene Rechnung`},
	{from: 'd1', text: 'DAK-Gesundheit, 07.12.2026 · Daten: Statistisches Bundesamt · keine Rangliste der Länder'},
	{from: 'k1', text: 'MoSyD 2025/26 (Institut für Suchtforschung) ↔ Krankenhausstatistik (DAK, HSL) · Methodik: Destatis'},
	{from: 'p1', text: 'JJ e.V., Jugendberatung und Suchthilfe Am Merianplatz: Seite „Hart am Limit (HaLT)“, abgerufen 08.12.2026'},
	{from: 'p2', text: 'DAK-Gesundheit Hessen, 07.12.2026: Kampagne „bunt statt blau“ wird 2027 fortgesetzt'},
	{from: 'p3', text: 'DAK-Gesundheit Hessen, 07.12.2026 · Ursachen des Anstiegs laut Quellen nicht abschließend geklärt'},
	{from: 'cta', text: STAND.label},
] as const;
