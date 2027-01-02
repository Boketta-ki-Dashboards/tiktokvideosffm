/**
 * #33 „Gen Z regelt – so lief der Protesttag bundesweit wirklich ab“ – EINZIGE Datenquelle für Sprechertext-Tests, Szenen, Karte,
 * Dashboard, Titelbild und Infografik (Versammlungen Sa 12.12.2026, Veröffentlichung So 13.12.2026).
 * Belege mit URL, Veröffentlichungs- und Abrufzeit: references/frankfurt-erklaert-genz-bundesbilanz-12dez/sources.md.
 *
 * Regeln (Auftrag + CLAUDE.md):
 * - Erwartet/angemeldet ≠ gemeldet: getrennte Felder, nie vertauscht; unbekannt ist `keine`, nie 0.
 * - Zahlen immer mit Urheber und Zeitpunkt; „etwas mehr als 100“ bleibt eine Mindestangabe (Anzeige „100+“).
 * - Andere Versammlungen am selben Tag (Demo gegen rechts, „Zeit zum Handeln“) stehen in `andere` – nie in Gen-Z-Werten, nie addiert.
 * - Keine Summe über Städte, kein Ranking, keine bundesweite Gesamtzahl (`BUNDESWEIT.gesamtzahl === null`).
 * - Frankfurt: zwei Versammlungen, Zuordnung der gemeldeten Zahlen in hessenschau und t-online widersprüchlich → beide Fassungen,
 *   keine Prozentwerte, keine Addition (Teilnehmende wechselten laut hessenschau die Versammlung).
 */

export type StadtId = 'leipzig' | 'hamburg' | 'nuernberg' | 'muenchen' | 'augsburg' | 'stuttgart' | 'erfurt' | 'schwerin' | 'dresden' | 'koeln' | 'frankfurt';

export type QuelleId =
	| 'pdLeipzig442'
	| 'pdLeipzig443'
	| 'polHh261211'
	| 'dpaHamburg'
	| 'taz'
	| 'dpaBayern'
	| 'ppStuttgart'
	| 'dpaErfurt'
	| 'ppRostock'
	| 'pdDresden622'
	| 'polKoeln261210'
	| 'antenne'
	| 'ordnungsamtFfm'
	| 'hessenschau'
	| 'tOnline'
	| 'presseportalFfm';

export type Quelle = {kurz: string; url: string; zeit: string};

/** Kurzlabels für die Quellenzeile (≤ 2 Zeilen unter den Untertiteln) und Belege. */
export const QUELLEN: Record<QuelleId, Quelle> = {
	pdLeipzig442: {kurz: 'Polizeidirektion Leipzig, 11.12., 13:10 Uhr', url: 'https://www.medienservice.sachsen.de/medien/news/1101830', zeit: '11.12.2026, 13:10 Uhr'},
	pdLeipzig443: {kurz: 'Polizeidirektion Leipzig, 12.12., 21:59 Uhr', url: 'https://www.medienservice.sachsen.de/medien/news/1101845', zeit: '12.12.2026, 21:59 Uhr'},
	polHh261211: {kurz: 'Polizei Hamburg, 11.12., 13:24 Uhr', url: 'https://www.presseportal.de/blaulicht/pm/6337/6408628', zeit: '11.12.2026, 13:24 Uhr'},
	dpaHamburg: {kurz: 'dpa, 12.12., 20:05 Uhr (über tageblatt.de)', url: 'https://www.tageblatt.de/Nachrichten/Tausende-demonstrieren-in-Hamburg-gegen-rechts-796074.html', zeit: '12.12.2026, 20:05 Uhr'},
	taz: {kurz: 'taz, 13.12., 14:50 Uhr', url: 'https://taz.de/Gen-Z-regelt-Hamburg/!6238222/', zeit: '13.12.2026, 14:50 Uhr'},
	dpaBayern: {kurz: 'dpa, 12.12., 18:21 Uhr (über onetz.de)', url: 'https://www.onetz.de/deutschland-welt/muenchen/gen-z-demonstriert-mehreren-staedten-id5592005.html', zeit: '12.12.2026, 18:21 Uhr'},
	ppStuttgart: {kurz: 'Polizeipräsidium Stuttgart, 12.12., 20:52 Uhr', url: 'https://www.presseportal.de/blaulicht/pm/110977/6409024', zeit: '12.12.2026, 20:52 Uhr'},
	dpaErfurt: {kurz: 'dpa, 12.12., 16:19 Uhr (über volksstimme.de)', url: 'https://www.volksstimme.de/panorama/rund-100-teilnehmer-bei-gen-z-regelt-demo-in-erfurt-4373011', zeit: '12.12.2026, 16:19 Uhr'},
	ppRostock: {kurz: 'Polizeipräsidium Rostock, 12.12., 19:34 Uhr', url: 'https://www.presseportal.de/blaulicht/pm/108746/6409009', zeit: '12.12.2026, 19:34 Uhr'},
	pdDresden622: {kurz: 'Polizeidirektion Dresden, 12.12., 18:57 Uhr', url: 'https://www.medienservice.sachsen.de/medien/news/1101844', zeit: '12.12.2026, 18:57 Uhr'},
	polKoeln261210: {kurz: 'Polizei Köln, 10.12., 14:41 Uhr', url: 'https://www.presseportal.de/blaulicht/pm/12415/6407808', zeit: '10.12.2026, 14:41 Uhr'},
	antenne: {kurz: 'antenne.nrw, 12.12.', url: 'https://antenne.nrw/blaulicht/gen-z-regelt-in-koeln-zwei-demos-sorgen-fuer-verkehrschaos-und-kurze-rangeleien/', zeit: '12.12.2026 (ohne Uhrzeit)'},
	ordnungsamtFfm: {kurz: 'Ordnungsamt Frankfurt, 10.12. (über hessenschau/t-online)', url: 'https://frankfurt.de/de-de/aktuelle-meldung/meldungen/ordnungsamt-informiert-zu-gen-z-demos/', zeit: '10.12.2026'},
	hessenschau: {kurz: 'hessenschau, 12.12., 17:35 Uhr', url: 'https://www.hessenschau.de/gesellschaft/demos-in-wiesbaden-und-frankfurt-1000-menschen-bei-pruef-demo-hunderte-bei-gen-z-regelt-v1,gen-z-demos-100.html', zeit: '12.12.2026, 17:35 Uhr'},
	tOnline: {kurz: 't-online, aktualisiert 13.12., 10:01 Uhr', url: 'https://frankfurt.t-online.de/region/frankfurt-am-main/id_101572760/gen-z-regelt-frankfurt-demos-bleiben-weit-hinter-erwartungen-zurueck.html', zeit: '13.12.2026, 10:01 Uhr'},
	presseportalFfm: {kurz: 'Presseportal Polizei Frankfurt (bis Nr. 1535, 13.12., 09:51 Uhr)', url: 'https://www.presseportal.de/blaulicht/nr/4970', zeit: '13.12.2026'},
};

