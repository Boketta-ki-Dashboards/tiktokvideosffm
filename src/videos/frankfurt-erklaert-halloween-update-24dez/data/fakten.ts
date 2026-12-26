/**
 * #43 „Halloween-Update“ – einzige Datenquelle für Ton, Szenen, Titelbild und Hilfeübersicht (Belege: references/…/sources.md).
 * Zwei getrennte Nachrichten: Rückführungen (Aufenthaltsrecht, laut Innenministerium) und Hilfefonds (Stadt + Land). Kein Zusammenhang zwischen
 * einzelnen Tatverdächtigen und Schäden bestimmter Geschäfte.
 */
export const STAND = 'Recherchestand 24.12.2026, 15:04 Uhr';
export const STAND_KURZ = 'Stand 24.12.2026';

export const FARBE = {
	/** behördliche Aufarbeitung */
	amt: '#8FB6EA',
	recht: '#B9A6F0',
	schweiz: '#7FE0FF',
	/** Hilfen für Betriebe */
	hilfe: '#FFC46B',
	info: '#5FE0CF',
	offen: '#AEB8D8',
	weiss: '#FFFFFF',
} as const;

/** Ereignisdaten (nie Veröffentlichungsdaten). */
export const CHRONIK = [
	{datum: '31.10.2026', titel: 'AUSSCHREITUNGEN', sub: 'AUF DER ZEIL', art: 'Ereignis'},
	{datum: '04.12.2026', titel: 'ERSTE ABSCHIEBUNG', sub: 'TUNESIEN', art: 'Ereignis'},
	{datum: '21.12.2026', titel: 'ZWEITE ABSCHIEBUNG', sub: 'SCHWEIZ', art: 'Ereignis'},
] as const;
/** Veröffentlichungen, getrennt von den Ereignissen. */
export const MITTEILUNGEN = {innen: '22.12.2026', fonds: '23.12.2026'} as const;

export const FALL2 = {
	datumLang: '21. DEZEMBER 2026',
	zielstaat: 'SCHWEIZ',
	asyl: 'ASYLVERFAHREN IN DER SCHWEIZ',
	asylSub: 'lief laut Innenministerium noch',
	alter: '33 JAHRE',
	vorwuerfe: ['GEFÄHRLICHE KÖRPERVERLETZUNG', 'KÖRPERVERLETZUNG'],
	vermutung: 'ES GILT DIE UNSCHULDSVERMUTUNG',
	mitteilung: `Mitteilung vom ${MITTEILUNGEN.innen}`,
} as const;

export const RECHT = {
	zeilen: ['ABSCHIEBUNG', '≠ STRAFURTEIL'],
	ebenen: [
		{kopf: 'AUFENTHALTSRECHT', text: 'Rückführung erfolgt'},
		{kopf: 'STRAFRECHT', text: 'Tatvorwürfe – kein Urteil bekannt'},
	],
} as const;

export const FONDS = {
	kopf: ['HILFE FÜR', 'GESCHÄDIGTE BETRIEBE'],
	wer: 'STADT FRANKFURT + LAND HESSEN',
	bis: 'BIS ZU',
	betrag: '600.000 €',
	art: 'VORAUSSICHTLICHER GESAMTFONDS',
	klar: 'GESAMT – NICHT PRO GESCHÄFT',
} as const;

export const FOERDERUNG = {
	kopf: 'ANTEILIGE HILFE',
	start: 'ANTRÄGE AB ANFANG 2027 GEPLANT',
	arten: ['SACHSCHÄDEN', 'SELBSTBETEILIGUNG'],
	beispiel: 'BEISPIELHAFTE REPARATUR · ILLUSTRATION',
	rest: 'Teil der Kosten kann beim Betrieb bleiben',
} as const;

export const UNTERLAGEN = {
	kopf: 'JETZT VORBEREITEN',
	liste: ['SCHADENSFOTOS', 'RECHNUNGEN UND BELEGE', 'SCHREIBEN DER VERSICHERUNG'],
	zusatz: 'Schaden der Versicherung melden, falls noch nicht geschehen',
} as const;

/** Frist gilt ausschließlich für die Strafanzeige. */
export const FRIST = {
	jahr: 2027,
	monat: 1,
	tag: 31,
	wochentag: 'SONNTAG',
	datumLang: '31. JANUAR 2027',
	art: 'FRIST FÜR DIE STRAFANZEIGE',
	wozu: 'Voraussetzung für die Hilfen',
	nicht: 'KEINE ANTRAGSFRIST',
	offen: 'Antragsfrist noch offen',
} as const;

export const VERTEILER = {
	kopf: 'INFOVERTEILER DER STADT',
	/** wörtlich aus der Mitteilung des Hessischen Wirtschaftsministeriums vom 23.12.2026 */
	mail: 'hilfefonds-handel@stadt-frankfurt.de',
	angaben: 'NAME UND ANSCHRIFT GENÜGEN',
	start: 'GENAUER ANTRAGSSTART NOCH OFFEN',
	gleichung: 'REGISTRIERUNG ≠ FÖRDERANTRAG',
} as const;

/** Speicherbare Kurzfassung (Kommentarfrage). */
export const MERKEN = [
	{gross: 'BIS ZU 600.000 €', klein: 'voraussichtlicher Gesamtfonds', farbe: FARBE.hilfe},
	{gross: '31. JANUAR 2027', klein: 'Strafanzeige muss erfolgt sein', farbe: '#FFD23F'},
	{gross: 'ANFANG 2027', klein: 'Antragstellung geplant', farbe: FARBE.info},
] as const;

/** Offen laut Stadt/Land (Stand siehe oben). */
export const OFFEN = ['genauer Antragsstart', 'Antragsfrist', 'Förderquote', 'Höchstbetrag pro Betrieb', 'Auszahlungstermin'] as const;

export const HINWEIS = {
	welt: 'ILLUSTRATION',
	laden: 'ILLUSTRATION · KEINE ECHTEN GESCHÄFTE',
	karte: 'LÄNDERKARTE · KEINE REISEROUTE',
	akte: 'REDAKTIONELLE ILLUSTRATION · KEINE ECHTE AKTE',
	recht: 'SCHEMA · ALLGEMEINE INFO, KEINE RECHTSBERATUNG',
	unterlagen: 'ILLUSTRATION · KEINE ECHTEN DOKUMENTE',
} as const;

export const QUELLEN = {
	innen: 'Hessisches Innenministerium, 22.12.2026',
	/** Mitteilung des Ministeriums mit Angaben der Stadt; die eigene Meldung der Stadt (frankfurt.de) war nicht abrufbar (HTTP 403). */
	fonds: 'Hess. Wirtschaftsministerium, 23.12.2026 (mit Stadt Frankfurt)',
} as const;

/** Monatsraster (Montag zuerst) – mathematisch aus dem Datum, geprüft im Test. */
export const monatsRaster = (jahr: number, monat: number): (number | null)[][] => {
	const erster = (new Date(Date.UTC(jahr, monat - 1, 1)).getUTCDay() + 6) % 7;
	const tage = new Date(Date.UTC(jahr, monat, 0)).getUTCDate();
	const zellen: (number | null)[] = [...new Array<null>(erster).fill(null), ...new Array(tage).fill(0).map((_, i) => i + 1)];
	while (zellen.length % 7) zellen.push(null);
	return new Array(zellen.length / 7).fill(0).map((_, r) => zellen.slice(r * 7, r * 7 + 7));
};
