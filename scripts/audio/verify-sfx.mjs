#!/usr/bin/env node
/**
 * Audio Engine V1 – Prüfung der Soundbibliothek (läuft in CI und im Workflow „Audio-Bibliothek“, braucht nur Node + FFmpeg).
 *
 *   node scripts/audio/verify-sfx.mjs                 # alles prüfen (Exit 1 bei Fehlern)
 *   node scripts/audio/verify-sfx.mjs --quick         # ohne Dekodieren (nur Manifest, Pfade, Prüfsummen, Index, Altbestand)
 *   node scripts/audio/verify-sfx.mjs --json out.json # Bericht zusätzlich als JSON
 *   node scripts/audio/verify-sfx.mjs --write-legacy-snapshot   # NUR einmalig: Altbestand einfrieren
 *
 * Geprüft wird:
 *  1. Manifest (references/audio-engine/manifest.json): Pflichtfelder, Herkunft, Lizenz (Earshot-Ausgabe bzw. CC0 mit
 *     Prüfung der Originalseite), Abrufdatum, Bearbeitungen, Prüfsummen.
 *  2. Dateien: relativer Pfad unter public/sfx/earshot|openverse, vorhanden, SHA-256 und Größe stimmen, keine
 *     unregistrierten Dateien, Größenbudget.
 *  3. Technik (FFmpeg): 48 kHz Stereo, Format, Länge, Pegel (One-Shots ≈ −16 LUFS Momentary max, Atmos −23 LUFS integriert),
 *     True Peak ≤ −1 dBTP (+ MP3-Toleranz), kein Clipping, kein Gleichanteil, kein Stummschnitt.
 *  4. src/lib/sfx-v1-files.ts ist aktuell; references/audio-engine/LICENSES.md nennt jeden Sound.
 *  5. Altbestand (public/sfx/*.wav, public/sfx/premium/*.mp3, SFX_LIBRARY, Premium-Manifest) ist byte-gleich zum
 *     eingefrorenen Stand references/audio-engine/legacy-snapshot.json → fertige Folgen klingen unverändert.
 */
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {measureAudio} from '../lib/audio-measure.mjs';
import {ffprobeJson} from '../lib/ffmpeg.mjs';
import {parseArgs, ROOT} from '../lib/project.mjs';
import {INDEX, LICENSES, MANIFEST, renderIndex, renderLicenses} from './build-sfx-index.mjs';

const args = parseArgs(process.argv.slice(2));
const PUBLIC = path.join(ROOT, 'public');
const SNAPSHOT = path.join(ROOT, 'references', 'audio-engine', 'legacy-snapshot.json');
const EARSHOT_CONFIG = path.join(ROOT, 'config', 'sfx-earshot.json');
const OPENVERSE_CONFIG = path.join(ROOT, 'config', 'sfx-openverse.json');

/** Grenzwerte (gleiche Norm wie generate-earshot-sfx.py / import-openverse.mjs). */
export const LIMITS = {
	sampleRate: 48000,
	channels: 2,
	oneshot: {lufsMax: -16, lufsTolerance: 0.6, minLufs: -32, maxDurationSec: 10, maxBytes: 1_200_000},
	ambience: {lufsIntegrated: -23, lufsTolerance: 1, minDurationSec: 10, maxDurationSec: 60, maxBytes: 1_200_000},
	truePeakDb: -1,
	truePeakToleranceDb: {wav: 0.15, mp3: 0.6},
	maxDcOffset: 0.01,
	maxLibraryBytes: 15_000_000,
	durationToleranceSec: 0.03,
};

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

const legacyState = () => {
	const files = {};
	const dirs = [path.join(PUBLIC, 'sfx'), path.join(PUBLIC, 'sfx', 'premium')];
	for (const dir of dirs) {
		for (const f of readdirSync(dir).sort()) {
			const p = path.join(dir, f);
			if (statSync(p).isFile()) {
				files[path.relative(PUBLIC, p).split(path.sep).join('/')] = sha256(readFileSync(p));
			}
		}
	}

	const sfxTs = readFileSync(path.join(ROOT, 'src', 'lib', 'sfx.ts'), 'utf8');
	const library = {};
	for (const m of sfxTs.matchAll(/^\t(\w+): \{file: '([^']+)', volume: ([\d.]+)/gm)) {
		library[m[1]] = {file: m[2], volume: Number(m[3])};
	}

	return {files, library, premiumManifestSha256: sha256(readFileSync(path.join(ROOT, 'src', 'lib', 'sfx-premium.ts')))};
};

