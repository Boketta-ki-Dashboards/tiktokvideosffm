import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {type PlaneBillboard, type PlaneCamera, TiltedPlane} from '../../../components/map/TiltedPlane';
import ueberblick from '../../../data/maps/frankfurt-weihnachten-uebersicht.json';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {FARBE} from '../data/fakten';

/**
 * #40 „Schüler planen Frankfurts Zukunft“ – folgenspezifische Bausteine der STADTLABOR-Welt:
 * - `LaborKarte`: 2,5D-Ebene von ganz Frankfurt (Stadtgrenze, Main, Stadtwald aus OSM `frankfurt-weihnachten-uebersicht.json`, Projektion wie #21)
 *   mit SCHWEBENDEN DATENEBENEN (gleichmäßige Muster je Datenart – bewusst keine Werte, keine Hotspots, keine „Heatmap“), Lichtpunkten,
 *   kleinem Stadtwald am Riedberg (Bäume als Billboards) und Billboards für Schulen/Beschriftungen (nie im 3D-Kontext).
 * - `ClipHandy`: neutrales Smartphone in CSS-3D mit Gehäusedicke, Bildschirm frei belegbar (keine App-/Social-Media-Oberfläche).
 * - `ClipLeiste`: Zeitleiste 0–90 s mit markiertem Bereich 60–90 s (Länge der Schulclips laut Projektmitteilung).
 * - `Storyboard`: sechs Skizzenfelder (abstrakte Formen, keine Personen).
 * - `Baum`, `SchulBau`: stilisierte Symbole (ILLUSTRATION) – kein echtes Schulgebäude.
 */

/* ------------------------------------------------------------------ Kartengeometrie */

type Area = {label: string; d: string};
const M = ueberblick as unknown as {meta: {origin: {lat: number; lon: number}; metersPerDegree: {x: number; y: number}; bounds: {minX: number; maxX: number; minY: number; maxY: number}}; areas: Record<string, Area>; river: string};
const B = M.meta.bounds;
const PAD = 1800;
const K = 0.045;
export const LABOR_SIZE = {width: Math.round((B.maxX - B.minX + 2 * PAD) * K), height: Math.round((B.maxY - B.minY + 2 * PAD) * K)};
export const LABOR_ANCHOR: [number, number] = [540, 1000];
export const LABOR_PERSPECTIVE = 1400;

const meters = (lat: number, lon: number): [number, number] => [(lon - M.meta.origin.lon) * M.meta.metersPerDegree.x, (M.meta.origin.lat - lat) * M.meta.metersPerDegree.y];
/** Geokoordinate → px in der Ebene */
export const laborXY = (lat: number, lon: number): [number, number] => {
	const [mx, my] = meters(lat, lon);
	return [(mx - B.minX + PAD) * K, (my - B.minY + PAD) * K];
};

