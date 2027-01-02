import React, {useMemo} from 'react';
import {random, useCurrentFrame} from 'remotion';
import {FlickerWindows, makeWindows, StaticWindows, type WindowRect} from '../../../components/backgrounds/windows';
import {useSvgId} from '../../../lib/svg';
import {type EraObjectName, type EraTower, towersFor} from './era-skyline-data';

/**
 * Stilisierte Frankfurt-Skyline einer bestimmten Epoche (ab #28 „Frankfurts Jugend 2002 vs. 2026“, wiederverwendbar).
 * `year` filtert die Hochhäuser über ihre Baujahre (`era-skyline-data.ts`) – 2002 ohne FOUR, neue EZB, Omniturm, Tower 185, Opernturm,
 * Taunusturm, Skyper, Gallileo, dafür mit dem AfE-Turm. `tone` setzt die Lichtstimmung: `warm` (Abendrot, warme Fenster – Erinnerung)
 * bzw. `cool` (Blaue Stunde, kühle Fenster – Gegenwart). Main mit Spiegelung, Eiserner Steg, Dom und Uferbebauung.
 * Immer als ILLUSTRATION kennzeichnen – keine Archivaufnahme, Positionen vereinfacht.
 */

export const ERA_VIEWBOX = {width: 1400, height: 1100} as const;
const G = 820;
const K = 2.3;
const m = (meters: number) => meters * K;
const top = (meters: number) => G - m(meters);

export type EraTone = 'warm' | 'cool';

export type EraPalette = {
	skyTop: string;
	skyMid: string;
	skyLow: string;
	far: string;
	mid: string;
	near: string;
	glass: string;
	glassHi: string;
	stone: string;
	front: string;
	tree: string;
	quay: string;
	waterTop: string;
	waterBottom: string;
	windows: string[];
	lamp: string;
	warning: string;
	steel: string;
	haze: string;
};

export const ERA_PALETTES: Record<EraTone, EraPalette> = {
	warm: {
		skyTop: '#1E1430',
		skyMid: '#5A2B3E',
		skyLow: '#D9773E',
		far: '#5B3446',
		mid: '#46263A',
		near: '#3A1F31',
		glass: '#6A3A44',
		glassHi: '#C98A55',
		stone: '#6B3A3A',
		front: '#2A1626',
		tree: '#1E0F1C',
		quay: '#24121F',
		waterTop: '#6A3442',
		waterBottom: '#170A16',
		windows: ['#FFC66B', '#FFD98A', '#FFB347', '#FFE2A8'],
		lamp: '#FFC870',
		warning: '#FF6A4E',
		steel: '#170A14',
		haze: '#F2A35E',
	},
	cool: {
		skyTop: '#050820',
		skyMid: '#14215A',
		skyLow: '#2E6FB8',
		far: '#26346E',
		mid: '#1C285E',
		near: '#141D4A',
		glass: '#24407F',
		glassHi: '#62B4FF',
		stone: '#3E3A72',
		front: '#0D1334',
		tree: '#080D26',
		quay: '#0A1030',
		waterTop: '#1B2C66',
		waterBottom: '#050A1E',
		windows: ['#BFE6FF', '#E8F4FF', '#8FD3FF', '#FFE9B8'],
		lamp: '#CFE8FF',
		warning: '#FF3B4E',
		steel: '#060A1C',
		haze: '#5FA8FF',
	},
};

const towerWindows = (t: EraTower, litRatio: number, colors: string[]): WindowRect[] => {
	if (t.shape === 'tv') return [];
	const inset = t.shape === 'round' ? 6 : 3;
	return makeWindows({x: t.x + inset, y: top(t.h), w: t.w - inset * 2, h: m(t.h) - m(20), seed: `era-${t.id}`, litRatio, colW: 9, rowH: 12, winW: 4, winH: 5, colors});
};

