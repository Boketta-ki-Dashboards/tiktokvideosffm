import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE_IN_OUT, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {COLORS, FONTS} from '../../../theme/tokens';
import {barHeight, GRID, gridAssign, gridCell, type TrendPoint, trendPoints} from './stats-geometry';

/**
 * Wiederverwendbare Statistik-Bausteine (ab #28 „Frankfurts Jugend 2002 vs. 2026“):
 * - `PersonGrid100`: 10 × 10 stilisierte Personen (1 Symbol = 1 %), Gruppen leuchten nacheinander auf – keine echten Personen.
 * - `CompareBars3D`: 2- oder 3-Punkt-Vergleich als räumliche Säulen auf IDENTISCHER Skala (gemeinsames Maximum, Skalenstriche).
 * - `TrendLine`: Zeitreihe nur mit echten Messpunkten (gerade Verbindungen, keine Glättung/Prognose), Werte an jedem Punkt.
 * Zahlen laufen vom Erscheinen bis zum Wert (kein stehendes „0“). Alle Animationen über `useCurrentFrame()`.
 */

const de = (n: number, digits = 0) => n.toLocaleString('de-DE', {minimumFractionDigits: digits, maximumFractionDigits: digits});

/* ------------------------------------------------------------------ 100-Personen-Raster */

export type GridGroup = {count: number; color: string; from: number};

const PersonPath: React.FC<{x: number; y: number; s: number; fill: string; opacity?: number}> = ({x, y, s, fill, opacity = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s / 100})`} opacity={opacity}>
		<circle cx={50} cy={24} r={17} fill={fill} />
		<path d="M 20 96 C 20 62 32 48 50 48 C 68 48 80 62 80 96 Z" fill={fill} />
	</g>
);

export const PersonGrid100: React.FC<{
	groups: GridGroup[];
	cell?: number;
	baseColor?: string;
	/** Frames zwischen zwei aufleuchtenden Personen einer Gruppe. */
	stagger?: number;
	/** Erscheinen des (grauen) Rasters. */
	at?: number;
}> = ({groups, cell = 64, baseColor = '#FFFFFF', stagger = 0.6, at = 0}) => {
	const frame = useCurrentFrame();
	const assign = gridAssign(groups.map((g) => g.count));
	const startOf = groups.map((_, g) => groups.slice(0, g).reduce((s, x) => s + x.count, 0));
	const size = cell * GRID.cols;
	const glowId = useSvgId('grid-glow');
	return (
		<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{overflow: 'visible'}}>
			<defs>
				<filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation={4} />
				</filter>
			</defs>
			{assign.map((g, i) => {
				const {col, row} = gridCell(i);
				const appear = interpolate(frame, [at + (col + row) * 0.5, at + (col + row) * 0.5 + 8], [0, 1], clamp);
				const x = col * cell + cell * 0.12;
				const y = row * cell + cell * 0.08 + (1 - appear) * 10;
				if (g < 0) return <PersonPath key={i} x={x} y={y} s={cell * 0.76} fill={withAlpha(baseColor, 0.2)} opacity={appear} />;
				const grp = groups[g];
				const k = i - startOf[g];
				const lit = interpolate(frame, [grp.from + k * stagger, grp.from + k * stagger + 6], [0, 1], {...clamp, easing: EASE_OUT});
				return (
					<g key={i} opacity={appear}>
						<PersonPath x={x} y={y} s={cell * 0.76} fill={withAlpha(baseColor, 0.2)} />
						{lit > 0 ? (
							<g opacity={lit}>
								<g filter={`url(#${glowId})`} opacity={0.7}>
									<PersonPath x={x} y={y} s={cell * 0.76} fill={grp.color} />
								</g>
								<PersonPath x={x} y={y - (1 - lit) * 8} s={cell * 0.76} fill={grp.color} />
							</g>
						) : null}
					</g>
				);
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ 3D-Säulen (2-/3-Punkt-Vergleich) */

export type BarItem = {key: string; label: string; value: number; color: string; from: number; sub?: string};

