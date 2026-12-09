import React from 'react';
import type {CalculateMetadataFunction} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import videos from '../../../config/videos.json';
import {SOURCE_LINE} from './content';
import {ZEIL_KEYWORDS, ZEIL_SCENES} from './plan';
import {EinstiegScene, KalenderScene, MeldungScene, OffenScene, OutroScene, PolitikScene, RechtsebenenScene, VorwuerfeScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #30 „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben – was wird aus dem Strafverfahren?“ (FrankfurtRedNews, produziert 09.12.2026):
 * Titelbild in der Zeil-Welt → Skyline → Zeil (Schlagzeile + Frage) → Kalenderchronik 04.12. (Vollzug) → 07.12. (Meldung) → damalige
 * Tatvorwürfe (Verdacht) → Meldung 09.12. „Ermittlungen eingestellt“ laut Wiesbadener Kurier unter Berufung auf die Staatsanwaltschaft →
 * zwei Rechtsebenen (Aufenthaltsrecht | Strafverfahren, § 154b Abs. 3 StPO „kann“) → Innenministerium | Flüchtlingsrat (gleichwertig) →
 * Statusübersicht vor der Skyline. Information 60,0 s nach der Begrüßung. Erste Folge mit Audio Engine V1 (sensibel: Abschiebung, Strafverfahren).
 */
export const ZEIL_EPISODE: ErklaertEpisode = {
	episode: '#30',
	scenes: ZEIL_SCENES,
	keywords: ZEIL_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		kalender: KalenderScene,
		vorwuerfe: VorwuerfeScene,
		meldung: MeldungScene,
		rechtsebenen: RechtsebenenScene,
		politik: PolitikScene,
		offen: OffenScene,
		outro: OutroScene,
	},
	transitions: {
		kalender: zoomThrough({strength: 0.2, blur: 3}),
		vorwuerfe: zoomThrough({strength: 0.18, blur: 2}),
		meldung: zoomThrough({strength: 0.18, blur: 2}),
		rechtsebenen: zoomThrough({strength: 0.16, blur: 2}),
		politik: zoomThrough({strength: 0.16, blur: 2}),
		offen: zoomThrough({strength: 0.2, blur: 3}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaertAbschiebungZeil.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: true,
		// Übergänge tragen die Szenen selbst (Kamera-Whoosh, Kalenderblatt, Dokument) – keine zusätzlichen Schnitt-Whooshes (sensibles Thema, 8–16 Akzente)
		cuts: false,
		ambience: [{scene: 'einstieg', name: 'atmo.city', volume: 0.8}],
	},
};

export const erklaertZeilSchema = erklaertSchema;

export const erklaertZeilDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertZeilMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(ZEIL_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertAbschiebungZeil: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={ZEIL_EPISODE} {...props} />;
