/**
 * Inhalte #24 „Acht Frankfurter Polizisten angeklagt – was wird ihnen vorgeworfen?“ (FrankfurtRedNews, produziert 02.12.2026).
 * Alle Zahlen/Angaben kommen aus data/anklagen.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-acht-polizisten-anklage/sources.md.
 */
import {BEKANNT, ERMITTLUNG, STAND} from './data/anklagen.ts';

export {STAND};

export const COVER = {
	kicker: '1. POLIZEIREVIER FRANKFURT',
	num: String(ERMITTLUNG.angeschuldigte),
	big: 'POLIZISTEN ANGEKLAGT!',
	tag: `${ERMITTLUNG.anklagen} ANKLAGEN · ANKLAGE ≠ VERURTEILUNG`,
	thumb: `STAATSANWALTSCHAFT FRANKFURT · ${BEKANNT.date}`,
} as const;

/** Kategorien (Abschnitt 20 des Auftrags). */
export type InfoKind = 'stand' | 'vorwurf' | 'dienstrecht' | 'laufend' | 'offen' | 'symbolisch';
export const KIND_LABEL: Record<InfoKind, string> = {
	stand: 'VERFAHRENSSTAND',
	vorwurf: 'VORWURF',
	dienstrecht: 'DIENSTRECHT',
	laufend: 'IN UMSETZUNG',
	offen: 'OFFEN',
	symbolisch: 'SYMBOLISCHE DARSTELLUNG',
};

export const EINSTIEG = {
	beamte: `${ERMITTLUNG.angeschuldigte} BEAMTE`,
	anklagen: `${ERMITTLUNG.anklagen} ANKLAGEN`,
	angeschuldigte: 'ANGESCHULDIGTE – NOCH KEINE ANGEKLAGTEN IM ENGEREN SINN',
	bekannt: BEKANNT.label,
} as const;

export const ERGEBNIS = {
	gesamt: 'BESCHULDIGTE IM ERMITTLUNGSVERLAUF',
	links: 'ANKLAGE ERHOBEN',
	rechts: 'VERFAHREN EINGESTELLT',
} as const;

export const VERFAHREN_TEXT = {
	main: 'ANKLAGE ≠ VERURTEILUNG',
	sub: 'Unschuldsvermutung gilt',
	open: 'Zulassung der Anklagen + Eröffnung der Hauptverfahren: offen',
} as const;

export const OUTRO = {
	question: ['WAS HALTET IHR VON DEN', 'BISHERIGEN KONSEQUENZEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'e1', text: 'Hessisches Innenministerium, 01.12.2026 · t-online 02.12. · Frankfurter Rundschau 01.12.2026'},
	{from: 'h1', text: 'Hessisches Innenministerium, Pressemitteilung 01.12.2026'},
	{from: 'h2', text: 'Innenministerium 01.12.2026 · LKA + StA 10.10.2025 · hessenschau 30.01.2026'},
	{from: 'a1', text: 'Vorwürfe laut StA über t-online (02.12.), Frankfurter Rundschau, Osthessen-News (01.12.2026)'},
	{from: 'b1', text: 'Vorwürfe laut StA über t-online (02.12.) und Frankfurter Rundschau (01.12.2026)'},
	{from: 'c1', text: 'Vorwürfe laut StA über t-online (02.12.), Frankfurter Rundschau, Osthessen-News (01.12.2026)'},
	{from: 'd1', text: 'Innenministerium 01.12.2026 · Frankfurter Rundschau 01.12. · t-online 02.12.2026'},
	{from: 'k1', text: 'Hessisches Innenministerium, Pressemitteilung 01.12.2026'},
	{from: 'k3', text: 'Hessisches Innenministerium, Pressemitteilung 01.12.2026'},
	{from: 'z1', text: 'Pressemitteilung 01.12.2026 (über Vorsprung Online) · Strafprozessordnung'},
	{from: 'cta', text: STAND.label},
] as const;
