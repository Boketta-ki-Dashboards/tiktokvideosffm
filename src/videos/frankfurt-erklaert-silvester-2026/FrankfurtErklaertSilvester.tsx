import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {SILVESTER_KEYWORDS, SILVESTER_SCENES} from './plan';
import {AusblickScene, BilanzScene, EinstiegScene, MassnahmenScene, OutroScene, RueckblickScene, UhrzeitScene, VerbotScene, ZonenScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #23 „Silvester – zwei Monate nach Halloween“ (FrankfurtRedNews, produziert 01.12.2026, Recherchestand 12:30 Uhr, Nachkontrolle 13:05 Uhr ohne Änderung):
 * sechs Abschnitte – Einstieg (nächtliche 2,5D-Innenstadt, Zeitleiste 29.09. → 31.12.), Halloween-Rückblick (nur offizielle Angaben),
 * Polizeibilanz Silvester 2025/26 (3D-Dashboard), ausgeweitetes Feuerwerksverbot (vor Halloween festgelegt, Begründung laut Stadt,
 * schematische Zonenkarte bisher/Erweiterung, 20 bis 6 Uhr, Kategorie F2), Maßnahmen (allgemein), Ausblick (BESTÄTIGT / NOCH OFFEN).
 * Informationsteil ≈ 60 s nach der Begrüßung, danach Kommentarfrage + Abo-Aufruf (cta). Reguläres Seriendesign und Musikbett.
 */
export const SILVESTER_EPISODE: ErklaertEpisode = {
	episode: '#23',
	scenes: SILVESTER_SCENES,
	keywords: SILVESTER_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		rueckblick: RueckblickScene,
		bilanz: BilanzScene,
		verbot: VerbotScene,
		zonen: ZonenScene,
		uhrzeit: UhrzeitScene,
		massnahmen: MassnahmenScene,
		ausblick: AusblickScene,
		outro: OutroScene,
	},
	transitions: {
		rueckblick: zoomThrough({strength: 0.2, blur: 3}),
		bilanz: zoomThrough({strength: 0.2, blur: 3}),
		verbot: zoomThrough({strength: 0.2, blur: 3}),
		zonen: zoomThrough({strength: 0.22, blur: 3}),
		uhrzeit: zoomThrough({strength: 0.2, blur: 3}),
		massnahmen: zoomThrough({strength: 0.2, blur: 3}),
		ausblick: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertSilvester.maxSeconds,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertSilvesterSchema = erklaertSchema;

export const erklaertSilvesterDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertSilvesterMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(SILVESTER_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertSilvester: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={SILVESTER_EPISODE} {...props} />;
