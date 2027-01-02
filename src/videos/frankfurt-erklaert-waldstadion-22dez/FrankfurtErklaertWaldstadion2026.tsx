import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {WALD_KEYWORDS, WALD_SCENES} from './plan';
import {BauphaseScene, EinstiegScene, ErweitertScene, FazitScene, FrageScene, NeubauScene, OutroScene, RangScene, StadtScene, StudieScene, VerkehrScene, ZielScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“ (FrankfurtRedNews, Veröffentlichung Di 22.12.2026; Sonderausnahme: Informationsteil
 * exakt 60,00 s von a1 bis zur Kommentarfrage, `sonderausnahme` in config/videos.json). Sonderkonzept VOM MAIN INS WALDSTADION: eine Kamera durch
 * eine Welt – Skyline → Main → Stadtwald → Arena → Kapazität auf einer Skala → Innenraum → 3D-Tribünenschnitt mit gestricheltem dritten Rang →
 * Modellvergleich → Tribüne für Tribüne → Karte zum Römer → Studie/Gespräch → Verkehr/Finanzierung → Fazit vor der Skyline → Kommentarfrage.
 * Audio Engine V1 (nicht sensibel – Stadtentwicklung/Sport, keine Fangesänge, keine Baustellen- oder Menschenmengen-Geräusche).
 */
export const WALD_EPISODE: ErklaertEpisode = {
	episode: '#41',
	scenes: WALD_SCENES,
	keywords: WALD_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		erweitert: ErweitertScene,
		ziel: ZielScene,
		rang: RangScene,
		neubau: NeubauScene,
		bauphase: BauphaseScene,
		stadt: StadtScene,
		studie: StudieScene,
		verkehr: VerkehrScene,
		fazit: FazitScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		// gleiche Kamera an den Schnitten (Orbit, Tauchflug, Karte) → weiche Überblendung, sonst Zoom durch die Ebene
		erweitert: fade(),
		ziel: fade(),
		rang: zoomThrough({strength: 0.16, blur: 2}),
		neubau: zoomThrough({strength: 0.12, blur: 1}),
		bauphase: fade(),
		stadt: zoomThrough({strength: 0.14, blur: 2}),
		studie: fade(),
		verkehr: fade(),
		fazit: zoomThrough({strength: 0.14, blur: 2}),
		frage: zoomThrough({strength: 0.12, blur: 1}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertWaldstadion2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'erweitert', name: 'atmo.city', volume: 0.5},
			{scene: 'verkehr', toScene: 'fazit', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertWaldstadionSchema = erklaertSchema;

export const erklaertWaldstadionDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertWaldstadionMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(WALD_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertWaldstadion2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={WALD_EPISODE} {...props} />;
