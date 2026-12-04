/**
 * EINE Datenquelle für #26 „Gen Z regelt: Bundesweite Konferenz in Frankfurt“ (FrankfurtRedNews, Recherchestand 04.12.2026, 20:50 Uhr).
 * Ton (script.json), Bild (Szenen, Titelbild) und Test (tests/erklaert-genz-konferenz.test.ts) lesen dieselben Werte.
 * Belege: references/frankfurt-erklaert-genz-konferenz/sources.md (Kürzel RF-1203, FI-1203, GZ-1204, GZ-1130, GZ-1126, GA-1204, IM-1121, IM-1118 …).
 *
 * Grundsätze:
 * - Ankündigung ≠ Durchführung; Selbstauskunft ≠ Bestätigung; „bestätigt“ auf einer Veranstalter-Website ≠ Behördenbestätigung.
 * - Ortsgruppe Frankfurt ≠ Generation Aufbruch ≠ Bundesinitiative; keine Fusion, keine Spaltung behauptet.
 * - 4.000 (Erwartung) · 30 (Kundgebung) · 1.000 (Aufzug) werden nie addiert.
 * - Städtezahl = veröffentlichte Zahl auf der Website, keine Absagebilanz.
 * - Keine Adressen, Treffpunkte, Uhrzeiten, Links oder Teilnahmeaufrufe.
 */
import {LIST73} from '../../frankfurt-erklaert-34-statt-73/data/liste-73-2026-11-19.ts';
import {WEB30_CITIES} from '../../frankfurt-erklaert-34-statt-73/data/website-2026-11-30.ts';
import {WEB1204_CITIES} from './website-2026-12-04.ts';

export const STAND = {date: '04.12.2026', time: '20:50', label: 'Recherchestand 04.12.2026, 20:50 Uhr', short: 'Stand: 04.12.2026'} as const;

/** Kategorien laut Auftrag (Behördenbestätigung nur, wenn eine Quelle existiert – hier: keine gefunden). */
export type Kategorie = 'ankuendigung' | 'historisch' | 'selbstauskunft' | 'behoerde' | 'offen';
export const KATEGORIE_LABEL: Record<Kategorie, string> = {
	ankuendigung: 'VERANSTALTERANKÜNDIGUNG',
	historisch: 'HISTORISCH BESTÄTIGT',
	selbstauskunft: 'SELBSTAUSKUNFT',
	behoerde: 'BEHÖRDENBESTÄTIGUNG',
	offen: 'OFFENE FRAGE',
};

/** Abschnitt 1 – Konferenz (RF-1203, FI-1203, OSM; Uhrzeit widersprüchlich → „ganztägig“). */
export const KONFERENZ = {
	titel: 'BUNDESWEITE KONFERENZ',
	veranstalter: 'Gen Z regelt',
	wochentag: 'SAMSTAG',
	tag: 5,
	monat: 'DEZEMBER',
	jahr: 2026,
	datum: '05.12.2026',
	ort: 'Frankfurt-Bockenheim',
	dauer: 'ganztägig',
	/** Die beiden Beginn-Angaben (nur Beleg, im Bild nicht gezeigt). */
	beginnLautAnkuendigung: '9 Uhr',
	beginnLautWebsite: '8 Uhr',
	quelle: 'Radio Frankfurt und Frankfurter Info, 03.12.2026',
} as const;

/** Abschnitt 2 – Programm laut Ankündigung (FI-1203 wörtlich; „die kommende Zeit“ statt „Zukunft“). */
export const PROGRAMM = [
	{title: 'WORKSHOPS', sub: 'laut Ankündigung'},
	{title: 'DISKUSSIONEN', sub: 'laut Ankündigung'},
	{title: 'BISHERIGE PROTESTE', sub: 'Rückblick'},
	{title: 'DIE KOMMENDE ZEIT', sub: 'Wortlaut der Ankündigung'},
] as const;
export const AUSTAUSCH = 'AUSTAUSCH UND KENNENLERNEN';
export const REPRESSION = {
	title: 'ERFAHRUNGEN MIT „REPRESSION“',
	label: 'BEGRIFF DER INITIATIVE',
	sub: 'Wertung der Initiative – keine eigene Einordnung',
} as const;
export const PROGRAMM_OFFEN = 'GENAUES PROGRAMM: NOCH NICHT VERÖFFENTLICHT';

