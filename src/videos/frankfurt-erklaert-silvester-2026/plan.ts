import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #23 „Silvester – zwei Monate nach Halloween“ (Informationsteil ≈ 60 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * Titelbild auf der nächtlichen 2,5D-Zonenkarte → Skyline mit Main und Brücken + Zeitleiste 29.09. → 31.12. [Einstieg] → nüchterner
 * Halloween-Rückblick [Rückblick] → 3D-Dashboard der Polizeibilanz 2025/26 [Bilanz] → Zeitleiste „vor Halloween festgelegt“ + Gründe laut Stadt,
 * Zonenkarte bisher/Erweiterung, Uhr 20 → 6 Uhr + F2 [Feuerwerksverbot, drei Szenen] → Maßnahmen allgemein [Maßnahmen] → Status-Übersicht
 * BESTÄTIGT / NOCH OFFEN [Ausblick] → Kommentarfrage + Abo-Aufruf.
 */
export const SILVESTER_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1'], minSeconds: 1},
	{id: 'rueckblick', segmentIds: ['h1', 'h2'], transitionInFrames: 8},
	{id: 'bilanz', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'verbot', segmentIds: ['v1', 'v2'], transitionInFrames: 8},
	{id: 'zonen', segmentIds: ['v3', 'v4'], transitionInFrames: 8},
	{id: 'uhrzeit', segmentIds: ['v5'], transitionInFrames: 8},
	{id: 'massnahmen', segmentIds: ['m1', 'm2'], transitionInFrames: 8},
	{id: 'ausblick', segmentIds: ['a1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; jeweils erstes Vorkommen in der Szene). */
export const SILVESTER_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Silvester', 'zwei', 'Monate', 'Halloween', 'weitet', 'Feuerwerksverbotszonen', 'aus'],
	rueckblick: ['Halloween', 'Innenminister', '181', 'Polizisten', 'Geschäfte', 'beschädigt', 'geplündert', 'Polizei', 'hundert', 'Tatverdächtige'],
	bilanz: ['Silvester', 'über', '700', 'Kräfte', 'Vorläufige', 'rund', 'Kontrollen', '200', 'Platzverweise', '73', 'Festnahmen'],
	verbot: ['Zonen', 'September', 'vor', 'Halloween', 'Grund', 'Stadt', 'Menschenmengen', 'Angriffe', 'Pyrotechnik', 'Einsatzkräfte'],
	zonen: ['Mainufer', 'beidseitig', 'Holbeinsteg', 'Alten', 'Eisernem', 'Untermainbrücke', 'Dazu', 'Zeil', 'Hauptwache', 'Konstablerwache'],
	uhrzeit: ['20', '6', 'Feuerwerk', 'Kategorie', 'F2', 'verboten', 'offen', 'bereithalten'],
	massnahmen: ['Polizei', 'verstärkt', 'kontrollieren', 'Innenministerium', 'Großeinsatz', 'Sperrungen', 'Main', 'Bus', 'Bahn'],
	ausblick: ['voll', 'Nacht', 'abzuwarten'],
	outro: ['Findet', 'Verbotszonen', 'sinnvoll', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
