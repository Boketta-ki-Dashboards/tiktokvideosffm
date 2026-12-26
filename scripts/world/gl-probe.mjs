#!/usr/bin/env node
/* global document */
/** Prüft, welche Remotion-Option `gl` auf dieser Maschine WebGL 2 liefert, und misst eine einfache Füllrate. */
import {openBrowser} from '@remotion/renderer';
import {findBrowserExecutable} from '../lib/remotion.mjs';

for (const gl of [null, 'angle', 'swangle', 'swiftshader']) {
	try {
		const b = await openBrowser('chrome', {browserExecutable: findBrowserExecutable(), chromiumOptions: {gl}});
		const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => undefined});
		await p.goto({url: 'about:blank', timeout: 10000});
		const r = await p.mainFrame().evaluate(() => {
			const c = document.createElement('canvas');
			c.width = 1080;
			c.height = 1920;
			const g = c.getContext('webgl2');
			if (!g) return 'KEIN WebGL 2';
			const e = g.getExtension('WEBGL_debug_renderer_info');
			return String(e && g.getParameter(e.UNMASKED_RENDERER_WEBGL));
		});
		console.log(`gl=${gl}: ${r}`);
		await b.close({silent: true});
	} catch (e) {
		console.log(`gl=${gl}: Fehler ${String(e.message).split('\n')[0]}`);
	}
}
process.exit(0);