const parseRing = (d: string): [number, number][] => {
	const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
	const pts: [number, number][] = [];
	for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
	return pts;
};
const CITY_RING = parseRing(M.areas.frankfurt.d);
const inside = (x: number, y: number) => {
	let c = false;
	for (let i = 0, j = CITY_RING.length - 1; i < CITY_RING.length; j = i++) {
		const [xi, yi] = CITY_RING[i];
		const [xj, yj] = CITY_RING[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
	}
	return c;
};
const CENTER_M = meters(50.1117, 8.6795);
const DOTS = (() => {
	const out: {x: number; y: number; r: number; warm: boolean; seed: number}[] = [];
	let i = 0;
	while (out.length < 460 && i < 6000) {
		i++;
		const ang = random(`sl-a-${i}`) * Math.PI * 2;
		const rad = Math.pow(random(`sl-r-${i}`), 0.75) * 15500;
		const x = CENTER_M[0] + Math.cos(ang) * rad * 1.1;
		const y = CENTER_M[1] + Math.sin(ang) * rad * 0.85;
		if (!inside(x, y)) continue;
		out.push({x, y, r: 24 + random(`sl-s-${i}`) * 46, warm: random(`sl-w-${i}`) > 0.55, seed: i});
	}
	return out;
})();

/** Riedberg (Gymnasium laut OSM) – Mittelpunkt des Beispiel-Stadtwalds (schematisch, KEIN realer Waldumriss). */
export const RIEDBERG_LL: [number, number] = [50.1789, 8.6265];
const RIEDBERG_M = meters(...RIEDBERG_LL);
type Tree = {x: number; y: number; s: number; kind: 0 | 1; seed: number; d: number};
/** Bäume eines kleinen symbolischen Stadtwalds ≈ 700 m neben der Schule (deterministisch). */
export const WALD: Tree[] = (() => {
	const out: Tree[] = [];
	for (let i = 0; out.length < 26 && i < 400; i++) {
		const ang = random(`wa-${i}`) * Math.PI * 2;
		const r = Math.sqrt(random(`wr-${i}`)) * 520;
		const x = RIEDBERG_M[0] - 640 + Math.cos(ang) * r * 1.25;
		const y = RIEDBERG_M[1] + 120 + Math.sin(ang) * r * 0.8;
		if (out.some((t) => Math.hypot(t.x - x, t.y - y) < 150)) continue;
		out.push({x, y, s: 0.8 + random(`ws-${i}`) * 0.45, kind: random(`wk-${i}`) > 0.45 ? 0 : 1, seed: i, d: r / 520});
	}
	return out;
})();
const toPx = (mx: number, my: number): [number, number] => [(mx - B.minX + PAD) * K, (my - B.minY + PAD) * K];

/* ------------------------------------------------------------------ Datenebenen */

export type DatenId = 'verkehr' | 'mobilitaet' | 'klima' | 'luft' | 'raum';
export const DATEN_FARBEN: Record<DatenId, string> = {
	verkehr: '#FF9B5A',
	mobilitaet: '#7FB8FF',
	klima: '#FFD23F',
	luft: '#8FF0E8',
	raum: '#6FD58C',
};
export type Ebene = {id: DatenId; on: number; hi?: number};

const Muster: React.FC<{id: DatenId; pid: string; color: string}> = ({id, pid, color}) => {
	const s = {stroke: color, strokeWidth: 60, fill: 'none', strokeLinecap: 'round' as const};
	return (
		<pattern id={pid} width={1400} height={1400} patternUnits="userSpaceOnUse" patternTransform={id === 'verkehr' ? 'rotate(32)' : id === 'mobilitaet' ? 'rotate(-18)' : undefined}>
			{id === 'verkehr' ? <path d="M0 350 H1400 M0 1050 H1400" {...s} /> : null}
			{id === 'mobilitaet' ? <path d="M0 700 H360 M560 700 H920 M1120 700 H1400" {...s} strokeWidth={50} /> : null}
			{id === 'klima' ? <circle cx={700} cy={700} r={300} {...s} strokeWidth={46} /> : null}
			{id === 'luft' ? (
				<g fill={color}>
					<circle cx={350} cy={350} r={70} />
					<circle cx={1050} cy={1050} r={70} />
				</g>
			) : null}
			{id === 'raum' ? <rect x={420} y={420} width={560} height={560} rx={90} fill={withAlpha(color, 0.75)} /> : null}
		</pattern>
	);
};

/** Höhe einer Datenebene über der Karte (px in Ebenenkoordinaten) */
export const ebeneZ = (i: number, lift: number) => lift * (70 + i * 62);

export const LaborKarte: React.FC<{
	camera: PlaneCamera;
	anchor?: [number, number];
	ebenen?: Ebene[];
	wald?: number;
	riedberg?: number;
	lights?: number;
	markers?: PlaneBillboard[];
	glow?: number;
}> = ({camera, anchor = LABOR_ANCHOR, ebenen = [], wald = 0, riedberg = 0, lights = 1, markers = [], glow = 0}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('sl');
	const W = LABOR_SIZE.width;
	const H = LABOR_SIZE.height;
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
							<stop offset="0%" stopColor={FARBE.daten} stopOpacity={0.4} />
							<stop offset="100%" stopColor={FARBE.daten} stopOpacity={0} />
						</radialGradient>
						<radialGradient id={`${id}-rb`} cx="0.5" cy="0.5" r="0.5">
							<stop offset="0%" stopColor={FARBE.gruen} stopOpacity={0.55} />
							<stop offset="100%" stopColor={FARBE.gruen} stopOpacity={0} />
						</radialGradient>
					</defs>
					<rect x={B.minX - PAD * 4} y={B.minY - PAD * 4} width={B.maxX - B.minX + PAD * 8} height={B.maxY - B.minY + PAD * 8} fill="#050A1E" />
					<path d={A.frankfurt.d} fill="#0E1A40" stroke={withAlpha(FARBE.daten, 0.55 + 0.4 * glow)} strokeWidth={110} strokeLinejoin="round" />
					<g clipPath={`url(#${id}-city)`}>
						{/* feines Planungsraster */}
						{new Array(30).fill(0).map((_, i) => (
							<path key={`gx${i}`} d={`M${B.minX + i * 1000} ${B.minY} V${B.maxY}`} stroke={withAlpha(FARBE.daten, 0.08)} strokeWidth={22} />
						))}
						{new Array(30).fill(0).map((_, i) => (
							<path key={`gy${i}`} d={`M${B.minX} ${B.minY + i * 1000} H${B.maxX}`} stroke={withAlpha(FARBE.daten, 0.08)} strokeWidth={22} />
						))}
						<path d={A.stadtwald.d} fill="#0C2A27" stroke={withAlpha('#3FA37A', 0.35)} strokeWidth={60} />
						<ellipse cx={CENTER_M[0]} cy={CENTER_M[1]} rx={4600} ry={3600} fill={`url(#${id}-core)`} opacity={lights} />
						<ellipse cx={RIEDBERG_M[0] - 400} cy={RIEDBERG_M[1] + 100} rx={1500} ry={1100} fill={`url(#${id}-rb)`} opacity={riedberg} />
					</g>
					<path d={M.river} fill="none" stroke="#10356E" strokeWidth={420} strokeLinecap="round" strokeLinejoin="round" />
					<path d={M.river} fill="none" stroke="#2A6DC2" strokeWidth={200} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
					<path d={M.river} fill="none" stroke={withAlpha('#BFE9FF', 0.5)} strokeWidth={60} strokeLinecap="round" strokeDasharray="200 2200" strokeDashoffset={-flow} />
				</Svg>
			),
		},
		...[0, 1, 2].map((i) => ({
			key: `edge-${i}`,
			z: -6 - i * 6,
			node: (
				<Svg>
					<path d={A.frankfurt.d} fill={`rgb(${12 - i * 3}, ${22 - i * 4}, ${50 - i * 8})`} stroke={`rgb(${30 - i * 6}, ${80 - i * 14}, ${110 - i * 18})`} strokeWidth={90} strokeLinejoin="round" />
				</Svg>
			),
		})).reverse(),
		{
			key: 'lights',
			z: 3,
			node: (
				<Svg>
					{DOTS.map((p) => {
						const tw = 0.55 + 0.45 * Math.sin(frame / 12 + p.seed);
						return <circle key={p.seed} cx={p.x} cy={p.y} r={p.r} fill={p.warm ? '#FFE3A3' : '#BFE9FF'} opacity={lights * tw * (p.warm ? 0.65 : 0.5)} />;
					})}
				</Svg>
			),
		},
		...ebenen.map((e, i) => {
			const c = DATEN_FARBEN[e.id];
			const hi = e.hi ?? 0;
			return {
				key: `ebene-${e.id}`,
				z: ebeneZ(i, e.on),
				opacity: Math.min(1, e.on * 1.4),
				node: (
					<Svg>
						<defs>
							<Muster id={e.id} pid={`${id}-m-${e.id}`} color={withAlpha(c, 0.35 + 0.35 * hi)} />
						</defs>
						<path d={A.frankfurt.d} fill={withAlpha(c, 0.08 + 0.1 * hi)} stroke={withAlpha(c, 0.75 + 0.25 * hi)} strokeWidth={70 + 60 * hi} strokeLinejoin="round" />
						<path d={A.frankfurt.d} fill={`url(#${id}-m-${e.id})`} opacity={0.55 + 0.45 * hi} />
					</Svg>
				),
			};
		}),
	];
	const trees: PlaneBillboard[] = wald > 0
		? WALD.map((t) => {
				const [x, y] = toPx(t.x, t.y);
				const on = Math.max(0, Math.min(1, (wald - t.d * 0.6) / 0.4));
				return {key: `baum-${t.seed}`, x, y, node: on > 0 ? <Baum size={78 * t.s} kind={t.kind} on={on} sway={Math.sin(frame / 22 + t.seed) * 3} /> : null};
			})
		: [];
	return (
		<TiltedPlane
			width={W}
			height={H}
			camera={camera}
			anchor={anchor}
			perspective={LABOR_PERSPECTIVE}
			layers={layers}
			billboards={[...trees, ...markers]}
			mask="radial-gradient(ellipse 56% 56% at 50% 50%, #000 70%, rgba(0,0,0,0) 99%)"
		/>
	);
};

