import React, {createContext, useContext} from 'react';
import {Audio} from '@remotion/media';
import {Sequence, staticFile, useVideoConfig} from 'remotion';
import type {AudioEngine} from '../../lib/audio-engine';
import type {SfxCue} from '../../lib/sfx';
import {ambienceEnvelope, ambienceLoop, type AnySfxName, resolveSfxFor, type SfxAlign, sfxStartFrame} from '../../lib/sfx-v1';

type SfxSettings = {enabled: boolean; master: number; engine: AudioEngine; sensitive: boolean};

/**
 * Ohne <SfxProvider> erklingt KEIN Effekt: Wird eine Szene ein zweites Mal gemountet (z. B. sichtbar in einer
 * Premium-Fassung, während das Original unsichtbar den Ton liefert), entstehen so keine doppelten Sounds.
 */
const SfxContext = createContext<SfxSettings>({enabled: false, master: 1, engine: 'legacy', sensitive: false});

/**
 * Schaltet alle <Sfx>/<Ambience> darunter an/aus, setzt eine Master-Lautstärke (Props `sfx`/`sfxVolume` der Komposition)
 * und wählt die Soundbibliothek: `engine` ist Pflicht – fertige Folgen `legacy`, neue Folgen `v1`
 * (src/lib/audio-engine.ts). `sensitive` = zurückhaltender Klang bei sensiblen Themen (nur Engine V1).
 */
export const SfxProvider: React.FC<{enabled: boolean; engine: AudioEngine; master?: number; sensitive?: boolean; children: React.ReactNode}> = ({
	enabled,
	engine,
	master = 1,
	sensitive = false,
	children,
}) => <SfxContext.Provider value={{enabled, master, engine, sensitive}}>{children}</SfxContext.Provider>;

/** Schaltet alle Effekte darunter stumm (für ein zweites, nur sichtbares Exemplar einer Szene). */
export const SfxMute: React.FC<{children: React.ReactNode}> = ({children}) => {
	const outer = useContext(SfxContext);
	return <SfxContext.Provider value={{...outer, enabled: false}}>{children}</SfxContext.Provider>;
};

/** Aktuelle Engine (z. B. für Szenen, die je Engine unterschiedlich viele Akzente setzen). */
export const useSfxEngine = (): AudioEngine => useContext(SfxContext).engine;

/**
 * Bildgenauer Soundeffekt: `at` ist der Frame relativ zur umgebenden Sequenz/Szene – direkt neben die Animation schreiben,
 * die ihn auslöst, so bleibt er synchron, auch wenn sich Szenen verschieben.
 *
 * - `name`: bisheriger Name (`pop`, `whoosh` …), V1-ID (`map.zoom`) oder V1-Familie mit `variant` (`name="map" variant="zoom"`).
 * - Engine `legacy`: bisherige Namen klingen exakt wie bisher (Start genau bei `at`).
 * - Engine `v1`: `at` = der Moment der Animation; der Sound wird so vorgezogen, dass sein Einsatz bzw. lautester Moment
 *   (Katalog `align`, überschreibbar) genau auf `at` fällt.
 * - `durationInFrames` kürzt lange Geräusche (z. B. Foley) bildgenau.
 */
export const Sfx: React.FC<{name: AnySfxName; at: number; volume?: number; variant?: string; align?: SfxAlign; durationInFrames?: number}> = ({
	name,
	at,
	volume = 1,
	variant,
	align,
	durationInFrames,
}) => {
	const {enabled, master, engine, sensitive} = useContext(SfxContext);
	const {fps} = useVideoConfig();
	if (!enabled || !Number.isFinite(at)) {
		return null;
	}

	const r = resolveSfxFor(engine, name, {variant, sensitive, align});
	if (!r) {
		return null;
	}

	const from = r.leadSec === 0 ? Math.round(at) : sfxStartFrame(at, r, fps);
	return (
		<Sequence from={from} durationInFrames={durationInFrames} layout="none" name={`SFX ${r.id}`}>
			<Audio src={staticFile(r.src)} volume={Math.min(1, r.volume * volume * master)} />
		</Sequence>
	);
};

/** Liste von Cues (z. B. aus einem Szenenplan) abspielen. */
export const SfxCues: React.FC<{cues: Array<SfxCue | {name: AnySfxName; at: number; volume?: number; variant?: string}>}> = ({cues}) => (
	<>
		{cues.map((c, i) => (
			<Sfx key={`${c.name}-${c.at}-${i}`} name={c.name} at={c.at} volume={c.volume} variant={'variant' in c ? c.variant : undefined} />
		))}
	</>
);

/**
 * Atmosphäre (Engine V1, Ebene `bed`): eine Atmo-Datei als nahtlose Schleife unter einer Szene oder einem Abschnitt.
 * `from`/`durationInFrames` relativ zur umgebenden Sequenz. Leise (−40 LUFS), weich ein- und ausgeblendet.
 * Atmos sind Klang-Illustration – nie als Originalton eines Ereignisses ausgeben. Bei `sensitive` entfallen Menschenmengen.
 */
export const Ambience: React.FC<{
	name: AnySfxName;
	variant?: string;
	from?: number;
	durationInFrames: number;
	volume?: number;
	fadeInFrames?: number;
	fadeOutFrames?: number;
}> = ({name, variant, from = 0, durationInFrames, volume = 1, fadeInFrames = 15, fadeOutFrames = 24}) => {
	const {enabled, master, engine, sensitive} = useContext(SfxContext);
	const {fps} = useVideoConfig();
	if (!enabled || durationInFrames <= 0) {
		return null;
	}

	// Atmos gibt es nur in V1 – auch unter einem legacy-Provider wird ausdrücklich die V1-Datei geladen
	const r = resolveSfxFor(engine === 'legacy' ? 'v1' : engine, name, {variant, sensitive});
	if (!r) {
		return null;
	}

	if (r.type !== 'ambience' || !r.durationSec) {
		throw new Error(`<Ambience>: „${r.id}“ ist keine Atmo – dafür <Sfx> verwenden.`);
	}

	const {fileFrames, xfadeFrames, stepFrames, copies} = ambienceLoop(r.durationSec, durationInFrames, fps);
	const base = Math.min(1, r.volume * volume * master);
	return (
		<Sequence from={Math.round(from)} durationInFrames={durationInFrames} layout="none" name={`Atmo ${r.id}`}>
			{Array.from({length: copies}, (_, copy) => (
				<Sequence key={copy} from={copy * stepFrames} durationInFrames={Math.min(fileFrames, durationInFrames - copy * stepFrames)} layout="none">
					<Audio
						src={staticFile(r.src)}
						volume={(f) =>
							base * ambienceEnvelope(f, {copy, copies, stepFrames, xfadeFrames, total: durationInFrames, fadeIn: fadeInFrames, fadeOut: fadeOutFrames})
						}
					/>
				</Sequence>
			))}
		</Sequence>
	);
};
