import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {fade} from '@remotion/transitions/fade';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {FONDS_KEYWORDS, FONDS_SCENES} from './plan';
import {AusblickScene, BrueckeScene, EinstiegScene, FondsScene, FrageScene, GeldScene, HiphopScene, IdeenScene, KinoScene, LadenScene, OffenScene, OutroScene, PlatzScene, SaftScene, SechsScene, WerkstattScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #45 „Ein Kino in der Alten Brücke? – Innenstadtfonds MITTE gemeinsam gestalten“ (FrankfurtRedNews, Sa 26.12.2026; Sonderausnahme:
 * Informationsteil exakt 60,00 s von a1 bis zur Kommentarfrage). Frankfurt World 2.0 an der Alten Brücke und im Outro; der Kinoraum liegt mit derselben Kamera
 * im projizierten Schnitt durch den Brückenpfeiler. Innenstadtmodell aus den amtlichen Gebäudedaten der Welt, übrige Schauplätze als lokale 3D-Räume
 * (Renderer aus #44). Übergänge nur als `fade()`; Main → Schnitt → Leinwand ist EINE Kamerafahrt. Audio Engine V1, nicht sensibel.
 */
export const FONDS_EPISODE: ErklaertEpisode = {
	episode: '#45',
	scenes: FONDS_SCENES,
	keywords: FONDS_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		sechs: SechsScene,
		platz: PlatzScene,
		fonds: FondsScene,
		ideen: IdeenScene,
		geld: GeldScene,
		hiphop: HiphopScene,
		saft: SaftScene,
		bruecke: BrueckeScene,
		kino: KinoScene,
		laden: LadenScene,
		werkstatt: WerkstattScene,
		ausblick: AusblickScene,
		offen: OffenScene,
		frage: FrageScene,
		outro: OutroScene,
	},
	transitions: {
		sechs: fade(),
		platz: fade(),
		fonds: fade(),
		ideen: fade(),
		geld: fade(),
		hiphop: fade(),
		saft: fade(),
		bruecke: fade(),
		kino: fade(),
		laden: fade(),
		werkstatt: fade(),
		ausblick: fade(),
		offen: fade(),
		frage: fade(),
		outro: fade(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertInnenstadtfonds2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten und Modellwechsel tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', name: 'atmo.city', volume: 0.5},
			{scene: 'platz', name: 'atmo.city', volume: 0.45},
			{scene: 'hiphop', toScene: 'bruecke', name: 'atmo.city', volume: 0.45},
			{scene: 'kino', name: 'atmo.room', volume: 0.6},
			{scene: 'laden', toScene: 'werkstatt', name: 'atmo.room', volume: 0.45},
			{scene: 'frage', toScene: 'outro', name: 'atmo.city', volume: 0.45},
		],
	},
};

export const erklaertFondsSchema = erklaertSchema;

export const erklaertFondsDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	// Gesamtpegel −0,26 dB wie #42: fertiger AAC-Ton ≤ −1,5 dBTP
	voiceVolume: 0.95,
	sfxVolume: 0.97,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertFondsMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(FONDS_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertInnenstadtfonds2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={FONDS_EPISODE} {...props} />;
