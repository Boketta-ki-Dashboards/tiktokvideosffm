#!/usr/bin/env node
/**
 * Vergleichs- und Übersichtsbilder der Frankfurt World 2.0 mit EINEM Bundle rendern.
 *   node scripts/world/stills.mjs [--nur BeforeAfter,Skyline] [--out output/world] [--showcase 0,120,…] [--kameratest 60,…] [--scale 1]
 */
import path from 'node:path';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {ensureDir, parseArgs, ROOT} from '../lib/project.mjs';
import {findBrowserExecutable, makeBundle} from '../lib/remotion.mjs';

const args = parseArgs(process.argv.slice(2));
const out = ensureDir(path.resolve(ROOT, args.out ?? 'output/world'));
const liste = (args.nur ?? 'BeforeAfter,Skyline,Mainufer,Landmarks,Lighting').split(',').filter((n) => n && n !== 'keine');
const zahlen = (v) => (v ? String(v).split(',').map(Number) : []);
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await makeBundle();
const browserExecutable = findBrowserExecutable();
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const bild = async (id, datei, frame = 0, scale = 1) => {
	const t = Date.now();
	const composition = await selectComposition({serveUrl, id, browserExecutable, puppeteerInstance, chromiumOptions});
	await renderStill({composition, serveUrl, output: path.join(out, datei), frame, scale, browserExecutable, puppeteerInstance, chromiumOptions, imageFormat: datei.endsWith('.png') ? 'png' : 'jpeg', timeoutInMilliseconds: 120000});
	console.log(`✔ ${datei} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
};
try {
	for (const n of liste) await bild(`FrankfurtWorld-${n}`, `FrankfurtWorld_V2_${n}.png`);
	for (const f of zahlen(args.showcase)) await bild('FrankfurtWorld-Showcase', `showcase-${String(f).padStart(4, '0')}.jpeg`, f, Number(args.scale ?? 1));
	for (const f of zahlen(args.kameratest)) await bild('FrankfurtWorld-CameraTest', `kameratest-${String(f).padStart(4, '0')}.jpeg`, f, Number(args.scale ?? 1));
} finally {
	await puppeteerInstance.close({silent: true});
}
