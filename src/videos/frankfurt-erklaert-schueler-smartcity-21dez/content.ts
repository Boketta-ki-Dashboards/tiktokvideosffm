/**
 * Inhalte #40 „Schüler planen Frankfurts Zukunft“ (FrankfurtRedNews, Veröffentlichung Mo 21.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-schueler-smartcity-21dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: angekündigtes Projekt – kein „Schüler entscheiden“, keine Folgennummer. */
export const COVER = {
	zeilen: ['SCHÜLER PLANEN', 'FRANKFURTS ZUKUNFT'] as const,
	unterzeile: 'SMART-CITY-PROJEKT · START 2027',
	hinweis: 'MITREDEN ≠ ENTSCHEIDEN',
	thumb: `ANGEKÜNDIGT · 4 SCHULEN VORGESEHEN · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'SCHÜLER PLANEN FRANKFURTS ZUKUNFT';
export const VORSCHAU = 'Schüler planen Frankfurts Zukunft – was passiert mit ihren Ideen?';

/** TikTok-Überschrift (≤ 90 Zeichen, je zwei Emojis vorn und hinten) – identisch in references/…/tiktok-text.md. */
export const TIKTOK_TITEL = '🏙️🎬 So sollen Frankfurter Schüler ihre Stadt mitgestalten 🎬🏙️';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `${QUELLEN.dss} · Einordnung FrankfurtRedNews`},
	{from: 'b1', text: `${QUELLEN.dss} · ${QUELLEN.stadt}`},
	{from: 'b2', text: QUELLEN.linkedin},
	{from: 'c1', text: `${QUELLEN.dss} · Datenebenen schematisch`},
	{from: 'c2', text: `${QUELLEN.dss} · Beispiel, Karte: © OpenStreetMap-Mitwirkende`},
	{from: 'd1', text: QUELLEN.dss},
	{from: 'e1', text: `${QUELLEN.schulen} · Karte: © OpenStreetMap-Mitwirkende`},
	{from: 'e2', text: `${QUELLEN.schulen} · ${QUELLEN.sbo}`},
	{from: 'f1', text: QUELLEN.dss},
	{from: 'f2', text: `${QUELLEN.dss} · Aussage der Bildungsdezernentin`},
	{from: 'g1', text: `Einordnung FrankfurtRedNews · ${STAND}`},
	{from: 'cta', text: `${STAND} · Veröffentlichung 21.12.2026`},
] as const;
