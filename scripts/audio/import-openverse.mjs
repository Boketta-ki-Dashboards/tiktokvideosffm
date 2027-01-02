#!/usr/bin/env node
/**
 * Audio Engine V1 – reale CC0-Aufnahmen aus Openverse suchen und (nur freigegeben) importieren.
 *
 *   node scripts/audio/import-openverse.mjs --search            # Kandidaten je Ziel → references/audio-engine/openverse-kandidaten.json
 *   node scripts/audio/import-openverse.mjs --import            # NUR IDs aus config/sfx-openverse.json → approved
 *   node scripts/audio/import-openverse.mjs --import --force atmo.station   # bewusst neu importieren
 *   … --strict                                                 # Netzwerkfehler = Exit 1 (Standard: Hinweis, Exit 0)
 *
 * Regeln (config/sfx-openverse.json → policy):
 *   - nur Lizenz CC0 (Openverse-Feld `license`), nur Quellen Freesound und Wikimedia Commons;
 *   - die Lizenz wird ZUSÄTZLICH auf der Originalseite geprüft (Freesound: Lizenz-Link der Sound-Seite;
 *     Wikimedia Commons: API-Feld LicenseShortName) – sonst kein Import;
 *   - redaktionelle Ausschlusswörter (Schreie, Sirenen, Demo, Jubel, Musik, Durchsagen …) in Titel/Tags;
 *   - keine automatische Übernahme: importiert wird nur, was in `approved` steht.
 * Openverse-Ausfall (HTTP 429/5xx, Zeitüberschreitung) blockiert keine Produktion: vorhandene Sounds bleiben nutzbar.
 *
 * Optional (kostenlos): eigene Openverse-API-Zugangsdaten als Umgebungsvariablen OPENVERSE_CLIENT_ID /
 * OPENVERSE_CLIENT_SECRET (höheres Kontingent). Ohne sie wird anonym gesucht.
 */
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, appendFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {measureAudio} from '../lib/audio-measure.mjs';
import {parseArgs, ROOT} from '../lib/project.mjs';
import {INDEX, LICENSES, MANIFEST, renderIndex, renderLicenses} from './build-sfx-index.mjs';

const args = parseArgs(process.argv.slice(2));
const CONFIG = JSON.parse(readFileSync(path.join(ROOT, 'config', 'sfx-openverse.json'), 'utf8'));
const CANDIDATES = path.join(ROOT, 'references', 'audio-engine', 'openverse-kandidaten.json');
const OUT_DIR = path.join(ROOT, 'public', 'sfx', 'openverse');
const UA = 'remotion-audio-engine/1.0 (Openverse importer; CC0 sound effects)';
const API = CONFIG.api.replace(/\/?$/, '/');
const today = new Date().toISOString().slice(0, 10);

class SoftFail extends Error {}

