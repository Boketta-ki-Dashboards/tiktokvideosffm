/**
 * #44 „800 Jahre Frankfurt in einem alten Bankarchiv – Frankfurt: City of WOW!“ – einzige Datenquelle für Ton, Szenen und Titelbild
 * (Belege: references/frankfurt-erklaert-city-of-wow-25dez/sources.md). Nachrichtenanlass ist die VERLÄNGERUNG, keine Neueröffnung.
 */
export const STAND = 'Recherchestand 25.12.2026, 20:05 Uhr';
export const STAND_KURZ = 'Stand 25.12.2026';

export const FARBE = {gold: '#FFC46B', cyan: '#6FD3FF', rosa: '#FF7AB8', rot: '#FF5C74', glas: '#9CCBFF', holz: '#E8B06A', weiss: '#FFFFFF', offen: '#AEB8D8'} as const;

export const AUSSTELLUNG = {name: 'Frankfurt: City of WOW!', zeilen: ['FRANKFURT:', 'CITY OF WOW!'], viertel: 'GUTLEUTVIERTEL', adresse: 'Gutleutstraße 324', eroeffnet: '2026-03-07'} as const;
export const FRUEHER = {kopf: 'FRÜHER: AKTENLAGER', wer: 'Dresdner Bank'} as const;

/** Technische Angaben laut Veranstalter (cityofwow.com): 1.200 m² und 270° beziehen sich auf die immersive Show/Projektion, nicht auf die Grundfläche. */
export const TECHNIK = {grad: 270, hoeheM: 10, flaeche: '1.200 M²', flaecheSub: 'IMMERSIVE SHOW', hoehe: '10 METER HOCH', winkel: '270° PROJEKTION', wer: 'LAUT VERANSTALTER'} as const;
export const STATIONEN = {kopf: 'INTERAKTIVE STATIONEN', sub: 'Stadtgeschichte zum Entdecken'} as const;

/** Themen laut Veranstalter und Frankfurt Tourismus – Reihenfolge im Video ist unsere Dramaturgie, nicht der Ablauf der Show. */
export const THEMEN = {
	mittelalter: {kopf: 'HANDEL & MESSE', sub: 'Frankfurt im Mittelalter'},
	finanzen: {kopf: 'FINANZMETROPOLE', sub: 'Banken und Hochhäuser'},
	flughafen: {kopf: 'FLUGHAFEN', sub: 'Frankfurt Airport'},
	eintracht: {kopf: 'EINTRACHT', sub: 'Vereinsgeschichte als Thema'},
	techno: {kopf: 'TECHNO-KULTUR', sub: 'Wurzeln in Frankfurt'},
} as const;

/** Gesamtbesuch rund 60 Minuten (Veranstalter), darin die Hauptshow mit 20 Minuten (Frankfurt Live) – nie addieren. */
export const DAUER = {gesamt: 60, show: 20, gesamtText: 'CA. 60 MIN.', gesamtSub: 'GESAMTER BESUCH', showText: 'DAVON CA. 20 MIN.', showSub: 'HAUPTSHOW'} as const;
export const BESUCHER = {zahl: '18.000+', kopf: 'BESUCHER', stand: 'Laut Frankfurt Live · 21.12.2026'} as const;

export const LAUFZEIT = {alt: 'ZUM JAHRESENDE', neuKopf: 'VERLÄNGERT BIS', neu: '12. JANUAR 2027', jahr: 2027, monat: 1, tag: 12, wochentag: 'DIENSTAG'} as const;

export const BESUCH = [
	{kopf: 'GUTLEUTSTRASSE 324', sub: 'Haltestelle Halmstraße', farbe: FARBE.cyan, icon: 'pin'},
	{kopf: 'TICKETS ÜBER FEVER', sub: 'mit festem Zeitfenster', farbe: FARBE.gold, icon: 'clock'},
	{kopf: 'WARM ANZIEHEN', sub: 'Gebäude nur teilweise beheizt', farbe: FARBE.rosa, icon: 'info'},
] as const;
export const GESCHLOSSEN = '31.12. GESCHLOSSEN';

export const HINWEIS = {
	welt: 'ILLUSTRATION',
	archiv: 'ILLUSTRATION · KEIN ORIGINALRAUM',
	halle: 'ILLUSTRATION · KEINE ORIGINALPROJEKTION',
	schema: 'SCHEMATISCHE DARSTELLUNG',
	historisch: 'HISTORISCHE ILLUSTRATION',
	stadion: 'ILLUSTRATION · STILISIERTES STADION',
	techno: 'ILLUSTRATION · KEIN ECHTER CLUB',
} as const;

export const QUELLEN = {
	live: 'Frankfurt Live, 21.12.2026',
	veranstalter: 'Veranstalter, cityofwow.com',
	themen: 'Veranstalter, cityofwow.com · Frankfurt Tourismus',
	dauer: 'cityofwow.com · Frankfurt Live, 21.12.2026',
	besuch: 'cityofwow.com · Frankfurt Live, 21.12.2026',
} as const;

/** Monatsraster (Montag zuerst) – mathematisch aus dem Datum. */
export const monatsRaster = (jahr: number, monat: number): (number | null)[][] => {
	const erster = (new Date(Date.UTC(jahr, monat - 1, 1)).getUTCDay() + 6) % 7;
	const tage = new Date(Date.UTC(jahr, monat, 0)).getUTCDate();
	const zellen: (number | null)[] = [...new Array<null>(erster).fill(null), ...new Array(tage).fill(0).map((_, i) => i + 1)];
	while (zellen.length % 7) zellen.push(null);
	return new Array(zellen.length / 7).fill(0).map((_, r) => zellen.slice(r * 7, r * 7 + 7));
};
