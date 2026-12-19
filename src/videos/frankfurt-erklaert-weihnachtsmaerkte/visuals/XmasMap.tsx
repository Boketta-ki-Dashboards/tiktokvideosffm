import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {type PlaneBillboard, type PlaneCamera, TiltedPlane} from '../../../components/map/TiltedPlane';
import xmasMap from '../../../data/maps/frankfurt-weihnachten-uebersicht.json';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {COLORS, FONTS} from '../../../theme/tokens';
import {MARKETS, type MarkerKind, type Market, type MarketId} from '../data/maerkte';
import {XC} from './Xmas';

/**
 * 2,5D-Weihnachtskarte von ganz Frankfurt (#21): Stadtgrenze, Main, Stadtwald und Stadtteile aus OpenStreetMap
 * (`frankfurt-weihnachten-uebersicht.json`, lokale äquirektanguläre Projektion um 50.115 N / 8.66 E), als geneigte Ebene mit
 * Extrusion (gestapelte Schichten wie `GermanyPlane`), Lichtpunkten, Mainreflexion und goldenen Marktmarkern (Billboards über
 * `projectPlanePoint`, nie im 3D-Kontext). Kartenmarker lesen die Koordinaten aus `data/maerkte.ts`.
 */

type Area = {label: string; d: string};
const M = xmasMap as unknown as {meta: {origin: {lat: number; lon: number}; metersPerDegree: {x: number; y: number}; bounds: {minX: number; maxX: number; minY: number; maxY: number}}; areas: Record<string, Area>; river: string};
const B = M.meta.bounds;
const PAD = 1800;
/** px je Kartenmeter in der Ebene */
export const XK = 0.045;
export const XMAP_SIZE = {width: Math.round((B.maxX - B.minX + 2 * PAD) * XK), height: Math.round((B.maxY - B.minY + 2 * PAD) * XK)};
export const XMAP_ANCHOR: [number, number] = [540, 1040];
export const XMAP_PERSPECTIVE = 1400;

/** Geokoordinate → Kartenmeter (wie im Datensatz) */
const meters = (lat: number, lon: number): [number, number] => [(lon - M.meta.origin.lon) * M.meta.metersPerDegree.x, (M.meta.origin.lat - lat) * M.meta.metersPerDegree.y];
/** Geokoordinate → px in der Ebene */
export const xmasXY = (lat: number, lon: number): [number, number] => {
	const [mx, my] = meters(lat, lon);
	return [(mx - B.minX + PAD) * XK, (my - B.minY + PAD) * XK];
};
export const marketXY = (m: Market) => xmasXY(m.lat, m.lon);

/* ------------------------------------------------------------------ Lichtpunkte innerhalb der Stadtgrenze (deterministisch) */

