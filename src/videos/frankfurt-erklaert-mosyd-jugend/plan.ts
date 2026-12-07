import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #28 „Frankfurts Jugend: 2002 vs. 2026“ (Informationsteil ≈ 69,5 s nach der Begrüßung, sieben Abschnitte laut Auftrag):
 * Titelbild (geteilte Skyline 2002 warm | 2026 kühl) → Zeitreise über dem Main mit Zeitscheibe, 3D-Jahreszahlen 2026 → 2002, 4 % → zurück, 28 %
 * [Zeitreise] → Schulwelt + Stichprobe [Studie] → 100-Personen-Raster 4 → 28, ×7, Methodenhinweis [Abstinenz] → 3D-Säulen 78 → 40, 18 → 3 [Alkohol]
 * → 4 von 5, 54 % → 80 %, Monatskonsum 21 · 9 · 10 mit Marker Teillegalisierung OHNE Kausalpfeil [Cannabis] → täglich Rauchen 36 → 8, E-Produkte 10 vs.
 * Zigaretten 8 auf gleicher Skala [Nikotin] → drei Erklärungswelten + getrennte Selbstauskunft [Gründe] → Medien-Kacheln (nicht addieren) [Medien]
 * → Zeitreihe psychische Probleme 2020–2025/26 [Psyche] → Generationenvergleich (= Infografik-PNG) [Bilanz] → Skyline 2026 + Kommentarfrage + Abo-Aufruf.
 */
export const JUGEND_SCENES: SceneSpec[] = [
	{id: 'zeitreise', segmentIds: ['hook1', 'j1', 'j2'], minSeconds: 1},
	{id: 'studie', segmentIds: ['m1'], transitionInFrames: 8},
	{id: 'abstinenz', segmentIds: ['a1'], transitionInFrames: 6},
	{id: 'alkohol', segmentIds: ['a2', 'a3'], transitionInFrames: 8},
	{id: 'cannabis', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'nikotin', segmentIds: ['z1', 'z2'], transitionInFrames: 8},
	{id: 'gruende', segmentIds: ['w1'], transitionInFrames: 8},
	{id: 'medien', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'psyche', segmentIds: ['p1'], transitionInFrames: 8},
	{id: 'bilanz', segmentIds: ['p2'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const JUGEND_KEYWORDS: Record<string, string[]> = {
	zeitreise: ['Ewa', '2002', 'vier', 'Frankfurter', 'Jugendlichen', 'Alkohol', 'Tabak', 'Drogen', 'konsumiert', 'Heute', '28'],
	studie: ['Drogentrendstudie', '1.144', 'ausgewerteten', 'Schülern', '15', '18', '16', 'Schulen'],
	abstinenz: ['Rechnerisch', 'siebenmal', 'viele'],
	alkohol: ['Alkohol', 'Monat', 'tranken', 'damals', '78', 'heute', '40', 'Mindestens', 'zehnmal', 'früher', '18', 'drei'],
	cannabis: ['Cannabis', 'vier', 'fünf', 'probiert', 'zuvor', 'Monatskonsum', '2024', 'leicht', 'neun', 'zehn'],
	nikotin: ['Täglich', 'geraucht', 'damals', '36', 'heute', 'acht', 'E-Produkte', 'Vapes', 'zehn', 'täglich', 'Zigaretten'],
	gruende: ['Mögliche', 'Gründe', 'Studienleiter', 'Werse', 'Freizeitverhalten', 'Akzeptanz', 'Abstinenz', 'Gesundheitsbewusstsein'],
	medien: ['Schnitt', 'Befragten', '24', 'Stunden', 'Woche', 'Videos', 'Serien', 'Fernsehen'],
	psyche: ['Und', '21', 'berichten', 'psychischen', 'Problemen', 'zwölf', 'Monaten', '19', '2024'],
	bilanz: ['Weniger', 'Rauschmittel', 'automatisch', 'Herausforderungen'],
	outro: ['Was', 'glaubt', 'Warum', 'verändert', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
