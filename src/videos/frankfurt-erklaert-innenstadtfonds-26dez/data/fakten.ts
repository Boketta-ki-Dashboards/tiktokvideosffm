/**
 * #45 „Ein Kino in der Alten Brücke? – Innenstadtfonds MITTE gemeinsam gestalten“ – einzige Datenquelle für Ton, Szenen und Titelbild
 * (Belege: references/frankfurt-erklaert-innenstadtfonds-26dez/sources.md). Drei Stufen nie vermischen: eingereicht ≠ ausgewählt ≠ umgesetzt.
 */
export const STAND = 'Recherchestand 26.12.2026, 13:45 Uhr';
export const STAND_KURZ = 'Stand 26.12.2026';

export const FARBE = {gold: '#FFC46B', cyan: '#6FCBFF', rot: '#FF5C74', orange: '#FF9A3C', gruen: '#7FE0A0', violett: '#C79BFF', rosa: '#FF7AB0', entwurf: '#9FC4FF', weiss: '#FFFFFF'} as const;

export const FONDS = {name: 'MITTE GEMEINSAM GESTALTEN', kopf: 'INNENSTADTFONDS', art: 'PILOTPROJEKT 2026', offen: 'Auch Einzelpersonen konnten mitmachen'} as const;
/** 39 nach der Vorprüfung nur in Caption und Quellen (Zwischenstufe wäre im Bild zu kurz lesbar). */
export const ZAHLEN = {ideen: 58, vorpruefung: 39, ausgewaehlt: 11, umgesetzt: 6, offen: 5} as const;
/** Bereitgestellte Fördermittel für alle elf Projekte zusammen – keine Auszahlung, kein Betrag je Projekt. */
export const GELD = {betrag: '17.000 €', wofuer: 'FÜR ALLE 11 PROJEKTE', je: '500 BIS 2.000 € JE PROJEKT', gesamt: 17000, preis: 12000, stadt: 5000} as const;

export type ProjektId = 'musik' | 'saft' | 'kino' | 'kunst' | 'buch' | 'lupe';
/** Laut Zwischenbilanz der Stadt umgesetzt. */
export const UMGESETZT: {id: ProjektId; name: string; kurz: string; ort: string; wann: string}[] = [
	{id: 'kino', name: 'KINDERKINO UTOPIA', kurz: 'Kino', ort: 'Alte Brücke', wann: '18.–20. SEPTEMBER 2026'},
	{id: 'musik', name: 'FFJaM', kurz: 'Hip-Hop', ort: 'Hauptwache', wann: '31.10.2026'},
	{id: 'saft', name: 'SAFTLADEN', kurz: 'Saftladen', ort: 'Eschenheimer Anlage', wann: '15.10.2026'},
	{id: 'kunst', name: 'LAB106', kurz: 'Kunst', ort: 'Roßmarkt 23', wann: 'Sommer 2026'},
	{id: 'buch', name: 'STADTBÜCHER', kurz: 'Bücher', ort: 'mobil', wann: '01.10.2026'},
	{id: 'lupe', name: 'DIE HÜTER DER MITTE', kurz: 'Entdecken', ort: 'Innenstadt', wann: '06.10.2026'},
];
/** Ausgewählt, aber noch nicht umgesetzt – im Bild nur als gestrichelte Entwürfe. */
export const GEPLANT = [
	{id: 'bank', name: 'BABBEL-BANK'},
	{id: 'mode', name: 'FASHION DAY'},
	{id: 'schatten', name: 'SCHATTEN GESUCHT!'},
	{id: 'fenster', name: 'SCHAUFENSTER HAUPTWACHE'},
	{id: 'nacht', name: 'AWARENESS'},
] as const;

export const AUSBLICK = {kopf: 'WEITERE PROJEKTE', wann: '1. HALBJAHR 2027 GEPLANT', frage: 'WIE GEHT ES WEITER?', offen: 'NOCH OFFEN', pruefung: 'Stadt prüft Fortführung des Fonds', bewerbung: 'Keine neue Bewerbungsrunde bestätigt'} as const;

export const HINWEIS = {
	schnitt: 'ILLUSTRATION · SCHEMATISCHE SCHNITTANSICHT',
	kino: 'ILLUSTRATION · KEIN ORIGINALFILM',
	modell: 'SCHEMATISCH · FÖRDERGEBIET VEREINFACHT',
	projekte: 'ILLUSTRATION · STADTMODELL',
	platz: 'ILLUSTRATION · KEIN BESTIMMTER ORT',
	rueckblick: 'ILLUSTRATION · RÜCKBLICK 2026',
	entwurf: 'ILLUSTRATION · GESTRICHELT = NOCH NICHT UMGESETZT',
	welt: 'ILLUSTRATION',
} as const;

export const QUELLEN = {
	kino: 'Stadt Frankfurt, Innenstadtfonds · Kinderkino Utopia',
	fonds: 'Stadt Frankfurt, Innenstadtfonds 2026',
	bilanz: 'Stadt Frankfurt, Zwischenbilanz vom 22.12.2026',
	auswahl: 'Stadt Frankfurt, Projektauswahl (Vorsprung Frankfurt, 09.07.2026)',
	musik: 'MITTE FRANKFURT · FFJaM',
	saft: 'MITTE FRANKFURT · Saftladen',
	kunst: 'MITTE FRANKFURT · LAB106',
	werk: 'MITTE FRANKFURT · Stadtbücher, Die Hüter der Mitte',
} as const;
