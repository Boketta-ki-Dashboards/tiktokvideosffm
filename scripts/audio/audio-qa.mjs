#!/usr/bin/env node
/**
 * Audio Engine V1 – Audio-QA einer Komposition VOR dem finalen Render (oder eines fertigen MP4).
 *
 *   node scripts/audio/audio-qa.mjs --comp AudioDemo-V1                  # rendert Stimme/Effekte/Mix als WAV-Spuren und prüft
 *   node scripts/audio/audio-qa.mjs --comp FrankfurtErklaert… --video output/….mp4   # Mix aus dem fertigen MP4
 *   Optionen: --out <Ordner> (Standard output/audio-qa/<Komposition>) · --strict (Warnungen = Fehler)
 *
 * Getrennte Tonspuren entstehen über die Props der Komposition (nur Ton, keine Bilder):
 *   Stimme   = {sfx: false, music: false}
 *   Effekte  = {voiceVolume: 0, music: false}   (inkl. Atmos)
 *   Mix      = Standard-Props (bzw. das übergebene MP4)
 *
 * Geprüft (Norm aus CLAUDE.md: Sprecher −14 LUFS, True Peak −1,5 dBTP, AAC 48 kHz):
 *   Fehler   – Mix: True Peak > −1,0 dBTP, Clipping; ein Effekt lauter als die Stimme (Abstand < 0 dB, während gesprochen wird).
 *   Hinweise – Mix-Lautheit außerhalb −14 ± 1,5 LUFS; Effekt näher als 8 dB an der Stimme; Akzente außerhalb 8–16 je 70 s
 *              (auf die Länge umgerechnet); Häufungen (≥ 4 Effekte in 1,5 s); Effekte im Dauerbetrieb (≥ 30 je Minute).
 * Ergebnis: <out>/audio-qa.md + audio-qa.json (+ GitHub-Zusammenfassung). Die WAV-Spuren bleiben zum Anhören liegen.
 */
