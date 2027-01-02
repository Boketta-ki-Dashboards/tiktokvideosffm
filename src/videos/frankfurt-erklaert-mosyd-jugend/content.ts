/**
 * Inhalte #28 „Frankfurts Jugend im Wandel: 2002 vs. 2026“ (FrankfurtRedNews, produziert 07.12.2026).
 * Alle Zahlen kommen aus data/fakten.ts; Belege, Seitenzahlen, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-mosyd-jugend/sources.md.
 */
import {ABSTINENZ, STAND, STUDIE} from './data/fakten.ts';

export {STAND};

export const COVER = {
	kicker: `DROGENTRENDSTUDIE ${STUDIE.name}`,
	big: ['FRANKFURTS JUGEND', '2002 VS. 2026'],
	zusatz: 'WIE SICH EINE GENERATION VERÄNDERT',
	tag: 'NOCH NIE ALKOHOL, TABAK ODER DROGEN',
	from: ABSTINENZ.lebenszeit['2002'],
	to: ABSTINENZ.lebenszeit['2025/26'],
	thumb: `LAUT FRANKFURTER DROGENTRENDSTUDIE ${STUDIE.name} · STAND ${STAND.date}`,
} as const;

export const THEMA = 'WIE SICH FRANKFURTS JUGEND VERÄNDERT HAT';

/** Kommentarfrage (Auftrag, Variante 1) – keine Frage nach eigenem Konsum oder eigener psychischer Gesundheit. */
export const OUTRO = {
	question: ['WAS GLAUBT IHR: WARUM HAT SICH', 'SO VIEL VERÄNDERT?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'j1', text: 'MoSyD 2025/26 laut hessenschau (dpa) und Radio Frankfurt, 03.12.2026 · 2002: MoSyD-Jahresbericht 2024'},
	{from: 'm1', text: 'hessenschau (dpa) und Radio Frankfurt, 03.12.2026 · Frankfurter Rundschau nennt 1.155 Ausgewertete'},
	{from: 'a1', text: 'Eigene Rechnung: 28 ÷ 4 = 7 · Fragen seit 2002 teils angepasst (MoSyD-Jahresbericht 2024, S. 56, 58)'},
	{from: 'a2', text: 'hessenschau und Radio Frankfurt, 03.12.2026 · Vergleichswerte: MoSyD-Jahresbericht 2024, S. 64–65'},
	{from: 'c1', text: 'hessenschau, Frankfurter Rundschau, FRIZZ Frankfurt · 2002/2024: MoSyD-Jahresbericht 2024, S. 71–72'},
	{from: 'z1', text: 'hessenschau und Radio Frankfurt, 03.12.2026 · 2002 alle Tabakprodukte: MoSyD-Jahresbericht 2024, S. 58'},
	{from: 'w1', text: 'Studienleiter Bernd Werse laut hessenschau (dpa), 03.12.2026 · Gründe 2024: Jahresbericht 2024, S. 42'},
	{from: 'd1', text: 'Frankfurter Rundschau und hessenschau, 03.12.2026 · Kategorien nicht addierbar'},
	{from: 'p1', text: 'Frankfurter Rundschau, 03.12.2026 · FRIZZ Frankfurt · 2020–2024: MoSyD-Jahresbericht 2024, S. 102–103'},
	{from: 'p2', text: 'MoSyD 2025/26, Institut für Suchtforschung (Frankfurt UAS), vorgestellt am 03.12.2026'},
	{from: 'cta', text: STAND.label},
] as const;
