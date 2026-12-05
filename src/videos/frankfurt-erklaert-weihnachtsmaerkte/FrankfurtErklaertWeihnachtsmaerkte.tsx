import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {XMAS_KEYWORDS, XMAS_SCENES} from './plan';
import {CityAlmScene, FamilieScene, GoetheScene, HoechstScene, KlassikScene, LichtScene, MarktScene, OutroScene, StegScene, ThemaScene, UebersichtScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #21 „Frankfurt hat mehr Weihnachtsmärkte, als du denkst!“ – FrankfurtRedNews · Christmas Edition (produziert 28.11.2026, 1. Advent):
 * neue Weihnachtsbeleuchtung (über 1.300 Sterne, Zeil/Freßgass seit 25.11., Neue Altstadt ab 1.12.) auf der nächtlichen 2,5D-Innenstadt,
 * großer Weihnachtsmarkt mit Baum „Nikolaus“, Familienangebote (Kinder-Weihnachtsmarkt, Adventskalender, Gutscheine), Kartenreise über die
 * 2,5D-Frankfurt-Karte zu Höchst, Goetheturm, CityAlm, main Weihnachtszauber und Klassikstadt, sachliche Themenkarte (Highnachtsmarkt),
 * Übersicht mit Öffnungszeiten des Hauptmarkts, Outro mit Kommentarfrage. Informationsteil ≈ 68 s nach der Begrüßung (nur diese Folge,
 * `sonderausgabe`), eigenes Weihnachts-Musikbett (selbst komponiert).
 */
export const XMAS_EPISODE: ErklaertEpisode = {
	episode: '#21',
	scenes: XMAS_SCENES,
	keywords: XMAS_KEYWORDS,
	components: {
		licht: LichtScene,
		markt: MarktScene,
		familie: FamilieScene,
		hoechst: HoechstScene,
		goethe: GoetheScene,
		cityalm: CityAlmScene,
		steg: StegScene,
		klassik: KlassikScene,
		thema: ThemaScene,
		uebersicht: UebersichtScene,
		outro: OutroScene,
	},
	transitions: {
		markt: zoomThrough({strength: 0.25, blur: 3}),
		familie: zoomThrough({strength: 0.2, blur: 3}),
		hoechst: zoomThrough({strength: 0.2, blur: 3}),
		goethe: zoomThrough({strength: 0.2, blur: 3}),
		cityalm: zoomThrough({strength: 0.2, blur: 3}),
		steg: zoomThrough({strength: 0.2, blur: 3}),
		klassik: zoomThrough({strength: 0.2, blur: 3}),
		thema: zoomThrough({strength: 0.15, blur: 3}),
		uebersicht: zoomThrough({strength: 0.25, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertWeihnachtsmaerkte.maxSeconds,
	sourceLine: [...SOURCE_LINE],
	musicSrc: 'music/christmas-bed.mp3',
};

export const erklaertXmasSchema = erklaertSchema;

export const erklaertXmasDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertXmasMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(XMAS_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertWeihnachtsmaerkte: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={XMAS_EPISODE} {...props} />;
