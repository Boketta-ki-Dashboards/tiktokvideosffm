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
import {SILVESTER_KEYWORDS, SILVESTER_SCENES} from './plan';
import {EinstiegScene, FazitScene, OutroScene, RueckblickScene, StatusScene, UhrScene, VerbotScene, WebsiteScene, ZeitachseScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #36 „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“ (FrankfurtRedNews, Veröffentlichung Mi 16.12.2026; Sonderausnahme:
 * Informationsteil ≈ 60 s nach der Begrüßung, `sonderausnahme` in config/videos.json). Sonderkonzept „Frankfurt – Countdown ins Ungewisse“:
 * Titelbild über dem winterlichen Main → 3D-„31.12.“ → räumliche Nachrichten-Zeitachse (07./13./14./15.12.) → Veranstalterangaben ⇄
 * Aktionsseite „Datum folgt“ (≠ Absage) → Rückblick 12.12. (Erwartung ≠ Zählung, Medienangaben nicht addierbar) → Status: offen, keine
 * öffentliche Bestätigung gefunden (≠ nicht angemeldet) → DAVON UNABHÄNGIG: Feuerwerksverbot (Zonenkarte, Uhr 20 → 6 Uhr) → Abschluss.
 * Audio Engine V1, sensibel (Protest/Feuerwerk: keine Riser, keine Explosionen), kein Countdown zur Demo, kein roter Alarm-Look.
 */
export const GENZ_SILVESTER_EPISODE: ErklaertEpisode = {
	episode: '#36',
	scenes: SILVESTER_SCENES,
	keywords: SILVESTER_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		zeitachse: ZeitachseScene,
		website: WebsiteScene,
		rueckblick: RueckblickScene,
		status: StatusScene,
		verbot: VerbotScene,
		uhr: UhrScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		zeitachse: zoomThrough({strength: 0.14, blur: 2}),
		website: zoomThrough({strength: 0.12, blur: 2}),
		rueckblick: fade(),
		status: zoomThrough({strength: 0.12, blur: 1}),
		verbot: fade(),
		uhr: zoomThrough({strength: 0.12, blur: 1}),
		fazit: fade(),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZSilvester2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Kamerafahrten tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.6},
			{scene: 'fazit', name: 'atmo.city', volume: 0.5},
		],
	},
};

export const erklaertGenZSilvesterSchema = erklaertSchema;

export const erklaertGenZSilvesterDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertGenZSilvesterMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(GENZ_SILVESTER_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZSilvester2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={GENZ_SILVESTER_EPISODE} {...props} />;
