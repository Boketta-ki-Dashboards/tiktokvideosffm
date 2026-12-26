import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {ACHT_KEYWORDS, ACHT_SCENES} from './plan';
import {Anklage1Scene, Anklage2Scene, Anklage3Scene, DienstrechtScene, EinstiegScene, ErgebnisScene, ErmittlungScene, NeuaufstellungScene, OutroScene, VerfahrenScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #24 „Acht Frankfurter Polizisten angeklagt – was wird ihnen vorgeworfen?“ (FrankfurtRedNews, produziert 02.12.2026):
 * sechs Abschnitte – Einstieg (Kamerafahrt Skyline → Zeil → 1. Polizeirevier, 8 Beamte · 3 Anklagen), Ermittlungsbeginn (internes Monitoring,
 * Zeitleiste Feb–Apr 2025 → 01.12.2026), drei eigenständige Akten 5 · 2 · 1, Ergebnis 18 → 8 | 10, Dienstrecht + Neuaufstellung, gerichtliches
 * Verfahren (Anklage ≠ Verurteilung). Verlängerte Sonderausgabe (Informationsteil ≈ 68 s nach der Begrüßung), danach Kommentarfrage + Abo-Aufruf.
 */
export const ACHT_EPISODE: ErklaertEpisode = {
	episode: '#24',
	scenes: ACHT_SCENES,
	keywords: ACHT_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		ermittlung: ErmittlungScene,
		anklage1: Anklage1Scene,
		anklage2: Anklage2Scene,
		anklage3: Anklage3Scene,
		ergebnis: ErgebnisScene,
		dienstrecht: DienstrechtScene,
		neuaufstellung: NeuaufstellungScene,
		verfahren: VerfahrenScene,
		outro: OutroScene,
	},
	transitions: {
		ermittlung: zoomThrough({strength: 0.22, blur: 3}),
		anklage1: zoomThrough({strength: 0.2, blur: 3}),
		anklage2: zoomThrough({strength: 0.14, blur: 2}),
		anklage3: zoomThrough({strength: 0.14, blur: 2}),
		ergebnis: zoomThrough({strength: 0.2, blur: 3}),
		dienstrecht: zoomThrough({strength: 0.2, blur: 3}),
		neuaufstellung: zoomThrough({strength: 0.2, blur: 3}),
		verfahren: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertAchtPolizisten.maxSeconds,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertAchtSchema = erklaertSchema;

export const erklaertAchtDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertAchtMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(ACHT_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertAchtPolizisten: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={ACHT_EPISODE} {...props} />;
