import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {FONTS} from '../../../theme/tokens';
import {Booth, Crowd, LightString, XC, XStar, XTree} from './Xmas';

/**
 * Ortsszenen Teil 1 (#21, ILLUSTRATION im Serienstil, an die echten Orte angelehnt, ohne Fotos/Logos):
 * Römerberg mit Römer, Fachwerk und Alter Nikolaikirche + Baum „Nikolaus“, Kinder-Weihnachtsmarkt am Mainkai (Historisches Museum mit
 * Adventskalender-Projektion, Riesenrad, Karussell, am Anleger liegendes Weihnachtsschiff, Kinder-Bäumchen), Höchster Altstadt
 * (Schloss, Justinuskirche, Fachwerk). Jede Ansicht ist eine eigene Bühne mit eigener Kamerabewegung.
 */

/* ------------------------------------------------------------------ gemeinsamer Nachthimmel */

export const NightSky: React.FC<{height: number; width?: number; seed?: string; tint?: string}> = ({height, width = 1080, seed = 'sky', tint = XC.sky3}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('ns');
	return (
		<g>
			<defs>
				<linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#05071A" />
					<stop offset="55%" stopColor={XC.sky2} />
					<stop offset="100%" stopColor={tint} />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={width} height={height} fill={`url(#${id}-g)`} />
			{new Array(46).fill(0).map((_, i) => (
				<circle key={i} cx={random(`${seed}-x-${i}`) * width} cy={random(`${seed}-y-${i}`) * height * 0.6} r={0.8 + random(`${seed}-r-${i}`) * 1.6} fill="#FFFFFF" opacity={0.25 + 0.45 * Math.abs(Math.sin(frame / 20 + i))} />
			))}
		</g>
	);
};

/* ------------------------------------------------------------------ Römerberg */

const windowsRow = (x: number, y: number, w: number, n: number, h: number, lit: number, seed: string) =>
	new Array(n).fill(0).map((_, i) => (
		<rect key={`${seed}-${i}`} x={x + (i + 0.2) * (w / n)} y={y} width={(w / n) * 0.6} height={h} rx={2} fill={XC.window} opacity={(0.3 + 0.6 * (random(`${seed}-${i}`) > 0.3 ? 1 : 0.2)) * lit} />
	));

/** Treppengiebelhaus (Römer-Typ). */
const StepGable: React.FC<{x: number; base: number; w: number; h: number; color: string; lit: number; seed: string}> = ({x, base, w, h, color, lit, seed}) => {
	const eave = base - h * 0.62;
	const steps = 5;
	const sw = w / (steps * 2 + 1);
	const sh = (h * 0.38) / steps;
	let d = `M${x} ${base} V${eave}`;
	for (let i = 0; i < steps; i++) d += ` H${x + sw * (i + 1)} V${eave - (i + 1) * sh}`;
	d += ` H${x + w - sw * steps}`;
	for (let i = steps - 1; i >= 0; i--) d += ` V${eave - i * sh} H${x + w - sw * i}`;
	d += ` V${base} Z`;
	return (
		<g>
			<path d={d} fill={color} stroke="#24160F" strokeWidth={3} />
			{windowsRow(x + w * 0.08, eave + 30, w * 0.84, 4, 34, lit, `${seed}a`)}
			{windowsRow(x + w * 0.08, eave + 100, w * 0.84, 4, 34, lit, `${seed}b`)}
			{windowsRow(x + w * 0.2, eave - h * 0.2, w * 0.6, 2, 26, lit, `${seed}c`)}
			<rect x={x + w * 0.35} y={base - 70} width={w * 0.3} height={70} rx={w * 0.15} fill="#1A100B" />
		</g>
	);
};

