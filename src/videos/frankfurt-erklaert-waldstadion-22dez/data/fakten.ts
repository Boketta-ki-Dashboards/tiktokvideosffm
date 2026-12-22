/**
 * #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“ – EINE Datenquelle für Ton, Szenen, Titelbild, Stadionübersicht-PNG und Tests.
 * Belege mit Wortlaut, Abrufzeit (MEZ) und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-waldstadion-22dez/sources.md.
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Zielvorstellung des Eintracht-Vorstands ≠ Beschluss. 80.000 ist die OBERE Grenze, immer mit Fragezeichen bzw. „bis zu“.
 * - Knapp 500 Mio. € = Schätzung (Architekten, wiedergegeben von Hellmann) NUR für einen dritten Rang mit rund 20.000 Plätzen – nie am Neubau.
 * - 30.000 = Vorstellung Hellmanns für mögliche Bauphasen, keine Zusage.
 * - Stadt = Eigentümerin, Eintracht = Mieterin. Auskunft der Stadiongesellschaft hat den Stand 17.12.2026 (nicht „heute“).
 * - Die Multifunktionshalle ist ein eigenes Projekt und kommt im Video nicht vor.
 * - Alle Zukunftsmodelle sind schematisch: „ILLUSTRATION – KEINE GENEHMIGTE BAUPLANUNG“.
 */

export const STAND = 'Recherchestand 22.12.2026, 16:10 Uhr';
export const STAND_KURZ = 'Stand 22.12.2026';

/** Farben (immer mit Beschriftung): Bestand = Weiß/Warm, Aufstockung = Gold (gestrichelt), Neubau = kühles Blau, offen = Grau. */
export const FARBE = {
	bestand: '#FFFFFF',
	warm: '#FFD9A0',
	aufstockung: '#FFC24D',
	neubau: '#7DB8FF',
	stadt: '#B9A6FF',
	offen: '#C3CADB',
} as const;

/** Fußball-Kapazität (nicht Konzerte, nicht reine Sitzplätze). */
export const KAPAZITAET = {frueher: 51500, zuletzt: 59500, heute: 60100, stehplaetze: 20000} as const;
export const ZIEL = {von: 70000, bis: 80000} as const;
/** Gemeinsame Skala aller Balken: 0 bis 80.000. */
export const SKALA = ZIEL.bis;
export const anteil = (plaetze: number) => plaetze / SKALA;

export const PLUS_AUGUST = KAPAZITAET.heute - KAPAZITAET.zuletzt;
export const DIFFERENZ = {von: ZIEL.von - KAPAZITAET.heute, bis: ZIEL.bis - KAPAZITAET.heute} as const;
export const PROZENT = {von: (DIFFERENZ.von / KAPAZITAET.heute) * 100, bis: (DIFFERENZ.bis / KAPAZITAET.heute) * 100} as const;
export const RECHNUNG = 'EIGENE BERECHNUNG · BASIS 60.100 PLÄTZE';

/** Deutsche Tausenderpunkte. */
export const zahl = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const STUFEN = [
	{wert: KAPAZITAET.frueher, label: 'FRÜHER'},
	{wert: KAPAZITAET.zuletzt, label: 'BIS AUGUST'},
	{wert: KAPAZITAET.heute, label: 'HEUTE'},
] as const;

export const HELLMANN = {name: 'Axel Hellmann', rolle: 'Vorstandsvorsitzender der Eintracht Frankfurt Fußball AG'} as const;

export const RANG3 = {
	plaetze: 20000,
	kosten: 'KNAPP 500 MIO. €',
	titel: 'MÖGLICHER 3. RANG',
	zusatz: 'RUND 20.000 ZUSÄTZLICHE PLÄTZE',
	bezug: 'Schätzung für die Aufstockung laut Hellmann',
	neubau: 'NEUBAUKOSTEN: OFFEN',
	urteil: 'HELLMANN: „KEIN VERTRETBARES VERHÄLTNIS“',
	gegen: 'Arena-Architekt Paap hält 3. Rang für möglich (laut hr)',
} as const;

export const PLAN_HINWEIS = 'ILLUSTRATION – KEINE GENEHMIGTE BAUPLANUNG';

export const VARIANTEN = {
	a: {kurz: 'ERWEITERN', titel: 'AUFSTOCKUNG', satz: '3. Rang auf dem Bestand'},
	b: {kurz: 'NEU BAUEN', titel: 'NEUBAU', satz: 'am selben Standort'},
	favorit: 'VON HELLMANN FAVORISIERT',
} as const;

export const BAUPHASE = {
	plaetze: 30000,
	titel: 'RUND 30.000 FANS',
	zusatz: 'WÄHREND MÖGLICHER BAUPHASEN',
	quelle: 'Vorstellung von Axel Hellmann',
	offen: 'BAUABLAUF OFFEN',
} as const;

export const ROLLEN = {
	stadt: {name: 'STADT FRANKFURT', rolle: 'Eigentümerin'},
	verein: {name: 'EINTRACHT FRANKFURT', rolle: 'Mieterin'},
} as const;

export const GESPRAECH = {
	studie: 'MACHBARKEITSSTUDIE',
	punkte: [
		{datum: '17.12.2026', kopf: 'STADIONGESELLSCHAFT', text: 'Studie lag noch nicht vor'},
		{datum: '21.12.2026', kopf: 'EINTRACHT-SPRECHER', text: 'Gespräch von der Stadt verschoben'},
	],
	offen: 'NEUER TERMIN: ÖFFENTLICH NICHT BEKANNT',
} as const;

export const OFFENE_PUNKTE = [
	{titel: 'VERKEHR', status: 'PLANUNGSFRAGE'},
	{titel: 'NEUBAUKOSTEN', status: 'OFFEN'},
	{titel: 'FINANZIERUNG', status: 'AUFTEILUNG OFFEN'},
] as const;
export const LOEWENANTEIL = 'EINTRACHT WILL „LÖWENANTEIL“ TRAGEN';

export const SCHLUSS = {zahl: '80.000?', ziel: 'ZIEL DER EINTRACHT', kern: ['KEIN BAUBESCHLUSS', 'BESTÄTIGT'] as const} as const;

/** Geokoordinaten (OpenStreetMap/Nominatim, 22.12.2026). Linien zwischen den Punkten sind schematisch. */
export const ORTE = {
	stadion: [50.0686, 8.6454],
	roemer: [50.1105, 8.6817],
	hbf: [50.1067, 8.6626],
	niederrad: [50.0808, 8.6372],
	bahnhofStadion: [50.0681, 8.6333],
	tram: [50.076, 8.6531],
} as const satisfies Record<string, readonly [number, number]>;
/** Bestehende Anbindung laut Stadionbetreiber („Anfahrt und Parken“, Abruf 22.12.2026). */
export const ANBINDUNG = {sbahn: 'S7 · S8 · S9', tram: 'Tram 21 (an Spieltagen auch 20)'} as const;

export const QUELLEN = {
	eintracht: 'Eintracht Frankfurt, 09.08.2026',
	betreiber: 'Deutsche Bank Park, Daten und Fakten',
	fnp: 'FNP, 15.12.2026 (Hellmann im kicker)',
	hr: 'hessenschau, 21.12.2026',
	anfahrt: 'Deutsche Bank Park, Anfahrt',
	osm: 'Karte: © OpenStreetMap-Mitwirkende',
} as const;
