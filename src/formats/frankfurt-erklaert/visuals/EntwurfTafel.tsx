import React from 'react';
import {Img, staticFile} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {FONTS} from '../../../theme/tokens';

/**
 * Bildtafel für offizielle Abbildungen mit Nutzungsauflagen (ab #35, z. B. EZB-Gestaltungsentwürfe, wiederverwendbar):
 * das Bild steht IMMER vollständig und unverändert auf einer flachen Tafel (`objectFit: contain`, keine Filter, kein Zuschnitt,
 * nichts liegt auf dem Bild). Bewegung, Drehung (auch Umdrehen Vorder-/Rückseite), Schatten und Leuchtrahmen betreffen nur die
 * Tafel als Ganzes bzw. den Rand AUSSERHALB des Bildes. Die Kennzeichnung (Standard „GESTALTUNGSENTWURF · QUELLE: EZB“) steht
 * direkt unter bzw. über der Tafel.
 */

export const ENTWURF_KENNZEICHNUNG = 'GESTALTUNGSENTWURF · QUELLE: EZB';

export type EntwurfTafelProps = {
	/** Vorderseite der Tafel (Pfad in public/). */
	src: string;
	/** optionale Rückseite (beim Umdrehen sichtbar). */
	backSrc?: string;
	/** Breite des Bildes in px. */
	width: number;
	/** Seitenverhältnis Breite/Höhe der Datei (z. B. 1200/650). */
	ratio: number;
	/** 0 = `src`, 1 = `backSrc` (Drehung um die senkrechte Achse). */
	flip?: number;
	tiltX?: number;
	tiltY?: number;
	/** 0–1 Leuchtrahmen um die Tafel. */
	glow?: number;
	glowColor?: string;
	/** Kennzeichnung; `null` nur, wenn sie an anderer Stelle direkt daneben steht. */
	label?: string | null;
	labelPosition?: 'below' | 'above';
	labelSize?: number;
	/** zusätzliche zweite Zeile unter der Kennzeichnung (z. B. „Ausgewählter Entwurf – noch kein fertiger Schein“). */
	hinweis?: string;
	hinweisColor?: string;
	style?: React.CSSProperties;
};

const Seite: React.FC<{src: string; back?: boolean}> = ({src, back}) => (
	<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: back ? 'rotateY(180deg)' : undefined}}>
		<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}} />
	</div>
);

export const Kennzeichnung: React.FC<{text: string; size?: number; hinweis?: string; hinweisColor?: string}> = ({text, size = 22, hinweis, hinweisColor = '#FFC86A'}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 9, padding: `${size * 0.28}px ${size * 0.6}px`, borderRadius: size * 0.45, background: 'rgba(6,10,26,0.88)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.28)}`}}>
			<svg width={size * 0.9} height={size * 1.05} viewBox="0 0 20 24" fill="none" stroke={withAlpha('#FFFFFF', 0.85)} strokeWidth={2}>
				<path d="M3 2h10l5 5v15H3z" strokeLinejoin="round" />
				<path d="M13 2v5h5M6 12h9M6 16h9" strokeLinecap="round" />
			</svg>
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: size, letterSpacing: 0.8, color: withAlpha('#FFFFFF', 0.9), whiteSpace: 'nowrap'}}>{text}</span>
		</div>
		{hinweis ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 1.05, letterSpacing: 0.6, color: hinweisColor, whiteSpace: 'nowrap', textShadow: '0 3px 10px rgba(0,0,0,0.9)'}}>{hinweis}</span> : null}
	</div>
);

export const EntwurfTafel: React.FC<EntwurfTafelProps> = ({src, backSrc, width, ratio, flip = 0, tiltX = 0, tiltY = 0, glow = 0, glowColor = '#7FE0FF', label = ENTWURF_KENNZEICHNUNG, labelPosition = 'below', labelSize = 22, hinweis, hinweisColor, style}) => {
	const height = width / ratio;
	const rot = tiltY + 180 * Math.max(0, Math.min(1, flip));
	const lab = label ? <Kennzeichnung text={label} size={labelSize} hinweis={hinweis} hinweisColor={hinweisColor} /> : null;
	return (
		<div style={{position: 'absolute', width, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, ...style}}>
			{labelPosition === 'above' ? lab : null}
			<div style={{position: 'relative', width, height, perspective: 2200}}>
				{/* Leuchtrahmen und Schatten liegen HINTER bzw. AUSSERHALB des Bildes */}
				<div style={{position: 'absolute', inset: -10, borderRadius: 14, transform: `rotateX(${tiltX}deg) rotateY(${rot}deg)`, background: withAlpha('#0A1030', 0.9), border: `2px solid ${withAlpha(glowColor, 0.35 + 0.55 * glow)}`, boxShadow: `0 30px 70px rgba(0,0,0,0.65), 0 0 ${18 + 60 * glow}px ${withAlpha(glowColor, 0.15 + 0.45 * glow)}`}} />
				<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${tiltX}deg) rotateY(${rot}deg)`}}>
					<Seite src={src} />
					{backSrc ? <Seite src={backSrc} back /> : null}
				</div>
			</div>
			{labelPosition === 'below' ? lab : null}
		</div>
	);
};
