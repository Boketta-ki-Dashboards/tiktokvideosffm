import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import type {V3} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';

/**
 * #35 – gemeinsame Bausteine: elegante Farbwelt Blau · Mitternacht · Gold (kein roter Alarm-Look), Einblendungen an Wort-Cues,
 * 3D-Typografie, Weltbeschriftungen. Rot bleibt nur Markenfarbe (Badge/Folgen-Knopf).
 */
export const Z = {
	gold: '#FFC86A',
	goldHell: '#FFE3A6',
	goldSeite: '#6E5410',
	blau: '#9EC2F0',
	blauTief: '#2B4FA0',
	euro: '#5B8CFF',
	cyan: '#7FE0FF',
	stahlSeite: '#26386A',
	ok: '#7FE0C0',
	offen: '#FFB547',
	panel: 'rgba(8,12,34,0.93)',
	nacht: '#060A20',
} as const;

export const YELLOW = COLORS.signal;
export const RED = ACCENT.brand;

export const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1 || out <= 0.001) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

export const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

export const Illu: React.FC<{text?: string; top: number; left?: number; opacity?: number}> = ({text = 'ILLUSTRATION · STILISIERT', top, left = LAYOUT.left, opacity = 1}) => (
	<div style={{position: 'absolute', left, top, opacity, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

export const Pill: React.FC<{text: string; color: string; icon?: P2IconName; size?: number; dashed?: boolean; solid?: boolean}> = ({text, color, icon, size = 26, dashed, solid}) => (
	<div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.3}px ${size * 0.62}px`, borderRadius: size * 0.6, background: solid ? color : Z.panel, border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
		{icon ? <P2Icon name={icon} size={size * 1.05} color={solid ? ACCENT.ink : color} stroke={3} /> : null}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.6, color: solid ? ACCENT.ink : COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

export const Panel: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({color, children, style}) => (
	<div style={{padding: '16px 20px', borderRadius: 22, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.85)}`, boxShadow: `0 18px 44px rgba(0,0,0,0.55), 0 0 30px ${withAlpha(color, 0.12)}`, ...style}}>{children}</div>
);

/** 3D-Schrift (gestapelte Schatten = Extrusion), wie `RaumText` in #32–#34, mit optionalem Glanzlicht (`shine` 0–1 wandert über die Schrift). */
export const Raum: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number; shine?: number; style?: React.CSSProperties}> = ({text, size, color, side = Z.stahlSeite, depth = 10, glow = 0.25, shine, style}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	const base: React.CSSProperties = {display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.025, whiteSpace: 'nowrap'};
	return (
		<span style={{position: 'relative', display: 'inline-block', ...style}}>
			<span style={{...base, color, textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.75), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>{text}</span>
			{shine !== undefined && shine > 0 && shine < 1 ? (
				<span
					aria-hidden
					style={{
						...base,
						position: 'absolute',
						left: 0,
						top: 0,
						color: 'transparent',
						backgroundImage: `linear-gradient(100deg, transparent ${shine * 140 - 30}%, rgba(255,255,255,0.85) ${shine * 140 - 15}%, transparent ${shine * 140}%)`,
						WebkitBackgroundClip: 'text',
						backgroundClip: 'text',
					}}
				>
					{text}
				</span>
			) : null}
		</span>
	);
};

export const Shade: React.FC<{top?: number; mid?: number; bottom?: number; opacity?: number}> = ({top = 0.8, mid = 0.1, bottom = 0.75, opacity = 1}) => (
	<AbsoluteFill style={{opacity, background: `linear-gradient(rgba(4,6,20,${top}) 0%, rgba(4,6,20,${top * 0.55}) 22%, rgba(4,6,20,${mid}) 40%, rgba(4,6,20,${mid}) 62%, rgba(4,6,20,${bottom}) 100%)`}} />
);

/** 2D-Beschriftung an einem Weltpunkt (nur oberhalb des Untertitel-Bands, darunter weich ausgeblendet). */
export const WeltLabel: React.FC<{cam: WorldCam; p: V3; children: React.ReactNode; on?: number; dy?: number; dx?: number; maxY?: number}> = ({cam, p, children, on = 1, dy = -10, dx = 0, maxY = 1250}) => {
	const q = projectWorld(cam, p);
	if (!q || on <= 0.01) return null;
	const fade = interpolate(q.y + dy, [maxY - 90, maxY], [1, 0], clamp) * interpolate(q.y + dy, [330, 400], [0, 1], clamp);
	if (fade <= 0.01) return null;
	return <div style={{position: 'absolute', left: q.x + dx, top: q.y + dy, translate: '-50% -100%', opacity: on * fade}}>{children}</div>;
};

export const Bubble: React.FC<{text: string; color: string; sub?: string; size?: number; stem?: number}> = ({text, color, sub, size = 24, stem = 14}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 14px', borderRadius: 10, background: 'rgba(8,10,28,0.92)', border: `2px solid ${color}`, boxShadow: `0 8px 20px rgba(0,0,0,0.5), 0 0 18px ${withAlpha(color, 0.25)}`}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap'}}>{text}</span>
			{sub ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: size * 0.68, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{sub}</span> : null}
		</div>
		<div style={{width: 2, height: stem, background: withAlpha(color, 0.75)}} />
	</div>
);

/** Goldene Lichtpartikel (deterministisch) – schweben langsam nach oben. */
export const GoldPartikel: React.FC<{n?: number; t: number; opacity?: number; seed?: string; top?: number; bottom?: number}> = ({n = 40, t, opacity = 1, seed = 'gp', top = 300, bottom = 1500}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{new Array(n).fill(0).map((_, i) => {
			const r = (k: string) => {
				const x = Math.sin((i + 1) * 12.9898 + k.length * 78.233 + seed.length * 3.1) * 43758.5453;
				return x - Math.floor(x);
			};
			const span = bottom - top;
			const y = bottom - ((r('y') * span + t * (0.6 + r('v') * 1.4)) % span);
			const x = r('x') * 1080 + Math.sin(t / 30 + r('p') * 6) * 14;
			const a = (0.25 + 0.5 * r('a')) * (0.6 + 0.4 * Math.sin(t / 12 + r('q') * 6));
			return <circle key={i} cx={x} cy={y} r={1.2 + r('r') * 2.6} fill={Z.goldHell} opacity={a * opacity} />;
		})}
	</svg>
);
