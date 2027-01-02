import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #34 „Gen Z regelt – warum kommen immer weniger Menschen?“ (Informationsteil ≈ 75 s nach der Begrüßung, acht Abschnitte laut Auftrag) –
 * eine zusammenhängende 3D-Analysewelt „Protest-Zeitachse – von Halloween bis Dezember“:
 * 1 Titelbild über der Frankfurter Skyline → 8.000 an Halloween → Frage [einstieg]
 * 2 Daten-Raum: drei Plattformen 31.10. · 20.11. · 12.12. auf EINER Skala, getrennte Versammlungen, keine Verlaufslinie [frankfurt]
 * 3 Die Zeitachse senkt sich auf die Deutschland-Platte: Leipzig (drei Polizeizahlen) und München [staedte]
 * 4 Medienwelt: Demo ≠ spätere Ausschreitungen, Einschätzung Zick [bilder]
 * 5 Organisationsnetz: getrennte Planungen in Frankfurt, Kolleck, Themenplattformen ↔ Fridays for Future [organisation]
 * 6 Zwei gleichwertige Perspektiven zu Sicherheitsmaßnahmen (Hamburg) [sicherheit]
 * 7 Regen über dem Main, Kalender 20. November, offene Faktoren [wetter]
 * 8 Fünf gleichrangige Gründe → „nicht belegt“ → „weniger Demonstrierende ≠ weniger Sorgen“ → Kommentarfrage über der Skyline [fazit] → Abo-Aufruf [outro]
 */
export const RUECKGANG_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'frankfurt', segmentIds: ['b1', 'b2', 'b3', 'b4'], transitionInFrames: 8},
	{id: 'staedte', segmentIds: ['c1', 'c2', 'c3'], transitionInFrames: 6},
	{id: 'bilder', segmentIds: ['d1', 'd2', 'd3'], transitionInFrames: 6},
	{id: 'organisation', segmentIds: ['e1', 'e2', 'e3'], transitionInFrames: 6},
	{id: 'sicherheit', segmentIds: ['f1', 'f2'], transitionInFrames: 6},
	{id: 'wetter', segmentIds: ['g1'], transitionInFrames: 6},
	{id: 'fazit', segmentIds: ['h1', 'h2', 'h3'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang, Zahlen exakt; erstes Vorkommen in der Szene). */
export const RUECKGANG_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Halloween', 'Frankfurt', 'Polizei', '8.000', 'Straße', 'Seitdem', 'weniger', 'warum'],
	frankfurt: ['20.', 'Weseler', 'Innenministerium', '30', 'Zug', 'Bundesinitiative', '1.000', 'Samstag', 'Messe', '60', 'Gallusanlage', 'hessenschau', '400', 'Zusammenzählen', 'wechselten'],
	staedte: ['Leipzig', 'Polizei', '7.000', 'Halloween', '2.500', 'November', '2.300', 'Dezember', 'zwei', 'Drittel', 'München', '5.000', '500'],
	bilder: ['Woran', 'Gewaltforscher', 'Zick', 'Ausschreitungen', 'enorm', 'geschadet', 'zweimal', 'demonstrieren'],
	organisation: ['Streit', 'Frankfurt', 'Ortsgruppe', 'Bundesinitiative', 'getrennt', 'Jugendforscherin', 'Kolleck', 'zerstrittene', 'Zick', 'Themen', 'Fridays', 'klar'],
	sicherheit: ['Polizei', 'Hamburgs', 'Linke', 'Einschüchterung', 'Innenbehörde', 'Anhaltspunkte', 'Störungen'],
	wetter: ['20.', 'spielte', 'hessenschau', 'wohl', 'Dauerregen'],
	fazit: ['Welcher', 'Grund', 'belegt', 'weniger', 'Demonstrierende', 'Sorgen', 'glaubt', 'liegt'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