export const CompareBars3D: React.FC<{
	items: BarItem[];
	/** Gemeinsames Maximum der Skala (Standard 100 %). */
	max?: number;
	/** Pixelhöhe für `max`. */
	height?: number;
	barWidth?: number;
	gap?: number;
	depth?: number;
	suffix?: string;
	ticks?: number[];
	valueSize?: number;
	labelSize?: number;
	/** Frames für das Wachsen einer Säule. */
	grow?: number;
	/**
	 * Optional: ab diesem Frame sind Skala, leere Stellflächen und Jahreslabels schon sichtbar (kein leerer Szenenanfang);
	 * Säule und Wert erscheinen weiterhin erst bei `from` des jeweiligen Eintrags. Ohne Angabe wie bisher.
	 */
	ghostFrom?: number;
	/** Optional: perspektivische Bodenplatte unter den Säulen. */
	floor?: boolean;
}> = ({items, max = 100, height = 420, barWidth = 150, gap = 90, depth = 26, suffix = ' %', ticks = [0, 25, 50, 75, 100], valueSize = 64, labelSize = 30, grow = 20, ghostFrom, floor = false}) => {
	const frame = useCurrentFrame();
	const gradId = useSvgId('bar-front');
	const width = items.length * barWidth + (items.length - 1) * gap + depth + 80;
	const top = valueSize + 30;
	const base = top + height;
	const total = base + labelSize * 2.6;
	return (
		<svg width={width} height={total} viewBox={`0 0 ${width} ${total}`} style={{overflow: 'visible'}}>
			<defs>
				{items.map((it) => (
					<linearGradient key={it.key} id={`${gradId}-${it.key}`} x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stopColor={it.color} />
						<stop offset="0.55" stopColor={withAlpha(it.color, 0.92)} />
						<stop offset="1" stopColor={withAlpha(it.color, 0.75)} />
					</linearGradient>
				))}
			</defs>
			{floor ? <polygon points={`40,${base} ${width - 10},${base} ${width - 10 + depth * 0.6},${base - depth * 0.6} ${40 + depth * 0.6},${base - depth * 0.6}`} fill={withAlpha('#FFFFFF', 0.07)} /> : null}
			{/* gemeinsame Skala */}
			{ticks.map((t) => {
				const y = base - barHeight(t, max, height);
				return (
					<g key={t}>
						<line x1={40} x2={width - 10} y1={y} y2={y} stroke={withAlpha('#FFFFFF', t === 0 ? 0.5 : 0.13)} strokeWidth={t === 0 ? 3 : 2} strokeDasharray={t === 0 ? undefined : '6 8'} />
						<text x={30} y={y + 7} textAnchor="end" fontFamily={FONTS.body} fontWeight={700} fontSize={20} fill={withAlpha('#FFFFFF', 0.55)}>
							{t}
						</text>
					</g>
				);
			})}
			{items.map((it, i) => {
				const x = 60 + i * (barWidth + gap);
				const g = interpolate(frame, [it.from, it.from + grow], [0, 1], {...clamp, easing: EASE_IN_OUT});
				const appear = interpolate(frame, [it.from - 2, it.from + 4], [0, 1], clamp);
				const h = Math.max(2, barHeight(it.value, max, height) * g);
				const y = base - h;
				const shown = Math.max(1, Math.round(it.value * g));
				const labelOpacity = ghostFrom === undefined ? appear : interpolate(frame, [ghostFrom, ghostFrom + 8], [0, 1], clamp);
				return (
					<g key={it.key}>
						{ghostFrom !== undefined ? (
							<polygon points={`${x},${base} ${x + depth},${base - depth * 0.6} ${x + barWidth + depth},${base - depth * 0.6} ${x + barWidth},${base}`} opacity={labelOpacity * (1 - appear * 0.6)} fill={withAlpha(it.color, 0.22)} stroke={withAlpha(it.color, 0.7)} strokeWidth={2} strokeDasharray="6 6" />
						) : null}
						<g opacity={labelOpacity}>
							<text x={x + barWidth / 2} y={base + labelSize + 12} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={labelSize} fill={it.color}>
								{it.label}
							</text>
							{it.sub ? (
								<text x={x + barWidth / 2} y={base + labelSize * 2 + 16} textAnchor="middle" fontFamily={FONTS.body} fontWeight={700} fontSize={labelSize * 0.66} fill={withAlpha('#FFFFFF', 0.7)}>
									{it.sub}
								</text>
							) : null}
						</g>
						<g opacity={appear}>
						<rect x={x} y={y} width={barWidth} height={h} fill={`url(#${gradId}-${it.key})`} />
						<polygon points={`${x + barWidth},${y} ${x + barWidth + depth},${y - depth * 0.6} ${x + barWidth + depth},${base - depth * 0.6} ${x + barWidth},${base}`} fill={withAlpha('#000000', 0.35)} />
						<polygon points={`${x + barWidth},${y} ${x + barWidth + depth},${y - depth * 0.6} ${x + barWidth + depth},${base - depth * 0.6} ${x + barWidth},${base}`} fill={withAlpha(it.color, 0.45)} />
						<polygon points={`${x},${y} ${x + depth},${y - depth * 0.6} ${x + barWidth + depth},${y - depth * 0.6} ${x + barWidth},${y}`} fill={withAlpha('#FFFFFF', 0.55)} />
						<polygon points={`${x},${y} ${x + depth},${y - depth * 0.6} ${x + barWidth + depth},${y - depth * 0.6} ${x + barWidth},${y}`} fill={withAlpha(it.color, 0.5)} />
						<rect x={x + 8} y={y + 8} width={10} height={Math.max(0, h - 16)} rx={5} fill={withAlpha('#FFFFFF', 0.22)} />
						<text x={x + barWidth / 2 + depth / 2} y={y - depth * 0.6 - 16} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={valueSize} fill={COLORS.text} style={{fontVariantNumeric: 'tabular-nums'}} stroke="rgba(0,0,0,0.55)" strokeWidth={6} paintOrder="stroke">
							{`${de(shown)}${suffix}`}
						</text>
						</g>
					</g>
				);
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ Zeitreihe */

export const TrendLine: React.FC<{
	points: TrendPoint[];
	min: number;
	max: number;
	width: number;
	height: number;
	color: string;
	/** Beginn des Zeichnens und Dauer in Frames. */
	from: number;
	draw?: number;
	/** hervorgehobene Punkte (Labels). */
	highlight?: string[];
	suffix?: string;
	labelSize?: number;
}> = ({points, min, max, width, height, color, from, draw = 30, highlight = [], suffix = ' %', labelSize = 24}) => {
	const frame = useCurrentFrame();
	const pts = trendPoints(points, width, height, min, max);
	const progress = interpolate(frame, [from, from + draw], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const segs = pts.length - 1;
	const reach = progress * segs;
	const visibleUntil = Math.floor(reach);
	const partial = reach - visibleUntil;
	const path: string[] = [];
	pts.forEach((p, i) => {
		if (i <= visibleUntil) path.push(`${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`);
	});
	if (visibleUntil < segs && visibleUntil >= 0) {
		const a = pts[visibleUntil];
		const b = pts[visibleUntil + 1];
		path.push(`L ${a.x + (b.x - a.x) * partial} ${a.y + (b.y - a.y) * partial}`);
	}
	return (
		<svg width={width} height={height + labelSize * 2.4} viewBox={`0 0 ${width} ${height + labelSize * 2.4}`} style={{overflow: 'visible'}}>
			<line x1={-20} x2={width + 20} y1={height} y2={height} stroke={withAlpha('#FFFFFF', 0.45)} strokeWidth={3} />
			<path d={path.join(' ')} fill="none" stroke={withAlpha(color, 0.35)} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
			<path d={path.join(' ')} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
			{pts.map((p, i) => {
				const shown = interpolate(reach, [i - 0.15, i + 0.05], [0, 1], clamp);
				const hi = highlight.includes(p.label);
				return (
					<g key={p.label} opacity={Math.max(0.0001, shown)}>
						<line x1={p.x} x2={p.x} y1={p.y + 12} y2={height} stroke={withAlpha('#FFFFFF', 0.14)} strokeWidth={2} strokeDasharray="4 6" />
						<circle cx={p.x} cy={p.y} r={hi ? 15 : 10} fill={hi ? color : COLORS.night} stroke={color} strokeWidth={4} />
						<text x={p.x} y={p.y - (hi ? 30 : 24)} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={hi ? labelSize * 1.55 : labelSize * 1.1} fill={hi ? COLORS.text : withAlpha('#FFFFFF', 0.8)} stroke="rgba(0,0,0,0.6)" strokeWidth={5} paintOrder="stroke">
							{`${de(p.value)}${suffix}`}
						</text>
						<text x={p.x} y={height + labelSize + 12} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={labelSize * 0.86} fill={hi ? color : withAlpha('#FFFFFF', 0.7)}>
							{p.label}
						</text>
					</g>
				);
			})}
		</svg>
	);
};
