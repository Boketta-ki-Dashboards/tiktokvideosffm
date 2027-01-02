/**
 * #46 „490 statt 230 – Einsatzkräfte für Frankfurts Silvesternacht“ – einzige Datenquelle für Ton, Szenen und Titelbild
 * (Belege: references/frankfurt-erklaert-silvester-kraefte-27dez/sources.md). Nie vermischen: geplante KRÄFTE 2026/27 ≠ tatsächliche EINSÄTZE 2025/26.
 */
export const STAND = 'Recherchestand 27.12.2026, 18:40 Uhr';
export const STAND_KURZ = 'Stand 27.12.2026';

export const FARBE = {gold: '#FFC46B', rot: '#FF5C66', blau: '#6FB6FF', cyan: '#7FD4FF', gruen: '#7FE0A0', orange: '#FF9A3C', eis: '#C9DDFF', weiss: '#FFFFFF'} as const;

/** Personalplanung Silvester 2026/27 (Stadtverwaltung über hessenschau, 27.12.2026). Teilzahlen sind in den 490 enthalten. */
export const KRAEFTE = {silvester: 490, normal: 230, mehr: 260, prozent: 113, ehrenamt: 180, rettungsdienst: 120, rettungsdienstNormal: 70, feuerwehrNormal: 160} as const;
/** Bilanz der Branddirektion für den vergangenen Jahreswechsel (31.12.2025, 19 Uhr bis 01.01.2026, 6 Uhr). `braende0bis2` ist Teil der 166 Brände. */
export const BILANZ = {einsaetze: 555, braende: 166, hilfe: 11, rettungsdienst: 269, braende0bis2: 135, von: 19, bis: 6, stunden: 11} as const;
export const ABFALL = {tonnen: 44, kg: 44000} as const;
export const REGEL = {kopf: 'FEUERWERKSVERBOT', zonen: 'IN AUSGEWIESENEN ZONEN', zeit: '31.12. · 20 UHR BIS 01.01. · 6 UHR', was: 'F2: Abbrennen + offenes Bereithalten verboten'} as const;

export const HINWEIS = {
	titel: 'ILLUSTRATION · KEIN EINSATZORT',
	saeulen: 'ILLUSTRATION · 1 EBENE = 10 KRÄFTE',
	buehne: 'ILLUSTRATION · IN DEN 490 ENTHALTEN',
	kalender: 'ILLUSTRATION',
	bilanz: 'RÜCKBLICK 2025/26 · ILLUSTRATION',
	bogen: 'RÜCKBLICK 2025/26 · KEINE PROGNOSE',
	strasse: 'ILLUSTRATION · KEIN BESTIMMTER ORT',
	karte: 'SCHEMATISCH · GENAUE GRENZEN: STADT FRANKFURT',
	morgen: 'NEUJAHR 2026 · ILLUSTRATION',
	welt: 'ILLUSTRATION',
} as const;

export const QUELLEN = {
	plan: 'hessenschau, 27.12.2026 · Angaben der Stadt Frankfurt',
	bilanz: 'Branddirektion Frankfurt, Mitteilung vom 01.01.2026',
	regel: 'Stadt Frankfurt, Allgemeinverfügung Silvester 2026/27 (hessenschau, dpa)',
	abfall: 'hessenschau, 27.12.2026 / VKU · Neujahr 2026',
} as const;
