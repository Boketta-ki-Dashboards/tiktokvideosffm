import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {RUECKGANG_KEYWORDS, RUECKGANG_SCENES} from './plan';
import {BilderScene, EinstiegScene, FazitScene, FrankfurtScene, OrganisationScene, OutroScene, SicherheitScene, StaedteScene, WetterScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #34 „Gen Z regelt – warum kommen immer weniger Menschen?“ (FrankfurtRedNews, Veröffentlichung Mo 14.12.2026,
 * lange Sonderausgabe: Informationsteil 76,0 s nach der Begrüßung, `sonderausgabeLang` in config/videos.json).
 * Eine zusammenhängende 3D-Analysewelt „Protest-Zeitachse – von Halloween bis Dezember“: Titelbild über der Skyline → 8.000 an Halloween →
 * Daten-Raum mit drei Frankfurter Protesttagen (gleiche Skala, getrennte Versammlungen, keine Verlaufslinie, nicht addierbar) →
 * Deutschland-Platte: Leipzig (drei Polizeizahlen, −67 % als eigene Rechnung) und München (kein Prozentwert) → Medienwelt
 * (Demo ≠ Ausschreitungen, Einschätzung Zick) → Organisationsnetz (getrennte Planungen, Kolleck, Themenbreite ↔ Fridays for Future) →
 * zwei gleichwertige Perspektiven zur Polizei (Hamburg) → Dauerregen am 20.11. → fünf gleichrangige Gründe, „nicht belegt“,
 * „weniger Demonstrierende ≠ weniger Sorgen“ → Kommentarfrage → Abo-Aufruf.
 * Audio Engine V1, sensibel (Ausschreitungen, Polizeimaßnahmen): Riser/Menschenmengen stumm, keine tiefen Einschläge, keine Sirenen.
 */
export const RUECKGANG_EPISODE: ErklaertEpisode = {
	episode: '#34',
	scenes: RUECKGANG_SCENES,
	keywords: RUECKGANG_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		frankfurt: FrankfurtScene,
		staedte: StaedteScene,
		bilder: BilderScene,
		organisation: OrganisationScene,
		sicherheit: SicherheitScene,
		wetter: WetterScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		frankfurt: zoomThrough({strength: 0.2, blur: 3}),
		staedte: zoomThrough({strength: 0.14, blur: 2}),
		bilder: zoomThrough({strength: 0.12, blur: 2}),
		organisation: zoomThrough({strength: 0.12, blur: 2}),
		sicherheit: zoomThrough({strength: 0.1, blur: 1}),
		wetter: zoomThrough({strength: 0.1, blur: 1}),
		fazit: zoomThrough({strength: 0.12, blur: 1}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZRueckgang.maxSeconds,
	edition: 'lang',
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.75},
			{scene: 'wetter', toScene: 'fazit', name: 'atmo.city', volume: 0.55},
		],
	},
};

export const erklaertRueckgangSchema = erklaertSchema;

export const erklaertRueckgangDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertRueckgangMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(RUECKGANG_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZRueckgang: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={RUECKGANG_EPISODE} {...props} />;
