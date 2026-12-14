/**
 * FRANKFURTREDNEWS BRAND INTRO LOCK (14.12.2026): feste Begrüßung jeder Folge – geschrieben/Untertitel „Ewa, Frankfurt!“,
 * gesprochen „Eywa, Frankfurt!“, genau einmal, ElevenLabs Adam mit speed 1.2 (einmal gesetzt). Einzige Quelle: config/brand-intro.json.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {checkBrandIntro} from '../scripts/lib/brand-intro.mjs';
import {BRAND_INTRO} from '../src/theme/brand.ts';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const intro = JSON.parse(read('../config/brand-intro.json'));
const videos = JSON.parse(read('../config/videos.json')) as Record<string, {videoId: string}>;
const comps = Object.entries(videos).filter(([k]) => !k.startsWith('$'));

test('Regel: geschrieben „Ewa, Frankfurt!“ ≠ gesprochen „Eywa, Frankfurt!“, Adam 1.2, gesperrt', () => {
	assert.equal(intro.displayText, 'Ewa, Frankfurt!');
	assert.equal(intro.subtitleText, 'Ewa, Frankfurt!');
	assert.equal(intro.spokenText, 'Eywa, Frankfurt!');
	assert.equal(intro.locked, true);
	assert.equal(intro.voice.voiceId, JSON.parse(read('../config/voice.json')).elevenlabs.voiceId);
	assert.equal(intro.voice.speed, 1.2);
	assert.equal(JSON.parse(read('../config/voice-regeln.json')).profiles[intro.voice.profile].voiceSettings.speed, 1.2);
	assert.equal(JSON.parse(read('../config/voice-regeln.json')).aussprache.regeln.Ewa, 'Eywa');
});

test('src/theme/brand.ts BRAND_INTRO spiegelt config/brand-intro.json exakt', () => {
	assert.deepEqual(
		{...BRAND_INTRO},
		{
			displayText: intro.displayText,
			subtitleText: intro.subtitleText,
			spokenText: intro.spokenText,
			segmentId: intro.segmentId,
			voice: intro.voice.name,
			voiceId: intro.voice.voiceId,
			playbackSpeed: intro.voice.speed,
			locked: intro.locked,
		},
	);
});

test('Alle Videos: feste Begrüßung genau einmal, Untertitel „Ewa, Frankfurt!“, Adam 1.2 (fertige Ausnahmen eingefroren)', () => {
	let geprueft = 0;
	for (const [comp, v] of comps) {
		const res = checkBrandIntro({comp, videoId: v.videoId});
		assert.deepEqual(res.errors, [], `${comp}: ${res.errors.join(' · ')}`);
		if (!res.exempt) geprueft++;
	}
	assert.ok(geprueft >= 32, `${geprueft} Folgen mit fester Begrüßung geprüft`);
	// Ausnahmen gibt es nur für bereits fertige Videos – keine neue Folge darf sich hier eintragen
	const ausnahmen = [...intro.ausnahmen.ohneBegruessung, ...intro.ausnahmen.altesTempo];
	assert.equal(ausnahmen.length, 9);
	for (const a of ausnahmen) assert.ok(videos[a], `Ausnahme ${a} ist ein bestehendes Video`);
});

test('Prüfung erkennt falsche, doppelte und sichtbar phonetische Begrüßungen', () => {
	const base = JSON.parse(read('../src/videos/frankfurt-erklaert-genz-rueckgang-14dez/script.json'));
	const comp = 'FrankfurtErklaertGenZRueckgang';
	const videoId = base.videoId ?? 'frankfurt-erklaert-genz-rueckgang-14dez';
	const withFirst = (text: string) => ({...base, segments: [{...base.segments[0], text}, ...base.segments.slice(1)]});
	const errs = (script: unknown) => checkBrandIntro({comp, videoId, script, vorVertonung: true}).errors;
	assert.deepEqual(errs(base), []);
	assert.ok(errs(withFirst('Ewa, {Bras|Brahs} und Schwestern!')).length > 0, 'alte Fehlbegrüßung von #34');
	assert.ok(errs(withFirst('Hallo Frankfurt!')).length > 0);
	assert.ok(errs(withFirst('Ewa, Deutschland!')).length > 0);
	assert.ok(errs(withFirst('Eywa, Frankfurt!')).length > 0, 'Lautschrift nie sichtbar');
	assert.ok(errs({...base, segments: [...base.segments, {id: 'x', text: 'Ewa, Frankfurt!'}]}).length > 0, 'nicht doppelt');
	assert.ok(errs({...base, voice: {...base.voice, profile: undefined}}).length > 0, 'Tempo 1.2 Pflicht');
});

test('Tempo nur EINMAL: keine Nachbeschleunigung der ElevenLabs-Spur (kein atempo/playbackRate)', () => {
	for (const f of ['../scripts/voice/elevenlabs-tts.mjs', '../scripts/render.mjs', '../src/formats/frankfurt-erklaert/ErklaertFrame.tsx']) {
		assert.doesNotMatch(read(f), /atempo|playbackRate/, f);
	}
});

test('Workflow prüft die Begrüßung vor der Vertonung und vor dem Render', () => {
	const wf = read('../.github/workflows/video-produzieren.yml');
	assert.match(wf, /check-intro\.mjs --comp "\$\{\{ steps\.job\.outputs\.video \}\}" --vor-vertonung/);
	const vor = wf.indexOf('--vor-vertonung');
	const tts = wf.indexOf('run: node scripts/voice/elevenlabs-tts.mjs --video');
	const voll = wf.indexOf('check-intro.mjs --comp "${{ steps.job.outputs.video }}"\n');
	const render = wf.indexOf('node scripts/render.mjs');
	assert.ok(vor > 0 && vor < tts, 'vor der bezahlten Vertonung');
	assert.ok(voll > 0 && voll < render, 'vor dem Render');
});

test('Referenzaufnahme per SHA-256 festgelegt; #34 nutzt sie, abweichende Fassungen nur bei eingefrorenen Folgen', async () => {
	const {createHash} = await import('node:crypto');
	const sha = (p: string) => createHash('sha256').update(readFileSync(new URL(p, import.meta.url))).digest('hex');
	assert.match(intro.referenzAufnahme.sha256, /^[0-9a-f]{64}$/);
	assert.equal(sha(`../${intro.referenzAufnahme.vorlage}`), intro.referenzAufnahme.sha256, 'Vorlage = geprüfte Aufnahme');
	assert.equal(
		sha(`../voice-cache/elevenlabs/frankfurt-erklaert-genz-rueckgang-14dez/${intro.referenzAufnahme.cacheKey}.mp3`),
		intro.referenzAufnahme.sha256,
		'#34: geprüfte Aufnahme („Ey, war Frankfurt!“), nicht die #32/#33-Fassung',
	);
	assert.ok(!intro.ausnahmen.andereAufnahme.includes('FrankfurtErklaertGenZRueckgang'));
	for (const c of intro.ausnahmen.andereAufnahme) assert.ok(videos[c], `${c} existiert`);
	const bad = checkBrandIntro({comp: 'Neu', videoId: 'frankfurt-erklaert-genz-bundesbilanz-12dez'});
	assert.ok(bad.errors.some((e: string) => /nicht die geprüfte Referenz/.test(e)), 'neue Folge mit abweichender Aufnahme wird abgelehnt');
});
