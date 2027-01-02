/**
 * FrankfurtRedNews Audio Engine V1: Engine-Auswahl, Abwärtskompatibilität (fertige Folgen klingen unverändert),
 * Katalog ↔ Dateien ↔ Manifest ↔ Lizenzen, Varianten, sensible Themen, Ausrichtung, Atmo-Schleifen.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {audioEngineForEpisode, DEFAULT_AUDIO_ENGINE, LEGACY_ERKLAERT_EPISODES, LEGACY_FORMAT_A_COMPOSITIONS} from '../src/lib/audio-engine.ts';
import {resolveSfx, SFX_LIBRARY, type SfxName} from '../src/lib/sfx.ts';
import {
	ambienceEnvelope,
	ambienceLoop,
	LEGACY_TO_V1,
	resolveSfxFor,
	SFX_V1,
	SFX_V1_DEFAULT_VARIANT,
	SFX_V1_FAMILIES,
	SFX_V1_IDS,
	sfxStartFrame,
	sfxV1FileFor,
	type SfxFamily,
	thinCuts,
	volumeForLevel,
} from '../src/lib/sfx-v1.ts';
import {SFX_V1_FILES} from '../src/lib/sfx-v1-files.ts';
// @ts-expect-error – reines JS-Modul ohne Typen
import {renderIndex, renderLicenses} from '../scripts/audio/build-sfx-index.mjs';

const root = new URL('../', import.meta.url);
const read = (f: string) => readFileSync(new URL(f, root), 'utf8');
const manifest = JSON.parse(read('references/audio-engine/manifest.json'));
const earshotConfig = JSON.parse(read('config/sfx-earshot.json'));
const openverseConfig = JSON.parse(read('config/sfx-openverse.json'));
const snapshot = JSON.parse(read('references/audio-engine/legacy-snapshot.json'));
const legacyNames = Object.keys(SFX_LIBRARY) as SfxName[];
const sha = (f: string) => createHash('sha256').update(readFileSync(new URL(f, root))).digest('hex');

/** Alle Format-B-Folgen im Repository (Folgennummer aus der Episode-Definition). */
const episodeFiles = readdirSync(new URL('src/videos/', root))
	.filter((d) => d.startsWith('frankfurt-erklaert-'))
	.flatMap((d) => readdirSync(new URL(`src/videos/${d}/`, root)).filter((f) => f.endsWith('.tsx')).map((f) => `src/videos/${d}/${f}`))
	.map((f) => ({f, src: read(f)}))
	.filter(({src}) => /:\s*ErklaertEpisode\s*=\s*\{/.test(src));

test('Engine-Auswahl: #01–#29 bleiben legacy, jede neue Folge bekommt V1', () => {
	assert.equal(DEFAULT_AUDIO_ENGINE, 'v1');
	assert.equal(LEGACY_ERKLAERT_EPISODES.length, 29);
	assert.equal(LEGACY_ERKLAERT_EPISODES[0], '#01');
	assert.equal(LEGACY_ERKLAERT_EPISODES[28], '#29');
	assert.ok(Object.isFrozen(LEGACY_ERKLAERT_EPISODES), 'Liste der fertigen Folgen ist eingefroren');
	assert.equal(audioEngineForEpisode('#01'), 'legacy');
	assert.equal(audioEngineForEpisode('#29'), 'legacy');
	assert.equal(audioEngineForEpisode('#30'), 'v1');
	assert.equal(audioEngineForEpisode('#31'), 'v1');
	assert.equal(audioEngineForEpisode('#30', 'legacy'), 'legacy', 'ausdrückliche Wahl hat Vorrang');
	assert.equal(audioEngineForEpisode('#29', 'v1'), 'v1');
});

test('alle fertigen Format-B-Folgen laufen weiter mit der bisherigen Bibliothek (kein audio-Feld, Nummer ≤ #29)', () => {
	assert.ok(episodeFiles.length >= 29, `nur ${episodeFiles.length} Folgen gefunden`);
	for (const {f, src} of episodeFiles) {
		const ep = /episode:\s*'(#\d+)'/.exec(src)?.[1];
		assert.ok(ep, `${f}: keine Folgennummer`);
		if (LEGACY_ERKLAERT_EPISODES.includes(ep)) {
			assert.doesNotMatch(src, /^\s*audio:/m, `${f}: fertige Folge ${ep} darf ihre Engine nicht ändern`);
			assert.equal(audioEngineForEpisode(ep), 'legacy');
		}
	}
});

test('jeder SfxProvider wählt die Engine ausdrücklich; Format-A-Folgen sind auf legacy festgelegt', () => {
	const files = (dir: string): string[] =>
		readdirSync(new URL(dir, root), {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? files(`${dir}${e.name}/`) : e.name.endsWith('.tsx') ? [`${dir}${e.name}`] : []));
	let providers = 0;
	for (const f of files('src/')) {
		const src = read(f);
		for (const m of src.matchAll(/<SfxProvider\s([^>]*)>/g)) {
			providers++;
			assert.match(m[1], /\bengine=/, `${f}: <SfxProvider> ohne engine`);
		}
	}

	assert.ok(providers >= 4);
	const formatA: Record<string, string> = {
		FrankfurtWorldwide: 'src/videos/frankfurt-2026-10-31-international/FrankfurtWorldwide.tsx',
		FrankfurtPoliceRights: 'src/videos/frankfurt-2026-11-polizeikontrollen/FrankfurtPoliceRights.tsx',
		FrankfurtNov20Forecast: 'src/videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20Forecast.tsx',
	};
	assert.deepEqual(Object.keys(formatA), [...LEGACY_FORMAT_A_COMPOSITIONS]);
	for (const f of Object.values(formatA)) {
		assert.match(read(f), /<SfxProvider[^>]*engine="legacy"/, `${f} muss engine="legacy" setzen`);
	}

	// Premium-Fassung: Ton nur aus dem unsichtbar gemounteten Original – keine eigenen Effekte, kein zweiter Provider
	const premium = read('src/videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20ForecastPremium.tsx');
	assert.doesNotMatch(premium, /<Sfx\b|<SfxProvider\b/);
	const sfxComponent = read('src/components/audio/Sfx.tsx');
	assert.match(sfxComponent, /createContext<SfxSettings>\(\{enabled: false/, 'ohne Provider kein Ton (keine Doppel-Sounds)');
});

test('legacy-Engine löst jeden bisherigen Namen exakt wie bisher auf (Datei, Lautstärke, Start bei at)', () => {
	for (const n of legacyNames) {
		const r = resolveSfxFor('legacy', n);
		const old = resolveSfx(n);
		assert.ok(r);
		assert.equal(r.src, old.src, n);
		assert.equal(r.volume, old.volume, n);
		assert.equal(r.leadSec, 0, n);
		assert.equal(r.premium, old.premium, n);
		assert.equal(sfxStartFrame(37.4, r, 30), 37);
	}
});

test('Altbestand ist byte-gleich zum eingefrorenen Stand (Dateien, SFX_LIBRARY, Premium-Manifest)', () => {
	assert.equal(snapshot.frozen, '2026-12-09');
	for (const [f, h] of Object.entries(snapshot.files as Record<string, string>)) {
		assert.equal(sha(`public/${f}`), h, `public/${f} verändert`);
	}

	const lib = Object.fromEntries(legacyNames.map((n) => [n, {file: SFX_LIBRARY[n].file, volume: SFX_LIBRARY[n].volume}]));
	assert.deepEqual(lib, snapshot.library);
	assert.equal(sha('src/lib/sfx-premium.ts'), snapshot.premiumManifestSha256, 'ElevenLabs-Premium-Manifest nie von Hand ändern');
});

test('V1-Katalog ↔ Dateien ↔ Manifest ↔ Konfiguration sind vollständig und konsistent', () => {
	const fileIds = Object.keys(SFX_V1_FILES);
	assert.ok(fileIds.length >= 35, `nur ${fileIds.length} Sounds`);
	for (const id of fileIds) {
		assert.ok(SFX_V1_IDS.includes(id as never), `${id}: Datei ohne Katalogeintrag`);
		const e = manifest.sounds[id];
		assert.equal(SFX_V1[id as keyof typeof SFX_V1].category, e.category, `${id}: Kategorie Katalog ≠ Manifest`);
		assert.equal(SFX_V1_FILES[id].type, e.type);
		assert.equal(SFX_V1[id as keyof typeof SFX_V1].tier === 'bed', e.type === 'ambience', `${id}: Atmo ↔ Ebene bed`);
		const file = SFX_V1_FILES[id].file;
		assert.match(file, /^sfx\/(earshot|openverse)\/[a-z0-9.-]+\.(wav|mp3)$/, `${id}: relativer Pfad`);
		assert.ok(existsSync(new URL(`public/${file}`, root)), `${id}: public/${file} fehlt`);
	}

	for (const id of SFX_V1_IDS) {
		const {id: resolved} = sfxV1FileFor(id);
		assert.ok(SFX_V1_FILES[resolved], `${id}: weder Datei noch Fallback`);
		const def = SFX_V1[id];
		if (def.fallback) assert.ok(SFX_V1_IDS.includes(def.fallback as never), `${id}: Fallback unbekannt`);
		if (typeof def.sensitive === 'string') assert.ok(SFX_V1_IDS.includes(def.sensitive as never), `${id}: Ersatz unbekannt`);
	}

	// Earshot-Bauplan ↔ Manifest; Openverse-Ziele mit identischem Fallback
	for (const s of earshotConfig.sounds) {
		assert.ok(manifest.sounds[s.id], `${s.id}: nicht erzeugt`);
		assert.ok(SFX_V1_IDS.includes(s.id), `${s.id}: nicht im Katalog`);
	}

	for (const t of openverseConfig.targets) {
		assert.equal(SFX_V1[t.id as keyof typeof SFX_V1]?.fallback, t.fallback, `${t.id}: Fallback Katalog ≠ config/sfx-openverse.json`);
	}

	assert.equal(read('src/lib/sfx-v1-files.ts'), renderIndex(manifest), 'sfx-v1-files.ts veraltet');
	assert.equal(read('references/audio-engine/LICENSES.md'), renderLicenses(manifest), 'LICENSES.md veraltet');
});

test('Starterbibliothek deckt alle sechs Kategorien ab', () => {
	const byCat: Record<string, number> = {};
	for (const id of Object.keys(SFX_V1_FILES)) {
		const c = SFX_V1[id as keyof typeof SFX_V1].category;
		byCat[c] = (byCat[c] ?? 0) + 1;
	}

	for (const c of ['cinematic', 'news', 'data', 'map', 'atmosphere', 'branding']) {
		assert.ok((byCat[c] ?? 0) >= 3, `${c}: ${byCat[c] ?? 0}`);
	}
});

test('Lizenzen im Manifest: Earshot-Ausgabe mit festem Commit bzw. CC0 mit geprüfter Originalseite', () => {
	for (const [id, e] of Object.entries(manifest.sounds as Record<string, Record<string, never>>)) {
		const entry = e as unknown as {source: string; sha256: string; license: {url: string; spdx?: string; sourcePageCheck?: {verified: boolean}}; earshot?: {commit: string}; retrieved?: string; processing: string[]};
		assert.match(entry.sha256, /^[0-9a-f]{64}$/, id);
		assert.ok(entry.processing.length > 0, `${id}: Bearbeitungen`);
		if (entry.source === 'earshot') {
			assert.equal(entry.earshot?.commit, earshotConfig.earshot.commit, `${id}: Commit`);
			assert.match(entry.license.url, /^https:\/\/github\.com\/Leonxlnx\/earshot\/blob\/7a7f7c5c/, id);
		} else {
			assert.equal(entry.source, 'openverse', id);
			assert.equal(entry.license.spdx, 'CC0-1.0', id);
			assert.equal(entry.license.sourcePageCheck?.verified, true, id);
			assert.match(entry.retrieved ?? '', /^\d{4}-\d{2}-\d{2}$/, id);
		}
	}

	assert.deepEqual(openverseConfig.policy.licenses, ['cc0'], 'nur CC0');
	assert.equal(earshotConfig.earshot.commit, '7a7f7c5c70d4a763a1eca4b3666af7c77e313f97');
	assert.equal(earshotConfig.earshot.repository, 'https://github.com/Leonxlnx/earshot');
});

test('Mischpegel: dezent unter der Stimme (Grundlautstärke ≤ 0,4), Ebenen gestaffelt', () => {
	for (const id of Object.keys(SFX_V1_FILES)) {
		const def = SFX_V1[id as keyof typeof SFX_V1];
		const v = volumeForLevel(def.level, SFX_V1_FILES[id]);
		assert.ok(v > 0.02 && v <= 0.4, `${id}: Lautstärke ${v.toFixed(3)}`);
		const range = {accent: [-34, -28], motion: [-36, -32], ui: [-40, -34], foley: [-38, -33], bed: [-42, -38]}[def.tier];
		assert.ok(def.level >= range[0] && def.level <= range[1], `${id}: ${def.level} LUFS außerhalb der Ebene ${def.tier}`);
	}
});

test('Varianten und bisherige Namen in V1: deterministisch, gleiche Standards', () => {
	for (const [family, variants] of Object.entries(SFX_V1_FAMILIES)) {
		const def = SFX_V1_DEFAULT_VARIANT[family as SfxFamily] as string;
		assert.ok(def in variants, `${family}: Standardvariante ${def}`);
		for (const [v, id] of Object.entries(variants)) {
			const r = resolveSfxFor('v1', family as SfxFamily, {variant: v});
			assert.ok(r);
			assert.equal(r.id, sfxV1FileFor(id).id);
			assert.deepEqual(resolveSfxFor('v1', family as SfxFamily, {variant: v}), r, 'zweimal gleich');
		}
	}

	for (const n of ['whoosh', 'impact', 'riser', 'paper'] as const) {
		const family = SFX_V1_FAMILIES[n] as Record<string, string>;
		assert.equal(LEGACY_TO_V1[n], family[SFX_V1_DEFAULT_VARIANT[n] as string], `${n}: bisheriger Name = Standardvariante`);
	}

	assert.equal(resolveSfxFor('v1', 'pop')?.id, 'number.reveal');
	assert.equal(resolveSfxFor('v1', 'whoosh', {variant: 'cinematic'})?.id, 'whoosh.cinematic');
	assert.equal(resolveSfxFor('v1', 'map', {variant: 'zoom'})?.id, 'map.zoom');
	assert.equal(resolveSfxFor('v1', 'data', {variant: 'counter'})?.id, 'counter.tick');
	assert.equal(resolveSfxFor('v1', 'impact', {variant: 'statistic'})?.id, 'impact.statistic');
	assert.equal(resolveSfxFor('v1', 'map.route')?.id, 'map.route');
	// ohne V1-Gegenstück: bisherige Datei
	assert.equal(resolveSfxFor('v1', 'cash')?.src, SFX_LIBRARY.cash.file);
	assert.equal(resolveSfxFor('v1', 'chime')?.src, SFX_LIBRARY.chime.file);
	assert.throws(() => resolveSfxFor('v1', 'whoosh', {variant: 'laut'}), /unbekannte Variante/);
	assert.throws(() => resolveSfxFor('v1', 'map.zoom', {variant: 'soft'}), /bereits eine Variante/);
	assert.throws(() => resolveSfxFor('v1', 'sirene' as never), /Unbekannter Soundeffekt/);
	// legacy-Engine: V1-Namen nur auf ausdrücklichen Wunsch
	assert.equal(resolveSfxFor('legacy', 'map', {variant: 'zoom'})?.engine, 'v1');
	assert.equal(resolveSfxFor('legacy', 'whoosh')?.src, SFX_LIBRARY.whoosh.file);
});

test('Ausrichtung: Gipfel bzw. Einsatz liegt genau auf dem Animations-Frame', () => {
	const fps = 30;
	const cut = resolveSfxFor('v1', 'whoosh')!;
	assert.equal(cut.leadSec, SFX_V1_FILES['whoosh.soft'].peakSec);
	assert.equal(sfxStartFrame(100, cut, fps), Math.round(100 - SFX_V1_FILES['whoosh.soft'].peakSec * fps));
	const riser = resolveSfxFor('v1', 'riser')!;
	assert.equal(riser.leadSec, SFX_V1_FILES['riser.soft'].peakSec, 'Riser-Gipfel = Enthüllung');
	const stamp = resolveSfxFor('v1', 'stamp')!;
	assert.equal(stamp.leadSec, SFX_V1_FILES['stamp.factcheck'].onsetSec, 'Stempel: hörbarer Einsatz auf dem Frame');
	assert.equal(resolveSfxFor('v1', 'stamp', {align: 'peak'})!.leadSec, SFX_V1_FILES['stamp.factcheck'].peakSec);
	for (const id of Object.keys(SFX_V1_FILES)) {
		const f = SFX_V1_FILES[id];
		assert.ok(f.onsetSec <= 0.25, `${id}: Einsatz ${f.onsetSec} s – zu viel Vorlaufstille`);
		assert.ok(f.peakSec <= f.durationSec);
	}
});

test('sensible Themen: keine Riser, keine Menschenmengen, weichere Akzente; Schreckgeräusche gibt es nicht', () => {
	const s = {sensitive: true};
	assert.equal(resolveSfxFor('v1', 'riser', s), null);
	assert.equal(resolveSfxFor('v1', 'atmo', {...s, variant: 'crowd'}), null);
	assert.equal(resolveSfxFor('v1', 'atmo.murmur', s), null);
	assert.equal(resolveSfxFor('v1', 'impact', {...s, variant: 'deep'})?.id, 'impact.subtle');
	assert.equal(resolveSfxFor('v1', 'boom', s)?.id, 'impact.subtle', 'bisheriges „boom“ wird bei sensiblen Themen weich');
	assert.equal(resolveSfxFor('v1', 'whoosh', {...s, variant: 'cinematic'})?.id, 'whoosh.soft');
	assert.equal(resolveSfxFor('v1', 'news', {...s, variant: 'headline'})?.id, 'document.reveal');
	assert.equal(resolveSfxFor('v1', 'atmo', {...s, variant: 'street'})?.id, 'atmo.street');
	assert.equal(resolveSfxFor('v1', 'stamp', s)?.id, 'stamp.factcheck');
	const forbidden = /siren|sirene|scream|schrei|gun|schuss|shot|explos|blast|alarm|riot|krawall|police|polizei|cheer|jubel/i;
	for (const id of SFX_V1_IDS) assert.doesNotMatch(id, forbidden, id);
	for (const x of earshotConfig.sounds) assert.doesNotMatch(String(x.sound), forbidden, `${x.id}: ${x.sound}`);
	for (const w of ['scream', 'siren', 'gun', 'explosion', 'riot', 'protest', 'police', 'cheer', 'announcement', 'speech']) {
		assert.ok(openverseConfig.policy.excludeWords.includes(w), `Openverse-Ausschlusswort ${w}`);
	}
});

test('Schnitt-Akzente in V1 ausgedünnt (kein Dauer-Whoosh), deterministisch', () => {
	const fps = 30;
	const cuts = [40, 150, 220, 400, 430, 700, 900, 905, 1500];
	const thin = thinCuts(cuts, fps, 8);
	assert.deepEqual(thin, [40, 400, 700, 1500]);
	assert.deepEqual(thinCuts([...cuts].reverse(), fps, 8), thin);
	for (let i = 1; i < thin.length; i++) assert.ok(thin[i] - thin[i - 1] >= 8 * fps);
	assert.deepEqual(thinCuts([], fps), []);
});

test('Atmo-Schleife: lückenlos, gleichleistungs-überblendet, weich ein-/ausgeblendet', () => {
	const fps = 30;
	const total = 70 * fps;
	const plan = ambienceLoop(20, total, fps);
	assert.equal(plan.xfadeFrames, 60);
	assert.equal(plan.stepFrames, 540);
	const lastEnd = (plan.copies - 1) * plan.stepFrames + plan.fileFrames;
	assert.ok(lastEnd >= total, 'Schleife deckt den Bereich ab');
	assert.ok((plan.copies - 2) * plan.stepFrames + plan.fileFrames < total, 'keine überzählige Kopie');
	const env = (copy: number, local: number) => ambienceEnvelope(local, {...plan, copy, total, fadeIn: 15, fadeOut: 24});
	// in der Überblendung bleibt die Leistung konstant (sin² + cos² = 1)
	for (const k of [0, 10, 30, 59]) {
		const p = env(0, plan.stepFrames + k) ** 2 + env(1, k) ** 2;
		assert.ok(Math.abs(p - 1) < 1e-9, `Leistung ${p}`);
	}

	assert.equal(env(0, 0), 0, 'Einblendung beginnt bei 0');
	assert.equal(env(0, 100), 1);
	const lastCopy = plan.copies - 1;
	assert.ok(env(lastCopy, total - lastCopy * plan.stepFrames) === 0, 'Ausblendung endet bei 0');
});
