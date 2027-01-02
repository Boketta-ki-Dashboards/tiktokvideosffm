/**
 * Inhalte #44 „800 Jahre Frankfurt in einem alten Bankarchiv“ (FrankfurtRedNews, Fr 25.12.2026). Alle Fakten aus data/fakten.ts;
 * Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-city-of-wow-25dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

export const COVER = {zeilen: ['800 JAHRE', 'FRANKFURT'] as const, frage: 'IM BANKARCHIV?', thumb: 'BIS 12. JANUAR · ILLUSTRATION'} as const;
export const TITEL = '800 JAHRE FRANKFURT IN EINEM ALTEN BANKARCHIV – FRANKFURT: CITY OF WOW!';
export const VORSCHAU = '800 Jahre Frankfurt in einem ehemaligen Bankarchiv? Die Ausstellung „City of WOW!“ wurde bis 12. Januar verlängert.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🏙️⏳ 800 Jahre Frankfurt in einem alten Bankarchiv? | City of WOW! 🎥✨';

export const FRAGE = {zeilen: ['WELCHE ZEIT WÜRDET', 'IHR ERLEBEN?'], symbole: ['FACHWERK', 'STADION', 'SKYLINE']} as const;
export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: QUELLEN.live},
	{from: 'b2', text: QUELLEN.live},
	{from: 'c1', text: QUELLEN.veranstalter},
	{from: 'd1', text: QUELLEN.themen},
	{from: 'f1', text: QUELLEN.dauer},
	{from: 'f3', text: QUELLEN.live},
	{from: 'g1', text: QUELLEN.live},
	{from: 'g2', text: QUELLEN.veranstalter},
	{from: 'h1', text: QUELLEN.besuch},
	{from: 'cta', text: `${STAND} · Veröffentlichung 25.12.2026`},
] as const;
