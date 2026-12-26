/**
 * OpenGL-Option je Komposition. Die Frankfurt World 2.0 zeichnet mit WebGL 2; auf Runnern ohne GPU liefert nur `swangle` (SwiftShader) WebGL.
 * Ältere Folgen behalten `angle` (unverändert reproduzierbar). Eine Folge mit der neuen Welt trägt in config/videos.json `"welt": "v2"`
 * (geprüft von tests/frankfurt-world.test.ts).
 */
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';

const KOMPOSITION = /^(FrankfurtWorld-|WeltVorlage)/;

export const brauchtWelt = (id, root = process.cwd()) => {
	if (KOMPOSITION.test(id)) return true;
	const datei = path.join(root, 'config', 'videos.json');
	if (!existsSync(datei)) return false;
	const videos = JSON.parse(readFileSync(datei, 'utf8'));
	return videos[id]?.welt === 'v2' || videos[id.replace(/-[A-Za-z]+$/, '')]?.welt === 'v2';
};
export const glFuer = (id, root) => (brauchtWelt(id, root) ? 'swangle' : 'angle');
/** Für remotion.config.ts: Komposition aus den CLI-Argumenten erkennen (render/still <entry> <Komposition> …). */
export const glAusArgumenten = (argv, root) => (argv.some((a) => /^[A-Za-z0-9-]+$/.test(a) && brauchtWelt(a, root)) ? 'swangle' : 'angle');
