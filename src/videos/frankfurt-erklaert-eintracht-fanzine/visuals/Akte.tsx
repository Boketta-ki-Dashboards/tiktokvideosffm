import React from 'react';
import {useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';

/**
 * Bausteine #27 (Justiz-Grafiken ohne Personen): 3D-Akte mit frei wählbarem Reiter, Vorwurfs-Module, Verfahrensschritte,
 * Karte „Stellungnahme angefragt“ und ein stilisiertes Justizgebäude (generisch, ILLUSTRATION – kein Nachbau, keine Inschrift).
 * Keine Aktenzeichen, keine Unterschriften, keine Siegel.
 */

export const AK = {
	ink: '#0B0E2A',
	paper: '#F3F1EA',
	fold: '#2E3A7E',
	foldDark: '#1E275E',
} as const;

/** 3D-Akte: Rückwand + Reiter, Innenblatt (children), Deckel klappt mit `open` auf. Beschriftung frei (keine Nummern, keine Aktenzeichen). */
export const Dossier3D: React.FC<{width: number; height: number; open: number; tab: string; cover: string; color: string; children?: React.ReactNode; tilt?: number}> = ({width, height, open, tab, cover, color, children, tilt = 10}) => (
	<div style={{position: 'relative', width, height, perspective: 1800}}>
		<div style={{position: 'absolute', inset: 0, transform: `rotateX(${tilt}deg)`, transformStyle: 'preserve-3d', transformOrigin: '50% 100%'}}>
			<div style={{position: 'absolute', left: 0, top: 30, width, height: height - 30, borderRadius: 18, background: `linear-gradient(170deg, ${AK.fold} 0%, ${AK.foldDark} 100%)`, border: `3px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}} />
			<div style={{position: 'absolute', left: 30, top: 0, padding: '0 22px', height: 44, borderRadius: '14px 14px 0 0', background: color, display: 'flex', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1.6, color: AK.ink, whiteSpace: 'nowrap'}}>{tab}</div>
			<div style={{position: 'absolute', left: 16, top: 46, width: width - 32, height: height - 62, borderRadius: 12, background: 'linear-gradient(170deg, #20295F 0%, #161D4A 100%)', border: `1px solid ${withAlpha('#FFFFFF', 0.12)}`, overflow: 'hidden', opacity: Math.min(1, open * 1.6)}}>{children}</div>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 30,
					width,
					height: height - 30,
					borderRadius: 18,
					background: 'linear-gradient(160deg, #3A4796 0%, #26306E 100%)',
					border: `3px solid ${withAlpha(color, 0.85)}`,
					transformOrigin: '0% 50%',
					transform: `rotateY(${-100 * open}deg)`,
					backfaceVisibility: 'hidden',
					opacity: open > 0.92 ? 0 : 1,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexDirection: 'column',
					gap: 8,
				}}
			>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, lineHeight: 1.1, textAlign: 'center', color: COLORS.text, letterSpacing: 1, padding: '0 30px'}}>{cover}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.6)}}>SYMBOLISCHE DARSTELLUNG</span>
			</div>
		</div>
	</div>
);

/** Vorwurfs-Modul: Titel, Norm (nur Paragraf, keine Absätze/Varianten), Herkunft „laut Staatsanwaltschaft“. */
export const ChargeModule: React.FC<{title: string; norm: string; color: string; on: number; width: number; index: number}> = ({title, norm, color, on, width, index}) => (
	<div
		style={{
			width,
			boxSizing: 'border-box',
			opacity: Math.min(1, on * 1.6),
			translate: `${(1 - on) * (index ? 120 : -120)}px 0`,
			transform: `perspective(1400px) rotateY(${(1 - on) * (index ? -30 : 30)}deg)`,
			display: 'flex',
			alignItems: 'center',
			gap: 18,
			padding: '18px 22px',
			borderRadius: 20,
			background: 'linear-gradient(165deg, rgba(30,36,92,0.97) 0%, rgba(14,18,52,0.97) 100%)',
			border: `3px solid ${withAlpha(color, 0.85)}`,
			boxShadow: `0 20px 50px rgba(0,0,0,0.55), 0 0 26px ${withAlpha(color, 0.18)}, inset 0 1px 0 rgba(255,255,255,0.14)`,
		}}
	>
		<div style={{width: 66, height: 82, borderRadius: 8, background: AK.paper, boxShadow: '4px 6px 0 rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 7, padding: '0 10px', flexShrink: 0}}>
			{[0.9, 0.7, 0.85, 0.55].map((w) => (
				<div key={w} style={{height: 6, width: `${w * 100}%`, borderRadius: 3, background: 'rgba(20,20,40,0.35)'}} />
			))}
		</div>
		<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, lineHeight: 1.05, color: COLORS.text}}>{title}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color}}>{norm}</span>
		</div>
	</div>
);

export type StepStatus = 'done' | 'active' | 'open';

/** Verfahrensschritt (vertikale Leiste): erledigt = Haken, aktiv = pulsierender Ring, offen = dezentes „?“ (kein Alarmrot). */
export const ProcessStep: React.FC<{title: string; sub: string; status: StepStatus; color: string; on: number; width: number; note?: string}> = ({title, sub, status, color, on, width, note}) => {
	const frame = useCurrentFrame();
	const pulse = status === 'active' ? 0.5 + 0.5 * Math.sin(frame / 7) : 0;
	return (
		<div style={{width, display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, on * 1.7), translate: `0 ${(1 - on) * 30}px`}}>
			<div style={{position: 'relative', width: 76, height: 76, flexShrink: 0, borderRadius: 38, background: status === 'done' ? color : 'rgba(8,10,28,0.95)', border: `4px ${status === 'open' ? 'dashed' : 'solid'} ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${18 + 26 * pulse}px ${withAlpha(color, 0.25 + 0.35 * pulse)}`}}>
				{status === 'done' ? <P2Icon name="check" size={42} color={AK.ink} stroke={3.4} /> : null}
				{status === 'active' ? <P2Icon name="gavel" size={40} color={color} stroke={2.6} /> : null}
				{status === 'open' ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color, lineHeight: 1}}>?</span> : null}
			</div>
			<div style={{flex: 1, padding: '14px 20px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: `2.5px ${status === 'open' ? 'dashed' : 'solid'} ${withAlpha(color, 0.75)}`}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, lineHeight: 1.08, color: COLORS.text}}>{title}</div>
				<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color}}>{sub}</div>
				{note ? <div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 600, fontSize: 21, color: withAlpha('#FFFFFF', 0.7)}}>{note}</div> : null}
			</div>
		</div>
	);
};

/** Karte „Stellungnahme angefragt“: Umschlag-Symbol, Adressat, Stand – keine Deutung der fehlenden Antwort. */
export const StatementCard: React.FC<{title: string; who: string; stand: string; color: string; width: number; on: number}> = ({title, who, stand, color, width, on}) => {
	const frame = useCurrentFrame();
	const dots = Math.floor(frame / 8) % 4;
	return (
		<div style={{width, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '20px 24px', borderRadius: 22, background: 'linear-gradient(165deg, rgba(26,32,84,0.97) 0%, rgba(12,16,46,0.97) 100%)', border: `3px solid ${withAlpha(color, 0.8)}`, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 60}px`}}>
			<svg width={96} height={72} viewBox="0 0 96 72" style={{flexShrink: 0}}>
				<rect x={3} y={6} width={90} height={62} rx={8} fill={AK.paper} />
				<path d="M5 10 L48 42 L91 10" fill="none" stroke="#7A7F99" strokeWidth={4} strokeLinejoin="round" />
				<circle cx={80} cy={12} r={11} fill={color} />
				<text x={80} y={17} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={15} fill={AK.ink}>
					?
				</text>
			</svg>
			<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>{title}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, color}}>{who}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.78)}}>
					{stand}
					<span style={{opacity: 0.6}}>{' ·'.repeat(dots)}</span>
				</span>
			</div>
		</div>
	);
};

