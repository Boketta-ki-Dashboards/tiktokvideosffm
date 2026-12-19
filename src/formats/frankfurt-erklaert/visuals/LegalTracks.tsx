import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon} from '../../../videos/frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {LEGAL_STATUS, LEGAL_TRACKS_GEOMETRY as G, type LegalStation, type LegalStatus, type LegalTrack} from './legal-tracks';

/**
 * Modulares Rechtsvisualisierungssystem (ab #30 „Zeil-Krawalle: Erster Tatverdächtiger abgeschoben“, wiederverwendbar):
 * - `StatusChip` – Statusbeschriftung (Text + Symbol + ruhige Farbe), nie nur Farbe.
 * - `LegalTracks` – zwei räumlich getrennte Verfahrensebenen (z. B. AUFENTHALTSRECHT | STRAFVERFAHREN) als 2,5D-Plattformen mit eigener
 *   Hintergrund-Architektur (Verwaltung: Behördenbau, Justiz: Gerichtsbau mit Waage, Politik: Rednerpult), Stationen mit Status,
 *   gestrichelte „Brücke“ für eine nur MÖGLICHE rechtliche Verbindung (z. B. „§ 154b Abs. 3 StPO · KANN“), Kamera-Fokus oben/unten/Überblick.
 * - `LegalFile` – symbolische Ermittlungsakte (CSS-3D, ohne Aktenzeichen, ohne Namen, ohne Siegel/Unterschrift).
 * Nur belegte Zustände aktiv; nicht erreichte Stufen gestrichelt (`inaktiv`). Kein Hammer, keine Gitter, keine Handschellen.
 */

const INK = '#0B1230';

/** Waage als Symbol für das Strafverfahren (Abwägung) – bewusst kein Richterhammer. */
export const ScaleIcon: React.FC<{size?: number; color?: string}> = ({size = 34, color = '#FFFFFF'}) => (
	<svg width={size} height={size} viewBox="0 0 34 34" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
		<path d="M17,5 L17,29 M10,29 L24,29 M6,9 L28,9" />
		<path d="M6,9 L2,19 L10,19 Z M28,9 L24,19 L32,19 Z" />
	</svg>
);

