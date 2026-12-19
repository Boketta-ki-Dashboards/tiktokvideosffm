/**
 * Inhalte #32 „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“ (FrankfurtRedNews, Veröffentlichung Sa 12.12.2026,
 * Fassung ZEITBEZUG 'heute' auf Wunsch des Kanalbetreibers). Alle Angaben kommen aus data/bilanz.ts; Belege, Abrufzeiten und
 * „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-genz-behoerdenbilanz-12dez/sources.md.
 */
import {DATEN, ERGEBNIS, QUELLEN, STAND, ZEITBEZUG} from './data/bilanz.ts';

export {STAND, ZEITBEZUG};

/**
 * Titelbild. Fassung 'heute': „GEN Z HEUTE: WAS ERWARTEN DIE BEHÖRDEN?“ (die Auftrags-Schlagzeile „DIE BILANZ DER BEHÖRDEN“ setzt eine
 * veröffentlichte Bilanz voraus und bleibt der Fassung 'danach' vorbehalten), Zusatzzeile „12. DEZEMBER · FRANKFURT“.
 */
export const COVER = {
	kicker: 'GEN Z HEUTE',
	big: ['WAS ERWARTEN', 'DIE BEHÖRDEN?'],
	datum: '12. DEZEMBER · FRANKFURT',
	quelle: {top: 'ERWARTUNG · EINSCHÄTZUNG · NOCH OFFEN', sub: 'Ordnungsamt · Polizei · Verfassungsschutz'},
	thumb: `ALLE ZAHLEN MIT QUELLE · ${STAND.short.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z HEUTE IN FRANKFURT – WAS ERWARTEN DIE SICHERHEITSBEHÖRDEN?';
export const VORSCHAU = 'GEN Z HEUTE: WAS ERWARTEN DIE BEHÖRDEN?';

/** Kommentarfrage – keine Mobilisierung. */
export const OUTRO = {
	question: ['SOLLEN WIR EUCH ÜBER DIE BILANZ', 'UND NEUE INFOS DER BEHÖRDEN', 'AUF DEM LAUFENDEN HALTEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Kurzlabel der Ergebnisquelle (Fassung 'heute': ausdrücklich noch keine Veröffentlichung). */
const ERGEBNIS_QUELLE = ERGEBNIS.verlauf?.quelle ?? `Presseportal der Polizei und Medien: bis ${STAND.time} Uhr keine Teilnehmerzahl, keine Bilanz`;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `${QUELLEN.dpa.kurz} · ${QUELLEN.hessenschau.kurz}`},
	{from: 'b1', text: `${QUELLEN.ordnungsamt.kurz} · ${QUELLEN.ordnungsamt.weg}`},
	{from: 'b3', text: 'Summe der veröffentlichten Erwartungen – keine gemessene Teilnehmerzahl'},
	{from: 'c1', text: QUELLEN.lfv.kurz},
	{from: 'c3', text: 'Einschätzung vor den Versammlungen · Originalmitteilung des LfV für uns nicht abrufbar'},
	{from: 'd2', text: `Online-Ankündigungen: ${QUELLEN.hessenschau.kurz} – keine Teilnehmerzahl`},
	{from: 'd3', text: ERGEBNIS_QUELLE},
	{from: 'e1', text: `${QUELLEN.hessenschau.kurz} · ${QUELLEN.polizei1526.kurz.replace('Polizei Frankfurt, ', 'Polizei, ')}`},
	{from: 'e2', text: `Auflagen: ${QUELLEN.radioFrankfurt.kurz} (mit Bezug auf frankfurt.de) · ${QUELLEN.hessenschau.kurz}`},
	{from: 'f1', text: QUELLEN.polizei1526.kurz},
	{from: 'f2', text: QUELLEN.nahverkehr.kurz},
	{from: 'g1', text: STAND.label},
	{from: 'cta', text: `${STAND.label} · Veröffentlichung ${DATEN.veroeffentlichung}`},
] as const;