const Tower: React.FC<{t: EraTower; p: EraPalette; gradId: string}> = ({t, p, gradId}) => {
	const {x, w, h} = t;
	const y = top(h);
	const fill = t.layer === 'far' ? p.far : p.mid;
	switch (t.shape) {
		case 'tv':
			return (
				<g fill={fill}>
					<polygon points={`${x + 6},${G} ${x + w - 6},${G} ${x + w / 2 + 6},${y} ${x + w / 2 - 6},${y}`} />
					<rect x={x - 14} y={top(h * 0.78)} width={w + 28} height={m(14)} rx={10} />
					<rect x={x - 6} y={top(h * 0.81)} width={w + 12} height={m(6)} rx={6} />
					<rect x={x + w / 2 - 2} y={top(h + (t.mast ?? 0))} width={4} height={m(t.mast ?? 0)} />
				</g>
			);
		case 'twin':
			return (
				<g fill={fill}>
					<rect x={x + 10} y={y} width={w / 2 - 12} height={m(h)} />
					<rect x={x + w / 2 + 2} y={top(h - 8)} width={w / 2 - 12} height={m(h - 8)} />
					<rect x={x} y={top(26)} width={w} height={m(26)} />
					<rect x={x + w / 2 - 2} y={y} width={4} height={m(h - 20)} fill={p.glassHi} opacity={0.4} />
				</g>
			);
		case 'pyramid':
			return (
				<g fill={p.stone}>
					<rect x={x} y={y} width={w} height={m(h)} />
					<rect x={x + 7} y={top(h + 16)} width={w - 14} height={m(16)} />
					<polygon points={`${x + 7},${top(h + 16)} ${x + w / 2},${top(h + (t.mast ?? 30))} ${x + w - 7},${top(h + 16)}`} />
					<rect x={x + 4} y={y} width={3} height={m(h - 20)} fill={p.glassHi} opacity={0.3} />
				</g>
			);
		case 'crown':
			return (
				<g>
					<rect x={x} y={y} width={w} height={m(h)} fill={fill} />
					<g stroke={fill} strokeWidth={4} strokeLinecap="round">
						{new Array(9).fill(true).map((_, i) => {
							const k = (i - 4) / 4;
							return <line key={i} x1={x + w / 2 + k * 28} y1={y} x2={x + w / 2 + k * 48} y2={top(h + (t.mast ?? 16)) + Math.abs(k) * 14} />;
						})}
					</g>
				</g>
			);
		case 'trianon':
			return (
				<g fill={p.glass}>
					<rect x={x} y={y} width={w} height={m(h)} />
					<polygon points={`${x},${y} ${x + w / 2},${top(h + (t.mast ?? 16))} ${x + w},${y}`} />
					<polygon points={`${x + 18},${y + 1} ${x + w / 2},${top(h + 10)} ${x + w - 18},${y + 1}`} fill={p.far} />
				</g>
			);
		case 'cyl':
			return (
				<g>
					<rect x={x - 30} y={top(h - 30)} width={36} height={m(h - 30)} fill={fill} />
					<rect x={x} y={y} width={w} height={m(h)} rx={6} fill={`url(#${gradId})`} />
					<rect x={x - 5} y={y - 2} width={w + 10} height={7} rx={3} fill={fill} />
					<rect x={x + w / 2 - 2} y={top(h + (t.mast ?? 0))} width={4} height={m(t.mast ?? 0)} fill={fill} />
				</g>
			);
		case 'coba':
			return (
				<g fill={p.near}>
					<rect x={x} y={top(h - 9)} width={w / 3} height={m(h - 9)} />
					<rect x={x + w / 3} y={y} width={w / 3 + 2} height={m(h)} />
					<rect x={x + (2 * w) / 3} y={top(h - 15)} width={w / 3} height={m(h - 15)} />
					<polygon points={`${x + w / 3},${y} ${x + w / 2},${top(h + 9)} ${x + (2 * w) / 3 + 2},${y}`} />
					<rect x={x + w / 2 - 3} y={top(h + (t.mast ?? 0))} width={6} height={m(t.mast ?? 0)} />
					{[52, 104, 156, 208].map((hh, i) => (
						<rect key={hh} x={i % 2 === 0 ? x + 4 : x + (2 * w) / 3 + 2} y={top(hh + 8)} width={w / 3 - 6} height={m(8)} fill="#2C6E62" opacity={0.75} />
					))}
				</g>
			);
		case 'japan':
			return (
				<g fill={fill}>
					<rect x={x + 4} y={y} width={w - 8} height={m(h)} />
					<rect x={x - 6} y={y - 10} width={w + 12} height={12} rx={2} />
				</g>
			);
		case 'round':
			return (
				<g>
					<rect x={x} y={y} width={w} height={m(h)} rx={16} fill={p.glass} />
					<g fill={p.mid} opacity={0.5}>
						{new Array(Math.floor(m(h - 6) / 10)).fill(true).map((_, i) => (
							<rect key={i} x={x + 3} y={y + 4 + i * 10} width={w - 6} height={2} />
						))}
					</g>
				</g>
			);
		case 'roundtop':
			return <path d={`M ${x} ${G} V ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V ${G} Z`} fill={p.glass} />;
		case 'dbtwin':
			return (
				<g fill={p.glass}>
					<polygon points={`${x},${G} ${x},${top(h - 6)} ${x + w * 0.44},${y} ${x + w * 0.44},${G}`} />
					<polygon points={`${x + w * 0.52},${G} ${x + w * 0.52},${y} ${x + w},${top(h - 6)} ${x + w},${G}`} />
					<rect x={x + w * 0.44} y={top(40)} width={w * 0.08} height={m(40)} fill={fill} />
				</g>
			);
		case 'hip':
			return (
				<g fill={p.glass}>
					<rect x={x} y={top(60)} width={w} height={m(60)} />
					{new Array(6).fill(true).map((_, i) => {
						const off = Math.sin(((i + 0.5) / 6) * Math.PI) * 12;
						return <rect key={i} x={x + off} y={top(60 + (i + 1) * 7)} width={w} height={m(7) + 1} />;
					})}
					<rect x={x} y={y} width={w} height={m(h - 102)} />
				</g>
			);
		case 'four':
			return (
				<g fill={p.glass}>
					<rect x={x} y={y} width={w} height={m(h)} />
					<rect x={x + w} y={top(h - 55)} width={w * 0.7} height={m(h - 55)} fill={fill} />
					<rect x={x + 3} y={y} width={w - 6} height={6} fill={p.glassHi} opacity={0.7} />
				</g>
			);
		case 'ezb':
			return (
				<g>
					<polygon points={`${x},${G} ${x + w * 0.46},${G} ${x + w * 0.5},${y} ${x + 6},${top(h - 8)}`} fill={fill} />
					<polygon points={`${x + w * 0.54},${G} ${x + w},${G} ${x + w - 4},${top(h - 22)} ${x + w * 0.58},${y}`} fill={fill} />
					<polygon points={`${x + w * 0.46},${G} ${x + w * 0.54},${G} ${x + w * 0.58},${y} ${x + w * 0.5},${y}`} fill={p.glassHi} opacity={0.75} />
				</g>
			);
		default:
			return (
				<g fill={fill}>
					<rect x={x} y={y} width={w} height={m(h)} />
				</g>
			);
	}
};

