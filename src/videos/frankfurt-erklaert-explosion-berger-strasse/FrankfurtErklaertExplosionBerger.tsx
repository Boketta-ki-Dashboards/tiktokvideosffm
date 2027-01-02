import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {EXPLOSION_KEYWORDS, EXPLOSION_SCENES} from './plan';
import {EinstiegScene, ImkScene, LokalScene, NovemberScene, OffenScene, OutroScene, PraeventionScene, SeptemberScene, StatistikScene, VaasScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #25 „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (FrankfurtRedNews, produziert 03.12.2026, Recherchestand 16:30 Uhr):
 * sechs Abschnitte – aktuelle Explosion (Skyline → Nordend-Straße → abstrakte Gastronomie-Front, Status laut Polizei), Vorgeschichte September
 * (Rhein-Main-Karte, Kalender, 5 Fälle, 2 Festnahmen – HISTORISCH), November (Zeitleiste, 17 / 20 Jahre, U-Haft – Meldestand 19.11.),
 * Violence as a Service (Ermittlungsansatz, Auftraggeber/Angeworbene, Risiken, Hilfe), Statistik Hessen 117 · 31 · 65 (nie addiert) +
 * Innenministerkonferenz Hamburg (Vorschläge ≠ Beschlüsse, bestehende Maßnahmen getrennt), BESTÄTIGT / NOCH OFFEN. Verlängerte Sonderausgabe
 * (Informationsteil 70,0 s nach der Begrüßung), danach Kommentarfrage + Abo-Aufruf; Timeline-Grenze 80 s (`edition`).
 */
export const EXPLOSION_EPISODE: ErklaertEpisode = {
	episode: '#25',
	scenes: EXPLOSION_SCENES,
	keywords: EXPLOSION_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		lokal: LokalScene,
		september: SeptemberScene,
		november: NovemberScene,
		vaas: VaasScene,
		praevention: PraeventionScene,
		statistik: StatistikScene,
		imk: ImkScene,
		offen: OffenScene,
		outro: OutroScene,
	},
	transitions: {
		lokal: zoomThrough({strength: 0.2, blur: 3}),
		september: zoomThrough({strength: 0.22, blur: 3}),
		november: zoomThrough({strength: 0.18, blur: 3}),
		vaas: zoomThrough({strength: 0.2, blur: 3}),
		praevention: zoomThrough({strength: 0.16, blur: 2}),
		statistik: zoomThrough({strength: 0.2, blur: 3}),
		imk: zoomThrough({strength: 0.2, blur: 3}),
		offen: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertExplosionBerger.maxSeconds,
	edition: true,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertExplosionSchema = erklaertSchema;

export const erklaertExplosionDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertExplosionMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(EXPLOSION_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertExplosionBerger: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={EXPLOSION_EPISODE} {...props} />;
