/**
 * Inhalte #43 „Halloween-Update: zweiter Tatverdächtiger abgeschoben und bis zu 600.000 Euro für Geschäfte“ (FrankfurtRedNews, Do 24.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-halloween-update-24dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: zwei getrennte Neuigkeiten, Betrag immer mit „bis zu“ und „für Geschäfte“. */
export const COVER = {
	zeilen: ['HALLOWEEN-UPDATE', 'ZWEITE ABSCHIEBUNG'] as const,
	hilfe: 'BIS ZU 600.000 €',
	hilfeSub: 'HILFE FÜR GESCHÄFTE · GESAMTFONDS',
	thumb: `ZEIL · ILLUSTRATION · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'HALLOWEEN-UPDATE: ZWEITE ABSCHIEBUNG UND BIS ZU 600.000 € HILFE FÜR GESCHÄFTE';
export const VORSCHAU = 'Halloween-Update: Zweiter Tatverdächtiger abgeschoben – und diese Frist gilt jetzt für geschädigte Geschäfte.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '📰🏙️ Halloween-Update: Zweite Abschiebung und bis zu 600.000 € Hilfe für Geschäfte 📋💶';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: QUELLEN.innen},
	{from: 'a2', text: QUELLEN.fonds},
	{from: 'b1', text: QUELLEN.innen},
	{from: 'd1', text: `${QUELLEN.innen} · § 58 AufenthG`},
	{from: 'e1', text: QUELLEN.fonds},
	{from: 'cta', text: `${STAND} · Veröffentlichung 24.12.2026`},
] as const;
