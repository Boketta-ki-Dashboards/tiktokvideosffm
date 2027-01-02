/**
 * Inhalte #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“ (FrankfurtRedNews, Veröffentlichung Di 22.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-waldstadion-22dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Frage, kein beschlossener Neubau – beide Zeilen mit Fragezeichen, keine Folgennummer. */
export const COVER = {
	zeilen: ['80.000 FANS?', 'NEUES WALDSTADION?'] as const,
	unterzeile: 'DIE IDEE DER EINTRACHT',
	hinweis: 'KEIN BESCHLUSS',
	thumb: `HEUTE 60.100 PLÄTZE · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'EIN NEUES WALDSTADION FÜR BIS ZU 80.000 FANS?';
export const VORSCHAU = 'Ein neues Waldstadion für bis zu 80.000 Fans? Was die Eintracht will und was die Stadt sagt.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🏟️🦅 Ein neues Waldstadion für bis zu 80.000 Fans? 🦅🏟️';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `${QUELLEN.hr} · Hellmann im kicker`},
	{from: 'a2', text: `${QUELLEN.eintracht} · ${QUELLEN.hr}`},
	{from: 'b1', text: `${QUELLEN.eintracht} · ${QUELLEN.betreiber}`},
	{from: 'b2', text: `${QUELLEN.fnp} · Differenz: eigene Berechnung`},
	{from: 'c1', text: QUELLEN.fnp},
	{from: 'd1', text: `${QUELLEN.hr} · ${QUELLEN.fnp}`},
	{from: 'e1', text: `${QUELLEN.hr} · Hellmann im kicker`},
	{from: 'f1', text: `${QUELLEN.hr} · ${QUELLEN.osm}`},
	{from: 'f2', text: `${QUELLEN.hr} · Auskunft der Stadiongesellschaft vom 17.12.`},
	{from: 'f3', text: `${QUELLEN.hr} · Angabe eines Eintracht-Sprechers`},
	{from: 'f4', text: `${QUELLEN.hr} · ${QUELLEN.anfahrt} · ${QUELLEN.osm}`},
	{from: 'g1', text: `${QUELLEN.hr} · ${QUELLEN.fnp}`},
	{from: 'g2', text: STAND},
	{from: 'cta', text: `${STAND} · Veröffentlichung 22.12.2026`},
] as const;