const summary = (line) => {
	console.log(line);
	if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let bearer = null;
const authHeader = async () => {
	const id = process.env.OPENVERSE_CLIENT_ID;
	const secret = process.env.OPENVERSE_CLIENT_SECRET;
	if (!id || !secret) return {};
	if (!bearer) {
		const res = await fetch(`${API}auth_tokens/token/`, {
			method: 'POST',
			headers: {'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA},
			body: new URLSearchParams({client_id: id, client_secret: secret, grant_type: 'client_credentials'}),
			signal: AbortSignal.timeout(30_000),
		});
		if (!res.ok) throw new SoftFail(`Openverse-Token: HTTP ${res.status}`);
		bearer = (await res.json()).access_token;
	}

	return {Authorization: `Bearer ${bearer}`};
};

/** GET mit Zeitlimit und Wiederholung; 429 → SoftFail mit der Wartezeit aus der Antwort. */
const get = async (url, {json = true, headers = {}, tries = 3, timeoutMs = 45_000} = {}) => {
	let last;
	for (let i = 0; i < tries; i++) {
		try {
			const res = await fetch(url, {headers: {'User-Agent': UA, ...headers}, signal: AbortSignal.timeout(timeoutMs)});
			if (res.status === 429) {
				const body = await res.text();
				throw new SoftFail(`HTTP 429 (Kontingent erschöpft) bei ${new URL(url).host}: ${body.slice(0, 160)}`);
			}

			if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
			if (!res.ok) throw new SoftFail(`HTTP ${res.status} bei ${url}`);
			return json ? await res.json() : Buffer.from(await res.arrayBuffer());
		} catch (e) {
			if (e instanceof SoftFail) throw e;
			last = e;
			await sleep(2000 * (i + 1));
		}
	}

	throw new SoftFail(`${new URL(url).host} nicht erreichbar: ${last?.message ?? last}`);
};

const getText = async (url) => (await get(url, {json: false})).toString('utf8');

const policy = CONFIG.policy;
const excluded = (item) => {
	const hay = ` ${[item.title, ...(item.tags ?? []).map((t) => t.name)].join(' ').toLowerCase()} `;
	return policy.excludeWords.find((w) => hay.includes(w.toLowerCase()));
};

/** Lizenz auf der ORIGINALSEITE prüfen – unabhängig von Openverse. */
export const verifySourceLicense = async (item) => {
	const checkedAt = new Date().toISOString();
	if (item.source === 'freesound' || item.provider === 'freesound') {
		const html = await getText(item.foreign_landing_url);
		// <a title="Go to the full license text" href="http://creativecommons.org/publicdomain/zero/1.0/" …> (Lizenzbox der Sound-Seite)
		const m = html.match(/<a\s+title="[^"]*license text"\s+href="(https?:\/\/creativecommons\.org\/[^"]+)"/i);
		const found = m?.[1] ?? null;
		return {
			verified: Boolean(found && /publicdomain\/zero\/1\.0\/?$/.test(found)),
			method: 'Freesound-Sound-Seite: Lizenz-Link der Lizenzbox (title="Go to the full license text")',
			page: item.foreign_landing_url,
			found,
			checkedAt,
		};
	}

	if (item.source === 'wikimedia_audio' || item.provider === 'wikimedia_audio') {
		const title = decodeURIComponent(new URL(item.foreign_landing_url).pathname.split('/').pop() ?? '');
		const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles=${encodeURIComponent(title)}`;
		const data = await get(api);
		const page = Object.values(data?.query?.pages ?? {})[0];
		const meta = page?.imageinfo?.[0]?.extmetadata ?? {};
		const short = meta.LicenseShortName?.value ?? null;
		const lic = meta.License?.value ?? null;
		return {
			verified: Boolean((short && /^cc0( 1\.0)?$/i.test(short.trim())) || (lic && lic.trim().toLowerCase() === 'cc0')),
			method: 'Wikimedia-Commons-API: extmetadata LicenseShortName/License',
			page: item.foreign_landing_url,
			found: short ?? lic,
			checkedAt,
		};
	}

	return {verified: false, method: 'unbekannte Quelle', page: item.foreign_landing_url, found: null, checkedAt};
};

const searchTarget = async (target) => {
	const seen = new Map();
	for (const q of target.queries) {
		const url = `${API}audio/?${new URLSearchParams({q, license: policy.licenses.join(','), source: policy.sources.join(','), page_size: '20', mature: 'false'})}`;
		const data = await get(url, {headers: await authHeader()});
		for (const item of data.results ?? []) {
			if (seen.has(item.id)) continue;
			const durationSec = (item.duration ?? 0) / 1000;
			const reasons = [];
			if (!policy.licenses.includes(item.license)) reasons.push(`Lizenz ${item.license}`);
			if (!policy.sources.includes(item.source)) reasons.push(`Quelle ${item.source}`);
			if (item.mature) reasons.push('mature');
			if (durationSec && (durationSec < policy.minDurationSec || durationSec > policy.maxDurationSec)) reasons.push(`Länge ${durationSec.toFixed(1)} s`);
			const word = excluded(item);
			if (word) reasons.push(`Ausschlusswort „${word.trim()}“`);
			const words = q.toLowerCase().split(/\s+/);
			const hay = `${item.title} ${(item.tags ?? []).map((t) => t.name).join(' ')}`.toLowerCase();
			const score = words.filter((w) => hay.includes(w)).length + (durationSec >= 30 ? 0.5 : 0);
			seen.set(item.id, {item, durationSec, reasons, score, query: q});
		}

		await sleep(1200);
	}

	const ok = [...seen.values()].filter((c) => !c.reasons.length).sort((a, b) => b.score - a.score || b.durationSec - a.durationSec);
	const out = [];
	for (const c of ok.slice(0, 8)) {
		const check = await verifySourceLicense(c.item);
		out.push({
			openverseId: c.item.id,
			title: c.item.title,
			creator: c.item.creator,
			source: c.item.source,
			durationSec: Math.round(c.durationSec * 10) / 10,
			tags: (c.item.tags ?? []).map((t) => t.name).slice(0, 15),
			landing: c.item.foreign_landing_url,
			license: `${c.item.license} ${c.item.license_version ?? ''}`.trim(),
			licenseCheck: check,
			query: c.query,
			score: c.score,
		});
		await sleep(800);
	}

	return {candidates: out, rejected: [...seen.values()].filter((c) => c.reasons.length).map((c) => ({openverseId: c.item.id, title: c.item.title, reasons: c.reasons}))};
};

const ffmpeg = (a) => {
	const res = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...a], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
	if (res.status !== 0) throw new Error(`ffmpeg ${a.join(' ')}\n${res.stderr.slice(-1500)}`);
	return res;
};

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

const importOne = async (target, openverseId, man, startSec) => {
	const item = await get(`${API}audio/${openverseId}/`, {headers: await authHeader()});
	if (!policy.licenses.includes(item.license)) throw new Error(`${openverseId}: Openverse-Lizenz ${item.license} – kein Import`);
	if (!policy.sources.includes(item.source)) throw new Error(`${openverseId}: Quelle ${item.source} – kein Import`);
	const word = excluded(item);
	if (word) throw new Error(`${openverseId}: Ausschlusswort „${word.trim()}“ – kein Import`);
	const check = await verifySourceLicense(item);
	if (!check.verified) throw new Error(`${openverseId}: Lizenz auf der Originalseite nicht als CC0 bestätigt (${check.found ?? 'nichts gefunden'}) – kein Import`);

	const original = await get(item.url, {json: false, timeoutMs: 180_000});
	const tmp = path.join(tmpdir(), `openverse-${openverseId}`);
	mkdirSync(tmp, {recursive: true});
	try {
		const ext = (item.filetype || path.extname(new URL(item.url).pathname).slice(1) || 'bin').replace(/[^a-z0-9]/gi, '');
		const raw = path.join(tmp, `original.${ext}`);
		writeFileSync(raw, original);
		const M = CONFIG.master;
		const total = measureAudio(raw).durationSec;
		const wanted = startSec ?? M.skipStartSec;
		const skip = total >= wanted + M.lengthSec ? wanted : 0;
		const len = Math.min(M.lengthSec, total - skip);
		if (len < 10) throw new Error(`${openverseId}: nur ${total.toFixed(1)} s – zu kurz für eine Atmo`);
		const seg = path.join(tmp, 'seg.wav');
		ffmpeg(['-i', raw, '-ss', String(skip), '-t', String(len), '-ac', '2', '-ar', String(M.sampleRate), '-c:a', 'pcm_s24le', seg]);
		const before = measureAudio(seg);
		let gain = M.lufsIntegrated - before.lufsIntegrated;
		if (before.truePeakDb + gain > M.truePeakDb) gain = M.truePeakDb - before.truePeakDb;
		mkdirSync(OUT_DIR, {recursive: true});
		const out = path.join(OUT_DIR, `${target.id}.mp3`);
		const f = M.fadeSec;
		ffmpeg(['-i', seg, '-af', `volume=${gain.toFixed(2)}dB,afade=t=in:d=${f},afade=t=out:st=${(len - f).toFixed(3)}:d=${f}`, '-c:a', 'libmp3lame', '-b:a', M.bitrate, '-ar', String(M.sampleRate), '-ac', '2', '-map_metadata', '-1', out]);
		const measured = measureAudio(out);
		const rel = path.relative(path.join(ROOT, 'public'), out).split(path.sep).join('/');
		man.sounds[target.id] = {
			file: rel,
			source: 'openverse',
			category: target.category,
			type: 'ambience',
			description: target.description,
			openverse: {
				id: item.id,
				title: item.title,
				creator: item.creator,
				creatorUrl: item.creator_url ?? null,
				originalSource: item.foreign_landing_url,
				provider: item.provider,
				source: item.source,
				fileUrl: item.url,
				filetype: item.filetype ?? ext,
				durationSec: (item.duration ?? 0) / 1000,
				tags: (item.tags ?? []).map((t) => t.name).slice(0, 20),
				detailUrl: `${API}audio/${item.id}/`,
			},
			license: {
				name: `CC0 ${item.license_version ?? '1.0'} (Public Domain Dedication)`,
				spdx: 'CC0-1.0',
				url: item.license_url ?? 'https://creativecommons.org/publicdomain/zero/1.0/',
				openverseField: item.license,
				sourcePageCheck: check,
			},
			retrieved: today,
			processing: [
				`Ausschnitt ${skip} s bis ${(skip + len).toFixed(1)} s des Originals`,
				`Pegel ${gain >= 0 ? '+' : ''}${gain.toFixed(1)} dB → integriert ${M.lufsIntegrated} LUFS, True Peak ≤ ${M.truePeakDb} dBTP`,
				`Ein-/Ausblendung je ${f} s, 48 kHz Stereo, MP3 ${M.bitrate}`,
			],
			originalSha256: sha256(original),
			measured: {
				onsetSec: measured.onsetSec,
				peakSec: measured.peakSec,
				durationSec: measured.durationSec,
				lufsMomentaryMax: measured.lufsMomentaryMax,
				lufsIntegrated: measured.lufsIntegrated,
				truePeakDb: measured.truePeakDb,
			},
			sha256: sha256(readFileSync(out)),
			bytes: readFileSync(out).length,
			generated: today,
			fallback: target.fallback,
		};
		summary(`✔ ${target.id}: „${item.title}“ von ${item.creator} (${item.source}, CC0, auf der Originalseite bestätigt) → ${rel} · ${measured.durationSec} s · ${measured.lufsIntegrated} LUFS`);
	} finally {
		rmSync(tmp, {recursive: true, force: true});
	}
};

const loadManifest = () =>
	existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {$comment: 'Automatisch geschrieben – nicht von Hand ändern.', version: 1, sounds: {}};

const saveManifest = (man) => {
	man.sounds = Object.fromEntries(Object.entries(man.sounds).sort(([a], [b]) => a.localeCompare(b)));
	writeFileSync(MANIFEST, `${JSON.stringify(man, null, '\t')}\n`);
	writeFileSync(INDEX, renderIndex(man));
	writeFileSync(LICENSES, renderLicenses(man));
};

const main = async () => {
	if (!args.search && !args.import) {
		console.log('Aufruf: node scripts/audio/import-openverse.mjs --search | --import [--force <id>] [--strict]');
		process.exit(2);
	}

	try {
		if (args.search) {
			const result = {$comment: 'Automatisch geschrieben von import-openverse.mjs --search. Nur Kandidaten – importiert wird erst nach Freigabe (config/sfx-openverse.json → approved).', generated: new Date().toISOString(), policy, targets: {}};
			for (const t of CONFIG.targets) {
				const r = await searchTarget(t);
				result.targets[t.id] = r;
				const ok = r.candidates.filter((c) => c.licenseCheck.verified).length;
				summary(`🔎 ${t.id}: ${r.candidates.length} Kandidaten (${ok} mit CC0 auf der Originalseite bestätigt), ${r.rejected.length} aussortiert`);
			}

			mkdirSync(path.dirname(CANDIDATES), {recursive: true});
			writeFileSync(CANDIDATES, `${JSON.stringify(result, null, '\t')}\n`);
			summary(`→ ${path.relative(ROOT, CANDIDATES)}`);
		}

		if (args.import) {
			const man = loadManifest();
			const force = typeof args.force === 'string' ? args.force.split(',') : [];
			const approved = CONFIG.approved ?? [];
			const refused = [];
			if (!approved.length) summary('ℹ Keine freigegebenen Openverse-IDs (config/sfx-openverse.json → approved) – nichts zu importieren.');
			for (const a of approved) {
				const target = CONFIG.targets.find((t) => t.id === a.id);
				if (!target) throw new Error(`approved: unbekanntes Ziel ${a.id}`);
				const prev = man.sounds[a.id];
				if (prev && prev.openverse?.id === a.openverseId && existsSync(path.join(ROOT, 'public', prev.file)) && !force.includes(a.id)) {
					summary(`= ${a.id}: bereits importiert (${prev.openverse.title})`);
					continue;
				}

				try {
					await importOne(target, a.openverseId, man, a.startSec);
					saveManifest(man);
					summary(`✓ ${a.id}: importiert (${man.sounds[a.id].openverse.title}, ${man.sounds[a.id].openverse.creator})`);
				} catch (e) {
					if (e instanceof SoftFail) throw e;
					// Lizenz-/Redaktionsprüfung verweigert: diesen Sound NICHT übernehmen, die übrigen weiter prüfen
					refused.push(`${a.id}: ${e.message}`);
					summary(`✖ ${a.id}: nicht übernommen – ${e.message}`);
				}

				await sleep(1000);
			}

			if (refused.length && args.strict) process.exit(1);
		}
	} catch (e) {
		if (e instanceof SoftFail) {
			summary(`⚠ Openverse/Quelle nicht verfügbar: ${e.message}`);
			summary('  Vorhandene Sounds bleiben unverändert nutzbar (Fallbacks laut config/sfx-openverse.json). Später erneut versuchen.');
			process.exit(args.strict ? 1 : 0);
		}

		throw e;
	}
};

await main();
