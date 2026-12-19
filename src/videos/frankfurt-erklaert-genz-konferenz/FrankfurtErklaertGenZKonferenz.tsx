import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {KONFERENZ_KEYWORDS, KONFERENZ_SCENES} from './plan';
import {AufbruchScene, EinstiegScene, FrankfurtScene, KarteScene, KonferenzScene, OffenScene, OutroScene, StaedteScene, StrukturScene, VergleichScene, ZeitleisteScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #26 „Gen Z regelt: Bundesweite Konferenz in Frankfurt“ (FrankfurtRedNews, produziert 04.12.2026, Recherchestand 20:50 Uhr):
 * sechs Abschnitte – angekündigte Konferenz am 05.12. in Frankfurt-Bockenheim (Skyline → symbolische Gründerzeitstraße, 3D-Kalenderkarte,
 * Deutschlandkarte „bundesweiter Austausch angekündigt“), Programm laut Ankündigung (symbolischer Konferenzsaal, „Repression“ als Begriff der
 * Initiative, Programm nicht veröffentlicht), Rückblick 20.11. (Zeitleiste, getrennte Planungen, 30 | 1.000 laut Innenministerium, nie addiert),
 * Generation Aufbruch (Selbstauskunft 18.11., keine Bestätigung der Bundesinitiative gefunden, eigene Website), veröffentlichte Städtezahl
 * 73 → 34 → 35 und Frankfurter Planungsstand (zwei Websites im Vergleich, gemeinsamer Ablauf nicht bestätigt), offene Fragen. Verlängerte
 * Sonderausgabe (Informationsteil 66,9 s nach der Begrüßung), danach Kommentarfrage + Abo-Aufruf; Timeline-Grenze 80 s (`edition`).
 */
export const KONFERENZ_EPISODE: ErklaertEpisode = {
	episode: '#26',
	scenes: KONFERENZ_SCENES,
	keywords: KONFERENZ_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		karte: KarteScene,
		konferenz: KonferenzScene,
		zeitleiste: ZeitleisteScene,
		vergleich: VergleichScene,
		aufbruch: AufbruchScene,
		struktur: StrukturScene,
		staedte: StaedteScene,
		frankfurt: FrankfurtScene,
		offen: OffenScene,
		outro: OutroScene,
	},
	transitions: {
		karte: zoomThrough({strength: 0.22, blur: 3}),
		konferenz: zoomThrough({strength: 0.2, blur: 3}),
		zeitleiste: zoomThrough({strength: 0.18, blur: 3}),
		vergleich: zoomThrough({strength: 0.16, blur: 2}),
		aufbruch: zoomThrough({strength: 0.2, blur: 3}),
		struktur: zoomThrough({strength: 0.16, blur: 2}),
		staedte: zoomThrough({strength: 0.22, blur: 3}),
		frankfurt: zoomThrough({strength: 0.2, blur: 3}),
		offen: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertGenZKonferenz.maxSeconds,
	edition: true,
	sourceLine: [...SOURCE_LINE],
};

export const erklaertKonferenzSchema = erklaertSchema;

export const erklaertKonferenzDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertKonferenzMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(KONFERENZ_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZKonferenz: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={KONFERENZ_EPISODE} {...props} />;
