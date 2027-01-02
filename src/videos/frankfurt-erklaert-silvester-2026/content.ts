/**
 * Inhalte #23 „Silvester – zwei Monate nach Halloween“ (FrankfurtRedNews, produziert 01.12.2026).
 * Alle Zahlen/Orte kommen aus data/silvester.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-silvester-2026/sources.md.
 */
import {REGEL, STAND} from './data/silvester.ts';

export {STAND};

export const COVER = {
	kicker: 'SILVESTER · 2 MONATE SPÄTER',
	big: ['FRANKFURT', 'VERSCHÄRFT', 'FEUERWERKSVERBOT!'],
	sign: `${Number(REGEL.from.slice(0, 2))}–${Number(REGEL.to.slice(0, 2))} UHR`,
	tag: 'VERBOTSZONEN AM MAIN AUSGEWEITET',
	thumb: 'ZEIL + MAINUFER · 31.12., 20 BIS 6 UHR',
} as const;

export const EINSTIEG = {
	from: '31.10.',
	to: '31.12.',
	gap: '2 MONATE',
	headline: 'FEUERWERKSVERBOTSZONEN AUSGEWEITET',
	by: 'laut Stadt Frankfurt',
} as const;

export const RUECKBLICK = {
	title: 'RÜCKBLICK HALLOWEEN',
	date: '31.10.2026',
	injured: 'VERLETZTE POLIZISTEN',
	shops: 'GESCHÄFTE BESCHÄDIGT',
	shopsSub: 'davon 5 geplündert',
	suspects: 'TATVERDÄCHTIGE ERMITTELT',
	note: 'Tatverdacht ≠ Schuld',
} as const;

export const VERBOT = {
	before: 'VOR HALLOWEEN FESTGELEGT',
	beforeSub: 'Allgemeinverfügung · Amtsblatt Nr. 40 vom 29.09.2026',
	noReaction: 'KEINE REAKTION AUF HALLOWEEN',
	why: 'BEGRÜNDUNG LAUT STADT',
} as const;

export const UHR = {
	hoursLabel: `${REGEL.hours} STUNDEN`,
	night: 'SILVESTERNACHT',
	where: 'ZEIL · HAUPT- + KONSTABLERWACHE · MAINUFER',
} as const;

export const OUTRO = {
	question: ['FINDET IHR DIE ERWEITERTEN', 'VERBOTSZONEN SINNVOLL?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'e1', text: 'Stadt Frankfurt, Pressemitteilung 29.09.2026 (Wortlaut über frankfurt-live.com) · dpa/lhe 29.09.'},
	{from: 'h1', text: 'Innenminister im Innenausschuss 10.11. (hr/dpa) · Innenminister/Einsatzleitung (ZDFheute 01.11.2026)'},
	{from: 'h2', text: 'Polizeipräsident Frankfurt laut hessenschau, 18.11.2026'},
	{from: 'b1', text: 'Polizeipräsidium Frankfurt, vorläufige Bilanz zum Jahreswechsel, 01.01.2026, 14:04 Uhr'},
	{from: 'v1', text: 'Stadt Frankfurt, Allgemeinverfügung (Amtsblatt Nr. 40 vom 29.09.2026) · Pressemitteilung 29.09.2026'},
	{from: 'v2', text: 'Stadt Frankfurt, Pressemitteilung 29.09.2026 (Wortlaut über frankfurt-live.com)'},
	{from: 'v3', text: 'Stadt Frankfurt 29.09.2026 · dpa/lhe · t-online 29.09. · Karte schematisch, maßgeblich: amtliche Karten'},
	{from: 'v4', text: 'Stadt Frankfurt 29.09.2026 · t-online 15.12.2025 (Vorjahr)'},
	{from: 'v5', text: 'Stadt Frankfurt, Pressemitteilung 29.09.2026 · Vorjahr: t-online, 15.12.2025'},
	{from: 'm1', text: 'Stadt Frankfurt 29.09.2026 · Hessisches Innenministerium, Pressemitteilung 21.11.2026'},
	{from: 'm2', text: 'Stadt Frankfurt, Pressemitteilung 29.09.2026'},
	{from: 'a1', text: STAND.label},
	{from: 'cta', text: STAND.label},
] as const;
