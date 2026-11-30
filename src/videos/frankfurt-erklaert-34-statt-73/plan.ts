import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (Informationsteil ≈ 60 s nach der Begrüßung, sechs Abschnitte):
 * Titelbild auf der 2,5D-Deutschlandkarte → visualisierter Webseitenstand 26.11. (73) → 30.11. (34) [Einstieg] → Vorher-nachher-Infografik,
 * Karte mit 73 → 34 Punkten (39 graue Ringe „nicht mehr aufgeführt“), Verlauf der Städtezahl, offene Fragen [Vergleich] → Karte mit vier
 * hauptverantwortlich betreuten Städten + 30 weiteren [Organisation] → Online-Zusagen (Webseitenangabe, Zusage ≠ Teilnahme) [Zusagen] →
 * Kartenflug nach Frankfurt, Skyline, Status-Dashboard [Frankfurt] → Kalender 12.12. + Übersicht [Ausblick] → Kommentarfrage + Abo-Aufruf.
 */
export const STAEDTE_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1', 'e2'], minSeconds: 1},
	{id: 'vergleich', segmentIds: ['v1', 'v2', 'v3'], transitionInFrames: 8},
	{id: 'organisation', segmentIds: ['o1', 'o2'], transitionInFrames: 8},
	{id: 'zusagen', segmentIds: ['z1', 'z2'], transitionInFrames: 8},
	{id: 'frankfurt', segmentIds: ['f1', 'f2', 'f3'], transitionInFrames: 8},
	{id: 'ausblick', segmentIds: ['a1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang). */
export const STAEDTE_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Frankfurt', 'Gen', 'November', 'Website', '73', 'Städte', 'genannt', 'Jetzt', 'nur', '34'],
	vergleich: ['39', 'Städte', 'weniger', 'Hälfte', 'Liste', 'Übrig', 'genau', '34', 'Anfang', 'November', 'gelistet', 'Warum', 'geklärt', 'Absagen', 'ableiten'],
	organisation: ['Hauptverantwortlich', 'vier', 'Berlin', 'Frankfurt', 'München', 'Köln', 'übrigen', 'Gruppen', 'Ort', 'Aufteilung', '31', 'Oktober'],
	zusagen: ['Seite', '200.000', 'Zusagen', 'allen', 'Runden', '12', 'Dezember', 'Zugesagt', 'Konto', 'Gerät', 'Initiative', 'Garantie', 'Teilnahme'],
	frankfurt: ['Frankfurt', 'bundesweiten', 'Standort', 'Uhrzeit', 'Frankfurter', 'Gruppe', 'Treffpunkt', 'genannt', 'gilt', 'offen', 'öffentliche', 'Bestätigung', 'Behörden', 'nicht'],
	ausblick: ['12', 'Dezember', 'angekündigt', 'Proteste', 'tatsächlich', 'offen'],
	outro: ['Infos', 'fehlen', 'Planungen', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
