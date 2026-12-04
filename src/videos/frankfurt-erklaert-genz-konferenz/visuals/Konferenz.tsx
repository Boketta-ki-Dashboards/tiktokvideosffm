import React from 'react';
import {useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {deXY, DE_ORTE} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Lage';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';

/**
 * Bausteine #26 „Bundesweite Konferenz“ (FrankfurtRedNews): 3D-Kalenderkarte, Organisationsmodul, 3D-Dokument, visualisierter Webseitenstand,
 * abstrakte Verbindungen auf der Deutschlandkarte, neutrale Personensymbole. Keine Logos, keine Links, keine Orte/Uhrzeiten von Versammlungen.
 */

export const KF = {
	frankfurt: '#7FD6FF',
	amber: '#FFC857',
	violet: '#B794F6',
	green: '#3DDC97',
	orange: '#FF9F43',
	grey: '#7C86B2',
	paper: '#EEF1FF',
} as const;

/** Dicke über gestapelte Schatten (gleiche Technik wie die Extrusion der Zahlen). */
const thickness = (depth: number, color: string) =>
	new Array(depth)
		.fill(0)
		.map((_, i) => `${((i + 1) * 0.6).toFixed(1)}px ${i + 1}px 0 ${color}`)
		.join(', ');

/* ------------------------------------------------------------------ 3D-Kalenderkarte */

export type DateCardLine = {text: string; color?: string; size?: number};

/**
 * Kalenderblatt als räumliche Karte: Monatsband, extrudierte Tageszahl, Wochentag, optionale Zeilen. `future` = gestrichelter Rand (angekündigt,
 * noch nicht geschehen). `ry`/`rx` drehen die Karte im Raum.
 */
export const DateCard3D: React.FC<{width: number; weekday: string; day: number | string; month: string; accent: string; lines?: DateCardLine[]; ry?: number; rx?: number; future?: boolean; glow?: number; daySize?: number}> = ({width, weekday, day, month, accent, lines = [], ry = 0, rx = 0, future = false, glow = 0, daySize}) => {
	const ds = daySize ?? width * 0.42;
	return (
		<div style={{width, transform: `perspective(1500px) rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: '50% 60%'}}>
			<div
				style={{
					position: 'relative',
					borderRadius: width * 0.07,
					background: 'linear-gradient(170deg, #F4F6FF 0%, #DCE2F7 100%)',
					boxShadow: `${thickness(10, '#9AA6D6')}, 0 28px 60px rgba(0,0,0,0.6), 0 0 ${40 * glow}px ${withAlpha(accent, 0.5 * glow)}`,
					outline: future ? `4px dashed ${accent}` : 'none',
					outlineOffset: 8,
					overflow: 'hidden',
				}}
			>
				<div style={{height: width * 0.2, background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: width * 0.18}}>
					{[0, 1].map((i) => (
						<div key={i} style={{width: width * 0.05, height: width * 0.05, borderRadius: width, background: withAlpha('#000000', 0.25), boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.4)'}} />
					))}
					<span style={{position: 'absolute', fontFamily: FONTS.heading, fontWeight: 900, fontSize: width * 0.1, letterSpacing: width * 0.012, color: '#FFFFFF'}}>{month}</span>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: `${width * 0.03}px ${width * 0.06}px ${width * 0.07}px`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: ds, lineHeight: 1, letterSpacing: -ds * 0.04, color: '#141A44', textShadow: `${thickness(6, '#B7C0E6')}`}}>{day}</span>
					<span style={{marginTop: width * 0.02, fontFamily: FONTS.heading, fontWeight: 900, fontSize: width * 0.085, letterSpacing: width * 0.01, color: '#2A3368'}}>{weekday}</span>
					{lines.map((l) => (
						<span key={l.text} style={{marginTop: width * 0.02, fontFamily: FONTS.heading, fontWeight: 800, fontSize: l.size ?? width * 0.066, lineHeight: 1.12, textAlign: 'center', color: l.color ?? '#2A3368'}}>
							{l.text}
						</span>
					))}
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Organisationsmodul */

export const OrgModule: React.FC<{width: number; title: string; sub: string; color: string; icon: P2IconName; dashed?: boolean; children?: React.ReactNode; tilt?: number}> = ({width, title, sub, color, icon, dashed = false, children, tilt = 0}) => (
	<div style={{width, transform: `perspective(1400px) rotateY(${tilt}deg) rotateX(6deg)`}}>
		<div
			style={{
				borderRadius: 24,
				padding: '16px 18px 16px',
				background: 'linear-gradient(165deg, rgba(30,38,96,0.98) 0%, rgba(13,17,50,0.98) 100%)',
				border: `3px ${dashed ? 'dashed' : 'solid'} ${withAlpha(color, 0.9)}`,
				boxShadow: `${thickness(8, withAlpha(color, 0.35))}, 0 26px 60px rgba(0,0,0,0.6), 0 0 26px ${withAlpha(color, 0.2)}`,
				display: 'flex',
				flexDirection: 'column',
				gap: 8,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
				<div style={{width: 58, height: 58, borderRadius: 18, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
					<P2Icon name={icon} size={34} color={color} stroke={2.6} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: COLORS.text, whiteSpace: 'pre'}}>{title}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.2, color: withAlpha(color, 0.95)}}>{sub}</span>
				</div>
			</div>
			{children}
		</div>
	</div>
);

/* ------------------------------------------------------------------ 3D-Dokument (Pressemitteilung) */

export const PressDoc3D: React.FC<{width: number; date: string; label: string; quote: string; color: string; ry?: number; rx?: number; highlight?: number}> = ({width, date, label, quote, color, ry = -14, rx = 10, highlight = 1}) => {
	const h = width * 1.18;
	return (
		<div style={{width, height: h, transform: `perspective(1500px) rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: '50% 50%'}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 14, background: '#C8CFEA', translate: '14px 16px', rotate: '3deg', boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}} />
			<div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'linear-gradient(175deg, #FAFBFF 0%, #E3E8F8 100%)', boxShadow: `${thickness(6, '#A9B3DA')}, 0 30px 70px rgba(0,0,0,0.6)`, padding: width * 0.08, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: width * 0.03}}>
				<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: width * 0.075, color: '#141A44'}}>{date}</span>
					<P2Icon name="doc" size={width * 0.09} color={color} stroke={2.6} />
				</div>
				<div style={{alignSelf: 'flex-start', padding: `${width * 0.012}px ${width * 0.03}px`, borderRadius: 8, background: color, fontFamily: FONTS.heading, fontWeight: 900, fontSize: width * 0.05, letterSpacing: 1, color: '#0B0F2E'}}>{label}</div>
				{[1, 0.92, 0.97, 0.7].map((w, i) => (
					<div key={i} style={{height: width * 0.028, width: `${w * 100}%`, borderRadius: 6, background: '#C3CAE6'}} />
				))}
				<div style={{marginTop: width * 0.02, padding: width * 0.035, borderRadius: 10, background: withAlpha(color, 0.18 * highlight), borderLeft: `${width * 0.015}px solid ${withAlpha(color, highlight)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: width * 0.056, lineHeight: 1.2, color: '#141A44'}}>{quote}</div>
				{[0.95, 0.88, 0.6].map((w, i) => (
					<div key={`b${i}`} style={{height: width * 0.028, width: `${w * 100}%`, borderRadius: 6, background: '#C3CAE6'}} />
				))}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Visualisierter Webseitenstand (kein Screenshot, keine URL) */

export const SiteWindow: React.FC<{width: number; title: string; color: string; children: React.ReactNode; ry?: number; rx?: number; glow?: number}> = ({width, title, color, children, ry = 0, rx = 0, glow = 0}) => (
	<div style={{width, transform: `perspective(1600px) rotateY(${ry}deg) rotateX(${rx}deg)`, transformOrigin: '50% 50%'}}>
		<div style={{borderRadius: 22, overflow: 'hidden', background: 'linear-gradient(165deg, #1A2156 0%, #0E1236 70%)', border: `2.5px solid ${withAlpha(color, 0.7)}`, boxShadow: `0 36px 80px rgba(0,0,0,0.7), 0 0 ${36 * glow}px ${withAlpha(color, 0.4 * glow)}, inset 0 1px 0 rgba(255,255,255,0.18)`}}>
			<div style={{height: 48, display: 'flex', alignItems: 'center', gap: 9, padding: '0 14px', background: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.12)'}}>
				{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
					<div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />
				))}
				<div style={{marginLeft: 8, flex: 1, height: 28, borderRadius: 14, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', overflow: 'hidden'}}>
					<P2Icon name="doc" size={16} color={COLORS.textMuted} />
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 0.8, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{title}</span>
				</div>
			</div>
			{children}
		</div>
	</div>
);

/* ------------------------------------------------------------------ Deutschlandkarte: Frankfurt hervorgehoben + abstrakte Verbindungen */

/**
 * Abstrakte Bögen aus den Himmelsrichtungen nach Frankfurt (keine Städte, keine Gruppen, keine Reisewege) – Symbol für den angekündigten
 * bundesweiten Austausch. Startpunkte liegen bewusst auf Rasterpunkten im Landesinneren (ohne Namen).
 */
const SOURCES: [number, number][] = [
	[10.0, 53.9],
	[13.4, 52.6],
	[12.6, 51.0],
	[11.4, 48.3],
	[9.0, 48.2],
	[6.9, 51.4],
	[8.2, 52.8],
];

export const ExchangeOverlay: React.FC<{draw: number; frankfurt: number}> = ({draw, frankfurt}) => {
	const frame = useCurrentFrame();
	const [fx, fy] = deXY(DE_ORTE.frankfurt);
	return (
		<g>
			{SOURCES.map((ll, i) => {
				const [sx, sy] = deXY(ll);
				const mx = (sx + fx) / 2 + (sy - fy) * 0.18;
				const my = (sy + fy) / 2 - Math.abs(sx - fx) * 0.12;
				const d = `M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${fx.toFixed(1)},${fy.toFixed(1)}`;
				const t = Math.max(0, Math.min(1, draw * 1.4 - i * 0.06));
				if (t <= 0) return null;
				return (
					<g key={i}>
						<path d={d} fill="none" stroke={withAlpha(KF.frankfurt, 0.22)} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
						<path d={d} fill="none" stroke={KF.frankfurt} strokeWidth={3.2} strokeLinecap="round" strokeDasharray="10 9" strokeDashoffset={-frame * 1.2} opacity={t} />
						<circle cx={sx} cy={sy} r={7} fill="none" stroke={withAlpha('#FFFFFF', 0.7)} strokeWidth={2.5} opacity={t} />
					</g>
				);
			})}
			{frankfurt > 0 ? (
				<g opacity={frankfurt}>
					<circle cx={fx} cy={fy} r={34 + 8 * Math.sin(frame / 6)} fill={withAlpha(KF.frankfurt, 0.18)} stroke={KF.frankfurt} strokeWidth={3} />
					<circle cx={fx} cy={fy} r={60 + 10 * Math.sin(frame / 6)} fill="none" stroke={withAlpha(KF.frankfurt, 0.35)} strokeWidth={2} />
				</g>
			) : null}
		</g>
	);
};

/* ------------------------------------------------------------------ Neutrale Personensymbole */

export const PersonDot: React.FC<{size: number; color: string; o?: number}> = ({size, color, o = 1}) => (
	<svg width={size} height={size * 1.2} viewBox="0 0 20 24" style={{opacity: o, display: 'block'}}>
		<circle cx={10} cy={6} r={4.6} fill={color} />
		<path d="M2 23 C2 15 5.5 12 10 12 C14.5 12 18 15 18 23 Z" fill={color} />
	</svg>
);

/** Raster aus `n` Personensymbolen, `shown` (0…n) erscheinen nacheinander. */
export const PersonGrid: React.FC<{n: number; shown: number; cols: number; size: number; color: string; gap?: number; slots?: number}> = ({n, shown, cols, size, color, gap = 4, slots = 0}) => (
	<div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap}}>
		{new Array(n).fill(0).map((_, i) => {
			const o = Math.max(0, Math.min(1, shown - i));
			return (
				<div key={i} style={{position: 'relative', width: size, height: size}}>
					{slots > 0 && o < 1 ? <div style={{position: 'absolute', inset: size * 0.12, borderRadius: size, border: `1.5px dashed ${color}`, opacity: slots * (1 - o)}} /> : null}
					<div style={{position: 'absolute', inset: 0, opacity: o, scale: String(0.4 + 0.6 * o)}}>
						<PersonDot size={size} color={color} />
					</div>
				</div>
			);
		})}
	</div>
);
