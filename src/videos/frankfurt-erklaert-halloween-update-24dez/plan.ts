import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #43 „Halloween-Update“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) – ZEIL: VON DER AUFARBEITUNG ZUM WIEDERAUFBAU.
 * Welt A (behördliche Aufarbeitung): Main → Innenstadt → Zeil mit Zeitleiste → Karte → Vorwürfe → zwei Rechtsebenen
 * Welt B (geschädigte Geschäfte): Ladenzeile → Hilfefonds → Reparaturmodell → Unterlagen → Kalender → Infoverteiler → Skyline
 */
export const HALLO_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'chronik', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'karte', segmentIds: ['c1', 'c2'], transitionInFrames: 9},
	{id: 'vorwurf', segmentIds: ['c3'], transitionInFrames: 8},
	{id: 'recht', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'fonds', segmentIds: ['e1', 'e2', 'e3'], transitionInFrames: 9},
	{id: 'schaden', segmentIds: ['f1'], transitionInFrames: 9},
	{id: 'unterlagen', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'frist', segmentIds: ['h1', 'h2', 'h3'], transitionInFrames: 8},
	{id: 'verteiler', segmentIds: ['i0', 'i1', 'i2'], transitionInFrames: 8},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 9},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Datum und Betrag stehen mit geschütztem Leerzeichen als EINE Untertitel-Einheit im Skript. */
export const WORT = {vier: '4.\u00A0Dezember', einundzwanzig: '21.\u00A0Dezember', betrag: '600.000\u00A0Euro', stichtag: '31.\u00A0Januar'} as const;

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const HALLO_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Nach', 'Halloween-Krawallen', 'Zeil', 'zweiter', 'Tatverdächtiger', 'abgeschoben', 'Und', 'Geschäfte', 'Frist'],
	chronik: [WORT.vier, 'Mann', 'Tunesien', 'abgeschoben'],
	karte: [WORT.einundzwanzig, 'weitere', 'Schweiz', 'Dort', 'Innenministerium', 'Asylverfahren'],
	vorwurf: ['33-Jährigen', 'gefährliche', 'Körperverletzung', 'vorgeworfen'],
	recht: ['Wichtig', 'Abschiebung', 'kein', 'Strafurteil'],
	fonds: ['Geschäfte', 'Hilfefonds', 'Stadt', 'bis', WORT.betrag, 'Summe', 'alle', 'zusammen'],
	schaden: ['2027', 'anteilige', 'Sachschäden', 'Selbstbeteiligungen', 'beantragen'],
	unterlagen: ['Schadensfotos', 'Reparaturbelege', 'Schriftverkehr', 'Versicherung', 'vorbereiten'],
	frist: ['Entscheidend', WORT.stichtag, 'Strafanzeige', 'Polizei', 'keine', 'Antragsfrist'],
	verteiler: ['Anträge', 'offen', 'Antragsstart', 'Stadt', 'E-Mail-Verteiler', 'Registrierung', 'Antrag', 'nicht'],
	frage: ['Kanntet', 'Frist', 'Speichert', 'Infos', 'Betroffene'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
