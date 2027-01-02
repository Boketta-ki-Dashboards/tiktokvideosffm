/**
 * #36 „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“ – EINE Datenquelle für Ton, Szenen, Titelbild, Statusübersicht und Tests.
 * Belege mit Wortlaut, Abrufzeit und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-genz-silvester-16dez/sources.md.
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Stufen trennen: Veranstalter-/Social-Media-AUSSAGE ≠ Anmeldung ≠ behördliche Bestätigung. Nichts als „angemeldet/genehmigt“ ausgeben.
 * - „Datum folgt“ auf der Aktionsseite ≠ Absage; „keine öffentliche Bestätigung gefunden“ ≠ „nicht angemeldet“.
 * - Keine Teilnahmeaufforderung, keine Prognose, kein Countdown zur Demo (nur Uhr der Verbotszeit), keine Vorwürfe aus Posts übernehmen.
 * - Feuerwerksverbot ist DAVON UNABHÄNGIG: per Allgemeinverfügung schon am 29.09.2026 festgelegt – kein Bezug zu Gen Z.
 * - 12.12.: Erwartung (Ordnungsamt rund 800) ≠ Zählung; Medienangaben unterscheiden sich in der Zuordnung → keine Summe, beide Fassungen.
 */

export const STAND = 'Recherchestand 16.12.2026, 18:20 Uhr';
export const STAND_KURZ = 'Stand 16.12.2026';
export const STAND_ZEIT = '16.12.2026, 18:20 Uhr';

export type QuellenArt = 'eintrag' | 'medien' | 'instagram' | 'website' | 'polizei' | 'stadt';

/** Nachrichten-Zeitachse (Reihenfolge der Veröffentlichungen, nicht maßstabsgetreu). */
export type ZeitPunkt = {
	id: 'eintrag' | 'tonline' | 'igbund' | 'igffm' | 'website';
	tag: number;
	monat: 'DEZ';
	datum: string;
	wochentag: string;
	kanal: string;
	art: QuellenArt;
	titel: string;
	aussage: string;
	status: 'VERANSTALTERANGABE' | 'MEDIENBERICHT' | 'STAND HEUTE';
	ort: string;
};

export const ZEITACHSE: readonly ZeitPunkt[] = [
	{
		id: 'eintrag',
		tag: 7,
		monat: 'DEZ',
		datum: '07.12.2026',
		wochentag: 'Montag',
		kanal: 'Terminkalender Frankfurter Info',
		art: 'eintrag',
		titel: 'TERMINEINTRAG',
		aussage: '„Gen-Z Silvester Action“ · 31.12.2026 · eingestellt von „Gen-Z regelt Frankfurt“',
		status: 'VERANSTALTERANGABE',
		ort: 'Ort: nur „Frankfurt“',
	},
	{
		id: 'tonline',
		tag: 13,
		monat: 'DEZ',
		datum: '13.12.2026',
		wochentag: 'Sonntag',
		kanal: 't-online',
		art: 'medien',
		titel: 'MEDIENBERICHT',
		aussage: 'Bericht über einen Demo-Aufruf für den 31. Dezember in Frankfurt (Mitteilung der Gruppe per E-Mail)',
		status: 'MEDIENBERICHT',
		ort: 'kein Treffpunkt genannt',
	},
	{
		id: 'igbund',
		tag: 14,
		monat: 'DEZ',
		datum: '14.12.2026',
		wochentag: 'Montag',
		kanal: 'Instagram · bundesweiter Account',
		art: 'instagram',
		titel: '„PHASE 3“',
		aussage: '„Am 31.12. geht es endlich in Phase 3“ · Frankfurter Account markiert',
		status: 'VERANSTALTERANGABE',
		ort: 'kein Ort, keine Uhrzeit',
	},
	{
		id: 'igffm',
		tag: 15,
		monat: 'DEZ',
		datum: '15.12.2026',
		wochentag: 'Dienstag',
		kanal: 'Instagram · Frankfurter Account',
		art: 'instagram',
		titel: '31.12. GENANNT',
		aussage: 'Der Frankfurter Account nennt selbst den 31.12.',
		status: 'VERANSTALTERANGABE',
		ort: 'kein Ort, keine Uhrzeit',
	},
	{
		id: 'website',
		tag: 16,
		monat: 'DEZ',
		datum: '16.12.2026',
		wochentag: 'Mittwoch',
		kanal: 'Zentrale Aktionsseite',
		art: 'website',
		titel: '„DATUM FOLGT“',
		aussage: '„Nächster Protest: Datum folgt“ · kein Frankfurter Silvester-Eintrag',
		status: 'STAND HEUTE',
		ort: 'Städte „folgen bald“',
	},
] as const;

