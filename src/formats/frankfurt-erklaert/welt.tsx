import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {type CameraPath, FrankfurtWorld, type FrankfurtWorldProps, type PresetOptions, signatureFlyIn, signatureOutro, useEpisodeFrame, useSceneStart, withDrift} from '../../world';

/**
 * Produktionsvorlage „Frankfurt World 2.0“ für Format B (Standard für alle NEUEN Folgen ab #43, dauerhaft ab 24.12.2026).
 *
 * - `WeltEinstieg` (signatureFlyIn) und `WeltAbschluss` (signatureOutro) sind der wiedererkennbare Rahmen jeder Folge.
 * - Im Mittelteil weiterhin eigene Schauplätze, Themenwelten und Infografiken – NICHT jede Szene vor derselben Skyline.
 * - `WeltSzene` zeigt eine beliebige Fahrt; mehrere Szenen derselben Fahrt bekommen DENSELBEN `CameraPath` in Episodenzeit
 *   (`zeit="episode"`), dann läuft die Kamera über Schnitte und Überblendungen ohne Halt und ohne Doppelbild weiter.
 * - Texte, Karten und Untertitel liegen als Kinder über der Welt (Sicherheitszonen wie bisher); „ILLUSTRATION“ kennzeichnen.
 */
export type WeltSzeneProps = Omit<FrankfurtWorldProps, 'camera' | 't'> & {
	fahrt: CameraPath;
	/** `episode`: `fahrt` ist in Episoden-Frames geplant (Standard) · `szene`: in lokalen Frames dieser Szene. */
	zeit?: 'episode' | 'szene';
	/** 0–1 Abdunklung im Bereich der Untertitel und Quellenzeile (y ≥ 1.180) für ruhige Lesbarkeit. */
	lesbarkeit?: number;
	/** 0–1 Abdunklung im Titelbereich (y ≤ 700). */
	titelbereich?: number;
	children?: React.ReactNode;
};

export const WeltSzene: React.FC<WeltSzeneProps> = ({fahrt, zeit = 'episode', lesbarkeit = 0.45, titelbereich = 0, children, ...welt}) => {
	const episode = useEpisodeFrame();
	const start = useSceneStart();
	return (
		<AbsoluteFill style={{backgroundColor: '#040818', overflow: 'hidden'}}>
			<FrankfurtWorld camera={fahrt.at(zeit === 'episode' ? episode : episode - start)} t={episode} {...welt} />
			{lesbarkeit > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 1080, bottom: 0, background: `linear-gradient(180deg, rgba(4,8,24,0) 0%, rgba(4,8,24,${0.62 * lesbarkeit}) 26%, rgba(4,8,24,${0.95 * lesbarkeit}) 100%)`}} /> : null}
			{titelbereich > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 900, background: `linear-gradient(0deg, rgba(4,8,24,0) 0%, rgba(4,8,24,${0.8 * titelbereich}) 70%)`}} /> : null}
			{children}
		</AbsoluteFill>
	);
};

type RahmenProps = Omit<WeltSzeneProps, 'fahrt' | 'zeit'> & {durationInFrames: number; optionen?: Partial<PresetOptions>};

/** Standard-Einstieg: Flug über den Main auf die Skyline zu. Endet in Bewegung, damit der Schnitt in die erste Inhaltsszene fließt. */
export const WeltEinstieg: React.FC<RahmenProps> = ({durationInFrames, optionen, ...rest}) => {
	const start = useSceneStart();
	const fahrt = useMemo(() => signatureFlyIn({from: start, dauer: durationInFrames, anfahren: 0.1, ausrollen: 0, ...optionen}), [start, durationInFrames, optionen]);
	return <WeltSzene fahrt={fahrt} {...rest} />;
};

/** Standard-Abschluss (Kommentarfrage/Outro): langsame Rückfahrt zur ganzen Skyline, danach unmerkliches Atmen der Kamera statt Standbild. */
export const WeltAbschluss: React.FC<RahmenProps> = ({durationInFrames, optionen, ...rest}) => {
	const start = useSceneStart();
	const fahrt = useMemo(() => withDrift(signatureOutro({from: start, dauer: durationInFrames, anfahren: 0.12, ausrollen: 0.3, ...optionen}), {x: 0.8, y: 0.4, yaw: 0.06}), [start, durationInFrames, optionen]);
	return <WeltSzene fahrt={fahrt} {...rest} />;
};
