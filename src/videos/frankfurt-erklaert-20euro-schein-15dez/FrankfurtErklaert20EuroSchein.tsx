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
import {SCHEIN_KEYWORDS, SCHEIN_SCENES} from './plan';
import {AuswahlScene, EuropaScene, VorderseiteScene, ZeitplanScene} from './scenes/Europa';
import {EinstiegScene, EzbScene, FazitScene, OutroScene} from './scenes/Frankfurt';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“ (FrankfurtRedNews, Veröffentlichung Di 15.12.2026; Sonderausnahme:
 * Informationsteil ≈ 63,7 s nach der Begrüßung, `sonderausnahme` in config/videos.json). Sonderkonzept „From Frankfurt to Europe“:
 * Titelbild über dem Main → 3D-„20 €“ → Kamerafahrt um den EZB-Doppelturm → Match-Cut auf die offizielle Rückseite des ausgewählten
 * Gestaltungsentwurfs (unverändert, „Gestaltungsentwurf · Quelle: EZB“) → Vorderseite mit Bienenfressern, eigene Flusswelt (Illustration),
 * Motto → Auswahlverfahren (10 Vorschläge, fast 10 Mio. Antworten ≠ Abstimmung, Rat der EZB, Entwurf H) → Europakarte und alle sechs
 * Rückseiten im gleichen Maßstab → 3D-Zeitachse bis „voraussichtlich Anfang der 2030er“, bisherige Scheine behalten ihren Wert →
 * Kommentarfrage → Abo-Aufruf. Audio Engine V1, nicht sensibel, elegante Akzente, kein Alarm-Look.
 */
export const SCHEIN_EPISODE: ErklaertEpisode = {
	episode: '#35',
	scenes: SCHEIN_SCENES,
	keywords: SCHEIN_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		ezb: EzbScene,
		vorderseite: VorderseiteScene,
		auswahl: AuswahlScene,
		europa: EuropaScene,
		zeitplan: ZeitplanScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		ezb: fade(),
		vorderseite: fade(),
		auswahl: zoomThrough({strength: 0.16, blur: 2}),
		europa: zoomThrough({strength: 0.14, blur: 2}),
		zeitplan: zoomThrough({strength: 0.12, blur: 2}),
		fazit: zoomThrough({strength: 0.12, blur: 1}),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	maxSeconds: videos.FrankfurtErklaert20EuroSchein.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'ezb', name: 'atmo.city', volume: 0.6},
			{scene: 'fazit', name: 'atmo.city', volume: 0.5},
		],
	},
};

export const erklaert20EuroSchema = erklaertSchema;

export const erklaert20EuroDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaert20EuroMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(SCHEIN_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaert20EuroSchein: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={SCHEIN_EPISODE} {...props} />;