const frontRow = (seed: string) => {
	const out: Array<{x: number; w: number; h: number}> = [];
	let x = -10;
	while (x < ERA_VIEWBOX.width + 10) {
		const w = 40 + random(`${seed}-w-${x}`) * 70;
		const h = 34 + random(`${seed}-h-${x}`) ** 1.6 * 100;
		out.push({x, w, h});
		x += w + 2;
	}
	return out;
};

export type EraSkylineProps = {
	year: number;
	tone: EraTone;
	width?: number;
	litRatio?: number;
	/** Himmel (Farbverlauf + Dunst) mitzeichnen. */
	sky?: boolean;
	showRiver?: boolean;
	style?: React.CSSProperties;
};

export const EraSkyline: React.FC<EraSkylineProps> = ({year, tone, width = 1400, litRatio = 0.34, sky = true, showRiver = true, style}) => {
	const frame = useCurrentFrame();
	const p = ERA_PALETTES[tone];
	const towers = useMemo(() => towersFor(year), [year]);
	const windows = useMemo(() => towers.flatMap((t) => towerWindows(t, litRatio, p.windows)), [towers, litRatio, p.windows]);
	const front = useMemo(() => frontRow(`era-front-${tone}`), [tone]);
	const frontWindows = useMemo(() => front.flatMap((b, i) => makeWindows({x: b.x, y: G - b.h, w: b.w, h: b.h - 8, seed: `era-front-${i}`, litRatio: 0.3, colW: 9, rowH: 11, winW: 4, winH: 5, colors: p.windows})), [front, p.windows]);
	const skyId = useSvgId('era-sky');
	const hazeId = useSvgId('era-haze');
	const waterId = useSvgId('era-water');
	const fadeId = useSvgId('era-fade');
	const maskId = useSvgId('era-mask');
	const cylId = useSvgId('era-cyl');
	const cityId = useSvgId('era-city');
	const height = (width * ERA_VIEWBOX.height) / ERA_VIEWBOX.width;
	const waterTop = G + 18;
	const blink = frame % 40 < 18 ? 1 : 0.15;
	const warnings = towers.filter((t) => t.h + (t.mast ?? 0) > 180);
	return (
		<svg width={width} height={height} viewBox={`0 0 ${ERA_VIEWBOX.width} ${ERA_VIEWBOX.height}`} style={{overflow: 'visible', ...style}}>
			<defs>
				<linearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={p.skyTop} />
					<stop offset="0.55" stopColor={p.skyMid} />
					<stop offset="0.76" stopColor={p.skyLow} />
				</linearGradient>
				<radialGradient id={hazeId} cx="0.5" cy="0.74" r="0.6">
					<stop offset="0" stopColor={p.haze} stopOpacity={0.4} />
					<stop offset="1" stopColor={p.haze} stopOpacity={0} />
				</radialGradient>
				<linearGradient id={cylId} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor={p.glass} />
					<stop offset="0.45" stopColor={p.glassHi} />
					<stop offset="1" stopColor={p.glass} />
				</linearGradient>
				<linearGradient id={waterId} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={p.waterTop} />
					<stop offset="1" stopColor={p.waterBottom} />
				</linearGradient>
				<linearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity={0.5} />
					<stop offset="0.7" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
				<mask id={maskId}>
					<rect x={0} y={waterTop} width={ERA_VIEWBOX.width} height={ERA_VIEWBOX.height - waterTop} fill={`url(#${fadeId})`} />
				</mask>
			</defs>
			{sky ? (
				<g>
					<rect x={-400} y={-900} width={ERA_VIEWBOX.width + 800} height={G + 900} fill={`url(#${skyId})`} />
					<rect x={-400} y={0} width={ERA_VIEWBOX.width + 800} height={G} fill={`url(#${hazeId})`} />
				</g>
			) : null}
			<g id={cityId}>
				{towers.filter((t) => t.layer === 'far').map((t) => <Tower key={t.id} t={t} p={p} gradId={cylId} />)}
				{towers.filter((t) => t.layer === 'mid').map((t) => <Tower key={t.id} t={t} p={p} gradId={cylId} />)}
				<StaticWindows windows={windows} />
				<FlickerWindows windows={windows} frame={frame} seed={`era-${tone}`} />
				<g fill={p.front}>
					{front.map((b, i) => (
						<rect key={i} x={b.x} y={G - b.h} width={b.w} height={b.h} />
					))}
				</g>
				<StaticWindows windows={frontWindows} opacity={0.8} />
				{/* Kaiserdom (Turm 1877) */}
				<g fill={p.stone}>
					<rect x={1010} y={top(55)} width={54} height={m(55)} />
					<rect x={1015} y={top(76)} width={44} height={m(21)} />
					<polygon points={`1022,${top(82)} 1037,${top(95)} 1052,${top(82)}`} />
					<rect x={1035} y={top(99)} width={4} height={m(5)} />
				</g>
				<g fill={p.warning} opacity={blink}>
					{warnings.map((t) => (
						<circle key={t.id} cx={t.x + t.w / 2} cy={top(t.h + (t.mast ?? 0))} r={4} />
					))}
				</g>
				<g fill={p.tree}>
					{new Array(26).fill(true).map((_, i) => (
						<ellipse key={i} cx={i * 56 + 18} cy={G - 10} rx={26 + (i % 3) * 6} ry={16 + (i % 2) * 6} />
					))}
				</g>
				<rect x={-400} y={G} width={ERA_VIEWBOX.width + 800} height={18} fill={p.quay} />
				<g fill={p.lamp}>
					{new Array(24).fill(true).map((_, i) => (
						<circle key={i} cx={i * 60 + 30} cy={G + 2} r={2.6} />
					))}
				</g>
			</g>
			{showRiver ? (
				<g>
					<rect x={-400} y={waterTop} width={ERA_VIEWBOX.width + 800} height={ERA_VIEWBOX.height - waterTop + 600} fill={`url(#${waterId})`} />
					<g mask={`url(#${maskId})`}>
						<use href={`#${cityId}`} transform={`translate(0 ${waterTop * 2}) scale(1 -1)`} />
					</g>
					<g fill={p.waterTop}>
						{new Array(34).fill(true).map((_, i) => {
							const yy = waterTop + 6 + i * 7.5;
							const shift = Math.sin(frame * 0.05 + i * 1.7) * 26;
							return <rect key={i} x={-60 + shift + (i % 3) * 40} y={yy} width={ERA_VIEWBOX.width + 120} height={1.6 + (i / 34) * 2.4} opacity={0.55} />;
						})}
					</g>
					{/* Eiserner Steg (seit 1869) */}
					<g stroke={p.steel} fill="none" strokeWidth={4}>
						<path d={`M 380 ${G + 74} Q 470 ${G + 44} 560 ${G + 74}`} />
						<path d={`M 560 ${G + 74} Q 690 ${G + 22} 820 ${G + 74}`} />
						<path d={`M 820 ${G + 74} Q 910 ${G + 44} 1000 ${G + 74}`} />
					</g>
					<rect x={370} y={G + 72} width={640} height={7} fill={p.steel} />
					<g fill={p.lamp}>
						{new Array(11).fill(true).map((_, i) => (
							<circle key={i} cx={390 + i * 60} cy={G + 70} r={2.2} />
						))}
					</g>
				</g>
			) : null}
		</svg>
	);
};

