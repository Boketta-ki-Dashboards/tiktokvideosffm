import React from 'react';
import {AbsoluteFill, type CalculateMetadataFunction, useCurrentFrame, interpolate} from 'remotion';
import {flashCut, zoomThrough} from '../../components/transitions/presentations';
import {Sfx, SfxMute} from '../../components/audio/Sfx';
import {type ErklaertEpisode, ErklaertFrame, type ErklaertProps, erklaertSchema, erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import type {AudioEngine} from '../../lib/audio-engine';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {ensureFontsLoaded} from '../../theme/fonts';
import {COLORS, FONTS, VIDEO} from '../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../frankfurt-2026-10-31/cues';
import {SOURCE_LINE} from '../frankfurt-erklaert-alkohol-klinikfaelle/content';
import {KLINIK_KEYWORDS} from '../frankfurt-erklaert-alkohol-klinikfaelle/plan';
import {DeutschlandScene, EinstiegScene, OutroScene, VerlaufScene} from '../frankfurt-erklaert-alkohol-klinikfaelle/scenes/Scenes';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

/**
 * Audio-Demo der FrankfurtRedNews Audio Engine V1 (≈ 26 s, NICHT zur Veröffentlichung): typische Animationen aus Folge #29 –
 * Schlagzeile/Titelbild → Diagramm mit Statistik → Kartenzoom Hessen → Deutschland → Outro mit Abo-Aufruf, verbunden durch
 * Szenenübergänge. Sprachspur = Ausschnitte der bereits erzeugten Adam-Spur von #29 (scripts/audio/build-demo-voice.mjs,
 * kein ElevenLabs-Aufruf).
 *
 * - `AudioDemo-Legacy`: exakt der bisherige Klang (Szenen-Effekte aus #29 + Whoosh an jedem Schnitt).
 * - `AudioDemo-V1`: dieselben Bilder; die #29-Effekte sind stumm geschaltet (`SfxMute`), stattdessen das V1-Sounddesign
 *   unten (`*V1Sfx`): wenige bewusste Akzente an denselben Wort-Cues, ausgedünnte Schnitt-Akzente, Marken-Akzente, Atmo.
 */
const DEMO_SCENES = [
	{id: 'einstieg', segmentIds: ['hook1', 'r1', 'r2'], minSeconds: 1},
	{id: 'verlauf', segmentIds: ['h2'], transitionInFrames: 8},
	{id: 'deutschland', segmentIds: ['d1', 'd2'], transitionInFrames: 8},
	{id: 'outro', segmentIds: ['cta'], transitionInFrames: 8},
];

/* ---------------------------------------------------------------- V1-Sounddesign (Storyboard: Akzente an denselben Cues wie die Animation) */

/** Titelbild verwandelt sich (Marken-Akzent) → „Krankenhausfälle wieder“ (Hessen leuchtet auf). */
const EinstiegV1Sfx: React.FC<SceneProps> = ({cues}) => {
	const r1 = cue(cues, 'r1', 36);
	const r2 = cue(cues, 'r2', 128);
	const morphAt = r1.from - 4;
	const atHessen = wordFrame(cues, 'Hessen', r2.from + 10) - 3;
	return (
		<>
			<Sfx name="brand" variant="intro" at={morphAt} />
			<Sfx name="map" variant="marker" at={atHessen} />
		</>
	);
};

/** Säulen wachsen (Gipfel = letzte Säule erreicht ihren Wert), „+10,8 %“ rastet ein, Vergleichslinie 2022. */
const VerlaufV1Sfx: React.FC<SceneProps> = ({cues}) => {
	const atProz = Math.max(16, wordFrame(cues, 'Prozent', 30) - 4);
	const atWeniger = Math.max(atProz + 10, wordFrame(cues, 'weniger', 80) - 4);
	return (
		<>
			<Sfx name="data" variant="rise" at={10 + 16} />
			<Sfx name="impact" variant="statistic" at={atProz} />
			<Sfx name="data" variant="compare" at={atWeniger} />
		</>
	);
};

/** Kartenflug Hessen → Deutschland (Gipfel in der Mitte der Fahrt), Kennzahl 9.438, Vergleich „stärker“. */
const DeutschlandV1Sfx: React.FC<SceneProps> = ({cues}) => {
	const d2 = cue(cues, 'd2', 160);
	const atBund = Math.max(14, wordFrame(cues, 'Bundesweit', 4) - 2);
	const at9438 = Math.max(atBund + 8, wordFrame(cues, '9.438', 40) - 3);
	const atPlus = Math.max(at9438 + 6, wordFrame(cues, 'plus', 80) - 3);
	const atStaerker = Math.max(d2.from, wordFrame(cues, 'stärker', d2.from + 40) - 4);
	const zoomStart = Math.max(16, atBund);
	return (
		<>
			<Sfx name="map" variant="zoom" at={zoomStart + 17} />
			<Sfx name="impact" variant="statistic" at={at9438} />
			<Sfx name="data" variant="number" at={atPlus} />
			<Sfx name="data" variant="compare" at={atStaerker} />
		</>
	);
};

/** Kommentarfrage erscheint (leise), Abo-Aufruf: Marken-Akzente setzt der Rahmen (Outro-Schnitt, Wort „FrankfurtRedNews“). */
const OutroV1Sfx: React.FC<SceneProps> = ({cues}) => {
	const c = cue(cues, 'cta', 0);
	return <Sfx name="paper" variant="move" at={Math.max(2, c.from - 2)} />;
};

const withEngine = (Scene: React.FC<SceneProps>, V1: React.FC<SceneProps>, engine: AudioEngine): React.FC<SceneProps> => {
	if (engine === 'legacy') {
		return Scene;
	}

	const Wrapped: React.FC<SceneProps> = (props) => (
		<>
			<SfxMute>
				<Scene {...props} />
			</SfxMute>
			<V1 {...props} />
		</>
	);
	return Wrapped;
};

const segmentIds = new Set(DEMO_SCENES.flatMap((s) => s.segmentIds));

export const audioDemoEpisode = (engine: AudioEngine): ErklaertEpisode => ({
	episode: 'DEMO',
	scenes: DEMO_SCENES,
	keywords: {
		einstieg: KLINIK_KEYWORDS.einstieg,
		verlauf: KLINIK_KEYWORDS.verlauf,
		deutschland: KLINIK_KEYWORDS.deutschland,
		outro: KLINIK_KEYWORDS.outro,
	},
	components: {
		einstieg: withEngine(EinstiegScene, EinstiegV1Sfx, engine),
		verlauf: withEngine(VerlaufScene, VerlaufV1Sfx, engine),
		deutschland: withEngine(DeutschlandScene, DeutschlandV1Sfx, engine),
		outro: withEngine(OutroScene, OutroV1Sfx, engine),
	},
	transitions: {
		verlauf: zoomThrough({strength: 0.16, blur: 2}),
		deutschland: zoomThrough({strength: 0.18, blur: 2}),
		outro: flashCut(),
	},
	script: {tailMs: 900},
	badgeFrom: 48,
	badgePlacement: 'top-right',
	subtitleFit: true,
	sourceLine: SOURCE_LINE.filter((s) => segmentIds.has(s.from)).map((s) => ({...s})),
	audio:
		engine === 'legacy'
			? {engine: 'legacy'}
			: {
					engine: 'v1',
					// Marken-Akzent setzt die Einstiegsszene selbst (an der Verwandlung des Titelbilds); Abo-Akzent auf den Knopfdruck
					brand: {intro: false, outro: true, follow: 'FrankfurtRedNews'},
					ambience: [{scene: 'einstieg', name: 'atmo.city', volume: 1}],
				},
});

export const audioDemoDefaultProps: ErklaertProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

export const audioDemoSchema = erklaertSchema;

const metadata =
	(engine: AudioEngine): CalculateMetadataFunction<ErklaertProps> =>
	({props}) => {
		const timeline = erklaertTimeline(audioDemoEpisode(engine), props.voiceover, VIDEO.fps);
		return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
	};

export const calculateAudioDemoLegacyMetadata = metadata('legacy');
export const calculateAudioDemoV1Metadata = metadata('v1');

/** Kennzeichnung im Bild (gleiche Position in beiden Fassungen, nur der Text unterscheidet sich). */
const DemoLabel: React.FC<{text: string}> = ({text}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					top: 120,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
					opacity: o,
				}}
			>
				<div
					style={{
						padding: '10px 26px',
						borderRadius: 999,
						background: 'rgba(5,7,26,0.82)',
						border: `2px solid ${COLORS.signal}`,
						color: COLORS.text,
						fontFamily: FONTS.body,
						fontWeight: 800,
						fontSize: 26,
						letterSpacing: 1.5,
					}}
				>
					{text}
				</div>
			</div>
		</AbsoluteFill>
	);
};

const LEGACY_EP = audioDemoEpisode('legacy');
const V1_EP = audioDemoEpisode('v1');

export const AudioDemoLegacy: React.FC<ErklaertProps> = (props) => (
	<AbsoluteFill>
		<ErklaertFrame ep={LEGACY_EP} {...props} />
		<DemoLabel text="AUDIO-DEMO · BISHERIGER KLANG (LEGACY) · INTERN" />
	</AbsoluteFill>
);

export const AudioDemoV1: React.FC<ErklaertProps> = (props) => (
	<AbsoluteFill>
		<ErklaertFrame ep={V1_EP} {...props} />
		<DemoLabel text="AUDIO-DEMO · AUDIO ENGINE V1 · INTERN" />
	</AbsoluteFill>
);
