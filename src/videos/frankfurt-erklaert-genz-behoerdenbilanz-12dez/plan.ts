import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #32 „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“ (Fassung 'heute', Informationsteil ≈ 65 s nach der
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
	einstieg: ['Ewa', 'Heute', 'Frankfurt', 'erneut', 'junge', 'Menschen', 'Straße', 'erwarten', 'Behörden', 'offen'],
	erwartung: ['Angemeldet', 'Ordnungsamt', 'zwei', 'Demonstrationen', 'Erwartet', 'fünfhundert', 'ersten', 'dreihundert', 'zweiten', 'Zusammen', 'achthundert', 'Erwartung', 'Zählung'],
	lfv: ['Gestern', 'Verfassungsschutz', 'extremistischer', 'Einflussnahme', 'hessenschau', 'Behörde', 'linksextremistischen', 'Personenpotenzial', 'niedrigen', 'dreistelligen', 'Bereich', 'Einschätzung', 'Teilnehmerzahl', 'Nachweis', 'Straftaten'],
	verlauf: ['tatsächlich', 'offen', 'Online', 'hessenschau', 'Teilnehmerzahl', 'Polizei', 'Redaktionsschluss'],
	polizei: ['Polizei', 'Abend', 'Einsatzkräften', 'Zahl', 'zweite', 'Versammlung', 'Auflagen', 'Alkohol', 'Pyrotechnik', 'Lautstärke'],
	stadt: ['Weihnachtsgeschäft', 'Polizei', 'Verkehrseinschränkungen', 'Bus', 'Bahn', 'heute', 'Stadtgebiet', 'kostenlos', 'nächsten', 'Samstag'],
	fazit: ['Erwartungen', 'bekannt', 'Bilanz'],
	outro: ['Sollen', 'Bilanz', 'Informationen', 'Behörden', 'Laufenden', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
