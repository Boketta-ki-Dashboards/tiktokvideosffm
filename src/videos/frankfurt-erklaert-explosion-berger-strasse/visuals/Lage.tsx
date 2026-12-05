import React from 'react';
import {useCurrentFrame} from 'remotion';
import {type PlaneBillboard, type PlaneCamera, TiltedPlane} from '../../../components/map/TiltedPlane';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {FONTS} from '../../../theme/tokens';
import tarifMap from '../../../data/maps/frankfurt-tarif-uebersicht.json';
import xmasMap from '../../../data/maps/frankfurt-weihnachten-uebersicht.json';
import statesData from '../../../data/maps/deutschland-bundeslaender.json';
import {germanyGeo} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';

/**
 * Lage-Bausteine #25: Rhein-Main-Karte (Frankfurt + Offenbach, Main), Hessen/Hamburg-Overlay für die Deutschlandkarte, räumliche Typografie,
 * neutrale Jugend-Silhouette. Kartendaten: OpenStreetMap (Stadtgrenzen aus frankfurt-tarif-uebersicht.json, Main-Hauptstrom aus
 * frankfurt-weihnachten-uebersicht.json – gleiche lokale Projektion), Bundesländer Natural Earth (gemeinfrei).
 */

export const LG = {
	frankfurt: '#7FD6FF',
	offenbach: '#B794F6',
	amber: '#FFB547',
	blue: '#9FB4FF',
	green: '#3DDC84',
	ink: '#0A0E28',
} as const;

/* ------------------------------------------------------------------ Rhein-Main-Karte (2,5D) */

type Area = {label: string; d: string; center: [number, number]};
const TM = tarifMap as unknown as {meta: {bounds: {minX: number; maxX: number; minY: number; maxY: number}}; areas: Record<string, Area>};
const RIVER = (xmasMap as unknown as {river: string}).river;
const B = TM.meta.bounds;
/** Ausschnitt: Frankfurt mit Offenbach im Osten (m in der lokalen Projektion). */
const VIEW = {minX: B.minX - 1200, maxX: 16500, minY: -14500, maxY: 9800};
export const RM_K = 0.034;
export const RM_SIZE = {width: Math.round((VIEW.maxX - VIEW.minX) * RM_K), height: Math.round((VIEW.maxY - VIEW.minY) * RM_K)};
/** Kartenmeter → px in der Ebene. */
export const rmXY = (p: [number, number]): [number, number] => [(p[0] - VIEW.minX) * RM_K, (p[1] - VIEW.minY) * RM_K];
export const RM_CENTER = {frankfurt: rmXY(TM.areas.frankfurt.center), offenbach: rmXY(TM.areas.offenbach.center)};

/**
 * Rhein-Main-Ausschnitt als geneigte Ebene: Nachbarorte dunkel, Frankfurt und Offenbach als extrudierte Platten mit leuchtender Kante, Main als Band.
 * `ff`/`of` (0–1) heben die beiden Städte hervor. Keine Tatorte, keine Routen, keine Explosionen.
 */
