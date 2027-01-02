import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) –
 * ZWEI DATEN, DREI QUELLEN: Main bei Nacht → zwei Kalenderblätter → lokales Dokument → Beleggrenze → Ebene der Bundesinitiative → Zuständigkeit →
 * Januar-Blatt öffnet sich → Deutschlandkarte mit Frankfurt → Behördenstand → Quellencheck über der Skyline → Kommentarfrage → Abo-Aufruf.
 * 1 Titelbild über dem nächtlichen Main → Blätter 31.12.2026 (LOKALER AUFRUF, Bernstein) | 16.01.2027 (BUNDESWEITE ANKÜNDIGUNG, Eisblau) [einstieg]
 * 2 Redaktionstisch: schematischer Termineintrag fährt aus der Tiefe ins Licht – Autor, Ort, Treffpunkt/Uhrzeit fehlen [lokal]
 * 3 Beleggrenze: „VERÖFFENTLICHT ≠ FINDET STATT“ [grenze]
 * 4 Seitlicher Schwenk: blaue Ebene „Bundesinitiative: keine eigene Teilnahme an Silvester“, laut RND 16.12., Grund laut Initiative [bund]
 * 5 Zwei Ebenen nebeneinander: Entscheidung ≠ Absage; Website-Zitat + Schema „Gruppen vor Ort organisieren selbst“ [zustaendig]
 * 6 Januar-Blatt öffnet sich: Check 16.12. „Datum folgt“ → Website heute: Samstag, 16. Januar 2027 [januar]
 * 7 Deutschlandkarte → Frankfurt am Main (nur Stadt), „Standort folgt“ · „Uhrzeit folgt“ [karte]
 * 8 Behördenstand: Stadt · Polizei – keine öffentliche Bestätigung gefunden ≠ nicht angemeldet [behoerde]
 * 9 Drei Quellenebenen über der Skyline, „ANGEKÜNDIGT ≠ ÖFFENTLICH BESTÄTIGT“ → Kommentarfrage [fazit] → Abo-Aufruf [outro]
 */
export const JANUAR_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'lokal', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'grenze', segmentIds: ['b3'], transitionInFrames: 8},
	{id: 'bund', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'zustaendig', segmentIds: ['c3', 'c4'], transitionInFrames: 8},
	{id: 'januar', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'karte', segmentIds: ['d2', 'd3'], transitionInFrames: 8},
	{id: 'behoerde', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['f1', 'f2', 'q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const JANUAR_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Frankfurter', 'Silvester', 'abgesagt', 'einfach', 'zwei', 'Termine', 'Absender'],
	lokal: ['31.', 'Aufruf', 'Frankfurter', 'Info', 'Autor', 'Ort', 'Treffpunkt', 'Uhrzeit'],
	grenze: ['zeigt', 'Absender', 'veröffentlicht', 'nicht', 'Aktion', 'stattfindet'],
	bund: ['Bundesinitiative', 'RedaktionsNetzwerk', 'Silvester', 'nicht', 'Grund', 'Sicherheitsbedenken'],
	zustaendig: ['Entscheidung', 'Absage', 'Laut', 'Website', 'Gruppen', 'Demos', 'selbst'],
	januar: ['Neu', 'Check', 'Bundeswebsite', '16.', 'Januar'],
	karte: ['Frankfurt', 'Liste', 'Wo', 'wann', 'Standort', 'Uhrzeit'],
	behoerde: ['öffentliche', 'Bestätigung', 'Stadt', 'Polizei', 'Termine', 'nicht', 'heißt', 'angemeldet'],
	fazit: ['Silvester', 'lokalen', 'Aufruf', '16.', 'bundesweiten', 'Ankündigung', 'stattfindet', 'offen', 'Unterschied', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
