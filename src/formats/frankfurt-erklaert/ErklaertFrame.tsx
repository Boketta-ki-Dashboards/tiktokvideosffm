import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {linearTiming, type TransitionPresentation, TransitionSeries} from '@remotion/transitions';
import {z} from 'zod';
import {Ambience, Sfx, SfxProvider} from '../../components/audio/Sfx';
import {MusicBed, Voiceover} from '../../components/audio/Voiceover';
import {GrainOverlay} from '../../components/backgrounds/GrainOverlay';
import {SafeAreaGuides} from '../../components/layout/SafeArea';
import {TikTokSubtitles} from '../../components/subtitles/TikTokSubtitles';
import {type AudioEngine, audioEngineForEpisode} from '../../lib/audio-engine';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {type SfxV1Id, thinCuts} from '../../lib/sfx-v1';
import type {SceneSpec, Timeline} from '../../lib/timeline';
import type {Cues} from '../../videos/frankfurt-2026-10-31/cues';
import {EpisodeClock} from '../../world/camera/EpisodeClock';
import {type BadgePlacement, FormatBadge} from './Branding';
import {cuesForScene} from './cues';
import {resolveSourceLine, type SourceCue, SourceLine} from './SourceLine';
import {LAYOUT} from './theme';
import {erklaertTimelineFor} from './timeline.ts';

export const erklaertSchema = z.object({
	subtitles: z.boolean(),
	sfx: z.boolean(),
	music: z.boolean(),
	voiceVolume: z.number().min(0).max(2),
	sfxVolume: z.number().min(0).max(2),
	showSafeArea: z.boolean(),
	voiceover: z.any(),
	timeline: z.any().optional(),
});

export type ErklaertProps = {
	subtitles: boolean;
	sfx: boolean;
	music: boolean;
	voiceVolume: number;
	sfxVolume: number;
	showSafeArea: boolean;
	voiceover: VoiceoverManifest;
	timeline?: Timeline;
};

/**
 * Ton einer Folge (Audio Engine). Ohne Angabe: fertige Folgen #01–#29 `legacy` (unverändert), jede neue Folge `v1`
 * mit Standard-Sounddesign (weiche Schnitt-Akzente höchstens alle 8 s, Marken-Akzent beim Format-Badge, Abschluss-Akzent
 * am Outro, Abo-Akzent auf „folgt“). Alle Werte deterministisch aus Timeline und Adam-Zeitstempeln.
 */
export type ErklaertAudio = {
	/** Ausdrückliche Wahl; Standard laut `audioEngineForEpisode` (src/lib/audio-engine.ts). */
	engine?: AudioEngine;
	/** Sensibles Thema (Straftat, Gewalt, Gericht, Polizei, Abschiebung …): keine Riser, keine Menschenmengen, weichere Akzente. */
	sensitive?: boolean;
	/** Nur V1 – Schnitt-Akzente: `false` = keine; Standard Whoosh „soft“, Mindestabstand 8 s, Gipfel auf dem Schnitt. */
	cuts?: false | {variant?: 'soft' | 'short' | 'sweep' | 'reverse' | 'cinematic'; minGapSec?: number; volume?: number};
	/** Nur V1 – Marken-Akzente: `intro` Frame (Standard `badgeFrom`), `outro` am Outro-Schnitt, `follow` auf diesem Wort im Outro. `false` = aus. */
	brand?: {intro?: number | false; outro?: boolean; follow?: string | false};
	/** Nur V1 – Atmosphäre: von Szene `scene` bis einschließlich `toScene` (Standard: dieselbe Szene). */
	ambience?: Array<{scene: string; toScene?: string; name: Extract<SfxV1Id, `atmo.${string}`>; volume?: number}>;
};