/** Fachwerkhaus (Ostzeile/Höchst-Typ): sichtbares Holzgerüst, Spitzdach. */
export const Timber: React.FC<{x: number; base: number; w: number; h: number; color: string; beam?: string; lit: number; seed: string; roof?: string}> = ({x, base, w, h, color, beam = '#3A2016', lit, seed, roof = '#2A2440'}) => {
	const eave = base - h * 0.66;
	const floors = 3;
	const fh = (base - eave) / floors;
	const beams: React.ReactNode[] = [];
	for (let f = 0; f <= floors; f++) beams.push(<line key={`h${f}`} x1={x} y1={eave + f * fh} x2={x + w} y2={eave + f * fh} stroke={beam} strokeWidth={5} />);
	for (let c = 0; c <= 4; c++) beams.push(<line key={`v${c}`} x1={x + (c * w) / 4} y1={eave} x2={x + (c * w) / 4} y2={base} stroke={beam} strokeWidth={4} />);
	for (let f = 0; f < floors; f++)
		for (let c = 0; c < 4; c += 3)
			beams.push(<path key={`x${f}${c}`} d={`M${x + (c * w) / 4} ${eave + f * fh} L${x + ((c + 1) * w) / 4} ${eave + (f + 1) * fh} M${x + ((c + 1) * w) / 4} ${eave + f * fh} L${x + (c * w) / 4} ${eave + (f + 1) * fh}`} stroke={beam} strokeWidth={3} />);
	return (
		<g>
			<path d={`M${x - 8} ${eave + 4} L${x + w / 2} ${base - h} L${x + w + 8} ${eave + 4} Z`} fill={roof} stroke="#15111F" strokeWidth={3} />
			<rect x={x + w * 0.4} y={base - h + h * 0.12} width={w * 0.2} height={h * 0.1} fill={XC.window} opacity={0.6 * lit} />
			<rect x={x} y={eave} width={w} height={base - eave} fill={color} />
			{new Array(floors).fill(0).map((_, f) =>
				[1, 2].map((c) => <rect key={`w${f}${c}`} x={x + (c * w) / 4 + w * 0.04} y={eave + f * fh + fh * 0.22} width={w / 4 - w * 0.08} height={fh * 0.5} rx={2} fill={XC.window} opacity={(random(`${seed}-${f}-${c}`) > 0.25 ? 0.85 : 0.25) * lit} />),
			)}
			{beams}
		</g>
	);
};

/** Alte Nikolaikirche: gotische Kirche mit Altan (Galerie) und spitzem Turmhelm. */
const Nikolaikirche: React.FC<{x: number; base: number; s: number; lit: number}> = ({x, base, s, lit}) => (
	<g transform={`translate(${x} ${base}) scale(${s})`}>
		<rect x={0} y={-300} width={260} height={300} fill="#6E5A6E" stroke="#2A2030" strokeWidth={3} />
		<path d="M-6 -300 L130 -390 L266 -300 Z" fill="#3A324E" stroke="#1E1828" strokeWidth={3} />
		{/* Galerie (Altan) */}
		<rect x={-4} y={-312} width={268} height={14} fill="#8A7590" />
		{new Array(14).fill(0).map((_, i) => (
			<rect key={i} x={2 + i * 19} y={-330} width={6} height={18} fill="#8A7590" />
		))}
		{/* Turm */}
		<rect x={170} y={-440} width={70} height={140} fill="#75607A" stroke="#2A2030" strokeWidth={3} />
		<path d="M164 -440 L205 -560 L246 -440 Z" fill="#2E2944" stroke="#1E1828" strokeWidth={3} />
		{[30, 100, 170].map((wx) => (
			<path key={wx} d={`M${wx} -60 V-200 Q${wx + 25} -240 ${wx + 50} -200 V-60 Z`} fill={XC.window} opacity={0.55 * lit} stroke="#2A2030" strokeWidth={3} />
		))}
	</g>
);

