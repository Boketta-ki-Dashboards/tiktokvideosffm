#!/usr/bin/env node
/**
 * Christmas-Edition-Musikbett (#21), vollständig selbst komponiert und synthetisiert – keine Samples, keine fremde Melodie/Aufnahme
 * (→ keine Rechtefragen; Nachweis in references/musik.md). Instrumental: warmer Streicher-/Pad-Teppich in D-Dur
 * (D – Hm – G – A, je 2 Takte), Celesta-/Glocken-Arpeggio (Sinus mit Glockenteilton 2,76 × f), dezentes Schellen-Rascheln auf
 * den Zählzeiten 2 und 4, leichte Basslinie. 96 BPM, 16 Takte = 40 s → nahtlos loopbar (alle Hüllkurven enden im Takt).
 * Deterministisch (fester Zufalls-Seed). Ausgabe: public/music/christmas-bed.mp3, Lautheit wie ambient-bed (≈ −23,5 LUFS),
 * damit `MusicBed` (Lautstärke 0,3, unter der Stimme 0,09) gleich mischt. Vorhandene Datei bleibt unverändert (außer --force).
 */
import {existsSync, mkdirSync, unlinkSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ffmpeg} from '../lib/ffmpeg.mjs';
import {ROOT} from '../lib/project.mjs';

const OUT = path.join(ROOT, 'public', 'music', 'christmas-bed.mp3');
const force = process.argv.includes('--force');
if (existsSync(OUT) && !force) {
	console.log(`= ${path.relative(ROOT, OUT)} (vorhanden, unverändert)`);
	process.exit(0);
}
mkdirSync(path.dirname(OUT), {recursive: true});

const SR = 44100;
const BPM = 96;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const BARS = 16;
const DUR = BAR * BARS;
const N = Math.round(DUR * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
let seed = 20261129;
const rnd = () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 4294967296;
};

/** Ton mit Hüllkurve addieren (Stereo-Pan −1…1). */
const add = (t0, dur, gen, pan = 0, gain = 1) => {
	const s0 = Math.round(t0 * SR);
	const n = Math.round(dur * SR);
	const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
	const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
	for (let i = 0; i < n; i++) {
		const idx = (s0 + i) % N; // Loop: Ausklang am Ende wandert an den Anfang → nahtlos
		const v = gen(i / SR);
		L[idx] += v * gl;
		R[idx] += v * gr;
	}
};

// Akkorde (MIDI): D-Dur, h-Moll, G-Dur, A-Dur – je 2 Takte, zweimal
const CHORDS = [
	{root: 50, notes: [62, 66, 69, 74]}, // D
	{root: 47, notes: [59, 62, 66, 71]}, // Hm
	{root: 43, notes: [59, 62, 67, 71]}, // G
	{root: 45, notes: [61, 64, 69, 73]}, // A
];

// 1) Pad (weiche Streicherfläche: mehrere leicht verstimmte Sinus, langsamer Ein-/Ausklang)
for (let b = 0; b < BARS; b += 2) {
	const ch = CHORDS[(b / 2) % CHORDS.length];
	const t0 = b * BAR;
	const d = BAR * 2;
	for (const m of ch.notes) {
		const f = hz(m);
		for (const det of [-0.12, 0.12]) {
			const ff = f * 2 ** (det / 12);
			add(t0, d + 1.2, (t) => {
				const env = Math.min(1, t / 0.9) * Math.max(0, Math.min(1, (d + 1.2 - t) / 1.4));
				return 0.045 * env * (Math.sin(2 * Math.PI * ff * t) + 0.25 * Math.sin(4 * Math.PI * ff * t) * Math.exp(-t * 0.6));
			}, det < 0 ? -0.35 : 0.35);
		}
	}
	// Bass: Grundton auf 1 und 3, sanft
	for (let k = 0; k < 4; k++) {
		const f = hz(ch.root - 12 + (k % 2 === 1 ? 7 : 0));
		add(t0 + k * BEAT * 2, BEAT * 2, (t) => 0.065 * Math.exp(-t * 1.6) * Math.min(1, t / 0.02) * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)), 0);
	}
}

// 2) Celesta/Glocken-Arpeggio (Achtel), eigene Figur je Akkord
const ARP = [0, 1, 2, 3, 2, 1, 3, 2];
for (let b = 0; b < BARS; b++) {
	const ch = CHORDS[Math.floor(b / 2) % CHORDS.length];
	const lift = b % 4 === 3 ? 12 : 0; // jede 4. Takt eine Oktave Glanz
	for (let k = 0; k < 8; k++) {
		if (b % 2 === 1 && k >= 6) continue; // Atem am Phrasenende
		const m = ch.notes[ARP[k]] + 12 + (k === 6 ? lift : 0);
		const f = hz(m);
		const t0 = b * BAR + k * (BEAT / 2);
		const vel = 0.7 + 0.3 * rnd();
		add(t0, 1.6, (t) => {
			const a = Math.min(1, t / 0.004);
			return 0.05 * vel * a * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3.2) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 7) + 0.12 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 12));
		}, (k % 2 ? 0.45 : -0.45) * 0.8);
	}
}

// 3) Glocken-Akzent zu jedem Akkordwechsel (tiefe, weiche Glocke)
for (let b = 0; b < BARS; b += 2) {
	const ch = CHORDS[(b / 2) % CHORDS.length];
	const f = hz(ch.notes[3] + 12);
	add(b * BAR, 3.2, (t) => 0.06 * Math.min(1, t / 0.003) * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 1.3) + 0.5 * Math.sin(2 * Math.PI * f * 2.4 * t) * Math.exp(-t * 2.5) + 0.25 * Math.sin(2 * Math.PI * f * 3.9 * t) * Math.exp(-t * 4)), 0.15);
}

// 4) Schellen-Rascheln (gefiltertes Rauschen) auf 2 und 4 – sehr leise
for (let b = 0; b < BARS; b++) {
	for (const k of [1, 3]) {
		let lp = 0;
		let prev = 0;
		add(b * BAR + k * BEAT, 0.22, (t) => {
			const n = rnd() * 2 - 1;
			const hp = n - prev; // einfacher Hochpass
			prev = n;
			lp = lp * 0.55 + hp * 0.45;
			const trem = 0.6 + 0.4 * Math.sin(2 * Math.PI * 38 * t);
			return 0.03 * lp * trem * Math.exp(-t * 16);
		}, k === 1 ? 0.3 : -0.3);
	}
}

// Sanfter Ausgleich + weiche Sättigung
let peak = 0;
for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.8 / peak;
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0);
buf.writeUInt32LE(36 + N * 4, 4);
buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write('data', 36);
buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
	buf.writeInt16LE(Math.round(Math.tanh(L[i] * g) * 32000), 44 + i * 4);
	buf.writeInt16LE(Math.round(Math.tanh(R[i] * g) * 32000), 46 + i * 4);
}
const tmp = OUT.replace(/\.mp3$/, '.raw.wav');
writeFileSync(tmp, buf);
// Lautheit an ambient-bed angleichen (≈ −23,5 LUFS integriert), weicher Hochton-Abschluss
ffmpeg(['-i', tmp, '-af', 'lowpass=f=9000,loudnorm=I=-23.5:TP=-3:LRA=7', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', OUT]);
unlinkSync(tmp);
console.log(`✔ ${path.relative(ROOT, OUT)} (${DUR.toFixed(1)} s Loop, ${BPM} BPM)`);
