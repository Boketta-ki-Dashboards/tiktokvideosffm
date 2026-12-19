/**
 * Inhalte #25 „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (FrankfurtRedNews, produziert 03.12.2026).
 * Alle Zahlen/Angaben kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-explosion-berger-strasse/sources.md.
 */
import {EREIGNIS, STAND} from './data/fakten.ts';

export {STAND};

export const COVER = {
	big: ['SCHON WIEDER', 'EINE EXPLOSION!'],
	kicker: `${EREIGNIS.strasse.toUpperCase()} · FRANKFURT-${EREIGNIS.stadtteil.toUpperCase()}`,
	tag: 'GEWALT AUF BESTELLUNG?',
	thumb: `POLIZEI FRANKFURT · ${EREIGNIS.date}`,
} as const;

export const THEMA = 'ERNEUTE EXPLOSION IN FRANKFURT – GEWALT AUF BESTELLUNG?';

export const OUTRO = {
	question: ['HABT IHR SCHON MAL VON', '„VIOLENCE AS A SERVICE“ GEHÖRT?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'e1', text: 'Polizeipräsidium Frankfurt, Pressemitteilung 03.12.2026, 10:15 Uhr · hessenschau 03.12.2026'},
	{from: 's1', text: 'Polizei Frankfurt 03.12.2026 · Pressemitteilung 17.09.2026'},
	{from: 's2', text: 'Hessisches Innenministerium, Pressemitteilung 18.09.2026'},
	{from: 's3', text: 'Polizei Frankfurt 17.09. und 19.11.2026 · hessenschau (dpa) 18.09.2026'},
	{from: 'n1', text: 'Polizeipräsidium Frankfurt, Pressemitteilung 19.11.2026, 11:48 Uhr'},
	{from: 'v1', text: 'Polizeipräsidium Frankfurt, Pressemitteilung 03.12.2026, 10:15 Uhr'},
	{from: 'v2', text: 'Hessisches Innenministerium, Pressemitteilungen 18.09. und 30.11.2026'},
	{from: 'v3', text: 'Allgemeiner Hinweis der Redaktion · Notruf Polizei 110'},
	{from: 'm1', text: 'Hessisches Innenministerium, Pressemitteilung 30.11.2026 (Stand Anfang Oktober 2026)'},
	{from: 'm3', text: 'Innenministerium 30.11.2026 · dpa 02.12.2026 · Europol-Taskforce laut eucrim 2025'},
	{from: 'o1', text: `Polizei Frankfurt 03.12.2026 · ${STAND.label}`},
	{from: 'cta', text: STAND.label},
] as const;
