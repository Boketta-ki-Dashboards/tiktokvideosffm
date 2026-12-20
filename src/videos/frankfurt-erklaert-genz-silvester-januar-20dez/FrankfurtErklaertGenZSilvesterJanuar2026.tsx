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
import {JANUAR_KEYWORDS, JANUAR_SCENES} from './plan';
import {BehoerdeScene, BundScene, EinstiegScene, FazitScene, GrenzeScene, JanuarScene, KarteScene, LokalScene, OutroScene, ZustaendigScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ (FrankfurtRedNews, Veröffentlichung So 20.12.2026; Sonderausnahme:
 * Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage, `sonderausnahme` in config/videos.json). Sonderkonzept ZWEI DATEN – DREI QUELLEN:
 * Titelbild über dem nächtlichen Main → zwei Kalenderblätter (Bernstein = lokaler Aufruf, Eisblau = Bundesinitiative) → schematischer Termineintrag →
 * VERÖFFENTLICHT ≠ FINDET STATT → Stellungnahme laut RND → Entscheidung ≠ Absage + Website-Angabe → 16. Januar → Deutschlandkarte mit Frankfurt →
 * Behördenstand (grau) → Quellencheck über der Skyline → Kommentarfrage → Abo-Aufruf. Audio Engine V1 (nicht sensibel – reine Quellenlage ohne
 * Polizei-, Demo- oder Feuerwerksbilder; keine Menschenmengen-Geräusche).
 */
export const JANUAR_EPISODE: ErklaertEpisode = {
	episode: '#39',
	scenes: JANUAR_SCENES,
	keywords: JANUAR_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		lokal: LokalScene,
		grenze: GrenzeScene,
		bund: BundScene,
		zustaendig: ZustaendigScene,
		januar: JanuarScene,
		karte: KarteScene,
		behoerde: BehoerdeScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		lokal: zoomThrough({strength: 0.16, blur: 2}),
		grenze: fade(),
		bund: zoomThrough({strength: 0.12, blur: 1}),
		zustaendig: fade(),
		januar: zoomThrough({strength: 0.14, blur: 2}),
		karte: zoomThrough({strength: 0.16, blur: 2}),
		behoerde: fade(),
		fazit: zoomThrough({strength: 0.14, blur: 2}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertGenZSilvesterJanuar2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Ebenenwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'lokal', name: 'atmo.city', volume: 0.5},
			{scene: 'fazit', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertGenZSilvesterJanuarSchema = erklaertSchema;

export const erklaertGenZSilvesterJanuarDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertGenZSilvesterJanuarMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(JANUAR_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZSilvesterJanuar2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={JANUAR_EPISODE} {...props} />;
