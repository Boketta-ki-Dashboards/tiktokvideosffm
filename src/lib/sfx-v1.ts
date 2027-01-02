import type {AudioEngine} from './audio-engine.ts';
import {resolveSfx, SFX_LIBRARY, type SfxName} from './sfx.ts';
import {SFX_V1_FILES, type SfxV1File} from './sfx-v1-files.ts';

/**
 * FrankfurtRedNews Audio Engine V1 – Katalog (Standard für alle NEUEN Folgen, siehe src/lib/audio-engine.ts).
 *
 * Dateien: public/sfx/earshot/ (Earshot, Bauplan config/sfx-earshot.json) und public/sfx/openverse/ (geprüfte CC0-Atmos,
 * config/sfx-openverse.json). Herkunft, Lizenz, Prüfsumme und Messwerte: references/audio-engine/manifest.json →
 * automatisch nach src/lib/sfx-v1-files.ts übernommen.
 *
 * Mischung: Jede Datei ist normiert (One-Shots −16 LUFS Momentary max, Atmos −23 LUFS integriert). Hier steht nur der
 * Ziel-Pegel im Mix (`level`); die Lautstärke ergibt sich daraus und aus dem gemessenen Pegel der Datei. So bleibt die
 * Mischung stimmig, auch wenn ein Sound neu erzeugt wird. Bezug: Stimme Adam −14 LUFS integriert.
 *
 * Ebenen (`tier`):
 * - `accent` – bewusste Akzente (Zahl rastet ein, Stempel, Schlagzeile, Karte zoomt): ≈ 8–16 pro 65–70-s-Folge.
 * - `motion` – Schnitte/Schwenks (leise, sparsam, nie im Dauerbetrieb).
 * - `ui`     – Mikro-Feedback (Klick, Marker, Zähler): sehr leise, nie im Stakkato.
 * - `foley`  – Geräusch-Illustration (Schritte, Tür, Bahn) – symbolisch, nie als Originalton ausgeben.
 * - `bed`    – Atmosphäre unter einer Szene (−40 LUFS, ≈ 26 dB unter der Stimme).
 *
 * Ausrichtung (`align`): `peak` legt den lautesten Moment genau auf den Frame `at` (Whoosh auf den Schnitt, Riser auf die
 * Enthüllung), `start` legt den hörbaren Einsatz darauf (gemessene Vorlaufstille wird ausgeglichen). Alles deterministisch.
 */

export type SfxV1Category = 'cinematic' | 'news' | 'data' | 'map' | 'atmosphere' | 'branding';
export type SfxTier = 'accent' | 'motion' | 'ui' | 'foley' | 'bed';
export type SfxAlign = 'start' | 'peak';

export type SfxV1Def = {
	category: SfxV1Category;
	tier: SfxTier;
	/** Ziel-Pegel im Mix in LUFS (One-Shot: lautester Moment; Atmo: integriert). */
	level: number;
	align: SfxAlign;
	/** Wofür der Effekt gedacht ist. */
	use: string;
	/** Bei sensiblen Themen (`sensitive`): Ersatz-ID oder `null` = stumm. Fehlt das Feld, bleibt der Sound. */
	sensitive?: string | null;
	/** Ersatz, solange die Datei fehlt (z. B. Openverse-Import noch nicht gelaufen). */
	fallback?: string;
};

