#!/usr/bin/env node
/**
 * Testbilder für die CI aus `config/ci-testbilder.json` – EIN Bundle, EIN Browser für alle Kompositionen
 * (früher: ein eigenes Webpack-Bundle pro Komposition → 133 Bundles, CI brach nach 20 Minuten ab).
 *
 *   node scripts/ci-stills.mjs --liste smoke     # bei jedem PR/Push auf main (Vertreter je Format + aktuelle Folge)
 *   node scripts/ci-stills.mjs --liste alle      # vollständige Bild-Regression aller Folgen (nur manuell)
 *   [--out output/stills] [--scale 0.5]
 *
 * Bricht mit Fehler ab, wenn eine Komposition fehlt oder ein Bild nicht gerendert werden kann.
 */
import fs from 'node:fs';
import path from 'node:path';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {ensureDir, parseArgs, ROOT} from './lib/project.mjs';
import {brauchtWelt} from './lib/gl.mjs';
import {findBrowserExecutable, makeBundle} from './lib/remotion.mjs';

const args = parseArgs(process.argv.slice(2));
const liste = args.liste ?? 'smoke';
const outDir = ensureDir(path.resolve(ROOT, args.out ?? 'output/stills'));
const scale = Number(args.scale ?? 0.5);
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'ci-testbilder.json'), 'utf8'));
const eintraege = config[liste];
if (!Array.isArray(eintraege) || eintraege.length === 0) {
	console.error(`Unbekannte oder leere Liste „${liste}“ (vorhanden: ${Object.keys(config).filter((k) => Array.isArray(config[k])).join(', ')})`);
	process.exit(1);
}

const t0 = Date.now();
const serveUrl = await makeBundle();
const browserExecutable = findBrowserExecutable();
// Zweiter Browser mit WebGL (swangle) nur, wenn eine Komposition die Frankfurt World 2.0 zeigt
const browser = new Map();
const holeBrowser = async (comp) => {
	const gl = brauchtWelt(comp, ROOT) ? 'swangle' : null;
	if (!browser.has(gl)) browser.set(gl, await openBrowser('chrome', {browserExecutable, chromiumOptions: gl ? {gl} : {}}));
	return {puppeteerInstance: browser.get(gl), chromiumOptions: gl ? {gl} : {}};
};
console.log(`Bundle bereit (${((Date.now() - t0) / 1000).toFixed(0)} s) – Liste „${liste}“: ${eintraege.length} Kompositionen`);

let bilder = 0;
const fehler = [];
try {
	for (const {comp, frames = [0]} of eintraege) {
		try {
			const {puppeteerInstance, chromiumOptions} = await holeBrowser(comp);
			const composition = await selectComposition({serveUrl, id: comp, browserExecutable, puppeteerInstance, chromiumOptions});
			for (const frame of frames) {
				const clamped = Math.min(frame, composition.durationInFrames - 1);
				const output = path.join(outDir, `${comp}-${String(clamped).padStart(4, '0')}.png`);
				await renderStill({composition, serveUrl, output, frame: clamped, scale, browserExecutable, puppeteerInstance, chromiumOptions, imageFormat: 'png'});
				bilder++;
			}
			console.log(`✔ ${comp} (${frames.length})`);
		} catch (err) {
			fehler.push(`${comp}: ${err instanceof Error ? err.message.split('\n')[0] : String(err)}`);
			console.error(`✘ ${comp}`);
		}
	}
} finally {
	for (const b of browser.values()) await b.close({silent: true});
}

console.log(`${bilder} Testbilder in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${path.relative(ROOT, outDir)}`);
if (fehler.length) {
	console.error(`\n${fehler.length} Komposition(en) fehlgeschlagen:\n- ${fehler.join('\n- ')}`);
	process.exit(1);
}
