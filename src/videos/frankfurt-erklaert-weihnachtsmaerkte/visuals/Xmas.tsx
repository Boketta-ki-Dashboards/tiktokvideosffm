import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {FONTS} from '../../../theme/tokens';

/**
 * Christmas Edition (#21) – gemeinsame Bausteine im Serienstil (eigene Vektorgrafik, keine Fotos, keine Logos):
 * stilisierter Stern (an Weihnachtssterne angelehnt, KEINE Nachbildung eines bestimmten Produkts), Lichtpunkte, Marktbude,
 * geschmückte Fichte, anonyme Besuchersilhouetten, dezente Winterpartikel (kein liegender Schnee – Schneefall ist nicht belegt).
 * Alle Animationen frame-basiert und deterministisch (`random(seed)`).
 */

export const XC = {
	gold: '#FFD27A',
	goldDeep: '#FFB547',
	warm: '#FFF1CF',
	pine: '#1E6B4C',
	pineDark: '#0E3A2B',
	pineLight: '#2F8A5F',
	red: '#E0485A',
	redDeep: '#A8283A',
	wood: '#6B3E26',
	woodDark: '#43261A',
	night: '#070A22',
	sky1: '#0A0D2C',
	sky2: '#1A1F55',
	sky3: '#3A2A5E',
	window: '#FFC66B',
} as const;

/* ------------------------------------------------------------------ Stern */

