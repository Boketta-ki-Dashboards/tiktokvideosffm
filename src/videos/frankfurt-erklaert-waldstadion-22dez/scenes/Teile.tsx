import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {Raum, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {anteil, FARBE, KAPAZITAET, PLAN_HINWEIS, ZIEL, zahl} from '../data/fakten';

/** #41 – gemeinsame Informationsgrafiken: Kapazitätsbalken auf EINER Skala 0–80.000 (x 64–930 = 866 px), Lupe, Hinweiszeile. */

export const BALKEN_W = 866;
export const ease = (frame: number, a: number, len = 12) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});

/** Räumlicher Balken: Front, Oberkante, Stirnseite. Länge = Anteil an 80.000. */
export const Balken: React.FC<{wert: number; on: number; h: number; farbe: string; hell?: string; opacity?: number}> = ({wert, on, h, farbe, hell = '#FFFFFF', opacity = 1}) => {
	const w = BALKEN_W * anteil(wert) * on;
	if (w < 2) return null;
	return (
		<svg width={BALKEN_W + 16} height={h + 14} style={{position: 'absolute', left: 0, top: -12, overflow: 'visible', opacity}}>
			<polygon points={`0,12 12,0 ${w + 12},0 ${w},12`} fill={withAlpha(hell, 0.95)} />
			<polygon points={`${w},12 ${w + 12},0 ${w + 12},${h} ${w},${h + 12}`} fill={withAlpha(farbe, 0.55)} />
			<rect x={0} y={12} width={w} height={h} fill={farbe} />
			<rect x={0} y={12} width={w} height={h * 0.42} fill="rgba(255,255,255,0.22)" />
		</svg>
	);
};

/** Zielbereich 70.000–80.000: schraffiert und gestrichelt umrandet, der Weg dorthin nur als feine Kontur (keine erreichte Stufe). */
export const ZielBalken: React.FC<{on: number; h: number; t: number}> = ({on, h, t}) => {
	const x0 = BALKEN_W * anteil(ZIEL.von);
	const x1 = BALKEN_W * anteil(ZIEL.bis);
	const x = x1 * on;
	const heute = BALKEN_W * anteil(KAPAZITAET.heute);
	return (
		<svg width={BALKEN_W + 16} height={h + 14} style={{position: 'absolute', left: 0, top: -12, overflow: 'visible'}}>
			<defs>
				<pattern id="w41-schraffur" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform={`translate(${t * 0.5} 0) rotate(45)`}>
					<rect width={16} height={16} fill={withAlpha(FARBE.neubau, 0.2)} />
					<rect width={7} height={16} fill={withAlpha(FARBE.neubau, 0.75)} />
				</pattern>
			</defs>
			<rect x={0} y={12} width={Math.min(x, x0)} height={h} fill={withAlpha(FARBE.neubau, 0.1)} stroke={withAlpha(FARBE.neubau, 0.7)} strokeWidth={3} strokeDasharray="12 9" />
			{x > x0 ? <rect x={x0} y={12} width={x - x0} height={h} fill="url(#w41-schraffur)" stroke={FARBE.neubau} strokeWidth={4} strokeDasharray="14 8" /> : null}
			{on > 0.8 ? <path d={`M${heute} ${-h * 0.2} V${h + 22}`} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="5 6" opacity={(on - 0.8) * 5} /> : null}
		</svg>
	);
};

export const Skala: React.FC<{opacity?: number}> = ({opacity = 1}) => (
	<div style={{position: 'relative', width: BALKEN_W, height: 30, opacity}}>
		<div style={{position: 'absolute', left: 0, right: 0, top: 4, height: 2, background: withAlpha('#FFFFFF', 0.45)}} />
		{[0, 20000, 40000, 60000, 80000].map((v) => (
			<React.Fragment key={v}>
				<div style={{position: 'absolute', left: BALKEN_W * anteil(v) - 1, top: 0, width: 2, height: 11, background: withAlpha('#FFFFFF', 0.65)}} />
				<span style={{position: 'absolute', left: BALKEN_W * anteil(v), top: 11, translate: v === 0 ? '0 0' : v === 80000 ? '-100% 0' : '-50% 0', fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: withAlpha('#FFFFFF', 0.72), textShadow: '0 2px 8px #000'}}>{zahl(v)}</span>
			</React.Fragment>
		))}
	</div>
);

/** Pflichtkennzeichnung für alle Zukunftsmodelle (≥ 22 px, über dem Untertitel-Band). */
export const PlanHinweis: React.FC<{top?: number; opacity?: number}> = ({top = 1226, opacity = 1}) => (
	<div style={{position: 'absolute', left: 64, width: 866, top, display: 'flex', justifyContent: 'center', opacity}}>
		<div style={{padding: '6px 16px', borderRadius: 10, background: 'rgba(6,12,28,0.88)', border: `2px dashed ${withAlpha(FARBE.neubau, 0.9)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 0.8, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{PLAN_HINWEIS}</div>
	</div>
);

/** Zentrierte 3D-Zeile in der sicheren Breite (x 64–930 bzw. volle Breite). */
export const Zeile: React.FC<{text: string; size: number; top: number; color?: string; on?: number; dy?: number; full?: boolean; side?: string; depth?: number; glow?: number}> = ({text, size, top, color = '#FFFFFF', on = 1, dy = 26, full = true, side, depth = 10, glow = 0.3}) =>
	on <= 0.01 ? null : (
		<div style={{position: 'absolute', left: full ? 0 : 64, width: full ? 1080 : 866, top, display: 'flex', justifyContent: 'center', opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * dy}px`, scale: String(0.9 + 0.1 * on)}}>
			<Raum text={text} size={size} color={color} side={side ?? (color === YELLOW ? Z.goldSeite : Z.stahlSeite)} depth={depth} glow={glow} />
		</div>
	);

export const Karte: React.FC<{farbe: string; children: React.ReactNode; dashed?: boolean; style?: React.CSSProperties}> = ({farbe, children, dashed, style}) => (
	<div style={{padding: '14px 22px', borderRadius: 22, background: 'rgba(7,11,32,0.92)', border: `3px ${dashed ? 'dashed' : 'solid'} ${farbe}`, boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 26px ${withAlpha(farbe, 0.16)}`, ...style}}>{children}</div>
);

export const T: React.FC<{children: React.ReactNode; size: number; color?: string; w?: 700 | 800 | 900; body?: boolean; ls?: number; style?: React.CSSProperties}> = ({children, size, color = COLORS.text, w = 900, body, ls = 0, style}) => (
	<div style={{fontFamily: body ? FONTS.body : FONTS.heading, fontWeight: w, fontSize: size, lineHeight: 1.12, letterSpacing: ls, color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

/** Punkte in der Bildmitte weich abdunkeln (Lesbarkeit oben/unten, Motiv frei). */
export const Blende: React.FC<{top?: number; mid?: number; bottom?: number; von?: number; bis?: number}> = ({top = 0.82, mid = 0, bottom = 0.86, von = 42, bis = 64}) => {
	useCurrentFrame();
	return <div style={{position: 'absolute', inset: 0, background: `linear-gradient(rgba(4,7,22,${top}) 0%, rgba(4,7,22,${top * 0.8}) ${von * 0.55}%, rgba(4,7,22,${mid}) ${von}%, rgba(4,7,22,${mid}) ${bis}%, rgba(4,7,22,${bottom * 0.75}) ${bis + 10}%, rgba(4,7,22,${bottom}) 100%)`}} />;
};
