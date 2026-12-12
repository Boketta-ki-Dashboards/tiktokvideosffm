/**
 * Inhalte #32 „Gen Z am 12. Dezember – was wurde aus den Erwartungen der Sicherheitsbehörden?“ (FrankfurtRedNews, Veröffentlichung So 13.12.2026).
 * Alle Angaben kommen aus data/bilanz.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-behoerdenbilanz-12dez/sources.md.
 */
import {DATEN, ERGEBNIS, QUELLEN, STAND} from './data/bilanz.ts';

export {STAND};

/** Titelbild (Auftrag: bevorzugte Schlagzeile „GEN Z: DIE BILANZ DER BEHÖRDEN“, Zusatzzeile „12. DEZEMBER · FRANKFURT“). */
export const COVER = {
	kicker: 'GEN Z',
	big: ['DIE BILANZ', 'DER BEHÖRDEN'],
	datum: '12. DEZEMBER · FRANKFURT',
	quelle: {top: 'ERWARTUNG ⇄ TATSÄCHLICHE BILANZ', sub: 'Ordnungsamt · Polizei · Verfassungsschutz'},
	thumb: `ALLE ZAHLEN MIT QUELLE · ${STAND.short.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z AM 12. DEZEMBER – WAS WURDE AUS DEN ERWARTUNGEN DER SICHERHEITSBEHÖRDEN?';
export const VORSCHAU = 'GEN Z: DIE BILANZ DER BEHÖRDEN';

/** Kommentarfrage (Auftrag) – keine Mobilisierung. */
export const OUTRO = {
	question: ['SOLLEN WIR EUCH ÜBER DIE WEITERE', 'AUFARBEITUNG UND NEUE INFOS DER', 'BEHÖRDEN AUF DEM LAUFENDEN HALTEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Kurzlabel der Ergebnisquelle (erst nach der Recherche am 12./13.12. gesetzt). */
const ERGEBNIS_QUELLE = ERGEBNIS.verlauf?.quelle ?? 'Ergebnisse: noch keine belastbare Veröffentlichung';

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: `${QUELLEN.hessenschau.kurz} · ${QUELLEN.ordnungsamt.kurz}`},
	{from: 'b1', text: `${QUELLEN.ordnungsamt.kurz} · ${QUELLEN.ordnungsamt.weg}`},
	{from: 'b3', text: 'Summe der veröffentlichten Erwartungen (eigene Addition) – keine gemessene Teilnehmerzahl'},
	{from: 'c1', text: QUELLEN.lfv.kurz},
	{from: 'c3', text: 'Einschätzung vor den Versammlungen · Originalmitteilung des LfV für uns nicht abrufbar'},
	{from: 'd1', text: ERGEBNIS_QUELLE},
	{from: 'e1', text: ERGEBNIS_QUELLE},
	{from: 'e2', text: `Auflagen: ${QUELLEN.radioFrankfurt.kurz} (mit Bezug auf frankfurt.de) · ${QUELLEN.hessenschau.kurz}`},
	{from: 'f1', text: `${QUELLEN.nahverkehr.kurz}`},
	{from: 'g1', text: STAND.label},
	{from: 'cta', text: `${STAND.label} · Veröffentlichung ${DATEN.veroeffentlichung}`},
] as const;
