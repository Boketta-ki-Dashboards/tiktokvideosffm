/**
 * #38 „Was geht am Wochenende in Frankfurt?“ (Wochenendtipps 19./20.12.2026) – EINZIGE Datenquelle für Szenen, Titelbild,
 * Wochenendübersicht (PNG) und Tests. Belege mit Abrufzeit und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-weekend-19dez/sources.md.
 * Grundsatz: nur Angaben der Veranstalter/Spielstätten; veröffentlichte Preisliste ≠ verfügbare Plätze; Eintritt frei ≠ Platzgarantie;
 * Radioübertragung (ab 19 Uhr) ≠ Bühnenbeginn (19:30 Uhr); Freitagsspiel (18.12.) ist vorbei und wird nicht empfohlen.
 */

export const STAND = 'Recherchestand 19.12.2026, 13:35 Uhr';
export const STAND_KURZ = 'Stand 19.12.2026';

/** Gemeinsame Farbwelten: Samstag warm (Gold/Bordeaux/Creme), Sonntag Club (Cyan/Violett/Elektrisch). */
export const FARBE = {
	gold: '#FFC86A',
	goldHell: '#FFE3A6',
	goldSeite: '#6E5410',
	bordeaux: '#B0304E',
	creme: '#FFF4DC',
	cyan: '#55E6FF',
	violett: '#A274FF',
	elektrisch: '#3D7BFF',
	clubSeite: '#2B1C66',
	nacht: '#050920',
} as const;

/** Samstag, 19.12.: hr3 Weihnachtssingen – Deutsche Bank Park (Event- und Besucherinformationsseite des Stadionbetreibers). */
export const SAMSTAG = {
	tag: 'SAMSTAG',
	datum: '19.12.',
	datumLang: '19. DEZEMBER',
	name: 'hr3 Weihnachtssingen',
	nameGross: 'HR3 WEIHNACHTSSINGEN',
	ort: 'Deutsche Bank Park',
	adresse: 'Mörfelder Landstraße 362',
	veranstalter: 'Eintracht Frankfurt Stadion GmbH in Kooperation mit hr3',
	erstmals: 'erstmals im Deutsche Bank Park',
	einlass: '16:00',
	beginn: '18:00',
	ende: 'vrsl. 19:45 Uhr',
	moderation: 'Moderation: Tobias Kämmerer',
	programm: [
		{name: 'Alec & Sascha', zusatz: 'von The BossHoss', rolle: 'SPECIAL GUEST'},
		{name: 'StreetLIVE family', zusatz: 'Band', rolle: 'MUSIK'},
		{name: 'The Grand Jam', zusatz: 'rund 500 Musikerinnen und Musiker', rolle: 'MUSIK'},
	],
	musiker: 500,
	musikerText: 'RUND 500 MUSIKER',
	musikerZusatz: 'The Grand Jam · laut Veranstalter · keine Besucherzahl',
	/** Preisliste laut Eventseite – Kategorien getrennt, nie „ab 17,90 €“ ohne Kategorie. */
	preise: [
		{rang: 'Oberrang', kat: 'Kat. 2', vollzahler: '19,90 €', jugend: '17,90 €', kind: '14,90 €'},
		{rang: 'Unterrang', kat: 'Kat. 1', vollzahler: '24,90 €', jugend: '17,90 €', kind: '14,90 €'},
	],
	jugendAlter: '12–17 Jahre',
	kindAlter: '4–11 Jahre',
	preisQuelle: 'Laut offizieller Preisliste',
	verfuegbarkeit: 'Verfügbarkeit prüfen',
	abendkasse: 'Abendkasse an E1 und E4/E5 – keine Aussage über Restkarten',
	kombi: 'RMV-KOMBITICKET',
	kombiHinweis: 'Vor der Fahrt aktivieren',
	kombiWege: 'mainaqila-App · Ticketbereich · ticketing.eintrachttech.de/rmv',
	kombiRegel: 'i. d. R. im Ticket enthalten',
	taschen: 'Taschen max. DIN A4 · keine Garderobe',
	liederbuch: 'Liederbuch gratis am Eingang',
	kinder: 'Kinder bis 16 nur mit Begleitung',
	anreise: 'Frühzeitig anreisen · Bus & Bahn empfohlen',
} as const;

