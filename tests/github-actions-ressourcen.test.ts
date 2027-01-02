/**
 * Dauerhafte Regeln „GitHub Actions – Ressourcen und öffentliches Repository“ (CLAUDE.md, ab 12.12.2026):
 * kein automatischer Render alter Folgen, 7 Tage Aufbewahrung, keine Secrets in PR-Workflows, kleiner CI-Smoke-Test.
 */
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const wfDir = new URL('../.github/workflows/', import.meta.url);
const workflows = readdirSync(wfDir).filter((f) => f.endsWith('.yml')).map((f) => ({name: f, src: readFileSync(new URL(f, wfDir), 'utf8')}));
const wf = (name: string) => {
	const w = workflows.find((x) => x.name === name);
	assert.ok(w, `${name} fehlt`);
	return w.src;
};
/** Nur der Block `on:` bis zur nächsten Top-Level-Zeile. */
const onBlock = (src: string) => /^on:\n([\s\S]*?)^\S/m.exec(src)?.[1] ?? '';

test('„Video rendern“ startet nie automatisch – Regression aller Folgen nur manuell', () => {
	const src = wf('render-video.yml');
	const on = onBlock(src);
	assert.doesNotMatch(on, /pull_request|push:|schedule:/, 'render-video.yml darf nur per workflow_dispatch starten');
	assert.match(on, /workflow_dispatch:/);
	assert.match(src, /regression:[\s\S]*?default: false/, 'Regression muss ausdrücklich gewählt werden');
	assert.match(src, /VOICE_MODE: \$\{\{ inputs\.regression && 'repo'/, 'Regression nie mit ElevenLabs');
	assert.match(src, /max-parallel: 4/);
});

test('Aufbewahrung aller Artefakte: 7 Tage', () => {
	let n = 0;
	for (const {name, src} of workflows) {
		for (const m of src.matchAll(/retention-days:\s*(\d+)/g)) {
			assert.equal(Number(m[1]), 7, `${name}: retention-days ${m[1]}`);
			n++;
		}
		const uploads = (src.match(/actions\/upload-artifact@/g) ?? []).length;
		const retention = (src.match(/retention-days:/g) ?? []).length;
		assert.equal(retention, uploads, `${name}: jedes Artefakt braucht retention-days`);
	}
	assert.ok(n >= 9);
});

test('Secrets nie in PR-Workflows, kein pull_request_target', () => {
	for (const {name, src} of workflows) {
		assert.doesNotMatch(src, /pull_request_target/, `${name}: pull_request_target ist verboten`);
		const on = onBlock(src);
		if (/pull_request/.test(on)) {
			assert.doesNotMatch(src, /secrets\./, `${name}: Workflow mit pull_request-Trigger darf keine Secrets nutzen`);
			assert.match(src, /permissions:\s*\n\s+contents: read/, `${name}: nur Leserechte`);
		}
	}
	// ElevenLabs-Schlüssel nur in den Produktions-Workflows
	const mitKey = workflows.filter((w) => /ELEVENLABS_API_KEY/.test(w.src)).map((w) => w.name).sort();
	assert.deepEqual(mitKey, ['render-video.yml', 'video-produzieren.yml']);
	assert.doesNotMatch(onBlock(wf('video-produzieren.yml')), /pull_request/);
	assert.doesNotMatch(onBlock(wf('audio-bibliothek.yml')), /pull_request/);
});

test('Keine Doppelaufträge: concurrency in allen Workflows', () => {
	for (const {name, src} of workflows) assert.match(src, /^concurrency:/m, `${name}: concurrency fehlt`);
	// bezahlte Stimme/Render nie abbrechen
	for (const name of ['render-video.yml', 'video-produzieren.yml']) assert.match(wf(name), /cancel-in-progress: false/, name);
});

test('CI-Testbilder: ein Bundle, kleiner Smoke-Test, volle Liste nur manuell, alle Kompositionen registriert', () => {
	const ci = wf('ci.yml');
	assert.doesNotMatch(ci, /render-still\.mjs/, 'CI rendert über scripts/ci-stills.mjs (ein Bundle)');
	assert.match(ci, /ci-stills\.mjs --liste "\$\{\{ inputs\.testbilder \|\| 'smoke' \}\}"/);
	const cfg: {smoke: {comp: string; frames?: number[]}[]; alle: {comp: string; frames?: number[]}[]} = JSON.parse(read('../config/ci-testbilder.json'));
	const bilder = (l: {frames?: number[]}[]) => l.reduce((s, e) => s + (e.frames?.length ?? 1), 0);
	assert.ok(bilder(cfg.smoke) <= 30, `Smoke-Test zu groß: ${bilder(cfg.smoke)} Bilder`);
	assert.ok(bilder(cfg.alle) > bilder(cfg.smoke) * 10);
	const ids = new Set([...read('../src/Root.tsx').matchAll(/id="([A-Za-z0-9-]+)"/g)].map((m) => m[1]));
	for (const e of [...cfg.smoke, ...cfg.alle]) assert.ok(ids.has(e.comp), `Komposition ${e.comp} nicht in Root.tsx registriert`);
	// jede fertige Folge aus config/videos.json ist in der vollständigen Liste
	const videos: Record<string, unknown> = JSON.parse(read('../config/videos.json'));
	const alle = new Set(cfg.alle.map((e) => e.comp));
	const fehlend = Object.keys(videos).filter((k) => ids.has(k) && !alle.has(k) && !/^AudioDemo-Legacy$/.test(k));
	assert.deepEqual(fehlend, [], `in config/ci-testbilder.json → alle fehlen: ${fehlend.join(', ')}`);
});
