/**
 * #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ – EINE Datenquelle für Ton, Szenen, Titelbild, Faktencheck-PNG und Tests.
 * Belege mit Wortlaut, Abrufzeit (MEZ) und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-genz-silvester-januar-20dez/sources.md.
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Drei Absender trennen: lokaler Eigenaufruf (Frankfurter Info, Autor „Gen-Z regelt Frankfurt“) · Bundesinitiative (Stellungnahme LAUT RND,
 *   16.12.2026 – Artikel für uns nicht abrufbar, Überschrift/Vorspann über die Partnerausgabe belegt) · Bundeswebsite (eigener Abruf).
 * - „Die Bundesinitiative macht an Silvester nicht mit“ ≠ „Frankfurt abgesagt“. Kein Haken „findet statt“, kein X über Frankfurt.
 * - Aus ähnlichen Namen NICHT auf gemeinsame Organisation, Zuständigkeit oder Absage schließen.
 * - Seitenmetadaten (veröffentlicht 07.12., zuletzt geändert 18.12.) sind kein neues Ereignis; ganztägiger Kalendereintrag ≠ Uhrzeit.
 * - „Keine öffentliche Bestätigung gefunden“ ≠ „nicht angemeldet“. Keine Teilnehmerzahlen, Zähler, Ranglisten, Prognosen, Treffpunkte, Links.
 * - Website-Zähler (70 Städte, Zusagen, „Platz 1“) bewusst weggelassen – sie beantworten die Frankfurt-Frage nicht.
 */

export const STAND = 'Recherchestand 20.12.2026, 16:15 Uhr';
export const STAND_KURZ = 'Stand 20.12.2026';
export const STAND_ZEIT = '20.12.2026, 16:15 Uhr';

/** Farben der drei Absender + Behördenstand (Farbe nie allein – immer mit Beschriftung). */
export const ABSENDER_FARBE = {
	lokal: '#FFB547',
	bund: '#8FC4FF',
	behoerde: '#AEB6C8',
} as const;

export const DATUM = {
	silvester: {tag: '31', monat: 'DEZ', jahr: '2026', kurz: '31.12.2026', wochentag: 'Donnerstag', label: 'LOKALER AUFRUF'},
	januar: {tag: '16', monat: 'JAN', jahr: '2027', kurz: '16.01.2027', wochentag: 'Samstag', label: 'BUNDESWEITE ANKÜNDIGUNG'},
} as const;

/** I – lokaler Eigenaufruf im Terminkalender von Frankfurter Info (eigener Abruf 20.12.2026, 15:44 Uhr MEZ). */
export const LOKAL = {
	plattform: 'Frankfurter Info',
	rubrik: 'Terminkalender',
	titel: 'Gen-Z Silvester Action',
	autor: 'Gen-Z regelt Frankfurt',
	datum: '31.12.2026',
	ort: 'Frankfurt',
	ganztaegig: true,
	fehlt: ['TREFFPUNKT', 'UHRZEIT'] as const,
	veroeffentlicht: '07.12.2026',
	geaendert: '18.12.2026',
	metaHinweis: 'Seitenangabe: veröffentlicht 07.12. · zuletzt geändert 18.12. – was geändert wurde, ist nicht erkennbar',
	art: 'EIGENAUFRUF',
	abruf: '20.12.2026, 15:44 Uhr',
	quelle: 'Frankfurter Info · Eigenaufruf',
} as const;

/** II – Stellungnahme der Bundesinitiative, nur LAUT RND (16.12.2026, 17:11 Uhr laut Partnerausgabe Kieler Nachrichten). */
export const BUND = {
	medium: 'RND',
	mediumLang: 'RedaktionsNetzwerk Deutschland',
	datum: '16.12.2026',
	kern: 'KEINE EIGENE TEILNAHME AN SILVESTER',
	grund: 'Sicherheitsbedenken',
	grundLabel: 'GRUND LAUT INITIATIVE',
	unterzeile: 'Stellungnahme laut RND · 16.12.2026',
	keineAbsage: 'IHRE ENTSCHEIDUNG ≠ ABSAGE DES FRANKFURTER AUFRUFS',
	quelle: 'RND · 16.12.2026 · Stellungnahme der Initiative',
} as const;

