import type {SceneSpec} from '../../lib/timeline';

/** 30-Sekunden-Sonderfolge: 200 angemeldet → Polizei → Teilnahme offen → Bundesinitiative/16.01. → VGF → Frage → Outro. */
export const SILV_SCENES: SceneSpec[] = [
	{id: 'einstieg', segmentIds: ['hook1'], minSeconds: 1},
	{id: 'zahl', segmentIds: ['a1'], transitionInFrames: 7},
	{id: 'polizei', segmentIds: ['a2'], transitionInFrames: 8},
	{id: 'offen', segmentIds: ['a3'], transitionInFrames: 8},
	{id: 'initiative', segmentIds: ['a4', 'a5'], transitionInFrames: 8},
	{id: 'vgf', segmentIds: ['a6', 'a7'], transitionInFrames: 8},
	{id: 'frage', segmentIds: ['q1'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

export const SILV_KEYWORDS: Record<string, string[]> = {
	einstieg: ['Ewa', 'Frankfurt'],
	zahl: ['200', 'Update', 'Silvester'],
	polizei: ['Polizei', 'Anmeldung', 'Dezember'],
	offen: ['tatsächlich', 'offen'],
	initiative: ['Initiative', 'distanziert', 'Protesttag', 'Januar'],
	vgf: ['VGF', 'Einschränkungen', '11', '12', '14', 'Alternative', 'U4', 'Prüft'],
	frage: ['verbringt', 'Kommentare'],
	outro: ['Nachrichten', 'Frankfurt', 'folgt', 'FrankfurtRedNews'],
};
