/**
 * Inhalte #34 „Gen Z regelt – warum kommen immer weniger Menschen?“ (FrankfurtRedNews, Veröffentlichung Mo 14.12.2026).
 * Alle Zahlen kommen aus data/verlauf.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-rueckgang-14dez/sources.md.
 */
import {STAND, STAND_KURZ} from './data/verlauf.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Frage statt Behauptung – keine Krawallbilder, keine Wertung der Bewegung. */
export const COVER = {
	kicker: 'GEN Z REGELT',
	big: ['WARUM KOMMEN', 'IMMER WENIGER?'],
	datum: 'HALLOWEEN → 20.11. → 12.12.',
	quelle: {top: 'MÖGLICHE GRÜNDE IM CHECK', sub: 'Gewaltbilder · Streit · Themen · Polizei · Regen'},
	thumb: `ZAHLEN MIT QUELLE · URSACHEN NICHT ABSCHLIESSEND GEKLÄRT · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z REGELT – WARUM KOMMEN IMMER WENIGER MENSCHEN?';
export const VORSCHAU = 'GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'Polizei laut hessenschau, 31.10.2026 · Ausschreitungen erst nach der Demo'},
	{from: 'b1', text: 'Hessisches Innenministerium, Bilanz vom 21.11.2026'},
	{from: 'b3', text: 'hessenschau, 12.12.2026, 17:35 Uhr · Vorab-Erwartungen: Ordnungsamt'},
	{from: 'b4', text: 't-online (13.12.) ordnet die Zahlen anders zu · Demos nicht addierbar'},
	{from: 'c1', text: 'Polizeidirektion Leipzig, Mitteilungen vom 31.10., 20.11. und 12.12.2026'},
	{from: 'c2', text: 'Eigene Rechnung · gerundete Polizeizahlen, unterschiedliche Zeitpunkte'},
	{from: 'c3', text: 'Polizei laut t-online (31.10.) und dpa (12.12.) · kein Prozentwert'},
	{from: 'd2', text: 'Andreas Zick, Uni Bielefeld, im Interview mit ZDFheute, 20.11.2026'},
	{from: 'e1', text: 'hessenschau, 21.11.2026, 12:17 Uhr'},
	{from: 'e2', text: 'Nina Kolleck, Uni Potsdam, bei ZDFheute, 01.11.2026'},
	{from: 'e3', text: 'Andreas Zick bei ZDFheute, 20.11.2026'},
	{from: 'f1', text: 'taz, 13.12.2026, 14:50 Uhr · Hamburg'},
	{from: 'g1', text: 'hessenschau, 21.11.2026, 12:17 Uhr'},
	{from: 'h1', text: `Einordnung FrankfurtRedNews · ${STAND}`},
	{from: 'cta', text: `${STAND} · Veröffentlichung 14.12.2026`},
] as const;
