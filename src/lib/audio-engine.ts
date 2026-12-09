/**
 * Auswahl der Soundbibliothek (Audio Engine).
 *
 * - `legacy`: die bisherige Bibliothek aus src/lib/sfx.ts (selbst erzeugte Synth-Effekte + ElevenLabs-Premium-Ersatz).
 *   Alle bis zum 08.12.2026 fertigen Folgen bleiben dauerhaft dabei – sie klingen bei jedem neuen Render byte-gleich.
 * - `v1`: FrankfurtRedNews Audio Engine V1 (src/lib/sfx-v1.ts: Earshot-Effekte + geprüfte CC0-Atmos aus Openverse,
 *   normiert, mit Mischebenen, Varianten und Ausrichtung auf den lautesten Moment). Standard für alle NEUEN Folgen.
 *
 * Die Wahl ist immer explizit: `<SfxProvider engine="…">` verlangt sie, Format B leitet sie aus der Folgennummer ab
 * (`audioEngineForEpisode`). Kein globales Umschalten, kein Zufall.
 */
export type AudioEngine = 'legacy' | 'v1';

/** Standard für neue Kompositionen und Folgen. */
export const DEFAULT_AUDIO_ENGINE: AudioEngine = 'v1';

/**
 * Format-B-Folgen, die vor Audio Engine V1 fertiggestellt wurden (#01–#29, Stand 09.12.2026).
 * Diese Liste wird NIE erweitert: Sie friert den Klang der veröffentlichten Folgen ein.
 */
export const LEGACY_ERKLAERT_EPISODES: readonly string[] = Object.freeze(Array.from({length: 29}, (_, i) => `#${String(i + 1).padStart(2, '0')}`));

/** Format-A-Kompositionen mit eigenem SfxProvider, die vor V1 fertig waren (Klang eingefroren). */
export const LEGACY_FORMAT_A_COMPOSITIONS: readonly string[] = Object.freeze(['FrankfurtWorldwide', 'FrankfurtPoliceRights', 'FrankfurtNov20Forecast']);

/**
 * Engine einer Format-B-Folge: ausdrückliche Angabe (`ep.audio.engine`) hat Vorrang, sonst `legacy` für die fertigen
 * Folgen #01–#29 und `v1` für jede neue Folge.
 */
export const audioEngineForEpisode = (episode: string, explicit?: AudioEngine): AudioEngine => {
	if (explicit) {
		return explicit;
	}

	return LEGACY_ERKLAERT_EPISODES.includes(episode) ? 'legacy' : DEFAULT_AUDIO_ENGINE;
};