export const RheinMainPlane: React.FC<{camera: PlaneCamera; anchor: [number, number]; ff?: number; of?: number; river?: number; billboards?: PlaneBillboard[]}> = ({camera, anchor, ff = 1, of = 1, river = 1, billboards = []}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('rm');
	const A = TM.areas;
	const vb = `${VIEW.minX} ${VIEW.minY} ${VIEW.maxX - VIEW.minX} ${VIEW.maxY - VIEW.minY}`;
	const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
		<svg width={RM_SIZE.width} height={RM_SIZE.height} viewBox={vb} style={{overflow: 'visible'}}>
			{children}
		</svg>
	);
	const pulse = 0.55 + 0.45 * Math.sin(frame / 9);
	const slab = (k: number, n: number) => (
		<Svg>
			<path d={A.frankfurt.d} fill={`rgb(${20 + k * 4}, ${34 + k * 6}, ${82 + k * 9})`} stroke="#3B4F9E" strokeWidth={50} strokeLinejoin="round" opacity={0.4 + 0.6 * ff} />
			<path d={A.offenbach.d} fill={`rgb(${38 + k * 5}, ${28 + k * 4}, ${82 + k * 8})`} stroke="#5B4A9E" strokeWidth={50} strokeLinejoin="round" opacity={(0.4 + 0.6 * of) * (k < n ? 1 : 1)} />
		</Svg>
	);
	const N = 6;
	const layers = [
		{
			key: 'ground',
			z: -N * 5 - 4,
			node: (
				<Svg>
					<rect x={VIEW.minX - 8000} y={VIEW.minY - 8000} width={VIEW.maxX - VIEW.minX + 16000} height={VIEW.maxY - VIEW.minY + 16000} fill="#080C26" />
					<g opacity={0.3}>
						{new Array(40).fill(0).map((_, i) => (
							<line key={`h${i}`} x1={VIEW.minX - 8000} x2={VIEW.maxX + 8000} y1={VIEW.minY - 8000 + i * 1000} y2={VIEW.minY - 8000 + i * 1000} stroke="#2A3A7A" strokeWidth={30} />
						))}
						{new Array(46).fill(0).map((_, i) => (
							<line key={`v${i}`} y1={VIEW.minY - 8000} y2={VIEW.maxY + 8000} x1={VIEW.minX - 8000 + i * 1000} x2={VIEW.minX - 8000 + i * 1000} stroke="#2A3A7A" strokeWidth={30} />
						))}
					</g>
					{['badhomburg', 'eschborn', 'neuisenburg'].map((k) => (
						<path key={k} d={A[k].d} fill="#141C44" stroke="#2E3A70" strokeWidth={60} strokeLinejoin="round" />
					))}
					<path d={RIVER} fill="none" stroke={withAlpha('#3D7BD6', 0.5 * river)} strokeWidth={520} strokeLinecap="round" strokeLinejoin="round" />
				</Svg>
			),
		},
		...new Array(N).fill(0).map((_, k) => ({key: `slab-${k}`, z: -(N - k) * 5, node: slab(k, N)})),
		{
			key: 'top',
			z: 0,
			node: (
				<Svg>
					<defs>
						<linearGradient id={`${id}-ff`} x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#3A55B0" />
							<stop offset="1" stopColor="#22337A" />
						</linearGradient>
						<linearGradient id={`${id}-of`} x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#5A44A8" />
							<stop offset="1" stopColor="#33276E" />
						</linearGradient>
						<clipPath id={`${id}-clipff`}>
							<path d={A.frankfurt.d} />
						</clipPath>
					</defs>
					<path d={A.frankfurt.d} fill={`url(#${id}-ff)`} opacity={0.45 + 0.55 * ff} />
					<path d={A.offenbach.d} fill={`url(#${id}-of)`} opacity={0.45 + 0.55 * of} />
					<g clipPath={`url(#${id}-clipff)`}>
						<path d={RIVER} fill="none" stroke={withAlpha('#5FA8FF', 0.85 * river)} strokeWidth={300} strokeLinecap="round" strokeLinejoin="round" />
					</g>
					<path d={RIVER} fill="none" stroke={withAlpha('#5FA8FF', 0.55 * river)} strokeWidth={240} strokeLinecap="round" strokeLinejoin="round" />
					<path d={A.frankfurt.d} fill="none" stroke={withAlpha(LG.frankfurt, 0.3 * ff)} strokeWidth={420} strokeLinejoin="round" />
					<path d={A.frankfurt.d} fill="none" stroke={withAlpha(LG.frankfurt, (0.6 + 0.4 * pulse) * ff)} strokeWidth={110} strokeLinejoin="round" />
					<path d={A.offenbach.d} fill="none" stroke={withAlpha(LG.offenbach, 0.3 * of)} strokeWidth={420} strokeLinejoin="round" />
					<path d={A.offenbach.d} fill="none" stroke={withAlpha(LG.offenbach, (0.6 + 0.4 * pulse) * of)} strokeWidth={110} strokeLinejoin="round" />
				</Svg>
			),
		},
	];
	return <TiltedPlane width={RM_SIZE.width} height={RM_SIZE.height} camera={camera} anchor={anchor} perspective={1400} layers={layers} billboards={billboards} mask="radial-gradient(ellipse 54% 54% at 50% 50%, #000 68%, rgba(0,0,0,0) 99%)" />;
};