const DEFS = {
	// Cinematic & Motion
	'whoosh.soft': {category: 'cinematic', tier: 'motion', level: -34, align: 'peak', use: 'weicher Szenenwechsel, Kameraschwenk (Standard-Schnitt)'},
	'whoosh.cinematic': {category: 'cinematic', tier: 'accent', level: -30, align: 'peak', use: 'großer Kapitelwechsel, Kamerafahrt in eine neue Welt', sensitive: 'whoosh.soft'},
	'whoosh.short': {category: 'cinematic', tier: 'motion', level: -34, align: 'peak', use: 'kurzer Wisch: Karte/Panel fliegt ein'},
	'whoosh.reverse': {category: 'cinematic', tier: 'motion', level: -33, align: 'peak', use: 'Ansaugen vor einer Enthüllung (Gipfel = Enthüllung)'},
	'transition.sweep': {category: 'cinematic', tier: 'motion', level: -34, align: 'peak', use: 'Wisch-/Slide-Übergang, Leiste läuft durch'},
	'impact.subtle': {category: 'cinematic', tier: 'accent', level: -29, align: 'start', use: 'dezenter Einschlag: Element rastet ein'},
	'impact.deep': {category: 'cinematic', tier: 'accent', level: -30, align: 'start', use: 'tiefer Akzent für EINE Kernaussage pro Folge (keine Explosion)', sensitive: 'impact.subtle'},
	'riser.soft': {category: 'cinematic', tier: 'accent', level: -31, align: 'peak', use: 'kurzer Spannungsaufbau (Gipfel = Enthüllung)', sensitive: null},
	'reveal.accent': {category: 'cinematic', tier: 'accent', level: -31, align: 'start', use: 'Enthüllung: Titel, Ergebnis, Fazit'},
	// News & Dokumentation
	'paper.move': {category: 'news', tier: 'ui', level: -34, align: 'peak', use: 'Papier/Karte schiebt sich ins Bild'},
	'document.reveal': {category: 'news', tier: 'accent', level: -32, align: 'start', use: 'Dokument/Akte wird aufgedeckt'},
	'keyboard.typing': {category: 'news', tier: 'ui', level: -37, align: 'start', use: 'Schlagzeile/Text wird getippt (≈ 1,2 s)'},
	'headline.accent': {category: 'news', tier: 'accent', level: -31, align: 'start', use: 'Schlagzeile/Titelzeile erscheint', sensitive: 'document.reveal'},
	'stamp.factcheck': {category: 'news', tier: 'accent', level: -30, align: 'start', use: 'Faktencheck-/Status-Stempel'},
	'page.turn': {category: 'news', tier: 'ui', level: -34, align: 'peak', use: 'Seite/Kalenderblatt blättert um'},
	'notify.soft': {category: 'news', tier: 'accent', level: -32, align: 'start', use: 'Social-Karte, Benachrichtigung'},
	// Statistiken & Daten
	'data.click': {category: 'data', tier: 'ui', level: -38, align: 'start', use: 'Text-Chip, Kategorie, Tabellenzeile'},
	'number.reveal': {category: 'data', tier: 'ui', level: -36, align: 'start', use: 'Zahl/Element erscheint (Pop)'},
	'counter.tick': {category: 'data', tier: 'ui', level: -39, align: 'start', use: 'Zähler/Uhr/Timeline-Markierung'},
	'graph.rise': {category: 'data', tier: 'accent', level: -33, align: 'peak', use: 'Säule/Linie steigt (Gipfel = Endwert)'},
	'graph.fall': {category: 'data', tier: 'accent', level: -33, align: 'start', use: 'Säule/Linie fällt'},
	'compare.accent': {category: 'data', tier: 'ui', level: -35, align: 'start', use: 'Vergleich: zweiter Wert daneben, ≠ / ='},
	'impact.statistic': {category: 'data', tier: 'accent', level: -30, align: 'start', use: 'Kennzahl rastet ein (Hauptzahl einer Szene)'},
	// Karten & Geografie
	'map.marker': {category: 'map', tier: 'ui', level: -36, align: 'start', use: 'Kartenpunkt erscheint'},
	'map.zoom': {category: 'map', tier: 'accent', level: -33, align: 'peak', use: 'Kartenflug/Zoom (Gipfel = Ankunft)'},
	'map.route': {category: 'map', tier: 'ui', level: -35, align: 'start', use: 'Linie/Verbindung zeichnet sich'},
	'map.region': {category: 'map', tier: 'accent', level: -34, align: 'peak', use: 'Region/Zone leuchtet auf'},
	'map.location': {category: 'map', tier: 'accent', level: -32, align: 'start', use: 'Ort wird aufgedeckt (Ortsmarke mit Name)'},
	// Realistische Atmosphäre (Earshot synthetisch bzw. Openverse CC0)
	'atmo.street': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'Straße/Innenstadt (synthetisch)'},
	'atmo.traffic': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'entfernter Verkehr (synthetisch)'},
	'atmo.crowd': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'Café/Foyer-Gemurmel (synthetisch) – nie bei Demo-/Gewaltthemen', sensitive: null},
	'atmo.room': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'neutraler Raumklang (Studio, Amt, Saal)'},
	'atmo.station': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'Bahnhofshalle (Openverse CC0)', fallback: 'atmo.crowd'},
	'atmo.subway': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'U-/S-Bahn-Fahrt innen (Openverse CC0)', fallback: 'atmo.traffic'},
	'atmo.murmur': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'entferntes Stimmengewirr (Openverse CC0) – nie bei Demo-/Gewaltthemen', fallback: 'atmo.crowd', sensitive: null},
	'atmo.city': {category: 'atmosphere', tier: 'bed', level: -40, align: 'start', use: 'leichter Stadtverkehr (Openverse CC0)', fallback: 'atmo.street'},
	'foley.footsteps': {category: 'atmosphere', tier: 'foley', level: -36, align: 'start', use: 'Schritte (≈ 3 s, symbolisch)'},
	'foley.door': {category: 'atmosphere', tier: 'foley', level: -34, align: 'peak', use: 'Tür fällt ins Schloss (Gipfel = Schließen)'},
	'foley.train': {category: 'atmosphere', tier: 'foley', level: -34, align: 'start', use: 'Zug fährt vorbei (≈ 5 s)'},
	'foley.subway': {category: 'atmosphere', tier: 'foley', level: -34, align: 'start', use: 'U-Bahn fährt ein (≈ 8 s)'},
	// Branding (Klang zum unveränderten Intro/Outro/Logo)
	'brand.intro': {category: 'branding', tier: 'accent', level: -29, align: 'start', use: 'dezenter Marken-Akzent zum Format-Intro'},
	'brand.outro': {category: 'branding', tier: 'accent', level: -30, align: 'start', use: 'Abschluss-Akzent zum Outro/Logo'},
	'brand.follow': {category: 'branding', tier: 'accent', level: -31, align: 'start', use: 'Abo-Aufruf / Folgen-Knopf'},
} as const satisfies Record<string, SfxV1Def>;

