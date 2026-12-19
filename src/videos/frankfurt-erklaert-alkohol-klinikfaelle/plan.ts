import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“ (Informationsteil ≈ 70 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * 1 Titelbild (3D-Klinik + 586) → Skyline, Rückblick #28 (≤ 6 s), Anflug auf die Klinikwelt [einstieg]
 * 2 große 3D-Zahl 586 vor der Klinik, 529 → 586, +10,8 % [kennzahl] → Säulenlandschaft 2022–2025 (gleiche Skala, Basis 0, 2025 < 2022) [verlauf]
 * 3 Demografie-Studio 15–19: Jungen 232 → 273 (+17,7 %), Mädchen 212 → 224, „41 VON 57“ [demografie] → 10–14: 60 | 29 + 2×2-Tabelle, 586 insgesamt [juengere]
 * 4 Hessen-Karte mit Frankfurt → Deutschland, Module HESSEN +10,8 % | DEUTSCHLAND +7,5 % [deutschland]
 * 5 Schulwelt ↔ Klinikwelt, Methodenkarten, „KEIN AUTOMATISCHER WIDERSPRUCH“, Ursachen offen [methodik]
 * 6 HaLT im Nordend (vier Module, keine Behandlungskette) [halt] → 3D-Kalender 2027 + Präventionswelt [praevention] → Schluss-Skyline [schluss]
 * → Kommentarfrage + Abo-Aufruf [outro].
 */
export const KLINIK_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'r1', 'r2'], minSeconds: 1},
	{id: 'kennzahl', segmentIds: ['h1'], transitionInFrames: 8},
	{id: 'verlauf', segmentIds: ['h2'], transitionInFrames: 8},
	{id: 'demografie', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'juengere', segmentIds: ['g2'], transitionInFrames: 8},
	{id: 'deutschland', segmentIds: ['d1', 'd2'], transitionInFrames: 8},
	{id: 'methodik', segmentIds: ['k1', 'k2', 'k3', 'k4'], transitionInFrames: 8},
	{id: 'halt', segmentIds: ['p1'], transitionInFrames: 8},
	{id: 'praevention', segmentIds: ['p2'], transitionInFrames: 8},
	{id: 'schluss', segmentIds: ['p3'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const KLINIK_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Gestern', 'sinkenden', 'Alkoholkonsum', 'Frankfurter', 'Schülern', 'Doch', 'Hessen', 'Krankenhausfälle', 'wieder'],
	kennzahl: ['DAK', '2025', 'insgesamt', '586', 'stationäre', 'Behandlungsfälle', 'Alkoholvergiftung', '10-', 'Hessen', '529', 'Vorjahr'],
	verlauf: ['knapp', 'elf', 'Prozent', 'mehr', 'noch', 'weniger', '2022'],
	demografie: ['Besonders', 'stark', '15-', 'Jungen', 'knapp', '18', 'Prozent', '273'],
	juengere: ['10-', 'umgekehrt', '60', 'Mädchen', '29', 'Jungen'],
	deutschland: ['Bundesweit', '9.438', 'plus', 'siebeneinhalb', 'Anstieg', 'Hessen', 'stärker'],
	methodik: ['widerspricht', 'Frankfurter', 'Studie', 'befragt', '15-', 'Schulen', 'Konsum', 'Klinikstatistik', 'Krankenhausfälle', 'breiteren', 'ganz', 'konkreten', 'Ursachen', 'offen'],
	halt: ['Frankfurt', 'berät', 'Hart', 'Limit', 'Jugendliche', 'Eltern', 'direkt', 'Klinikaufenthalt'],
	praevention: ['DAK', 'Präventionskampagne', '2027', 'fort'],
	schluss: ['Weniger', 'Konsum', 'automatisch', 'Risiken'],
	outro: ['Findet', 'Schulen', 'Risiken', 'Alkohol', 'aufgeklärt', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
