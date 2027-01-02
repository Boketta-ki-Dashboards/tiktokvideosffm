/**
 * Inhalte #45 „Ein Kino in der Alten Brücke? – Innenstadtfonds“ (FrankfurtRedNews, Sa 26.12.2026). Alle Fakten aus data/fakten.ts;
 * Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-innenstadtfonds-26dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

export const COVER = {zeilen: ['EIN KINO', 'IN DER BRÜCKE?'] as const, sub: 'FRANKFURTS INNENSTADT', hinweis: 'POP-UP · SEPTEMBER 2026', thumb: 'ALTE BRÜCKE · ILLUSTRATION · STAND 26.12.2026'} as const;
export const TITEL = 'EIN KINO IN DER ALTEN BRÜCKE? – SO BELEBT FRANKFURT SEINE INNENSTADT';
export const VORSCHAU = 'Ein Kino mitten in der Alten Brücke? In Frankfurt gab es das tatsächlich – dank eines neuen Fonds für Ideen aus der Stadt.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🎬🌉 Ein Kino in der Alten Brücke? So belebt Frankfurt seine Innenstadt 🏙️✨';

export const FRAGE = {zeilen: ['WAS FEHLT EUCH', 'IN FRANKFURTS MITTE?']} as const;
export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: QUELLEN.kino},
	{from: 'a2', text: QUELLEN.bilanz},
	{from: 'b1', text: QUELLEN.fonds},
	{from: 'd1', text: QUELLEN.auswahl},
	{from: 'd2', text: QUELLEN.bilanz},
	{from: 'd3', text: QUELLEN.auswahl},
	{from: 'e1', text: QUELLEN.musik},
	{from: 'f1', text: QUELLEN.saft},
	{from: 'g1', text: QUELLEN.kino},
	{from: 'h1', text: QUELLEN.kunst},
	{from: 'i1', text: QUELLEN.werk},
	{from: 'k1', text: QUELLEN.bilanz},
	{from: 'cta', text: `${STAND} · Veröffentlichung 26.12.2026`},
] as const;