export type SfxV1Id = keyof typeof DEFS;
export const SFX_V1: Record<SfxV1Id, SfxV1Def> = DEFS;
export const SFX_V1_IDS = Object.keys(DEFS) as SfxV1Id[];

/** Semantische Namen mit Varianten: `<Sfx name="whoosh" variant="cinematic" />`, `<Sfx name="map" variant="zoom" />`. */
export const SFX_V1_FAMILIES = {
	whoosh: {soft: 'whoosh.soft', cinematic: 'whoosh.cinematic', short: 'whoosh.short', reverse: 'whoosh.reverse', sweep: 'transition.sweep'},
	impact: {subtle: 'impact.subtle', deep: 'impact.deep', statistic: 'impact.statistic'},
	riser: {soft: 'riser.soft', graph: 'graph.rise'},
	reveal: {accent: 'reveal.accent', document: 'document.reveal', number: 'number.reveal', location: 'map.location'},
	paper: {move: 'paper.move', document: 'document.reveal', page: 'page.turn'},
	news: {headline: 'headline.accent', typing: 'keyboard.typing', stamp: 'stamp.factcheck', notify: 'notify.soft', page: 'page.turn', document: 'document.reveal'},
	data: {click: 'data.click', counter: 'counter.tick', number: 'number.reveal', rise: 'graph.rise', graph: 'graph.rise', fall: 'graph.fall', compare: 'compare.accent', statistic: 'impact.statistic'},
	map: {marker: 'map.marker', zoom: 'map.zoom', route: 'map.route', region: 'map.region', location: 'map.location'},
	atmo: {room: 'atmo.room', street: 'atmo.street', traffic: 'atmo.traffic', crowd: 'atmo.crowd', station: 'atmo.station', subway: 'atmo.subway', murmur: 'atmo.murmur', city: 'atmo.city'},
	foley: {footsteps: 'foley.footsteps', door: 'foley.door', train: 'foley.train', subway: 'foley.subway'},
	brand: {intro: 'brand.intro', outro: 'brand.outro', follow: 'brand.follow'},
} as const satisfies Record<string, Record<string, SfxV1Id>>;

export type SfxFamily = keyof typeof SFX_V1_FAMILIES;

/** Variante ohne Angabe (für die bisherigen Namen identisch mit `LEGACY_TO_V1`). */
export const SFX_V1_DEFAULT_VARIANT: {[F in SfxFamily]: keyof (typeof SFX_V1_FAMILIES)[F]} = {
	whoosh: 'soft',
	impact: 'subtle',
	riser: 'soft',
	reveal: 'accent',
	paper: 'move',
	news: 'headline',
	data: 'click',
	map: 'marker',
	atmo: 'room',
	foley: 'footsteps',
	brand: 'intro',
};

/**
 * Bisherige Namen in Engine V1: Szenen, die `<Sfx name="pop" …>` schreiben, bekommen den passenden V1-Sound.
 * `null` = kein V1-Gegenstück → die bisherige Datei wird verwendet (Pointe/Weihnachten bleiben, wie sie sind).
 */
