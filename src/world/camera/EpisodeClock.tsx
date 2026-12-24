import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';

/**
 * Episodenuhr: In `<TransitionSeries>`/`<Sequence>` beginnt `useCurrentFrame()` in jeder Szene wieder bei 0. Eine Kamerafahrt über mehrere Szenen
 * braucht aber EINE Zeitachse – sonst bremst jede Szene ab und beide Bilder einer Überblendung zeigen verschiedene Kameras.
 * `ErklaertFrame` setzt den Szenenbeginn automatisch; Szenen lesen `useEpisodeFrame()`.
 */
const SzenenBeginn = createContext<number | null>(null);

export const EpisodeClock: React.FC<{from: number; children: React.ReactNode}> = ({from, children}) => <SzenenBeginn.Provider value={from}>{children}</SzenenBeginn.Provider>;

/** Frame in Episodenzeit (Szenenbeginn + lokaler Frame). Ohne `EpisodeClock` der lokale Frame. */
export const useEpisodeFrame = (): number => (useContext(SzenenBeginn) ?? 0) + useCurrentFrame();
/** Szenenbeginn in Episodenzeit (für Fahrten, die in Szenenzeit geplant sind). */
export const useSceneStart = (): number => useContext(SzenenBeginn) ?? 0;
