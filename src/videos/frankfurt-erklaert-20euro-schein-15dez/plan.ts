import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“ (Informationsteil ≈ 64 s nach der Begrüßung) –
 * Sonderkonzept „From Frankfurt to Europe“, eine zusammenhängende Reise:
 * 1 Titelbild über der Main-Welt → 3D-„20 €“ über der Skyline → EZB-Entscheidung vom 14.12. [einstieg]
 * 2 Kamerafahrt um den EZB-Doppelturm → Match-Cut: der Turm wird zur offiziellen Rückseite (Gestaltungsentwurf, Quelle EZB) [ezb]
 * 3 Tafel dreht sich: Vorderseite mit Bienenfressern → eigene Flusswelt mit Vögeln (Illustration) → Motto → Vorne/Hinten [vorderseite]
 * 4 Zehn Vorschläge im 3D-Karussell → fast 10 Mio. Antworten (keine Abstimmung) → Rat der EZB → Entwurf H, Atelier aus Regensburg [auswahl]
 * 5 Europakarte: Frankfurt · Brüssel · Luxemburg → sechs Rückseiten, gleiche Größen und Hauptfarben [europa]
 * 6 3D-Zeitachse bis „voraussichtlich Anfang der 2030er“, Sicherheitsmerkmale, Automaten → bisherige Scheine behalten ihren Wert [zeitplan]
 * 7 Zurück über den Main zum EZB-Turm → Kommentarfrage [fazit] → Abo-Aufruf [outro]
 */
export const SCHEIN_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'ezb', segmentIds: ['b1', 'b2'], transitionInFrames: 6},
	{id: 'vorderseite', segmentIds: ['c1', 'c2', 'c3'], transitionInFrames: 4},
	{id: 'auswahl', segmentIds: ['d1', 'd2', 'd3'], transitionInFrames: 8},
	{id: 'europa', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'zeitplan', segmentIds: ['f1', 'f2', 'f3'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const SCHEIN_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Krass', 'Frankfurt', 'künftigen', '20-Euro-Schein', 'Europäische', 'Zentralbank', 'gestern', 'Design', 'nächsten', 'ausgewählt'],
	ezb: ['Rückseite', 'EZB-Hochhaus', 'Frankfurter', 'Ostend', 'ausgewählte', 'Entwurf', 'fertige', 'Scheine', 'nicht'],
	vorderseite: ['Vorne', 'drei', 'Bienenfresser', 'Ast', 'wärmeliebende', 'Zugvögel', 'Motto', 'Serie', 'Flüsse', 'Vögel', 'stark', 'Vielfalt', 'Natur', 'hinten', 'Gebäude', 'europäischer', 'Institutionen'],
	auswahl: ['Wahl', 'zehn', 'Entwürfe', 'EU-weiten', 'Wettbewerb', 'Online-Umfrage', 'fast', 'Millionen', 'Antworten', 'Entschieden', 'Rat', 'EZB', 'Entwurf', 'Atelier', 'Regensburg'],
	europa: ['anderen', 'Scheinen', 'EU-Kommission', 'Brüssel', 'EU-Gerichtshof', 'Luxemburg', 'Größe', 'Hauptfarben', 'gleich', 'Zwanziger', 'blau'],
	zeitplan: ['Geduld', 'ersten', 'neuen', 'voraussichtlich', 'Anfang', '2030er-Jahre', 'Vorher', 'Sicherheitsmerkmale', 'Automaten', 'angepasst', 'Sorge', 'jetzigen', 'behalten', 'Wert'],
	fazit: ['findet', 'Frankfurt', 'Zwanziger', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
