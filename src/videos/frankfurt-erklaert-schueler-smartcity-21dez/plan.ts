import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #40 „Schüler planen Frankfurts Zukunft“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) –
 * FRANKFURT 2035? – VOM KLASSENZIMMER ZUR STADTENTWICKLUNG: eine zusammenhängende Stadtlabor-Welt über Frankfurt.
 * 1 Titelbild über der Skyline → Straße + neutrales Handy „CLIP FERTIG – UND DANN?“ [einstieg]
 * 2 Kalenderweg 17.12.2026 ANGEKÜNDIGT → ANFANG 2027 GEPLANT, Partner nennt Februar [start]
 * 3 Stadtdaten-Ebenen schweben über der 2,5D-Stadtkarte (Verkehr · Mobilität · Klima · Luft · öffentliche Räume, schematisch) [daten]
 * 4 Flug nach Norden: Riedberg mit kleinem Stadtwald, Frage „Wie beeinflussen kleine Stadtwälder das Klima?“ – BEISPIEL [riedberg]
 * 5 Klassenzimmer-Labor: Daten ↔ Beobachtung → Lösung → Storyboard → Handy 60–90 s, KI/Datenschutz [prozess]
 * 6 Stadtkarte: 4 Schulen vorgesehen – Riedberg, Nordend, Stammsitz Westend-Süd (ausgelagert), Gesamtschule ohne Punkt [schulen]
 * 7 Clip → Dokument → Stadt (symbolischer Römer) → Runde Fachleute · Politik · Stadtgesellschaft [danach]
 * 8 Kette DATEN → IDEE → KURZVIDEO → DISKUSSION → „MÖGLICHE UMSETZUNG – OFFEN“, MITREDEN ≠ ENTSCHEIDEN [offen]
 * 9 Zurück über die Skyline: Kommentarfrage [frage] → Abo-Aufruf [outro]
 */
export const SMART_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'start', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'daten', segmentIds: ['c1'], transitionInFrames: 8},
	{id: 'riedberg', segmentIds: ['c2'], transitionInFrames: 8},
	{id: 'prozess', segmentIds: ['d1', 'd2'], transitionInFrames: 8},
	{id: 'schulen', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'danach', segmentIds: ['f1', 'f2'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['g1', 'g2'], transitionInFrames: 8},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const SMART_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Schüleridee', 'Kurzvideo', 'fertig', 'Projekt', 'Stadt', 'Digital'],
	start: ['Angekündigt', '17.', 'Dezember', 'Start', 'Anfang', '2027', 'Projektpartner', 'Februar'],
	daten: ['Jugendliche', 'echten', 'Stadtdaten', 'Verkehr', 'Klima', 'Luftqualität'],
	riedberg: ['Gymnasium', 'Riedberg', 'könnten', 'untersuchen', 'kleine', 'Stadtwälder', 'Klima'],
	prozess: ['vergleichen', 'Daten', 'Beobachtungen', 'Lösungen', 'Erklärt', 'Videos', '60', 'Sekunden', 'KI', 'Datenschutz'],
	schulen: ['Vier', 'Schulen', 'vorgesehen', 'Gymnasium', 'Fürstenbergerschule', 'berufliche', 'Anni-Albers-Schule', 'Gesamtschule', 'dazukommen'],
	danach: ['danach', 'Ergebnisse', 'Stadtverwaltung', 'Beteiligungsprozesse', 'Fachleute', 'Politik', 'Stadtgesellschaft', 'diskutieren'],
	offen: ['heißt', 'nicht', 'automatisch', 'beschlossen', 'umgesetzt', 'Mitreden', 'entscheiden', 'offen'],
	frage: ['Schulweg', 'Viertel', 'zuerst', 'ändern', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