export const StatusChip: React.FC<{status: LegalStatus; text?: string; size?: number}> = ({status, text, size = 19}) => {
	const s = LEGAL_STATUS[status];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(6,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(s.color, 0.12)}`, border: `2px ${s.dashed ? 'dashed' : 'solid'} ${withAlpha(s.color, 0.8)}`}}>
			<P2Icon name={s.icon} size={size * 1.05} color={s.color} stroke={2.6} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1, color: s.color, whiteSpace: 'nowrap'}}>{text ?? s.label}</span>
		</div>
	);
};

/* ------------------------------------------------------------------ Hintergrund-Architektur (abstrakt, ohne Wappen/Logos) */

const Backdrop: React.FC<{kind: LegalTrack['kind']; color: string; x: number; y: number; w: number; o: number}> = ({kind, color, x, y, w, o}) => {
	const h = w * 0.36;
	const col = withAlpha(color, 0.22);
	const line = withAlpha(color, 0.45);
	if (kind === 'justiz') {
		// Gerichtsbau: Giebel, Säulen, Stufen, Waage im Giebelfeld (Symbol für Abwägung, kein Urteil)
		const cols = 6;
		return (
			<g opacity={o}>
				<polygon points={`${x},${y + h * 0.3} ${x + w / 2},${y} ${x + w},${y + h * 0.3}`} fill={col} stroke={line} strokeWidth={2} />
				<rect x={x + 10} y={y + h * 0.3} width={w - 20} height={h * 0.08} fill={col} stroke={line} strokeWidth={1.5} />
				{new Array(cols).fill(0).map((_, i) => (
					<rect key={i} x={x + 30 + (i * (w - 60)) / (cols - 1) - 9} y={y + h * 0.38} width={18} height={h * 0.5} fill={withAlpha(color, 0.16)} stroke={line} strokeWidth={1.2} />
				))}
				<rect x={x} y={y + h * 0.88} width={w} height={h * 0.12} fill={col} stroke={line} strokeWidth={1.5} />
				<g transform={`translate(${x + w / 2} ${y + h * 0.17})`} stroke={withAlpha(color, 0.7)} strokeWidth={2} fill="none">
					<line x1={0} y1={-12} x2={0} y2={14} />
					<line x1={-26} y1={-6} x2={26} y2={-6} />
					<path d="M-26,-6 L-34,8 L-18,8 Z M26,-6 L18,8 L34,8 Z" />
				</g>
			</g>
		);
	}
	if (kind === 'politik') {
		return (
			<g opacity={o}>
				<rect x={x + w * 0.1} y={y + h * 0.2} width={w * 0.8} height={h * 0.8} rx={8} fill={col} stroke={line} strokeWidth={1.5} />
				<rect x={x + w * 0.42} y={y + h * 0.5} width={w * 0.16} height={h * 0.5} fill={withAlpha(color, 0.3)} stroke={line} strokeWidth={1.5} />
			</g>
		);
	}
	// Verwaltung: sachlicher Behördenbau mit Fensterraster und Vordach
	const rows = 3;
	const cols = 9;
	return (
		<g opacity={o}>
			<rect x={x} y={y + h * 0.12} width={w} height={h * 0.88} fill={col} stroke={line} strokeWidth={2} />
			<rect x={x - 8} y={y + h * 0.06} width={w + 16} height={h * 0.08} fill={withAlpha(color, 0.3)} stroke={line} strokeWidth={1.5} />
			{new Array(rows).fill(0).flatMap((_, r) =>
				new Array(cols).fill(0).map((__, k) => <rect key={`${r}-${k}`} x={x + 18 + (k * (w - 36)) / cols} y={y + h * 0.22 + r * h * 0.2} width={(w - 36) / cols - 10} height={h * 0.12} fill={withAlpha('#DDEBFF', 0.12 + 0.1 * ((r + k) % 3 === 0 ? 1 : 0))} />),
			)}
			<rect x={x + w / 2 - 34} y={y + h * 0.78} width={68} height={h * 0.22} fill={withAlpha(color, 0.3)} stroke={line} strokeWidth={1.5} />
		</g>
	);
};

/* ------------------------------------------------------------------ Stationskarte */

const StationCard: React.FC<{st: LegalStation; on: number; width: number; highlight?: number}> = ({st, on, width, highlight = 0}) => {
	const s = LEGAL_STATUS[st.status];
	const inactive = st.status === 'inaktiv';
	return (
		<div
			style={{
				width,
				opacity: Math.min(1, on * 1.6) * (inactive ? 0.72 : 1),
				translate: `0 ${(1 - on) * 26}px`,
				scale: String((0.94 + 0.06 * on) * (1 + 0.04 * highlight)),
				padding: '10px 12px 12px',
				borderRadius: 16,
				background: inactive ? 'rgba(10,14,34,0.7)' : 'rgba(8,12,32,0.94)',
				border: `2.5px ${s.dashed ? 'dashed' : 'solid'} ${withAlpha(s.color, inactive ? 0.5 : 0.85)}`,
				boxShadow: `0 16px 36px rgba(0,0,0,0.55), 0 0 ${18 + 26 * highlight}px ${withAlpha(s.color, 0.12 + 0.3 * highlight)}`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 6,
			}}
		>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.05, color: inactive ? withAlpha('#FFFFFF', 0.6) : COLORS.text, textAlign: 'center', whiteSpace: 'nowrap'}}>{st.label}</span>
			{st.sub ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.2, color: withAlpha('#FFFFFF', inactive ? 0.55 : 0.8), textAlign: 'center'}}>{st.sub}</span> : null}
			<StatusChip status={st.status} text={st.statusText} size={17} />
		</div>
	);
};

/* ------------------------------------------------------------------ Zwei Ebenen */

export type LegalTracksProps = {
	tracks: [LegalTrack, LegalTrack];
	/** Ebenenfarben (ruhig, keine politische Wertung). */
	colors?: [string, string];
	/** 0–1 Erscheinen je Ebene. */
	on: [number, number];
	/** 0–1 Erscheinen je Station (pro Ebene). */
	stationOn: number[][];
	/** Hervorhebung je Station (0–1). */
	stationHighlight?: number[][];
	/** Kamera: 0 = obere Ebene nah, 1 = untere Ebene nah, 0.5 = Überblick (beide sichtbar). */
	focus: number;
	/** Zoom bei Fokus auf eine Ebene (Überblick = 1). */
	zoom?: number;
	/** Gestrichelte Verbindung (nur Möglichkeit) von Station [ebene0, index] zu [ebene1, index]. */
	bridge?: {from: number; to: number; label: string; sub: string; on: number; highlight?: number};
	/** Beschriftung der Trennlinie. */
	separator?: string;
	/** Bildzeit für dezente Bewegung. */
	t?: number;
};

const SLAB_W_TOP = 820;
const SLAB_W_BOTTOM = 952;

export const LegalTracks: React.FC<LegalTracksProps> = ({tracks, colors = ['#8FB6EA', '#B7A9E6'], on, stationOn, stationHighlight, focus, zoom = 1.18, bridge, separator = 'ZWEI GETRENNTE VERFAHREN', t = 0}) => {
	// Kamera: Fokus 0 → obere Ebene (Zoom), 0.5 → Überblick, 1 → untere Ebene (Skalierung um x 540 / y 820, Ziel auf y 760)
	const f = Math.max(0, Math.min(1, focus));
	const e = EASE_IN_OUT(Math.abs(f - 0.5) * 2);
	const targetY = f < 0.5 ? (G.slabTop[0] + G.slabBottom[0]) / 2 - 40 : (G.slabTop[1] + G.slabBottom[1]) / 2 - 40;
	const z = 1 + (zoom - 1) * e;
	const dy = e * (760 - 820 - (targetY - 820) * z);
	const cx = 540;
	const drift = Math.sin(t / 70) * 6;
	const stationX = (k: number, n: number, i: number) => {
		const span = (k === 0 ? 0.62 : 0.72) * 900;
		return cx - span / 2 + (n === 1 ? span / 2 : (span * i) / (n - 1));
	};
	const cardW = (n: number) => (n >= 3 ? 260 : 330);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px 820px`, transform: `translate(${drift}px, ${dy}px) scale(${z})`}}>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<defs>
						{tracks.map((tr, k) => (
							<linearGradient key={tr.id} id={`lt-slab-${k}`} x1="0" x2="0" y1="0" y2="1">
								<stop offset="0" stopColor={withAlpha(colors[k], 0.2)} />
								<stop offset="1" stopColor={withAlpha(colors[k], 0.06)} />
							</linearGradient>
						))}
					</defs>
					{tracks.map((tr, k) => {
						const o = Math.min(1, on[k] * 1.5);
						const top = G.slabTop[k];
						const bottom = G.slabBottom[k];
						const wT = SLAB_W_TOP;
						const wB = SLAB_W_BOTTOM;
						const n = tr.stations.length;
						return (
							<g key={tr.id} opacity={o} transform={`translate(0 ${(1 - on[k]) * 40})`}>
								<Backdrop kind={tr.kind} color={colors[k]} x={cx - 210} y={top - 118 + drift * 0.3} w={420} o={0.9} />
								{/* Plattform (2,5D): Oberfläche + Vorderkante */}
								<polygon points={`${cx - wT / 2},${top} ${cx + wT / 2},${top} ${cx + wB / 2},${bottom} ${cx - wB / 2},${bottom}`} fill={`url(#lt-slab-${k})`} stroke={withAlpha(colors[k], 0.55)} strokeWidth={2} />
								<polygon points={`${cx - wB / 2},${bottom} ${cx + wB / 2},${bottom} ${cx + wB / 2},${bottom + 18} ${cx - wB / 2},${bottom + 18}`} fill={withAlpha(colors[k], 0.25)} />
								{new Array(7).fill(0).map((_, i) => {
									const u = (i + 1) / 8;
									return <line key={i} x1={cx - wT / 2 + wT * u} y1={top} x2={cx - wB / 2 + wB * u} y2={bottom} stroke={withAlpha(colors[k], 0.12)} strokeWidth={1} />;
								})}
								{/* Schiene */}
								<line x1={cx - wT * 0.42} y1={bottom - 24} x2={cx + wT * 0.42} y2={bottom - 24} stroke={withAlpha(colors[k], 0.55)} strokeWidth={4} strokeLinecap="round" />
								{tr.stations.map((st, i) => {
									const x = stationX(k, n, i);
									const so = stationOn[k]?.[i] ?? 0;
									const s = LEGAL_STATUS[st.status];
									return (
										<g key={i} opacity={Math.min(1, so * 1.5)}>
											<ellipse cx={x} cy={bottom - 24} rx={46} ry={11} fill={withAlpha(s.color, st.status === 'inaktiv' ? 0.08 : 0.25)} stroke={withAlpha(s.color, 0.7)} strokeWidth={2} strokeDasharray={s.dashed ? '6 5' : undefined} />
											<circle cx={x} cy={bottom - 24} r={7} fill={st.status === 'inaktiv' ? 'none' : s.color} stroke={s.color} strokeWidth={2} />
										</g>
									);
								})}
								{/* Pfeile zwischen Stationen nur bis zur letzten aktiven Station */}
								{tr.stations.slice(0, -1).map((_st, i) => {
									const next = tr.stations[i + 1];
									const x0 = stationX(k, n, i) + 56;
									const x1 = stationX(k, n, i + 1) - 56;
									const dashed = next.status === 'inaktiv' || LEGAL_STATUS[next.status].dashed;
									const so = Math.min(stationOn[k]?.[i + 1] ?? 0, 1);
									return (
										<g key={`a${i}`} opacity={so}>
											<line x1={x0} y1={bottom - 24} x2={x0 + (x1 - x0) * so} y2={bottom - 24} stroke={withAlpha('#FFFFFF', dashed ? 0.35 : 0.75)} strokeWidth={3} strokeDasharray={dashed ? '8 7' : undefined} />
											{so > 0.95 && !dashed ? <path d={`M${x1 - 12},${bottom - 32} L${x1},${bottom - 24} L${x1 - 12},${bottom - 16}`} fill="none" stroke={withAlpha('#FFFFFF', 0.75)} strokeWidth={3} /> : null}
										</g>
									);
								})}
							</g>
						);
					})}
					{/* Trennlinie zwischen den Ebenen */}
					<g opacity={Math.min(1, Math.min(on[0], on[1]) * 1.5)}>
						<line x1={70} y1={G.separatorY} x2={1010} y2={G.separatorY} stroke={withAlpha('#FFFFFF', 0.28)} strokeWidth={2} strokeDasharray="14 10" />
					</g>
					{/* Brücke (nur Möglichkeit, gestrichelt) */}
					{bridge && bridge.on > 0 ? (
						<g opacity={Math.min(1, bridge.on * 1.5)}>
							{(() => {
								const xa = stationX(0, tracks[0].stations.length, bridge.from);
								const xb = stationX(1, tracks[1].stations.length, bridge.to);
								const ya = G.slabBottom[0] + 6;
								const yb = G.stationCardTop[1] - 6;
								const yy = ya + (yb - ya) * Math.min(1, bridge.on);
								const xx = xa + (xb - xa) * Math.min(1, bridge.on);
								return <path d={`M${xa},${ya} C${xa},${(ya + yb) / 2} ${xb},${(ya + yb) / 2} ${xx},${yy}`} fill="none" stroke={withAlpha('#E8B65A', 0.85)} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-t * 0.8} />;
							})()}
						</g>
					) : null}
				</svg>
				{/* Titel der Ebenen */}
				{tracks.map((tr, k) => (
					<div key={`title-${tr.id}`} style={{position: 'absolute', left: G.left, width: G.right - G.left, top: G.trackTitleTop[k], display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: Math.min(1, on[k] * 1.6), translate: `0 ${(1 - on[k]) * 30}px`}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px', borderRadius: 16, background: 'rgba(6,10,28,0.92)', border: `3px solid ${colors[k]}`}}>
							{tr.kind === 'justiz' ? <ScaleIcon size={34} color={colors[k]} /> : <P2Icon name={tr.kind === 'politik' ? 'megaphone' : 'doc'} size={34} color={colors[k]} stroke={2.6} />}
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, letterSpacing: 1.5, color: COLORS.text, whiteSpace: 'nowrap'}}>{tr.title}</span>
						</div>
						{tr.subtitle ? <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.75), textAlign: 'right', maxWidth: 330}}>{tr.subtitle}</span> : null}
					</div>
				))}
				{/* Stationskarten */}
				{tracks.map((tr, k) =>
					tr.stations.map((st, i) => {
						const n = tr.stations.length;
						const w = cardW(n);
						return (
							<div key={`${tr.id}-${i}`} style={{position: 'absolute', left: stationX(k, n, i) - w / 2, top: G.stationCardTop[k], width: w, display: 'flex', justifyContent: 'center'}}>
								<StationCard st={st} on={stationOn[k]?.[i] ?? 0} width={w} highlight={stationHighlight?.[k]?.[i] ?? 0} />
							</div>
						);
					}),
				)}
				{/* Trennlinien-Beschriftung */}
				<div style={{position: 'absolute', left: 0, right: 0, top: G.separatorY - 22, display: 'flex', justifyContent: 'center', opacity: Math.min(1, Math.min(on[0], on[1]) * 1.5)}}>
					<span style={{padding: '6px 16px', borderRadius: 14, background: 'rgba(6,10,28,0.95)', border: `2px solid ${withAlpha('#FFFFFF', 0.35)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>{separator}</span>
				</div>
				{bridge && bridge.on > 0.4 ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: G.bridgeChipTop, display: 'flex', justifyContent: 'center', opacity: interpolate(bridge.on, [0.4, 0.9], [0, 1], clamp)}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderRadius: 16, background: 'rgba(30,20,6,0.95)', border: `2.5px dashed ${withAlpha('#E8B65A', 0.9)}`, boxShadow: `0 0 ${16 + 30 * (bridge.highlight ?? 0)}px ${withAlpha('#E8B65A', 0.15 + 0.35 * (bridge.highlight ?? 0))}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: '#E8B65A', whiteSpace: 'nowrap'}}>{bridge.label}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 23, color: COLORS.text, whiteSpace: 'nowrap', padding: '2px 10px', borderRadius: 10, background: withAlpha('#E8B65A', 0.12 + 0.25 * (bridge.highlight ?? 0))}}>{bridge.sub}</span>
						</div>
					</div>
				) : null}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Symbolische Akte */

