import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {JUGEND_KEYWORDS, JUGEND_SCENES} from './plan';
import {AbstinenzScene, AlkoholScene, BilanzScene, CannabisScene, GruendeScene, MedienScene, NikotinScene, OutroScene, PsycheScene, StudieScene, ZeitreiseScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #28 „Frankfurts Jugend im Wandel: 2002 vs. 2026“ (FrankfurtRedNews, produziert 07.12.2026, Recherchestand 08:50 Uhr):
 * MoSyD-Drogentrendstudie 2025/26 – Zeitreise über dem Main (Skyline 2002 warm ↔ 2026 kühl, nur damals bestehende Hochhäuser), Studie,
 * Abstinenz 4 → 28 % (100er-Raster, ×7, Methodenhinweis), Alkohol, Cannabis (Marker Teillegalisierung ohne Kausalpfeil), Rauchen/E-Produkte
 * auf gleicher Skala, mögliche Erklärungen des Studienleiters, Mediennutzung (nicht addiert), psychische Probleme (Selbstauskunft, Zeitreihe),
 * Generationenvergleich (= Infografik-PNG). Verlängerte Sonderausgabe (`edition`): Information ≈ 69,5 s nach der Begrüßung, Grenze 80 s.
 */
export const JUGEND_EPISODE: ErklaertEpisode = {
	episode: '#28',
	scenes: JUGEND_SCENES,
	keywords: JUGEND_KEYWORDS,
	components: {
		zeitreise: ZeitreiseScene,
		studie: StudieScene,
		abstinenz: AbstinenzScene,
		alkohol: AlkoholScene,
		cannabis: CannabisScene,
		nikotin: NikotinScene,
		gruende: GruendeScene,
		medien: MedienScene,
		psyche: PsycheScene,
		bilanz: BilanzScene,
		outro: OutroScene,
	},
	transitions: {
		studie: zoomThrough({strength: 0.2, blur: 3}),
		abstinenz: zoomThrough({strength: 0.16, blur: 2}),
		alkohol: zoomThrough({strength: 0.18, blur: 2}),
		cannabis: zoomThrough({strength: 0.18, blur: 2}),
		nikotin: zoomThrough({strength: 0.18, blur: 2}),
		gruende: zoomThrough({strength: 0.2, blur: 3}),
		medien: zoomThrough({strength: 0.18, blur: 2}),
		psyche: zoomThrough({strength: 0.18, blur: 2}),
		bilanz: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertMosydJugend.maxSeconds,
	edition: true,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertJugendSchema = erklaertSchema;

export const erklaertJugendDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertJugendMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(JUGEND_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertMosydJugend: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={JUGEND_EPISODE} {...props} />;
