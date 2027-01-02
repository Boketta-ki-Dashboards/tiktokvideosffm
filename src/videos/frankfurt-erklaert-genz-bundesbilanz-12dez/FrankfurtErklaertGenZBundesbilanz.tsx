import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {BUNDESBILANZ_KEYWORDS, BUNDESBILANZ_SCENES} from './plan';
import {EinstiegScene, FazitScene, FrankfurtScene, HamburgScene, LeipzigScene, OutroScene, SuedenScene, UeberblickScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #33 „Gen Z regelt – so lief der Protesttag bundesweit wirklich ab“ (FrankfurtRedNews, Veröffentlichung So 13.12.2026,
 * verlängerte Sonderausgabe: Informationsteil 70,0 s nach der Begrüßung).
 * Eine zusammenhängende 3D-Deutschland-Stadtwelt: Titelbild über der Frankfurter Skyline → 3D-Kalender 12. → 13. Dezember → Deutschlandkarte mit
 * Polizei-Säulen (gleiche Skala) → Kartenflug Leipzig (erwartet ⇄ beim Start) → Hamburg (angemeldet ⇄ laut Polizei, nach dem Ende laut dpa,
 * andere Versammlung getrennt) → Süden + weitere Städte (Köln/Dresden ohne Zahl) → Frankfurt (zwei Versammlungen, zwei Medienfassungen, keine Summe)
 * → Deutschland-Übersicht „KEINE BELASTBARE BUNDESWEITE GESAMTZAHL“ → Abo-Aufruf.
 * Audio Engine V1, sensibel (Polizeikessel, Pyrotechnik, vorläufige Festnahmen): Riser/Menschenmengen stumm, keine tiefen Einschläge, keine Sirenen.
 */
export const BUNDESBILANZ_EPISODE: ErklaertEpisode = {
	episode: '#33',
	scenes: BUNDESBILANZ_SCENES,
	keywords: BUNDESBILANZ_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		ueberblick: UeberblickScene,
		leipzig: LeipzigScene,
		hamburg: HamburgScene,
		sueden: SuedenScene,
		frankfurt: FrankfurtScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		ueberblick: zoomThrough({strength: 0.2, blur: 3}),
		leipzig: zoomThrough({strength: 0.1, blur: 1}),
		hamburg: zoomThrough({strength: 0.1, blur: 1}),
		sueden: zoomThrough({strength: 0.1, blur: 1}),
		frankfurt: zoomThrough({strength: 0.1, blur: 1}),
		fazit: zoomThrough({strength: 0.12, blur: 1}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZBundesbilanz.maxSeconds,
	edition: true,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Die Kamerafahrten der Szenen tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.75},
			{scene: 'frankfurt', name: 'atmo.city', volume: 0.6},
		],
	},
};

export const erklaertBundesbilanzSchema = erklaertSchema;

export const erklaertBundesbilanzDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertBundesbilanzMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(BUNDESBILANZ_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZBundesbilanz: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={BUNDESBILANZ_EPISODE} {...props} />;
