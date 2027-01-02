/**
 * Inhalte #33 „Gen Z regelt – so lief der Protesttag bundesweit wirklich ab“ (FrankfurtRedNews, Veröffentlichung So 13.12.2026).
 * Alle Zahlen kommen aus data/staedte.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-bundesbilanz-12dez/sources.md.
 */
import {DATEN, QUELLEN, STAND} from './data/staedte.ts';

export {DATEN, STAND};

/** Titelbild: „GEN Z REGELT: WIE VIELE KAMEN WIRKLICH?“ – Frage statt Behauptung, keine Gesamtzahl, keine Krawallbilder. */
export const COVER = {
	kicker: 'GEN Z REGELT',
	big: ['WIE VIELE', 'KAMEN WIRKLICH?'],
	datum: '12. DEZEMBER · BUNDESWEIT',
	quelle: {top: 'ERWARTET · GEMELDET · OFFEN', sub: 'Polizeiangaben aus den Städten'},
	thumb: `KEINE GESAMTZAHL · ALLE ZAHLEN MIT QUELLE · ${STAND.short.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z REGELT – SO LIEF DER PROTESTTAG BUNDESWEIT WIRKLICH AB';
export const VORSCHAU = 'GEN Z REGELT: WIE VIELE KAMEN WIRKLICH?';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `Bundesweiter Aktionstag am ${DATEN.veranstaltung} · ${STAND.label}`},
	{from: 'b1', text: 'Polizeiangaben aus den Städten – verschiedene Zeitpunkte, nicht addierbar'},
	{from: 'c1', text: QUELLEN.pdLeipzig442.kurz},
	{from: 'c2', text: `${QUELLEN.pdLeipzig443.kurz} · 2.300 beim Start (18:25 Uhr)`},
	{from: 'd1', text: QUELLEN.polHh261211.kurz},
	{from: 'd2', text: `Zahl laut Polizei · ${QUELLEN.dpaHamburg.kurz}`},
	{from: 'd5', text: `${QUELLEN.dpaHamburg.kurz} · Demo des Bündnisses „Zeit zum Handeln“`},
	{from: 'e1', text: QUELLEN.dpaBayern.kurz},
	{from: 'e2', text: `${QUELLEN.ppStuttgart.kurz} · Erfurt: ${QUELLEN.dpaErfurt.kurz}`},
	{from: 'e3', text: `${QUELLEN.pdDresden622.kurz} · Köln: keine Zahl gefunden · ${STAND.short}`},
	{from: 'f1', text: QUELLEN.ordnungsamtFfm.kurz},
	{from: 'f2', text: `${QUELLEN.hessenschau.kurz} · ${QUELLEN.tOnline.kurz}`},
	{from: 'g1', text: 'Summe einzelner Städte ist keine Gesamtbilanz'},
	{from: 'g2', text: `${QUELLEN.presseportalFfm.kurz} · ${STAND.short}`},
	{from: 'cta', text: `${STAND.label} · Veröffentlichung ${DATEN.veroeffentlichung}`},
] as const;
