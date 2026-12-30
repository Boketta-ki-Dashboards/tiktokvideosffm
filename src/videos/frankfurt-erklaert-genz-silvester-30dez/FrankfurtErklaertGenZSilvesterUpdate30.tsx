import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {SILV_KEYWORDS, SILV_SCENES} from './plan';
import {EinstiegScene, FrageScene, InitiativeScene, OffenScene, OutroScene, PolizeiScene, VgfScene, ZahlScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * #47 30-Sekunden-Sonderfolge „Gen Z an Silvester – 200 angemeldet“ (Mi 30.12.2026). Vorlage #46; Information exakt 30 s von a1 bis q1.
 */
export const SILV_EPISODE: ErklaertEpisode = {
	episode: '#47',
	series: {sub: 'IN 30 SEKUNDEN', seconds: 30},
	scenes: SILV_SCENES,
	keywords: SILV_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		zahl: ZahlScene,
		polizei: PolizeiScene,
		offen: OffenScene,
		initiative: InitiativeScene,
		vgf: VgfScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		zahl: fade(),
		polizei: fade(),
		offen: fade(),
		initiative: fade(),
		vgf: fade(),
		frage: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 34,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertGenZSilvesterUpdate30.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'polizei', name: 'atmo.city', volume: 0.45},
			{scene: 'vgf', toScene: 'outro', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertKraefteSchema = erklaertSchema;

export const erklaertKraefteDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB wie #42: fertiger AAC-Ton ≤ −1,5 dBTP
	voiceVolume: 0.95,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertKraefteMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(SILV_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZSilvesterUpdate30: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={SILV_EPISODE} {...props} />;
