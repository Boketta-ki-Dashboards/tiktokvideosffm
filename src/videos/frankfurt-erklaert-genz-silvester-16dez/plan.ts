import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #36 „Gen Z regelt an Silvester?“ (Informationsteil ≈ 60 s nach der Begrüßung) – Sonderkonzept „Frankfurt – Countdown ins Ungewisse“:
 * 1 Titelbild über dem winterlichen Main → 3D-„31.12.2026“ über der Skyline, Frage [einstieg]
 * 2 Räumliche Nachrichten-Zeitachse 07. → 13. → 14. → 15.12. (Kalenderblöcke, Kamerafahrt) [zeitachse]
 * 3 Zwei Glastafeln: Veranstalterangaben ⇄ Aktionsseite „Datum folgt“, „≠ ABSAGE“ [website]
 * 4 Rückblick 12.12.: Erwartung rund 800 (Ordnungsamt) ⇄ zwei Medienfassungen, nicht addierbar [rueckblick]
 * 5 Status-Dashboard: genannt · offen (Treffpunkt, Uhrzeit, Route) · Behörden [status]
 * 6 „DAVON UNABHÄNGIG“ → Zonenkarte Zeil → Mainufer (schematisch, amtliche Karte maßgeblich) [verbot]
 * 7 Nachtuhr 20 → 6 Uhr = 10 Stunden, Kategorie F2, Verwenden + offen Bereithalten [uhr]
 * 8 Zurück zur Skyline: Planung offen · Regeln amtlich → Kommentarfrage [fazit] → Abo-Aufruf [outro]
 */
export const SILVESTER_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'zeitachse', segmentIds: ['b1', 'b2', 'b3', 'b4'], transitionInFrames: 8},
	{id: 'website', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'rueckblick', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'status', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'verbot', segmentIds: ['f1', 'f2'], transitionInFrames: 8},
	{id: 'uhr', segmentIds: ['f3'], transitionInFrames: 6},
	{id: 'fazit', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const SILVESTER_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Gen', 'Silvester', 'Neue', 'Beiträge', 'nennen', '31.', 'Dezember'],
	zeitachse: ['Seit', '7.', 'Termineintrag', 'Frankfurter', 'Gruppe', 'online', '13.', 't-online', 'Aufruf', '14.', 'bundesweite', 'Instagram-Account', 'Phase', '15.', 'nannte', 'Account', '31.'],
	website: ['zentralen', 'Aktionsseite', 'dagegen', 'heute', 'Datum', 'folgt', 'Absage', 'nicht'],
	rueckblick: ['12.', 'rechnete', 'Ordnungsamt', 'rund', '800', 'Medienberichten', 'kamen', 'deutlich', 'weniger'],
	status: ['Silvester', 'Treffpunkt', 'Uhrzeit', 'Route', 'veröffentlicht', 'Bestätigung', 'Behörden', 'fanden', 'heißt', 'angemeldet'],
	verbot: ['unabhängig', 'Feuerwerksverbot', 'festgelegt', 'September', 'Zeil', 'Haupt-', 'Konstablerwache', 'Mainufern', 'Holbeinsteg', 'Alten', 'Brücke'],
	uhr: ['20', '6', 'Uhr', 'Raketen', 'Böller', 'verboten', 'offene', 'Bereithalten'],
	fazit: ['Silvester', 'geplant', 'offen', 'bewertet', 'Informationslage'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
