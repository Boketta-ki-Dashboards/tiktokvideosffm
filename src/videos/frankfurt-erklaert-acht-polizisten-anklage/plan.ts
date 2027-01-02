import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #24 „Acht Polizisten angeklagt“ (Informationsteil ≈ 70 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * Titelbild → Kamerafahrt Skyline → Zeil → 1. Polizeirevier, „8 BEAMTE · 3 ANKLAGEN“ [Einstieg] → Monitoring + Zeitleiste [Ermittlungsbeginn] →
 * drei eigenständige Akten-Szenen 5 · 2 · 1 [Anklagekomplexe] → Verzweigung 18 → 8 | 10 [Ergebnis] → Dienstrecht-Dashboard + Neuaufstellung am Revier
 * [Konsequenzen] → Prozessübersicht + Justizwaage „ANKLAGE ≠ VERURTEILUNG“ [Verfahren] → Kommentarfrage + Abo-Aufruf.
 */
export const ACHT_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1'], minSeconds: 1},
	{id: 'ermittlung', segmentIds: ['h1', 'h2'], transitionInFrames: 8},
	{id: 'anklage1', segmentIds: ['a1', 'a2'], transitionInFrames: 8},
	{id: 'anklage2', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'anklage3', segmentIds: ['c1'], transitionInFrames: 8},
	{id: 'ergebnis', segmentIds: ['d1', 'd2'], transitionInFrames: 8},
	{id: 'dienstrecht', segmentIds: ['k1', 'k2'], transitionInFrames: 8},
	{id: 'neuaufstellung', segmentIds: ['k3'], transitionInFrames: 8},
	{id: 'verfahren', segmentIds: ['z1', 'z2'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const ACHT_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Gegen', 'acht', 'Beamte', 'ersten', 'Polizeireviers', 'Zeil', 'Staatsanwaltschaft', 'drei', 'Anklagen', 'erhoben'],
	ermittlung: ['Anstoß', 'internes', 'Monitoring', 'Untersucht', '15', 'Tatkomplexe', 'Februar', 'April', '2025'],
	anklage1: ['erste', 'Anklage', 'fünf', 'Vier', 'kontrollierten', 'grundlos', 'geschlagen', 'Laut', 'Berichten', 'Messerdrohung', 'erfunden'],
	anklage2: ['Zwei', 'Faustschlag', 'Verschweigen', 'falsche', 'Beschuldigung', 'vorgeworfen'],
	anklage3: ['dritten', 'Beamter', 'Festgenommenen', 'Streifenwagen', 'geohrfeigt'],
	ergebnis: ['Ermittelt', 'insgesamt', '18', 'Polizeibedienstete', 'zehn', 'eingestellt', 'mangels', 'Tatverdachts', 'einem', 'geringer', 'Schuld'],
	dienstrecht: ['Dienstrechtlich', 'Drei', 'Probe', 'Entlassungsverfügungen', 'bestandskräftig', 'zwei', 'angefochten', 'Zwei', 'Dienstgeschäftsverbote', 'acht', 'Disziplinarverfahren', 'eingestellten'],
	neuaufstellung: ['Leitung', 'Dienstgruppe', 'Reviers', 'neu', 'erfahrene', 'Kräfte'],
	verfahren: ['Jetzt', 'Gerichte', 'Anklagen', 'zulassen', 'Eine', 'Anklage', 'keine', 'Verurteilung'],
	outro: ['Was', 'Konsequenzen', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
