import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #27 „Eintracht-Fanzine wird zum Fall für die Justiz“ (Informationsteil ≈ 60 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * Titelbild „EINTRACHT-FANZINE VOR GERICHT?“ → Flug Skyline → Main → Stadtwald → Waldstadion + 3D-Heft [Einstieg] → Stadioninneres + 3D-Kalender
 * 25.11.2023 [Stuttgart] → Kalender 25 → 30, 3D-Heft (symbolisch) [Fanzine] → 3.500 Exemplare + Stapel [Auflage] → Akte mit zwei Tatvorwürfen
 * [Vorwürfe] → Zeitleiste Nov. 2023 · Aug. 2026 · 03.12.2026 [Zeitleiste] → Verfahrensschritte + Stellungnahme [Verfahren] → Waage + Skyline
 * [Unschuldsvermutung] → Kommentarfrage + Abo-Aufruf.
 */
export const FANZINE_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1', 'e2'], minSeconds: 1},
	{id: 'stuttgart', segmentIds: ['s1'], transitionInFrames: 8},
	{id: 'paok', segmentIds: ['f1'], transitionInFrames: 8},
	{id: 'auflage', segmentIds: ['f2'], transitionInFrames: 8},
	{id: 'vorwuerfe', segmentIds: ['v1', 'v2'], transitionInFrames: 8},
	{id: 'zeitleiste', segmentIds: ['a1', 'a2'], transitionInFrames: 8},
	{id: 'verfahren', segmentIds: ['g1', 'g2'], transitionInFrames: 8},
	{id: 'unschuld', segmentIds: ['g3'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const FANZINE_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Heft', 'Eintracht-Fankurve', 'Frankfurter', 'Justiz', 'Warum', 'Text', '2023'],
	stuttgart: ['Anlass', 'Text', 'Ausschreitungen', 'Bundesligaspiel', 'VfB', 'Stuttgart', '25', 'November', '2023'],
	paok: ['Fünf', 'Tage', 'später', 'Ausgabe', 'Fanzines', 'Schwarz', 'Europapokalspiel', 'PAOK', 'Saloniki', 'verbreitet'],
	auflage: ['Laut', 'Staatsanwaltschaft', 'Auflage', '3.500', 'Exemplaren', 'keine', 'Leserzahl'],
	vorwuerfe: ['42-jähriger', 'Mann', 'verfasst', 'Gewalt', 'Polizisten', 'gerechtfertigt', 'Staatsanwaltschaft', 'Vorwürfe', 'Volksverhetzung', 'Billigung', 'Straftaten'],
	zeitleiste: ['mehrjährigen', 'Ermittlungen', 'August', 'Anklage', 'Amtsgericht', 'erhoben', 'Öffentlich', 'berichtet', '3', 'Dezember'],
	verfahren: ['zuletzt', 'Stand', 'Gericht', 'entscheiden', 'Hauptverfahren', 'eröffnet', 'Hessische', 'Rundfunk', 'Redaktion', 'Stellungnahme', 'zunächst', 'Antwort'],
	unschuld: ['Anklage', 'Schuldspruch', 'Unschuldsvermutung'],
	outro: ['Habt', 'Verfahren', 'gehört', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
