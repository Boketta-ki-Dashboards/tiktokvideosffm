#!/usr/bin/env node
/**
 * Flimmer-Prüfung (Z-Fighting) VOR dem finalen Render: Jedes Prüfbild wird zweimal gerechnet, beim zweiten Mal mit minimal veränderter Tiefenrechnung
 * (REMOTION_FLIMMER_PROBE, siehe src/world/math.ts). Saubere 3D-Flächen ergeben identische Bilder. Liegen zwei Flächen auf (fast) gleicher Höhe – z. B. Wiese,
 * Weg und Wasser am Ufer –, unterscheiden sich die Bilder flächig: Genau diese Stellen flackern später im Video von Bild zu Bild.
 *
 *   node scripts/world/flimmer-check.mjs --comp <Komposition> [--every 45 | --frames 150,440] [--scale 0.5] [--max 0.05] [--workers 3]
 *
 * Bericht und markierte Bilder: output/flimmer/<Komposition>/. Exit 1, wenn in einem Bild mehr als --max Prozent der Fläche flimmert.
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {brauchtWelt, glFuer} from '../lib/gl.mjs';
import {ensureDir, parseArgs, ROOT} from '../lib/project.mjs';
import {findBrowserExecutable, makeBundle} from '../lib/remotion.mjs';

const args = parseArgs(process.argv.slice(2));
const comp = args.comp;
if (!comp) {
	console.error('Aufruf: node scripts/world/flimmer-check.mjs --comp <Komposition>');
	process.exit(1);
}
if (!brauchtWelt(comp, ROOT)) {
	console.log(`${comp}: keine WebGL-Welt (config/videos.json ohne "welt": "v2") – Flimmer-Prüfung nicht nötig.`);
	process.exit(0);
}
const scale = Number(args.scale ?? 0.5);
const max = Number(args.max ?? 0.05);
const outDir = ensureDir(path.join(ROOT, 'output', 'flimmer', comp));
const t0 = Date.now();
const serveUrl = await makeBundle();
const browserExecutable = findBrowserExecutable();
const chromiumOptions = {gl: glFuer(comp, ROOT)};
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const basis = {serveUrl, id: comp, browserExecutable, puppeteerInstance, chromiumOptions, timeoutInMilliseconds: 120000, logLevel: 'error'};
const composition = await selectComposition(basis);
const {durationInFrames, width, height} = composition;
const every = Number(args.every ?? 45);
const frames = args.frames ? String(args.frames).split(',').map(Number) : Array.from({length: Math.ceil(durationInFrames / every)}, (_, i) => Math.min(durationInFrames - 1, i * every + Math.floor(every / 2)));

const W = Math.round(width * scale);
const H = Math.round(height * scale);
const rgb = (png) => {
	const r = spawnSync(process.env.FFMPEG_PATH ?? 'ffmpeg', ['-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {input: png, maxBuffer: 64 * 1024 * 1024});
	if (r.status !== 0 || r.stdout.length !== W * H * 3) throw new Error(`Bild nicht lesbar: ${r.stderr}`);
	return r.stdout;
};
const bild = async (frame, probe) => {
	const {buffer} = await renderStill({...basis, composition, frame, scale, imageFormat: 'png', output: null, envVariables: probe ? {REMOTION_FLIMMER_PROBE: '1'} : {}});
	return buffer;
};
const K = 8; // Kachel: einzelne Kantenpixel zählen nicht, nur Flächen
const ergebnis = [];
const schlange = [...frames];
await Promise.all(
	Array.from({length: Number(args.workers ?? 3)}, async () => {
		while (schlange.length) {
			const frame = schlange.shift();
			const normal = await bild(frame, false);
			const a = rgb(normal);
			const b = rgb(await bild(frame, true));
			const kacheln = new Map();
			for (let i = 0; i < W * H; i++) {
				const d = Math.max(Math.abs(a[i * 3] - b[i * 3]), Math.abs(a[i * 3 + 1] - b[i * 3 + 1]), Math.abs(a[i * 3 + 2] - b[i * 3 + 2]));
				if (d <= 8) continue;
				const k = Math.floor(i / W / K) * 1000 + Math.floor((i % W) / K);
				kacheln.set(k, (kacheln.get(k) ?? 0) + 1);
			}
			const treffer = [...kacheln].filter(([, n]) => n >= 6);
			const anteil = (100 * treffer.reduce((s, [, n]) => s + n, 0)) / (W * H);
			const [k] = treffer.sort((x, y) => y[1] - x[1])[0] ?? [null];
			ergebnis.push({frame, anteil, ort: k === null ? null : [Math.round((((k % 1000) + 0.5) * K) / scale), Math.round(((Math.floor(k / 1000) + 0.5) * K) / scale)]});
			if (anteil > max) {
				const m = Buffer.from(a);
				for (const [q] of treffer) for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) m[((Math.floor(q / 1000) * K + y) * W + (q % 1000) * K + x) * 3] = 255;
				spawnSync(process.env.FFMPEG_PATH ?? 'ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', '-', path.join(outDir, `flimmern-${String(frame).padStart(4, '0')}.png`)], {input: m});
			}
		}
	}),
);
await puppeteerInstance.close({silent: true});
ergebnis.sort((x, y) => x.frame - y.frame);
const schlecht = ergebnis.filter((e) => e.anteil > max);
const zeilen = ergebnis.map((e) => `| ${e.frame} | ${(e.frame / composition.fps).toFixed(1)} s | ${e.anteil.toFixed(3)} % | ${e.ort ? `x ${e.ort[0]}, y ${e.ort[1]}` : '–'} | ${e.anteil > max ? '✘ flimmert' : '✔'} |`);
fs.writeFileSync(path.join(outDir, 'flimmer.md'), `# Flimmer-Prüfung ${comp}\n\nGrenze: ${max} % der Bildfläche\n\n| Frame | Zeit | kämpfende Fläche | stärkste Stelle | |\n|---:|---:|---:|---|---|\n${zeilen.join('\n')}\n`);
for (const e of schlecht) console.log(`✘ Frame ${e.frame}: ${e.anteil.toFixed(3)} % der Fläche flimmert (stärkste Stelle x ${e.ort[0]}, y ${e.ort[1]})`);
console.log(`${ergebnis.length} Prüfbilder in ${((Date.now() - t0) / 1000).toFixed(0)} s, höchster Wert ${Math.max(...ergebnis.map((e) => e.anteil)).toFixed(3)} %`);
if (schlecht.length) {
	console.error(`Zwei Flächen liegen auf gleicher Höhe (Z-Fighting) – Abstand oder Staffelung ergänzen, siehe CLAUDE.md. Markierte Bilder: ${path.relative(ROOT, outDir)}`);
	process.exit(1);
}
console.log('✔ Kein Flimmern gefunden.');
