/**
 * #40 „Schüler planen Frankfurts Zukunft“ – EINE Datenquelle für Ton, Szenen, Titelbild, Projektübersicht-PNG und Tests.
 * Belege mit Wortlaut, Abrufzeit (MEZ) und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-schueler-smartcity-21dez/sources.md.
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Angekündigtes Vorhaben, kein laufendes Projekt: Start „Anfang 2027“ (Stadt/Projektmitteilung) · „ab Februar 2027“ (DigitalSchoolStory, LinkedIn) –
 *   kein Starttag. 2035 nur als Leitfrage der Mitteilung („Wie soll Frankfurt im Jahr 2035 aussehen?“), nie als Projektziel oder Prognose.
 * - Riedberg/kleine Stadtwälder = MÖGLICHES Unterrichtsthema („könnten … beispielsweise“) – keine Messung, keine Werte, keine bestätigte Klasse.
 * - 60–90 s = Länge der SCHUL-Clips. Keine Social-Media-Oberfläche, keine Aufrufe/Likes, keine Aussage über eine Veröffentlichung.
 * - 3 benannte Schulen + „Gesamtschule – noch nicht benannt“ (kein vierter Kartenpunkt). Anni-Albers-Schule: Stammsitz, derzeit ausgelagert.
 * - Ergebnisse sollen an Verwaltung/Beteiligungsstrukturen zurückfließen und diskutiert werden ≠ Beschluss, Finanzierung oder Umsetzung.
 * - Keine Schülerinnen/Schüler, Namen, Zitate, Porträts; Figuren nur gesichtslos und symbolisch. Keine fremden Logos.
 */

export const STAND = 'Recherchestand 21.12.2026, 15:30 Uhr';
export const STAND_KURZ = 'Stand 21.12.2026';
export const STAND_ZEIT = '21.12.2026, 15:30 Uhr';

/** Farben (immer mit Beschriftung): Daten = Türkis, Schülerideen = Gelb, Stadt/Verwaltung = Flieder, offen = Grau. */
export const FARBE = {
	daten: '#5FE3D0',
	idee: '#FFD23F',
	stadt: '#B9A6FF',
	offen: '#AEB6C8',
	gruen: '#6FD58C',
} as const;

export const STATUS = {
	angekuendigt: 'ANGEKÜNDIGT',
	geplant: 'GEPLANT',
	beispiel: 'BEISPIEL',
	nichtBenannt: 'NOCH NICHT BENANNT',
	offen: 'OFFEN',
} as const;

/** Projekt laut Projektmitteilung (DigitalSchoolStory/Stadt, 17.12.2026) */
export const PROJEKT = {
	partner: ['Stadt Frankfurt', 'DigitalSchoolStory'] as const,
	art: 'Smart-City-Vorhaben',
	initiative: 'gemeinnützige Bildungsinitiative DigitalSchoolStory',
	angekuendigt: '17.12.2026',
	start: 'Anfang 2027',
	startPartner: 'Februar 2027',
	startHinweis: 'Projektpartner nennt Februar 2027 · kein genauer Starttag veröffentlicht',
	leitfrage: 'Wie soll Frankfurt im Jahr 2035 aussehen?',
	leitfrageHinweis: 'LEITFRAGE DER PROJEKTMITTEILUNG · KEINE PROGNOSE',
	smartCityStelle: 'Stabsstelle Smart City Frankfurt bringt kommunale Daten und Fachwissen ein',
} as const;

/** Datenarten laut Mitteilung („Mobilität, Verkehr, Klima, Luftqualität und öffentlichen Räumen“) – Ebenen nur schematisch, keine Werte. */
export const DATENARTEN = [
	{id: 'verkehr', label: 'VERKEHR', icon: 'car'},
	{id: 'mobilitaet', label: 'MOBILITÄT', icon: 'bike'},
	{id: 'klima', label: 'KLIMA', icon: 'sun'},
	{id: 'luft', label: 'LUFTQUALITÄT', icon: 'air'},
	{id: 'raum', label: 'ÖFFENTLICHE RÄUME', icon: 'tree'},
] as const;
export const DATEN_HINWEIS = 'DATENARTEN · SCHEMATISCHE DARSTELLUNG · KEINE MESSWERTE';

/** Beispiel Riedberg (wörtlich: „könnten Schüler:innen beispielsweise untersuchen, wie kleine Stadtwälder das lokale Klima beeinflussen“) */
export const RIEDBERG = {
	schule: 'Gymnasium Riedberg',
	frage: ['WIE BEEINFLUSSEN KLEINE', 'STADTWÄLDER DAS KLIMA?'] as const,
	schwerpunkt: 'Möglicher Schwerpunkt: Klimaanpassung',
	status: 'BEISPIEL · MÖGLICHES UNTERRICHTSTHEMA',
	hinweis: 'ILLUSTRATION · KEINE MESSUNG · KEINE WERTE',
} as const;

/** Arbeitsweise laut Mitteilung */
export const SCHRITTE = [
	{id: 'daten', label: 'DATEN', satz: 'recherchieren, analysieren'},
	{id: 'beobachtung', label: 'BEOBACHTUNG', satz: 'mit eigenen Beobachtungen vergleichen'},
	{id: 'loesung', label: 'LÖSUNG', satz: 'Lösungsvorschläge entwickeln'},
	{id: 'video', label: 'KURZVIDEO', satz: '60–90 Sekunden'},
] as const;
export const CLIP = {
	laenge: '60–90 SEKUNDEN',
	laengeHinweis: 'Länge der Schulclips laut Projektmitteilung',
	themen: ['KI KRITISCH NUTZEN', 'DATENSCHUTZ'] as const,
	hinweis: 'SYMBOLISCHE DARSTELLUNG · KEINE SOCIAL-MEDIA-ANSICHT',
} as const;

