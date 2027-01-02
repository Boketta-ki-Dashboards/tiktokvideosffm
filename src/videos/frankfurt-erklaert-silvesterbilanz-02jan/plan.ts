import type {SceneSpec} from '../../lib/timeline';

/** 30-Sekunden-Sonderfolge: Titel → 484 → Vergleich 446/484 → Einsatzarten → 490 Kräfte → Polizeibilanz → alte Halloween-Videos → Outro. */
export const BILANZ_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1'], minSeconds: 1},
	{id: 'auftakt', segmentIds: ['a1'], transitionInFrames: 7},
	{id: 'vergleich', segmentIds: ['b1', 'b2'], transitionInFrames: 8},
	{id: 'arten', segmentIds: ['c1', 'c2'], transitionInFrames: 8},
	{id: 'kraefte', segmentIds: ['d1'], transitionInFrames: 8},
	{id: 'polizei', segmentIds: ['e1'], transitionInFrames: 8},
	{id: 'medien', segmentIds: ['f1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

export const BILANZ_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Frankfurt'],
	auftakt: ['Einsätze', 'weniger', 'Brände', 'Silvester', 'wirklich'],
	vergleich: ['484', 'Einsätze', '8,5', 'Vorjahr'],
	arten: ['Brände', 'Rettungsdienst', 'mehr'],
	kraefte: ['490', 'Feuerwehr', 'Rettungskräfte', 'bereit'],
	polizei: ['Polizei', 'Angriffe', 'friedlichen', 'Nacht'],
	medien: ['Polizei', 'alte', 'Halloween', 'aktuelle', 'verbreitet'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
