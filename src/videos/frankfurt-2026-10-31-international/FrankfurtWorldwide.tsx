import React from 'react';
import {AbsoluteFill, type CalculateMetadataFunction, useVideoConfig} from 'remotion';
import {linearTiming, type TransitionPresentation, TransitionSeries} from '@remotion/transitions';
import {z} from 'zod';
import {Sfx, SfxProvider} from '../../components/audio/Sfx';
import {MusicBed, Voiceover} from '../../components/audio/Voiceover';
import {GrainOverlay} from '../../components/backgrounds/GrainOverlay';
import {SafeAreaGuides} from '../../components/layout/SafeArea';
import {TikTokSubtitles} from '../../components/subtitles/TikTokSubtitles';
import {circleReveal, flashCut, whipPan, zoomThrough} from '../../components/transitions/presentations';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {buildTimeline, type Timeline} from '../../lib/timeline';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import type {Cues} from '../frankfurt-2026-10-31/cues';
// Outro: bewusst dasselbe wie in Folge 2/3 (Branding aus src/theme/brand.ts)
import {OutroScene} from '../frankfurt-2026-10-31-geschaefte/scenes/OutroScene';
import {SCENE_KEYWORDS, WORLDWIDE_SCENES} from './plan';
import {BatmanScene} from './scenes/BatmanScene';
import {CardsScene} from './scenes/CardsScene';
import {FinaleScene} from './scenes/FinaleScene';
import {HookScene} from './scenes/HookScene';
import {NightScene} from './scenes/NightScene';
import {NumbersScene} from './scenes/NumbersScene';
import {ShoesScene} from './scenes/ShoesScene';
import {WorldScene} from './scenes/WorldScene';
import script from './script.json';
import voiceoverManifest from './voiceover.json';

ensureFontsLoaded();

