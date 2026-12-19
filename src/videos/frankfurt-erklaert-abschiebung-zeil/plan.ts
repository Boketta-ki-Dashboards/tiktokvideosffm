import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #30 „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben“ (Informationsteil 60 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * 1 Titelbild (Zeil-Welt) → Skyline-Totale → Flug auf die Zeil, 3D-Schlagzeile + Frage [einstieg]
 * 2 räumliche Kalenderchronik 31.10. (klein) · 04.12. ABSCHIEBUNG VOLLZOGEN → 07.12. ÖFFENTLICH BESTÄTIGT, „3 TAGE“ [kalender]
 * 3 Ermittlungsakte (symbolisch) mit drei Vorwurfs-Modulen, KEINE VERURTEILUNG laut hr-Stand 07.12. [vorwuerfe]
 * 4 Kalender 09.12. → Nachrichtenkarte „Wiesbadener Kurier · 05:00 Uhr“ → ERMITTLUNGEN EINGESTELLT (laut Bericht) [meldung]
 *   → zwei getrennte Rechtsebenen AUFENTHALTSRECHT | STRAFVERFAHREN, § 154b Abs. 3 StPO „KANN“, ABSCHIEBUNG ≠ STRAFURTEIL, EINSTELLUNG ≠ FREISPRUCH [rechtsebenen]
 * 5 zwei gleichwertige Perspektiven Innenministerium | Flüchtlingsrat [politik]
 * 6 Rückkehr zur Skyline + Statusübersicht BESTÄTIGT · NEU BERICHTET · ANGEKÜNDIGT · NOCH OFFEN [offen] → Kommentarfrage + Abo-Aufruf [outro].
 */
export const ZEIL_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1', 'e2'], minSeconds: 1},
	{id: 'kalender', segmentIds: ['d1', 'd2'], transitionInFrames: 8},
	{id: 'vorwuerfe', segmentIds: ['v1', 'v2', 'v3'], transitionInFrames: 8},
	{id: 'meldung', segmentIds: ['n1'], transitionInFrames: 8},
	{id: 'rechtsebenen', segmentIds: ['n2', 'n3'], transitionInFrames: 8},
	{id: 'politik', segmentIds: ['p1', 'p2'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['o1', 'o2'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const ZEIL_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Nach', 'Halloween-Krawallen', 'Zeil', 'erstmals', 'Tatverdächtiger', 'abgeschoben', 'Doch', 'Strafverfahren'],
	kalender: ['4.', 'Dezember', 'Mann', 'Flughafen', 'Tunesien', 'abgeschoben', 'Drei', 'Tage', 'meldete', 'Innenministerium', 'erste', 'Ausschreitungen'],
	vorwuerfe: ['Ermittelt', 'besonders', 'Landfriedensbruchs', 'Hessische', 'Rundfunk', 'Beleidigung', 'Körperverletzung', 'Verurteilt', 'demnach', 'nicht'],
	meldung: ['Wiesbadener', 'Kurier', '9.', 'Dezember', 'Berufung', 'Staatsanwaltschaft', 'Ermittlungen', 'eingestellt'],
	rechtsebenen: ['Nach', 'Abschiebung', 'kann', 'Staatsanwaltschaft', 'Gesetz', 'Anklage', 'verzichten', 'muss', 'Wichtig', 'Strafurteil', 'Einstellung', 'Freispruch'],
	politik: ['Innenminister', 'Poseck', 'weitere', 'rechtliche', 'Möglichkeiten', 'Abschiebungen', 'Flüchtlingsrat', 'kritisiert', 'Kommunikation', 'vermutet', 'ausreisepflichtig'],
	offen: ['Weitere', 'Abschiebungen', 'bislang', 'bestätigt', 'möglich', 'Einzelfall', 'geprüft'],
	outro: ['Sollen', 'Zeil-Ermittlungen', 'informieren', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