import {spawnSync} from 'node:child_process';
import {appendFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {decodeStereo, integratedLufs, loudnessCurve, SR, truePeakDb} from '../lib/audio-measure.mjs';
import {parseArgs, ROOT} from '../lib/project.mjs';
import {findBrowserExecutable} from '../lib/remotion.mjs';

const args = parseArgs(process.argv.slice(2));
const comp = args.comp ?? args._[0];
if (!comp) {
	console.error('✖ --comp <Komposition> angeben');
	process.exit(2);
}

const outDir = path.resolve(ROOT, args.out ?? path.join('output', 'audio-qa', comp));
mkdirSync(outDir, {recursive: true});

export const QA = {
	mixTruePeakMax: -1.0,
	mixLufs: -14,
	mixLufsTolerance: 1.5,
	minMarginDb: 8,
	accentLufs: -36,
	accentsPer70s: [8, 16],
	clusterWindowSec: 1.5,
	clusterCount: 4,
	maxEventsPerMinute: 30,
	speechLufs: -32,
};

const renderStem = (name, props) => {
	const file = path.join(outDir, `${name}.wav`);
	const cli = ['remotion', 'render', 'src/index.ts', comp, file, '--codec=wav', '--audio-codec=pcm-16', '--overwrite', `--props=${JSON.stringify(props)}`, '--log=error'];
	const browser = findBrowserExecutable();
	if (browser) cli.push(`--browser-executable=${browser}`);
	if (args.concurrency) cli.push(`--concurrency=${args.concurrency}`);
	console.log(`→ Tonspur „${name}“ …`);
	// Nur Ton: Frankfurt World 2.0 lässt das 3D-Bild weg (src/world/FrankfurtWorld.tsx)
	const res = spawnSync('npx', cli, {cwd: ROOT, stdio: ['ignore', 'inherit', 'inherit'], env: {...process.env, REMOTION_NUR_TON: '1'}});
	if (res.status !== 0) throw new Error(`Rendern der Tonspur „${name}“ fehlgeschlagen`);
	return file;
};

const round = (v, d = 1) => (Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : v);

/** Effekt-Ereignisse: lokale Spitzen der kurzen Lautheit (100 ms) mit ≥ 6 dB Anstieg gegenüber den 300 ms davor. */
export const detectEvents = (curve, {threshold = -52, minGapSec = 0.18, riseDb = 6} = {}) => {
	const hop = curve.length > 1 ? curve[1].t - curve[0].t : 0.01;
	const w = Math.max(1, Math.round(minGapSec / hop));
	const back = Math.max(1, Math.round(0.3 / hop));
	const events = [];
	for (let i = 0; i < curve.length; i++) {
		const v = curve[i].lufs;
		if (v < threshold) continue;
		let isMax = true;
		for (let j = Math.max(0, i - w); j <= Math.min(curve.length - 1, i + w); j++) {
			if (curve[j].lufs > v || (curve[j].lufs === v && j < i)) {
				isMax = false;
				break;
			}
		}

		if (!isMax) continue;
		let floor = Infinity;
		for (let j = Math.max(0, i - back); j < i; j++) floor = Math.min(floor, curve[j].lufs);
		if (i === 0 || v - floor >= riseDb) events.push({t: curve[i].t, short: v});
	}

	return events;
};

const levelAt = (curve, t, span = 0.25) => {
	let best = -Infinity;
	for (const p of curve) if (Math.abs(p.t - t) <= span && p.lufs > best) best = p.lufs;
	return best;
};

const main = () => {
	const voice = renderStem('stimme', {sfx: false, music: false, subtitles: false});
	const sfx = renderStem('effekte', {voiceVolume: 0, music: false, subtitles: false});
	const mix = args.video ? path.resolve(ROOT, args.video) : renderStem('mix', {subtitles: false});
	if (!existsSync(mix)) throw new Error(`${mix} fehlt`);

	const vPcm = decodeStereo(voice);
	const sPcm = decodeStereo(sfx);
	const mPcm = decodeStereo(mix);
	const durationSec = mPcm.length / 2 / SR;
	const vM = loudnessCurve(vPcm, {win: 0.4, hop: 0.01});
	const sM = loudnessCurve(sPcm, {win: 0.4, hop: 0.01});
	const sShort = loudnessCurve(sPcm, {win: 0.1, hop: 0.01});
	let mixPeak = 0;
	let clipped = 0;
	for (const x of mPcm) {
		const a = Math.abs(x);
		if (a > mixPeak) mixPeak = a;
		if (a >= 0.99997) clipped++;
	}

	const events = detectEvents(sShort).map((e) => {
		const level = levelAt(sM, e.t);
		const voiceLevel = levelAt(vM, e.t);
		const speaking = voiceLevel > QA.speechLufs;
		return {t: round(e.t, 2), lufs: round(level), accent: level >= QA.accentLufs, voiceLufs: speaking ? round(voiceLevel) : null, marginDb: speaking ? round(voiceLevel - level) : null};
	});
	const accents = events.filter((e) => e.accent);
	const margins = events.filter((e) => e.marginDb !== null).map((e) => e.marginDb);
	const clusters = [];
	for (let i = 0; i < events.length; i++) {
		const inWin = events.filter((e) => e.t >= events[i].t && e.t < events[i].t + QA.clusterWindowSec);
		if (inWin.length >= QA.clusterCount && (clusters.length === 0 || events[i].t >= clusters[clusters.length - 1].t + QA.clusterWindowSec)) clusters.push({t: events[i].t, count: inWin.length});
	}

	const report = {
		composition: comp,
		durationSec: round(durationSec, 2),
		mix: {file: path.relative(ROOT, mix), integratedLufs: integratedLufs(mPcm), truePeakDb: round(truePeakDb(mix), 2), samplePeakDb: round(20 * Math.log10(mixPeak + 1e-12), 2), clippedSamples: clipped},
		voice: {integratedLufs: integratedLufs(vPcm), momentaryMaxLufs: round(Math.max(...vM.map((p) => p.lufs)))},
		sfx: {
			integratedLufs: integratedLufs(sPcm),
			momentaryMaxLufs: round(Math.max(...sM.map((p) => p.lufs))),
			events: events.length,
			accents: accents.length,
			eventsPerMinute: round((events.length / durationSec) * 60),
			accentsPer70s: round((accents.length / durationSec) * 70),
			minMarginDb: margins.length ? round(Math.min(...margins)) : null,
			clusters,
		},
		events,
		errors: [],
		warnings: [],
	};
	const {errors, warnings} = report;
	if (report.mix.truePeakDb > QA.mixTruePeakMax) errors.push(`Mix True Peak ${report.mix.truePeakDb} dBTP > ${QA.mixTruePeakMax} dBTP`);
	if (clipped > 0) errors.push(`Mix: ${clipped} geclippte Samples`);
	for (const e of events) if (e.marginDb !== null && e.marginDb < 0) errors.push(`Effekt bei ${e.t} s lauter als die Stimme (${e.marginDb} dB)`);
	if (Math.abs(report.mix.integratedLufs - QA.mixLufs) > QA.mixLufsTolerance) warnings.push(`Mix ${report.mix.integratedLufs} LUFS (Norm ≈ ${QA.mixLufs})`);
	for (const e of events) if (e.marginDb !== null && e.marginDb >= 0 && e.marginDb < QA.minMarginDb) warnings.push(`Effekt bei ${e.t} s nur ${e.marginDb} dB unter der Stimme`);
	const [lo, hi] = QA.accentsPer70s;
	if (report.sfx.accentsPer70s < lo || report.sfx.accentsPer70s > hi) warnings.push(`${accents.length} Akzente in ${report.durationSec} s ≙ ${report.sfx.accentsPer70s} je 70 s (Richtwert ${lo}–${hi})`);
	for (const c of clusters) warnings.push(`Häufung: ${c.count} Effekte ab ${c.t} s innerhalb ${QA.clusterWindowSec} s`);
	if (report.sfx.eventsPerMinute > QA.maxEventsPerMinute) warnings.push(`${report.sfx.eventsPerMinute} Effekte je Minute – Dauerbetrieb?`);

	const md = [
		`# Audio-QA ${comp}`,
		'',
		`| Spur | Messwert |`,
		`|---|---|`,
		`| Mix | ${report.mix.integratedLufs} LUFS integriert · True Peak ${report.mix.truePeakDb} dBTP · Sample-Peak ${report.mix.samplePeakDb} dBFS · Clipping ${clipped} |`,
		`| Stimme | ${report.voice.integratedLufs} LUFS integriert · Momentary max ${report.voice.momentaryMaxLufs} LUFS |`,
		`| Effekte | ${report.sfx.integratedLufs} LUFS integriert · Momentary max ${report.sfx.momentaryMaxLufs} LUFS |`,
		`| Ereignisse | ${events.length} Effekte, davon ${accents.length} Akzente (≥ ${QA.accentLufs} LUFS) · ${report.sfx.eventsPerMinute}/min · ≙ ${report.sfx.accentsPer70s} Akzente je 70 s |`,
		`| Abstand zur Stimme | kleinster Abstand ${report.sfx.minMarginDb ?? '–'} dB (während gesprochen wird) |`,
		'',
		'## Zeitleiste der Effekte',
		'',
		'| Zeit (s) | Effekt (LUFS M) | Ebene | Stimme (LUFS M) | Abstand (dB) |',
		'|---:|---:|---|---:|---:|',
		...events.map((e) => `| ${e.t.toFixed(2)} | ${e.lufs} | ${e.accent ? 'Akzent' : 'dezent'} | ${e.voiceLufs ?? '–'} | ${e.marginDb ?? '–'} |`),
		'',
		`**Ergebnis:** ${errors.length ? `✘ ${errors.length} Fehler` : '✔ keine Fehler'}${warnings.length ? ` · ⚠ ${warnings.length} Hinweise` : ''}`,
		...errors.map((e) => `- ✘ ${e}`),
		...warnings.map((w) => `- ⚠ ${w}`),
		'',
	].join('\n');
	writeFileSync(path.join(outDir, 'audio-qa.md'), md);
	writeFileSync(path.join(outDir, 'audio-qa.json'), `${JSON.stringify(report, null, '\t')}\n`);
	if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
	console.log(md);
	if (errors.length || (args.strict && warnings.length)) process.exit(1);
};

if (import.meta.url === `file://${process.argv[1]}`) {
	main();
}
