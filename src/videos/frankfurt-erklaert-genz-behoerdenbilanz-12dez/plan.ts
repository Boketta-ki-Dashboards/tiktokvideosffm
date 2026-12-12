import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #32 „Gen Z am 12. Dezember – was wurde aus den Erwartungen der Sicherheitsbehörden?“ (Informationsteil exakt ≈ 65 s nach der
 * Begrüßung, sieben Abschnitte laut Auftrag) – eine zusammenhängende Welt: Main-Altstadt-Welt (Winterabend) ⇄ Daten-Raum.
 * 1 Titelbild → Flug über den Main, 3D-Tageskalender 12. → 13. Dezember [einstieg]
 * 2 Daten-Raum: zwei Plattformen 500 / 300 (hohle Figuren = ERWARTUNG), Summe 800 [erwartung]
 * 3 Behörden-Ebenen + 3D-Hessen-Platte: Verfassungsschutz-Einschätzung vom 11.12. (Wortlaut laut hessenschau) [lfv]
 * 4 Erwartung ⇄ Bilanz: Figuren → gläserne Säulen, tatsächliche Säulen je Quelle, gleiche Skala [verlauf]
 * 5 Polizei-Ebene → Bilanz-Module (nur veröffentlichte Kategorien) + Auflagen Versammlung 2 [polizei]
 * 6 Rückflug in die Main-Altstadt-Welt: Weihnachtsmarkt, kostenloser Nahverkehr (12. + 19.12.) [stadt]
 * 7 Bilanz-Übersicht über der Skyline [fazit] → Kommentarfrage + Abo-Aufruf [outro].
 */
export const BILANZ_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'erwartung', segmentIds: ['b1', 'b2', 'b3'], transitionInFrames: 8},
	{id: 'lfv', segmentIds: ['c1', 'c2', 'c3'], transitionInFrames: 8},
	{id: 'verlauf', segmentIds: ['d1', 'd2', 'd3'], transitionInFrames: 8},
	{id: 'polizei', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'stadt', segmentIds: ['f1', 'f2'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const BILANZ_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Gestern', 'Frankfurt', 'erneut', 'zwei', 'Demonstrationen', 'Vorher', 'Behörden', 'Erwartungen', 'veröffentlicht', 'tatsächlich', 'passiert'],
	erwartung: ['Ordnungsamt', 'zwei', 'Demonstrationen', 'Erwartet', 'fünfhundert', 'ersten', 'dreihundert', 'zweiten', 'Versammlung', 'Zusammen', 'achthundert', 'Erwartung', 'Zählung'],
	lfv: ['Freitag', 'Verfassungsschutz', 'extremistischer', 'Einflussnahme', 'gewarnt', 'hessenschau', 'Behörde', 'linksextremistischen', 'Personenpotenzial', 'niedrigen', 'dreistelligen', 'Bereich', 'Einschätzung', 'Teilnehmerzahl', 'Nachweis', 'Straftaten'],
	verlauf: ['Polizei', 'tatsächlich', 'Erwartung', 'zweite', 'Versammlung', 'Veranstalter', 'Verlauf'],
	polizei: ['Polizei', 'Bilanz', 'Festnahmen', 'Auflagen', 'zweite', 'Versammlung', 'Verstöße'],
	stadt: ['Gleichzeitig', 'Weihnachtsgeschäft', 'Bus', 'Bahn', 'Stadtgebiet', 'kostenlos', 'nächsten', 'Samstag'],
	fazit: ['Fazit', 'Bilanz', 'offen'],
	outro: ['Sollen', 'Aufarbeitung', 'Informationen', 'Behörden', 'Laufenden', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
