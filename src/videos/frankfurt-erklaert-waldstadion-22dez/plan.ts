import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) –
 * VOM MAIN INS WALDSTADION: eine zusammenhängende Perspektivwelt, das Stadion bleibt das Hauptmotiv.
 * 1 Skyline am Main mit Titelbild → Flug über Main und Stadtwald → Stadion, „BIS ZU 80.000 FANS?“ [einstieg]
 * 2 Orbit um den Bestand: 51.500 → 59.500 → 60.100 auf einer Skala, +600 im August [erweitert]
 * 3 Tauchflug in den Innenraum: HEUTE 60.100 gegen Zielbereich 70.000–80.000, bis zu 19.900 mehr [ziel]
 * 4 Tribünenschnitt: zwei Ränge massiv, 3. Rang als gestricheltes Modell, knapp 500 Mio. € nur für die Aufstockung [rang]
 * 5 Aufstockung ↔ Neubau: zwei Modelle, der Neubau landet am selben Standort im Stadtwald [neubau]
 * 6 Tribüne für Tribüne: Bestand hebt ab, blaues Modell setzt auf – rund 30.000 Fans laut Hellmann [bauphase]
 * 7 Kartenflug Stadion → Römer: Eigentümerin und Mieterin [stadt]
 * 8 Machbarkeitsstudie und Gespräch: 17.12. / 21.12. mit Datum [studie]
 * 9 Zurück zum Stadion: bestehende Anbindung, dann Verkehr · Neubaukosten · Finanzierung offen [verkehr]
 * 10 Stadion im Stadtwald vor der Skyline: „80.000?“ – kein Baubeschluss bestätigt [fazit]
 * 11 Erweitern oder neu bauen? [frage] → Skyline + Abo-Aufruf [outro]
 */
export const WALD_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1'], minSeconds: 1},
	{id: 'erweitert', segmentIds: ['a2'], transitionInFrames: 8},
	{id: 'ziel', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'rang', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'neubau', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'bauphase', segmentIds: ['e1'], transitionInFrames: 8},
	{id: 'stadt', segmentIds: ['f1'], transitionInFrames: 8},
	{id: 'studie', segmentIds: ['f2', 'f3'], transitionInFrames: 8},
	{id: 'verkehr', segmentIds: ['f4', 'g1'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['g2'], transitionInFrames: 8},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const WALD_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Bis', '80.000', 'Fans', 'Waldstadion'],
	erweitert: ['August', '600', 'Plätze', 'Trotzdem', 'Hellmann', 'neu', 'bauen'],
	ziel: ['Heute', '60.100', 'Hellmann', '70.000', '80.000', 'Stehplätzen', 'Familien', 'bis', '19.900', 'mehr'],
	rang: ['warum', 'aufstocken', 'dritter', '20.000', 'Hellmann', '500', 'kosten', 'hält', 'unwirtschaftlich'],
	neubau: ['Idee', 'selben', 'Standort', 'Tribüne', 'neu', 'bauen'],
	bauphase: ['Währenddessen', 'Hellmann', '30.000', 'Fans', 'Stadion'],
	stadt: ['gehört', 'Waldstadion', 'Stadt', 'Frankfurt'],
	studie: ['Stadiongesellschaft', 'Machbarkeitsstudie', '17.', 'nicht', 'Eintracht', 'Gespräch', 'verschoben'],
	verkehr: ['Stadt', 'Verkehrsprobleme', 'Süden', 'Eintracht', 'Großteil', 'Neubau', 'kosten', 'zahlt', 'offen'],
	fazit: ['Baubeschluss', 'nicht', 'bestätigt'],
	frage: ['erweitern', 'neu', 'bauen', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
