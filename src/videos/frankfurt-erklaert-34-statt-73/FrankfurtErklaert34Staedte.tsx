import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {STAEDTE_KEYWORDS, STAEDTE_SCENES} from './plan';
import {AusblickScene, EinstiegScene, FrankfurtScene, OrganisationScene, OutroScene, VergleichScene, ZusagenScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (FrankfurtRedNews, produziert 30.11.2026, Recherchestand 15:20 Uhr):
 * sechs Abschnitte – Einstieg (visualisierter Webseitenstand 26.11. → 30.11.), Vergleich (73 → 34, 39 weniger, −53,4 %, dieselben 34 wie am
 * 04.11., Grund offen, keine belegten Absagen), Organisation (vier hauptverantwortlich betreute Städte, nicht neu), Online-Zusagen (206.567 =
 * alle bisherigen Runden, Zusage ≠ Teilnahme), Frankfurt (Status-Dashboard), Ausblick (12.12. angekündigt). Informationsteil ≈ 60 s nach der
 * Begrüßung, danach Kommentarfrage + Abo-Aufruf (cta). Reguläres Seriendesign und Musikbett (keine Weihnachtselemente).
 */
export const STAEDTE_EPISODE: ErklaertEpisode = {
	episode: '#22',
	scenes: STAEDTE_SCENES,
	keywords: STAEDTE_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		vergleich: VergleichScene,
		organisation: OrganisationScene,
		zusagen: ZusagenScene,
		frankfurt: FrankfurtScene,
		ausblick: AusblickScene,
		outro: OutroScene,
	},
	transitions: {
		vergleich: zoomThrough({strength: 0.22, blur: 3}),
		organisation: zoomThrough({strength: 0.2, blur: 3}),
		zusagen: zoomThrough({strength: 0.2, blur: 3}),
		frankfurt: zoomThrough({strength: 0.2, blur: 3}),
		ausblick: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaert34Staedte.maxSeconds,
	sourceLine: [...SOURCE_LINE],
};

export const erklaert34Schema = erklaertSchema;

export const erklaert34DefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaert34Metadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(STAEDTE_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaert34Staedte: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={STAEDTE_EPISODE} {...props} />;
