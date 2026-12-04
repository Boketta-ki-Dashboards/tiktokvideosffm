import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {mix, withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';

/**
 * Wiederverwendbares Nordend-Modell (#25, FrankfurtRedNews): nächtliche Gründerzeitstraße als echte Zentralperspektive (2,5D, reines SVG,
 * deterministisch) – vier- bis fünfgeschossige Altbauten mit Gesimsbändern, hohen Fenstern mit Verdachungen, Erkern, Mansarddächern,
 * Läden und Gastronomie im Erdgeschoss (Markisen ohne Namen), Straßenbäume, Laternen, schmale Fahrbahn mit Gehwegen, ferne Hochhaus-Silhouette.
 * Kamera über `dolly` (Meter vorwärts) und `pan` (seitlich). Eigene Illustration – keine reale Fassade, kein Tatort-Nachbau, keine Personen.
 *
 * Dazu `LokalFront`: abstrahierte Gastronomie-Fassade frontal (Sockel, große Scheibe, Tür, Markise, Stuck) mit optionalen Markierungen für
 * „Scheibe“ und „Mauersockel“ – Sachschaden nur als gestrichelte Hervorhebung, keine Explosion, keine Trümmer.
 */

const W = 1080;
const F = 880;
const CX = 540;
const HORIZON = 900;
const EYE = 1.7;
/** Halbe Straßenbreite bis zur Fassade (m) – die Berger Straße ist schmal. */
export const NORDEND_HALF = 8.5;
const HALF = NORDEND_HALF;

type Vec = [number, number];

/** Projektion Weltpunkt (x quer, y hoch, z Tiefe in m) → Bildschirm (px) für eine Kamera. */
export const nordendProject = (dolly: number, pan: number) => (x: number, y: number, z: number): Vec => {
	const zz = Math.max(0.6, z - dolly);
	return [CX + (F * (x - pan)) / zz, HORIZON - (F * (y - EYE)) / zz];
};

const pts = (p: Vec[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

type Ground = 'cafe' | 'shop' | 'dark' | 'door';
type House = {side: -1 | 1; z0: number; z1: number; floors: number; tint: string; seed: string; ground: Ground; bay: boolean; target?: boolean};

const TINTS = ['#4C4870', '#3F4C74', '#5A4C68', '#465A70', '#54506E', '#4A5578', '#5E5470'];

/** Zieladresse im Modell (rechte Seite): nur ein symbolisches Gebäude, nicht der reale Tatort. */
export const NORDEND_TARGET = {side: 1 as const, z0: 31, z1: 42};

const buildNordend = (): House[] => {
	const out: House[] = [];
	for (const side of [-1, 1] as const) {
		let z = 2;
		let i = 0;
		while (z < 150) {
			const isTarget = side === NORDEND_TARGET.side && Math.abs(z - NORDEND_TARGET.z0) < 6 && !out.some((h) => h.target);
			const z0 = isTarget ? NORDEND_TARGET.z0 : z;
			const len = isTarget ? NORDEND_TARGET.z1 - NORDEND_TARGET.z0 : 9 + random(`nd-len-${side}-${i}`) * 5;
			const r = random(`nd-g-${side}-${i}`);
			out.push({
				side,
				z0,
				z1: z0 + len,
				floors: isTarget ? 5 : random(`nd-f-${side}-${i}`) > 0.45 ? 5 : 4,
				tint: TINTS[Math.floor(random(`nd-t-${side}-${i}`) * TINTS.length)],
				seed: `nd-${side}-${i}`,
				ground: isTarget ? 'cafe' : r < 0.32 ? 'cafe' : r < 0.7 ? 'shop' : r < 0.85 ? 'door' : 'dark',
				bay: !isTarget && random(`nd-b-${side}-${i}`) > 0.6,
				target: isTarget,
			});
			z = z0 + len + 0.15;
			i++;
		}
	}
	return out;
};

const GF = 4.4; // Erdgeschosshöhe (m)
const FH = 3.5; // Obergeschosshöhe (m)

/** Ein Gebäude (Fassade, Fenster, Gesimse, Dach, Erdgeschoss) – Seitenwand bei x = side · HALF. */
const HouseFace: React.FC<{h: House; project: (x: number, y: number, z: number) => Vec; frame: number; focus: number; id: string}> = ({h, project, frame, focus, id}) => {
	const x = h.side * HALF;
	const top = GF + (h.floors - 1) * FH;
	const len = h.z1 - h.z0;
	const quad = (y0: number, y1: number, za: number, zb: number, dx = 0) => pts([project(x - h.side * dx, y0, za), project(x - h.side * dx, y0, zb), project(x - h.side * dx, y1, zb), project(x - h.side * dx, y1, za)]);
	const zMid = (h.z0 + h.z1) / 2 - 0;
	const lineW = (w: number) => Math.max(0.6, (F * w) / Math.max(1, zMid));
	const cols = Math.max(2, Math.floor(len / 2.6));
	const winW = 1.15;
	const lit = (f: number, c: number) => random(`${h.seed}-lit-${f}-${c}`) < 0.42;
	const flick = (f: number, c: number) => 0.85 + 0.15 * Math.sin(frame / (9 + ((f * 7 + c * 3) % 5)) + f + c);
	const facade = mix(h.tint, '#0A0C22', 0.12);
	const items: React.ReactNode[] = [];
	// Fassade
	items.push(<polygon key="f" points={quad(0, top, h.z0, h.z1)} fill={facade} />);
	// Schattierung zur Tiefe + Fugen zwischen Häusern
	items.push(<polygon key="sh" points={quad(0, top, h.z0, h.z1)} fill={`url(#${id}-shade-${h.side < 0 ? 'l' : 'r'})`} />);
	items.push(<polygon key="edge" points={quad(0, top, h.z1 - 0.18, h.z1)} fill={withAlpha('#05061A', 0.55)} />);
	// Sockel (Naturstein)
	items.push(<polygon key="sockel" points={quad(0, 0.75, h.z0, h.z1)} fill={mix(h.tint, '#2A2438', 0.55)} />);
	// Gesimsbänder
	for (let f = 0; f < h.floors; f++) {
		const y = GF + f * FH;
		items.push(<polygon key={`g${f}`} points={quad(y - 0.18, y + 0.12, h.z0, h.z1, 0.12)} fill={mix(h.tint, '#C9C2E6', 0.28)} opacity={0.85} />);
	}
	// Hauptgesims + Mansarddach
	items.push(<polygon key="cor" points={quad(top - 0.1, top + 0.45, h.z0, h.z1, 0.35)} fill={mix(h.tint, '#D8D0F0', 0.32)} />);
	items.push(<polygon key="roof" points={pts([project(x - h.side * 0.35, top + 0.45, h.z0), project(x - h.side * 0.35, top + 0.45, h.z1), project(x + h.side * 1.6, top + 3.4, h.z1), project(x + h.side * 1.6, top + 3.4, h.z0)])} fill="#1C1A36" />);
	// Dachgauben
	for (let c = 0; c < Math.max(1, Math.floor(len / 4.5)); c++) {
		const zc = h.z0 + (c + 0.5) * (len / Math.max(1, Math.floor(len / 4.5)));
		items.push(<polygon key={`gb${c}`} points={pts([project(x + h.side * 0.5, top + 1.1, zc - 0.5), project(x + h.side * 0.5, top + 1.1, zc + 0.5), project(x + h.side * 0.5, top + 2.3, zc + 0.5), project(x + h.side * 0.5, top + 2.3, zc - 0.5)])} fill={lit(9, c) ? withAlpha('#FFC983', 0.75 * flick(9, c)) : '#2A2C55'} />);
	}
	// Obergeschoss-Fenster mit Verdachungen
	for (let f = 1; f < h.floors; f++) {
		const y0 = GF + (f - 1) * FH + 0.75;
		const y1 = y0 + (f === 1 ? 2.25 : 2.0);
		for (let c = 0; c < cols; c++) {
			const zc = h.z0 + (c + 0.5) * (len / cols);
			const on = lit(f, c);
			items.push(<polygon key={`w${f}-${c}`} points={quad(y0, y1, zc - winW / 2, zc + winW / 2, 0.05)} fill={on ? withAlpha(mix('#FFB868', '#FFE2B0', random(`${h.seed}-c-${f}-${c}`)), 0.92 * flick(f, c)) : '#1B2150'} />);
			// Fensterkreuz
			items.push(<polygon key={`wk${f}-${c}`} points={quad(y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.62 + 0.08, zc - winW / 2, zc + winW / 2, 0.06)} fill={withAlpha('#0A0C22', 0.6)} />);
			// Verdachung (Beletage mit Dreiecksgiebel)
			if (f === 1) {
				items.push(<polygon key={`p${f}-${c}`} points={pts([project(x - h.side * 0.12, y1 + 0.15, zc - winW * 0.7), project(x - h.side * 0.12, y1 + 0.15, zc + winW * 0.7), project(x - h.side * 0.12, y1 + 0.65, zc)])} fill={mix(h.tint, '#D8D0F0', 0.3)} />);
			} else {
				items.push(<polygon key={`p${f}-${c}`} points={quad(y1 + 0.1, y1 + 0.28, zc - winW * 0.65, zc + winW * 0.65, 0.1)} fill={mix(h.tint, '#D8D0F0', 0.26)} />);
			}
			// Balkon im 2. OG
			if (f === 2 && c === Math.floor(cols / 2) && h.bay) {
				items.push(<polygon key={`bk${c}`} points={pts([project(x, y0 - 0.1, zc - 1.1), project(x, y0 - 0.1, zc + 1.1), project(x - h.side * 0.9, y0 - 0.1, zc + 1.1), project(x - h.side * 0.9, y0 - 0.1, zc - 1.1)])} fill="#2A2850" />);
				items.push(<polygon key={`bg${c}`} points={quad(y0 - 0.1, y0 + 0.9, zc - 1.1, zc + 1.1, 0.9)} fill="none" stroke={withAlpha('#C9C2E6', 0.55)} strokeWidth={lineW(0.05)} />);
			}
		}
	}
	// Erdgeschoss
	const sx0 = h.z0 + len * 0.12;
	const sx1 = h.z1 - len * 0.12;
	if (h.ground === 'cafe' || h.ground === 'shop') {
		const warm = h.ground === 'cafe' ? '#FFB45E' : '#9FD0FF';
		items.push(<polygon key="sw" points={quad(0.85, 3.3, sx0, sx1, 0.04)} fill={withAlpha(warm, h.target ? 0.55 : 0.42)} />);
		items.push(<polygon key="swi" points={quad(0.95, 3.2, sx0 + 0.2, sx1 - 0.2, 0.05)} fill={`url(#${id}-glass)`} opacity={0.7} />);
		// Markise (ohne Schrift)
		if (h.ground === 'cafe') {
			items.push(<polygon key="mk" points={pts([project(x - h.side * 0.05, 3.75, sx0 - 0.3), project(x - h.side * 0.05, 3.75, sx1 + 0.3), project(x - h.side * 1.5, 3.05, sx1 + 0.3), project(x - h.side * 1.5, 3.05, sx0 - 0.3)])} fill={h.target ? '#7A3C52' : mix('#6B3A4A', h.tint, 0.3)} />);
			items.push(<polygon key="mkv" points={pts([project(x - h.side * 1.5, 3.05, sx0 - 0.3), project(x - h.side * 1.5, 3.05, sx1 + 0.3), project(x - h.side * 1.5, 2.8, sx1 + 0.3), project(x - h.side * 1.5, 2.8, sx0 - 0.3)])} fill={h.target ? '#8E4A60' : '#5A3242'} />);
		}
	} else if (h.ground === 'door') {
		const zc = (h.z0 + h.z1) / 2;
		items.push(<polygon key="dr" points={quad(0.75, 3.4, zc - 0.8, zc + 0.8, 0.04)} fill="#231C3A" />);
		items.push(<polygon key="drl" points={quad(2.9, 3.35, zc - 0.7, zc + 0.7, 0.05)} fill={withAlpha('#FFD9A0', 0.45)} />);
	} else {
		items.push(<polygon key="dk" points={quad(0.85, 3.2, sx0, sx1, 0.04)} fill="#161A3E" />);
	}
	if (h.target && focus > 0) {
		const pulse = 0.65 + 0.35 * Math.sin(frame / 5);
		items.push(<polygon key="foc" points={quad(0, GF + 0.2, h.z0 + 0.2, h.z1 - 0.2, 0.2)} fill={withAlpha('#FFB547', 0.12 * focus)} stroke={withAlpha('#FFB547', focus * pulse)} strokeWidth={lineW(0.16)} strokeDasharray={`${lineW(0.6)} ${lineW(0.35)}`} />);
	}
	return <g>{items}</g>;
};

export type NordendStreetProps = {dolly?: number; pan?: number; focus?: number; warm?: number; seed?: string};

/** Nordend-Gründerzeitstraße bei Nacht (Zentralperspektive). `focus` hebt das symbolische Zielgebäude hervor (gestrichelter Rahmen). */
export const NordendStreet: React.FC<NordendStreetProps> = ({dolly = 0, pan = 0, focus = 0, warm = 0.6, seed = 'nd'}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('nordend');
	const houses = useMemo(buildNordend, []);
	const project = nordendProject(dolly, pan);
	const visible = houses.filter((h) => h.z1 > dolly + 0.8).sort((a, b) => b.z0 - a.z0);
	const trees = [-1, 1].flatMap((side) => new Array(11).fill(true).map((_, k) => ({side, z: 7 + k * 13 + (side > 0 ? 6.5 : 0)})));
	const lamps = [-1, 1].flatMap((side) => new Array(9).fill(true).map((_, k) => ({side, z: 12 + k * 16 + (side > 0 ? 8 : 0)})));
	type Item = {z: number; node: React.ReactNode};
	const depth: Item[] = [];
	for (const t of trees) {
		const zz = t.z - dolly;
		if (zz < 1.4) continue;
		const tx = t.side * (HALF - 1.6);
		const [bx, by] = project(tx, 0, t.z);
		const [, ty] = project(tx, 3.6, t.z);
		const r = (F * 2.6) / zz;
		const [cx, cy] = project(tx, 5.6, t.z);
		const sway = Math.sin(frame / 40 + t.z) * r * 0.03;
		depth.push({
			z: t.z,
			node: (
				<g key={`t${t.side}-${t.z}`} opacity={Math.min(1, Math.max(0, (zz - 3) / 6))}>
					<line x1={bx} y1={by} x2={bx} y2={ty} stroke="#151225" strokeWidth={Math.max(1.4, (F * 0.3) / zz)} />
					<ellipse cx={cx + sway} cy={cy} rx={r} ry={r * 0.85} fill={`url(#${id}-canopy)`} />
					<ellipse cx={cx - r * 0.3 + sway} cy={cy - r * 0.25} rx={r * 0.5} ry={r * 0.38} fill="#4C6E8A" opacity={0.28} />
				</g>
			),
		});
	}
	for (const l of lamps) {
		const zz = l.z - dolly;
		if (zz < 1.4) continue;
		const lx = l.side * (HALF - 0.9);
		const [bx, by] = project(lx, 0, l.z);
		const [tx, ty] = project(lx, 5.2, l.z);
		const r = (F * 2.2) / zz;
		depth.push({
			z: l.z - 0.1,
			node: (
				<g key={`l${l.side}-${l.z}`}>
					<circle cx={tx} cy={ty} r={r * 1.7} fill={`url(#${id}-lamp)`} />
					<line x1={bx} y1={by} x2={tx} y2={ty} stroke="#0A0B14" strokeWidth={Math.max(1, (F * 0.12) / zz)} />
					<circle cx={tx} cy={ty} r={Math.max(1.5, (F * 0.2) / zz)} fill="#FFE7B8" />
				</g>
			),
		});
	}
	depth.sort((a, b) => b.z - a.z);
	const [vx] = project(0, 0, 500);
	const far = 150;
	const road = pts([project(-HALF, 0, dolly + 0.7), project(HALF, 0, dolly + 0.7), project(HALF, 0, far), project(-HALF, 0, far)]);
	const walkL = pts([project(-HALF, 0.02, dolly + 0.7), project(-HALF + 2.6, 0.02, dolly + 0.7), project(-HALF + 2.6, 0.02, far), project(-HALF, 0.02, far)]);
	const walkR = pts([project(HALF - 2.6, 0.02, dolly + 0.7), project(HALF, 0.02, dolly + 0.7), project(HALF, 0.02, far), project(HALF - 2.6, 0.02, far)]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#05071A'}}>
			<svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#04061A" />
						<stop offset="0.62" stopColor="#151B4A" />
						<stop offset="1" stopColor="#3B2C62" />
					</linearGradient>
					<linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#35324F" />
						<stop offset="0.45" stopColor="#23223A" />
						<stop offset="1" stopColor="#12122A" />
					</linearGradient>
					<radialGradient id={`${id}-lamp`}>
						<stop offset="0" stopColor="#FFD48A" stopOpacity={0.5 * (0.6 + warm * 0.6)} />
						<stop offset="1" stopColor="#FFD48A" stopOpacity={0} />
					</radialGradient>
					<radialGradient id={`${id}-canopy`} cx="0.45" cy="0.4">
						<stop offset="0" stopColor="#2E4E5E" />
						<stop offset="1" stopColor="#141E30" />
					</radialGradient>
					<linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
						<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.25} />
						<stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} />
						<stop offset="1" stopColor="#FFFFFF" stopOpacity={0.12} />
					</linearGradient>
					<linearGradient id={`${id}-shade-l`} x1="0" y1="0" x2="1" y2="0">
						<stop offset="0" stopColor="#000" stopOpacity={0} />
						<stop offset="1" stopColor="#000" stopOpacity={0.5} />
					</linearGradient>
					<linearGradient id={`${id}-shade-r`} x1="1" y1="0" x2="0" y2="0">
						<stop offset="0" stopColor="#000" stopOpacity={0} />
						<stop offset="1" stopColor="#000" stopOpacity={0.5} />
					</linearGradient>
				</defs>
				<rect x={0} y={0} width={W} height={HORIZON} fill={`url(#${id}-sky)`} />
				{/* ferne Hochhaus-Silhouette in Blickrichtung Innenstadt (symbolisch) */}
				<g opacity={0.75}>
					{[[-46, 26, 16], [-20, 34, 12], [-4, 46, 14], [14, 30, 12], [34, 40, 14], [56, 22, 12]].map(([ox, hh, ww], i) => {
						const bx = vx + ox * 2.2;
						const hpx = hh * 2.4;
						return (
							<g key={i}>
								<rect x={bx - ww} y={HORIZON - 40 - hpx} width={ww * 2} height={hpx + 40} fill="#1A1F4E" />
								{new Array(Math.floor(hpx / 9)).fill(0).map((_, k) => (random(`${seed}-sk-${i}-${k}`) > 0.55 ? <rect key={k} x={bx - ww + 3} y={HORIZON - 34 - hpx + k * 9} width={ww * 2 - 6} height={2} fill="#FFD9A0" opacity={0.35} /> : null))}
							</g>
						);
					})}
				</g>
				<rect x={0} y={HORIZON} width={W} height={1920 - HORIZON} fill={`url(#${id}-ground)`} />
				<polygon points={road} fill="#1C1B32" />
				<polygon points={walkL} fill="#2C2944" />
				<polygon points={walkR} fill="#2C2944" />
				{/* Mittellinie + Pflasterfugen */}
				{new Array(26).fill(0).map((_, k) => {
					const z = Math.floor(dolly / 6) * 6 + 2 + k * 6;
					if (z - dolly < 0.8) return null;
					return <polygon key={k} points={pts([project(-0.08, 0.01, z), project(0.08, 0.01, z), project(0.08, 0.01, z + 2.4), project(-0.08, 0.01, z + 2.4)])} fill={withAlpha('#E6E0FF', 0.35)} />;
				})}
				{/* Lichtpfützen der Laternen */}
				{lamps.map((l) => {
					const zz = l.z - dolly;
					if (zz < 1.4) return null;
					const [px, py] = project(l.side * (HALF - 2), 0, l.z);
					return <ellipse key={`pool${l.side}-${l.z}`} cx={px} cy={py} rx={(F * 3.6) / zz} ry={(F * 1.1) / zz} fill="#FFC27A" opacity={0.12 * (0.6 + warm)} />;
				})}
				{visible.map((h) => (
					<HouseFace key={h.seed} h={h} project={project} frame={frame} focus={focus} id={id} />
				))}
				{depth.map((d) => d.node)}
			</svg>
		</AbsoluteFill>
	);
};

/** Bildschirmposition des symbolischen Zielgebäudes (Erdgeschoss-Mitte) für 2D-Beschriftungen über der Straße. */
export const nordendTargetPoint = (dolly: number, pan: number, y = GF + 1): Vec => nordendProject(dolly, pan)(NORDEND_TARGET.side * HALF, y, (NORDEND_TARGET.z0 + NORDEND_TARGET.z1) / 2);

/* ------------------------------------------------------------------ Abstrahierte Gastronomie-Front (frontal) */

/**
 * Frontalansicht eines Gründerzeit-Erdgeschosses mit Gastronomie: Naturstein-Sockel, große Schaufensterscheibe, Tür, Markise ohne Schrift,
 * Stuck und zwei Obergeschoss-Fenster. `pane`/`sockel` (0–1) zeichnen gestrichelte Hervorhebungen (Sachschaden laut Polizei) – keine Trümmer,
 * keine Explosion. Als ILLUSTRATION zu kennzeichnen; kein Nachbau eines realen Lokals.
 */
export const LokalFront: React.FC<{width: number; pane?: number; sockel?: number; glow?: number}> = ({width, pane = 0, sockel = 0, glow = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('lokal');
	const H = width * 0.86;
	const s = width / 600;
	const pulse = 0.7 + 0.3 * Math.sin(frame / 5);
	const AMBER = '#FFB547';
	return (
		<svg width={width} height={H} viewBox="0 0 600 516" style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#5A5482" />
					<stop offset="1" stopColor="#3E3A62" />
				</linearGradient>
				<linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#FFC77A', 0.5 + 0.25 * glow)} />
					<stop offset="1" stopColor={withAlpha('#FF9E4F', 0.35 + 0.2 * glow)} />
				</linearGradient>
				<linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.28} />
					<stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0.12} />
				</linearGradient>
			</defs>
			{/* Obergeschoss mit Stuck */}
			<rect x={0} y={0} width={600} height={516} rx={6} fill={`url(#${id}-wall)`} />
			{[80, 260, 440].map((x, i) => (
				<g key={i}>
					<rect x={x} y={34} width={80} height={110} rx={4} fill={i === 1 ? withAlpha('#FFD08A', 0.8) : '#232657'} />
					<rect x={x} y={34 + 66} width={80} height={5} fill={withAlpha('#0A0C22', 0.6)} />
					<polygon points={`${x - 12},30 ${x + 92},30 ${x + 40},6`} fill="#8C86B8" />
				</g>
			))}
			<rect x={0} y={160} width={600} height={16} fill="#8C86B8" />
			<rect x={0} y={176} width={600} height={6} fill={withAlpha('#0A0C22', 0.4)} />
			{/* Markise (ohne Schrift) */}
			<polygon points="40,196 560,196 586,256 14,256" fill="#7A3C52" />
			{new Array(9).fill(0).map((_, i) => (
				<polygon key={i} points={`${40 + i * 58},196 ${69 + i * 58},196 ${14 + i * 63.6 + 31.8},256 ${14 + i * 63.6},256`} fill={withAlpha('#FFFFFF', 0.07)} />
			))}
			<rect x={14} y={256} width={572} height={14} fill="#8E4A60" />
			{/* Schaufenster + Tür */}
			<rect x={44} y={282} width={360} height={170} rx={4} fill={`url(#${id}-win)`} />
			<rect x={44} y={282} width={360} height={170} rx={4} fill={`url(#${id}-glass)`} />
			{/* angedeutete Innenraum-Silhouetten: Tischchen + Lampen (keine Personen) */}
			{[110, 220, 330].map((x) => (
				<g key={x} opacity={0.5}>
					<rect x={x - 24} y={410} width={48} height={6} fill="#3A2440" />
					<rect x={x - 3} y={416} width={6} height={30} fill="#3A2440" />
					<line x1={x} y1={282} x2={x} y2={318} stroke="#3A2440" strokeWidth={2} />
					<circle cx={x} cy={324} r={8} fill="#FFE2B0" opacity={0.85} />
				</g>
			))}
			<rect x={430} y={282} width={120} height={186} rx={4} fill="#2A2246" />
			<rect x={444} y={296} width={92} height={90} rx={3} fill={withAlpha('#FFC77A', 0.35)} />
			<circle cx={528} cy={384} r={5} fill="#D8D0F0" />
			{/* Wandlampe */}
			<circle cx={418} cy={300} r={22} fill={withAlpha('#FFD48A', 0.25 + 0.1 * Math.sin(frame / 12))} />
			<rect x={413} y={292} width={10} height={14} rx={3} fill="#FFE2B0" />
			{/* Naturstein-Sockel */}
			<rect x={0} y={452} width={600} height={64} fill="#3A3354" />
			{new Array(8).fill(0).map((_, i) => (
				<rect key={i} x={i * 75 + 2} y={456 + (i % 2) * 2} width={71} height={26} rx={2} fill="#4A4266" />
			))}
			{new Array(8).fill(0).map((_, i) => (
				<rect key={`b${i}`} x={i * 75 + 38} y={486} width={71} height={26} rx={2} fill="#453D60" />
			))}
			{/* Markierungen Sachschaden (laut Polizei) */}
			{pane > 0 ? <rect x={36} y={274} width={376} height={186} rx={8} fill={withAlpha(AMBER, 0.1 * pane)} stroke={AMBER} strokeOpacity={pane * pulse} strokeWidth={6 / s + 2} strokeDasharray="22 12" /> : null}
			{sockel > 0 ? <rect x={-6} y={446} width={612} height={76} rx={8} fill={withAlpha(AMBER, 0.1 * sockel)} stroke={AMBER} strokeOpacity={sockel * pulse} strokeWidth={6 / s + 2} strokeDasharray="22 12" /> : null}
		</svg>
	);
};
