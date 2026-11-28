import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #21 Christmas Edition (Informationsteil ≈ 69 s nach der Begrüßung): Titelbild auf der nächtlichen 2,5D-Innenstadt
 * (Zeil + Freßgass leuchten schon) → neue Weihnachtsbeleuchtung (Sterne breiten sich aus, Altstadt ab 1.12., Brücken, 1.300+) → großer
 * Weihnachtsmarkt (Bereiche vom Roßmarkt bis zum Mainkai leuchten auf, Zoom zum Römerberg, Baum „Nikolaus“ mit Höhenmessung) → Familien
 * (Kinder-Weihnachtsmarkt am Mainkai: Riesenrad, Karussell, Weihnachtsschiff am Anleger, 100 Bäumchen, Adventskalender, Gutschein-Karte)
 * → Kartenreise über die 2,5D-Frankfurt-Karte: Höchst (Westen) → Goetheturm (Stadtwald, Süden) → CityAlm (Konstablerwache, vertikaler
 * Rooftop-Flug) → main Weihnachtszauber (Flug über den Main) → Klassikstadt (Fechenheim, Osten) → Themenveranstaltung (sachliche Karte)
 * → Gesamtübersicht mit Öffnungszeiten des Hauptmarkts → Outro (Kommentarfrage + Abo-Aufruf FrankfurtRedNews).
 */
export const XMAS_SCENES: SceneSpec[] = [
	{id: 'licht', segmentIds: ['hook1', 'l1', 'l2'], minSeconds: 1},
	{id: 'markt', segmentIds: ['m1', 'm2'], transitionInFrames: 8},
	{id: 'familie', segmentIds: ['k1', 'k2'], transitionInFrames: 8},
	{id: 'hoechst', segmentIds: ['h1'], transitionInFrames: 8},
	{id: 'goethe', segmentIds: ['g1'], transitionInFrames: 8},
	{id: 'cityalm', segmentIds: ['c1'], transitionInFrames: 8},
	{id: 'steg', segmentIds: ['e1'], transitionInFrames: 8},
	{id: 'klassik', segmentIds: ['x1'], transitionInFrames: 8},
	{id: 'thema', segmentIds: ['t1'], transitionInFrames: 8},
	{id: 'uebersicht', segmentIds: ['o1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Zahlen wie angezeigt, Wörter per Wortanfang). */
export const XMAS_KEYWORDS: Record<string, string[]> = {
	licht: ['Ewa', 'Frankfurt', 'bekommt', '1.300', 'Weihnachtssterne', '86', 'Mainbrücken', 'Zeil', 'Freßgass', 'leuchten', 'Neue', 'Altstadt', '1.', 'Dezember'],
	markt: ['große', 'Weihnachtsmarkt', 'reicht', '250', 'Ständen', 'Roßmarkt', 'Mainkai', 'Römerberg', 'steht', 'Nikolaus', '27', 'Meter', 'Fichte', 'Österreich'],
	familie: ['Kinder-Weihnachtsmarkt', 'gewachsen', 'Riesenrad', 'Weihnachtsschiff', '100', 'Kindern', 'gestalteten', 'Bäumchen', '1.', 'Dezember', 'Historischen', 'Museum', 'täglich', 'Adventskalender-Türchen'],
	hoechst: ['Höchst', 'Wochenende', 'Weihnachtsmarkt', 'Fachwerk', 'Schloss', 'erstmals', 'Kinderweihnachtsmarkt'],
	goethe: ['Goetheturm', '20.', 'Dezember', 'gemütlich', 'Stadtwald'],
	cityalm: ['Konstablerwache', 'hoch', 'hinaus', 'CityAlm', 'Markt', 'Parkhausdach'],
	steg: ['Eisernen', 'Steg', 'main', 'Weihnachtszauber', '6.', 'Januar'],
	klassik: ['Fechenheim', 'Klassikstadt', 'Wochenende', 'Weihnachtsbuden', 'Autoklassiker'],
	thema: ['zweite', 'Adventswochenende', 'sogenannter', 'Highnachtsmarkt', 'Cannabis', 'angekündigt'],
	uebersicht: ['große', 'Markt', 'öffnet', 'montags', 'samstags', 'zehn', 'sonntags', 'elf', 'schließt', '21'],
	outro: ['Welcher', 'Weihnachtsmarkt', 'Favorit', 'Nachrichten', 'folgt', 'FrankfurtRedNews'],
};