/** Recherchestand (im Bild und im Quellenbericht; nicht gesprochen). */
export const STAND = {
	datum: '13.12.2026',
	zeit: '15:20',
	label: 'Recherchestand 13.12.2026, 15:20 Uhr',
	short: 'Stand 13.12., 15:20 Uhr',
} as const;

export const DATEN = {
	veranstaltung: 'Samstag, 12. Dezember 2026',
	veranstaltungKurz: '12. DEZEMBER 2026',
	veroeffentlichung: 'Sonntag, 13. Dezember 2026',
} as const;

/** Präfix wie in der Quelle („rund“, „etwa“, „etwas mehr als“ …). */
export type Praefix = 'rund' | 'etwa' | 'ca.' | 'etwas mehr als' | 'gut' | '';

export type Zahl = {
	wert: number;
	praefix: Praefix;
	/** Wer die Zahl genannt hat („laut Polizei“) */
	urheber: string;
	/** Zeitpunkt/Bezug der Zahl, wenn die Quelle ihn nennt (z. B. „beim Start, 18:25 Uhr“) */
	zeitpunkt?: string;
	quelle: QuelleId;
};

export type Gemeldet = ({art: 'zahl'} & Zahl) | {art: 'keine'; grund: string; quelle: QuelleId};

export type AndereDemo = {name: string; zahl: Zahl; hinweis: string};

export type Stadt = {
	id: StadtId;
	name: string;
	/** Anzeigename in Großbuchstaben (Karte) */
	label: string;
	lon: number;
	lat: number;
	/** Vorab-Wert mit Art: ERWARTET (Behörde) oder ANGEMELDET (Anmeldung) – fehlt, wenn nicht belegt */
	vorab?: Zahl & {art: 'erwartet' | 'angemeldet'};
	gemeldet: Gemeldet;
	/** Verlauf laut Quelle (kurze Bildzeilen) */
	verlauf: string[];
	/** Andere Versammlungen am selben Tag – nicht Gen Z, nie addiert */
	andere?: AndereDemo;
	/** Im Ton genannt? (Test: gesprochene Städte = Sprechertext) */
	gesprochen: boolean;
};

const z = (wert: number, praefix: Praefix, urheber: string, quelle: QuelleId, zeitpunkt?: string): Zahl => ({wert, praefix, urheber, quelle, ...(zeitpunkt ? {zeitpunkt} : {})});

