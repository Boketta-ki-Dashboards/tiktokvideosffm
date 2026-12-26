/**
 * Eine Datenquelle #42 „Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus?“ (Zukunftsforum im MOMEM, Do 17.12.2026).
 * Belege, Abrufzeiten, Abweichungen zwischen den Quellen und „Bewusst NICHT verwendet“: references/frankfurt-erklaert-genz-zukunftsforum-23dez/sources.md.
 * Stufen strikt getrennt: GEFORDERT (Anliegen einzelner Personen) · FESTGEHALTEN (schriftlich, laut FR) · ANGEKÜNDIGT (2027) · OFFEN.
 */
export const STAND = 'Recherchestand 23.12.2026, 12:35 Uhr';
export const STAND_KURZ = 'Stand 23.12.2026';

export const FARBE = {
	jugend: '#FFC45C',
	politik: '#7FC8FF',
	moderation: '#D3C8FF',
	momem: '#A98BFF',
	cyan: '#5FE0FF',
	ruhe: '#6FD9C6',
	offen: '#C3CCE6',
	gold: '#FFD23F',
} as const;

export const EREIGNIS = {
	datum: '17. DEZEMBER 2026',
	titel: 'Zukunftsforum Frankfurt – Jugend und Politik im Gespräch',
	ort: 'MOMEM',
	ortLang: 'MUSEUM OF MODERN ELECTRONIC MUSIC',
	lage: 'HAUPTWACHE · ZWISCHENEBENE',
	stadtmeldung: '22.12.2026',
} as const;

/** Beteiligte laut Stadtmeldung (wiedergegeben von Radio Frankfurt) und FR/FNP. */
export const BETEILIGTE = {
	zapf: {name: 'TINA ZAPF-RODRÍGUEZ', rolle: 'Stadt Frankfurt', lang: 'Dezernentin für Klima, Umwelt, Frauen und Diversität'},
	hechler: {name: 'KATRIN HECHLER', rolle: 'Land Hessen', lang: 'Sozialstaatssekretärin'},
	sabir: {name: 'MUBARIK SABIR', rolle: 'Gen Z regelt', lang: 'Gruppe Eichhörnchen'},
	stefanov: {name: 'ILAN STEFANOV', rolle: 'Stadtschüler:innenrat', lang: 'Sprecher'},
	maier: {name: 'CAROLINE MAIER', rolle: 'ver.di Jugend Frankfurt', lang: ''},
	christiansen: {name: 'EVA MARIA CHRISTIANSEN', rolle: 'mehr als wählen', lang: 'Verein'},
	cholia: {name: 'HARPREET CHOLIA', rolle: 'Moderation', lang: 'Leiterin der Stabsstelle Antidiskriminierung'},
} as const;
export const PUBLIKUM = 'Zwei Ethikkurse der Liebigschule';

/** Anliegen – immer mit Absender, nie als Zusage. */
export const ANLIEGEN = {
	sorgen: {kopf: 'ZUKUNFTSÄNGSTE', unter: 'UND MENTALE BELASTUNG', wer: 'SCHÜLER DER LIEBIGSCHULE BERICHTEN'},
	schule: {wer: 'ANLIEGEN EINER SCHÜLERIN', kopf: 'MEHR', kopf2: 'SCHULPSYCHOLOGEN', status: 'GEFORDERT'},
	therapie: {wer: 'FORDERUNG VON MUBARIK SABIR', kopf: 'MEHR GELD FÜR', kopf2: 'PSYCHOTHERAPIE', zusatz: 'Für Kinder und Jugendliche', status: 'GEFORDERT'},
	mitsprache: {kopf: 'WIE VIEL MITSPRACHE?', kritik: 'KRITIK: ES GEHT KAUM VORAN', wer: 'Ilan Stefanov · Stadtschüler:innenrat'},
	austausch: {kopf: 'UNTERSCHIEDLICHE', kopf2: 'MEINUNGEN', wer: 'WUNSCH EINES SCHÜLERS', mitte: 'AUSTAUSCH'},
	position: {wer: 'ZAPF-RODRÍGUEZ + HECHLER', dafuer: 'DIALOG: JA', kopf: 'DIALOG MIT GRENZEN', grenze: ['WIDERSPRUCH BEI RASSISMUS', 'UND MENSCHENFEINDLICHKEIT']},
} as const;

export const FESTGEHALTEN = {
	titel: 'ANLIEGEN DER JUGENDLICHEN',
	punkte: ['Psychische Gesundheit', 'Schulpsychologie', 'Mitsprache', 'Austausch'],
	kopf: 'SCHRIFTLICH',
	kopf2: 'FESTGEHALTEN',
	quelle: 'laut Frankfurter Rundschau',
} as const;

export const ZEITACHSE = [
	{datum: '17.12.2026', text: 'Gespräch im MOMEM'},
	{datum: '22.12.2026', text: 'Stadtmeldung'},
] as const;
export const AUSBLICK = {jahr: '2027', kopf: 'FORUM SOLL AUSGEBAUT WERDEN', wer: 'Ankündigung der Stadt', themen: 'EIGENE THEMENWAHL MÖGLICH', themenWer: 'laut Frankfurter Rundschau'} as const;

export const STATUS = [
	{stufe: 'FESTGEHALTEN', text: 'Vorschläge der Jugendlichen', icon: 'doc'},
	{stufe: 'ANGEKÜNDIGT', text: 'Forum soll 2027 ausgebaut werden', icon: 'clock'},
	{stufe: 'OFFEN', text: 'Welche Vorschläge umgesetzt werden', icon: 'info'},
] as const;
export const OFFEN = ['FOLGETERMIN', 'ZUSÄTZLICHE STELLEN'] as const;
export const OFFEN_HINWEIS = 'BISLANG NICHT ÖFFENTLICH BESTÄTIGT';

/** Pflichtkennzeichnung der Dialog-, Museums- und Modellszenen. */
export const HINWEIS = {
	raum: 'SCHEMATISCHE ILLUSTRATION · KEINE ECHTE SITZORDNUNG',
	ebene: 'SCHEMATISCHE ILLUSTRATION · HAUPTWACHE/MOMEM',
	modell: 'ILLUSTRATION · KEIN ECHTES SCHULGEBÄUDE',
	stadt: 'ILLUSTRATION · STILISIERT',
	dokument: 'REDAKTIONELLE ILLUSTRATION · KEIN ORIGINALDOKUMENT',
} as const;

export const THEMEN = [
	{text: 'BILDUNG', icon: 'school', farbe: '#7FC8FF'},
	{text: 'PSYCHE', icon: 'chat', farbe: '#6FD9C6'},
	{text: 'MITSPRACHE', icon: 'megaphone', farbe: '#FFC45C'},
	{text: 'ZUKUNFT', icon: 'clock', farbe: '#D3C8FF'},
] as const;

export const QUELLEN = {
	stadt: 'Stadt Frankfurt, 22.12.2026',
	stadtVia: 'Stadt Frankfurt, 22.12.2026 (über Radio Frankfurt)',
	fr: 'Frankfurter Rundschau, 18.12.2026',
	fnp: 'Frankfurter Neue Presse, 19.12.2026',
	momem: 'MOMEM',
} as const;
