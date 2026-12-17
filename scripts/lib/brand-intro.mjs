/**
 * FRANKFURTREDNEWS BRAND INTRO LOCK – Prüflogik (config/brand-intro.json ist die einzige Quelle der Regel).
 * Geschrieben/angezeigt/Untertitel: „Ewa, Frankfurt!“ · gesprochen (ElevenLabs Adam): „Eywa, Frankfurt!“ · genau einmal ·
 * Adam mit speed 1.2, einmal als ElevenLabs-Parameter gesetzt. Genutzt von scripts/voice/check-intro.mjs und tests/brand-intro.test.ts.
 */
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {applyAussprache, ausspracheFor, voiceSettingsFor} from './aussprache.mjs';
import {tokenizeForAlignment} from './elevenlabs.mjs';
import {ROOT} from './project.mjs';

const readJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));

export const loadBrandIntro = () => readJson('config/brand-intro.json');
export const loadVoiceConfig = () => ({...readJson('config/voice.json'), ...readJson('config/voice-regeln.json')});

/** Anzeige-Text eines Skript-Satzes: {Anzeige|Gesprochen} → Anzeige. */
export const displayOf = (text) => text.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\s+/g, ' ').trim();

/** Gesprochener Text eines Satzes wie in der ElevenLabs-Pipeline (Ausspracheregeln, dann Markup). */
export const spokenOf = (text, voiceConfig, videoId) => tokenizeForAlignment(applyAussprache(text, ausspracheFor(voiceConfig, videoId))).spoken;

/** Ausnahmen (fertige Videos, die nicht verändert werden). */
export const introExemption = (intro, comp) => {
	if ((intro.ausnahmen?.ohneBegruessung ?? []).includes(comp)) return 'ohneBegruessung';
	if ((intro.ausnahmen?.altesTempo ?? []).includes(comp)) return 'altesTempo';
	return null;
};

/**
 * Prüft eine Komposition gegen die Markenregel. `vorVertonung`: nur Skript + Stimmeinstellungen (Manifest kann noch veraltet sein).
 * Liefert {errors: string[], infos: string[], exempt: string|null}.
 */