/** Abschnitt 3 – Rückblick 20.11. (IM-1121; Erwartung IM-1118). Werte nie addieren. */
export const RUECKBLICK = {
	datum: '20.11.2026',
	links: {
		wer: 'FRANKFURTER ORTSGRUPPE',
		was: 'KUNDGEBUNG',
		ort: 'Weseler Werft',
		erwartet: 4000,
		erwartetLabel: 'bis zu 4.000 erwartet (Prognose)',
		tatsaechlich: 30,
		tatsaechlichLabel: 'ca. 30',
	},
	rechts: {
		wer: 'BUNDESINITIATIVE',
		was: 'DEMOZUG',
		ort: '„Gen Z Bundesweit“',
		tatsaechlich: 1000,
		tatsaechlichLabel: 'rund 1.000',
	},
	/** Maßstab der neutralen Personensymbole (nur Darstellung). */
	proSymbol: 10,
	quelle: 'Hessisches Innenministerium, Bilanz 21.11.2026',
} as const;

/** Abschnitt 4 – Generation Aufbruch (GA-1204, Selbstauskunft) und Gegenprüfung auf genz-regelt.de (GZ-1204). */
export const AUFBRUCH = {
	name: 'GENERATION AUFBRUCH',
	anschluss: '18.11.2026',
	anschlussLabel: 'Anschluss erklärt am 18.11.2026',
	dokument: ['18. NOVEMBER 2026', 'EIGENE PRESSEMITTEILUNG'],
	/** Wörtliche Kurzformel der Pressemitteilung (nur Bild, mit Herkunft). */
	zitat: '„… schließt sich der GenZregelt-Bundesbewegung an.“',
	verbindung: 'ANGEKÜNDIGTE ZUSAMMENARBEIT',
	gegenpruefung: 'Bestätigung auf der Website von „Gen Z regelt“: nicht gefunden',
	eigeneWebsite: 'EIGENE WEBSITE',
	veranstalterStaedte: ['Frankfurt', 'Kassel', 'Marburg', 'Duisburg', 'Mannheim'],
	quelle: 'Website Generation Aufbruch (PM 18.11.2026), Abruf 04.12.2026, 20:49 Uhr',
} as const;

export const ORTSGRUPPE = {
	name: 'FRANKFURTER ORTSGRUPPE',
	sub: 'Gen Z regelt Frankfurt',
	verhaeltnis: 'Verhältnis öffentlich nicht geklärt',
} as const;
export const BUNDESINITIATIVE = {name: 'GEN Z REGELT', sub: 'Bundesinitiative'} as const;

/** Abschnitt 5 – veröffentlichte Städtezahl (GZ-1126 → GZ-1130 → GZ-1204). */
const ids1204 = new Set(WEB1204_CITIES.map((c) => c.id));
const ids1130 = new Set(WEB30_CITIES.map((c) => c.id));
export const STAEDTE_VERLAUF = [
	{date: '26.11.2026', n: LIST73.length},
	{date: '30.11.2026', n: WEB30_CITIES.length},
	{date: '04.12.2026', n: WEB1204_CITIES.length},
] as const;
export const N_JETZT = WEB1204_CITIES.length;
/** Städte, die am 04.12. hinzukamen (gegenüber 30.11.) – erwartet: Würzburg, war bereits in der 73er-Liste. */
export const HINZU_1204 = WEB1204_CITIES.filter((c) => !ids1130.has(c.id)).map((c) => c.id);
export type MapCity = {id: string; name: string; lat: number; lon: number; listed: boolean};
/** Alle 73 Kartenpunkte des Stands vom 26.11. mit Status am 04.12. (Koordinaten: Kartenpunkte der Website). */
export const KARTE: MapCity[] = LIST73.map((c) => {
	const now = WEB1204_CITIES.find((x) => x.id === c.id);
	return {id: c.id, name: now?.name ?? c.name, lat: now?.lat ?? c.lat, lon: now ? now.lng : c.lon, listed: ids1204.has(c.id)};
});
export const STAEDTE_LABEL = {
	titel: 'VERÖFFENTLICHTE STÄDTEZAHL',
	hinweis: 'KEINE BESTÄTIGTE ABSAGEBILANZ',
	grau: 'nicht mehr aufgeführt',
	quelle: 'Website „Gen Z regelt“, eigene Abrufe 26.11., 30.11. und 04.12.2026',
} as const;