/** Römerberg: Römer-Treppengiebel, Fachwerk (Ostzeile), Alte Nikolaikirche, zwei Budenreihen, Baum „Nikolaus“, Besucher. Leinwand 1080 × 2400. */
export const RoemerbergView: React.FC<{camY: number; lit?: number; ruler?: number; rulerTop?: number}> = ({camY, lit = 1, ruler = 0}) => {
	const frame = useCurrentFrame();
	const G = 2050; // Boden
	const treeH = 1460;
	const treeTop = G - treeH;
	const drift = Math.sin(frame / 60) * 6;
	return (
		<svg width={1080} height={2400} viewBox="0 0 1080 2400" style={{position: 'absolute', left: 0, top: camY}}>
			<NightSky height={2400} seed="rb" />
			{/* Römer: drei Treppengiebel + Nachbarhäuser */}
			<g transform={`translate(${drift * 0.3} 0)`}>
				<StepGable x={150} base={G - 120} w={210} h={560} color="#9A5640" lit={lit} seed="r1" />
				<StepGable x={360} base={G - 120} w={240} h={640} color="#B0644A" lit={lit} seed="r2" />
				<StepGable x={600} base={G - 120} w={210} h={560} color="#9A5640" lit={lit} seed="r3" />
				{/* Balkon Mittelhaus */}
				<rect x={420} y={G - 120 - 330} width={120} height={14} fill="#4A2A1C" />
				{new Array(9).fill(0).map((_, i) => (
					<rect key={i} x={424 + i * 14} y={G - 120 - 352} width={4} height={22} fill="#4A2A1C" />
				))}
				<Timber x={-60} base={G - 110} w={210} h={600} color="#E9D9B8" lit={lit} seed="t1" />
				<Nikolaikirche x={810} base={G - 110} s={1.05} lit={lit} />
			</g>
			{/* Platz */}
			<rect x={0} y={G - 120} width={1080} height={520} fill="#1B1830" />
			<rect x={0} y={G - 120} width={1080} height={520} fill={withAlpha(XC.gold, 0.06)} />
			{/* Lichterketten über dem Platz */}
			<LightString x1={0} y1={G - 640} x2={1080} y2={G - 700} sag={60} n={24} seed="ls1" on={lit} />
			<LightString x1={0} y1={G - 470} x2={1080} y2={G - 520} sag={70} n={24} seed="ls2" on={lit} />
			{/* Baum „Nikolaus“ */}
			<XTree x={540} y={G} h={treeH} seed="nikolaus" lit={lit} />
			{/* Höhenmessung */}
			{ruler > 0 ? (
				<g opacity={Math.min(1, ruler * 3)}>
					<line x1={860} y1={G} x2={860} y2={G - treeH * ruler} stroke={XC.gold} strokeWidth={5} />
					{new Array(10).fill(0).map((_, i) => {
						const yy = G - (treeH * i) / 9;
						return i / 9 <= ruler + 0.001 ? <line key={i} x1={846} y1={yy} x2={874} y2={yy} stroke={XC.gold} strokeWidth={4} /> : null;
					})}
					<path d={`M848 ${G - treeH * ruler + 4} L860 ${G - treeH * ruler - 12} L872 ${G - treeH * ruler + 4}`} fill={XC.gold} />
					<line x1={760} y1={treeTop} x2={880} y2={treeTop} stroke={XC.gold} strokeWidth={3} strokeDasharray="10 8" opacity={ruler > 0.98 ? 1 : 0} />
				</g>
			) : null}
			{/* Budenreihen links/rechts (perspektivisch) */}
			<Booth x={-40} y={G + 40} w={230} roof={XC.redDeep} seed="b1" lit={lit} />
			<Booth x={170} y={G + 10} w={170} roof={XC.pineDark} seed="b2" lit={lit} goods="sweets" />
			<Booth x={740} y={G + 10} w={170} roof={XC.pineDark} seed="b3" lit={lit} goods="craft" />
			<Booth x={890} y={G + 40} w={230} roof={XC.redDeep} seed="b4" lit={lit} />
			<Crowd y={G + 190} width={1080} n={16} seed="rbc" scale={1.15} />
			<Crowd y={G + 290} width={1140} x0={-30} n={13} seed="rbc2" scale={1.55} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Kinder-Weihnachtsmarkt am Mainkai */

/** Riesenrad (dreht sich langsam, Gondeln bleiben waagerecht). */
export const FerrisWheel: React.FC<{cx: number; cy: number; r: number; lit?: number}> = ({cx, cy, r, lit = 1}) => {
	const frame = useCurrentFrame();
	const rot = frame * 0.35;
	const n = 12;
	return (
		<g>
			<path d={`M${cx} ${cy} L${cx - r * 0.55} ${cy + r * 1.25} M${cx} ${cy} L${cx + r * 0.55} ${cy + r * 1.25}`} stroke="#B8C2E6" strokeWidth={8} />
			<g transform={`rotate(${rot} ${cx} ${cy})`}>
				<circle cx={cx} cy={cy} r={r} fill="none" stroke="#DDE3FF" strokeWidth={5} />
				<circle cx={cx} cy={cy} r={r * 0.92} fill="none" stroke={withAlpha(XC.gold, 0.8 * lit)} strokeWidth={3} strokeDasharray="4 10" />
				{new Array(n).fill(0).map((_, i) => {
					const a = (i / n) * Math.PI * 2;
					return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r} y2={cy + Math.sin(a) * r} stroke="#AEB8DE" strokeWidth={2.5} />;
				})}
			</g>
			{new Array(n).fill(0).map((_, i) => {
				const a = (i / n) * Math.PI * 2 + (rot * Math.PI) / 180;
				const gx = cx + Math.cos(a) * r;
				const gy = cy + Math.sin(a) * r;
				const c = [XC.red, XC.gold, '#6FD3FF', '#9BE38B'][i % 4];
				return (
					<g key={`g${i}`}>
						<line x1={gx} y1={gy} x2={gx} y2={gy + 14} stroke="#DDE3FF" strokeWidth={2} />
						<rect x={gx - 17} y={gy + 12} width={34} height={26} rx={7} fill={c} />
						<rect x={gx - 12} y={gy + 16} width={24} height={9} rx={3} fill={XC.warm} opacity={0.7 * lit} />
					</g>
				);
			})}
			<circle cx={cx} cy={cy} r={14} fill={XC.gold} />
		</g>
	);
};

/** Kinderkarussell mit Dach, drehenden Figuren (abstrakte Pferdchen) und Lichtern. */
export const Carousel: React.FC<{cx: number; base: number; w: number; lit?: number}> = ({cx, base, w, lit = 1}) => {
	const frame = useCurrentFrame();
	const h = w * 0.85;
	const top = base - h;
	const sorted = new Array(7)
		.fill(0)
		.map((_, i) => {
			const a = (i / 7) * Math.PI * 2 + frame * 0.05;
			return {x: cx + Math.sin(a) * w * 0.38, depth: Math.cos(a), yb: base - h * 0.26 + Math.sin(frame / 5 + i) * 8, i};
		})
		.sort((a, b) => a.depth - b.depth);
	return (
		<g>
			<ellipse cx={cx} cy={base} rx={w * 0.5} ry={w * 0.1} fill="#3A2F5A" />
			<rect x={cx - 6} y={top + h * 0.2} width={12} height={h * 0.8} fill="#E9D9B8" />
			{sorted.map((p) => (
				<g key={p.i} opacity={0.65 + 0.35 * (p.depth + 1) / 2}>
					<line x1={p.x} y1={top + h * 0.24} x2={p.x} y2={p.yb} stroke="#E9C46A" strokeWidth={3} />
					<path d={`M${p.x - 22} ${p.yb} Q${p.x - 4} ${p.yb - 20} ${p.x + 18} ${p.yb - 6} L${p.x + 24} ${p.yb - 22} L${p.x + 28} ${p.yb - 6} Q${p.x + 22} ${p.yb + 8} ${p.x - 18} ${p.yb + 10} Z`} fill={['#FFFFFF', '#F4A261', '#8FB8DE'][p.i % 3]} />
				</g>
			))}
			<path d={`M${cx - w * 0.55} ${top + h * 0.24} L${cx} ${top} L${cx + w * 0.55} ${top + h * 0.24} Z`} fill={XC.red} />
			{new Array(8).fill(0).map((_, i) => (
				<path key={i} d={`M${cx - w * 0.55 + (i * w * 1.1) / 8} ${top + h * 0.24} q${w * 0.069} ${w * 0.08} ${w * 0.1375} 0`} fill={i % 2 ? '#FFFFFF' : XC.red} />
			))}
			{new Array(12).fill(0).map((_, i) => (
				<circle key={`l${i}`} cx={cx - w * 0.55 + (i * w * 1.1) / 11} cy={top + h * 0.24} r={3.5} fill={XC.warm} opacity={(0.5 + 0.5 * Math.sin(frame / 4 + i)) * lit} />
			))}
			<path d={`M${cx} ${top} V${top - 24}`} stroke={XC.gold} strokeWidth={4} />
			<circle cx={cx} cy={top - 28} r={7} fill={XC.gold} />
		</g>
	);
};

/** Flussschiff (am Anleger liegend, keine Fahrt): weiß, zwei Decks, Lichterketten. */
export const RiverShip: React.FC<{x: number; water: number; w: number; lit?: number}> = ({x, water, w, lit = 1}) => {
	const frame = useCurrentFrame();
	const bob = Math.sin(frame / 22) * 2.5;
	const h = w * 0.2;
	return (
		<g transform={`translate(0 ${bob})`}>
			<path d={`M${x} ${water - h * 0.45} H${x + w} L${x + w * 0.94} ${water + h * 0.12} H${x + w * 0.04} Z`} fill="#F1F3FA" stroke="#9AA3C6" strokeWidth={2} />
			<rect x={x + w * 0.02} y={water - h * 0.45} width={w * 0.96} height={h * 0.08} fill="#2E3A78" />
			<rect x={x + w * 0.1} y={water - h * 1.05} width={w * 0.78} height={h * 0.6} rx={6} fill="#E7EAF6" stroke="#9AA3C6" strokeWidth={2} />
			{new Array(10).fill(0).map((_, i) => (
				<rect key={i} x={x + w * 0.13 + i * w * 0.074} y={water - h * 0.95} width={w * 0.055} height={h * 0.32} rx={3} fill={XC.window} opacity={0.75 * lit} />
			))}
			<rect x={x + w * 0.2} y={water - h * 1.4} width={w * 0.45} height={h * 0.35} rx={5} fill="#DDE2F2" stroke="#9AA3C6" strokeWidth={2} />
			{new Array(5).fill(0).map((_, i) => (
				<rect key={`u${i}`} x={x + w * 0.23 + i * w * 0.08} y={water - h * 1.33} width={w * 0.05} height={h * 0.18} rx={2} fill={XC.window} opacity={0.65 * lit} />
			))}
			<LightString x1={x + w * 0.02} y1={water - h * 1.6} x2={x + w * 0.5} y2={water - h * 2.1} sag={-10} n={9} seed="sh1" on={lit} />
			<LightString x1={x + w * 0.5} y1={water - h * 2.1} x2={x + w * 0.98} y2={water - h * 1.4} sag={-10} n={9} seed="sh2" on={lit} />
			<line x1={x + w * 0.5} y1={water - h * 1.4} x2={x + w * 0.5} y2={water - h * 2.1} stroke="#C8CEE6" strokeWidth={3} />
			{/* Gangway zum Kai */}
			<path d={`M${x + w * 0.12} ${water - h * 0.45} L${x + w * 0.02} ${water - h * 1.1}`} stroke="#C8CEE6" strokeWidth={5} />
		</g>
	);
};

/** Kleines geschmücktes Kinder-Bäumchen (bunt, „von Kindern gestaltet“ – stilisiert). */
export const KidTree: React.FC<{x: number; base: number; h: number; seed: string}> = ({x, base, h, seed}) => {
	const pal = ['#FF6B8B', '#6FD3FF', '#FFD166', '#9BE38B', '#C9A2FF', '#FF9F6E'];
	return (
		<g>
			<rect x={x - h * 0.05} y={base - h * 0.14} width={h * 0.1} height={h * 0.14} fill={XC.woodDark} />
			<path d={`M${x} ${base - h} L${x + h * 0.32} ${base - h * 0.14} H${x - h * 0.32} Z`} fill={XC.pineLight} />
			<path d={`M${x} ${base - h} L${x + h * 0.32} ${base - h * 0.14} H${x} Z`} fill={withAlpha('#000000', 0.2)} />
			{new Array(6).fill(0).map((_, i) => (
				<circle key={i} cx={x + (random(`${seed}-x-${i}`) - 0.5) * h * 0.42 * (0.3 + (i / 6) * 0.7)} cy={base - h * (0.85 - i * 0.12)} r={h * 0.045} fill={pal[(i + Math.floor(random(seed) * 6)) % pal.length]} />
			))}
			<path d={`M${x - h * 0.22} ${base - h * 0.42} Q${x} ${base - h * 0.34} ${x + h * 0.2} ${base - h * 0.5}`} stroke={pal[Math.floor(random(`${seed}-g`) * 6)]} strokeWidth={h * 0.025} fill="none" />
		</g>
	);
};

/** Historisches Museum (Mainseite, stilisiert: Saalhof-Bau mit Mansarddach + Rententurm) mit Adventskalender-Projektion im Lebkuchenhaus-Stil. */
export const MuseumCalendar: React.FC<{x: number; base: number; s: number; proj: number; door: number; lit?: number}> = ({x, base, s, proj, door, lit = 1}) => {
	const frame = useCurrentFrame();
	const doors: React.ReactNode[] = [];
	for (let i = 0; i < 24; i++) {
		const c = i % 6;
		const r = Math.floor(i / 6);
		const dx = 60 + c * 48;
		const dy = -300 + r * 52;
		const n = [7, 18, 3, 12, 22, 9, 15, 1, 20, 5, 11, 24, 2, 16, 8, 21, 13, 4, 19, 10, 6, 23, 14, 17][i];
		const isFirst = n === 1;
		const open = isFirst ? door : 0;
		doors.push(
			<g key={i} opacity={proj}>
				<rect x={dx} y={dy} width={38} height={42} rx={6} fill={withAlpha('#FFB45C', 0.25 + (isFirst ? 0.5 * door : 0))} stroke={withAlpha('#FFE7B0', 0.9)} strokeWidth={2.5} />
				{isFirst ? <rect x={dx} y={dy} width={38 * (1 - open * 0.85)} height={42} rx={6} fill={withAlpha('#FFD9A0', 0.55)} stroke="#FFF3D6" strokeWidth={2.5} /> : null}
				<text x={dx + 19} y={dy + 28} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={20} fill="#FFF3D6">
					{n}
				</text>
			</g>,
		);
	}
	const shimmer = 0.8 + 0.2 * Math.sin(frame / 6);
	return (
		<g transform={`translate(${x} ${base}) scale(${s})`}>
			{/* Rententurm */}
			<rect x={-120} y={-470} width={110} height={470} fill="#7C6A60" stroke="#2A201C" strokeWidth={3} />
			<path d="M-128 -470 L-65 -600 L-2 -470 Z" fill="#2E2A40" stroke="#1E1828" strokeWidth={3} />
			{[-128, -18].map((tx) => (
				<path key={tx} d={`M${tx} -470 l10 -46 l10 46 Z`} fill="#2E2A40" />
			))}
			{[-400, -300, -200].map((wy) => (
				<rect key={wy} x={-80} y={wy} width={30} height={46} rx={14} fill={XC.window} opacity={0.5 * lit} />
			))}
			{/* Saalhof-Bau */}
			<rect x={0} y={-380} width={420} height={380} fill="#8F7E72" stroke="#2A201C" strokeWidth={3} />
			<path d="M-8 -380 L30 -450 H390 L428 -380 Z" fill="#33304A" stroke="#1E1828" strokeWidth={3} />
			{[80, 180, 280].map((dx) => (
				<rect key={dx} x={dx} y={-438} width={40} height={36} rx={4} fill={XC.window} opacity={0.4 * lit} />
			))}
			<rect x={170} y={-90} width={80} height={90} rx={40} fill="#2A1D16" />
			{/* Projektion: Lebkuchenhaus */}
			<g opacity={proj}>
				<rect x={20} y={-370} width={380} height={330} fill={withAlpha('#7A3B1F', 0.55 * shimmer)} />
				<path d="M30 -330 L210 -372 L390 -330" fill="none" stroke="#FFF3D6" strokeWidth={6} strokeLinecap="round" />
				<path d="M30 -330 Q55 -318 80 -330 Q105 -318 130 -330 Q155 -318 180 -330 Q205 -318 230 -330 Q255 -318 280 -330 Q305 -318 330 -330 Q355 -318 390 -330" fill="none" stroke="#FFFFFF" strokeWidth={5} />
				{new Array(10).fill(0).map((_, i) => (
					<circle key={i} cx={45 + i * 38} cy={-52} r={6} fill={['#FF6B8B', '#9BE38B', '#6FD3FF'][i % 3]} opacity={0.85} />
				))}
				{doors}
			</g>
		</g>
	);
};

/** Mainkai mit Kinder-Weihnachtsmarkt: Museum (links), Riesenrad, Karussell, Bäumchen, Weihnachtsschiff am Anleger, Eiserner Steg im Hintergrund. */
export const KinderView: React.FC<{push: number; proj: number; door: number; lit?: number}> = ({push, proj, door, lit = 1}) => {
	const frame = useCurrentFrame();
	const Q = 1240; // Kai-Kante
	const s = 1 + push * 0.6;
	const fx = 540 + (335 - 540) * push;
	const fy = 900 + (1060 - 900) * push;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<NightSky height={1920} seed="km" />
			<g transform={`translate(540 900) scale(${s}) translate(${-fx} ${-fy})`}>
				{/* Eiserner Steg in der Ferne */}
				<g opacity={0.7}>
					<path d="M560 980 Q760 900 960 980 Q1100 900 1240 980" fill="none" stroke="#5B6699" strokeWidth={6} />
					<line x1={540} y1={990} x2={1240} y2={990} stroke="#5B6699" strokeWidth={6} />
					{new Array(14).fill(0).map((_, i) => (
						<line key={i} x1={570 + i * 48} y1={990} x2={570 + i * 48} y2={960 - Math.sin((i / 13) * Math.PI) * 30} stroke="#5B6699" strokeWidth={2} />
					))}
				</g>
				<FerrisWheel cx={760} cy={830} r={225} lit={lit} />
				<MuseumCalendar x={130} base={Q} s={0.98} proj={proj} door={door} lit={lit} />
				{/* Kai */}
				<rect x={0} y={Q - 20} width={1080} height={70} fill="#2A2742" />
				<rect x={0} y={Q - 20} width={1080} height={6} fill={withAlpha(XC.gold, 0.4)} />
				<Booth x={770} y={Q - 10} w={140} roof={XC.pineDark} seed="kb1" lit={lit} goods="sweets" />
				<Booth x={925} y={Q - 10} w={140} roof={XC.redDeep} seed="kb2" lit={lit} goods="craft" />
				<Carousel cx={620} base={Q + 10} w={240} lit={lit} />
				{new Array(9).fill(0).map((_, i) => (
					<KidTree key={i} x={430 + i * 72 + (i % 2) * 12} base={Q + 40} h={92 + (i % 3) * 14} seed={`kt${i}`} />
				))}
				<Crowd y={Q + 40} width={1080} n={12} seed="kmc" scale={0.85} />
				{/* Main */}
				<rect x={-300} y={Q + 50} width={1680} height={900} fill="#0B1A44" />
				{new Array(26).fill(0).map((_, i) => {
					const xx = random(`rf-${i}`) * 1080;
					const yy = Q + 80 + random(`rfy-${i}`) * 520;
					const w = 30 + random(`rfw-${i}`) * 90;
					return <rect key={i} x={xx + Math.sin(frame / 12 + i) * 10} y={yy} width={w} height={3} rx={1.5} fill={i % 3 ? XC.gold : '#9FD4FF'} opacity={0.25 + 0.3 * Math.abs(Math.sin(frame / 15 + i))} />;
				})}
				<RiverShip x={380} water={Q + 240} w={620} lit={lit} />
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ Höchst */

/** Höchster Schloss (stilisiert): Bergfried mit spitzem Helm + Schlossbau. */
const HoechstSchloss: React.FC<{x: number; base: number; s: number; lit: number}> = ({x, base, s, lit}) => (
	<g transform={`translate(${x} ${base}) scale(${s})`}>
		<rect x={60} y={-300} width={320} height={300} fill="#B9A38A" stroke="#2A201C" strokeWidth={3} />
		<path d="M50 -300 L110 -380 H330 L390 -300 Z" fill="#3A3550" stroke="#1E1828" strokeWidth={3} />
		{[0, 1].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={90 + c * 72} y={-260 + r * 110} width={34} height={58} rx={4} fill={XC.window} opacity={(r + c) % 3 === 0 ? 0.3 * lit : 0.7 * lit} />))}
		{/* Bergfried */}
		<rect x={-60} y={-560} width={130} height={560} fill="#A9927A" stroke="#2A201C" strokeWidth={3} />
		<path d="M-70 -560 L5 -760 L80 -560 Z" fill="#2E2A40" stroke="#1E1828" strokeWidth={3} />
		<line x1={5} y1={-760} x2={5} y2={-800} stroke="#E9C46A" strokeWidth={3} />
		{[-480, -380, -280].map((wy) => (
			<rect key={wy} x={-14} y={wy} width={34} height={44} rx={16} fill={XC.window} opacity={0.45 * lit} />
		))}
	</g>
);

