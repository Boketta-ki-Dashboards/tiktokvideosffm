import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {BILANZ_KEYWORDS, BILANZ_SCENES} from './plan';
import {EinstiegScene, ErwartungScene, FazitScene, LfvScene, OutroScene, PolizeiScene, StadtScene, VerlaufScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #32 „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“ (FrankfurtRedNews, Veröffentlichung Sa 12.12.2026, Fassung 'heute'):
 * Titelbild über der Main-Skyline am Winterabend → Flug über den Main, 3D-Tageskalender (12. Dezember: HEUTE → BILANZ NOCH OFFEN) → Daten-Raum mit zwei Plattformen
 * (500 / 300 erwartet, Summe 800 = Erwartung) → Behörden-Ebenen über der 3D-Hessen-Platte (Einschätzung des Verfassungsschutzes vom 11.12.)
 * → Erwartung ⇄ tatsächlich (gleiche Skala, offen ≠ 0, Online-Ankündigung ≠ Teilnahme) → Polizei-Ebene + Auflagen Versammlung 2 → Weihnachtsmarkt am Mainkai,
 * Verkehrshinweis, kostenloser Nahverkehr → Übersicht zum Stand → Kommentarfrage + Abo-Aufruf.
 * Audio Engine V1 (nicht sensibel, solange keine Straftaten/Verletzten berichtet sind: angemeldete Versammlungen und Behördenangaben; trotzdem
 * nüchtern – keine Sirenen, keine Menschenmengen, keine tiefen Einschläge).
 */
export const BILANZ_EPISODE: ErklaertEpisode = {
	episode: '#32',
	scenes: BILANZ_SCENES,
	keywords: BILANZ_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		erwartung: ErwartungScene,
		lfv: LfvScene,
		verlauf: VerlaufScene,
		polizei: PolizeiScene,
		stadt: StadtScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		erwartung: zoomThrough({strength: 0.22, blur: 3}),
		lfv: zoomThrough({strength: 0.18, blur: 2}),
		verlauf: zoomThrough({strength: 0.16, blur: 2}),
		polizei: zoomThrough({strength: 0.12, blur: 1}),
		stadt: zoomThrough({strength: 0.2, blur: 3}),
		fazit: zoomThrough({strength: 0.1, blur: 1}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZBehoerdenbilanz.maxSeconds,
	edition: true,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Übergänge tragen die Szenen selbst (Kamerafahrten, Kalender, Plattformen) – keine zusätzlichen Schnitt-Whooshes (8–16 Akzente)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.8},
			{scene: 'stadt', toScene: 'fazit', name: 'atmo.city', volume: 0.7},
		],
	},
};

export const erklaertBehoerdenbilanzSchema = erklaertSchema;

export const erklaertBehoerdenbilanzDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertBehoerdenbilanzMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(BILANZ_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZBehoerdenbilanz: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={BILANZ_EPISODE} {...props} />;
