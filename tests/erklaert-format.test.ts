/**
 * Format B „Frankfurt erklärt in 60 Sekunden“: gilt automatisch für JEDE Folge mit `maxSeconds` in config/videos.json.
 * Bricht vor dem Rendern ab, wenn die Sprecherspur die Grenze reißt (Korrektur: Sprechertext kürzen, neu vertonen).
 */
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {test} from 'node:test';
import {FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const videos: Record<string, {videoId: string; format?: string; maxSeconds?: number; infoMaxSeconds?: number; ausnahme?: string; sonderausnahme?: string; sonderausgabe?: string; sonderausgabeLang?: string}> = JSON.parse(read('../config/videos.json'));
const limited = Object.entries(videos).filter(([, v]) => v.maxSeconds !== undefined);

test('mindestens eine Kurzfolge ist registriert', () => {
	assert.ok(limited.length >= 1);
});

for (const [comp, v] of limited) {
	test(`${comp}: Sprecherspur + Nachlauf ≤ ${v.maxSeconds} s`, () => {
		assert.equal(v.format, 'frankfurt-erklaert-60');
		// Regel: 60 s. Ausnahme nur mit Begründung (Informationsteil ≤ 61,5 s + Abo-Aufruf, gesamt ≤ 66 s)
		const max = v.maxSeconds ?? FORMAT.maxSeconds;
		if (max !== FORMAT.maxSeconds) {
			// Sonderausnahme (ausdrückliche Freigabe des Kanalbetreibers, `sonderausnahme`): bis 75 s gesamt, Informationsteil bis 69 s
			const special = (v.sonderausnahme ?? '').length > 20;
			// Verlängerte Sonderausgabe (ausdrücklicher Auftrag je Folge, `sonderausgabe`, erstmals #20): bis 80 s gesamt, Informationsteil bis 73,5 s
			const edition = (v.sonderausgabe ?? '').length > 20;
			// Lange Sonderausgabe (ausdrücklicher Auftrag je Folge, `sonderausgabeLang`, erstmals #34): bis 86 s gesamt, Informationsteil bis 80 s
			const lang = (v.sonderausgabeLang ?? '').length > 20;
			const maxAllowed = lang ? FORMAT.longEditionMaxSeconds : edition ? FORMAT.editionMaxSeconds : special ? FORMAT.specialMaxSeconds : FORMAT.extendedMaxSeconds;
			const infoAllowed = lang ? FORMAT.longEditionInfoMaxSeconds : edition ? FORMAT.editionInfoMaxSeconds : special ? FORMAT.specialInfoMaxSeconds : FORMAT.infoMaxSeconds;
			assert.ok(max <= maxAllowed, `maxSeconds ${max} > ${maxAllowed}`);
			assert.ok((v.ausnahme ?? '').length > 20, 'Längen-Ausnahme ohne Begründung (config/videos.json → ausnahme)');
			assert.ok((v.infoMaxSeconds ?? 99) <= infoAllowed, `infoMaxSeconds fehlt oder > ${infoAllowed} s`);
		}
		const dir = `../src/videos/${v.videoId}/`;
		const script = JSON.parse(read(`${dir}script.json`));
		assert.ok(script.maxDurationMs <= max * 1000, 'maxDurationMs über der Formatgrenze');
		if (max !== FORMAT.maxSeconds) assert.equal(script.segments[script.segments.length - 1].id, 'cta', 'Ausnahme nur mit Abo-Aufruf als letztem Segment');
		// check-sync verlangt: Video ≥ Sprecher-MP3 + 0,3 s (MP3 ist ≈ 30 ms länger als das Manifest) → Nachlauf ≥ 350 ms
		assert.ok(script.tailMs >= 350, `tailMs ${script.tailMs} < 350 – check-sync würde „Stimme abgeschnitten“ melden`);
		if (!existsSync(new URL(`${dir}voiceover.json`, import.meta.url))) return;
		const manifest = JSON.parse(read(`${dir}voiceover.json`));
		const over = manifest.durationMs + 100 - max * 1000;
		assert.ok(over <= 0, `Stimme ${(manifest.durationMs / 1000).toFixed(2)} s – Sprechertext um ≥ ${(over / 1000).toFixed(2)} s kürzen`);
		if (max !== FORMAT.maxSeconds && String(manifest.source).startsWith('elevenlabs')) {
			// Informationsteil = alles vor dem Abo-Aufruf
			const cta = manifest.segments.find((x: {id: string}) => x.id === 'cta');
			assert.ok(cta, 'Segment cta fehlt im Manifest');
			const infoEnd = Math.max(...manifest.segments.filter((x: {id: string}) => x.id !== 'cta').map((x: {endMs: number}) => x.endMs));
			assert.ok(infoEnd <= (v.infoMaxSeconds ?? FORMAT.infoMaxSeconds) * 1000, `Informationsteil ${(infoEnd / 1000).toFixed(2)} s > ${v.infoMaxSeconds} s`);
		}
	});
}

test('Titel ohne Rahmen: Videoanfang und Titelbild im klassischen Stil (Kanalbetreiber, 26.12.2026)', () => {
	// Nur die fertigen Folgen #44 und #45 haben im Videoanfang noch den verworfenen Rahmen – keine neue Folge eintragen.
	const fertigMitRahmen = ['frankfurt-erklaert-city-of-wow-25dez', 'frankfurt-erklaert-innenstadtfonds-26dez'];
	const mitRahmen: string[] = [];
	for (const id of new Set(limited.map(([, v]) => v.videoId))) {
		const dir = new URL(`../src/videos/${id}/`, import.meta.url);
		const dateien = ['cover-layout.ts', ...(existsSync(new URL('scenes/', dir)) ? readdirSync(new URL('scenes/', dir)).map((f) => `scenes/${f}`) : [])];
		if (dateien.some((f) => existsSync(new URL(f, dir)) && /\brahmen(Top|Bottom|Side)\b/.test(readFileSync(new URL(f, dir), 'utf8')))) mitRahmen.push(id);
	}
	assert.deepEqual(mitRahmen.sort(), fertigMitRahmen);
	assert.match(read('../CLAUDE.md'), /KEIN Rahmen\/Kasten um den Titel/);
});
