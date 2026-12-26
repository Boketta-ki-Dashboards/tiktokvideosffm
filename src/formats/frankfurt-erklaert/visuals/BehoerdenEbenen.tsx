import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {BILANZ_STATUS_FARBE, type BilanzStatus} from './erwartung-bilanz';

/**
 * Behörden-Ebenen (ab #32, wiederverwendbar): gläserne Informationsflächen in echter CSS-3D-Tiefe – eine Ebene je Informationsquelle
 * (z. B. Ordnungsamt · Polizei · Verfassungsschutz · Verkehrsbetriebe). Die Kamera fährt mit `fokus` (Fließkomma-Index) durch den Stapel:
 * Ebenen vor dem Fokus fliegen an der Kamera vorbei und verblassen, die Fokus-Ebene steht frontal und lesbar, dahinter liegende Ebenen
 * warten gestaffelt im Raum. Jede Ebene trägt einen TEXT-Status (`BilanzStatus`) – nie nur Farbe.
 * Keine Behördenlogos, keine Wappen, keine Aktenzeichen, keine nachgebauten Dokumente: neutrale Symbole + eigene Beschriftung.
 */
export type EbenenSymbol = 'amt' | 'polizei' | 'bewertung' | 'bahn';
export type BehoerdenEbene = {id: string; titel: string; unterzeile?: string; symbol: EbenenSymbol; status: BilanzStatus; zeilen?: string[]; inhalt?: React.ReactNode};

export const EBENE = {breite: 860, hoehe: 560, abstand: 520} as const;

const Symbol: React.FC<{s: EbenenSymbol; color: string; size?: number}> = ({s, color, size = 64}) => {
	const p = {fill: 'none', stroke: color, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={size} height={size} viewBox="0 0 64 64">
			{s === 'amt' ? (
				<>
					<path d="M8 24 L32 10 L56 24 Z" {...p} />
					<path d="M14 28 V48 M24 28 V48 M40 28 V48 M50 28 V48" {...p} />
					<path d="M8 52 H56" {...p} />
				</>
			) : s === 'polizei' ? (
				<>
					<path d="M32 8 L52 15 V31 C52 44 43 52 32 56 C21 52 12 44 12 31 V15 Z" {...p} />
					<path d="M24 32 L30 38 L41 26" {...p} />
				</>
			) : s === 'bewertung' ? (
				<>
					<rect x={14} y={8} width={36} height={48} rx={4} {...p} />
					<path d="M21 20 H43 M21 29 H43 M21 38 H34" {...p} />
					<circle cx={44} cy={46} r={8} {...p} fill={withAlpha(color, 0.15)} />
				</>
			) : (
				<>
					<rect x={14} y={10} width={36} height={36} rx={8} {...p} />
					<path d="M14 30 H50 M24 46 L18 54 M40 46 L46 54" {...p} />
					<circle cx={24} cy={38} r={2.5} fill={color} />
					<circle cx={40} cy={38} r={2.5} fill={color} />
				</>
			)}
		</svg>
	);
};

