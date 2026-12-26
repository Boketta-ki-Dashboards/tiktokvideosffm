import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {FANZINE_KEYWORDS, FANZINE_SCENES} from './plan';
import {AuflageScene, EinstiegScene, OutroScene, PaokScene, StuttgartScene, UnschuldScene, VerfahrenScene, VorwuerfeScene, ZeitleisteScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #27 „Warum ein Eintracht-Fanzine zum Fall für die Justiz wurde“ (FrankfurtRedNews, produziert 05.12.2026, Recherchestand 21:50 Uhr):
 * sechs Abschnitte – Einstieg (Titelbild → Flug über Skyline, Main und Stadtwald zum stilisierten Stadion, symbolisches 3D-Heft),
 * Bundesligaspiel gegen Stuttgart am 25.11.2023 als historischer Hintergrund, Ausgabe vor dem Europapokalspiel am 30.11.2023 (5 Tage später),
 * Auflage 3.500 laut Staatsanwaltschaft (≠ Leserzahl), zwei Tatvorwürfe laut Staatsanwaltschaft, Zeitleiste (Anklage August 2026 ≠ Berichte
 * 3. Dezember 2026), gerichtlicher Verfahrensstand + Stellungnahme angefragt, Unschuldsvermutung. Sonderausnahme: Informationsteil 60 s nach der
 * Begrüßung, danach Kommentarfrage + Abo-Aufruf (Timeline-Grenze 75 s, kein `edition`).
 */
export const FANZINE_EPISODE: ErklaertEpisode = {
	episode: '#27',
	scenes: FANZINE_SCENES,
	keywords: FANZINE_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		stuttgart: StuttgartScene,
		paok: PaokScene,
		auflage: AuflageScene,
		vorwuerfe: VorwuerfeScene,
		zeitleiste: ZeitleisteScene,
		verfahren: VerfahrenScene,
		unschuld: UnschuldScene,
		outro: OutroScene,
	},
	transitions: {
		stuttgart: zoomThrough({strength: 0.22, blur: 3}),
		paok: zoomThrough({strength: 0.2, blur: 3}),
		auflage: zoomThrough({strength: 0.18, blur: 2}),
		vorwuerfe: zoomThrough({strength: 0.2, blur: 3}),
		zeitleiste: zoomThrough({strength: 0.18, blur: 3}),
		verfahren: zoomThrough({strength: 0.18, blur: 2}),
		unschuld: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertEintrachtFanzine.maxSeconds,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertFanzineSchema = erklaertSchema;

export const erklaertFanzineDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertFanzineMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(FANZINE_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertEintrachtFanzine: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={FANZINE_EPISODE} {...props} />;