export const LEGACY_TO_V1: Record<SfxName, SfxV1Id | null> = {
	whoosh: 'whoosh.soft',
	impact: 'impact.subtle',
	pop: 'number.reveal',
	click: 'data.click',
	notify: 'notify.soft',
	blip: 'map.marker',
	typewriter: 'keyboard.typing',
	paper: 'paper.move',
	softImpact: 'impact.statistic',
	boom: 'impact.deep',
	riser: 'riser.soft',
	stamp: 'stamp.factcheck',
	tick: 'counter.tick',
	cash: null,
	chime: null,
	sparkle: null,
};

/** Alles, was `<Sfx name>` annimmt: bisherige Namen, V1-IDs und V1-Familien. */
export type AnySfxName = SfxName | SfxV1Id | SfxFamily;

export const isSfxV1Id = (name: string): name is SfxV1Id => Object.hasOwn(DEFS, name);
export const isSfxFamily = (name: string): name is SfxFamily => Object.hasOwn(SFX_V1_FAMILIES, name);
const isLegacyName = (name: string): name is SfxName => Object.hasOwn(SFX_LIBRARY, name);

export type SfxResolveOptions = {
	variant?: string;
	/** Zurückhaltender Klang bei sensiblen Themen (Straftaten, Gewalt, Gericht, Polizei, Abschiebung …). */
	sensitive?: boolean;
	/** Überschreibt die Ausrichtung des Katalogs. */
	align?: SfxAlign;
};

export type ResolvedSfx = {
	engine: AudioEngine;
	/** V1-ID bzw. bisheriger Name. */
	id: string;
	src: string;
	/** Grundlautstärke 0–1 (vor Szenen-Lautstärke und Master). */
	volume: number;
	tier: SfxTier | 'legacy';
	/** Sekunden, um die der Sound VOR `at` startet (Ausrichtung auf Einsatz bzw. lautesten Moment). */
	leadSec: number;
	durationSec: number | null;
	premium: boolean;
	type: 'oneshot' | 'ambience';
};

/** Lautstärke aus Ziel-Pegel und gemessenem Pegel der Datei. */
export const volumeForLevel = (level: number, file: SfxV1File): number => 10 ** ((level - file.lufs) / 20);

/** V1-ID bestimmen (Familie + Variante, bisheriger Name oder direkte ID); `null` = bisherige Datei verwenden. */
export const sfxV1IdFor = (name: string, variant?: string): SfxV1Id | null => {
	if (isSfxV1Id(name)) {
		if (variant) {
			throw new Error(`Sfx „${name}“ ist bereits eine Variante – variant="${variant}" weglassen.`);
		}

		return name;
	}

	if (isSfxFamily(name)) {
		const family: Record<string, SfxV1Id> = SFX_V1_FAMILIES[name];
		const v = variant ?? (SFX_V1_DEFAULT_VARIANT[name] as string);
		const id = family[v];
		if (!id) {
			throw new Error(`Sfx „${name}“: unbekannte Variante „${variant}“ (möglich: ${Object.keys(family).join(', ')}).`);
		}

		return id;
	}

	if (isLegacyName(name)) {
		if (variant) {
			throw new Error(`Sfx „${name}“ hat keine Varianten.`);
		}

		return LEGACY_TO_V1[name];
	}

	throw new Error(`Unbekannter Soundeffekt „${name}“.`);
};

/** Datei einer V1-ID (folgt `fallback`, solange eine Datei fehlt). */
export const sfxV1FileFor = (id: SfxV1Id): {id: SfxV1Id; file: SfxV1File} => {
	let current: SfxV1Id = id;
	for (let i = 0; i < 4; i++) {
		const file = SFX_V1_FILES[current];
		if (file) {
			return {id: current, file};
		}

		const next = SFX_V1[current].fallback;
		if (!next || !isSfxV1Id(next)) {
			break;
		}

		current = next;
	}

	throw new Error(`Audio Engine V1: keine Datei für „${id}“ (references/audio-engine/manifest.json).`);
};

const applySensitive = (id: SfxV1Id): SfxV1Id | null => {
	const rule = SFX_V1[id].sensitive;
	if (rule === undefined) {
		return id;
	}

	return rule === null ? null : (rule as SfxV1Id);
};

/**
 * Löst einen Soundeffekt für die gewählte Engine auf – deterministisch, ohne Zufall.
 * - `legacy`: bisherige Namen exakt wie bisher (`resolveSfx`, Start genau bei `at`); V1-Namen werden nur auf
 *   ausdrücklichen Wunsch (V1-ID/Familie) aus der V1-Bibliothek geladen.
 * - `v1`: V1-Katalog (Varianten, Pegel, Ausrichtung, sensible Themen, Fallbacks).
 * `null` = stumm (z. B. Riser bei sensiblen Themen).
 */
