/**
 * Inhalte #38 „Was geht am Wochenende in Frankfurt?“ (FrankfurtRedNews, Veröffentlichung Sa 19.12.2026). Alle Fakten kommen aus
 * data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-weekend-19dez/sources.md.
 */
import {QUELLEN, STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: keine Folgennummer, kein Countdown, kein vergangener Freitag. */
export const COVER = {
	zeilen: ['WAS GEHT AM', 'WOCHENENDE?'] as const,
	unterzeile: '19.–20. DEZEMBER 2026',
	frei: '1 TIPP KOSTENLOS',
	thumb: `HR3 WEIHNACHTSSINGEN · LIVE-SHOW IM GUTLEUT · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'WAS GEHT AM WOCHENENDE IN FRANKFURT? – 19. UND 20. DEZEMBER 2026';
export const VORSCHAU = 'Zwei Abendtipps für Frankfurt – einer davon mit freiem Eintritt.';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'Deutsche Bank Park · Milchsackfabrik · Landungsbrücken – Angaben der Veranstalter'},
	{from: 'b1', text: QUELLEN.stadion},
	{from: 'b4', text: `${QUELLEN.stadion} · Preisliste, keine Verfügbarkeitsangabe`},
	{from: 'b5', text: QUELLEN.besucher},
	{from: 'c1', text: `${QUELLEN.milchsack} · Karte: ${QUELLEN.osm}`},
	{from: 'c3', text: `${QUELLEN.milchsack} · Bühnen als Illustration`},
	{from: 'c4', text: QUELLEN.landungsbruecken},
	{from: 'c6', text: `${QUELLEN.radiox} · ${QUELLEN.milchsack}`},
	{from: 'd1', text: STAND},
	{from: 'cta', text: `${STAND} · Veröffentlichung 19.12.2026`},
] as const;
