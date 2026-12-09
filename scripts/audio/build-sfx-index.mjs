#!/usr/bin/env node
/**
 * Audio Engine V1 – schreibt src/lib/sfx-v1-files.ts und references/audio-engine/LICENSES.md aus references/audio-engine/manifest.json
 * (Datei, Typ, Quelle, Länge, Einsatz/lautester Moment je Sound). Wird automatisch von generate-earshot-sfx.py und
 * import-openverse.mjs aufgerufen; `node scripts/audio/verify-sfx.mjs` prüft, dass die Datei aktuell ist.
 *
 *   node scripts/audio/build-sfx-index.mjs           # schreiben
 *   node scripts/audio/build-sfx-index.mjs --check   # nur prüfen (Exit 1, wenn veraltet)
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ROOT} from '../lib/project.mjs';

export const MANIFEST = path.join(ROOT, 'references', 'audio-engine', 'manifest.json');
export const INDEX = path.join(ROOT, 'src', 'lib', 'sfx-v1-files.ts');
export const LICENSES = path.join(ROOT, 'references', 'audio-engine', 'LICENSES.md');

const CATEGORY_TITLES = {
	cinematic: 'Cinematic & Motion',
	news: 'News & Dokumentation',
	data: 'Statistiken & Daten',
	map: 'Karten & Geografie',
	atmosphere: 'Realistische Atmosphäre',
	branding: 'Branding',
};

const cell = (t) => String(t ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

/** Lizenz- und Herkunftsnachweis aller Sounds (references/audio-engine/LICENSES.md) – aus dem Manifest erzeugt. */
export const renderLicenses = (manifest) => {
	const entries = Object.entries(manifest.sounds).sort(([a], [b]) => a.localeCompare(b));
	const lines = [
		'# Audio Engine V1 – Lizenzen und Herkunft',
		'',
		'> Automatisch erzeugt von `scripts/audio/build-sfx-index.mjs` aus `references/audio-engine/manifest.json` – nicht von Hand ändern.',
		'> Vollständige Angaben je Sound (Bauplan, Seed, Messwerte, Bearbeitungen, Prüfsummen, Originalaufnahmen): siehe Manifest.',
		'',
		'## Grundlagen',
		'',
		'- **Earshot** (https://github.com/Leonxlnx/earshot, Version 1.0.0, Commit `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97`): Code unter MIT-Lizenz.',
		'  Laut README („Licence“) gehört alles, was Earshot rendert (`make`, `sfx`, `kit`, `forge`), dem, der es rendert: frei nutzbar, auch',
		'  kommerziell, ohne Namensnennung. Die gelernten Klänge stammen aus gemeinfreien Aufnahmen (CC0 bzw. ausdrückliche Public-Domain-Widmung:',
		'  BigSoundBank, Kenney, VCSL, VSCO-2 CE, Karoryfer, CC0-Uploads auf Freesound); jede genutzte Aufnahme steht im Manifest unter',
		'  `provenance.recordings` (aus `earshot/data/*/CREDITS.md`). Es werden keine Modelle verwendet (keine Listening-Modelle installiert).',
		'  Nicht zu verwechseln mit dem gleichnamigen, fremden PyPI-Paket – installiert wird ausschließlich aus dem GitHub-Repository (Commit fest).',
		'- **Openverse** (https://openverse.org, API https://api.openverse.org/v1/): nur Aufnahmen mit Lizenz **CC0 1.0** (Public Domain Dedication,',
		'  https://creativecommons.org/publicdomain/zero/1.0/), Lizenz zusätzlich auf der Originalseite (Freesound/Wikimedia) geprüft,',
		'  nur nach ausdrücklicher Freigabe in `config/sfx-openverse.json → approved`. Namensnennung ist nicht verpflichtend, wird hier trotzdem geführt.',
		'- **Bisherige Bibliothek** (`public/sfx/*.wav`, selbst erzeugt mit FFmpeg; `public/sfx/premium/*.mp3`, ElevenLabs Sound Effects im',
		'  bezahlten Tarif): unverändert, eingefroren in `references/audio-engine/legacy-snapshot.json`.',
		'- Redaktionell: Alle Sounds sind Klang-Illustration (Sounddesign), **kein Originalton** eines berichteten Ereignisses.',
		'',
	];
	for (const [cat, title] of Object.entries(CATEGORY_TITLES)) {
		const rows = entries.filter(([, e]) => e.category === cat);
		if (rows.length === 0) continue;
		lines.push(`## ${title} (${rows.length})`, '', '| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |', '|---|---|---|---|---|---|---|');
		for (const [id, e] of rows) {
			let origin;
			let license;
			let date;
			if (e.source === 'openverse') {
				const o = e.openverse ?? {};
				origin = `„${cell(o.title)}“ von ${cell(o.creator)} (${cell(o.source)}, ${cell(o.originalSource)}; Openverse-ID ${cell(o.id)})`;
				license = `CC0 1.0 (Openverse + Originalseite geprüft)`;
				date = `Abruf ${cell(e.retrieved)}`;
			} else {
				const p = e.provenance ?? {};
				const from = (p.derivedFrom ?? []).length ? `, gelernt aus ${(p.derivedFrom ?? []).map((d) => `\`${cell(d)}\``).join(', ')}` : '';
				origin = `Earshot \`${cell(e.earshot?.tool)} ${cell(e.earshot?.design)}\`${from}`;
				license = 'Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD)';
				date = `erzeugt ${cell(e.generated)}`;
			}

			lines.push(`| \`${id}\` | \`public/${cell(e.file)}\` | ${cell(e.source)} | ${origin} | ${license} | ${date} | \`${cell(e.sha256).slice(0, 12)}…\` |`);
		}

		lines.push('');
	}

	return `${lines.join('\n')}`;
};

