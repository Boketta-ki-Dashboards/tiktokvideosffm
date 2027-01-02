import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {HALLO_KEYWORDS, HALLO_SCENES} from './plan';
import {ChronikScene, EinstiegScene, FondsScene, FrageScene, FristScene, KarteScene, OutroScene, RechtScene, SchadenScene, UnterlagenScene, VerteilerScene, VorwurfScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #43 „Halloween-Update: zweiter Tatverdächtiger abgeschoben und bis zu 600.000 Euro für Geschäfte“ (FrankfurtRedNews, Do 24.12.2026;
 * Sonderausnahme: Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage). Erste reguläre Folge mit FRANKFURT WORLD 2.0 und CINEMATIC CAMERA
 * ENGINE 2.0: Main → Innenstadt → Zeil (eine Fahrt über zwei Szenen) → Karte → Vorwürfe → zwei Rechtsebenen (eine Fahrt) → Ladenzeile → Reparaturmodell →
 * Unterlagen → Kalender → Infoverteiler (eine Fahrt) → Zeil → Skyline (eine Fahrt über Kommentarfrage und Outro). Überblendungen nur als `fade()`:
 * gleiche Kamera auf beiden Seiten, kein zusätzlicher Zoom. Audio Engine V1 im sensiblen Modus (Abschiebung, Tatvorwürfe).
 */
export const HALLO_EPISODE: ErklaertEpisode = {
	episode: '#43',
	scenes: HALLO_SCENES,
	keywords: HALLO_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		chronik: ChronikScene,
		karte: KarteScene,
		vorwurf: VorwurfScene,
		recht: RechtScene,
		fonds: FondsScene,
		schaden: SchadenScene,
		unterlagen: UnterlagenScene,
		frist: FristScene,
		verteiler: VerteilerScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		chronik: fade(),
		karte: fade(),
		vorwurf: fade(),
		recht: fade(),
		fonds: fade(),
		schaden: fade(),
		unterlagen: fade(),
		frist: fade(),
		verteiler: fade(),
		frage: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertHalloweenUpdate2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'chronik', name: 'atmo.city', volume: 0.5},
			{scene: 'fonds', name: 'atmo.city', volume: 0.5},
			{scene: 'frage', toScene: 'outro', name: 'atmo.city', volume: 0.4},
		],
	},
};

export const erklaertHalloweenSchema = erklaertSchema;

export const erklaertHalloweenDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB wie #42: fertiger AAC-Ton ≤ −1,5 dBTP
	voiceVolume: 0.97,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertHalloweenMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(HALLO_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertHalloweenUpdate2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={HALLO_EPISODE} {...props} />;
