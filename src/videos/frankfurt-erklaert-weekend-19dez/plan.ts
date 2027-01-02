import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #38 „Was geht am Wochenende in Frankfurt?“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) –
 * FRANKFURT WEEKEND, die Stadt nach Sonnenuntergang: Skyline → Wochenendkalender → Deutsche Bank Park → Stadionkonzert → Gutleut → Clubbühnen → Skyline.
 * 1 Titelbild über dem nächtlichen Main → zwei Kalenderfenster SA 19.12. (Stadion, Gold) / SO 20.12. (Bühne, Cyan) + „EINTRITT FREI“ [einstieg]
 * 2 Flug über Main und Stadtwald zum Stadion: „SAMSTAG · 19.12.“, „HR3 WEIHNACHTSSINGEN“, Deutsche Bank Park [stadion]
 * 3 Innenraum mit warmem Licht, Bühne, Programm typografisch, „RUND 500 MUSIKER“ [konzert]
 * 4 Uhr 16 → 18 Uhr, Einlass/Beginn, Stadion von Einlass- zu Konzertlicht [zeiten]
 * 5 Tribünenschnitt Ober-/Unterrang, Preise laut Preisliste, „Verfügbarkeit prüfen“ [tickets]
 * 6 Ticket dreht sich → RMV-Kombiticket aktivieren, S-Bahn mit Lichtimpuls [kombi]
 * 7 Kartenflug ins Gutleutviertel: „SONNTAG · 20.12.“, Landungsbrücken, Gutleutstraße 294 [gutleut]
 * 8 Industriehalle mit zwei Bühnen, „2 BÜHNEN“, „7 ACTS“ [buehnen]
 * 9 Fassade Milchsackgelände, Zeiten 19:00 Einlass & Radio / 19:30 Bühnenshow [zeitenSo]
 * 10 Ticket aus der Tiefe: „0,00 €“ → „EINTRITT FREI“, „Keine Platzgarantie“ [frei]
 * 11 Radiowellen: „AB 19:00 UHR LIVE“, radio x · 91,8 MHz [radio]
 * 12 Wochenendübersicht über der Skyline → Kommentarfrage [fazit] → Abo-Aufruf [outro]
 */
export const WEEKEND_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'stadion', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'konzert', segmentIds: ['b2'], transitionInFrames: 8},
	{id: 'zeiten', segmentIds: ['b3'], transitionInFrames: 8},
	{id: 'tickets', segmentIds: ['b4'], transitionInFrames: 8},
	{id: 'kombi', segmentIds: ['b5'], transitionInFrames: 8},
	{id: 'gutleut', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'buehnen', segmentIds: ['c3'], transitionInFrames: 8},
	{id: 'zeitenSo', segmentIds: ['c4'], transitionInFrames: 8},
	{id: 'frei', segmentIds: ['c5'], transitionInFrames: 8},
	{id: 'radio', segmentIds: ['c6'], transitionInFrames: 8},
	{id: 'fazit', segmentIds: ['d1', 'q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const WEEKEND_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Pläne', 'Wochenende', 'zwei', 'Tipps', 'freiem', 'Eintritt'],
	stadion: ['Samstag', 'Deutsche', 'Bank', 'Park'],
	konzert: ['hr3', 'Weihnachtssingen', 'Publikum', 'Alec', 'BossHoss', 'StreetLive', '500', 'Musikern', 'Grand', 'Jam'],
	zeiten: ['Einlass', '16', '18'],
	tickets: ['Preisliste', 'Oberrang', 'Erwachsene', '19,90', 'Jugendliche', '12', '17', '17,90'],
	kombi: ['Verfügbarkeit', 'Kombiticket', 'Bus', 'Bahn', 'Fahrt'],
	gutleut: ['Sonntag', 'Gutleutviertel', 'Landungsbrücken', 'Gutleutstraße', '294', 'VirusMusikRadio'],
	buehnen: ['Sieben', 'Bands', 'zwei', 'Bühnen', 'Funkrock', 'House', 'Punk'],
	zeitenSo: ['Einlass', 'Radioübertragung', '19', 'Bühnenshow', 'halb'],
	frei: ['Eintritt', 'frei', 'Plätze', 'garantiert'],
	radio: ['Hause', 'live', 'radio'],
	fazit: ['Samstag', 'mitsingen', 'Sonntag', 'feiern', 'Wochenende', 'Stadion', 'Live-Show', 'Plan', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