const main = () => {
	const errors = [];
	const warnings = [];
	const fail = (m) => errors.push(m);
	const warn = (m) => warnings.push(m);

	if (args['write-legacy-snapshot']) {
		if (existsSync(SNAPSHOT) && !args.force) {
			console.error(`✘ ${rel(SNAPSHOT)} existiert bereits – der Altbestand wird nur EINMAL eingefroren (--force nur bewusst).`);
			process.exit(1);
		}

		const state = legacyState();
		writeFileSync(
			SNAPSHOT,
			`${JSON.stringify(
				{
					$comment:
						'Eingefrorener Altbestand der Soundbibliothek (Engine „legacy“) vom 09.12.2026: Dateien, Lautstärken und ElevenLabs-Premium-Manifest. verify-sfx.mjs und tests/audio-engine.test.ts prüfen, dass sich nichts davon ändert – fertige Folgen #01–#29 und Format-A-Folgen klingen bei jedem Render gleich.',
					frozen: '2026-12-09',
					...state,
				},
				null,
				'\t',
			)}\n`,
		);
		console.log(`✔ ${rel(SNAPSHOT)} geschrieben (${Object.keys(state.files).length} Dateien, ${Object.keys(state.library).length} Namen)`);
		return;
	}

	// 1 + 2: Manifest und Dateien
	const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
	const earshotConfig = JSON.parse(readFileSync(EARSHOT_CONFIG, 'utf8'));
	const openverseConfig = JSON.parse(readFileSync(OPENVERSE_CONFIG, 'utf8'));
	const entries = Object.entries(manifest.sounds);
	const earshotSounds = new Map((earshotConfig.sounds ?? []).map((x) => [x.id, x]));
	const report = {sounds: {}, totals: {}};
	let libraryBytes = 0;
	const registered = new Set();
	for (const [id, e] of entries) {
		const where = `${id}:`;
		if (!/^[a-z]+\.[a-z0-9.-]+$/.test(id)) fail(`${where} ungültige ID`);
		for (const k of ['file', 'source', 'category', 'type', 'description', 'license', 'processing', 'measured', 'sha256', 'bytes']) {
			if (e[k] === undefined || e[k] === null || e[k] === '') fail(`${where} Feld „${k}“ fehlt`);
		}

		if (!['oneshot', 'ambience'].includes(e.type)) fail(`${where} Typ ${e.type}`);
		if (!['cinematic', 'news', 'data', 'map', 'atmosphere', 'branding'].includes(e.category)) fail(`${where} Kategorie ${e.category}`);
		if (typeof e.file !== 'string' || path.isAbsolute(e.file) || e.file.includes('..') || e.file.includes('\\') || !/^sfx\/(earshot|openverse)\/[a-z0-9.-]+\.(wav|mp3)$/.test(e.file)) {
			fail(`${where} Pfad „${e.file}“ muss relativ unter sfx/earshot/ bzw. sfx/openverse/ liegen`);
			continue;
		}

		if (!e.file.startsWith(`sfx/${e.source}/`)) fail(`${where} Datei liegt nicht im Ordner der Quelle ${e.source}`);
		if (path.basename(e.file).replace(/\.(wav|mp3)$/, '') !== id) fail(`${where} Dateiname passt nicht zur ID`);
		if (!Array.isArray(e.processing) || e.processing.length === 0) fail(`${where} Bearbeitungen fehlen`);
		const abs = path.join(PUBLIC, e.file);
		registered.add(path.resolve(abs));
		if (!existsSync(abs)) {
			fail(`${where} Datei fehlt (${e.file})`);
			continue;
		}

		const buf = readFileSync(abs);
		libraryBytes += buf.length;
		if (sha256(buf) !== e.sha256) fail(`${where} SHA-256 stimmt nicht (Datei geändert, Manifest nicht?)`);
		if (buf.length !== e.bytes) fail(`${where} Größe ${buf.length} ≠ Manifest ${e.bytes}`);
		const lim = LIMITS[e.type];
		if (buf.length > lim.maxBytes) fail(`${where} ${(buf.length / 1e6).toFixed(2)} MB > ${(lim.maxBytes / 1e6).toFixed(1)} MB`);

		if (e.source === 'earshot') {
			const cfg = earshotSounds.get(id);
			if (!cfg) fail(`${where} nicht in config/sfx-earshot.json`);
			if (e.earshot?.commit !== earshotConfig.earshot.commit) fail(`${where} mit anderem Earshot-Commit erzeugt (${e.earshot?.commit})`);
			if (!e.earshot?.design || !e.earshot?.tool) fail(`${where} Earshot-Bauplan fehlt`);
			if (!/^https:\/\/github\.com\/Leonxlnx\/earshot\//.test(e.license?.url ?? '')) fail(`${where} Lizenz-URL muss auf das offizielle Earshot-Repository zeigen`);
			if (e.license?.toolLicense !== 'MIT') fail(`${where} Werkzeuglizenz fehlt`);
			if (!e.provenance?.origin) fail(`${where} Herkunft (provenance) fehlt`);
			if (!e.generated) fail(`${where} Erzeugungsdatum fehlt`);
			if (e.audit && e.audit.ok === false) warn(`${where} Earshot-Prüfung: ${e.audit.summary}`);
		} else if (e.source === 'openverse') {
			const o = e.openverse ?? {};
			for (const k of ['id', 'title', 'creator', 'originalSource', 'source', 'fileUrl']) {
				if (!o[k]) fail(`${where} Openverse-Feld „${k}“ fehlt`);
			}

			if (e.license?.spdx !== 'CC0-1.0') fail(`${where} nur CC0 erlaubt (gefunden ${e.license?.spdx})`);
			if (!/creativecommons\.org\/publicdomain\/zero\/1\.0/.test(e.license?.url ?? '')) fail(`${where} CC0-Lizenz-URL fehlt`);
			if (e.license?.sourcePageCheck?.verified !== true) fail(`${where} Lizenz nicht auf der Originalseite bestätigt`);
			if (!/^\d{4}-\d{2}-\d{2}$/.test(e.retrieved ?? '')) fail(`${where} Abrufdatum fehlt`);
			if (!/^[0-9a-f]{64}$/.test(e.originalSha256 ?? '')) fail(`${where} Prüfsumme des Originals fehlt`);
			const approved = (openverseConfig.approved ?? []).find((a) => a.id === id);
			if (!approved) fail(`${where} nicht (mehr) in config/sfx-openverse.json → approved`);
			else if (approved.openverseId !== o.id) fail(`${where} freigegebene Openverse-ID ${approved.openverseId} ≠ importiert ${o.id}`);
		} else {
			fail(`${where} unbekannte Quelle ${e.source}`);
		}

		const r = {file: e.file, type: e.type, source: e.source, bytes: buf.length};
		report.sounds[id] = r;
		if (args.quick) continue;

		// 3: Technik
		const probe = ffprobeJson(abs).streams.find((s) => s.codec_type === 'audio');
		const ext = path.extname(e.file).slice(1);
		const codecOk = ext === 'wav' ? probe?.codec_name === 'pcm_s16le' : probe?.codec_name === 'mp3';
		if (!codecOk) fail(`${where} Codec ${probe?.codec_name} passt nicht zu .${ext}`);
		if (Number(probe?.sample_rate) !== LIMITS.sampleRate) fail(`${where} ${probe?.sample_rate} Hz statt 48 kHz`);
		if (Number(probe?.channels) !== LIMITS.channels) fail(`${where} ${probe?.channels} Kanäle statt Stereo`);
		const m = measureAudio(abs);
		Object.assign(r, {
			durationSec: m.durationSec,
			lufsMomentaryMax: m.lufsMomentaryMax,
			lufsIntegrated: m.lufsIntegrated,
			truePeakDb: m.truePeakDb,
			samplePeakDb: m.samplePeakDb,
			clippedSamples: m.clippedSamples,
			dcOffset: m.dcOffset,
			onsetSec: m.onsetSec,
			peakSec: m.peakSec,
		});
		if (Math.abs(m.durationSec - e.measured.durationSec) > LIMITS.durationToleranceSec + (ext === 'mp3' ? 0.06 : 0)) {
			fail(`${where} Länge ${m.durationSec.toFixed(3)} s ≠ Manifest ${e.measured.durationSec} s`);
		}

		const tpLimit = LIMITS.truePeakDb + LIMITS.truePeakToleranceDb[ext];
		if (m.truePeakDb > tpLimit) fail(`${where} True Peak ${m.truePeakDb.toFixed(2)} dBTP > ${tpLimit} dBTP`);
		if (m.clippedSamples > 0) fail(`${where} ${m.clippedSamples} geclippte Samples`);
		if (Math.abs(m.dcOffset) > LIMITS.maxDcOffset) fail(`${where} Gleichanteil ${m.dcOffset.toFixed(4)}`);
		if (e.type === 'oneshot') {
			if (m.durationSec > LIMITS.oneshot.maxDurationSec) fail(`${where} ${m.durationSec.toFixed(2)} s – zu lang für einen One-Shot`);
			if (m.lufsMomentaryMax > LIMITS.oneshot.lufsMax + LIMITS.oneshot.lufsTolerance) fail(`${where} ${m.lufsMomentaryMax.toFixed(1)} LUFS M-max > Norm −16`);
			if (m.lufsMomentaryMax < LIMITS.oneshot.minLufs) fail(`${where} ${m.lufsMomentaryMax.toFixed(1)} LUFS M-max – praktisch stumm`);
			// kürzer als 400 ms bzw. vom True Peak begrenzt: leiser als −16 ist erlaubt, wird nur dokumentiert
			if (m.lufsMomentaryMax < LIMITS.oneshot.lufsMax - 6) warn(`${where} ${m.lufsMomentaryMax.toFixed(1)} LUFS M-max (kurz/transientenreich, durch True Peak begrenzt)`);
			if (Math.abs(m.peakSec - e.measured.peakSec) > 0.02 + (ext === 'mp3' ? 0.05 : 0)) fail(`${where} lautester Moment ${m.peakSec} s ≠ Manifest ${e.measured.peakSec} s`);
		} else {
			if (m.durationSec < LIMITS.ambience.minDurationSec || m.durationSec > LIMITS.ambience.maxDurationSec) fail(`${where} Atmo-Länge ${m.durationSec.toFixed(1)} s`);
			if (Math.abs(m.lufsIntegrated - LIMITS.ambience.lufsIntegrated) > LIMITS.ambience.lufsTolerance) fail(`${where} ${m.lufsIntegrated.toFixed(1)} LUFS integriert ≠ −23`);
		}
	}

	report.totals.libraryBytes = libraryBytes;
	if (libraryBytes > LIMITS.maxLibraryBytes) fail(`Bibliothek ${(libraryBytes / 1e6).toFixed(1)} MB > ${LIMITS.maxLibraryBytes / 1e6} MB`);

	// unregistrierte Dateien
	for (const dir of ['earshot', 'openverse']) {
		const d = path.join(PUBLIC, 'sfx', dir);
		if (!existsSync(d)) continue;
		for (const f of readdirSync(d)) {
			if (f.startsWith('.')) continue;
			if (!registered.has(path.resolve(path.join(d, f)))) fail(`public/sfx/${dir}/${f}: nicht im Manifest (keine Datei ohne Herkunfts-/Lizenznachweis)`);
		}
	}

	// Konfiguration ↔ Manifest
	for (const id of earshotSounds.keys()) {
		if (!manifest.sounds[id]) fail(`${id}: in config/sfx-earshot.json, aber nicht erzeugt (python scripts/audio/generate-earshot-sfx.py --only ${id})`);
	}

	for (const t of openverseConfig.targets ?? []) {
		if (!manifest.sounds[t.id]) {
			if (!t.fallback || !manifest.sounds[t.fallback]) fail(`${t.id}: weder importiert noch Fallback vorhanden`);
			else warn(`${t.id}: noch nicht importiert → Fallback ${t.fallback}`);
		}
	}

	// 4: Index und Lizenzdokument
	if (!existsSync(INDEX) || readFileSync(INDEX, 'utf8') !== renderIndex(manifest)) fail(`${rel(INDEX)} veraltet – node scripts/audio/build-sfx-index.mjs`);
	if (!existsSync(LICENSES) || readFileSync(LICENSES, 'utf8') !== renderLicenses(manifest)) {
		fail(`${rel(LICENSES)} fehlt oder ist veraltet – node scripts/audio/build-sfx-index.mjs`);
	} else {
		const lic = readFileSync(LICENSES, 'utf8');
		for (const [id] of entries) {
			if (!lic.includes(`\`${id}\``)) fail(`${rel(LICENSES)} nennt \`${id}\` nicht`);
		}
	}

	// 5: Altbestand
	if (!existsSync(SNAPSHOT)) {
		fail(`${rel(SNAPSHOT)} fehlt`);
	} else {
		const frozen = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
		const now = legacyState();
		for (const [f, h] of Object.entries(frozen.files)) {
			if (now.files[f] !== h) fail(`Altbestand public/${f} ${now.files[f] ? 'geändert' : 'fehlt'} – fertige Folgen würden anders klingen`);
		}

		for (const f of Object.keys(now.files)) {
			if (!frozen.files[f]) fail(`public/${f}: neue Datei im Altbestand-Ordner – V1-Sounds gehören nach public/sfx/earshot|openverse`);
		}

		if (JSON.stringify(now.library) !== JSON.stringify(frozen.library)) fail('SFX_LIBRARY (src/lib/sfx.ts) geändert – Lautstärken/Dateien der fertigen Folgen sind eingefroren');
		if (now.premiumManifestSha256 !== frozen.premiumManifestSha256) fail('src/lib/sfx-premium.ts geändert – das ElevenLabs-Premium-Manifest wird nur von elevenlabs-sfx.mjs geschrieben');
		report.legacy = {files: Object.keys(frozen.files).length, names: Object.keys(frozen.library).length};
	}

	report.errors = errors;
	report.warnings = warnings;
	const bySource = {};
	const byCategory = {};
	for (const [, e] of entries) {
		bySource[e.source] = (bySource[e.source] ?? 0) + 1;
		byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;
	}

	report.totals = {...report.totals, sounds: entries.length, bySource, byCategory};
	if (typeof args.json === 'string') writeFileSync(path.resolve(args.json), `${JSON.stringify(report, null, '\t')}\n`);

	console.log(`Audio Engine V1 – ${entries.length} Sounds (${Object.entries(bySource).map(([k, v]) => `${k} ${v}`).join(', ')}), ${(libraryBytes / 1e6).toFixed(2)} MB`);
	console.log(`  Kategorien: ${Object.entries(byCategory).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
	if (!args.quick) console.log('  Technik: 48 kHz Stereo, Pegel, True Peak, Clipping, Gleichanteil, Länge geprüft');
	if (report.legacy) console.log(`  Altbestand: ${report.legacy.files} Dateien, ${report.legacy.names} Namen unverändert`);
	for (const w of warnings) console.log(`  ⚠ ${w}`);
	for (const e of errors) console.log(`  ✘ ${e}`);
	if (process.env.GITHUB_STEP_SUMMARY) {
		writeFileSync(
			process.env.GITHUB_STEP_SUMMARY,
			[`### Soundbibliothek: ${errors.length ? `✘ ${errors.length} Fehler` : '✔ in Ordnung'}`, '', `${entries.length} Sounds · ${(libraryBytes / 1e6).toFixed(2)} MB`, ...errors.map((e) => `- ✘ ${e}`), ...warnings.map((w) => `- ⚠ ${w}`), ''].join('\n'),
			{flag: 'a'},
		);
	}

	if (errors.length) {
		console.log(`✘ ${errors.length} Fehler`);
		process.exit(1);
	}

	console.log('✔ Soundbibliothek in Ordnung');
};

if (import.meta.url === `file://${process.argv[1]}`) {
	main();
}
