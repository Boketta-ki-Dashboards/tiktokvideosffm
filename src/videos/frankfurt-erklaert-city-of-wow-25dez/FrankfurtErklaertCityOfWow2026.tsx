import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {WOW_KEYWORDS, WOW_SCENES} from './plan';
import {ArchivScene, BesucherScene, BesuchScene, DauerScene, EinstiegScene, FinanzenScene, FlughafenScene, FrageScene, GradScene, HalleScene, KalenderScene, MittelalterScene, OutroScene, StadionScene, TechnoScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #44 „800 Jahre Frankfurt in einem alten Bankarchiv – Frankfurt: City of WOW!“ (FrankfurtRedNews, Fr 25.12.2026; Sonderausnahme:
 * Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage). Frankfurt World 2.0 nur, wo die echte Stadt zu sehen ist (Einstieg mit begehbarer 800,
 * Aufstieg am Main Tower, Gutleutviertel → Skyline); Archiv, Projektionshalle, Mittelalter, Flughafen, Stadion und Techno sind lokale 3D-Räume
 * (`visuals/raum.ts`). Übergänge nur als `fade()` auf derselben Fahrt; Archiv → Halle → 270° ist EINE Kamerafahrt. Audio Engine V1, nicht sensibel.
 */
export const WOW_EPISODE: ErklaertEpisode = {
	episode: '#44',
	scenes: WOW_SCENES,
	keywords: WOW_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		archiv: ArchivScene,
		halle: HalleScene,
		grad: GradScene,
		mittelalter: MittelalterScene,
		finanzen: FinanzenScene,
		flughafen: FlughafenScene,
		stadion: StadionScene,
		techno: TechnoScene,
		dauer: DauerScene,
		besucher: BesucherScene,
		kalender: KalenderScene,
		besuch: BesuchScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		archiv: fade(),
		halle: fade(),
		grad: fade(),
		mittelalter: fade(),
		finanzen: fade(),
		flughafen: fade(),
		stadion: fade(),
		techno: fade(),
		dauer: fade(),
		besucher: fade(),
		kalender: fade(),
		besuch: fade(),
		frage: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertCityOfWow2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.5},
			{scene: 'archiv', toScene: 'halle', name: 'atmo.room', volume: 0.6},
			{scene: 'besuch', toScene: 'outro', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertWowSchema = erklaertSchema;

export const erklaertWowDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB wie #42: fertiger AAC-Ton ≤ −1,5 dBTP
	voiceVolume: 0.97,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertWowMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(WOW_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertCityOfWow2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={WOW_EPISODE} {...props} />;
