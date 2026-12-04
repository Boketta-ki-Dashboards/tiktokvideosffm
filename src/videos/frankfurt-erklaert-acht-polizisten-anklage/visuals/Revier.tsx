import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CityPlane} from '../../../components/map/CityPlane';
import {projectLatLon} from '../../../components/map/CityStreetMap';
import type {PlaneBillboard, PlaneCamera} from '../../../components/map/TiltedPlane';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {MapLabel, ZK, ZMAP, zxy} from '../../frankfurt-erklaert-silvester-2026/visuals/Silvester';
import {type LatLon, ORTE, REVIER, ZEIL_LINE} from '../data/anklagen.ts';

/**
 * Bildbausteine #24 „Acht Polizisten angeklagt“: nächtliche 2,5D-Innenstadt (OSM-Karte aus #23) mit Bankenviertel-Hochhäusern, leuchtender Zeil
 * und dem 1. Polizeirevier (Zeil 33, Lage nach OSM), stilisierte Revier-Außenansicht (Illustration nach den öffentlich sichtbaren Merkmalen:
 * moderne Glasfassade, dunkle Fassadenelemente, blaue Polizeibeschriftung – keine Innenräume, keine Sicherheitsdetails), 3D-Ermittlungsakte,
 * neutrale Personensymbole (ohne Gesichter) und eine Zeitleiste. Alles eigene Vektorgrafik, deterministisch.
 */

export const RV = {
	blue: '#4DA3FF',
	cyan: '#7FD6FF',
	violet: '#B9A8FF',
	amber: '#FFC857',
	green: '#3DDC97',
	paper: '#F4F1E8',
	ink: '#14141C',
	yellow: COLORS.signal,
} as const;

/* ------------------------------------------------------------------ Stadtkarte mit Zeil und Revier */

export const camAtLL = (ll: LatLon, zoom: number, tilt: number, rotate: number): PlaneCamera => {
	const [x, y] = zxy(ll);
	return {x, y, zoom, tilt, rotate};
};

/** Kamerapunkte der Fahrt: Bankenviertel (Skyline) → Zeil → Revier. */
export const CAM_SKYLINE = camAtLL([50.1108, 8.6772], 0.86, 58, -6);
export const CAM_ZEIL_WEST = camAtLL([50.1142, 8.6815], 1.25, 60, -12);
export const CAM_ZEIL_OST = camAtLL([50.1147, 8.6872], 1.45, 60, -14);
export const CAM_REVIER = camAtLL([50.11455, 8.68965], 1.75, 58, -16);

const TOWERS: {at: LatLon; m: number; crown: 'flat' | 'spire' | 'slant'}[] = [
	{at: [50.1103, 8.6741], m: 259, crown: 'spire'},
	{at: [50.1124, 8.6716], m: 200, crown: 'flat'},
	{at: [50.1092, 8.6712], m: 186, crown: 'slant'},
	{at: [50.1134, 8.6697], m: 155, crown: 'flat'},
	{at: [50.1081, 8.6733], m: 148, crown: 'slant'},
	{at: [50.1116, 8.6688], m: 166, crown: 'flat'},
];

const Tower: React.FC<{h: number; crown: 'flat' | 'spire' | 'slant'; seed: number}> = ({h, crown, seed}) => {
	const frame = useCurrentFrame();
	const w = Math.max(14, h * 0.2);
	const rows = Math.max(4, Math.floor(h / 7));
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
			{crown === 'spire' ? <line x1={w / 2} y1={-h * 0.14} x2={w / 2} y2={0} stroke="#8C9BDA" strokeWidth={1.5} /> : null}
			{crown === 'slant' ? <path d={`M0 ${h * 0.06} L${w} 0 V${h * 0.08} H0 Z`} fill="#3B4AA0" /> : null}
			<rect x={0} y={crown === 'slant' ? h * 0.06 : 0} width={w} height={h} fill="#1A2462" stroke="#4A5BC0" strokeWidth={1} />
			<rect x={w * 0.55} y={crown === 'slant' ? h * 0.06 : 0} width={w * 0.45} height={h} fill="#0F1642" opacity={0.7} />
			{new Array(rows).fill(0).map((_, k) => (
				<rect key={k} x={2} y={4 + k * 7} width={w - 4} height={1.8} fill="#FFD98A" opacity={(k * 5 + seed) % 7 === 0 ? 0.12 : 0.3 + 0.12 * Math.sin(frame / 14 + k + seed)} />
			))}
			<circle cx={w / 2} cy={crown === 'spire' ? -h * 0.14 : 2} r={1.8} fill="#FF4D5E" opacity={0.5 + 0.5 * Math.sin(frame / 6 + seed)} />
		</svg>
	);
};