/** III – Bundeswebsite (eigener Abruf 20.12.2026, 15:44 Uhr MEZ; Seite zuletzt geändert laut Server 20.12.2026, 13:53 Uhr MEZ). */
export const WEBSITE = {
	name: 'Gen Z regelt · Website',
	aktionstag: 'Samstag, 16. Januar 2027',
	aktionstagKurz: '16.01.2027',
	frueher: '„Datum folgt“',
	frueherStand: 'unser Check 16.12.',
	stadt: 'Frankfurt am Main',
	standort: 'Standort folgt',
	uhrzeit: 'Uhrzeit folgt',
	/** wörtlich aus „Fragen und Antworten“ */
	faqZitat: 'Die Demos dort organisieren Menschen und Gruppen vor Ort selbst. Wir unterstützen sie dabei, für Inhalt und Organisation vor Ort sind wir nicht zuständig.',
	faqKurz: '„… für Inhalt und Organisation vor Ort sind wir nicht zuständig.“',
	abruf: '20.12.2026, 15:44 Uhr',
	hinweis: 'NACHBILDUNG · KEINE BILDSCHIRMAUFNAHME',
	pinHinweis: 'MARKIERUNG = NUR DIE STADT, KEIN VERSAMMLUNGSORT',
	quelle: 'Gen Z regelt · Website (Abruf 20.12.2026)',
} as const;

/** Behördenstand – gezielte Prüfung am 20.12.2026. */
export const BEHOERDE = {
	kern: 'KEINE ÖFFENTLICHE BESTÄTIGUNG GEFUNDEN',
	polizei: 'Presseportal Polizei Frankfurt bis Meldung 1575 (20.12., 10:28 Uhr): keine Meldung zu beiden Terminen',
	polizeiKurz: 'POLIZEI · PRESSEPORTAL BIS NR. 1575',
	stadt: 'Seiten der Stadt (frankfurt.de) beim Abruf gesperrt (HTTP 403) – nicht umgangen',
	stadtKurz: 'STADT · SEITEN NICHT ABRUFBAR',
	nichtGleich: 'NICHT GEFUNDEN ≠ NICHT ANGEMELDET',
	quelle: 'Presseportal Polizei Frankfurt bis Nr. 1575 · frankfurt.de nicht abrufbar',
} as const;

export const SCHLUSS = {
	kern: 'ANGEKÜNDIGT ≠ ÖFFENTLICH BESTÄTIGT',
	zeile1: 'SILVESTER: LOKALER AUFRUF · BUNDESINITIATIVE MACHT NICHT MIT',
	zeile2: '16. JANUAR: BUNDESWEITE ANKÜNDIGUNG · FRANKFURT OHNE ORT UND ZEIT',
	offen: 'WAS STATTFINDET, IST OFFEN',
	frage: ['WAR EUCH DER', 'UNTERSCHIED KLAR?'] as const,
} as const;

/** Drei Ebenen des Quellenchecks (Szene E und Faktencheck-PNG). */
export const EBENEN = [
	{id: 'lokal', titel: 'LOKALER EIGENAUFRUF', satz: 'nennt den 31.12. – ohne Treffpunkt und Uhrzeit', quelle: 'Frankfurter Info', farbe: ABSENDER_FARBE.lokal, icon: 'doc'},
	{id: 'bund', titel: 'BUNDESINITIATIVE / RND', satz: 'macht an Silvester nicht mit · nennt den 16.01.', quelle: 'RND 16.12. · Website', farbe: ABSENDER_FARBE.bund, icon: 'line'},
	{id: 'behoerde', titel: 'ÖFFENTLICHER BEHÖRDENSTAND', satz: 'keine Bestätigung gefunden – heißt nicht „nicht angemeldet“', quelle: 'Polizei-Presseportal · Stadt', farbe: ABSENDER_FARBE.behoerde, icon: 'info'},
] as const;

/** Bewusst NICHT im Video (Begründung in sources.md). */
export const NICHT_VERWENDET = [
	'70 Städte, Zusagen-/Ticketzähler, Rangliste „Platz 1“',
	'Telegram-/Instagram-/Spendenlinks, QR-Codes, Mitmachaufrufe',
	'Mobilisierungstext des Termineintrags',
	'Teilnehmerzahlen, Prognosen, Treffpunkte, Routen',
	'Zahlen, Orte, Auflagen vom 12.12.',
	'Feuerwerksverbot (eigenes Thema)',
	'Rollen anderer Gruppen (z. B. Generation Aufbruch)',
	'wörtliche Zitate aus der RND-Stellungnahme (Artikel nicht abrufbar)',
] as const;

export const QUELLEN = {
	lokal: 'Frankfurter Info · Eigenaufruf (Abruf 20.12., 15:44 Uhr)',
	rnd: 'RND · 16.12.2026 · Stellungnahme der Bundesinitiative',
	website: 'Gen Z regelt · Website (Abruf 20.12., 15:44 Uhr)',
	faq: 'Gen Z regelt · Website, „Fragen und Antworten“',
	behoerde: 'Polizei Frankfurt · Presseportal bis Nr. 1575 · Stadt-Seiten nicht abrufbar',
} as const;