export type ErklaertEpisode = {
	/** z. B. „#01“ */
	episode: string;
	scenes: SceneSpec[];
	keywords: Record<string, string[]>;
	components: Record<string, React.FC<{cues: Cues; durationInFrames: number}>>;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	transitions: Record<string, TransitionPresentation<any>>;
	script: {tailMs: number; maxDurationMs?: number};
	/** Ab welchem Frame das Format-Badge erscheint (Standard 2; später, wenn das Titelbild im Video liegt). */
	badgeFrom?: number;
	/** Position des kleinen Serien-Overlays: fertige Folgen `top-left` (Standard), NEUE Folgen ab #09 `top-right` (unter der TikTok-Suchleiste). */
	badgePlacement?: BadgePlacement;
	/** Nur mit begründeter Ausnahme in config/videos.json (Informationsteil + Abo-Aufruf): Gesamtgrenze bis 66 s. */
	maxSeconds?: number;
	/**
	 * Verlängerte Sonderausgabe (`sonderausgabe` in config/videos.json): Timeline-Obergrenze FORMAT.editionMaxSeconds (80 s) statt 75 s.
	 * `'lang'` (`sonderausgabeLang`, ab #34): FORMAT.longEditionMaxSeconds (86 s).
	 * Erstmals #25 (Info 70 s nach der Begrüßung + Intro + Kommentarfrage/Abo-Aufruf). Fertige Folgen ohne Feld bleiben unverändert.
	 */
	edition?: boolean | 'lang';
	/**
	 * Quellenzeile UNTER den Untertiteln (dauerhaft ab #12 für alle NEUEN Folgen): kurze Quellen-Labels, die jeweils mit dem genannten
	 * Sprechersegment wechseln (`from` = Segment-ID). Szenen zeichnen dann KEINE eigene `SourceBar` mehr. Fertige Folgen ohne Feld bleiben unverändert.
	 */
	sourceLine?: SourceCue[];
	/** Musikbett je Folge (ab #21 Christmas Edition `music/christmas-bed.mp3`); ohne Angabe das Serien-Musikbett – fertige Folgen unverändert. */
	musicSrc?: string;
	/** Ab #28: überlange Wörter in den Untertiteln automatisch verkleinern (`TikTokSubtitles.fitLongWords`); ohne Angabe wie bisher – fertige Folgen unverändert. */
	subtitleFit?: boolean;
	/** Audio Engine (ab #30): ohne Angabe #01–#29 `legacy`, neue Folgen `v1` (siehe `ErklaertAudio`). */
	audio?: ErklaertAudio;
	/** Ab #37 (Auftrag „keine sichtbare Folgennummer“): Serien-Badge ohne „· #NN“; `episode` bleibt intern (Audio Engine, Tests). Ohne Angabe wie bisher. */
	hideEpisodeNumber?: boolean;
	/** Abweichender Serientitel und Ring-Sekunden nur für eine Sonderfolge (Standard: „IN 60 SEKUNDEN“). */
	series?: {sub: string; seconds: number};
};

/** Engine einer Folge (für Tests, Prüfbögen und das Audio-QA-Skript). */
export const erklaertAudioEngine = (ep: ErklaertEpisode): AudioEngine => audioEngineForEpisode(ep.episode, ep.audio?.engine);

/** Timeline einer Kurzfolge – nie länger als 60 s (Formatgrenze, siehe ./timeline.ts). */
export const erklaertTimeline = (ep: ErklaertEpisode, manifest: VoiceoverManifest, fps: number) => erklaertTimelineFor(ep.scenes, ep.script, manifest, fps, ep.maxSeconds, ep.edition ?? false);

/**
 * Rahmen jeder „Frankfurt erklärt“-Folge: Szenen mit Übergängen an den Stimm-Schnitten, Format-Badge mit 60-s-Ring,
 * TikTok-Untertitel, Adam-Stimme, leises Musikbett, Schnitt-Whooshes. Folgen liefern nur Szenen, Plan und Schlüsselwörter.
 */
