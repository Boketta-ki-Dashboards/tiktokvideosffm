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
import {SMART_KEYWORDS, SMART_SCENES} from './plan';
import {DanachScene, DatenScene, EinstiegScene, FrageScene, OffenScene, OutroScene, ProzessScene, RiedbergScene, SchulenScene, StartScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #40 „Schüler planen Frankfurts Zukunft“ (FrankfurtRedNews, Veröffentlichung Mo 21.12.2026; Sonderausnahme: Informationsteil exakt
 * 60,00 s von a1 bis zur Kommentarfrage, `sonderausnahme` in config/videos.json). Sonderkonzept STADTLABOR – VOM KLASSENZIMMER ZUR
 * STADTENTWICKLUNG: Titelbild (Daten → Handy → Stadt) über der Skyline → Clip fertig – und dann? → Zeitplan → Stadtdaten-Ebenen über der
 * 2,5D-Stadtkarte → Flug zum Riedberg (Beispiel Stadtwald) → Arbeitsweise bis zum Kurzvideo → vier vorgesehene Schulen auf der Karte →
 * Rückkopplung an die Stadt und symbolische Diskussionsrunde → Kette mit offener Umsetzung → Kommentarfrage → Abo-Aufruf.
 * Audio Engine V1 (nicht sensibel – angekündigtes Bildungsprojekt, keine Polizei-, Demo- oder Unfallbilder).
 */
export const SMART_EPISODE: ErklaertEpisode = {
	episode: '#40',
	scenes: SMART_SCENES,
	keywords: SMART_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		start: StartScene,
		daten: DatenScene,
		riedberg: RiedbergScene,
		prozess: ProzessScene,
		schulen: SchulenScene,
		danach: DanachScene,
		offen: OffenScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		start: zoomThrough({strength: 0.14, blur: 2}),
		daten: zoomThrough({strength: 0.16, blur: 2}),
		riedberg: fade(),
		prozess: zoomThrough({strength: 0.14, blur: 2}),
		schulen: zoomThrough({strength: 0.16, blur: 2}),
		danach: zoomThrough({strength: 0.12, blur: 1}),
		offen: fade(),
		frage: zoomThrough({strength: 0.14, blur: 2}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertSchuelerSmartCity2027.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Ebenenwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'start', name: 'atmo.city', volume: 0.5},
			{scene: 'frage', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertSchuelerSmartCitySchema = erklaertSchema;

export const erklaertSchuelerSmartCityDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertSchuelerSmartCityMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(SMART_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertSchuelerSmartCity2027: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={SMART_EPISODE} {...props} />;
