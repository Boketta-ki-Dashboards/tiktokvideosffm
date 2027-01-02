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
import {WEEKEND_KEYWORDS, WEEKEND_SCENES} from './plan';
import {BuehnenScene, EinstiegScene, FazitScene, FreiScene, GutleutScene, KombiScene, KonzertScene, OutroScene, RadioScene, StadionScene, TicketsScene, ZeitenScene, ZeitenSoScene} from './scenes/Scenes';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Format B #38 „Was geht am Wochenende in Frankfurt?“ (FrankfurtRedNews, Veröffentlichung Sa 19.12.2026; Sonderausnahme: Informationsteil
 * exakt 60,00 s von a1 bis zur Kommentarfrage, `sonderausnahme` in config/videos.json). FRANKFURT WEEKEND – die Stadt nach Sonnenuntergang:
 * Titelbild über dem nächtlichen Main → Wochenendkalender SA/SO → Flug zum Deutsche Bank Park → Konzertlicht (hr3 Weihnachtssingen, rund 500
 * Musiker) → Uhr 16 → 18 Uhr → Preise laut Preisliste → Kombiticket → Gutleut (OSM) → Clubhalle mit zwei Bühnen → 19:00/19:30 → „EINTRITT FREI“
 * → radio x → Wochenende steht → Kommentarfrage → Abo-Aufruf. Freitagsspiel (18.12.) bewusst nicht enthalten (vorbei).
 * Audio Engine V1 (nicht sensibel, keine Musik-/Konzertaufnahmen, keine Menschenmengen-Geräusche).
 */
export const WEEKEND_EPISODE: ErklaertEpisode = {
	episode: '#38',
	scenes: WEEKEND_SCENES,
	keywords: WEEKEND_KEYWORDS,
	components: {
		einstieg: EinstiegScene,
		stadion: StadionScene,
		konzert: KonzertScene,
		zeiten: ZeitenScene,
		tickets: TicketsScene,
		kombi: KombiScene,
		gutleut: GutleutScene,
		buehnen: BuehnenScene,
		zeitenSo: ZeitenSoScene,
		frei: FreiScene,
		radio: RadioScene,
		fazit: FazitScene,
		outro: OutroScene,
	},
	transitions: {
		stadion: zoomThrough({strength: 0.16, blur: 2}),
		konzert: zoomThrough({strength: 0.14, blur: 2}),
		zeiten: fade(),
		tickets: zoomThrough({strength: 0.12, blur: 1}),
		kombi: fade(),
		gutleut: zoomThrough({strength: 0.16, blur: 2}),
		buehnen: zoomThrough({strength: 0.14, blur: 2}),
		zeitenSo: fade(),
		frei: zoomThrough({strength: 0.14, blur: 2}),
		radio: fade(),
		fazit: fade(),
		outro: flashCut(),
	},
	script: {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	hideEpisodeNumber: true,
	maxSeconds: videos.FrankfurtErklaertWeekend19Dez2026.maxSeconds,
	subtitleFit: true,
	sourceLine: [...SOURCE_LINE],
	audio: {
		sensitive: false,
		// Kamerafahrten tragen die Übergänge – keine zusätzlichen Schnitt-Whooshes (Ziel 8–16 Akzente je 70 s)
		cuts: false,
		ambience: [
			{scene: 'einstieg', toScene: 'stadion', name: 'atmo.city', volume: 0.6},
			{scene: 'fazit', name: 'atmo.city', volume: 0.5},
		],
	},
};

export const erklaertWeekendSchema = erklaertSchema;

export const erklaertWeekendDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const calculateErklaertWeekendMetadata: CalculateMetadataFunction<ErklaertProps> = ({props}) => {
	const timeline = erklaertTimeline(WEEKEND_EPISODE, props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

export const FrankfurtErklaertWeekend19Dez2026: React.FC<ErklaertProps> = (props) => <ErklaertFrame ep={WEEKEND_EPISODE} {...props} />;