export const STAEDTE: Stadt[] = [
	{
		id: 'leipzig',
		name: 'Leipzig',
		label: 'LEIPZIG',
		lon: 12.3731,
		lat: 51.3397,
		vorab: {...z(2500, 'rund', 'Polizei', 'pdLeipzig442'), art: 'erwartet'},
		gemeldet: {art: 'zahl', ...z(2300, '', 'Polizei', 'pdLeipzig443', 'beim Start, 18:25 Uhr')},
		verlauf: ['Friedlich – laut Polizei', 'Vereinzelt Pyrotechnik', 'Einzelne vermummt', 'Ermittlungsverfahren eingeleitet'],
		andere: {name: '„Zeit zum Handeln: Faschismus stoppen!“', zahl: z(4500, '', 'Polizei', 'pdLeipzig443'), hinweis: 'Andere Versammlung – nicht mitgezählt'},
		gesprochen: true,
	},
	{
		id: 'hamburg',
		name: 'Hamburg',
		label: 'HAMBURG',
		lon: 9.9937,
		lat: 53.5511,
		vorab: {...z(2000, '', 'Anmeldung (laut Polizei)', 'polHh261211'), art: 'angemeldet'},
		gemeldet: {art: 'zahl', ...z(1300, '', 'Polizei', 'dpaHamburg')},
		verlauf: ['Immer wieder Pyrotechnik', 'Nach dem Ende: gut 100, teils vermummt, gaben die Straße nicht frei', 'Vereinzelt Böller und Gegenstände Richtung Polizei', 'Kessel · Personalien · Platzverweise'],
		andere: {name: 'Demo gegen rechts (Bündnis „Zeit zum Handeln“)', zahl: z(25000, 'rund', 'Polizei', 'dpaHamburg'), hinweis: 'Andere Versammlung – nicht Gen Z'},
		gesprochen: true,
	},
	{id: 'nuernberg', name: 'Nürnberg', label: 'NÜRNBERG', lon: 11.0767, lat: 49.4521, gemeldet: {art: 'zahl', ...z(750, 'rund', 'Polizei', 'dpaBayern')}, verlauf: ['Ohne nennenswerte Störungen (bis zum späten Nachmittag)'], gesprochen: true},
	{id: 'muenchen', name: 'München', label: 'MÜNCHEN', lon: 11.582, lat: 48.1351, gemeldet: {art: 'zahl', ...z(500, 'rund', 'Polizei', 'dpaBayern')}, verlauf: ['Ohne nennenswerte Störungen (bis zum späten Nachmittag)'], gesprochen: true},
	{id: 'augsburg', name: 'Augsburg', label: 'AUGSBURG', lon: 10.8978, lat: 48.3705, gemeldet: {art: 'zahl', ...z(100, 'etwas mehr als', 'Polizei', 'dpaBayern')}, verlauf: ['Ohne nennenswerte Störungen (bis zum späten Nachmittag)'], gesprochen: true},
	{id: 'stuttgart', name: 'Stuttgart', label: 'STUTTGART', lon: 9.1829, lat: 48.7758, gemeldet: {art: 'zahl', ...z(400, 'rund', 'Polizei', 'ppStuttgart')}, verlauf: ['Rauchtöpfe gezündet', '2 vorläufige Festnahmen – beide wieder frei'], gesprochen: true},
	{id: 'erfurt', name: 'Erfurt', label: 'ERFURT', lon: 11.0299, lat: 50.9848, gemeldet: {art: 'zahl', ...z(100, 'rund', 'Polizei', 'dpaErfurt')}, verlauf: ['Friedlich, keine Zwischenfälle'], gesprochen: true},
	{id: 'schwerin', name: 'Schwerin', label: 'SCHWERIN', lon: 11.4074, lat: 53.6355, gemeldet: {art: 'zahl', ...z(90, 'ca.', 'Polizei', 'ppRostock')}, verlauf: ['Friedlich, ohne besondere Vorkommnisse'], gesprochen: false},
	{id: 'dresden', name: 'Dresden', label: 'DRESDEN', lon: 13.7373, lat: 51.0504, gemeldet: {art: 'keine', grund: 'Polizei nennt keine Teilnehmerzahl', quelle: 'pdDresden622'}, verlauf: ['Ohne Störungen aufgelöst (gegen 18:45 Uhr)'], gesprochen: true},
	{id: 'koeln', name: 'Köln', label: 'KÖLN', lon: 6.9603, lat: 50.9375, gemeldet: {art: 'keine', grund: 'Keine belegte Teilnehmerzahl gefunden', quelle: 'antenne'}, verlauf: ['Laut antenne.nrw in weiten Teilen friedlich', 'Nach dem Ende kurze Auseinandersetzungen mit der Polizei', 'Keine Festnahmen (Polizeisprecher, erste Angaben)'], gesprochen: true},
	{
		id: 'frankfurt',
		name: 'Frankfurt',
		label: 'FRANKFURT',
		lon: 8.6821,
		lat: 50.1109,
		gemeldet: {art: 'keine', grund: 'Zwei Versammlungen – Zuordnung der Zahlen widersprüchlich', quelle: 'hessenschau'},
		verlauf: ['Kleinere Versammlung früh beendet', 'Teilnehmende wechselten (laut hessenschau)'],
		gesprochen: true,
	},
];

