/**
 * Inhalte #26 „Gen Z regelt: Bundesweite Konferenz in Frankfurt“ (FrankfurtRedNews, produziert 04.12.2026).
 * Alle Zahlen/Angaben kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-konferenz/sources.md.
 */
import {KONFERENZ, STAND} from './data/fakten.ts';

export {STAND};

export const COVER = {
	kicker: KONFERENZ.titel,
	big: ['GEN Z TRIFFT SICH', 'IN FRANKFURT!'],
	tag: 'EINE WOCHE VOR DEM 12.12.',
	thumb: `VERANSTALTERANKÜNDIGUNG · STAND ${STAND.date}`,
} as const;

export const THEMA = 'GEN Z REGELT: BUNDESWEITE KONFERENZ IN FRANKFURT – WAS PASSIERT VOR DEM 12. DEZEMBER?';

export const OUTRO = {
	question: ['WELCHE FRAGEN SIND FÜR EUCH', 'VOR DEM 12. DEZEMBER NOCH OFFEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'k1', text: 'Radio Frankfurt und Frankfurter Info (Ankündigung „Gen Z regelt“), beide 03.12.2026'},
	{from: 'k2', text: 'Website „Gen Z regelt“, Abruf 04.12.2026, 20:47 Uhr'},
	{from: 'p1', text: 'Frankfurter Info (Text „Gen Z regelt“) und Radio Frankfurt, 03.12.2026'},
	{from: 'r1', text: 'Hessisches Innenministerium, Bilanz 21.11.2026 · hessenschau 20.11.2026'},
	{from: 'r2', text: 'Hessisches Innenministerium, Bilanz 21.11.2026 · Erwartung: Pressemitteilung 18.11.2026'},
	{from: 'a1', text: 'Website „Generation Aufbruch“, Pressemitteilung 18.11.2026 (Abruf 04.12.2026, 20:49 Uhr)'},
	{from: 'a2', text: 'Websites „Gen Z regelt“ (20:47 Uhr) und „Generation Aufbruch“ (20:49 Uhr), 04.12.2026'},
	{from: 'z1', text: 'Website „Gen Z regelt“, eigene Abrufe 26.11., 30.11. und 04.12.2026'},
	{from: 'f1', text: 'Website „Gen Z regelt“, Abrufe 30.11.2026 und 04.12.2026, 20:47 Uhr'},
	{from: 'f3', text: 'Website „Generation Aufbruch“, Abruf 04.12.2026, 20:49 Uhr'},
	{from: 'o1', text: `Polizei Frankfurt, Innenministerium: keine Mitteilung zu 05.12./12.12. gefunden · Stand ${STAND.date}, ${STAND.time} Uhr`},
	{from: 'cta', text: STAND.label},
] as const;
