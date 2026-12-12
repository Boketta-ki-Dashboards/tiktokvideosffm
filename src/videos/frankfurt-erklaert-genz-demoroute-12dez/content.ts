/**
 * Inhalte #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“ (FrankfurtRedNews, produziert 10.12.2026).
 * Alle Angaben kommen aus data/fakten.ts; Belege und „Bewusst NICHT verwendet“ in references/frankfurt-erklaert-genz-demoroute-12dez/sources.md.
 */
import {STAND, VERANSTALTUNG} from './data/fakten.ts';

export {STAND};

/** Titelbild (Auftrag): „DIE NEUE DEMOROUTE STEHT!“ + „SAMSTAG · 12. DEZEMBER“ + Quellenkarte „EIGENE ANFRAGE“. */
export const COVER = {
	kicker: 'GEN Z FFM · EIGENE ANFRAGE',
	big: ['DIE NEUE', 'DEMOROUTE', 'STEHT!'],
	datum: VERANSTALTUNG.datumKurz,
	quelle: {top: 'FRANKFURTREDNEWS · EIGENE ANFRAGE', sub: VERANSTALTUNG.quelle},
	thumb: `ALLE ANGABEN LAUT VERANSTALTUNGSLEITUNG · STAND ${STAND.date}`,
} as const;

export const VORSCHAU = 'GEN Z FFM: DIE DEMOROUTE FÜR DEN 12. DEZEMBER STEHT!';
export const TITEL = 'GEN Z FFM: DIE DEMOROUTE FÜR DEN 12. DEZEMBER STEHT!';

/** Kommentarfrage (Auftrag) – keine Mobilisierung. */
export const OUTRO = {
	question: ['SOLLEN WIR EUCH AUCH AM SAMSTAG ÜBER', 'DIE WEITEREN ENTWICKLUNGEN IN', 'FRANKFURT AUF DEM LAUFENDEN HALTEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

const VL = 'Auskunft der Veranstaltungsleitung (Gen Z FFM) auf eigene Anfrage, 09./10.12.2026';
const VLK = 'Veranstaltungsleitung Gen Z FFM, eigene Anfrage 09./10.12.2026';

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: VL},
	{from: 'b1', text: `${VLK} · „Messeturm – Vorplatz Festhalle neben Maritim“`},
	{from: 'c1', text: `${VLK} · Karte: © OpenStreetMap-Mitwirkende`},
	{from: 'c3', text: 'Zwischenstraßen nicht genannt · Verlauf schematisch zwischen den genannten Punkten'},
	{from: 'd1', text: 'Auskunft: „Eschersheimer Tor“ – gemeint laut Lage: Platz Eschenheimer Tor (eigene Zuordnung)'},
	{from: 'd2', text: `${VLK} · Karte: © OpenStreetMap-Mitwirkende`},
	{from: 'e1', text: `${VLK} · Programm laut Veranstalter`},
	{from: 'f1', text: 'Polizei Frankfurt (Presseportal) und Stadt bis 10.12.2026 geprüft – keine öffentliche Mitteilung gefunden'},
	{from: 'f3', text: VL},
	{from: 'cta', text: STAND.label},
] as const;