/** Stilisiertes Justizgebäude (generisch: Freitreppe, Säulen, Giebel ohne Inschrift) – ILLUSTRATION. */
export const CourtFacade: React.FC<{width: number; glow?: number}> = ({width, glow = 1}) => {
	const h = width * 0.62;
	const cols = 6;
	return (
		<svg width={width} height={h} viewBox="0 0 600 372">
			<defs>
				<linearGradient id="cf-wall" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#3A4590" />
					<stop offset="1" stopColor="#222A62" />
				</linearGradient>
			</defs>
			<polygon points="40,110 300,22 560,110" fill="#46519C" stroke={withAlpha('#C9D2FF', 0.55)} strokeWidth={3} />
			<polygon points="90,100 300,40 510,100" fill="none" stroke={withAlpha('#C9D2FF', 0.25)} strokeWidth={2} />
			<rect x={40} y={110} width={520} height={22} fill="#525EAA" />
			<rect x={60} y={132} width={480} height={170} fill="url(#cf-wall)" />
			{new Array(cols).fill(0).map((_, i) => {
				const x = 84 + i * 86;
				return (
					<g key={i}>
						<rect x={x} y={132} width={30} height={170} fill="#5B67B4" />
						<rect x={x + 4} y={132} width={6} height={170} fill={withAlpha('#FFFFFF', 0.18)} />
						{i < cols - 1 ? <rect x={x + 44} y={170} width={28} height={70} rx={4} fill={withAlpha('#FFD9A0', 0.25 + 0.35 * glow * ((i % 2) * 0.5 + 0.5))} /> : null}
					</g>
				);
			})}
			{[0, 1, 2, 3].map((k) => (
				<rect key={k} x={50 - k * 14} y={302 + k * 17} width={500 + k * 28} height={17} fill={k % 2 ? '#2A3270' : '#323B7E'} />
			))}
		</svg>
	);
};

export const KatIcon: Record<string, P2IconName> = {historisch: 'clock', behoerde: 'shield', vorwurf: 'doc', schritt: 'check', offen: 'info'};
