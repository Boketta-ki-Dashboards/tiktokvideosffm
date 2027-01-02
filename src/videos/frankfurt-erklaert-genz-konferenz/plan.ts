import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #26 „Gen Z regelt: Bundesweite Konferenz in Frankfurt“ (Informationsteil 66,9 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * Titelbild „GEN Z TRIFFT SICH IN FRANKFURT!“ → Skyline → Gründerzeitstraße Bockenheim + 3D-Kalenderkarte 5. Dezember [Konferenz] →
 * 2,5D-Deutschlandkarte mit abstrakten Verbindungen nach Frankfurt + 5.12./12.12. [Konferenz] → Konferenz-Welt mit Themenkarten [Programm] →
 * 3D-Zeitleiste 31.10. → 12.12. → Vergleich 20.11. [Rückblick] → 3D-Pressemitteilung → Organisationsgrafik [Generation Aufbruch] →
 * 73 → 34 → 35 auf der Deutschlandkarte → Website-Vergleich Frankfurt 12.12. [Planungsstand] → Kalender 5.12./12.12. + BEKANNT / NOCH OFFEN →
 * Kommentarfrage + Abo-Aufruf.
 */
export const KONFERENZ_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'k1'], minSeconds: 1},
	{id: 'karte', segmentIds: ['k2'], transitionInFrames: 8},
	{id: 'konferenz', segmentIds: ['p1', 'p2', 'p3'], transitionInFrames: 8},
	{id: 'zeitleiste', segmentIds: ['r1'], transitionInFrames: 8},
	{id: 'vergleich', segmentIds: ['r2'], transitionInFrames: 8},
	{id: 'aufbruch', segmentIds: ['a1'], transitionInFrames: 8},
	{id: 'struktur', segmentIds: ['a2', 'a3'], transitionInFrames: 8},
	{id: 'staedte', segmentIds: ['z1'], transitionInFrames: 8},
	{id: 'frankfurt', segmentIds: ['f1', 'f2', 'f3'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['o1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const KONFERENZ_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Gen', 'kündigt', 'morgen', 'bundesweite', 'Konferenz', 'Frankfurt-Bockenheim'],
	karte: ['Woche', 'angekündigten', 'Protesttag', '12', 'Dezember'],
	konferenz: ['Geplant', 'Ankündigung', 'Workshops', 'Diskussionen', 'bisherigen', 'Proteste', 'kommende', 'Thema', 'Erfahrungen', 'Initiative', 'Repression', 'Programm', 'veröffentlicht'],
	zeitleiste: ['20', 'November', 'planten', 'Ortsgruppe', 'Bundesinitiative', 'getrennt'],
	vergleich: ['Kundgebung', 'Innenministerium', '30', 'Demozug', '1.000', 'Menschen'],
	aufbruch: ['Dazu', 'Generation', 'Aufbruch', '18', 'November', 'erklärte', 'Anschluss', 'Bundesbewegung'],
	struktur: ['Bestätigung', 'Bundesinitiative', 'Website', 'nicht', 'Generation', 'eigener'],
	staedte: ['Bundesweit', 'Website', '35', 'Städte', 'zuvor', '34', 'davor', '73'],
	frankfurt: ['Frankfurt', 'fehlen', 'Treffpunkt', 'Uhrzeit', 'Dass', 'organisiert', 'nicht', 'Generation', 'Laufdemo', 'dagegen'],
	offen: ['Ob', 'beide', 'dieselbe', 'offen', 'öffentliche', 'Behörden', 'nicht'],
	outro: ['Welche', 'Fragen', '12', 'Dezember', 'offen', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