/** Stilisierter Weihnachtsstern (8 Zacken, facettiert, warmes LED-Leuchten). `on` 0–1 = Einschalten, `twinkle` leichtes Funkeln. */
export const XStar: React.FC<{size: number; on?: number; seed?: string; glow?: number}> = ({size, on = 1, seed = 's', glow = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('xs');
	const tw = 0.85 + 0.15 * Math.sin(frame / 7 + random(seed) * 6.28);
	const pts: React.ReactNode[] = [];
	for (let i = 0; i < 8; i++) {
		const long = i % 2 === 0;
		const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
		const r = long ? 46 : 30;
		const w = long ? 0.36 : 0.42;
		const tip = [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
		const l = [50 + Math.cos(a - w) * 11, 50 + Math.sin(a - w) * 11];
		const rr = [50 + Math.cos(a + w) * 11, 50 + Math.sin(a + w) * 11];
		pts.push(<path key={`a${i}`} d={`M50 50 L${l[0]} ${l[1]} L${tip[0]} ${tip[1]} Z`} fill={`url(#${id}-a)`} />);
		pts.push(<path key={`b${i}`} d={`M50 50 L${rr[0]} ${rr[1]} L${tip[0]} ${tip[1]} Z`} fill={`url(#${id}-b)`} />);
	}
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', opacity: 0.25 + 0.75 * on}}>
			<defs>
				<radialGradient id={`${id}-g`}>
					<stop offset="0%" stopColor={XC.warm} stopOpacity={0.85 * on * glow * tw} />
					<stop offset="35%" stopColor={XC.gold} stopOpacity={0.4 * on * glow * tw} />
					<stop offset="100%" stopColor={XC.goldDeep} stopOpacity={0} />
				</radialGradient>
				<linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor={on > 0.5 ? '#FFFBEF' : '#8E8A80'} />
					<stop offset="100%" stopColor={on > 0.5 ? XC.gold : '#6A665E'} />
				</linearGradient>
				<linearGradient id={`${id}-b`} x1="1" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor={on > 0.5 ? XC.gold : '#5E5A52'} />
					<stop offset="100%" stopColor={on > 0.5 ? '#E89A2C' : '#45423C'} />
				</linearGradient>
			</defs>
			<circle cx={50} cy={50} r={95} fill={`url(#${id}-g)`} />
			{pts}
			<circle cx={50} cy={50} r={6} fill="#FFFFFF" opacity={0.6 + 0.4 * on * tw} />
		</svg>
	);
};

/** Weicher Lichtpunkt (Lichterkette, Fenster, Reflexion). */
export const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = XC.gold, o = 1}) => (
	<div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, ${withAlpha(color, 0.75 * o)} 0%, ${withAlpha(color, 0.25 * o)} 35%, ${withAlpha(color, 0)} 70%)`}} />
);

/* ------------------------------------------------------------------ Winterpartikel (stilisiert, kein Schneefall behauptet) */

export const WinterParticles: React.FC<{n?: number; seed?: string; width?: number; height?: number; opacity?: number; speed?: number}> = ({n = 60, seed = 'wp', width = 1080, height = 1920, opacity = 0.5, speed = 1}) => {
	const frame = useCurrentFrame();
	return (
		<svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
			{new Array(n).fill(0).map((_, i) => {
				const r = 1.2 + random(`${seed}-r-${i}`) * 2.6;
				const v = (0.4 + random(`${seed}-v-${i}`) * 0.9) * speed;
				const x0 = random(`${seed}-x-${i}`) * width;
				const y = (random(`${seed}-y-${i}`) * height + frame * v * 1.4) % height;
				const x = x0 + Math.sin(frame / 30 + i) * 12;
				return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={opacity * (0.35 + 0.65 * random(`${seed}-o-${i}`))} />;
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ Lichterkette (Bogen) */

export const LightString: React.FC<{x1: number; y1: number; x2: number; y2: number; sag?: number; n?: number; seed?: string; on?: number; color?: string}> = ({x1, y1, x2, y2, sag = 30, n = 14, seed = 'ls', on = 1, color = XC.gold}) => {
	const frame = useCurrentFrame();
	const items: React.ReactNode[] = [];
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2 + sag;
	for (let i = 0; i <= n; i++) {
		const t = i / n;
		const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
		const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
		const tw = 0.6 + 0.4 * Math.sin(frame / 6 + random(`${seed}-${i}`) * 6.28);
		const show = Math.max(0, Math.min(1, on * (n + 1) - i));
		items.push(
			<g key={i} opacity={show}>
				<circle cx={x} cy={y + 3} r={9} fill={withAlpha(color, 0.18 * tw)} />
				<circle cx={x} cy={y + 3} r={3.2} fill={i % 5 === 2 ? XC.warm : color} opacity={0.65 + 0.35 * tw} />
			</g>,
		);
	}
	return (
		<g>
			<path d={`M${x1} ${y1} Q${mx} ${my + sag} ${x2} ${y2}`} fill="none" stroke="#1C1A2C" strokeWidth={1.6} opacity={0.8} />
			{items}
		</g>
	);
};

/* ------------------------------------------------------------------ Marktbude */

/** Hölzerne Weihnachtsmarktbude (Frontansicht) mit Tannengirlande, Lichtern und warm beleuchteter Theke. SVG-Gruppe bei (x, y = Boden). */
export const Booth: React.FC<{x: number; y: number; w: number; roof?: string; seed?: string; lit?: number; goods?: 'deco' | 'craft' | 'sweets'}> = ({x, y, w, roof = XC.redDeep, seed = 'b', lit = 1, goods = 'deco'}) => {
	const h = w * 0.78;
	const frame = useCurrentFrame();
	const rh = w * 0.26;
	const top = y - h;
	const goodsColors = goods === 'sweets' ? ['#F4A261', '#E76F51', '#FFD166'] : goods === 'craft' ? ['#C9A27E', '#8FB8DE', '#E9C46A'] : [XC.red, XC.gold, '#7FD1AE'];
	return (
		<g>
			{/* Rückwand + Seiten */}
			<rect x={x + w * 0.04} y={top + rh * 0.6} width={w * 0.92} height={h - rh * 0.6} fill={XC.woodDark} />
			{/* Innenlicht */}
			<rect x={x + w * 0.1} y={top + rh} width={w * 0.8} height={h * 0.42} fill={withAlpha('#FFB45C', 0.55 * lit)} />
			{/* Ware */}
			{new Array(7).fill(0).map((_, i) => (
				<circle key={i} cx={x + w * (0.18 + i * 0.105)} cy={top + rh + h * 0.3 - (i % 2) * 6} r={w * 0.035} fill={goodsColors[i % 3]} opacity={0.9} />
			))}
			{/* Theke */}
			<rect x={x} y={top + rh + h * 0.42} width={w} height={h * 0.08} fill="#8A5634" />
			<rect x={x + w * 0.04} y={top + rh + h * 0.5} width={w * 0.92} height={h - rh - h * 0.5} fill={XC.wood} />
			{[0.25, 0.5, 0.75].map((f) => (
				<line key={f} x1={x + w * f} y1={top + rh + h * 0.5} x2={x + w * f} y2={y} stroke={XC.woodDark} strokeWidth={1.4} />
			))}
			{/* Dach */}
			<path d={`M${x - w * 0.08} ${top + rh} L${x + w / 2} ${top} L${x + w * 1.08} ${top + rh} Z`} fill={roof} />
			<path d={`M${x - w * 0.08} ${top + rh} L${x + w * 1.08} ${top + rh} L${x + w * 1.04} ${top + rh + 7} L${x - w * 0.04} ${top + rh + 7} Z`} fill={withAlpha('#000000', 0.35)} />
			{/* Tannengirlande mit Lichtern */}
			<path d={`M${x - w * 0.04} ${top + rh + 4} Q${x + w / 2} ${top + rh + 20} ${x + w * 1.04} ${top + rh + 4}`} fill="none" stroke={XC.pine} strokeWidth={7} strokeLinecap="round" />
			{new Array(9).fill(0).map((_, i) => {
				const t = (i + 0.5) / 9;
				const gx = x - w * 0.04 + t * w * 1.08;
				const gy = top + rh + 4 + Math.sin(t * Math.PI) * 13;
				const tw = 0.55 + 0.45 * Math.sin(frame / 5 + random(`${seed}-${i}`) * 6.28);
				return <circle key={i} cx={gx} cy={gy} r={2.8} fill={i % 3 === 1 ? XC.red : XC.gold} opacity={(0.5 + 0.5 * tw) * lit} />;
			})}
			{/* Dachkante Licht */}
			<circle cx={x + w / 2} cy={top + rh * 0.45} r={4} fill={XC.warm} opacity={0.8 * lit} />
		</g>
	);
};

/* ------------------------------------------------------------------ Geschmückte Fichte */

/** Fichte mit großen goldenen und roten Kugeln und Lichtern (Baum „Nikolaus“: laut Oberbürgermeister goldene und rote Kugeln). SVG-Gruppe, Fuß bei (x, y). */
export const XTree: React.FC<{x: number; y: number; h: number; seed?: string; lit?: number; balls?: boolean}> = ({x, y, h, seed = 't', lit = 1, balls = true}) => {
	const frame = useCurrentFrame();
	const tiers = 9;
	const w = h * 0.46;
	const trunk = h * 0.05;
	const parts: React.ReactNode[] = [];
	for (let i = 0; i < tiers; i++) {
		const t0 = i / tiers;
		const yb = y - trunk - (h - trunk) * t0;
		const yt = y - trunk - (h - trunk) * Math.min(1, t0 + 1.7 / tiers);
		const half = (w / 2) * (1 - t0 * 0.92);
		parts.push(<path key={`t${i}`} d={`M${x - half} ${yb} Q${x} ${yb + h * 0.018} ${x + half} ${yb} L${x} ${yt} Z`} fill={i % 2 ? XC.pine : XC.pineLight} />);
		parts.push(<path key={`s${i}`} d={`M${x} ${yt} L${x + half} ${yb} Q${x + half * 0.5} ${yb + h * 0.01} ${x} ${yb + h * 0.004} Z`} fill={withAlpha('#000000', 0.22)} />);
	}
	const deco: React.ReactNode[] = [];
	if (balls) {
		for (let i = 0; i < 34; i++) {
			const ty = random(`${seed}-y-${i}`) * 0.86 + 0.04;
			const half = (w / 2) * (1 - ty * 0.92) * 0.82;
			const bx = x + (random(`${seed}-x-${i}`) * 2 - 1) * half;
			const by = y - trunk - (h - trunk) * ty;
			const c = i % 2 ? XC.red : XC.gold;
			deco.push(
				<g key={`b${i}`}>
					<circle cx={bx} cy={by} r={h * 0.012} fill={c} />
					<circle cx={bx - h * 0.004} cy={by - h * 0.004} r={h * 0.004} fill="#FFFFFF" opacity={0.7} />
				</g>,
			);
		}
	}
	for (let i = 0; i < 70; i++) {
		const ty = random(`${seed}-ly-${i}`) * 0.9 + 0.03;
		const half = (w / 2) * (1 - ty * 0.92) * 0.9;
		const lx = x + (random(`${seed}-lx-${i}`) * 2 - 1) * half;
		const ly = y - trunk - (h - trunk) * ty;
		const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 9 + i * 1.7));
		deco.push(<circle key={`l${i}`} cx={lx} cy={ly} r={h * 0.0055} fill={XC.warm} opacity={tw * lit} />);
		deco.push(<circle key={`lg${i}`} cx={lx} cy={ly} r={h * 0.016} fill={withAlpha(XC.gold, 0.12 * tw * lit)} />);
	}
	return (
		<g>
			<ellipse cx={x} cy={y - h * 0.4} rx={w * 0.9} ry={h * 0.55} fill={withAlpha(XC.gold, 0.08 * lit)} />
			<rect x={x - trunk * 0.5} y={y - trunk * 1.4} width={trunk} height={trunk * 1.4} fill={XC.woodDark} />
			{parts}
			{deco}
		</g>
	);
};

/* ------------------------------------------------------------------ Besucher (anonyme Silhouetten) */

export const Crowd: React.FC<{y: number; width: number; n?: number; seed?: string; scale?: number; rim?: string; x0?: number}> = ({y, width, n = 18, seed = 'c', scale = 1, rim = XC.gold, x0 = 0}) => {
	const frame = useCurrentFrame();
	const people: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const px = x0 + (i + random(`${seed}-x-${i}`) * 0.8) * (width / n);
		const hh = (88 + random(`${seed}-h-${i}`) * 34) * scale;
		const bob = Math.sin(frame / 14 + i) * 1.5;
		const col = ['#1A1834', '#221E3E', '#16142C'][i % 3];
		const hat = random(`${seed}-hat-${i}`) > 0.6;
		people.push(
			<g key={i} transform={`translate(${px} ${y + bob})`}>
				<path d={`M${-hh * 0.2} 0 Q${-hh * 0.22} ${-hh * 0.62} 0 ${-hh * 0.66} Q${hh * 0.22} ${-hh * 0.62} ${hh * 0.2} 0 Z`} fill={col} />
				<circle cx={0} cy={-hh * 0.78} r={hh * 0.11} fill={col} />
				{hat ? <path d={`M${-hh * 0.1} ${-hh * 0.82} Q0 ${-hh * 0.98} ${hh * 0.1} ${-hh * 0.82} Z`} fill={i % 2 ? XC.redDeep : '#2C4A7A'} /> : null}
				<path d={`M${hh * 0.12} ${-hh * 0.86} Q${hh * 0.16} ${-hh * 0.78} ${hh * 0.1} ${-hh * 0.7}`} stroke={withAlpha(rim, 0.55)} strokeWidth={2} fill="none" />
				<path d={`M${hh * 0.2} -2 Q${hh * 0.21} ${-hh * 0.4} ${hh * 0.06} ${-hh * 0.64}`} stroke={withAlpha(rim, 0.35)} strokeWidth={2} fill="none" />
			</g>,
		);
	}
	return <g>{people}</g>;
};

/* ------------------------------------------------------------------ Kennzeichnung */

export const IllustrationMark: React.FC<{top: number; right?: number; left?: number; text?: string}> = ({top, right, left, text = 'ILLUSTRATION'}) => (
	<div style={{position: 'absolute', top, right, left, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, letterSpacing: 1.5, color: 'rgba(255,255,255,0.62)', textShadow: '0 2px 6px rgba(0,0,0,0.9)'}}>{text}</div>
);
