/**
 * Audio-Messungen für die Audio Engine V1 (ohne Python): dekodiert per FFmpeg zu 48 kHz Stereo float32 und misst
 * Lautheit nach ITU-R BS.1770 / EBU R128 (K-Filter, Momentan-Maximum mit 10-ms-Schritt, integriert mit Gating),
 * True Peak (FFmpeg ebur128, 4-fach überabgetastet), Sample-Peak, Clipping, Gleichanteil, Einsatz und lautesten Moment.
 * Gleiche Definition wie scripts/audio/generate-earshot-sfx.py → Werte sind direkt vergleichbar.
 */
import {spawnSync} from 'node:child_process';
import {ffprobeJson} from './ffmpeg.mjs';

export const SR = 48000;

/** Interleaved Stereo-float32 (L,R,L,R…) einer beliebigen Audiodatei. */
export const decodeStereo = (file) => {
	const res = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-v', 'error', '-i', file, '-map', '0:a:0', '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], {
		maxBuffer: 1024 * 1024 * 1024,
	});
	if (res.status !== 0) {
		throw new Error(`Dekodierung fehlgeschlagen: ${file}\n${String(res.stderr).slice(-800)}`);
	}

	const buf = res.stdout;
	return new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
};

// K-Filter (BS.1770-4) für 48 kHz: Hochschelf-Vorfilter + RLB-Hochpass
const STAGES = [
	{b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [1, -1.69065929318241, 0.73248077421585]},
	{b: [1, -2, 1], a: [1, -1.99004745483398, 0.99007225036621]},
];

/** Summe der K-gewichteten Leistungen beider Kanäle je Sample. */
const kPower = (pcm) => {
	const n = pcm.length / 2;
	const out = new Float64Array(n);
	for (let ch = 0; ch < 2; ch++) {
		const st = STAGES.map(() => ({x1: 0, x2: 0, y1: 0, y2: 0}));
		for (let i = 0; i < n; i++) {
			let v = pcm[i * 2 + ch];
			for (let s = 0; s < STAGES.length; s++) {
				const {b, a} = STAGES[s];
				const z = st[s];
				const y = b[0] * v + b[1] * z.x1 + b[2] * z.x2 - a[1] * z.y1 - a[2] * z.y2;
				z.x2 = z.x1;
				z.x1 = v;
				z.y2 = z.y1;
				z.y1 = y;
				v = y;
			}

			out[i] += v * v;
		}
	}

	return out;
};

const blocks = (p, win, hop) => {
	const n = Math.round(win * SR);
	const h = Math.max(1, Math.round(hop * SR));
	if (p.length < n) {
		let s = 0;
		for (const v of p) s += v;
		return [-0.691 + 10 * Math.log10(s / n + 1e-24)];
	}

	const c = new Float64Array(p.length + 1);
	for (let i = 0; i < p.length; i++) c[i + 1] = c[i] + p[i];
	const out = [];
	for (let st = 0; st + n <= p.length; st += h) {
		out.push(-0.691 + 10 * Math.log10((c[st + n] - c[st]) / n + 1e-24));
	}

	return out;
};

const integrated = (p) => {
	const L = blocks(p, 0.4, 0.1).filter((v) => v > -70);
	if (!L.length) return -70;
	const mean = (arr) => 10 * Math.log10(arr.reduce((s, v) => s + 10 ** (v / 10), 0) / arr.length);
	const rel = mean(L) - 10;
	const L2 = L.filter((v) => v > rel);
	return L2.length ? mean(L2) : rel + 10;
};

/** True Peak in dBTP laut FFmpeg (ebur128 mit peak=true). */
export const truePeakDb = (file) => {
	const res = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], {
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024,
	});
	const tail = res.stderr.slice(res.stderr.lastIndexOf('Summary:'));
	const m = tail.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/);
	return m ? (m[1] === '-inf' ? -Infinity : Number(m[1])) : NaN;
};

const round = (v, d = 1) => (Number.isFinite(v) ? Math.round(v * 10 ** d) / 10 ** d : v);

/**
 * Vollständige Messung einer Datei.
 * @returns {{codec: string, sampleRate: number, channels: number, durationSec: number, bitRate: number|null,
 *   lufsMomentaryMax: number, lufsIntegrated: number, truePeakDb: number, samplePeakDb: number, clippedSamples: number,
 *   dcOffset: number, onsetSec: number, peakSec: number}}
 */
export const measureAudio = (file) => {
	const probe = ffprobeJson(file);
	const a = probe.streams.find((s) => s.codec_type === 'audio');
	if (!a) throw new Error(`Keine Tonspur: ${file}`);
	const pcm = decodeStereo(file);
	const n = pcm.length / 2;
	let peak = 0;
	let clipped = 0;
	let dc = 0;
	for (let i = 0; i < pcm.length; i++) {
		const v = Math.abs(pcm[i]);
		if (v > peak) peak = v;
		if (v >= 0.99997) clipped++;
		dc += pcm[i];
	}

	const frameAbs = new Float32Array(n);
	const pow = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		frameAbs[i] = Math.max(Math.abs(pcm[i * 2]), Math.abs(pcm[i * 2 + 1]));
		pow[i] = (pcm[i * 2] ** 2 + pcm[i * 2 + 1] ** 2) / 2;
	}

	const thr = peak * 10 ** (-40 / 20);
	let onset = 0;
	while (onset < n && frameAbs[onset] < thr) onset++;
	const k = Math.round(0.01 * SR);
	let best = -1;
	let bestAt = 0;
	let acc = 0;
	for (let i = 0; i < n; i++) {
		acc += pow[i];
		if (i >= k) acc -= pow[i - k];
		if (i >= k - 1 && acc > best) {
			best = acc;
			bestAt = i - k + 1;
		}
	}

	const p = kPower(pcm);
	return {
		codec: a.codec_name,
		sampleRate: Number(a.sample_rate),
		channels: Number(a.channels),
		durationSec: round(n / SR, 3),
		bitRate: a.bit_rate ? Number(a.bit_rate) : null,
		lufsMomentaryMax: round(Math.max(...blocks(p, 0.4, 0.01))),
		lufsIntegrated: round(integrated(p)),
		truePeakDb: round(truePeakDb(file), 2),
		samplePeakDb: round(20 * Math.log10(peak + 1e-12), 2),
		clippedSamples: clipped,
		dcOffset: round(dc / pcm.length, 5),
		onsetSec: round(onset / SR, 3),
		peakSec: round((bestAt + k / 2) / SR, 3),
	};
};

/**
 * Lautheitsverlauf (K-gewichtet, wie Momentary/Short-term nach BS.1770) eines dekodierten Signals:
 * Fenster `win` Sekunden, Schritt `hop` Sekunden → [{t (Fenstermitte, s), lufs}].
 */
export const loudnessCurve = (pcm, {win = 0.4, hop = 0.05} = {}) =>
	blocks(kPower(pcm), win, hop).map((lufs, i) => ({t: Math.round((i * hop + win / 2) * 1000) / 1000, lufs}));

/** Integrierte Lautheit (LUFS, mit Gating) eines dekodierten Signals. */
export const integratedLufs = (pcm) => round(integrated(kPower(pcm)));
