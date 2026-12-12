/**
 * Inhalte #30 „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben – was wird aus dem Strafverfahren?“ (FrankfurtRedNews, produziert 09.12.2026).
 * Alle Angaben kommen aus data/fakten.ts; Belege, Abrufzeiten, Recherchegrenzen und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-abschiebung-zeil/sources.md.
 */
import {ABSCHIEBUNG, EINSTELLUNG, MELDUNG, STAND} from './data/fakten.ts';

export {STAND};

/** Titelbild (Auftrag, bevorzugte Fassung): „ABGESCHOBEN“ / „WAS WIRD AUS DEM STRAFVERFAHREN?“ + „Neuer Stand vom 9. Dezember“. */
export const COVER = {
	kicker: 'ZEIL-KRAWALLE · ERSTE ABSCHIEBUNG',
	big: 'ABGESCHOBEN',
	frage: ['WAS WIRD AUS DEM', 'STRAFVERFAHREN?'],
	zusatz: 'Neuer Stand vom 9. Dezember',
	karten: [
		{tag: ABSCHIEBUNG.tag, monat: 'DEZ', text: 'ABSCHIEBUNG'},
		{tag: MELDUNG.tag, monat: 'DEZ', text: 'BESTÄTIGT'},
		{tag: EINSTELLUNG.berichtTag, monat: 'DEZ', text: 'NEUER STAND'},
	],
	thumb: `LAUT INNENMINISTERIUM · WIESBADENER KURIER · STAND ${STAND.date}`,
} as const;

/** Vorschau-Überschrift (Auftrag) – nur für Beschreibung/Prüfbogen. */
export const VORSCHAU = 'ABGESCHOBEN – WAS WIRD AUS DEM STRAFVERFAHREN?';
export const TITEL = 'ZEIL-KRAWALLE: ERSTER TATVERDÄCHTIGER ABGESCHOBEN – WAS WIRD AUS DEM STRAFVERFAHREN?';

/** Einstieg (Abschnitt 1). */
export const EINSTIEG = {
	schlagzeile: ['ERSTE ABSCHIEBUNG', 'NACH DEN ZEIL-KRAWALLEN'],
	frage: 'WAS WIRD AUS DEM STRAFVERFAHREN?',
	hintergrund: 'HINTERGRUND · 31.10.2026',
} as const;

/** Kommentarfrage (Auftrag, bevorzugt) – keine Vorverurteilung, keine Herkunftsfrage, keine Mobilisierung. */
export const OUTRO = {
	question: ['SOLLEN WIR EUCH ÜBER DEN WEITEREN', 'STAND DER ZEIL-ERMITTLUNGEN INFORMIEREN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

const IM = 'Hessisches Innenministerium, Pressemitteilung vom 07.12.2026';

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'e1', text: IM},
	{from: 'd1', text: `${IM} · Abschiebung am Abend des 04.12.2026`},
	{from: 'v1', text: `${IM} · Verdacht, keine gerichtliche Feststellung`},
	{from: 'v2', text: 'hessenschau.de (hr), 07.12.2026, Stand 17:28 Uhr'},
	{from: 'n1', text: 'Wiesbadener Kurier, 09.12.2026, 05:00 Uhr · Auskunft der Staatsanwaltschaft laut Bericht'},
	{from: 'n2', text: '§ 154b Abs. 3 StPO · allgemeine Rechtslage – Grundlage im Einzelfall nicht öffentlich bestätigt'},
	{from: 'n3', text: 'Allgemeine Info, keine Rechtsberatung · § 58 AufenthG, § 154b StPO · Stand 09.12.2026'},
	{from: 'p1', text: IM},
	{from: 'p2', text: 'hessenschau.de (hr), 07.12.2026 · Einschätzung des Hessischen Flüchtlingsrats'},
	{from: 'o1', text: 'Pressemitteilungen des Innenministeriums bis 09.12.2026 geprüft'},
	{from: 'cta', text: STAND.label},
] as const;
