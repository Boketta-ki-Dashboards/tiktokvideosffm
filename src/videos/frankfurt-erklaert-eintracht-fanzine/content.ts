/**
 * Inhalte #27 „Eintracht-Fanzine wird zum Fall für die Justiz“ (FrankfurtRedNews, produziert 05.12.2026).
 * Alle Zahlen/Angaben kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-eintracht-fanzine/sources.md.
 */
import {EINSTIEG, STAND} from './data/fakten.ts';

export {STAND};

export const COVER = {
	kicker: 'FALL FÜR DIE JUSTIZ',
	big: [...EINSTIEG.titel],
	zusatz: EINSTIEG.zusatz.toUpperCase(),
	tag: EINSTIEG.subline.toUpperCase(),
	thumb: `TATVORWURF LAUT STAATSANWALTSCHAFT · STAND ${STAND.date}`,
} as const;

export const THEMA = 'WARUM EIN EINTRACHT-FANZINE ZUM FALL FÜR DIE JUSTIZ WURDE';

export const OUTRO = {
	question: ['HABT IHR SCHON VON DIESEM', 'VERFAHREN GEHÖRT?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'e1', text: 'hessenschau (hr), 03.12.2026, 17:59 Uhr · Radio Frankfurt, 03.12.2026, 18:27 Uhr'},
	{from: 's1', text: 'hessenschau, 03.12.2026 · Spieltermin: bundesliga.com (12. Spieltag 2023/24)'},
	{from: 'f1', text: 'Staatsanwaltschaft laut hessenschau, 03.12.2026 · Spieltermin: DFB-Datencenter'},
	{from: 'f2', text: 'Staatsanwaltschaft laut hessenschau, 03.12.2026'},
	{from: 'v1', text: 'Staatsanwaltschaft laut hessenschau und Radio Frankfurt, 03.12.2026 · §§ 130, 140 StGB'},
	{from: 'a1', text: 'Staatsanwaltschaft laut hessenschau, 03.12.2026'},
	{from: 'a2', text: 'hessenschau (17:59 Uhr) und Radio Frankfurt (18:27 Uhr), 03.12.2026'},
	{from: 'g1', text: 'hessenschau und Radio Frankfurt, 03.12.2026 · § 203 StPO · keine neuere Meldung bis 05.12.2026'},
	{from: 'g2', text: 'hessenschau, 03.12.2026, 17:59 Uhr'},
	{from: 'cta', text: STAND.label},
] as const;
