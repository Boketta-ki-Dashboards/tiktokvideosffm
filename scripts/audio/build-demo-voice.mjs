#!/usr/bin/env node
/**
 * Audio Engine V1 – Sprachspur der Audio-Demo (AudioDemo-Legacy / AudioDemo-V1) OHNE ElevenLabs-Aufruf:
 * schneidet vorhandene, bereits bezahlte Adam-Sätze aus Folge #29 (frankfurt-erklaert-alkohol-klinikfaelle) aus und
 * setzt sie zu einer ≈ 25-s-Spur zusammen. Segmente und Wort-Zeitstempel werden mitverschoben (Untertitel, Cues).
 *
 *   node scripts/audio/build-demo-voice.mjs
 *
 * Ergebnis: public/voiceover/audio-demo/voiceover-adam.mp3 + src/videos/audio-demo/voiceover.json (deterministisch).
 */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ffmpeg} from '../lib/ffmpeg.mjs';
import {ROOT} from '../lib/project.mjs';

const SOURCE_ID = 'frankfurt-erklaert-alkohol-klinikfaelle';
/** Ausschnitte (Segment-IDs in Reihenfolge) – Schlagzeile · Verlauf/Statistik · Karte · Outro. */
export const DEMO_CLIPS = [['hook1', 'r1', 'r2'], ['h2'], ['d1', 'd2'], ['cta']];
const GAP_MS = 140;
const PAD_BEFORE_MS = 90;
const PAD_AFTER_MS = 70;
const FADE_MS = 8;

const src = JSON.parse(readFileSync(path.join(ROOT, 'src', 'videos', SOURCE_ID, 'voiceover.json'), 'utf8'));
const input = path.join(ROOT, 'public', src.audioFile);
const outDir = path.join(ROOT, 'public', 'voiceover', 'audio-demo');
const outFile = path.join(outDir, 'voiceover-adam.mp3');
mkdirSync(outDir, {recursive: true});

const segById = new Map(src.segments.map((s, i) => [s.id, {...s, index: i}]));
const filters = [];
const labels = [];
const segments = [];
const captions = [];
let cursor = 0;
DEMO_CLIPS.forEach((ids, k) => {
	const first = segById.get(ids[0]);
	const last = segById.get(ids[ids.length - 1]);
	if (!first || !last) throw new Error(`Segment fehlt: ${ids.join(', ')}`);
	const prevEnd = first.index > 0 ? src.segments[first.index - 1].endMs : 0;
	const nextStart = last.index + 1 < src.segments.length ? src.segments[last.index + 1].startMs : src.durationMs;
	const startMs = Math.max(prevEnd, first.startMs - PAD_BEFORE_MS, 0);
	const endMs = Math.min(nextStart, last.endMs + PAD_AFTER_MS, src.durationMs);
	const len = endMs - startMs;
	const shift = cursor - startMs;
	for (const id of ids) {
		const s = segById.get(id);
		segments.push({...Object.fromEntries(Object.entries(s).filter(([key]) => key !== 'index')), startMs: s.startMs + shift, endMs: s.endMs + shift});
	}

	for (const c of src.captions) {
		if (c.startMs >= startMs && c.startMs < endMs) {
			captions.push({...c, startMs: c.startMs + shift, endMs: Math.min(c.endMs, endMs) + shift, ...(c.timestampMs === undefined ? {} : {timestampMs: c.timestampMs + shift})});
		}
	}

	filters.push(
		`[0:a]atrim=start=${(startMs / 1000).toFixed(3)}:end=${(endMs / 1000).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${FADE_MS / 1000},afade=t=out:st=${((len - FADE_MS) / 1000).toFixed(3)}:d=${FADE_MS / 1000}${k < DEMO_CLIPS.length - 1 ? `,apad=pad_dur=${GAP_MS / 1000}` : ''}[c${k}]`,
	);
	labels.push(`[c${k}]`);
	cursor += len + (k < DEMO_CLIPS.length - 1 ? GAP_MS : 0);
});

filters.push(`${labels.join('')}concat=n=${labels.length}:v=0:a=1[out]`);
ffmpeg(['-i', input, '-filter_complex', filters.join(';'), '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', outFile]);

const manifest = {
	version: src.version,
	videoId: 'audio-demo',
	source: `Ausschnitte aus ${SOURCE_ID} (${DEMO_CLIPS.map((c) => c.join('+')).join(' | ')}) – kein neuer ElevenLabs-Aufruf`,
	audioFile: 'voiceover/audio-demo/voiceover-adam.mp3',
	durationMs: cursor,
	segments,
	captions,
	captionsSource: src.captionsSource,
	generatedAt: src.generatedAt,
	voice: src.voice,
};
const manifestFile = path.join(ROOT, 'src', 'videos', 'audio-demo', 'voiceover.json');
mkdirSync(path.dirname(manifestFile), {recursive: true});
writeFileSync(manifestFile, `${JSON.stringify(manifest, null, '\t')}\n`);
console.log(`✔ ${path.relative(ROOT, outFile)} (${(cursor / 1000).toFixed(2)} s, ${segments.length} Segmente, ${captions.length} Wörter)`);