export const checkBrandIntro = ({comp, videoId, intro = loadBrandIntro(), voiceConfig = loadVoiceConfig(), script, manifest, vorVertonung = false}) => {
	const errors = [];
	const infos = [];
	const exempt = introExemption(intro, comp);
	if (exempt) return {errors, infos: [`Ausnahme (${exempt}): fertiges Video, wird nicht verändert.`], exempt};

	const scriptData = script ?? readJson(`src/videos/${videoId}/script.json`);
	const segs = scriptData.segments ?? [];
	const first = segs[0];
	// Sichtbare Schreibweise: Standard displayText/subtitleText; nur ausdrücklich gelistete Folgen ohne Komma (anzeigeOhneKomma)
	const ohneKomma = (intro.anzeigeOhneKomma?.kompositionen ?? []).includes(comp) ? intro.anzeigeOhneKomma.text : null;
	const expectShown = ohneKomma ?? intro.displayText;
	const expectSubtitle = ohneKomma ?? intro.subtitleText;

	// 1. Erste Zeile = feste Begrüßung (Anzeige und Aussprache getrennt)
	if (!first || first.id !== intro.segmentId) errors.push(`Erster Satz muss „${intro.segmentId}“ sein (ist „${first?.id}“).`);
	else {
		const shown = displayOf(first.text);
		if (shown !== expectShown) errors.push(`Sichtbare Begrüßung „${shown}“ ≠ „${expectShown}“.`);
		const spoken = spokenOf(first.text, voiceConfig, videoId);
		if (spoken !== intro.spokenText) errors.push(`Gesprochene Begrüßung „${spoken}“ ≠ „${intro.spokenText}“.`);
		else infos.push(`Begrüßung: geschrieben „${shown}“ · gesprochen „${spoken}“`);
	}

	// 2. Genau einmal, keine alternativen Begrüßungen (auch nicht in der Hörprobe)
	const greet = /(?<![\p{L}])(Ewa|Eywa)(?![\p{L}])/u;
	segs.slice(1).forEach((s) => {
		if (greet.test(displayOf(s.text)) || greet.test(s.text)) errors.push(`Begrüßung doppelt: Satz „${s.id}“ enthält „Ewa/Eywa“.`);
	});
	for (const [where, text] of [...segs.map((s) => [s.id, s.text]), ['sampleText', scriptData.sampleText ?? '']]) {
		const shown = displayOf(text);
		for (const bad of intro.verboteneBegruessungen ?? []) {
			// „Eywa“ darf nur als gesprochene Hälfte im Markup stehen, nie sichtbar
			if (shown.includes(bad)) errors.push(`Nicht erlaubte Begrüßung/Schreibweise „${bad}“ in „${where}“.`);
		}
	}

	// 3. Adam, Tempo 1.2 genau einmal (ElevenLabs-Parameter aus dem Profil)
	const settings = voiceSettingsFor(voiceConfig, scriptData);
	if (scriptData.voice?.profile !== intro.voice.profile) errors.push(`Stimmprofil „${scriptData.voice?.profile}“ ≠ „${intro.voice.profile}“.`);
	if (settings.speed !== intro.voice.speed) errors.push(`Adam-Tempo ${settings.speed} ≠ ${intro.voice.speed}.`);
	if (voiceConfig.elevenlabs?.voiceId !== intro.voice.voiceId) errors.push(`Voice-ID ${voiceConfig.elevenlabs?.voiceId} ≠ Adam ${intro.voice.voiceId}.`);
	if (scriptData.voice?.elevenlabs?.voiceId && scriptData.voice.elevenlabs.voiceId !== intro.voice.voiceId) errors.push('Skript überschreibt die Voice-ID.');
	if (errors.length === 0) infos.push(`Stimme: Adam ${intro.voice.voiceId}, speed ${settings.speed} (einmal als ElevenLabs-Parameter, Profil ${intro.voice.profile})`);

	if (vorVertonung) return {errors, infos, exempt};

	// 4. Fertige Spur: Manifest, Untertitel, Cache-Eintrag der Begrüßung
	const man = manifest ?? (existsSync(path.join(ROOT, `src/videos/${videoId}/voiceover.json`)) ? readJson(`src/videos/${videoId}/voiceover.json`) : null);
	if (!man) {
		errors.push('Manifest voiceover.json fehlt.');
		return {errors, infos, exempt};
	}
	const vs = man.voice?.voiceSettings ?? {};
	if (man.voice?.voiceId !== intro.voice.voiceId) errors.push(`Manifest: Stimme ${man.voice?.voiceId} ist nicht Adam.`);
	if (vs.speed !== intro.voice.speed) errors.push(`Manifest: speed ${vs.speed} ≠ ${intro.voice.speed}.`);
	const h = (man.segments ?? [])[0];
	if (!h || h.id !== intro.segmentId) errors.push('Manifest: erster Abschnitt ist nicht die Begrüßung.');
	else {
		const words = (man.captions ?? []).filter((w) => w.startMs >= h.startMs - 1 && w.endMs <= h.endMs + 1);
		const shown = words.map((w) => w.text).join('').trim();
		if (shown !== expectSubtitle) errors.push(`Untertitel der Begrüßung „${shown}“ ≠ „${expectSubtitle}“.`);
		else infos.push(`Untertitel: „${shown}“`);
		const cacheJson = path.join(ROOT, 'voice-cache', 'elevenlabs', videoId, `${h.hash}.json`);
		if (existsSync(cacheJson)) {
			const c = JSON.parse(readFileSync(cacheJson, 'utf8'));
			if (c.text !== intro.spokenText) errors.push(`Aufnahme der Begrüßung spricht „${c.text}“ ≠ „${intro.spokenText}“.`);
			if (c.voiceSettings?.speed !== intro.voice.speed) errors.push(`Aufnahme der Begrüßung: speed ${c.voiceSettings?.speed}.`);
			const mp3 = cacheJson.replace(/\.json$/, '.mp3');
			const ref = intro.referenzAufnahme ?? {};
			if (h.hash === ref.cacheKey && ref.sha256 && existsSync(mp3)) {
				const sha = createHash('sha256').update(readFileSync(mp3)).digest('hex');
				if (sha === ref.sha256) infos.push(`Aufnahme: geprüfte Referenz ${h.hash} (SHA-256 ${sha.slice(0, 8)}, wiederverwendet)`);
				else if ((intro.ausnahmen?.andereAufnahme ?? []).includes(comp)) infos.push(`Aufnahme: ältere Fassung ${sha.slice(0, 8)} (fertiges Video, eingefroren)`);
				else errors.push(`Aufnahme der Begrüßung ist nicht die geprüfte Referenz (SHA-256 ${sha.slice(0, 8)} ≠ ${ref.sha256.slice(0, 8)}) – Datei aus ${ref.vorlage} kopieren.`);
			}
		}
	}
	if ((man.captions ?? []).some((w) => /Eywa/.test(w.text))) errors.push('Untertitel zeigen „Eywa“ – sichtbar muss „Ewa“ stehen.');
	const greetings = (man.captions ?? []).filter((w) => /^\s*Ewa\b/.test(w.text)).length;
	if (greetings !== 1) errors.push(`Untertitel: Begrüßung ${greetings}× statt genau 1×.`);
	return {errors, infos, exempt};
};
