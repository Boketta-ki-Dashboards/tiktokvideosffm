#!/usr/bin/env node
/**
 * FRANKFURTREDNEWS BRAND INTRO LOCK – Prüfung vor Vertonung bzw. vor dem Render (config/brand-intro.json).
 *
 *   node scripts/voice/check-intro.mjs --comp <Komposition> [--vor-vertonung]
 *   node scripts/voice/check-intro.mjs --video <video-id> --comp <Komposition>
 *
 * Bricht mit Exit 1 ab, wenn Begrüßung, Schreibweise, Untertitel, Häufigkeit, Stimme oder Tempo nicht stimmen.
 */
import {appendFileSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {checkBrandIntro} from '../lib/brand-intro.mjs';
import {parseArgs, ROOT} from '../lib/project.mjs';

const args = parseArgs(process.argv.slice(2));
const comp = String(args.comp ?? '');
const videos = JSON.parse(readFileSync(path.join(ROOT, 'config', 'videos.json'), 'utf8'));
const videoId = String(args.video ?? videos[comp]?.videoId ?? '');
if (!comp || !videoId) {
	console.error('✖ --comp <Komposition> angeben (Video-ID aus config/videos.json).');
	process.exit(1);
}

const res = checkBrandIntro({comp, videoId, vorVertonung: Boolean(args['vor-vertonung'])});
const lines = [`Brand Intro Lock ${comp} (${videoId})${args['vor-vertonung'] ? ' – vor der Vertonung' : ''}:`, ...res.infos.map((s) => `✔ ${s}`), ...res.errors.map((s) => `✖ ${s}`)];
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Feste Begrüßung\n\n\`\`\`\n${lines.join('\n')}\n\`\`\`\n`);
if (res.errors.length > 0) {
	console.error('✖ Feste Begrüßung verletzt – Skript korrigieren (config/brand-intro.json), erst dann vertonen/rendern.');
	process.exit(1);
}
console.log('✔ Feste Begrüßung in Ordnung.');