/** Justinuskirche (stilisiert): langes Schiff, hoher gotischer Chor, Dachreiter. */
const Justinus: React.FC<{x: number; base: number; s: number; lit: number}> = ({x, base, s, lit}) => (
	<g transform={`translate(${x} ${base}) scale(${s})`}>
		<rect x={0} y={-230} width={300} height={230} fill="#C9B9A2" stroke="#2A201C" strokeWidth={3} />
		<path d="M-6 -230 L150 -330 L306 -230 Z" fill="#3B3650" stroke="#1E1828" strokeWidth={3} />
		<rect x={300} y={-320} width={140} height={320} fill="#BFAE96" stroke="#2A201C" strokeWidth={3} />
		<path d="M294 -320 L370 -430 L446 -320 Z" fill="#3B3650" stroke="#1E1828" strokeWidth={3} />
		{[320, 380].map((wx) => (
			<path key={wx} d={`M${wx} -40 V-230 Q${wx + 20} -270 ${wx + 40} -230 V-40 Z`} fill={XC.window} opacity={0.6 * lit} stroke="#2A201C" strokeWidth={3} />
		))}
		{[40, 120, 200].map((wx) => (
			<path key={wx} d={`M${wx} -60 V-150 Q${wx + 18} -180 ${wx + 36} -150 V-60 Z`} fill={XC.window} opacity={0.45 * lit} stroke="#2A201C" strokeWidth={3} />
		))}
		<rect x={140} y={-372} width={20} height={44} fill="#3B3650" />
		<path d="M134 -372 L150 -420 L166 -372 Z" fill="#3B3650" />
	</g>
);

