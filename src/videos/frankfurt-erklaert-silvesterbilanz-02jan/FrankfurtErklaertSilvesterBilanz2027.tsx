import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {BILANZ_KEYWORDS, BILANZ_SCENES} from './plan';
import {ArtenScene, AuftaktScene, EinstiegScene, KraefteScene, MedienScene, OutroScene, PolizeiScene, VergleichScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * #48 30-Sekunden-Sonderfolge „Wie verlief Silvester in Frankfurt wirklich?“ (Sa 02.01.2027). Aufbau wie #47, Modelle aus #46;
 * Information exakt 30 s vom ersten inhaltlichen Wort (a1) bis zum Abo-Aufruf (cta), gesamt höchstens 35 s.
 */
export const BILANZ_EPISODE: ErklaertEpisode = {
	episode: '#48',
	series: {sub: 'IN 30 SEKUNDEN', seconds: 30},
	scenes: BILANZ_SCENES,
	keywords: BILANZ_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		auftakt: AuftaktScene,
		vergleich: VergleichScene,
		arten: ArtenScene,
		kraefte: KraefteScene,
		polizei: PolizeiScene,
		medien: MedienScene,
		outro: OutroScene,
	},
	transitions: {
		auftakt: fade(),
		vergleich: fade(),
		arten: fade(),
		kraefte: fade(),
		polizei: fade(),
		medien: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 34,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertSilvesterBilanz2027.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel rund 6–8 Akzente in 30 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'vergleich', name: 'atmo.city', volume: 0.45},
			{scene: 'polizei', toScene: 'outro', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertBilanz27Schema = erklaertSchema;

export const erklaertBilanz27DefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB wie #42: fertiger AAC-Ton ≤ −1,5 dBTP
	voiceVolume: 0.95,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertBilanz27Metadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(BILANZ_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertSilvesterBilanz2027: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={BILANZ_EPISODE} {...props} />;
