import type {SceneSpec} from '../../lib/timeline';

/**
 * Szenenplan #42 „Gen Z trifft Frankfurter Politik“ (Informationsteil exakt 60 s von a1 bis zur Kommentarfrage q1) –
 * VON DER STRASSE ZUM GESPRÄCH: eine Kamera, eine Welt, eine Lichtspur als roter Faden.
 * 1 Titelbild vor der Skyline am Main → Flug über die Innenstadt und die Zeil, Schild wird zur Sprechblase [einstieg]
 * 2 Hauptwache: der Platz öffnet sich als Schnitt, die Kamera sinkt in die Zwischenebene und fährt ins MOMEM [hauptwache]
 * 3 Runder Tisch mit neutralen Figuren: Politik rechts, Jugendvertretungen links [runde]
 * 4 Sprechblase aus dem Publikum wird zum Smartphone: Flut schlechter Nachrichten, dann Ruhe [flut]
 * 5 Nachrichtenkarte wird zur Schulfassade: Beratungsraum (Schulpsychologie) → Gesprächsplatz (Psychotherapie) [hilfe]
 * 6 Drei Stationen: mitreden · mitgestalten · mitentscheiden [mitsprache]
 * 7 Zwei gleich große Sprechblasen → Austausch, dann Grenze gegen Rassismus/Menschenfeindlichkeit [dialog]
 * 8 Blick auf den Tisch: die Anliegen werden schriftlich festgehalten [dokument]
 * 9 Lichtspur auf dem Main: 17.12. → 22.12. → 2027 als 3D-Zahl vor der Skyline [zukunft]
 * 10 Festgehalten · angekündigt · offen [offen]
 * 11 Vier Themen über der Stadt, Kommentarfrage [frage] → Skyline + Abo-Aufruf [outro]
 */
export const FORUM_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1', 'a1', 'a2'], minSeconds: 1},
	{id: 'hauptwache', segmentIds: ['b1'], transitionInFrames: 8},
	{id: 'runde', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'flut', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'hilfe', segmentIds: ['e1', 'e2'], transitionInFrames: 8},
	{id: 'mitsprache', segmentIds: ['f1'], transitionInFrames: 8},
	{id: 'dialog', segmentIds: ['g1', 'g2', 'g3'], transitionInFrames: 8},
	{id: 'dokument', segmentIds: ['h1'], transitionInFrames: 8},
	{id: 'zukunft', segmentIds: ['i1', 'i2'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['j1', 'j2'], transitionInFrames: 8},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/** Schlüsselwörter für bildgenaue Einblendungen (Wortanfang; erstes Vorkommen in der Szene). */
export const FORUM_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Nach', 'Gen-Z-Protesten', 'Frankfurt', 'Jugendliche', 'Politikerinnen', 'Tisch', 'Was', 'raus'],
	hauptwache: ['17.', 'lud', 'Dezernentin', 'Tina', 'MOMEM', 'Hauptwache', 'ein'],
	runde: ['dabei', 'Hessens', 'Katrin', 'Hechler', 'Stadtschüler:innenrat', 'Mubarik', 'Sabir', 'Gen'],
	flut: ['Schüler', 'erzählten', 'vielen', 'schlechten', 'Nachrichten', 'Social', 'belasten'],
	hilfe: ['Schülerin', 'mehr', 'Schulpsychologen', 'Sabir', 'Geld', 'Psychotherapie', 'Kinder'],
	mitsprache: ['Ilan', 'Stefanov', 'kritisierte', 'Mitsprache', 'kaum', 'voran'],
	dialog: ['Schüler', 'Austausch', 'Andersdenkenden', 'Beide', 'Politikerinnen', 'unterstützten', 'Rassistischen', 'menschenfeindlichen', 'widersprechen'],
	dokument: ['Vorschläge', 'schriftlich', 'festgehalten'],
	zukunft: ['2027', 'Stadt', 'Forum', 'ausbauen', 'Jugendliche', 'selbst', 'Themen', 'auswählen'],
	offen: ['Vorschläge', 'umgesetzt', 'offen', 'Folgetermin', 'Stellen', 'bestätigt'],
	frage: ['Thema', 'Zukunftsforum', 'Tisch', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