export const stadt = (id: StadtId): Stadt => {
	const s = STAEDTE.find((x) => x.id === id);
	if (!s) throw new Error(`Stadt ${id} fehlt`);
	return s;
};

/** Anzeige einer Zahl: „2.300“, „rund 750“ → „≈ 750“, „etwas mehr als 100“ → „100+“. */
export const formatDe = (n: number) => n.toLocaleString('de-DE');
export const anzeige = (zz: Zahl): string => {
	if (zz.praefix === 'etwas mehr als' || zz.praefix === 'gut') return `${formatDe(zz.wert)}+`;
	if (zz.praefix === 'rund' || zz.praefix === 'etwa' || zz.praefix === 'ca.') return `ca. ${formatDe(zz.wert)}`;
	return formatDe(zz.wert);
};
/** Längere Wortform („etwas mehr als 100“, „rund 750“). */
export const wortform = (zz: Zahl): string => (zz.praefix ? `${zz.praefix} ${formatDe(zz.wert)}` : formatDe(zz.wert));

/** Prozent der Vorab-Zahl – nur wenn beide Zahlen vergleichbar sind (gleiche Versammlung, beide belegt). EIGENE RECHNUNG. */
export const anteil = (s: Stadt): number | null => (s.vorab && s.gemeldet.art === 'zahl' ? Math.round((s.gemeldet.wert / s.vorab.wert) * 100) : null);

/** Skala der Kartensäulen (gleiche Skala für alle Städte, Basis 0). */
export const SKALA_MAX = Math.max(...STAEDTE.flatMap((s) => [s.vorab?.wert ?? 0, s.gemeldet.art === 'zahl' ? s.gemeldet.wert : 0]));

/** Frankfurt: zwei Versammlungen, zwei Medienfassungen. Erwartungen laut Ordnungsamt (über hessenschau/t-online, beide gleich). */
export const FRANKFURT = {
	versammlungen: [
		{id: 'messe', ort: 'MESSE / FESTHALLE', erwartet: z(500, 'rund', 'Ordnungsamt', 'ordnungsamtFfm')},
		{id: 'gallus', ort: 'GALLUSANLAGE', erwartet: z(300, '', 'Ordnungsamt', 'ordnungsamtFfm')},
	],
	fassungen: [
		{
			quelle: 'hessenschau' as QuelleId,
			name: 'hessenschau',
			werte: {messe: {...z(60, 'etwa', 'laut Polizei', 'hessenschau')}, gallus: {...z(400, 'rund', 'ohne Urheber', 'hessenschau')}},
			zusatz: 'Messe-Demo gegen 16 Uhr beendet, Zug lief nicht los · Teilnehmende stießen zur Gallus-Demo',
		},
		{
			quelle: 'tOnline' as QuelleId,
			name: 't-online',
			werte: {messe: {...z(350, 'ca.', 'laut Polizei', 'tOnline')}, gallus: {...z(60, 'rund', 'laut Polizei', 'tOnline')}},
			zusatz: 'Kleinere Demo vom Veranstalter früh beendet',
		},
	],
	/** Kleinste gemeinsame Aussage beider Berichte (gesprochen): etwa 60 bei der einen, mehrere hundert bei der anderen. */
	gemeinsam: {klein: 60, gross: 'MEHRERE HUNDERT'},
	polizeimeldung: null as null | string,
} as const;

/** Bundesweit: keine belastbare Gesamtzahl – Summe einzelner Städte ist keine Gesamtbilanz. */
export const BUNDESWEIT = {
	gesamtzahl: null as number | null,
	text: 'KEINE BELASTBARE BUNDESWEITE GESAMTZAHL',
	hinweis: 'Polizeiangaben · verschiedene Zeitpunkte · nicht addierbar',
} as const;

/** Reihenfolge auf der Karte und im Dashboard (Reise: Leipzig → Hamburg → Süden → weitere → Frankfurt) – keine Rangliste. */
export const REISE: StadtId[] = ['leipzig', 'hamburg', 'nuernberg', 'muenchen', 'augsburg', 'stuttgart', 'erfurt', 'schwerin', 'dresden', 'koeln', 'frankfurt'];