/** Aufrechtes Stadtschild für die Rhein-Main-Karte. */
export const CityTag: React.FC<{name: string; color: string; on: number; sub?: string}> = ({name, color, on, sub}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.75 + 0.25 * on), transformOrigin: '50% 100%'}}>
		<div style={{padding: '6px 16px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `3px solid ${color}`, boxShadow: `0 10px 24px rgba(0,0,0,0.5), 0 0 22px ${withAlpha(color, 0.4)}`, textAlign: 'center'}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{name}</div>
			{sub ? <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color, whiteSpace: 'nowrap'}}>{sub}</div> : null}
		</div>
		<div style={{width: 3, height: 44 * on, background: `linear-gradient(${color}, ${withAlpha(color, 0.05)})`}} />
		<div style={{width: 16, height: 16, marginTop: -8, borderRadius: 8, background: color, boxShadow: `0 0 16px ${color}`}} />
	</div>
);

/* ------------------------------------------------------------------ Deutschlandkarte: Hessen → Hamburg (Overlay für GermanyPlane) */

type StatesFile = {states: {name: string; iso: string; rings: [number, number][][]}[]};
const statePath = (iso: string): string => {
	const {project} = germanyGeo();
	const st = (statesData as unknown as StatesFile).states.find((s) => s.iso === iso);
	if (!st) return '';
	return st.rings
		.map((ring) => ring.map(([lon, lat], i) => {
			const [x, y] = project([lon, lat]);
			return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
		}).join('') + 'Z')
		.join('');
};

/** Ortskoordinaten (lon/lat) für die Deutschlandkarte. */
export const DE_ORTE = {frankfurt: [8.6821, 50.1109] as [number, number], wiesbaden: [8.2398, 50.0782] as [number, number], hamburg: [9.9937, 53.5511] as [number, number]};
export const deXY = (ll: [number, number]) => germanyGeo().project(ll);

/** Hessen hervorgehoben + gestrichelter Bogen nach Hamburg (flach auf der Landmasse). */
export const HessenHamburgOverlay: React.FC<{hessen: number; arc: number; hamburg: number}> = ({hessen, arc, hamburg}) => {
	const frame = useCurrentFrame();
	const he = React.useMemo(() => statePath('DE-HE'), []);
	const hh = React.useMemo(() => statePath('DE-HH'), []);
	const [fx, fy] = deXY(DE_ORTE.frankfurt);
	const [hx, hy] = deXY(DE_ORTE.hamburg);
	const mx = (fx + hx) / 2 - 120;
	const my = (fy + hy) / 2;
	const d = `M${fx.toFixed(1)},${fy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`;
	const pulse = 0.6 + 0.4 * Math.sin(frame / 7);
	return (
		<g>
			{hessen > 0 ? (
				<g opacity={hessen}>
					<path d={he} fill={withAlpha(LG.amber, 0.28)} stroke={LG.amber} strokeWidth={3.5} strokeLinejoin="round" />
					<path d={he} fill="none" stroke={withAlpha(LG.amber, 0.35 * pulse)} strokeWidth={14} strokeLinejoin="round" />
				</g>
			) : null}
			{hamburg > 0 ? <path d={hh} fill={withAlpha(LG.frankfurt, 0.5 * hamburg)} stroke={LG.frankfurt} strokeWidth={3} opacity={hamburg} /> : null}
			{arc > 0 ? (
				<g>
					<path d={d} fill="none" stroke={withAlpha('#FFFFFF', 0.25)} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arc} />
					<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arc} />
				</g>
			) : null}
		</g>
	);
};

