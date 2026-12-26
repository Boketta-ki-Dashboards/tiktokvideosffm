import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {FONTS} from '../../../theme/tokens';
import {projectPoint, type V3, type WorldCam} from '../../../world';
import {In, Pill, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';

export const sanft = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], {...clamp, easing: EASE_IN_OUT});

/** Pflichtkennzeichnung (≥ 22 px) über dem Untertitel-Band. */
export const Hinweis: React.FC<{text: string; top?: number; opacity?: number}> = ({text, top = 1222, opacity = 1}) => (
	<div style={{position: 'absolute', left: 64, width: 866, top, display: 'flex', justifyContent: 'center', opacity}}>
		<div style={{padding: '5px 14px', borderRadius: 10, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.45)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 0.6, color: withAlpha('#FFFFFF', 0.94), whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);
export const Mitte: React.FC<{top: number; children: React.ReactNode; opacity?: number; gap?: number; dy?: number}> = ({top, children, opacity = 1, gap = 14, dy = 0}) => (
	<div style={{position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, opacity, translate: `0 ${dy}px`}}>{children}</div>
);
export const Plakette: React.FC<{text: string; farbe: string; size?: number}> = ({text, farbe, size = 40}) => (
	<div style={{padding: `${size * 0.26}px ${size * 0.6}px ${size * 0.3}px`, borderRadius: size * 0.42, background: farbe, boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 34px ${withAlpha(farbe, 0.28)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.3, color: '#0B1236', whiteSpace: 'nowrap'}}>{text}</div>
);
/** Lesbarkeit: Verlauf oben (Titel) und unten (Untertitel, Quelle). */
export const Verlauf: React.FC<{oben?: number; unten?: number; farbe?: string; hoehe?: number}> = ({oben = 0.6, unten = 0.62, farbe = '4,8,24', hoehe = 860}) => (
	<>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: hoehe, background: `linear-gradient(rgba(${farbe},${oben}) 0%, rgba(${farbe},${oben * 0.86}) 56%, rgba(${farbe},0) 100%)`}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 1120, bottom: 0, background: `linear-gradient(rgba(4,8,24,0) 0%, rgba(4,8,24,${unten * 0.8}) 26%, rgba(4,8,24,${unten}) 60%, rgba(4,8,24,${unten * 0.9}) 100%)`}} />
	</>
);
/** 2D-Beschriftung an einem Punkt der 3D-Szene (blendet an Bildrändern und im Untertitel-Band aus). */
export const Marke: React.FC<{cam: WorldCam; p: V3; children: React.ReactNode; on?: number; dy?: number; oben?: number}> = ({cam, p, children, on = 1, dy = 0, oben = 600}) => {
	const q = projectPoint(cam, p);
	if (!q || on <= 0.01) return null;
	const f = interpolate(q.y + dy, [oben, oben + 40, 1160, 1205], [0, 1, 1, 0], clamp) * interpolate(q.x, [30, 110, 970, 1050], [0, 1, 1, 0], clamp);
	return f <= 0.01 ? null : <div style={{position: 'absolute', left: q.x, top: q.y + dy, translate: '-50% -100%', opacity: on * f, scale: String(0.8 + 0.2 * on)}}>{children}</div>;
};
export const Ort: React.FC<{text: string; farbe: string; size?: number}> = ({text, farbe, size = 25}) => (
	<div style={{padding: '4px 13px 6px', borderRadius: 12, background: 'rgba(7,11,32,0.86)', border: `2.5px solid ${farbe}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{text}</div>
);
/** Überschrift mit Unterzeile (Standard der Themenszenen). */
export const Thema: React.FC<{kopf: string; sub: string; at: number; farbe: string; size?: number; seite?: string; top?: number; subSize?: number}> = ({kopf, sub, at, farbe, size = 104, seite, top = 382, subSize = 34}) => {
	const s = useSpring(at, 12, 150);
	return (
		<>
			<Zeile text={kopf} size={size} top={top} on={s} color={farbe} side={seite ?? (farbe === '#FFFFFF' ? Z.stahlSeite : undefined)} depth={13} />
			<In at={at + 6} dy={18} style={{left: 0, width: 1080, top: top + size * 1.16, display: 'flex', justifyContent: 'center'}}>
				<Pill text={sub} color="#FFFFFF" size={subSize} />
			</In>
		</>
	);
};
