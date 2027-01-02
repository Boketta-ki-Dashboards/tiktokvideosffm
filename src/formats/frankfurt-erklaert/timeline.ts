import type {VoiceoverManifest} from '../../lib/script-timing.ts';
import {buildTimeline, type SceneSpec, type Timeline} from '../../lib/timeline.ts';
import {FORMAT} from './theme.ts';

/**
 * Formatgrenze durchsetzen: Ist die Timeline länger als `maxFrames`, wird der stumme Nachlauf der letzten Szene gekürzt
 * (automatische Korrektur). Endet schon die STIMME zu spät, bricht die Produktion mit Erklärung ab – Schnitte werden nie
 * gegen die Stimme verschoben; Korrektur dann über einen kürzeren Sprechertext (nur geänderte Sätze werden neu vertont).
 */
export const enforceMaxFrames = (tl: Timeline, manifest: VoiceoverManifest, fps: number, maxFrames: number): Timeline => {
	const voiceEnd = Math.ceil((manifest.durationMs / 1000) * fps);
	if (voiceEnd + 3 > maxFrames) {
		throw new Error(
			`Format „${FORMAT.name}“: Die Sprecherspur endet bei ${(manifest.durationMs / 1000).toFixed(2)} s – Grenze ${(maxFrames / fps).toFixed(0)} s inkl. Outro. ` +
				`Sprechertext um mindestens ${((voiceEnd + 3 - maxFrames) / fps).toFixed(2)} s kürzen (script.json), dann neu vertonen.`,
		);
	}

	if (tl.durationInFrames <= maxFrames) return tl;
	const cut = tl.durationInFrames - maxFrames;
	const scenes = tl.scenes.map((s, i) => (i === tl.scenes.length - 1 ? {...s, durationInFrames: Math.max(1, s.durationInFrames - cut)} : s));
	return {scenes, durationInFrames: maxFrames};
};

/**
 * Timeline einer Kurzfolge – nie länger als 60 s (1.800 Frames bei 30 fps). Nur Folgen mit begründeter Ausnahme
 * (Informationsteil + Abo-Aufruf, siehe FORMAT.extendedMaxSeconds) übergeben `maxSeconds` bis 66, mit ausdrücklicher
 * Sonderausnahme des Kanalbetreibers (FORMAT.specialMaxSeconds) bis 75 – geprüft in tests/erklaert-format.test.ts.
 * Verlängerte Sonderausgaben mit `edition` (ErklaertEpisode.edition, erstmals #25) bis FORMAT.editionMaxSeconds (80 s).
 */
export const erklaertTimelineFor = (
	scenes: SceneSpec[],
	script: {tailMs: number; maxDurationMs?: number},
	manifest: VoiceoverManifest,
	fps: number,
	maxSeconds: number = FORMAT.maxSeconds,
	/**
	 * Nur verlängerte Sonderausgaben, die es ausdrücklich setzen (ab #25): Obergrenze `FORMAT.editionMaxSeconds` statt 75 s; `'lang'` (lange
	 * Sonderausgabe, ab #34) `FORMAT.longEditionMaxSeconds` – fertige Folgen unverändert.
	 */
	edition: boolean | 'lang' = false,
) => {
	const cap = edition === 'lang' ? FORMAT.longEditionMaxSeconds : edition ? FORMAT.editionMaxSeconds : FORMAT.specialMaxSeconds;
	const max = Math.min(maxSeconds, cap);
	return enforceMaxFrames(
		buildTimeline({scenes, manifest, fps, tailMs: script.tailMs, maxDurationMs: Math.min(script.maxDurationMs ?? max * 1000, max * 1000)}),
		manifest,
		fps,
		Math.round(max * fps),
	);
};
