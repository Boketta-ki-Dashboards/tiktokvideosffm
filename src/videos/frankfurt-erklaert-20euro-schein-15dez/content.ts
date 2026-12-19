/**
 * Inhalte #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“ (FrankfurtRedNews, Veröffentlichung Di 15.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten, Bildrechte und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-20euro-schein-15dez/ (sources.md, medienrechte.md).
 */
import {STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Schlagzeile des Auftrags; die Abbildung ist als ausgewählter Gestaltungsentwurf gekennzeichnet, nicht als fertiger Schein. */
export const COVER = {
	zeilen: ['FRANKFURT KOMMT', 'AUF DEN NEUEN', '20-EURO-SCHEIN!'] as const,
	datum: 'EZB-ENTSCHEIDUNG VOM 14.12.2026',
	hinweis: 'AUSGEWÄHLTER ENTWURF · NOCH KEIN FERTIGER SCHEIN',
	thumb: `ENTWURF H · ERSTE SCHEINE VORAUSSICHTLICH ANFANG DER 2030ER · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!';
export const VORSCHAU = 'FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'EZB, Pressemitteilung vom 14.12.2026 · ausgewählter Gestaltungsentwurf, noch kein fertiger Schein'},
	{from: 'b1', text: 'EZB · hessenschau, 14.12.2026, 19:52 Uhr · Abbildung: Gestaltungsentwurf, Quelle: EZB'},
	{from: 'c1', text: 'hessenschau, 14.12.2026, 19:52 Uhr · Abbildung: Gestaltungsentwurf, Quelle: EZB'},
	{from: 'c2', text: 'EZB, Pressemitteilung vom 14.12.2026 · Vögel: Illustration'},
	{from: 'd1', text: 'EZB, Pressemitteilung vom 14.12.2026 · zehn Vorschläge, vorgestellt im Juli 2026'},
	{from: 'd2', text: 'EZB: Online-Umfrage und Befragung von 21.000 Bürgerinnen und Bürgern – keine Abstimmung'},
	{from: 'd3', text: 'EZB (Entscheidung) · hessenschau (Atelier in Regensburg, Aquarelle als Grundlage)'},
	{from: 'e1', text: 'hessenschau, 14.12.2026 · Abbildungen: Gestaltungsentwürfe, Quelle: EZB'},
	{from: 'e2', text: 'EZB, Fragen und Antworten zur Neugestaltung der Euro-Banknoten (Frage 10)'},
	{from: 'f1', text: 'EZB, Pressemitteilung vom 14.12.2026 · kein Datum für den 20-Euro-Schein genannt'},
	{from: 'f2', text: 'EZB, Fragen und Antworten zur Neugestaltung der Euro-Banknoten (Frage 9)'},
	{from: 'f3', text: 'EZB, Pressemitteilung vom 14.12.2026 · Deutsche Bundesbank, 14.12.2026'},
	{from: 'g1', text: `Einordnung FrankfurtRedNews · ${STAND}`},
	{from: 'cta', text: `${STAND} · Veröffentlichung 15.12.2026`},
] as const;
