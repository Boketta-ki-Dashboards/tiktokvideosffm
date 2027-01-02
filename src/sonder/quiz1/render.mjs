/* global process, console */
// Sonderproduktion Quiz Folge 1: node src/sonder/quiz1/render.mjs [--stills 0,300,…]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import {mkdirSync} from 'node:fs';
import {findBrowserExecutable as findBrowser} from '../../../scripts/lib/remotion.mjs';
const out = path.resolve('output/uebergabe-quiz1');
mkdirSync(out, {recursive: true});
const browserExecutable = typeof findBrowser === 'function' ? findBrowser() : findBrowser;
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: path.resolve('src/sonder/quiz1/index.tsx'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'Quiz1', browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000});
if (process.argv.includes('--thumb')) {
	const inputProps = {thumb: true};
	const c = await selectComposition({serveUrl, id: 'Quiz1', inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000});
	await renderStill({serveUrl, composition: c, inputProps, frame: 45, output: path.join(out, 'FrankfurtRedNews_Quiz_Folge1_Thumbnail.png'), browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000});
	console.log('FERTIG');
	process.exit(0);
}
const i = process.argv.indexOf('--stills');
if (i > 0) {
	for (const f of process.argv[i + 1].split(',').map(Number)) await renderStill({serveUrl, composition, frame: f, output: path.join(out, `still-${f}.png`), scale: 0.3, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000});
} else {
	const name = path.join(out, 'FrankfurtRedNews_Quiz_Folge1');
		let last = -1;
	await renderMedia({serveUrl, composition, codec: 'h264', crf: 18, pixelFormat: 'yuv420p', colorSpace: 'bt709', audioBitrate: '192k', audioCodec: 'aac', jpegQuality: 92, imageFormat: 'jpeg', outputLocation: `${name}.mp4`, browserExecutable, chromiumOptions, concurrency: 4, timeoutInMilliseconds: 120000,
		onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p > last) { last = p; console.log(`${p * 10} %`); } }});
}
console.log('FERTIG');