/* ------------------------------------------------------------------ Alltagsgegenstände der Epochen (Piktogramme, keine Marken) */

/** Stilisierte Gegenstände: 2002 Tastenhandy, CD, Röhrenmonitor, Desktop-PC · 2026 Smartphone, Tablet, Laptop, kabellose Ohrhörer. */
export const EraObject: React.FC<{name: EraObjectName; size?: number; color?: string; accent?: string}> = ({name, size = 120, color = '#FFFFFF', accent = '#FFD23F'}) => {
	const sw = 4;
	const common = {fill: 'none', stroke: color, strokeWidth: sw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
	let body: React.ReactNode;
	switch (name) {
		case 'keypad':
			body = (
				<g>
					<rect x={34} y={8} width={52} height={104} rx={12} {...common} />
					<rect x={42} y={18} width={36} height={28} rx={3} fill={accent} opacity={0.35} stroke={color} strokeWidth={3} />
					{new Array(12).fill(true).map((_, i) => (
						<rect key={i} x={43 + (i % 3) * 12} y={56 + Math.floor(i / 3) * 12} width={9} height={7} rx={2} fill={color} opacity={0.85} />
					))}
					<line x1={74} y1={8} x2={78} y2={-6} {...common} />
				</g>
			);
			break;
		case 'cd':
			body = (
				<g>
					<circle cx={60} cy={60} r={48} {...common} />
					<circle cx={60} cy={60} r={12} {...common} />
					<path d="M 60 22 A 38 38 0 0 1 96 50" stroke={accent} strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
					<path d="M 26 74 A 36 36 0 0 0 44 92" stroke={accent} strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
				</g>
			);
			break;
		case 'crt':
			body = (
				<g>
					<rect x={10} y={14} width={100} height={78} rx={10} {...common} />
					<rect x={22} y={24} width={76} height={56} rx={14} fill={accent} opacity={0.22} stroke={color} strokeWidth={3} />
					<path d="M 40 92 L 32 110 L 88 110 L 80 92" {...common} />
				</g>
			);
			break;
		case 'desktop':
			body = (
				<g>
					<rect x={34} y={8} width={52} height={104} rx={4} {...common} />
					<line x1={42} y1={24} x2={78} y2={24} {...common} />
					<line x1={42} y1={34} x2={78} y2={34} {...common} />
					<circle cx={60} cy={88} r={6} fill={accent} />
				</g>
			);
			break;
		case 'smartphone':
			body = (
				<g>
					<rect x={34} y={4} width={52} height={112} rx={12} {...common} />
					<rect x={40} y={14} width={40} height={88} rx={5} fill={accent} opacity={0.28} />
					<line x1={52} y1={109} x2={68} y2={109} {...common} />
				</g>
			);
			break;
		case 'tablet':
			body = (
				<g>
					<rect x={14} y={12} width={92} height={96} rx={10} {...common} />
					<rect x={22} y={20} width={76} height={80} rx={4} fill={accent} opacity={0.25} />
				</g>
			);
			break;
		case 'laptop':
			body = (
				<g>
					<rect x={22} y={24} width={76} height={54} rx={5} {...common} />
					<rect x={28} y={30} width={64} height={42} rx={2} fill={accent} opacity={0.25} />
					<path d="M 8 92 L 22 80 L 98 80 L 112 92 Z" {...common} />
				</g>
			);
			break;
		case 'earbuds':
			body = (
				<g>
					<path d="M 34 30 a 14 14 0 1 1 10 24 l 0 34" {...common} />
					<path d="M 86 30 a 14 14 0 1 0 -10 24 l 0 34" {...common} />
					<circle cx={40} cy={40} r={4} fill={accent} />
					<circle cx={80} cy={40} r={4} fill={accent} />
				</g>
			);
			break;
		default:
			body = null;
	}
	return (
		<svg width={size} height={size} viewBox="-6 -10 132 132" style={{overflow: 'visible'}}>
			{body}
		</svg>
	);
};
