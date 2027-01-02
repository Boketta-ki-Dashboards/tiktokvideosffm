/**
 * Inhalte #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ (FrankfurtRedNews, Veröffentlichung So 20.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-silvester-januar-20dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Frage statt Behauptung – keine „ABGESAGT“-Schlagzeile, kein Countdown, keine Folgennummer. */
export const COVER = {
	zeilen: ['GEN Z IN FRANKFURT', 'WAS IST BELEGT?'] as const,
	unterzeile: 'SILVESTER ODER 16. JANUAR?',
	hinweis: 'LOKALER AUFRUF ≠ BUNDESINITIATIVE',
	thumb: `ZWEI DATEN · DREI QUELLEN · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z IN FRANKFURT: WAS GILT AN SILVESTER, WAS AM 16. JANUAR?';
export const VORSCHAU = 'Gen Z in Frankfurt: Was gilt an Silvester – und was am 16. Januar?';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🗓️🏙️ Gen Z in Frankfurt: Was gilt an Silvester und am 16. Januar? 🏙️🗓️';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'Frankfurter Info · RND, 16.12.2026 · Gen Z regelt, Website – Einordnung FrankfurtRedNews'},
	{from: 'b1', text: QUELLEN.lokal},
	{from: 'b2', text: `${QUELLEN.lokal} · Nachbildung`},
	{from: 'b3', text: 'Einordnung FrankfurtRedNews · Termineintrag = Eigenangabe'},
	{from: 'c1', text: QUELLEN.rnd},
	{from: 'c3', text: `${QUELLEN.rnd} · Einordnung FrankfurtRedNews`},
	{from: 'c4', text: QUELLEN.faq},
	{from: 'd1', text: `${QUELLEN.website} · Nachbildung`},
	{from: 'd2', text: `${QUELLEN.website} · Karte: Natural Earth`},
	{from: 'e1', text: QUELLEN.behoerde},
	{from: 'f1', text: `Einordnung FrankfurtRedNews · ${STAND}`},
	{from: 'cta', text: `${STAND} · Veröffentlichung 20.12.2026`},
] as const;