/** Organisationswechsel auf der Website (GZ-1130 ↔ GZ-1204). */
export const ORGANISATION = {
	vorher: {date: '30.11.2026', text: '„hauptverantwortlich“ – u. a. für Frankfurt'},
	/** Wortlaut-Kontext 30.11.: hauptverantwortlich für Berlin, Frankfurt, München und Köln (nur Beleg). */
	vorherStaedte: ['Berlin', 'Frankfurt', 'München', 'Köln'],
	jetzt: {date: '04.12.2026', text: 'Hinweis nicht mehr vorhanden'},
	faq: '„… die Demos dort organisieren Menschen und Gruppen vor Ort selbst.“',
} as const;

/** Frankfurt am 12.12. – zwei Websites im Vergleich (keine Orte, keine Uhrzeiten im Bild). */
export const FRANKFURT_1212 = {
	titel: '12. DEZEMBER – FRANKFURT',
	genz: {
		name: 'GEN Z REGELT',
		zeilen: [
			{k: 'Treffpunkt', v: 'offen'},
			{k: 'Uhrzeit', v: 'offen'},
		],
		website: '„Standort folgt“',
	},
	aufbruch: {
		name: 'GENERATION AUFBRUCH',
		zeilen: [
			{k: 'Laufdemo', v: 'angekündigt'},
			{k: 'Treffpunkt', v: 'genannt'},
			{k: 'Uhrzeit', v: 'genannt'},
		],
		website: 'laut eigener Website',
	},
	stand: 'STAND: 04.12.2026',
	fazit: 'GEMEINSAMER VERANSTALTUNGSABLAUF NOCH NICHT BESTÄTIGT',
} as const;

/** Historische Zeitleiste (Bild, Abschnitt 3): vergangene Einträge gefüllt, künftige gestrichelt. */
export type TLEintrag = {date: string; title: string; sub: string; kind: Kategorie; future?: boolean};
export const ZEITLEISTE: TLEintrag[] = [
	{date: '31.10.', title: 'Erste große Gen-Z-Demo', sub: 'Frankfurt', kind: 'historisch'},
	{date: '18.11.', title: 'Generation Aufbruch', sub: 'erklärt Anschluss', kind: 'selbstauskunft'},
	{date: '20.11.', title: 'Getrennte Versammlungen', sub: 'Ortsgruppe · Bundesinitiative', kind: 'historisch'},
	{date: '24.11.', title: 'Planungstreffen', sub: 'Einladung einer Frankfurter Gruppe', kind: 'historisch'},
	{date: '26.11.', title: '73 Städte', sub: 'auf der Website', kind: 'historisch'},
	{date: '30.11.', title: '34 Städte', sub: 'auf der Website', kind: 'historisch'},
	{date: '04.12.', title: '35 Städte', sub: 'heute', kind: 'historisch'},
	{date: '05.12.', title: 'Konferenz', sub: 'angekündigt', kind: 'ankuendigung', future: true},
	{date: '12.12.', title: 'Protesttag', sub: 'angekündigt', kind: 'ankuendigung', future: true},
];

/** Abschnitt 6 – Bekannt / noch offen. */
export const BEKANNT = ['Konferenz angekündigt (05.12.)', 'Protesttag angekündigt (12.12.)', 'Website: 35 Städte'] as const;
export const NOCH_OFFEN = ['Dieselbe Demo?', 'Behördenbestätigung', 'Ergebnisse der Konferenz'] as const;
export const ABSTAND_TAGE = 7;