export const resolveSfxFor = (engine: AudioEngine, name: AnySfxName, opts: SfxResolveOptions = {}): ResolvedSfx | null => {
	if (engine === 'legacy' && isLegacyName(name) && !opts.variant) {
		const r = resolveSfx(name);
		return {engine, id: name, src: r.src, volume: r.volume, tier: 'legacy', leadSec: 0, durationSec: null, premium: r.premium, type: 'oneshot'};
	}

	const wanted = sfxV1IdFor(name, opts.variant);
	if (wanted === null) {
		// kein V1-Gegenstück: bisherige Datei (Start genau bei `at`)
		const r = resolveSfx(name as SfxName);
		return {engine, id: name, src: r.src, volume: r.volume, tier: 'legacy', leadSec: 0, durationSec: null, premium: r.premium, type: 'oneshot'};
	}

	let id: SfxV1Id | null = opts.sensitive ? applySensitive(wanted) : wanted;
	if (id === null) {
		return null;
	}

	const resolved = sfxV1FileFor(id);
	id = opts.sensitive ? applySensitive(resolved.id) : resolved.id;
	if (id === null) {
		return null;
	}

	const {id: finalId, file} = sfxV1FileFor(id);
	const def = SFX_V1[finalId];
	const align = opts.align ?? def.align;
	return {
		engine: 'v1',
		id: finalId,
		src: file.file,
		volume: volumeForLevel(def.level, file),
		tier: def.tier,
		leadSec: file.type === 'ambience' ? 0 : align === 'peak' ? file.peakSec : file.onsetSec,
		durationSec: file.durationSec,
		premium: false,
		type: file.type,
	};
};

/** Startframe relativ zur Szene: `at` minus Vorlauf (Ausrichtung). Kann negativ sein (dann beginnt der Sound angeschnitten). */
export const sfxStartFrame = (at: number, r: Pick<ResolvedSfx, 'leadSec'>, fps: number): number => Math.round(at - r.leadSec * fps);

/**
 * Schnitt-Akzente einer Format-B-Folge in Engine V1: höchstens ein weicher Whoosh je `minGapSec` (Standard 6 s), damit
 * Schnitte nicht im Dauerbetrieb rauschen. Deterministisch (von vorn nach hinten).
 */
export const thinCuts = (cutFrames: number[], fps: number, minGapSec = 6): number[] => {
	const out: number[] = [];
	for (const f of [...cutFrames].sort((a, b) => a - b)) {
		if (out.length === 0 || f - out[out.length - 1] >= minGapSec * fps) {
			out.push(f);
		}
	}

	return out;
};

/** Hüllkurve eines Atmo-Abschnitts (gleichleistungs-Überblendung zwischen den Schleifen + Ein-/Ausblendung des Bereichs). */
export const ambienceEnvelope = (
	local: number,
	opts: {copy: number; copies: number; stepFrames: number; xfadeFrames: number; total: number; fadeIn: number; fadeOut: number},
): number => {
	const {copy, copies, stepFrames, xfadeFrames, total, fadeIn, fadeOut} = opts;
	const global = copy * stepFrames + local;
	let v = 1;
	if (copy > 0 && local < xfadeFrames) {
		v *= Math.sin((Math.PI / 2) * (local / xfadeFrames));
	}

	if (copy < copies - 1) {
		const outStart = stepFrames;
		if (local >= outStart) {
			v *= Math.cos((Math.PI / 2) * Math.min(1, (local - outStart) / xfadeFrames));
		}
	}

	if (fadeIn > 0 && global < fadeIn) {
		v *= global / fadeIn;
	}

	if (fadeOut > 0 && global > total - fadeOut) {
		v *= Math.max(0, (total - global) / fadeOut);
	}

	return Math.max(0, Math.min(1, v));
};

/** Schleifenplan einer Atmo: Kopien im Abstand `stepFrames`, Überblendung `xfadeFrames` (≤ 2 s bzw. ¼ der Datei). */
export const ambienceLoop = (fileDurationSec: number, durationInFrames: number, fps: number) => {
	const fileFrames = Math.floor(fileDurationSec * fps);
	const xfadeFrames = Math.min(Math.round(2 * fps), Math.floor(fileFrames / 4));
	const stepFrames = fileFrames - xfadeFrames;
	const copies = Math.max(1, Math.ceil((durationInFrames - xfadeFrames) / stepFrames));
	return {fileFrames, xfadeFrames, stepFrames, copies};
};
