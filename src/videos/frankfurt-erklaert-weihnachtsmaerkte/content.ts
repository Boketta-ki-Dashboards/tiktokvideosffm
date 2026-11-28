/**
 * Inhalte #21 „Frankfurt hat mehr Weihnachtsmärkte, als du denkst!“ (FrankfurtRedNews · Christmas Edition, produziert 28.11.2026, 1. Advent 29.11.).
 * Markt-Termine, Orte und Öffnungszeiten stehen NUR in `data/maerkte.ts` (eine Quelle für Szenen, Kartenmarker und Übersicht);
 * hier stehen Beleuchtung, Hauptmarkt, Baum, Familienangebote, Texte und Quellenzeilen.
 * Belege: references/frankfurt-erklaert-weihnachtsmaerkte/sources.md.
 */
import {RECHERCHE} from './data/maerkte.ts';

export const STAND = {date: RECHERCHE.date, time: RECHERCHE.time, label: `Recherchestand ${RECHERCHE.date}, ${RECHERCHE.time} Uhr`} as const;

export const COVER = {
	kicker: 'CHRISTMAS EDITION · 1. ADVENT',
	big: ['MEHR ALS NUR', 'DER RÖMERBERG'],
	tag: '6 WEIHNACHTSMÄRKTE · 1.300+ STERNE',
	thumb: 'FRANKFURTS WEIHNACHTSMÄRKTE 2026',
} as const;

/** Weihnachtsbeleuchtung laut Stadt (über t-online 27.11. „laut Mitteilung“, frizz 27.11.) und Stabsstelle Stadtmarketing (Gönn Dir Frankfurt). */
export const LIGHTS = {
	total: 1300,
	totalLabel: 'ÜBER 1.300 WEIHNACHTSSTERNE',
	city: 'über 1.200 in der Innenstadt',
	bridges: 86,
	bridgesLabel: 'AN DREI GROSSEN MAINBRÜCKEN',
	until: 'BIS 6. JANUAR 2027',
	zeil: {label: 'ZEIL & FRESSGASS', since: 'LEUCHTEN SEIT 25.11.'},
	altstadt: {label: 'NEUE ALTSTADT & BRAUBACHSTRASSE', since: 'AB 1. DEZEMBER'},
	star: 'eigens entwickelter „Frankfurt-Stern“ · LED · aus organischen Wertstoffen',
	initiator: 'Stabsstelle Stadtmarketing',
	streetsNow: ['Zeil', 'Große Bockenheimer Straße'],
	streetsLater: ['Braubachstraße', 'Markt', 'Hühnermarkt', 'Hinter dem Lämmchen'],
} as const;

/** Großer Weihnachtsmarkt (TCF-PM 12.11., TCF-WM, FFH 23.11.). */
export const MAIN = {
	stalls: 250,
	stallsLabel: 'RUND 250 STÄNDE',
	span: 'VOM ROSSMARKT BIS ZUM MAINKAI',
	areasLabel: '7 BEREICHE IN DER INNENSTADT',
	forecast: 'BIS ZU 2,5 MIO. BESUCHER ERWARTET',
	forecastNote: 'PROGNOSE · laut Oberbürgermeister (FFH, 23.11.)',
} as const;

export const TREE = {
	name: 'NIKOLAUS',
	height: 27,
	heightLabel: '27 METER',
	kind: 'Fichte',
	origin: 'Nikolaus – aus Österreich',
	originDetail: 'Geschenk der Gemeinde Wald-Königsleiten (Pinzgau)',
	weight: '6,7 Tonnen',
	age: 'ca. 50 Jahre alt',
} as const;

/** Familienangebote (TCF-PM, TCF-WM, HMF 27.11., t-online 20.11., Rhein Main Verlag 25.11.). */
export const KIDS = {
	tag: 'KINDER-WEIHNACHTSMARKT · MAINKAI',
	grown: 'GRÖSSER ALS BEI DER PREMIERE 2025',
	items: ['Riesenrad', 'Kinderkarussell', 'Weihnachtsschiff', 'Bastelstube'],
	ship: 'Weihnachtsschiff am Eisernen Steg (mit der Primus-Linie): Theater, Musik, Märchen an Bord',
	trees: '100 VON KINDERN GESTALTETE WEIHNACHTSBÄUME',
	sign: 'einzelne Vorstellungen mit Gebärdensprache',
	advent: {title: 'ADVENTSKALENDER AM HISTORISCHEN MUSEUM', door: 'AB 1. DEZEMBER: TÄGLICH EIN NEUES TÜRCHEN', show: 'Projektion seit 27.11. · täglich 15–21.15 Uhr', style: 'im Lebkuchenhaus-Stil'},
	voucher: {count: 13500, title: '13.500 KINDER', line: 'Weihnachtsmarkt-Gutscheine mit Frankfurt-Pass', detail: '3–12 Jahre · bis zu 20 € · kommt per Post', note: 'nur mit Frankfurt-Pass – nicht automatisch für alle Kinder'},
} as const;

export const THEMA_TEXT = {
	tag: 'THEMENVERANSTALTUNG',
	line: 'Ungewöhnliche Themenveranstaltung',
	note: 'kein Teil der Familien-Übersicht',
} as const;

export const HOURS = {
	title: 'FRANKFURTER WEIHNACHTSMARKT',
	sub: 'ÖFFNUNGSZEITEN (NUR HAUPTMARKT)',
	lines: ['Mo–Sa: 10–21 Uhr', 'So: 11–21 Uhr', 'bis 22.12.2026'],
} as const;

export const OUTRO = {question: 'WELCHER WEIHNACHTSMARKT IST EUER FAVORIT?', comment: 'Schreibt’s in die Kommentare', line: 'NACHRICHTEN AUS FRANKFURT'} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment). */
export const SOURCE_LINE = [
	{from: 'l1', text: 'Stadt Frankfurt (über t-online, 27.11.2026) · Stabsstelle Stadtmarketing („Gönn Dir Frankfurt“)'},
	{from: 'm1', text: 'Tourismus+Congress GmbH Frankfurt, Pressemeldung 12.11.2026 · visitfrankfurt.travel'},
	{from: 'm2', text: 'visitfrankfurt.travel (Baum „Nikolaus“) · HIT RADIO FFH 23.11.2026 (Prognose)'},
	{from: 'k1', text: 'Tourismus+Congress GmbH Frankfurt 12.11.2026 · Sozialdezernat (über t-online, 20.11.2026)'},
	{from: 'k2', text: 'Historisches Museum / Stadtmarketing (Stadt Frankfurt im Blick, 27.11.2026)'},
	{from: 'h1', text: 'Vereinsring Höchst am Main (Veranstalter) · Pro Höchst'},
	{from: 'g1', text: 'Sachsenhäuser Weihnachtsmarkt am Goetheturm (Veranstalter)'},
	{from: 'c1', text: 'CityAlm (Veranstalter), Rooftop-Weihnachtsmarkt 2026'},
	{from: 'e1', text: 'main terrasse (Veranstalter), main Weihnachtszauber'},
	{from: 'x1', text: 'Klassikstadt (Veranstalter), Termine 28. und 29.11.2026'},
	{from: 't1', text: 'Termineintrag Deutscher Hanfverband (18.11.2026)'},
	{from: 'o1', text: `Tourismus+Congress GmbH Frankfurt · ${STAND.label}`},
	{from: 'cta', text: STAND.label},
] as const;