const SCENE_COMPONENTS: Record<string, React.FC<{cues: Cues; durationInFrames: number}>> = {
	hook: HookScene,
	night: NightScene,
	numbers: NumbersScene,
	batman: BatmanScene,
	shoes: ShoesScene,
	world: WorldScene,
	cards: CardsScene,
	finale: FinaleScene,
	outro: OutroScene,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TRANSITIONS: Record<string, TransitionPresentation<any>> = {
	night: zoomThrough({strength: 0.5, blur: 12}),
	numbers: flashCut({color: '#FFD9D9'}),
	batman: whipPan(),
	shoes: circleReveal({x: '50%', y: '45%'}),
	world: zoomThrough({strength: 0.45, blur: 12}),
	cards: whipPan(),
	finale: zoomThrough({strength: 0.45, blur: 12}),
	outro: circleReveal({x: '50%', y: '40%'}),
};

export const worldwideSchema = z.object({
	subtitles: z.boolean(),
	sfx: z.boolean(),
	music: z.boolean(),
	voiceVolume: z.number().min(0).max(2),
	sfxVolume: z.number().min(0).max(2),
	showSafeArea: z.boolean(),
	voiceover: z.any(),
	timeline: z.any().optional(),
});

export type WorldwideProps = {
	subtitles: boolean;
	sfx: boolean;
	music: boolean;
	voiceVolume: number;
	sfxVolume: number;
	showSafeArea: boolean;
	voiceover: VoiceoverManifest;
	timeline?: Timeline;
};

export const worldwideDefaultProps: WorldwideProps = {
	subtitles: true,
	sfx: true,
	music: true,
	voiceVolume: 1,
	sfxVolume: 1,
	showSafeArea: false,
	voiceover: voiceoverManifest as VoiceoverManifest,
};

const plan = (manifest: VoiceoverManifest, fps: number) =>
	buildTimeline({scenes: WORLDWIDE_SCENES, manifest, fps, tailMs: script.tailMs, maxDurationMs: script.maxDurationMs});

export const calculateWorldwideMetadata: CalculateMetadataFunction<WorldwideProps> = ({props}) => {
	const timeline = plan(props.voiceover, VIDEO.fps);
	return {durationInFrames: timeline.durationInFrames, props: {...props, timeline}};
};

const clean = (t: string) => t.trim().replace(/[.,:;!?–„“"]/g, '').toLowerCase();
/** Zahlen müssen exakt passen („3“ darf nicht „31.“ treffen), Wörter per Wortanfang. */
const matchesKeyword = (word: string, keyword: string) => {
	const w = clean(word);
	const k = clean(keyword);
	return /^\d/.test(k) ? w === k : w.startsWith(k);
};

/** Segment- und Schlüsselwort-Cues relativ zum Szenenstart (aus den echten Adam-Zeitstempeln). */
export const cuesFor = (sceneFrom: number, sceneId: string, segmentIds: string[], manifest: VoiceoverManifest, fps: number): Cues => {
	const cues: Cues = {};
	for (const s of manifest.segments) {
		if (segmentIds.includes(s.id)) {
			cues[s.id] = {from: Math.round((s.startMs / 1000) * fps) - sceneFrom, to: Math.round((s.endMs / 1000) * fps) - sceneFrom};
		}
	}

	const keywords = SCENE_KEYWORDS[sceneId];
	if (keywords) {
		const sceneSeg = manifest.segments.filter((s) => segmentIds.includes(s.id));
		const startMs = sceneSeg[0]?.startMs ?? 0;
		const endMs = sceneSeg[sceneSeg.length - 1]?.endMs ?? Number.POSITIVE_INFINITY;
		const words: Record<string, number> = {};
		for (const k of keywords) {
			const hit = manifest.captions.find((c) => c.startMs >= startMs && c.startMs <= endMs && matchesKeyword(c.text, k));
			if (hit) words[k] = Math.round((hit.startMs / 1000) * fps) - sceneFrom;
		}

		cues.words = words;
	}

	return cues;
};

export const FrankfurtWorldwide: React.FC<WorldwideProps> = ({subtitles, sfx, music, voiceVolume, sfxVolume, showSafeArea, voiceover, timeline}) => {
	const {fps} = useVideoConfig();
	const tl = timeline ?? plan(voiceover, fps);
	const sceneCues = tl.scenes.map((scene, i) => cuesFor(scene.from, scene.id, WORLDWIDE_SCENES[i].segmentIds, voiceover, fps));

	return (
		<SfxProvider enabled={sfx} master={sfxVolume} engine="legacy">
			<AbsoluteFill style={{backgroundColor: '#070B1A'}}>
				<TransitionSeries>
					{tl.scenes.flatMap((scene, i) => {
						const Scene = SCENE_COMPONENTS[scene.id];
						const items: React.ReactNode[] = [];
						if (i > 0 && scene.transitionInFrames > 0) {
							items.push(
								<TransitionSeries.Transition
									key={`t-${scene.id}`}
									presentation={TRANSITIONS[scene.id]}
									timing={linearTiming({durationInFrames: scene.transitionInFrames})}
								/>,
							);
						}

						items.push(
							<TransitionSeries.Sequence key={scene.id} name={`Szene: ${scene.id}`} durationInFrames={scene.durationInFrames}>
								<Scene cues={sceneCues[i]} durationInFrames={scene.durationInFrames} />
							</TransitionSeries.Sequence>,
						);
						return items;
					})}
				</TransitionSeries>

				<GrainOverlay opacity={0.05} vignette={0.4} />
				{subtitles ? <TikTokSubtitles captions={voiceover.captions} bottom={480} /> : null}
				<Voiceover manifest={voiceover} volume={voiceVolume} />
				{music ? <MusicBed src="music/ambient-bed.mp3" segments={voiceover.segments} volume={0.45} duckedVolume={0.16} /> : null}

				{/* Schnitt-Whoosh: kurz vor jedem Schnittpunkt (Szenen-Effekte sitzen in den Szenen selbst) */}
				{tl.scenes.slice(1).map((s) => (
					<Sfx key={`cut-${s.id}`} name="whoosh" at={Math.max(0, s.cutFrame - 6)} volume={s.id === 'outro' ? 0.8 : 1} />
				))}

				{showSafeArea ? <SafeAreaGuides /> : null}
			</AbsoluteFill>
		</SfxProvider>
	);
};
