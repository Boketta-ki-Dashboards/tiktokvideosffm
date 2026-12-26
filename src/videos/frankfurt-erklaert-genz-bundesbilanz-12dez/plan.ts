import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #33 „Gen Z regelt – so lief der Protesttag bundesweit wirklich ab“ (Informationsteil ≈ 70 s nach der Begrüßung, sieben
 * Abschnitte laut Auftrag) – eine zusammenhängende Reise durch die 3D-Deutschland-Stadtwelt:
 * 1 Titelbild über der Frankfurter Skyline → 3D-Kalender 12. → 13. Dezember, Kamera steigt auf [einstieg]
 * 2 Deutschlandkarte: Städte leuchten auf, Polizei-Säulen wachsen ohne Zahlen (gleiche Skala) [ueberblick]
 * 3 Kartenflug Leipzig → Stadtpanorama, Glas-Säule ERWARTET 2.500 ⇄ Säule BEIM START 2.300, Verlauf laut Polizei [leipzig]
 * 4 Kartenflug Hamburg → Elbpanorama, ANGEMELDET 2.000 ⇄ LAUT POLIZEI 1.300, nach dem Ende (laut dpa), zwei getrennte Versammlungen [hamburg]
 * 5 Kartenflug in den Süden: Nürnberg, München, Augsburg mit Wahrzeichen, dann Stuttgart, Erfurt (+ Schwerin im Bild), Köln/Dresden ohne Zahl [sueden]
 * 6 Rückflug nach Frankfurt: zwei Versammlungen, zwei Medienfassungen, keine Summe [frankfurt]
 * 7 Deutschland-Übersicht: alle Säulen mit Zahl, KEINE BELASTBARE BUNDESWEITE GESAMTZAHL [fazit] → Abo-Aufruf [outro].
 */
export const BUNDESBILANZ_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'ueberblick', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'leipzig', segmentIds: ['c1', 'c2', 'c3', 'c4'], transitionInFrames: 6},
	{id: 'hamburg', segmentIds: ['d1', 'd2', 'd3', 'd4', 'd5'], transitionInFrames: 6},
	{id: 'sueden', segmentIds: ['e1', 'e2', 'e3'], transitionInFrames: 6},
	{id: 'frankfurt', segmentIds: ['f1', 'f2', 'f3', 'f4'], transitionInFrames: 6},
	{id: 'fazit', segmentIds: ['g1', 'g2'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang, Zahlen exakt; erstes Vorkommen in der Szene). */
export const BUNDESBILANZ_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'regelt', 'gestern', 'bundesweit', 'Protesten', 'aufgerufen', 'viele', 'kamen', 'wirklich'],
	ueberblick: ['Zahlen', 'Polizei', 'unterscheiden', 'enorm'],
	leipzig: ['Leipzig', 'erwartete', 'Polizei', '2.500', 'Gestartet', 'Zug', '2.300', 'friedlich', 'vereinzelt', 'Pyrotechnik', 'Vermummung', 'Ermittlungsverfahren', 'eingeleitet'],
	hamburg: ['Hamburg', '2.000', 'angemeldet', 'Polizei', 'kamen', '1.300', 'Ende', 'dpa', 'hundert', 'vermummt', 'Straße', 'Böllerwürfen', 'kesselte', 'ein', '25.000', 'Demo', 'rechts', 'zählen', 'dazu'],
	sueden: ['Nürnberg', 'Polizei', '750', 'München', '500', 'Augsburg', 'Stuttgart', '400', 'Erfurt', 'Köln', 'Dresden', 'belegte', 'Zahl'],
	frankfurt: ['Frankfurt', '500', '300', 'erwartet', 'Berichtet', '60', 'einen', 'mehrere', 'anderen', 'Welche', 'wohin', 'hessenschau', 't-online', 'unterschiedlich', 'wechselten', 'Demo', 'zusammenzählen'],
	fazit: ['belastbare', 'bundesweite', 'Gesamtzahl', 'bislang', 'Polizeimeldung', 'Frankfurt', 'Demos', 'noch'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
