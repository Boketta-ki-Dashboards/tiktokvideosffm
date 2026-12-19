/**
 * Inhalte #36 „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“ (FrankfurtRedNews, Veröffentlichung Mi 16.12.2026).
 * Alle Fakten kommen aus data/fakten.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-genz-silvester-16dez/sources.md.
 */
import {STAND, STAND_KURZ} from './data/fakten.ts';

export {STAND, STAND_KURZ};

/** Titelbild: Frage statt Behauptung – kein „angekündigt/genehmigt“, kein Countdown zur Demo. */
export const COVER = {
	datum: '31.12.2026',
	zeilen: ['GEN Z REGELT', 'AN SILVESTER?'] as const,
	unterzeile: 'DAS IST DER AKTUELLE STAND',
	hinweis: 'TREFFPUNKT · UHRZEIT · ROUTE: NICHT VERÖFFENTLICHT',
	thumb: `VERANSTALTERANGABEN VS. AKTIONSSEITE · ${STAND_KURZ.toUpperCase()}`,
} as const;

export const TITEL = 'GEN Z REGELT AN SILVESTER? – DAS IST DER AKTUELLE STAND';
export const VORSCHAU = 'Gen Z regelt an Silvester? Das ist der aktuelle Stand.';

export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, ≤ 112 Zeichen). */
export const SOURCE_LINE = [
	{from: 'a1', text: 'Instagram-Beiträge vom 14. und 15.12.2026 · t-online, 13.12.2026'},
	{from: 'b1', text: 'Frankfurter Info, Termineintrag „Gen-Z Silvester Action“, veröffentlicht 07.12.2026'},
	{from: 'b2', text: 't-online, 13.12.2026 (zuletzt aktualisiert 10:01 Uhr) · Mitteilung der Gruppe per E-Mail'},
	{from: 'b3', text: 'Instagram, bundesweiter Account, Beitrag vom 14.12.2026 · Nachbildung ohne Bilder'},
	{from: 'b4', text: 'Instagram, Frankfurter Account, Beitrag vom 15.12.2026 · Nachbildung ohne Bilder'},
	{from: 'c1', text: 'Zentrale Aktionsseite, eigener Abruf 16.12.2026, 18:20 Uhr · Nachbildung'},
	{from: 'd1', text: 'Ordnungsamt (Erwartung) · hessenschau, 12.12.2026 · t-online, 13.12.2026'},
	{from: 'e1', text: 'Eigene Prüfung: Presseportal Polizei Frankfurt bis 16.12.2026, 14:06 Uhr'},
	{from: 'f1', text: 'Stadt Frankfurt, Allgemeinverfügung vom 29.09.2026 · dpa, 14.12.2026'},
	{from: 'f2', text: 'dpa, 14.12.2026 · Karte schematisch, © OpenStreetMap-Mitwirkende · maßgeblich: amtliche Karte'},
	{from: 'f3', text: 'dpa, 14.12.2026 · Stadt Frankfurt, 29.09.2026 (Kategorie F2)'},
	{from: 'g1', text: `Einordnung FrankfurtRedNews · ${STAND}`},
	{from: 'cta', text: `${STAND} · Veröffentlichung 16.12.2026`},
] as const;