const [CX, CY] = laborXY(50.122, 8.665);
export const LABOR_CAMS = {
	weit: {x: CX, y: CY + 40, zoom: 0.78, tilt: 50, rotate: -4} as PlaneCamera,
	ebenen: {x: CX, y: CY + 60, zoom: 0.86, tilt: 60, rotate: -14} as PlaneCamera,
	riedberg: {x: laborXY(...RIEDBERG_LL)[0] + 14, y: laborXY(...RIEDBERG_LL)[1] + 8, zoom: 5.6, tilt: 58, rotate: -10} as PlaneCamera,
	schulen: {x: laborXY(50.119, 8.652)[0] - 30, y: laborXY(50.119, 8.652)[1], zoom: 2.05, tilt: 48, rotate: -6} as PlaneCamera,
};

/* ------------------------------------------------------------------ Symbole */

export const Baum: React.FC<{size: number; kind?: 0 | 1; on?: number; sway?: number}> = ({size, kind = 0, on = 1, sway = 0}) => (
	<svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{overflow: 'visible', translate: `${-size / 2}px ${-size * 1.25}px`, opacity: Math.min(1, on * 1.5), scale: String(0.4 + 0.6 * on), transformOrigin: '50% 100%'}}>
		<ellipse cx={20} cy={50} rx={13} ry={3} fill="rgba(0,0,0,0.45)" />
		<rect x={18} y={36} width={4} height={14} rx={1.5} fill="#5B4632" />
		<g style={{rotate: `${sway}deg`, transformOrigin: '20px 40px'}}>
			{kind === 0 ? (
				<>
					<circle cx={20} cy={22} r={15} fill="#2F9E61" />
					<circle cx={13} cy={28} r={9} fill="#277F50" />
					<circle cx={26} cy={16} r={8} fill="#45C27A" />
				</>
			) : (
				<path d="M20 2 L33 24 H27 L36 40 H4 L13 24 H7 Z" fill="#2B8A58" stroke="#47C27E" strokeWidth={1.4} strokeLinejoin="round" />
			)}
		</g>
	</svg>
);