/** Aktionsseite – nur Wortlaut der Seite (eigener Abruf), als neutrale Nachbildung ohne Logos/Links. */
export const WEBSITE = {
	kopf: 'NÄCHSTER PROTEST',
	datum: 'Datum folgt',
	zusatz: 'Der Countdown startet, sobald das Datum feststeht.',
	staedte: 'Die Städte folgen bald',
	abruf: '16.12.2026, 18:20 Uhr',
	hinweis: 'NACHBILDUNG · KEINE BILDSCHIRMAUFNAHME',
} as const;

/** Instagram-Beiträge – nur sachliche Kurzangaben, keine Bilder, keine Kommentare, keine Mobilisierungstexte. */
export const INSTAGRAM = {
	bund: {datum: '14.12.2026', zitat: '„Am 31.12. geht es endlich in Phase 3“', markiert: 'Frankfurter Account markiert'},
	ffm: {datum: '15.12.2026', aussage: 'nennt den 31.12.', fehlt: 'kein Ort · keine Uhrzeit · keine Route'},
	hinweis: 'NACHBILDUNG · OHNE BILDER UND KOMMENTARE',
} as const;

/** Rückblick 12.12. – Erwartung ≠ Zählung; Zuordnung der Medienzahlen unterschiedlich → keine Summe. */
export const RUECKBLICK = {
	datum: '12.12.2026',
	erwartet: {wert: 800, text: 'rund 800', urheber: 'laut Ordnungsamt erwartet', teile: '500 + 300 bei zwei Versammlungen'},
	fassungA: {urheber: 'hessenschau', text: 'Messe: etwa 60 (laut Polizei) · Gallusanlage: rund 400'},
	fassungB: {urheber: 't-online', text: 'etwa 350 bei der einen, rund 60 bei der anderen Versammlung'},
	hinweis: 'ZUORDNUNG UNTERSCHIEDLICH · NICHT ADDIERBAR',
	fazit: 'deutlich weniger als erwartet',
} as const;

/** Status: was öffentlich genannt ist – und was nicht. */
export const STATUS = {
	genannt: ['Datum 31.12. (Veranstalterangaben)', '„Phase 3“ (bundesweiter Account)'],
	offen: ['TREFFPUNKT', 'UHRZEIT', 'ROUTE'],
	behoerde: 'KEINE ÖFFENTLICHE BEHÖRDLICHE BESTÄTIGUNG GEFUNDEN',
	behoerdeSub: 'Presseportal Polizei Frankfurt bis Meldung 1556 (16.12., 14:06 Uhr) · Seiten der Stadt nicht abrufbar',
	nichtGleich: 'NICHT GEFUNDEN ≠ NICHT ANGEMELDET',
} as const;

/** Feuerwerksverbot – Allgemeinverfügung der Stadt, festgelegt am 29.09.2026, bestätigt von dpa am 14.12.2026. */
export const VERBOT = {
	festgelegt: '29.09.2026',
	festgelegtText: 'FESTGELEGT IM SEPTEMBER',
	quelle: 'Stadt Frankfurt (Allgemeinverfügung, 29.09.2026) · dpa, 14.12.2026',
	bereiche: ['Zeil mit Haupt- und Konstablerwache', 'beide Mainufer vom Holbeinsteg bis zur Alten Brücke', 'Holbeinsteg, Untermainbrücke, Eiserner Steg, Alte Brücke'],
	von: '20:00',
	bis: '06:00',
	vonDatum: '31.12.',
	bisDatum: '01.01.2027',
	stunden: 10,
	kategorie: 'F2',
	beispiele: ['Raketen', 'Batterien', 'Fontänen', 'Knallkörper'],
	verboten: ['VERWENDEN', 'OFFEN BEREITHALTEN'],
	karte: 'ÜBERSICHT · SCHEMATISCH – EXAKTE GRENZEN: AMTLICHE KARTE DER STADT',
	legende: {bisher: 'Zeil + Plätze (wie in den Vorjahren)', neu: 'Mainufer + Brücken'},
	unabhaengig: 'DAVON UNABHÄNGIG',
} as const;

export const SCHLUSS = {
	zeile1: 'SILVESTER-PROTEST: KONKRETE PLANUNG WEITERHIN OFFEN',
	zeile2: 'FEUERWERKSREGELN: AMTLICH VERÖFFENTLICHT',
	frage: 'Wie bewertet ihr die bisherige Informationslage?',
} as const;
