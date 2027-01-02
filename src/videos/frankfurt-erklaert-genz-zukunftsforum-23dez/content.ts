/**
 * Inhalte #42 „Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus?“ (FrankfurtRedNews, Veröffentlichung Mi 23.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-zukunftsforum-23dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Gespräch als Tatsache, Ergebnis als Frage – keine beschlossene Veränderung, keine Folgennummer. */
export const COVER = {
	zeilen: ['GEN Z TRIFFT', 'DIE POLITIK'] as const,
	frage: 'WAS KAM RAUS?',
	hinweis: 'ZUKUNFTSFORUM IM MOMEM',
	thumb: `FRANKFURT · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z TRIFFT FRANKFURTER POLITIK – WAS KAM BEIM GESPRÄCH HERAUS?';
export const VORSCHAU = 'Gen Z trifft Frankfurter Politik: Was Jugendliche im MOMEM gefordert haben und was 2027 passieren soll.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🎙️🏙️ Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus? 💬👀';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `${QUELLEN.fr} · ${QUELLEN.stadt}`},
	{from: 'b1', text: `${QUELLEN.stadtVia} · ${QUELLEN.momem}`},
	{from: 'c1', text: `${QUELLEN.stadtVia} · FR, 18.12.2026`},
	{from: 'd1', text: `${QUELLEN.stadtVia} · FR, 18.12.2026`},
	{from: 'e1', text: `${QUELLEN.fr} · FNP, 19.12.2026`},
	{from: 'e2', text: QUELLEN.fr},
	{from: 'f1', text: QUELLEN.fr},
	{from: 'g1', text: `${QUELLEN.fr} · FNP, 19.12.2026`},
	{from: 'g2', text: `${QUELLEN.stadtVia} · FR, 18.12.2026`},
	{from: 'g3', text: QUELLEN.stadtVia},
	{from: 'h1', text: QUELLEN.fr},
	{from: 'i1', text: QUELLEN.stadtVia},
	{from: 'i2', text: QUELLEN.fr},
	{from: 'j1', text: STAND},
	{from: 'cta', text: `${STAND} · Veröffentlichung 23.12.2026`},
] as const;