/** stilisierter Schulbau (Flachdach, Fensterbänder) – ILLUSTRATION, kein reales Gebäude */
export const SchulBau: React.FC<{width: number; lit?: number; color?: string}> = ({width, lit = 1, color = FARBE.idee}) => (
	<svg width={width} height={width * 0.62} viewBox="0 0 200 124" style={{overflow: 'visible'}}>
		<path d="M10 40 L100 18 L190 40 V112 H10 Z" fill="#1A2552" stroke={withAlpha('#FFFFFF', 0.35)} strokeWidth={2} />
		<path d="M10 40 L100 18 L190 40" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
		{[0, 1, 2].map((r) =>
			new Array(7).fill(0).map((_, c) => <rect key={`${r}-${c}`} x={22 + c * 24} y={48 + r * 20} width={16} height={12} rx={2} fill={withAlpha('#FFE3A3', (0.25 + 0.6 * random(`sb-${r}-${c}`)) * lit)} />),
		)}
		<rect x={88} y={90} width={24} height={22} rx={2} fill={withAlpha(color, 0.85)} />
		<rect x={0} y={110} width={200} height={6} rx={3} fill={withAlpha('#FFFFFF', 0.25)} />
	</svg>
);

/* ------------------------------------------------------------------ Handy, Zeitleiste, Storyboard */

