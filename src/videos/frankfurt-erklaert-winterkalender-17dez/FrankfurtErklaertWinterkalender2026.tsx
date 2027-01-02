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
import {WINTER_KEYWORDS, WINTER_SCENES} from './plan';
import {DffScene, EinstiegScene, FazitScene, GelaeutScene, HoerorteScene, KirchenScene, MarktScene, MuseumScene, OutroScene, WinterlichterScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #37 „Frankfurts Winterkalender 2026 – Was du in den letzten zwei Wochen 2026 noch in Frankfurt machen solltest“
 * (FrankfurtRedNews, Veröffentlichung Do 17.12.2026; Sonderausnahme: Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage,
 * `sonderausnahme` in config/videos.json). Reise durch einen räumlichen Kalender: Titelbild über dem winterlichen Main → Mainkai mit
 * Weihnachtsmarkt (bis 22.12.) → Adventskalender am Historischen Museum (17:05–21:05) → Großes Stadtgeläute 24.12. (Uhr, Kirchenkarte,
 * Paulskirche → Kaiserdom, zwei mögliche Hörorte) → DFF am Museumsufer (25./26.12.) → Winterlichter im Palmengarten (Besuchstipp 27.–30.12.)
 * → Kalender komplett → Kommentarfrage → Abo-Aufruf. Audio Engine V1 (nicht sensibel, keine Glocken-Aufnahme: kein lizenzierter
 * Glockenklang in der Bibliothek → bewusst kein vorgetäuschter Originalton).
 */
export const WINTER_EPISODE: ErklaertEpisode = {
	episode: '#37',
	scenes: WINTER_SCENES,
	keywords: WINTER_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		markt: MarktScene,
		museum: MuseumScene,
		gelaeut: GelaeutScene,
		kirchen: KirchenScene,
		hoerorte: HoerorteScene,
		dff: DffScene,
		winterlichter: WinterlichterScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		markt: zoomThrough({strength: 0.16, blur: 2}),
		museum: zoomThrough({strength: 0.12, blur: 2}),
		gelaeut: fade(),
		kirchen: zoomThrough({strength: 0.12, blur: 1}),
		hoerorte: fade(),
		dff: zoomThrough({strength: 0.14, blur: 2}),
		winterlichter: zoomThrough({strength: 0.14, blur: 2}),
		fazit: fade(),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertWinterkalender2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'markt', name: 'atmo.city', volume: 0.6},
			{scene: 'fazit', name: 'atmo.city', volume: 0.5},
		],
	},
};

export const erklaertWinterkalenderSchema = erklaertSchema;

export const erklaertWinterkalenderDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertWinterkalenderMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(WINTER_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertWinterkalender2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={WINTER_EPISODE} {...props} />;