const parseRing = (d: string): [number, number][] => {
	const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
	const pts: [number, number][] = [];
	for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
	return pts;
};
const CITY_RING = parseRing(M.areas.frankfurt.d);
const inside = (x: number, y: number, ring: [number, number][]) => {
	let c = false;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const [xi, yi] = ring[i];
		const [xj, yj] = ring[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
};
const CENTER_M = meters(50.1117, 8.6795);
type Dot = {x: number; y: number; r: number; warm: boolean; seed: number};
const CITY_DOTS: Dot[] = (() => {
	const out: Dot[] = [];
	let i = 0;
	while (out.length < 520 && i < 6000) {
		i++;
		// dichter zur Innenstadt hin
		const ang = random(`cd-a-${i}`) * Math.PI * 2;
		const rad = Math.pow(random(`cd-r-${i}`), 0.75) * 15000;
		const x = CENTER_M[0] + Math.cos(ang) * rad * 1.1;
		const y = CENTER_M[1] + Math.sin(ang) * rad * 0.85;
		if (!inside(x, y, CITY_RING)) continue;
		out.push({x, y, r: 26 + random(`cd-s-${i}`) * 50, warm: random(`cd-w-${i}`) > 0.35, seed: i});
	}
	return out;
})();

/* ------------------------------------------------------------------ Ebene */

export type XmasFocus = Partial<Record<'hoechst' | 'sachsenhausen' | 'fechenheim' | 'altstadt' | 'stadtwald', number>>;

export const XmasCityPlane: React.FC<{camera: PlaneCamera; anchor?: [number, number]; focus?: XmasFocus; markers?: PlaneBillboard[]; lights?: number; river?: number}> = ({camera, anchor = XMAP_ANCHOR, focus = {}, markers = [], lights = 1, river = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('xm');
	const W = XMAP_SIZE.width;
	const H = XMAP_SIZE.height;
	const vb = `${B.minX - PAD} ${B.minY - PAD} ${B.maxX - B.minX + 2 * PAD} ${B.maxY - B.minY + 2 * PAD}`;
	const A = M.areas;
	const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
		<svg width={W} height={H} viewBox={vb} style={{overflow: 'visible'}}>
			{children}
		</svg>
	);
	const flow = (frame * 60) % 2400;
	const layers = [
		{
			key: 'ground',
			z: 0,
			node: (
				<Svg>
					<defs>
						<clipPath id={`${id}-city`}>
							<path d={A.frankfurt.d} />
						</clipPath>
						<radialGradient id={`${id}-core`} cx="0.5" cy="0.5" r="0.5">
							<stop offset="0%" stopColor={XC.gold} stopOpacity={0.55} />
							<stop offset="45%" stopColor={XC.goldDeep} stopOpacity={0.18} />
							<stop offset="100%" stopColor={XC.goldDeep} stopOpacity={0} />
						</radialGradient>
					</defs>
					<rect x={B.minX - PAD * 4} y={B.minY - PAD * 4} width={B.maxX - B.minX + PAD * 8} height={B.maxY - B.minY + PAD * 8} fill="#060920" />
					<path d={A.frankfurt.d} fill="#121845" stroke="#2C3A86" strokeWidth={110} strokeLinejoin="round" />
					<g clipPath={`url(#${id}-city)`}>
						<path d={A.stadtwald.d} fill="#0D2B26" stroke={withAlpha('#3FA37A', 0.25 + 0.6 * (focus.stadtwald ?? 0))} strokeWidth={70} />
						{(['hoechst', 'sachsenhausen', 'fechenheim', 'altstadt'] as const).map((k) => {
							const f = focus[k] ?? 0;
							return f > 0 ? <path key={k} d={A[k].d} fill={withAlpha(XC.gold, 0.28 * f)} stroke={withAlpha(XC.gold, 0.9 * f)} strokeWidth={90} strokeLinejoin="round" /> : null;
						})}
						<ellipse cx={CENTER_M[0]} cy={CENTER_M[1]} rx={4200} ry={3400} fill={`url(#${id}-core)`} opacity={lights} />
					</g>
					{/* Main mit Lichtreflexion */}
					<path d={M.river} fill="none" stroke="#123C7A" strokeWidth={420} strokeLinecap="round" strokeLinejoin="round" />
					<path d={M.river} fill="none" stroke="#2A6DC2" strokeWidth={210} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
					<path d={M.river} fill="none" stroke={withAlpha('#FFE3A3', 0.55 * river)} strokeWidth={70} strokeLinecap="round" strokeDasharray="260 2140" strokeDashoffset={-flow} />
					<path d={M.river} fill="none" stroke={withAlpha('#9FD4FF', 0.45 * river)} strokeWidth={50} strokeLinecap="round" strokeDasharray="120 1100" strokeDashoffset={-flow * 0.7 - 500} />
				</Svg>
			),
		},
		...[0, 1, 2].map((i) => ({
			key: `edge-${i}`,
			z: -6 - i * 6,
			node: (
				<Svg>
					<path d={A.frankfurt.d} fill={`rgb(${14 - i * 3}, ${18 - i * 3}, ${52 - i * 8})`} stroke={`rgb(${40 - i * 8}, ${52 - i * 10}, ${120 - i * 20})`} strokeWidth={90} strokeLinejoin="round" />
				</Svg>
			),
		})).reverse(),
		{
			key: 'lights',
			z: 4,
			node: (
				<Svg>
					{CITY_DOTS.map((p) => {
						const tw = 0.55 + 0.45 * Math.sin(frame / 11 + p.seed);
						return <circle key={p.seed} cx={p.x} cy={p.y} r={p.r} fill={p.warm ? XC.gold : '#BFD4FF'} opacity={lights * tw * (p.warm ? 0.8 : 0.45)} />;
					})}
				</Svg>
			),
		},
	];
	return <TiltedPlane width={W} height={H} camera={camera} anchor={anchor} perspective={XMAP_PERSPECTIVE} layers={layers} billboards={markers} mask="radial-gradient(ellipse 54% 54% at 50% 50%, #000 72%, rgba(0,0,0,0) 99%)" />;
};

/* ------------------------------------------------------------------ Kameras */

const [CX, CY] = xmasXY(50.112, 8.66);
export const XMAP_OVERVIEW: PlaneCamera = {x: CX + 10, y: CY + 60, zoom: 0.74, tilt: 46, rotate: -3};
export const focusMarket = (id: MarketId, zoom = 2.3): PlaneCamera => {
	const m = MARKETS.find((x) => x.id === id)!;
	const [x, y] = marketXY(m);
	return {x, y: y - 6, zoom, tilt: 54, rotate: -6};
};

/* ------------------------------------------------------------------ Marker-Symbole (Charakter des Marktes) */

export const MarketIcon: React.FC<{kind: MarkerKind; size: number; color?: string}> = ({kind, size, color = '#FFFFFF'}) => {
	const p = {fill: 'none', stroke: color, strokeWidth: 3.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={size} height={size} viewBox="0 0 48 48">
			{kind === 'tree' ? (
				<g>
					<path d="M24 5 L33 18 H28 L36 29 H30 L38 39 H10 L18 29 H12 L20 18 H15 Z" fill={color} opacity={0.95} />
					<rect x={21.5} y={39} width={5} height={5} fill={color} />
				</g>
			) : null}
			{kind === 'fachwerk' ? (
				<g {...p}>
					<path d="M8 22 L24 8 L40 22 V42 H8 Z" />
					<path d="M8 30 H40 M16 22 V42 M32 22 V42 M8 22 L16 30 M40 22 L32 30 M16 30 L24 42 M32 30 L24 42" />
				</g>
			) : null}
			{kind === 'tower' ? (
				<g {...p}>
					<path d="M19 44 L22 6 H26 L29 44" />
					<path d="M20 34 H28 M21 22 H27 M20.5 28 L27.5 22 M20 40 L28 34 M21 16 H27" />
					<path d="M18 6 H30 L24 2 Z" fill={color} />
				</g>
			) : null}
			{kind === 'alm' ? (
				<g {...p}>
					<path d="M5 24 L24 9 L43 24" />
					<path d="M10 21 V40 H38 V21" />
					<path d="M20 40 V30 H28 V40 M14 26 H18 M30 26 H34" />
				</g>
			) : null}
			{kind === 'bridge' ? (
				<g {...p}>
					<path d="M3 30 H45" />
					<path d="M6 30 Q15 14 24 14 Q33 14 42 30" />
					<path d="M12 30 V22 M18 30 V16.5 M24 30 V14 M30 30 V16.5 M36 30 V22" />
					<path d="M5 38 Q12 35 19 38 T33 38 T45 38" opacity={0.7} />
				</g>
			) : null}
			{kind === 'car' ? (
				<g {...p}>
					<path d="M5 32 V27 Q6 23 11 22 L16 15 Q18 13 22 13 H30 Q34 13 36 16 L40 22 Q44 23 44 27 V32 Z" />
					<circle cx={14} cy={33} r={4.5} fill="#0B0F26" />
					<circle cx={35} cy={33} r={4.5} fill="#0B0F26" />
					<path d="M17 22 L20 16 H29 L32 22 Z" />
				</g>
			) : null}
		</svg>
	);
};

/** Goldener Kartenmarker mit Symbol; `label`/`sub` optional (Übersicht). */
export const MarketPin: React.FC<{m: Market; on: number; active?: number; label?: number; sub?: string; small?: boolean; labelDx?: number}> = ({m, on, active = 0, label = 0, sub, small = false, labelDx = 0}) => {
	const frame = useCurrentFrame();
	const pulse = active * (0.5 + 0.5 * Math.sin(frame / 5));
	const s = (small ? 52 : 66) * (1 + 0.25 * active);
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.5 + 0.5 * on), transformOrigin: '50% 100%'}}>
			{label > 0 ? (
				<div style={{translate: `${labelDx}px 0`, marginBottom: 6, padding: '5px 12px 6px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `3px solid ${m.color}`, opacity: label, textAlign: 'center', boxShadow: `0 10px 24px rgba(0,0,0,0.5), 0 0 ${10 + 18 * pulse}px ${withAlpha(m.color, 0.5)}`}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: small ? 21 : 25, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{m.short}</div>
					{sub ? <div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: small ? 17 : 19, color: m.color, whiteSpace: 'nowrap'}}>{sub}</div> : null}
				</div>
			) : null}
			<div style={{width: s, height: s, borderRadius: s, background: `radial-gradient(circle at 35% 30%, ${withAlpha('#FFFFFF', 0.35)}, ${withAlpha(m.color, 0.95)} 60%)`, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${16 + 26 * pulse}px ${withAlpha(m.color, 0.9)}, 0 10px 20px rgba(0,0,0,0.5)`}}>
				<MarketIcon kind={m.marker} size={s * 0.62} color="#0B0F26" />
			</div>
			<div style={{width: 4, height: small ? 18 : 26, background: `linear-gradient(${m.color}, ${withAlpha(m.color, 0.1)})`}} />
			<div style={{width: 14, height: 6, borderRadius: '50%', background: withAlpha(m.color, 0.6), marginTop: -2}} />
		</div>
	);
};

export const marketPins = (state: (m: Market, i: number) => {on: number; active?: number; label?: number; sub?: string; labelDx?: number}, small?: boolean): PlaneBillboard[] =>
	MARKETS.map((m, i) => {
		const [x, y] = marketXY(m);
		const st = state(m, i);
		return {key: `p-${m.id}`, x, y, z: 6, node: <MarketPin m={m} small={small} {...st} />};
	});

/** Schwebender Bezirksname (Billboard). */
export const AreaLabel: React.FC<{text: string; on: number; color?: string}> = ({text, on, color = '#C9D2FF'}) => (
	<div style={{opacity: on, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 3, color, textShadow: '0 3px 10px rgba(0,0,0,0.95)', whiteSpace: 'nowrap', marginBottom: 6}}>{text}</div>
);

/** Kleine Hochhaus-Silhouette (Bankenviertel) als Billboard über der Innenstadt. */
export const MiniSkyline: React.FC<{h: number; on?: number}> = ({h, on = 1}) => {
	const frame = useCurrentFrame();
	const towers = [
		[0, 0.55, 0.12],
		[0.13, 0.78, 0.1],
		[0.25, 1, 0.12],
		[0.4, 0.86, 0.1],
		[0.52, 0.62, 0.11],
		[0.65, 0.92, 0.09],
		[0.76, 0.5, 0.12],
	];
	const w = h * 1.1;
	return (
		<svg width={w} height={h} viewBox="0 0 110 100" style={{opacity: on, overflow: 'visible'}}>
			{towers.map(([x, th, tw], i) => (
				<g key={i}>
					<rect x={x * 110} y={100 - th * 100} width={tw * 110} height={th * 100} fill={i % 2 ? '#1B2459' : '#222C6A'} stroke="#3B4AA0" strokeWidth={1} />
					{new Array(Math.floor(th * 8)).fill(0).map((_, k) => (
						<rect key={k} x={x * 110 + 2} y={100 - th * 100 + 6 + k * 11} width={tw * 110 - 4} height={3} fill={XC.window} opacity={(k + i) % 3 === 0 ? 0.25 + 0.2 * Math.sin(frame / 13 + k) : 0.55} />
					))}
				</g>
			))}
			<circle cx={33} cy={2} r={2.4} fill="#FF4D5E" opacity={0.6 + 0.4 * Math.sin(frame / 6)} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Navigator (2D-Minikarte oben rechts) */

const MINI_W = 196;
const MINI_SCALE = MINI_W / (B.maxX - B.minX + 2 * PAD);
const miniXY = (lat: number, lon: number): [number, number] => {
	const [mx, my] = meters(lat, lon);
	return [(mx - B.minX + PAD) * MINI_SCALE, (my - B.minY + PAD) * MINI_SCALE];
};

export const MiniFrankfurt: React.FC<{current: MarketId; done?: MarketId[]}> = ({current, done = []}) => {
	const frame = useCurrentFrame();
	const H = (B.maxY - B.minY + 2 * PAD) * MINI_SCALE;
	const vb = `${B.minX - PAD} ${B.minY - PAD} ${B.maxX - B.minX + 2 * PAD} ${B.maxY - B.minY + 2 * PAD}`;
	return (
		<div style={{position: 'relative', width: MINI_W, height: H * 0.74, overflow: 'hidden', borderRadius: 18, background: 'rgba(8,10,28,0.86)', border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
			<svg width={MINI_W} height={H} viewBox={vb} style={{position: 'absolute', top: -H * 0.1}}>
				<path d={M.areas.frankfurt.d} fill="#243084" stroke="#7F90F0" strokeWidth={320} />
				<path d={M.areas.stadtwald.d} fill="#1F5A48" opacity={0.7} />
				<path d={M.river} fill="none" stroke="#5FA8FF" strokeWidth={620} strokeLinecap="round" />
			</svg>
			{MARKETS.map((m) => {
				const [x, y] = miniXY(m.lat, m.lon);
				const act = m.id === current;
				const d = act ? 16 + 4 * Math.sin(frame / 5) : 9;
				return <div key={m.id} style={{position: 'absolute', left: x - d / 2, top: y - H * 0.1 - d / 2, width: d, height: d, borderRadius: d, background: act ? m.color : done.includes(m.id) ? '#3DDC97' : 'rgba(255,255,255,0.55)', border: act ? '2px solid #FFFFFF' : 'none', boxShadow: act ? `0 0 14px ${m.color}` : 'none'}} />;
			})}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 12, color: 'rgba(255,255,255,0.55)'}}>© OpenStreetMap-Mitwirkende</div>
		</div>
	);
};
