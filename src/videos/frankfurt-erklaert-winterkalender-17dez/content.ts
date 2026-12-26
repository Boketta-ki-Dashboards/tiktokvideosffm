/**
 * Inhalte #37 „Frankfurts Winterkalender 2026 – Was du in den letzten zwei Wochen 2026 noch in Frankfurt machen solltest“
 * (FrankfurtRedNews, Veröffentlichung Do 17.12.2026). Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und
 * „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-winterkalender-17dez/sources.md.
 */
import {STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: keine Folgennummer, kein Countdown. */
export const COVER = {
	gross: 'FRANKFURT',
	zeilen: ['4 TIPPS BIS', 'JAHRESENDE'] as const,
	unterzeile: '17.–31. DEZEMBER 2026',
	thumb: `MARKT · STADTGELÄUTE · DFF · WINTERLICHTER · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'FRANKFURT: 4 TIPPS BIS JAHRESENDE – DER WINTERKALENDER 2026';
export const VORSCHAU = 'Was du in den letzten zwei Wochen 2026 noch in Frankfurt machen solltest.';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'Frankfurt Tourismus · Stadt Frankfurt · DFF · Palmengarten – Angaben der Veranstalter'},
	{from: 'b1', text: 'Tourismus+Congress GmbH Frankfurt, Pressemitteilung 12.11.2026'},
	{from: 'b2', text: 'Frankfurt Tourismus, Meldung 27.11.2026 · Projektion als Illustration'},
	{from: 'c1', text: 'Stadt Frankfurt, Mitteilung 16.12.2026 (laut t-online) · Frankfurt Tourismus, Programm 2026'},
	{from: 'c3', text: 'Stadt Frankfurt, Mitteilung 16.12.2026 (laut t-online) · stilisiert, kein Originalton'},
	{from: 'c4', text: 't-online 16.12.2026 · Stadt Frankfurt (Hörorte 2022/23) · Karte: © OpenStreetMap-Mitwirkende'},
	{from: 'd1', text: 'DFF, Öffnungszeiten an den Feiertagen 2026 (Ausstellungen)'},
	{from: 'e1', text: 'Palmengarten – Winterlichter 2026/27 (FAQ) · 27.–30.12. = unser Besuchsvorschlag'},
	{from: 'e4', text: 'Palmengarten – Winterlichter 2026/27 (FAQ): Einlass-Zeitfenster, Kontingent begrenzt'},
	{from: 'q1', text: STAND},
	{from: 'cta', text: `${STAND} · Veröffentlichung 17.12.2026`},
] as const;