export const StatusChip: React.FC<{status: BilanzStatus; size?: number}> = ({status, size = 20}) => {
	const c = BILANZ_STATUS_FARBE[status];
	const offen = status === 'NOCH OFFEN';
	return (
		<span style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size * 0.6, background: withAlpha(c, 0.16), border: `2px ${offen ? 'dashed' : 'solid'} ${withAlpha(c, 0.85)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 1.2, color: c, whiteSpace: 'nowrap'}}>
			<span style={{width: size * 0.42, height: size * 0.42, borderRadius: '50%', background: offen ? 'transparent' : c, border: `2px solid ${c}`}} />
			{status}
		</span>
	);
};

const Pane: React.FC<{e: BehoerdenEbene; aktiv: number}> = ({e, aktiv}) => {
	const c = BILANZ_STATUS_FARBE[e.status];
	return (
		<div
			style={{
				position: 'absolute',
				left: -EBENE.breite / 2,
				top: -EBENE.hoehe / 2,
				width: EBENE.breite,
				height: EBENE.hoehe,
				borderRadius: 34,
				background: `linear-gradient(155deg, ${withAlpha('#DDE8FF', 0.2 + 0.06 * aktiv)} 0%, ${withAlpha('#1E2C5A', 0.9)} 38%, ${withAlpha('#0B1230', 0.96)} 100%)`,
				border: `2px solid ${withAlpha('#DCE6FF', 0.28 + 0.4 * aktiv)}`,
				boxShadow: `0 40px 90px rgba(0,0,0,0.55), inset 0 1px 0 ${withAlpha('#FFFFFF', 0.5)}, 0 0 ${60 * aktiv}px ${withAlpha(c, 0.35 * aktiv)}`,
				overflow: 'hidden',
				padding: '38px 44px',
				display: 'flex',
				flexDirection: 'column',
				gap: 16,
			}}
		>
			{/* Lichtkante */}
			<div style={{position: 'absolute', left: -200, top: -40, width: 260, height: 700, rotate: '24deg', background: `linear-gradient(90deg, ${withAlpha('#FFFFFF', 0)} 0%, ${withAlpha('#FFFFFF', 0.08 + 0.06 * aktiv)} 50%, ${withAlpha('#FFFFFF', 0)} 100%)`}} />
			<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
				<div style={{width: 92, height: 92, borderRadius: 24, background: withAlpha(c, 0.14), border: `2px solid ${withAlpha(c, 0.6)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Symbol s={e.symbol} color={c} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1, color: COLORS.text, letterSpacing: 0.5}}>{e.titel}</span>
					{e.unterzeile ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.textMuted}}>{e.unterzeile}</span> : null}
				</div>
			</div>
			<div>
				<StatusChip status={e.status} size={22} />
			</div>
			{e.zeilen?.map((z) => (
				<span key={z} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, lineHeight: 1.2, color: '#E6ECFF'}}>
					{z}
				</span>
			))}
			{e.inhalt}
		</div>
	);
};

/**
 * @param fokus  Fließkomma-Index der Ebene, die frontal steht (Kamerafahrt durch den Stapel).
 * @param seitlich Seitlicher Versatz der wartenden Ebenen (Staffelung nach rechts hinten).
 */
export const BehoerdenEbenen: React.FC<{ebenen: BehoerdenEbene[]; fokus: number; on?: number; rotY?: number; rotX?: number; seitlich?: number; mitteY?: number; width?: number; height?: number}> = ({ebenen, fokus, on = 1, rotY = -14, rotX = 6, seitlich = 220, mitteY = 0.42, width = 1080, height = 1920}) => (
	<div style={{position: 'absolute', left: 0, top: 0, width, height, perspective: 1500, perspectiveOrigin: `50% ${mitteY * 100}%`, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: width / 2, top: height * mitteY, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
			{ebenen
				.map((e, i) => ({e, d: i - fokus}))
				.sort((a, b) => b.d - a.d)
				.map(({e, d}) => {
					const z = -d * EBENE.abstand;
					const x = d * seitlich;
					const y = d * -110;
					const vorbei = interpolate(d, [-0.75, -0.2], [0, 1], {...clamp, easing: EASE_IN_OUT});
					const fern = interpolate(d, [0, 1, 2.2], [1, 0.5, 0], clamp);
					const aktiv = interpolate(Math.abs(d), [0, 0.6], [1, 0], clamp);
					const opacity = Math.min(1, on * 1.4) * vorbei * fern;
					if (opacity < 0.01) return null;
					return (
						<div key={e.id} style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `translate3d(${x}px, ${y}px, ${z}px)`, opacity, filter: d > 0.5 ? `saturate(${0.5 + 0.5 * fern})` : undefined}}>
							<Pane e={e} aktiv={aktiv} />
						</div>
					);
				})}
		</div>
	</div>
);
