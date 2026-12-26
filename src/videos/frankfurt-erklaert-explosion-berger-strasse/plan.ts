import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #25 „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (Informationsteil ≈ 68 s nach der Begrüßung, sechs Abschnitte laut Auftrag):
 * Titelbild „SCHON WIEDER EINE EXPLOSION!“ → nächtliche Skyline → Nordend-Gründerzeitstraße → abstrakte Gastronomie-Front mit Status [aktuelle Explosion] →
 * Rhein-Main-Karte + Kalender September [Vorgeschichte] → Zeitleiste + zwei Personensymbole [November verhindert] → 3D-Typografie + Auftraggeber/Angeworbene →
 * Risiken + Hilfe [Violence as a Service] → Dashboard 117 · 31 · 65 → Deutschlandkarte Hessen → Hamburg + Maßnahmen/Vorschläge [Statistik + Maßnahmen] →
 * Skyline + BESTÄTIGT / NOCH OFFEN [Abschluss] → Kommentarfrage + Abo-Aufruf.
 */
export const EXPLOSION_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'e1'], minSeconds: 1},
	{id: 'lokal', segmentIds: ['e2'], transitionInFrames: 8},
	{id: 'september', segmentIds: ['s1', 's2', 's3'], transitionInFrames: 8},
	{id: 'november', segmentIds: ['n1', 'n2'], transitionInFrames: 8},
	{id: 'vaas', segmentIds: ['v1', 'v2'], transitionInFrames: 8},
	{id: 'praevention', segmentIds: ['v3', 'v4'], transitionInFrames: 8},
	{id: 'statistik', segmentIds: ['m1', 'm2'], transitionInFrames: 8},
	{id: 'imk', segmentIds: ['m3'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['o1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen exakt wie angezeigt, Wörter per Wortanfang; erstes Vorkommen in der Szene). */
export const EXPLOSION_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Schon', 'Explosion', 'Berger', 'Nachts', 'Lokal', 'Nordend'],
	lokal: ['Laut', 'Verletzten', 'Scheibe', 'Mauersockel', 'beschädigt', 'Festnahme'],
	september: ['Dasselbe', 'Lokal', 'September', 'ähnlichen', 'Innenministerium', 'fünf', 'Sprengstoffexplosionen', 'Rhein', 'Zwei', 'Jugendliche', 'Tatverdächtige', 'festgenommen'],
	november: ['November', 'verhinderte', 'Polizei', 'weitere', 'selben', 'Zwei', 'Tatverdächtige', '17', '20', 'U-Haft'],
	vaas: ['Ermittler', 'ordnen', 'derzeit', 'Phänomen', 'Violence', 'Service', 'Gewalt', 'Dienstleistung', 'Kriminelle', 'Auftraggeber', 'werben', 'junge', 'Menschen'],
	praevention: ['Angeworbenen', 'drohen', 'Verletzungen', 'Strafverfahren', 'verbaute', 'Zukunft', 'Hilfe', 'Vertrauenspersonen', 'Beratungsstellen', 'Polizei'],
	statistik: ['Laut', 'Innenministerium', 'Hessen', '2024', '117', 'Sachverhalte', 'möglichem', 'Bezug', 'Stand', 'Oktober', '31', 'bestätigt', '65', 'Prüfung'],
	imk: ['Innenministerkonferenz', 'Hamburg', 'fordert', 'Hessen', 'gemeinsame', 'Strategie', 'Ergebnisse'],
	offen: ['Ob', 'heutigen', 'Explosion', 'dieselben', 'Auftraggeber', 'früheren', 'Ermittlungen', 'zeigen'],
	outro: ['Habt', 'Violence', 'Service', 'Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