export const ErklaertFrame: React.FC<ErklaertProps & {ep: ErklaertEpisode}> = ({ep, subtitles, sfx, music, voiceVolume, sfxVolume, showSafeArea, voiceover, timeline}) => {
	const {fps} = useVideoConfig();
	const tl = timeline ?? erklaertTimeline(ep, voiceover, fps);
	const sceneCues = tl.scenes.map((scene, i) => cuesForScene(scene.from, ep.scenes[i], ep.keywords[scene.id], voiceover, fps));
	const outro = tl.scenes.find((s) => s.id === 'outro');
	const engine = erklaertAudioEngine(ep);

	return (
		<SfxProvider enabled={sfx} master={sfxVolume} engine={engine} sensitive={ep.audio?.sensitive ?? false}>
			<AbsoluteFill style={{backgroundColor: '#05071A'}}>
				<TransitionSeries>
					{tl.scenes.flatMap((scene, i) => {
						const Scene = ep.components[scene.id];
						const items: React.ReactNode[] = [];
						if (i > 0 && scene.transitionInFrames > 0) {
							items.push(<TransitionSeries.Transition key={`t-${scene.id}`} presentation={ep.transitions[scene.id]} timing={linearTiming({durationInFrames: scene.transitionInFrames})} />);
						}

						items.push(
							<TransitionSeries.Sequence key={scene.id} name={`Szene: ${scene.id}`} durationInFrames={scene.durationInFrames}>
								{/* Episodenzeit für durchgehende Kamerafahrten (Camera Engine 2.0); verändert bestehende Szenen nicht */}
								<EpisodeClock from={scene.from}>
									<Scene cues={sceneCues[i]} durationInFrames={scene.durationInFrames} />
								</EpisodeClock>
							</TransitionSeries.Sequence>,
						);
						return items;
					})}
				</TransitionSeries>

				<FormatBadge episode={ep.episode} totalFrames={tl.durationInFrames} hideFrom={outro ? outro.cutFrame - 4 : undefined} showFrom={ep.badgeFrom} placement={ep.badgePlacement} hideNumber={ep.hideEpisodeNumber} series={ep.series} />
				<GrainOverlay opacity={0.04} vignette={0.38} />
				{subtitles ? <TikTokSubtitles captions={voiceover.captions} bottom={LAYOUT.subtitleBottomPad} fitLongWords={ep.subtitleFit ?? false} /> : null}
				{ep.sourceLine ? <SourceLine entries={resolveSourceLine(ep.sourceLine, voiceover, fps, {start: ep.badgeFrom ?? 0, end: tl.durationInFrames})} /> : null}
				<Voiceover manifest={voiceover} volume={voiceVolume} />
				{music ? <MusicBed src={ep.musicSrc ?? 'music/ambient-bed.mp3'} segments={voiceover.segments} volume={0.3} duckedVolume={0.09} /> : null}
				{engine === 'legacy' ? (
					tl.scenes.slice(1).map((s) => <Sfx key={`cut-${s.id}`} name="whoosh" at={Math.max(0, s.cutFrame - 5)} volume={0.75} />)
				) : (
					<ErklaertAudioV1 ep={ep} tl={tl} voiceover={voiceover} />
				)}
				{showSafeArea ? <SafeAreaGuides /> : null}
			</AbsoluteFill>
		</SfxProvider>
	);
};

/**
 * Standard-Sounddesign der Audio Engine V1 für Format B: wenige, bewusste Akzente statt eines Whooshs an jedem Schnitt.
 * Szenen setzen ihre inhaltlichen Akzente selbst (`<Sfx>` neben der auslösenden Animation).
 */
const ErklaertAudioV1: React.FC<{ep: ErklaertEpisode; tl: Timeline; voiceover: VoiceoverManifest}> = ({ep, tl, voiceover}) => {
	const {fps} = useVideoConfig();
	const a = ep.audio ?? {};
	const outroIndex = tl.scenes.findIndex((s) => s.id === 'outro');
	const outro = outroIndex >= 0 ? tl.scenes[outroIndex] : undefined;
	const brandOutro = Boolean(outro) && a.brand?.outro !== false;
	const cutFrames = tl.scenes
		.slice(1)
		.filter((s) => !(brandOutro && s.id === 'outro'))
		.map((s) => s.cutFrame);
	const cuts = a.cuts === false ? [] : thinCuts(cutFrames, fps, a.cuts?.minGapSec ?? 8);
	const intro = a.brand?.intro === false ? null : (a.brand?.intro ?? ep.badgeFrom ?? 0);
	const followWord = a.brand?.follow === false ? null : (a.brand?.follow ?? 'folgt');
	// Wort-Cue direkt aus den Adam-Zeitstempeln (unabhängig von den Schlüsselwörtern der Szene)
	const followAt = outro && followWord ? cuesForScene(outro.from, ep.scenes[outroIndex], [followWord], voiceover, fps).words?.[followWord] : undefined;
	return (
		<>
			{intro === null ? null : <Sfx name="brand" variant="intro" at={intro} />}
			{cuts.map((f) => (
				<Sfx key={`cut-${f}`} name="whoosh" variant={a.cuts ? (a.cuts.variant ?? 'soft') : 'soft'} at={f} volume={a.cuts ? (a.cuts.volume ?? 1) : 1} />
			))}
			{brandOutro && outro ? <Sfx name="brand" variant="outro" at={outro.cutFrame} /> : null}
			{outro && followAt !== undefined ? <Sfx name="brand" variant="follow" at={outro.from + followAt} /> : null}
			{(a.ambience ?? []).map((amb) => {
				const first = tl.scenes.find((s) => s.id === amb.scene);
				const last = tl.scenes.find((s) => s.id === (amb.toScene ?? amb.scene));
				if (!first || !last) {
					throw new Error(`audio.ambience: unbekannte Szene „${amb.scene}“/„${amb.toScene}“`);
				}

				return <Ambience key={`atmo-${amb.scene}`} name={amb.name} from={first.from} durationInFrames={last.from + last.durationInFrames - first.from} volume={amb.volume} />;
			})}
		</>
	);
};