/** Symbolische Ermittlungsakte (CSS-3D): Deckel klappt auf (`open` 0–1); Inhalt = children. Ohne Aktenzeichen, Namen, Siegel. */
export const LegalFile: React.FC<{width: number; height: number; open: number; label: string; tab: string; color?: string; tilt?: number; children?: React.ReactNode}> = ({width, height, open, label, tab, color = '#9EC2F0', tilt = 14, children}) => {
	const o = EASE_IN_OUT(Math.max(0, Math.min(1, open)));
	return (
		<div style={{position: 'relative', width, height, perspective: 1800}}>
			<div style={{position: 'absolute', inset: 0, transform: `rotateX(${tilt}deg)`, transformStyle: 'preserve-3d', transformOrigin: '50% 100%'}}>
				{new Array(6).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', left: 0, top: 26, width, height: height - 26, borderRadius: 18, background: i === 5 ? '#121A3A' : '#C9D3E6', transform: `translateZ(${-(i + 1) * 3}px)`, boxShadow: i === 5 ? '0 34px 70px rgba(0,0,0,0.6)' : undefined}} />
				))}
				<div style={{position: 'absolute', left: 0, top: 26, width, height: height - 26, borderRadius: 18, background: 'linear-gradient(170deg, #2C3560 0%, #1C2347 100%)', border: `3px solid ${withAlpha(color, 0.7)}`}} />
				<div style={{position: 'absolute', left: 30, top: 0, padding: '0 20px', height: 40, borderRadius: '14px 14px 0 0', background: color, display: 'flex', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 2, color: INK, whiteSpace: 'nowrap'}}>{tab}</div>
				<div style={{position: 'absolute', left: 16, top: 42, width: width - 32, height: height - 58, borderRadius: 12, background: 'linear-gradient(170deg, #1E2652 0%, #151B40 100%)', border: `1px solid ${withAlpha('#FFFFFF', 0.12)}`, overflow: 'hidden', opacity: Math.min(1, o * 1.6)}}>
					{/* Papierlinien als Struktur (kein lesbarer Text) */}
					{new Array(9).fill(0).map((_, i) => (
						<div key={i} style={{position: 'absolute', left: 30, right: 30 + (i % 3) * 60, top: 30 + i * ((height - 120) / 9), height: 6, borderRadius: 3, background: withAlpha('#FFFFFF', 0.05)}} />
					))}
					{children}
				</div>
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 26,
						width,
						height: height - 26,
						borderRadius: 18,
						background: 'linear-gradient(160deg, #3A4682 0%, #26305E 100%)',
						border: `3px solid ${withAlpha(color, 0.85)}`,
						transformOrigin: '0% 50%',
						transform: `rotateY(${-104 * o}deg)`,
						backfaceVisibility: 'hidden',
						opacity: o > 0.93 ? 0 : 1,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						justifyContent: 'center',
						gap: 10,
					}}
				>
					<P2Icon name="doc" size={70} color={color} stroke={2.4} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, letterSpacing: 2, color: COLORS.text, textAlign: 'center', lineHeight: 1.05}}>{label}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.7)}}>SYMBOLISCH · OHNE AKTENZEICHEN</span>
				</div>
			</div>
		</div>
	);
};