export type Schule = {
	id: 'riedberg' | 'fuerstenberger' | 'anni' | 'gesamt';
	name: string;
	art: string;
	viertel?: string;
	/** Kartenpunkt nur für benannte Schulen; Anni-Albers als Stammsitz-Markierung */
	lat?: number;
	lon?: number;
	pin: 'punkt' | 'stammsitz' | 'keiner';
	hinweis?: string;
};

/** Schulen laut Projektmitteilung; Adressen laut Schul-Websites bzw. Schulbauoffensive (Abruf 21.12.2026) – Koordinaten aus OpenStreetMap (Nominatim, Schulgelände) gerundet. */
export const SCHULEN: Schule[] = [
	{id: 'riedberg', name: 'Gymnasium Riedberg', art: 'Gymnasium', viertel: 'Riedberg', lat: 50.1789, lon: 8.6265, pin: 'punkt'},
	{id: 'fuerstenberger', name: 'Fürstenbergerschule', art: 'Realschule', viertel: 'Nordend', lat: 50.1255, lon: 8.6759, pin: 'punkt'},
	{id: 'anni', name: 'Anni-Albers-Schule', art: 'berufliche Schule', viertel: 'Westend-Süd', lat: 50.1145, lon: 8.6472, pin: 'stammsitz', hinweis: 'STAMMSITZ · DERZEIT AUSGELAGERT'},
	{id: 'gesamt', name: 'Gesamtschule', art: 'Gesamtschule', pin: 'keiner', hinweis: 'NOCH NICHT BENANNT'},
];
export const SCHULEN_ZAHL = {vorgesehen: 4, benannt: 3} as const;
export const SCHULEN_KERN = '3 VON 4 SCHULEN BENANNT';

/** Was danach passieren soll – Wortlaut: „direkt an die Stadtverwaltung und bestehende Beteiligungsstrukturen rückgekoppelt“;
 * Bildungsdezernentin: „mit Fachleuten der Stadtverwaltung, politischen Entscheidungsträger:innen und der Stadtgesellschaft diskutiert“. */
export const DANACH = {
	ziel: ['STADTVERWALTUNG', 'BETEILIGUNGSSTRUKTUREN'] as const,
	runde: ['FACHLEUTE', 'POLITIK', 'STADTGESELLSCHAFT'] as const,
	kern: 'IDEEN SOLLEN DISKUTIERT WERDEN',
	quelle: 'laut Bildungsdezernentin (Projektmitteilung 17.12.2026)',
	roemerHinweis: 'SYMBOLISCHE DARSTELLUNG · KEIN ECHTER RAUM',
} as const;

export const KETTE = ['DATEN', 'IDEE', 'KURZVIDEO', 'DISKUSSION'] as const;
export const SCHLUSS = {
	offen: 'MÖGLICHE UMSETZUNG – OFFEN',
	kern: 'MITREDEN ≠ ENTSCHEIDEN',
	zusatz: 'DISKUSSION ≠ BESCHLUSS',
	frage: ['WAS WÜRDET IHR', 'ZUERST ÄNDERN?'] as const,
} as const;

/** Sechs Schritte der Projektübersicht (PNG) */
export const UEBERSICHT_SCHRITTE = [
	{label: 'FRAGE ENTWICKELN', status: STATUS.geplant, farbe: FARBE.idee},
	{label: 'STADTDATEN AUSWERTEN', status: STATUS.geplant, farbe: FARBE.daten},
	{label: 'EIGENE BEOBACHTUNGEN', status: STATUS.geplant, farbe: FARBE.daten},
	{label: 'KURZVIDEO PRODUZIEREN · 60–90 s', status: STATUS.geplant, farbe: FARBE.idee},
	{label: 'IDEE AN DIE STADT', status: STATUS.geplant, farbe: FARBE.stadt},
	{label: 'UMSETZUNG', status: STATUS.offen, farbe: FARBE.offen},
] as const;

/** Bewusst NICHT im Video (Begründung in sources.md). */
export const NICHT_VERWENDET = [
	'genauer Starttag, Uhrzeit der städtischen Mitteilung (frankfurt.de nicht abrufbar)',
	'Messwerte, Temperaturen, Ergebnisse zu Stadtwäldern',
	'Namen, Zitate, Bilder von Schülerinnen, Schülern, Lehrkräften',
	'Social-Media-Oberflächen, Aufrufe, Likes, Veröffentlichung der Clips',
	'vierte Schule / vierter Kartenpunkt, Ausweichstandort der Anni-Albers-Schule',
	'Zusagen zu Beschlüssen, Geld, Umsetzung, Gremien',
	'Projekt „Digitale Achtsamkeit gestalten“ (eigenes Vorhaben, 12.11.2026)',
	'Logos der Stadt, der Initiative oder der Schulen',
] as const;

export const QUELLEN = {
	stadt: 'Stadt Frankfurt · 17.12.2026 (über Radio Frankfurt)',
	dss: 'DigitalSchoolStory · Projektmitteilung 17.12.2026',
	linkedin: 'DigitalSchoolStory · LinkedIn, 17.12.2026',
	schulen: 'Projektmitteilung · Schul-Websites',
	sbo: 'Schulbauoffensive Frankfurt · Anni-Albers-Schule',
} as const;