/** Sonntag, 20.12.: VirusMusikRadio-Jahresshow „Nachtasyl für Quertreiber“ – Landungsbrücken auf dem Milchsackgelände. */
export const SONNTAG = {
	tag: 'SONNTAG',
	datum: '20.12.',
	datumLang: '20. DEZEMBER',
	name: 'VirusMusikRadio-Show',
	nameLang: 'VirusMusikRadio-Jahresshow',
	titel: '„Nachtasyl für Quertreiber“',
	ort: 'Landungsbrücken',
	gelaende: 'Milchsackgelände · Gutleutviertel',
	adresse: 'Gutleutstraße 294',
	einlass: '19:00',
	radio: '19:00',
	buehne: '19:30',
	eintritt: 'EINTRITT FREI',
	keineGarantie: 'Keine Platzgarantie',
	buehnen: 2,
	acts: [
		{name: 'MILK', stil: 'Funkrock'},
		{name: 'CRAMBONES', stil: "Trash Rock'n'Roll"},
		{name: 'CURT', stil: 'Noise Rock'},
		{name: 'QUICO', stil: 'Organic & Tech House'},
		{name: 'LAVENDERS', stil: 'Rock'},
		{name: 'RICKY COLEMAN', stil: 'Soul · R&B · Afrobeats'},
		{name: 'TERBINAFIN', stil: 'Grunge · Punk'},
	],
	sender: 'radio x',
	frequenz: '91,8 MHz',
	stream: 'radiox.de/live',
	sendezeit: '19–24 Uhr',
	bus: 'Bus 37 ab Hbf (Bussteig P) → Johanna-Kirchner-Altenhilfezentrum',
	sbahn: 'S-Bahn Galluswarte + Fußweg über die Camberger Brücke',
	/** OpenStreetMap (Abruf 19.12.2026): Landungsbrücken Frankfurt, Gutleutstraße 294. */
	at: [50.09808, 8.64657] as [number, number],
	busHalt: [50.09759, 8.64746] as [number, number],
	galluswarte: [50.10439, 8.64444] as [number, number],
} as const;

export type TagId = 'samstag' | 'sonntag';
export const TAGE: {id: TagId; tag: string; datum: string; titel: string; ort: string; zeit: string; zusatz: string; farbe: string}[] = [
	{id: 'samstag', tag: 'SA', datum: '19.12.', titel: SAMSTAG.name, ort: SAMSTAG.ort, zeit: `${SAMSTAG.beginn} Uhr`, zusatz: 'ab 19,90 € (Oberrang)', farbe: FARBE.gold},
	{id: 'sonntag', tag: 'SO', datum: '20.12.', titel: SONNTAG.name, ort: `${SONNTAG.ort} · Gutleut`, zeit: `${SONNTAG.buehne} Uhr`, zusatz: 'Eintritt frei', farbe: FARBE.cyan},
];

/** Quellen (Kurzlabels) – vollständige Liste in sources.md. */
export const QUELLEN = {
	stadion: 'Deutsche Bank Park · Veranstaltungsseite hr3 Weihnachtssingen',
	besucher: 'Deutsche Bank Park · Besucherinformationen (30.11.2026)',
	milchsack: 'Milchsackfabrik · Veranstaltungsprogramm',
	landungsbruecken: 'Landungsbrücken Frankfurt · Programm 20.12.2026',
	radiox: 'radio x · Sendetipps',
	osm: '© OpenStreetMap-Mitwirkende',
} as const;