/* ------------------------------------------------------------------ Räumliche Typografie */

/**
 * 3D-Schriftzug: Vorderseite hell, dahinter gestapelte Ebenen (CSS 3D, `translateZ`) als Extrusion; `ry`/`rx` drehen den Block.
 * Bewusst ohne Effekt-Explosion oder Glitch – ruhige, sachliche Typografie.
 */
export const Type3D: React.FC<{lines: string[]; size: number; color: string; side?: string; depth?: number; ry?: number; rx?: number; align?: 'center' | 'left'; spacing?: number}> = ({lines, size, color, side = '#5A1E2C', depth = 12, ry = 0, rx = 0, align = 'center', spacing = -1}) => {
	const block = (c: string, z: number, k: number, front: boolean) => (
		<div key={k} style={{position: k === 0 ? 'relative' : 'absolute', inset: k === 0 ? undefined : 0, transform: `translateZ(${z}px)`, textAlign: align, color: c, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: spacing, whiteSpace: 'nowrap', textShadow: front ? `0 -2px 0 ${withAlpha('#FFFFFF', 0.5)}` : undefined}}>
			{lines.map((l) => (
				<div key={l}>{l}</div>
			))}
		</div>
	);
	return (
		<div style={{transform: `perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d', position: 'relative'}}>
			{block(color, 0, 0, true)}
			{new Array(depth).fill(0).map((_, i) => block(i === depth - 1 ? '#05061A' : side, -(i + 1) * 2.2, i + 1, false))}
		</div>
	);
};

/* ------------------------------------------------------------------ Neutrale Jugend-Silhouette */

/** Stilisierte, gesichtslose Figur mit Kapuzenpulli (keine reale Person, keine Waffe, keine Tat-Pose). */
export const YouthSilhouette: React.FC<{height: number; color?: string; rim?: string}> = ({height, color = '#2B3570', rim = '#9FB4FF'}) => {
	const id = useSvgId('youth');
	const w = height * 0.5;
	return (
		<svg width={w} height={height} viewBox="0 0 200 400" style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={color} />
					<stop offset="1" stopColor="#141A44" />
				</linearGradient>
			</defs>
			{/* Kopf mit Kapuze */}
			<path d="M100 18 C64 18 52 50 54 82 C55 104 70 120 100 122 C130 120 145 104 146 82 C148 50 136 18 100 18 Z" fill={`url(#${id}-b)`} stroke={rim} strokeWidth={3} />
			<path d="M76 70 C78 96 88 108 100 108 C112 108 122 96 124 70 C120 54 80 54 76 70 Z" fill="#0B0F2C" />
			{/* Oberkörper */}
			<path d="M100 120 C60 120 34 140 28 180 L22 262 C20 274 30 280 40 276 L52 270 L56 214 L60 262 L62 330 L138 330 L140 262 L144 214 L148 270 L160 276 C170 280 180 274 178 262 L172 180 C166 140 140 120 100 120 Z" fill={`url(#${id}-b)`} stroke={rim} strokeWidth={3} strokeLinejoin="round" />
			<path d="M84 128 L100 168 L116 128" fill="none" stroke={withAlpha(rim, 0.6)} strokeWidth={3} />
			<rect x={74} y={232} width={52} height={30} rx={8} fill="none" stroke={withAlpha(rim, 0.5)} strokeWidth={3} />
			{/* Beine */}
			<path d="M64 328 L66 396 L96 396 L100 340 L104 396 L134 396 L136 328 Z" fill="#141A44" stroke={rim} strokeWidth={3} strokeLinejoin="round" />
		</svg>
	);
};
