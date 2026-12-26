import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {KLINIK_KEYWORDS, KLINIK_SCENES} from './plan';
import {DemografieScene, DeutschlandScene, EinstiegScene, HaltScene, JuengereScene, KennzahlScene, MethodikScene, OutroScene, PraeventionScene, SchlussScene, VerlaufScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“ (FrankfurtRedNews, produziert 08.12.2026, Recherchestand 13:20 Uhr):
 * DAK-Auswertung vom 07.12.2026 (Daten: Hessisches Statistisches Landesamt / Statistisches Bundesamt) – Titelbild mit 3D-Klinik und 586 → Rückblick
 * (≤ 6 s) → 586 Behandlungsfälle (Fälle ≠ Personen) → Verlauf 2022–2025 → Jungen/Mädchen 15–19 → 10–14 + 2×2-Tabelle → Hessen ↔ Deutschland
 * → Schulbefragung ≠ Klinikstatistik → HaLT im Nordend → Prävention 2027 → Fazit. Verlängerte Sonderausgabe (`edition`): Information ≈ 70 s.
 */
export const KLINIK_EPISODE: ErklaertEpisode = {
	episode: '#29',
	scenes: KLINIK_SCENES,
	keywords: KLINIK_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		kennzahl: KennzahlScene,
		verlauf: VerlaufScene,
		demografie: DemografieScene,
		juengere: JuengereScene,
		deutschland: DeutschlandScene,
		methodik: MethodikScene,
		halt: HaltScene,
		praevention: PraeventionScene,
		schluss: SchlussScene,
		outro: OutroScene,
	},
	transitions: {
		kennzahl: zoomThrough({strength: 0.2, blur: 3}),
		verlauf: zoomThrough({strength: 0.16, blur: 2}),
		demografie: zoomThrough({strength: 0.18, blur: 2}),
		juengere: zoomThrough({strength: 0.14, blur: 2}),
		deutschland: zoomThrough({strength: 0.18, blur: 2}),
		methodik: zoomThrough({strength: 0.18, blur: 2}),
		halt: zoomThrough({strength: 0.2, blur: 3}),
		praevention: zoomThrough({strength: 0.18, blur: 2}),
		schluss: zoomThrough({strength: 0.18, blur: 2}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertAlkoholKlinik.maxSeconds,
	edition: true,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertKlinikSchema = erklaertSchema;

export const erklaertKlinikDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertKlinikMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(KLINIK_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertAlkoholKlinik: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={KLINIK_EPISODE} {...props} />;
