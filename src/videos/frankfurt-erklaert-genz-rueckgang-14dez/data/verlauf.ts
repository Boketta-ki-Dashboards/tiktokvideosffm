/**
 * #34 „Gen Z regelt – warum kommen immer weniger Menschen?“ – EINE Datenquelle für Ton, Szenen, Titelbild, Infografik und Tests.
 * Belege mit Wortlaut: references/frankfurt-erklaert-genz-rueckgang-14dez/sources.md (Recherchestand siehe STAND).
 *
 * Grundregeln (Auftrag + CLAUDE.md):
 * - Jede Zahl gehört zu GENAU einer Versammlung, einem Tag und einem Urheber. Frankfurt hat an jedem Tag mehrere Versammlungen →
 *   keine Frankfurter Verlaufslinie, keine Tagessumme (Test).
 * - Erwartet/angemeldet ≠ gemeldet. Unbekannt ist nie 0.
 * - Prozent nur als EIGENE RECHNUNG und nur, wo dieselbe Versammlungsreihe von derselben Behörde gezählt wurde (Leipzig).
 * - Ursachen: DOKUMENTIERT · FACHLICHE EINSCHÄTZUNG · MÖGLICHER EINFLUSS – keine Rangfolge, keine Anteile.
 */

export const STAND = 'Recherchestand 14.12.2026, 09:20 Uhr';
export const STAND_KURZ = 'Stand 14.12.2026';

export type Art = 'erwartet' | 'angemeldet' | 'gemeldet' | 'spitze';
export type Wert = {wert: number; art: Art; urheber: string; zeit?: string; ca?: boolean; bisZu?: boolean};

export type Versammlung = {
	id: string;
	name: string;
	ort: string;
	/** Organisatorische Zuordnung nur, soweit belegt. */
	zuordnung: string;
	vorab?: Wert;
	gemeldet?: Wert;
	hinweis?: string;
	strittig?: boolean;
};

export type Protesttag = {id: 'halloween' | 'nov' | 'dez'; datum: string; kurz: string; label: string; versammlungen: Versammlung[]};

/** Frankfurt am Main – drei Protesttage, jeweils getrennte Versammlungen. */
export const FRANKFURT: Protesttag[] = [
	{
		id: 'halloween',
		datum: '31.10.2026',
		kurz: '31.10.',
		label: 'HALLOWEEN',
		versammlungen: [
			{
				id: 'ffm-1031',
				name: 'Gen-Z-Demo',
				ort: 'Innenstadt',
				zuordnung: 'Gen Z regelt (bundesweiter Aktionstag)',
				gemeldet: {wert: 8000, art: 'gemeldet', urheber: 'Polizei · via hessenschau', zeit: 'am Nachmittag', ca: true},
				hinweis: 'Ausschreitungen auf der Zeil erst NACH der Demo',
			},
		],
	},
	{
		id: 'nov',
		datum: '20.11.2026',
		kurz: '20.11.',
		label: '20. NOVEMBER',
		versammlungen: [
			{
				id: 'ffm-1120-werft',
				name: 'Kundgebung Weseler Werft',
				ort: 'Weseler Werft',
				zuordnung: 'Frankfurter Ortsgruppe',
				vorab: {wert: 4000, art: 'angemeldet', urheber: 'hessenschau', ca: true},
				gemeldet: {wert: 30, art: 'gemeldet', urheber: 'Innenministerium', ca: true},
			},
			{
				id: 'ffm-1120-zug',
				name: 'Zug „Gen Z Bundesweit“',
				ort: 'Bahnhofsviertel → Bockenheimer Depot',
				zuordnung: 'Bundesinitiative',
				gemeldet: {wert: 1000, art: 'gemeldet', urheber: 'Innenministerium', ca: true},
			},
		],
	},
	{
		id: 'dez',
		datum: '12.12.2026',
		kurz: '12.12.',
		label: '12. DEZEMBER',
		versammlungen: [
			{
				id: 'ffm-1212-messe',
				name: 'Treffpunkt Messe',
				ort: 'Messe/Festhalle',
				zuordnung: 'Aufruf u. a. Gen Z regelt (laut hessenschau)',
				vorab: {wert: 500, art: 'erwartet', urheber: 'Ordnungsamt', ca: true},
				gemeldet: {wert: 60, art: 'gemeldet', urheber: 'Polizei · via hessenschau', ca: true},
				hinweis: 'Demozug setzte sich nicht in Bewegung',
				strittig: true,
			},
			{
				id: 'ffm-1212-gallus',
				name: 'Weitere Jugenddemo',
				ort: 'Gallusanlage',
				zuordnung: 'Organisator nicht eindeutig belegt',
				vorab: {wert: 300, art: 'erwartet', urheber: 'Ordnungsamt', ca: true},
				gemeldet: {wert: 400, art: 'gemeldet', urheber: 'hessenschau', ca: true},
				hinweis: 't-online ordnet die Zahlen anders zu',
				strittig: true,
			},
		],
	},
];

/** Leipzig – je eine Gen-Z-Versammlung, alle drei Zahlen von der Polizeidirektion Leipzig (unterschiedliche Zeitpunkte). */
export const LEIPZIG = [
	{tag: '31.10.', label: 'HALLOWEEN', wert: 7000, zeit: 'über den Tag', ca: true},
	{tag: '20.11.', label: 'NOVEMBER', wert: 2500, zeit: 'beim Start, 17 Uhr', ca: true},
	{tag: '12.12.', label: 'DEZEMBER', wert: 2300, zeit: 'beim Start, 18:25 Uhr', ca: false},
] as const;
export const LEIPZIG_HINWEIS = 'Gerundete Polizeizahlen, unterschiedliche Zeitpunkte · 12.12.: teils mit Teilnehmenden einer anderen Versammlung';