/** Glühender Umriss des Reviergebäudes am Boden (Boundingbox nach Nominatim, schematisch). */
const RevierGround: React.FC<{on: number; pulse: number}> = ({on, pulse}) => {
	if (on <= 0) return null;
	const b = REVIER.bbox;
	const pts: LatLon[] = [
		[b.minLat, b.minLon],
		[b.minLat, b.maxLon],
		[b.maxLat, b.maxLon],
		[b.maxLat, b.minLon],
	];
	const m = pts.map((p) => projectLatLon(ZMAP, p));
	const d = 'M' + m.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ' Z';
	const [cx, cy] = projectLatLon(ZMAP, REVIER.at);
	return (
		<g opacity={on}>
			<circle cx={cx} cy={cy} r={70 + 16 * pulse} fill={withAlpha(RV.blue, 0.16)} />
			<path d={d} fill={withAlpha(RV.blue, 0.55)} stroke={RV.blue} strokeWidth={6} strokeLinejoin="round" />
		</g>
	);
};

/** Zeil als leuchtende Bodenlinie (schematisch nach OSM-Straßenpunkten). */
const ZeilGlow: React.FC<{draw: number}> = ({draw}) => {
	if (draw <= 0) return null;
	const m = ZEIL_LINE.map((p) => projectLatLon(ZMAP, p));
	let len = 0;
	for (let i = 1; i < m.length; i++) len += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
	const d = 'M' + m.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
	const dash = {strokeDasharray: `${len * Math.min(1, draw)} ${len + 10}`};
	return (
		<g>
			<path d={d} fill="none" stroke={withAlpha('#FFE29A', 0.2)} strokeWidth={70} strokeLinecap="round" strokeLinejoin="round" {...dash} />
			<path d={d} fill="none" stroke={withAlpha('#FFE29A', 0.75)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" {...dash} />
		</g>
	);
};

export type MapTag = {key: string; at: LatLon; text: string; color: string; on: number; dx?: number; lift?: number; size?: number};

/** Nächtliche Innenstadt mit Hochhäusern, Zeil und Revier-Markierung (Beschriftungen als Billboards über der Ebene). */
export const RevierCity: React.FC<{camera: PlaneCamera; anchor?: [number, number]; zeil?: number; revier?: number; tags?: MapTag[]; dim?: number}> = ({camera, anchor = [540, 1000], zeil = 1, revier = 1, tags = [], dim = 0}) => {
	const frame = useCurrentFrame();
	const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
	const towers: PlaneBillboard[] = TOWERS.map((t, i) => {
		const [x, y] = zxy(t.at);
		return {key: `tw-${i}`, x, y, z: 2, node: <Tower h={t.m * ZK * camera.zoom * 0.85} crown={t.crown} seed={i} />};
	});
	const tagBoards: PlaneBillboard[] = tags
		.filter((t) => t.on > 0)
		.map((t) => {
			const [x, y] = zxy(t.at);
			return {key: `tg-${t.key}`, x, y, z: 30, node: <MapLabel text={t.text} color={t.color} on={t.on} dx={t.dx} lift={t.lift} size={t.size} />};
		});
	return (
		<div style={{position: 'absolute', inset: 0, filter: dim > 0 ? `brightness(${1 - 0.45 * dim}) saturate(${1 - 0.3 * dim})` : undefined}}>
			<CityPlane
				map={ZMAP}
				k={ZK}
				camera={camera}
				anchor={anchor}
				perspective={1300}
				floors={6}
				tint="#2A2E6E"
				ground={{base: '#0A0E26', parks: '#0B2224', water: '#0E2E66', squares: '#1E2452', pedestrian: '#3A3F78'}}
				groundExtras={
					<g>
						<ZeilGlow draw={zeil} />
						<RevierGround on={revier} pulse={pulse} />
					</g>
				}
				markers={[...towers, ...tagBoards]}
			/>
		</div>
	);
};

export const ORT_TAGS = (on: {hw: number; kw: number; revier: number}): MapTag[] => [
	{key: 'hw', at: ORTE.hauptwache, text: 'HAUPTWACHE', color: '#C9D4FF', on: on.hw, lift: 40},
	{key: 'kw', at: ORTE.konstablerwache, text: 'KONSTABLERWACHE', color: '#C9D4FF', on: on.kw, lift: 54, dx: -40},
	{key: 'rv', at: REVIER.at, text: '1. POLIZEIREVIER · ZEIL 33', color: RV.blue, on: on.revier, lift: 90, size: 24},
];

/* ------------------------------------------------------------------ Revier-Außenansicht (stilisiert) */

/**
 * Stilisierte Außenansicht eines modernen Innenstadt-Reviers an der Zeil: Glasfassade mit dunklen vertikalen Lisenen, Erdgeschoss mit blauer
 * Beschriftung „POLIZEI“, Nachbarfassaden der Einkaufsstraße. Keine Fenster-Einblicke, keine Sicherheitsdetails, keine Fahrzeuge, keine Personen.
 */
export const RevierFacade: React.FC<{width: number; glow?: number}> = ({width, glow = 1}) => {
	const frame = useCurrentFrame();
	const H = 560;
	const W = 900;
	const flick = (i: number) => 0.55 + 0.25 * Math.sin(frame / 18 + i * 1.7);
	return (
		<svg width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', overflow: 'visible'}}>
			<defs>
				<linearGradient id="rv-glass" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2B3C88" />
					<stop offset="0.6" stopColor="#1B275F" />
					<stop offset="1" stopColor="#142050" />
				</linearGradient>
				<linearGradient id="rv-street" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1C2250" />
					<stop offset="1" stopColor="#0C1030" />
				</linearGradient>
			</defs>
			{/* Nachbarhäuser (Einkaufsstraße) */}
			<rect x={0} y={150} width={190} height={330} fill="#232A62" />
			{new Array(4).fill(0).map((_, r) =>
				new Array(3).fill(0).map((__, c) => <rect key={`l${r}${c}`} x={22 + c * 56} y={176 + r * 56} width={36} height={34} fill="#FFD98A" opacity={((r + c) % 3 === 0 ? 0.15 : 0.45) * flick(r + c)} />),
			)}
			<rect x={0} y={420} width={190} height={60} fill="#2E3678" />
			<rect x={710} y={120} width={190} height={360} fill="#262E68" />
			{new Array(5).fill(0).map((_, r) =>
				new Array(3).fill(0).map((__, c) => <rect key={`r${r}${c}`} x={730 + c * 56} y={146 + r * 52} width={36} height={30} fill="#BFD4FF" opacity={((r * 2 + c) % 4 === 0 ? 0.12 : 0.35) * flick(r * 3 + c)} />),
			)}
			<rect x={710} y={420} width={190} height={60} fill="#2E3678" />
			{/* Revier: Glasfassade mit dunklen Lisenen */}
			<rect x={200} y={70} width={500} height={410} fill="url(#rv-glass)" stroke="#5F78D8" strokeWidth={2} />
			{new Array(5).fill(0).map((_, r) =>
				new Array(8).fill(0).map((__, c) => <rect key={`g${r}${c}`} x={214 + c * 60} y={86 + r * 62} width={48} height={50} fill="#9FC2FF" opacity={((r + c * 2) % 5 === 0 ? 0.32 : 0.12) * flick(r + c)} />),
			)}
			{new Array(9).fill(0).map((_, c) => (
				<rect key={`f${c}`} x={206 + c * 60} y={70} width={8} height={330} fill="#0B1030" />
			))}
			<rect x={200} y={60} width={500} height={14} fill="#0B1030" />
			{/* Erdgeschoss mit blauer Beschriftung */}
			<rect x={200} y={400} width={500} height={80} fill="#0F1640" />
			<rect x={236} y={412} width={428} height={40} rx={6} fill={RV.blue} opacity={0.9} />
			<text x={450} y={442} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={30} letterSpacing={10} fill="#FFFFFF">
				POLIZEI
			</text>
			<rect x={236} y={412} width={428} height={40} rx={6} fill="none" stroke="#BFE0FF" strokeWidth={2} opacity={0.5 + 0.3 * glow} />
			<rect x={420} y={456} width={60} height={24} fill="#253070" />
			{/* Straße */}
			<rect x={0} y={480} width={W} height={80} fill="url(#rv-street)" />
			<rect x={0} y={480} width={W} height={3} fill="#4A5BC0" opacity={0.6} />
			<ellipse cx={450} cy={492} rx={260} ry={14} fill={withAlpha(RV.blue, 0.25 * glow)} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Personensymbole, Akte */

/** Neutrales Personensymbol (Kopf + Schultern), kein Gesicht, keine Uniform. */
export const PersonGlyph: React.FC<{size: number; color: string; o?: number}> = ({size, color, o = 1}) => (
	<svg width={size} height={size * 1.15} viewBox="0 0 20 23" style={{display: 'block', opacity: o}}>
		<circle cx={10} cy={6} r={5} fill={color} />
		<path d="M1 22 Q1 12 10 12 Q19 12 19 22 Z" fill={color} />
	</svg>
);

/**
 * 3D-Ermittlungsakte (SYMBOLISCHE DARSTELLUNG): Rückwand, aufschwingender Deckel (`open` 0…1), Registerreiter mit Nummer; Inhalt als children
 * auf dem „Innenblatt“. Keine echten Aktenzeichen, Namen oder Unterschriften.
 */
export const CaseFile: React.FC<{width: number; height: number; open: number; nr: number; color: string; children?: React.ReactNode; tilt?: number}> = ({width, height, open, nr, color, children, tilt = 10}) => (
	<div style={{position: 'relative', width, height, perspective: 1800}}>
		<div style={{position: 'absolute', inset: 0, transform: `rotateX(${tilt}deg)`, transformStyle: 'preserve-3d', transformOrigin: '50% 100%'}}>
			{/* Rückwand + Reiter */}
			<div style={{position: 'absolute', left: 0, top: 26, width, height: height - 26, borderRadius: 18, background: 'linear-gradient(170deg, #2E3A7E 0%, #1E275E 100%)', border: `3px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)'}} />
			<div style={{position: 'absolute', left: 30, top: 0, width: 220, height: 40, borderRadius: '14px 14px 0 0', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: RV.ink}}>{`ANKLAGE ${nr}`}</div>
			{/* Innenblatt */}
			<div style={{position: 'absolute', left: 16, top: 42, width: width - 32, height: height - 58, borderRadius: 12, background: 'linear-gradient(170deg, #20295F 0%, #161D4A 100%)', border: `1px solid ${withAlpha('#FFFFFF', 0.12)}`, overflow: 'hidden', opacity: Math.min(1, open * 1.6)}}>{children}</div>
			{/* Deckel */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 26,
					width,
					height: height - 26,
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
					gap: 6,
				}}
			>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, color: COLORS.text, letterSpacing: 2}}>{`ANKLAGE ${nr}`}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.6)}}>SYMBOLISCHE DARSTELLUNG</span>
			</div>
		</div>
	</div>
);

/* ------------------------------------------------------------------ Zeitleiste */

export type TLItem = {date: string; title: string; sub: string; color: string};

/** Horizontale Zeitleiste mit gleichmäßigen Abständen (Reihenfolge, nicht maßstäblich); Beschriftung abwechselnd oben/unten. */
export const CaseTimeline: React.FC<{width: number; items: TLItem[]; draw: number; on: (i: number) => number; focus?: number}> = ({width, items, draw, on, focus = -1}) => {
	const frame = useCurrentFrame();
	const pad = 92;
	const step = (width - 2 * pad) / (items.length - 1);
	const H = 280;
	const axisY = H / 2;
	return (
		<div style={{position: 'relative', width, height: H}}>
			<svg width={width} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<line x1={pad - 40} y1={axisY} x2={pad - 40 + (width - 2 * pad + 80) * draw} y2={axisY} stroke={withAlpha('#9FB4FF', 0.35)} strokeWidth={12} strokeLinecap="round" />
				<line x1={pad - 40} y1={axisY} x2={pad - 40 + (width - 2 * pad + 80) * draw} y2={axisY} stroke="#C9D4FF" strokeWidth={4} strokeLinecap="round" />
			</svg>
			{items.map((t, i) => {
				const o = on(i);
				const f = i === focus ? 1 : 0;
				const above = i % 2 === 0;
				const x = pad + i * step;
				const pulse = f ? 1 + 0.08 * Math.sin(frame / 5) : 1;
				return (
					<div key={t.date} style={{position: 'absolute', left: x, top: 0, height: H, opacity: o}}>
						<div style={{position: 'absolute', left: -16, top: axisY - 16, width: 32, height: 32, borderRadius: 16, background: t.color, border: '4px solid #FFFFFF', boxSizing: 'border-box', scale: String((0.4 + 0.6 * o) * pulse * (1 + 0.2 * f)), boxShadow: `0 0 ${12 + 18 * f}px ${withAlpha(t.color, 0.9)}`}} />
						<div style={{position: 'absolute', left: 0, top: above ? 0 : axisY + 30, translate: `${i === 0 ? -28 : i === items.length - 1 ? -72 : -50}% 0`, display: 'flex', flexDirection: above ? 'column-reverse' : 'column', alignItems: 'center', height: axisY - 30, gap: 2}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30 + 4 * f, color: t.color, whiteSpace: 'nowrap', lineHeight: 1}}>{t.date}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 0.5, color: COLORS.text, whiteSpace: 'nowrap'}}>{t.title}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{t.sub}</span>
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Neutraler Streifenwagen-Umriss (Seitenansicht, ohne Personen, ohne Kennzeichen) als abstrakter Kontext. */
export const PatrolCarOutline: React.FC<{width: number; color?: string}> = ({width, color = '#9FB4FF'}) => (
	<svg width={width} height={width * 0.42} viewBox="0 0 200 84" style={{display: 'block'}}>
		<path d="M10 60 L18 38 Q22 30 32 30 L70 30 L88 14 Q92 10 100 10 L140 10 Q150 10 156 18 L170 32 L186 36 Q194 38 194 48 L194 60 Z" fill={withAlpha(color, 0.12)} stroke={color} strokeWidth={3} strokeLinejoin="round" />
		<path d="M92 16 L100 14 L138 14 L150 30 L80 30 Z" fill={withAlpha(color, 0.18)} stroke={withAlpha(color, 0.6)} strokeWidth={2} />
		<rect x={110} y={4} width={26} height={7} rx={3} fill={RV.blue} />
		{[52, 156].map((x) => (
			<g key={x}>
				<circle cx={x} cy={62} r={14} fill="#0E1336" stroke={color} strokeWidth={3} />
				<circle cx={x} cy={62} r={5} fill={withAlpha(color, 0.6)} />
			</g>
		))}
	</svg>
);
