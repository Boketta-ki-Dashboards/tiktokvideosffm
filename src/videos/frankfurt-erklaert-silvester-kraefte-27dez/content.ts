/**
 * Inhalte #46 „490 statt 230“ (FrankfurtRedNews, So 27.12.2026). Alle Fakten aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“
 * in references/frankfurt-erklaert-silvester-kraefte-27dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

export const COVER = {zeilen: ['490 KRÄFTE', 'FÜR SILVESTER'] as const, sub: 'STATT 230', hinweis: 'MEHR ALS DOPPELT SO VIELE', thumb: 'FRANKFURT · PLANUNG · STAND 27.12.2026'} as const;
export const TITEL = '490 STATT 230 – SO BEREITET SICH FRANKFURT AUF SILVESTER VOR';
export const VORSCHAU = '490 statt 230: Für die Silvesternacht plant Frankfurt mit mehr als doppelt so vielen Feuerwehr- und Rettungskräften wie sonst.';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🚒🚑 490 statt 230 – so bereitet sich Frankfurt auf Silvester vor! 🎆🏙️';

export const FRAGE = {zeilen: ['WIE FEIERT IHR', 'SILVESTER?']} as const;
export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: QUELLEN.plan},
	{from: 'c2', text: QUELLEN.bilanz},
	{from: 'e1', text: QUELLEN.regel},
	{from: 'f1', text: QUELLEN.abfall},
	{from: 'g2', text: QUELLEN.plan},
	{from: 'cta', text: `${STAND} · Veröffentlichung 27.12.2026`},
] as const;
