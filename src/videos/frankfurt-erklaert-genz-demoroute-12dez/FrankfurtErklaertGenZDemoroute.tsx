import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {ROUTE_KEYWORDS, ROUTE_SCENES} from './plan';
import {AuftaktScene, EinstiegScene, OutroScene, PlatzScene, QuelleScene, Route1Scene, Route2Scene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“ (FrankfurtRedNews, produziert 10.12.2026):
 * Titelbild (Skyline, „DIE NEUE DEMOROUTE STEHT!“) → eigene Anfrage ⇄ schriftliche Auskunft der Veranstaltungsleitung → Messeturm/Festhalle/Maritim
 * mit Zeitmodulen 14:00 / ca. 14:30 → 2,5D-Stadtkarte (OSM) Route Teil 1 bis Alte Oper → Teil 2 bis Friedberger Platz + Gesamtroute →
 * Abschlusskundgebung (Programm laut Veranstalter, symbolisch) → Quelle + Dank. Alles laut Veranstaltungsleitung, keine Behördenbestätigung.
 * Audio Engine V1 (nicht sensibel: angekündigte Versammlung ohne Straftat-/Gewaltbezug; trotzdem nüchtern, keine Menschenmengen-Geräusche).
 */
export const DEMOROUTE_EPISODE: ErklaertEpisode = {
	episode: '#31',
	scenes: ROUTE_SCENES,
	keywords: ROUTE_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		auftakt: AuftaktScene,
		route1: Route1Scene,
		route2: Route2Scene,
		platz: PlatzScene,
		quelle: QuelleScene,
		outro: OutroScene,
	},
	transitions: {
		auftakt: zoomThrough({strength: 0.2, blur: 3}),
		route1: zoomThrough({strength: 0.18, blur: 2}),
		route2: zoomThrough({strength: 0.08, blur: 1}),
		platz: zoomThrough({strength: 0.18, blur: 2}),
		quelle: zoomThrough({strength: 0.16, blur: 2}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZDemoroute.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Übergänge tragen die Szenen selbst (Kartenflug, Zeitmodule, Bühnenlicht) – keine zusätzlichen Schnitt-Whooshes (8–16 Akzente)
		cuts: false,
		ambience: [{scene: 'einstieg', name: 'atmo.city', volume: 0.8}],
	},
};

export const erklaertDemorouteSchema = erklaertSchema;

export const erklaertDemorouteDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertDemorouteMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(DEMOROUTE_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZDemoroute: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={DEMOROUTE_EPISODE} {...props} />;