export const renderIndex = (manifest) => {
	const rows = Object.entries(manifest.sounds)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([id, e]) => {
			const m = e.measured ?? {};
			// Bezugspegel für die Mischung: One-Shots lautester Moment (Momentary max), Atmos integriert
			const lufs = e.type === 'ambience' ? m.lufsIntegrated : m.lufsMomentaryMax;
			if (![m.durationSec, m.onsetSec, m.peakSec, lufs].every(Number.isFinite)) throw new Error(`${id}: Messwerte fehlen im Manifest`);
			return `\t${JSON.stringify(id)}: {file: ${JSON.stringify(e.file)}, type: ${JSON.stringify(e.type)}, source: ${JSON.stringify(e.source)}, durationSec: ${m.durationSec}, onsetSec: ${m.onsetSec}, peakSec: ${m.peakSec}, lufs: ${Math.round(lufs * 10) / 10}},`;
		});
	return [
		'// Automatisch geschrieben von scripts/audio/build-sfx-index.mjs aus references/audio-engine/manifest.json – nicht von Hand ändern.',
		'// Audio Engine V1: freigegebene Dateien (public/sfx/earshot, public/sfx/openverse) mit gemessenem Einsatz, lautestem Moment und Bezugspegel.',
		'// lufs = One-Shot: lautester Moment (LUFS Momentary max) · Atmo: integrierte Lautheit (LUFS) – daraus berechnet src/lib/sfx-v1.ts die Lautstärke.',
		'export type SfxV1File = {file: string; type: \'oneshot\' | \'ambience\'; source: \'earshot\' | \'openverse\'; durationSec: number; onsetSec: number; peakSec: number; lufs: number};',
		'',
		'export const SFX_V1_FILES: Record<string, SfxV1File> = {',
		...rows,
		'};',
		'',
	].join('\n');
};

const main = () => {
	if (!existsSync(MANIFEST)) {
		console.error(`✘ ${path.relative(ROOT, MANIFEST)} fehlt`);
		process.exit(1);
	}

	const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
	const outputs = [
		[INDEX, renderIndex(manifest)],
		[LICENSES, renderLicenses(manifest)],
	];
	let stale = false;
	for (const [file, text] of outputs) {
		const current = existsSync(file) ? readFileSync(file, 'utf8') : '';
		if (process.argv.includes('--check')) {
			if (current !== text) {
				console.error(`✘ ${path.relative(ROOT, file)} ist veraltet – node scripts/audio/build-sfx-index.mjs`);
				stale = true;
			} else {
				console.log(`✔ ${path.relative(ROOT, file)} aktuell`);
			}
		} else if (current !== text) {
			writeFileSync(file, text);
			console.log(`✔ ${path.relative(ROOT, file)} geschrieben (${Object.keys(manifest.sounds).length} Sounds)`);
		} else {
			console.log(`= ${path.relative(ROOT, file)} unverändert`);
		}
	}

	if (stale) process.exit(1);
};

if (import.meta.url === `file://${process.argv[1]}`) {
	main();
}
