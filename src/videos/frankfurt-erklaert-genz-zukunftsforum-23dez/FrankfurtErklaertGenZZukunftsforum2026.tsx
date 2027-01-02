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
import {FORUM_KEYWORDS, FORUM_SCENES} from './plan';
import {DialogScene, DokumentScene, EinstiegScene, FlutScene, FrageScene, HauptwacheScene, HilfeScene, MitspracheScene, OffenScene, OutroScene, RundeScene, ZukunftScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #42 „Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus?“ (FrankfurtRedNews, Veröffentlichung Mi 23.12.2026; Sonderausnahme:
 * Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage, `sonderausnahme` in config/videos.json). Sonderkonzept VON DER STRASSE ZUM GESPRÄCH:
 * eine Kamera durch eine Welt – Skyline → Zeil → Hauptwache → Schnitt in die Zwischenebene → Dialograum im MOMEM → Smartphone-Flut → aufgeschnittenes
 * Schulmodell → Stationen der Mitsprache → Austausch mit Grenzen → schriftlich festgehalten → 3D-Zahl 2027 am Main → Stand → Kommentarfrage.
 * Audio Engine V1 (nicht sensibel – Dialogformat; Passagen zur psychischen Gesundheit bewusst ruhig, keine Menschenmengen, kein Applaus, keine Musik).
 */
export const FORUM_EPISODE: ErklaertEpisode = {
	episode: '#42',
	scenes: FORUM_SCENES,
	keywords: FORUM_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		hauptwache: HauptwacheScene,
		runde: RundeScene,
		flut: FlutScene,
		hilfe: HilfeScene,
		mitsprache: MitspracheScene,
		dialog: DialogScene,
		dokument: DokumentScene,
		zukunft: ZukunftScene,
		offen: OffenScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		// gleiche Kamera an den Schnitten (Fahrt, Saal, Themenwelt, Main) → weiche Überblendung, sonst Zoom durch das Objekt
		hauptwache: fade(),
		runde: fade(),
		flut: fade(),
		hilfe: zoomThrough({strength: 0.14, blur: 2}),
		mitsprache: fade(),
		dialog: zoomThrough({strength: 0.14, blur: 2}),
		dokument: fade(),
		zukunft: zoomThrough({strength: 0.12, blur: 2}),
		offen: fade(),
		frage: fade(),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertGenZZukunftsforum2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'hauptwache', name: 'atmo.city', volume: 0.5},
			{scene: 'zukunft', toScene: 'frage', name: 'atmo.city', volume: 0.42},
		],
	},
};

export const erklaertZukunftsforumSchema = erklaertSchema;

export const erklaertZukunftsforumDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB: fertiger AAC-Ton ≤ −1,5 dBTP (Simulation −1,7 dBTP, −14,8 LUFS)
	voiceVolume: 0.97,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertZukunftsforumMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(FORUM_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertGenZZukunftsforum2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={FORUM_EPISODE} {...props} />;