/** Höchster Altstadt: Schloss links, Justinuskirche rechts, Fachwerkreihe, Buden auf dem Schlossplatz, historisches Kinderkarussell. */
export const HoechstView: React.FC<{push: number; lit?: number}> = ({push, lit = 1}) => {
	const G = 1360;
	const s = 1.04 + push * 0.12;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<NightSky height={1920} seed="hs" tint="#4A2D58" />
			<g transform={`translate(540 ${G}) scale(${s}) translate(-540 ${-G})`}>
				<g transform={`translate(${-push * 30} 0)`}>
					<HoechstSchloss x={110} base={G - 160} s={0.9} lit={lit} />
				</g>
				<g transform={`translate(${push * 30} 0)`}>
					<Justinus x={600} base={G - 170} s={0.95} lit={lit} />
				</g>
				{/* Fachwerkreihe */}
				<Timber x={-40} base={G - 20} w={200} h={420} color="#E8D6B0" lit={lit} seed="h1" />
				<Timber x={160} base={G - 30} w={170} h={380} color="#D9A06E" beam="#4A2618" lit={lit} seed="h2" roof="#3A2440" />
				<Timber x={720} base={G - 30} w={180} h={390} color="#E2C9A0" lit={lit} seed="h3" />
				<Timber x={900} base={G - 20} w={210} h={430} color="#C9785A" beam="#3A1E14" lit={lit} seed="h4" roof="#2E2440" />
				<rect x={0} y={G - 20} width={1080} height={600} fill="#1F1A30" />
				<rect x={0} y={G - 20} width={1080} height={600} fill={withAlpha(XC.gold, 0.05)} />
				<LightString x1={0} y1={G - 330} x2={1080} y2={G - 360} sag={50} n={22} seed="hls" on={lit} />
				<Booth x={330} y={G + 30} w={180} roof={XC.redDeep} seed="hb1" lit={lit} />
				<Booth x={560} y={G + 30} w={180} roof={XC.pineDark} seed="hb2" lit={lit} goods="craft" />
				<Carousel cx={880} base={G + 110} w={200} lit={lit} />
				<Crowd y={G + 200} width={1080} n={14} seed="hc" scale={1.1} />
			</g>
		</svg>
	);
};

/** Stern-Formation über einer Szene (Lichterglanz, dezent). */
export const StarRow: React.FC<{y: number; n: number; on: number; seed: string; size?: number}> = ({y, n, on, seed, size = 46}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'space-around'}}>
		{new Array(n).fill(0).map((_, i) => (
			<div key={i} style={{translate: `0 ${Math.sin(i * 1.3) * 18}px`}}>
				<XStar size={size} on={Math.max(0, Math.min(1, on * n - i))} seed={`${seed}${i}`} />
			</div>
		))}
	</div>
);
