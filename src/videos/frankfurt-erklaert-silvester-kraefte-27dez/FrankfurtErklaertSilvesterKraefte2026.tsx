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
import {ArtenScene, BilanzScene, EinstiegScene, FrageScene, KraefteScene, MitnehmenScene, MorgenScene, OffenScene, OutroScene, RueckblickScene, ServiceScene, StundenScene, VergleichScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #46 „490 statt 230 – so bereitet sich Frankfurt auf Silvester vor“ (FrankfurtRedNews, So 27.12.2026; Sonderausnahme: Informationsteil exakt
 * 60,00 s von a1 bis zur Kommentarfrage). Leitmotiv „FRANKFURT IN DER SILVESTERNACHT – DIE STADT HINTER DEN FEIERN“: Frankfurt World 2.0 für Titel, 555 und
 * den Morgen über der Stadt, dazwischen Innenstadtmodell und lokale 3D-Räume mit eigenen Fahrzeugmodellen. Audio Engine V1, sensibler Modus.
 */
export const SILV_EPISODE: ErklaertEpisode = {
	episode: '#46',
	scenes: SILV_SCENES,
	keywords: SILV_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		vergleich: VergleichScene,
		kraefte: KraefteScene,
		rueckblick: RueckblickScene,
		bilanz: BilanzScene,
		arten: ArtenScene,
		stunden: StundenScene,
		service: ServiceScene,
		morgen: MorgenScene,
		mitnehmen: MitnehmenScene,
		offen: OffenScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		vergleich: fade(),
		kraefte: fade(),
		rueckblick: fade(),
		bilanz: fade(),
		arten: fade(),
		stunden: fade(),
		service: fade(),
		morgen: fade(),
		mitnehmen: fade(),
		offen: fade(),
		frage: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 34,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertSilvesterKraefte2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'vergleich', name: 'atmo.city', volume: 0.45},
			{scene: 'bilanz', name: 'atmo.city', volume: 0.45},
			{scene: 'service', toScene: 'mitnehmen', name: 'atmo.city', volume: 0.5},
			{scene: 'frage', toScene: 'outro', name: 'atmo.city', volume: 0.45},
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

export const FrankfurtErklaertSilvesterKraefte2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={SILV_EPISODE} {...props} />;