/** München – Halloween „bis zu 5.000 in der Spitze“ (Polizei laut t-online), 12.12. „rund 500“ (Polizei laut dpa). Kein Prozentwert. */
export const MUENCHEN = [
	{tag: '31.10.', label: 'HALLOWEEN', wert: 5000, text: 'BIS ZU 5.000', zeit: 'in der Spitze'},
	{tag: '12.12.', label: 'DEZEMBER', wert: 500, text: 'RUND 500', zeit: ''},
] as const;

/** Eigene Rechnung (gerundet): (7.000 − 2.300) / 7.000 = 67,1 % → „rund zwei Drittel weniger“. */
export const leipzigRueckgang = () => (LEIPZIG[0].wert - LEIPZIG[2].wert) / LEIPZIG[0].wert;
export const leipzigNovDez = () => (LEIPZIG[1].wert - LEIPZIG[2].wert) / LEIPZIG[1].wert;

export type Kategorie = 'DOKUMENTIERT' | 'FACHLICHE EINSCHÄTZUNG' | 'MÖGLICHER EINFLUSS';
export const KATEGORIE_FARBE: Record<Kategorie, string> = {
	DOKUMENTIERT: '#9EC2F0',
	'FACHLICHE EINSCHÄTZUNG': '#B794F6',
	'MÖGLICHER EINFLUSS': '#FFB547',
};

export type Ursache = {id: string; titel: string; kategorie: Kategorie; kern: string; quelle: string};

/** Ursachen gleichrangig – Reihenfolge = Reihenfolge im Video, keine Rangfolge. */
export const URSACHEN: Ursache[] = [
	{id: 'bilder', titel: 'BILDER VON HALLOWEEN', kategorie: 'FACHLICHE EINSCHÄTZUNG', kern: '„Die Ausschreitungen haben der Bewegung enorm geschadet.“', quelle: 'Andreas Zick, ZDFheute 20.11.'},
	{id: 'streit', titel: 'STREIT IN DER ORGANISATION', kategorie: 'DOKUMENTIERT', kern: 'Frankfurt 20.11.: getrennte Planungen', quelle: 'hessenschau 21.11.'},
	{id: 'themen', titel: 'VIELE THEMEN', kategorie: 'FACHLICHE EINSCHÄTZUNG', kern: '„große Themenbreite“', quelle: 'Andreas Zick, ZDFheute 20.11.'},
	{id: 'polizei', titel: 'SICHERHEITSMASSNAHMEN', kategorie: 'MÖGLICHER EINFLUSS', kern: 'Kritik ⇄ Begründung', quelle: 'taz 13.12. (Hamburg)'},
	{id: 'regen', titel: 'DAUERREGEN', kategorie: 'DOKUMENTIERT', kern: '20.11.: „Dauerregen“', quelle: 'hessenschau 21.11.'},
];

/**
 * Themen der Initiative laut ihrer Website, Abschnitt „Was wir fordern“ (sechs Themen, Stand 19.11.2026 – Beleg:
 * references/frankfurt-erklaert-20nov-bundesweit/sources.md, Abschnitt 8). Im Video gleich groß, ohne Rangfolge, als Beispiel für
 * Zicks „große Themenbreite“ – keine Bewertung der Forderungen.
 */
export const THEMEN = ['SCHULEN, SUCHTHILFE, THERAPIE', 'BEZAHLBARES LEBEN', 'NEIN ZUR WEHRPFLICHT', 'GERECHTE LASTEN-VERTEILUNG', 'GRUNDRECHTE / ÜBERWACHUNG', 'KLIMASCHUTZ'] as const;

export const ZITATE = {
	zickSchaden: {text: 'Die Ausschreitungen haben der Bewegung enorm geschadet.', wer: 'Andreas Zick · Gewaltforscher, Uni Bielefeld', quelle: 'ZDFheute, 20.11.2026'},
	zickZweimal: {text: 'Viele junge Menschen werden sich zweimal überlegen, ob sie erneut demonstrieren.', wer: 'Andreas Zick', quelle: 'ZDFheute, 20.11.2026'},
	zickThemen: {text: 'große Themenbreite', wer: 'Andreas Zick', quelle: 'ZDFheute, 20.11.2026'},
	zickFff: {text: 'Bei Fridays for Future war das anders: Das Anliegen war klar', wer: 'Andreas Zick', quelle: 'ZDFheute, 20.11.2026'},
	kolleck: {text: 'zerstrittene Organisationsstruktur', wer: 'Nina Kolleck · Jugendforscherin, Uni Potsdam', quelle: 'ZDFheute, 01.11.2026'},
	ortsgruppe: {text: 'Zerwürfnis mit der Bundesinitiative', wer: 'Frankfurter Ortsgruppe laut hessenschau', quelle: 'hessenschau, 21.11.2026'},
	linke: {text: 'Klima der Einschüchterung', wer: 'Deniz Çelik, Die Linke Hamburg', quelle: 'taz, 13.12.2026'},
	innenbehoerde: {text: 'konkrete Anhaltspunkte für mögliche Störungen', wer: 'Innenbehörde Hamburg (zu Gefährderansprachen)', quelle: 'taz, 13.12.2026'},
	regen: {text: 'Grund dürften Dauerregen und Streit unter den Organisatoren gewesen sein.', wer: 'hessenschau zum 20.11.', quelle: 'hessenschau, 21.11.2026'},
} as const;

export const formatDe = (n: number) => n.toLocaleString('de-DE');