/** Neutrales Smartphone in CSS-3D: Gehäuse mit Dicke, Kamera-Insel, Bildschirm = children (keine App-Oberfläche). */
export const ClipHandy: React.FC<{w: number; rotY?: number; rotX?: number; rotZ?: number; glow?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({w, rotY = 0, rotX = 0, rotZ = 0, glow = FARBE.idee, children, style}) => {
	const h = w * 2.05;
	const r = w * 0.14;
	return (
		<div style={{width: w, height: h, perspective: 1600, ...style}}>
			<div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`}}>
				{new Array(7).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', inset: 0, borderRadius: r, transform: `translateZ(${-(i + 1) * 2}px)`, background: i % 2 ? '#1B2140' : '#2A3260', border: '1px solid rgba(255,255,255,0.12)'}} />
				))}
				<div style={{position: 'absolute', inset: 0, borderRadius: r, background: 'linear-gradient(160deg, #3A4270, #141936)', boxShadow: `0 40px 80px rgba(0,0,0,0.6), 0 0 60px ${withAlpha(glow, 0.25)}`, padding: w * 0.045}}>
					<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: r * 0.72, overflow: 'hidden', background: '#071028'}}>
						{children}
						<div style={{position: 'absolute', left: '50%', top: w * 0.035, width: w * 0.26, height: w * 0.065, translate: '-50% 0', borderRadius: w * 0.04, background: '#02040C'}} />
						<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.14) 48%, rgba(255,255,255,0) 60%)'}} />
					</div>
				</div>
			</div>
		</div>
	);
};

/** Zeitleiste 0–90 s; Bereich 60–90 s markiert (`on` 0–1 zeichnet die Markierung). */
export const ClipLeiste: React.FC<{w: number; on: number; play?: number}> = ({w, on, play = 0}) => {
	const x60 = (60 / 90) * w;
	return (
		<div style={{position: 'relative', width: w, height: 62}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 20, height: 12, borderRadius: 6, background: withAlpha('#FFFFFF', 0.16)}} />
			<div style={{position: 'absolute', left: 0, width: Math.min(1, play) * w, top: 20, height: 12, borderRadius: 6, background: withAlpha('#FFFFFF', 0.55)}} />
			<div style={{position: 'absolute', left: x60, width: (w - x60) * on, top: 14, height: 24, borderRadius: 8, background: FARBE.idee, boxShadow: `0 0 26px ${withAlpha(FARBE.idee, 0.6)}`}} />
			{[0, 30, 60, 90].map((s) => (
				<div key={s} style={{position: 'absolute', left: (s / 90) * w, top: 40, translate: '-50% 0', fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, color: s >= 60 ? FARBE.idee : withAlpha('#FFFFFF', 0.6), opacity: s >= 60 ? on : 1}}>
					{s} s
				</div>
			))}
		</div>
	);
};

/** Sechs Skizzenfelder: abstrakte Stadtformen (Straße, Baum, Sonne, Pfeil …) – keine Personen. */
export const STORY_ICONS = ['street', 'tree', 'sun', 'bus', 'chart', 'idea'] as const;
export const Skizze: React.FC<{kind: (typeof STORY_ICONS)[number]; w: number; color?: string}> = ({kind, w, color = '#FFFFFF'}) => {
	const p = {fill: 'none', stroke: color, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={w} height={w * 0.72} viewBox="0 0 100 72">
			<rect x={2} y={2} width={96} height={68} rx={8} fill="rgba(255,255,255,0.06)" stroke={withAlpha(color, 0.5)} strokeWidth={2} />
			{kind === 'street' ? <path d="M30 66 L44 14 M70 66 L56 14 M50 60 V52 M50 44 V36 M50 28 V22" {...p} /> : null}
			{kind === 'tree' ? <path d="M50 62 V40 M50 12 C34 14 30 34 50 40 C70 34 66 14 50 12 Z" {...p} /> : null}
			{kind === 'sun' ? <path d="M50 24 a12 12 0 1 0 0.1 0 M50 10 V16 M50 52 V58 M30 34 H36 M64 34 H70 M36 20 L40 24 M64 20 L60 24" {...p} /> : null}
			{kind === 'bus' ? <path d="M24 20 H76 V52 H24 Z M24 38 H76 M34 52 V58 M66 52 V58 M32 26 H44 M56 26 H68" {...p} /> : null}
			{kind === 'chart' ? <path d="M20 60 H82 M28 60 V44 M44 60 V30 M60 60 V38 M76 60 V20" {...p} strokeWidth={6} /> : null}
			{kind === 'idea' ? <path d="M50 12 C36 12 32 30 42 40 V48 H58 V40 C68 30 64 12 50 12 Z M44 56 H56 M46 62 H54" {...p} /> : null}
		</svg>
	);
};

/** Bildschirm „Clip fertig“: kleine Stadtszene, Play-Symbol, Fortschritt – neutral, ohne App-Elemente. */
export const ClipScreen: React.FC<{t: number; done?: number; label?: string}> = ({t, done = 1, label = 'CLIP FERTIG'}) => (
	<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0C2150 0%, #10306A 55%, #0A1838 100%)'}}>
		<svg width="100%" height="62%" viewBox="0 0 100 120" preserveAspectRatio="xMidYMax slice" style={{position: 'absolute', left: 0, top: '10%'}}>
			<circle cx={74} cy={26} r={9} fill={withAlpha(FARBE.idee, 0.8)} />
			{[[8, 70, 14, 50], [24, 52, 12, 68], [38, 40, 14, 80], [54, 60, 12, 60], [68, 46, 14, 74], [84, 64, 12, 56]].map(([x, y, w, h], i) => (
				<rect key={i} x={x} y={y + 2 * Math.sin(t / 20 + i)} width={w} height={h} rx={1.5} fill={i % 2 ? '#2A4C9A' : '#1E3A80'} stroke={withAlpha(FARBE.daten, 0.5)} strokeWidth={0.8} />
			))}
			<path d="M0 116 C30 104 70 112 100 102 V120 H0 Z" fill="#2A6DC2" opacity={0.8} />
		</svg>
		<div style={{position: 'absolute', left: '50%', top: '34%', translate: '-50% -50%', width: 76, height: 76, borderRadius: 38, background: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<svg width={34} height={34} viewBox="0 0 24 24">
				<path d="M8 5 L19 12 L8 19 Z" fill="#FFFFFF" />
			</svg>
		</div>
		<div style={{position: 'absolute', left: '9%', right: '9%', bottom: '17%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.2)'}}>
			<div style={{width: `${Math.min(1, done) * 100}%`, height: '100%', borderRadius: 4, background: FARBE.idee}} />
		</div>
		<div style={{position: 'absolute', left: 0, right: 0, bottom: '6%', display: 'flex', justifyContent: 'center', opacity: done >= 1 ? 1 : 0.4}}>
			<span style={{display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 10, background: withAlpha('#3DDC84', 0.2), border: '2px solid #3DDC84', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 16, color: COLORS.text}}>
				<P2Icon name="check" size={16} color="#3DDC84" stroke={3} />
				{label}
			</span>
		</div>
	</div>
);

/** Kartenmarker mit Symbol + Beschriftung (Billboard-Inhalt, Spitze bei 0/0). */
export const Ortsmarke: React.FC<{text: string; sub?: string; color: string; icon?: P2IconName; on: number; dashed?: boolean; side?: 'left' | 'right'; hi?: number; dy?: number}> = ({text, sub, color, icon = 'school', on, dashed = false, side = 'right', hi = 0, dy = 0}) => {
	const o = Math.max(0, Math.min(1, on));
	if (o <= 0) return null;
	return (
		<div style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, o * 1.6)}}>
			<div style={{position: 'absolute', left: -22, top: -22, width: 44, height: 44, borderRadius: 22, border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`, background: dashed ? 'rgba(6,12,28,0.6)' : withAlpha(color, 0.3), scale: String(0.5 + 0.5 * o + 0.15 * hi), boxShadow: `0 0 ${20 + 30 * hi}px ${withAlpha(color, 0.6)}`}} />
			<div style={{position: 'absolute', left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: dashed ? 'transparent' : color}} />
			<div style={{position: 'absolute', top: -26 + dy, ...(side === 'right' ? {left: 34} : {right: 34}), translate: `${(1 - o) * (side === 'right' ? -20 : 20)}px 0`, display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderRadius: 16, background: 'rgba(6,12,30,0.94)', border: `2.5px ${dashed ? 'dashed' : 'solid'} ${color}`, boxShadow: '0 14px 30px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>
				<P2Icon name={icon} size={30} color={color} stroke={2.6} />
				<div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, lineHeight: 1.05}}>{text}</div>
					{sub ? <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 0.6, color, marginTop: 2}}>{sub}</div> : null}
				</div>
			</div>
		</div>
	);
};
