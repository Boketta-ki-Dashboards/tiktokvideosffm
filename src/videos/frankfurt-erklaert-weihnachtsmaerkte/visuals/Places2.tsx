import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {NightSky} from './Places';
import {Booth, Crowd, LightString, XC} from './Xmas';

/**
 * Ortsszenen Teil 2 (#21, ILLUSTRATION): Goetheturm im Stadtwald (mehrere Waldschichten öffnen sich, keine Berge),
 * CityAlm (vertikaler Kameraflug an der Parkhausfassade hinauf, Almhütten auf dem Dach, Skyline-Reveal), main Weihnachtszauber
 * (niedriger Flug über den Main, Eiserner Steg, Stände nur am Anleger), Klassikstadt (Backsteinfabrik von 1910, Innenhof, Halle mit
 * Autoklassikern – keine Marken, keine Modelle).
 */

/* ------------------------------------------------------------------ Wald + Goetheturm */

const Fir: React.FC<{x: number; base: number; h: number; color: string}> = ({x, base, h, color}) => {
	const w = h * 0.36;
	return (
		<g>
			<rect x={x - h * 0.02} y={base - h * 0.12} width={h * 0.04} height={h * 0.12} fill="#0B0A14" />
			{[0, 1, 2, 3].map((i) => {
				const yb = base - h * 0.1 - i * h * 0.21;
				const half = (w / 2) * (1 - i * 0.2);
				return <path key={i} d={`M${x - half} ${yb} L${x} ${yb - h * 0.34} L${x + half} ${yb} Z`} fill={color} />;
			})}
		</g>
	);
};

const ForestLayer: React.FC<{base: number; n: number; hMin: number; hMax: number; color: string; seed: string; width?: number; x0?: number}> = ({base, n, hMin, hMax, color, seed, width = 1400, x0 = -160}) => (
	<g>
		{new Array(n).fill(0).map((_, i) => {
			const x = x0 + (i + random(`${seed}-x-${i}`) * 0.7) * (width / n);
			const h = hMin + random(`${seed}-h-${i}`) * (hMax - hMin);
			return random(`${seed}-k-${i}`) > 0.25 ? (
				<Fir key={i} x={x} base={base} h={h} color={color} />
			) : (
				<g key={i}>
					<rect x={x - 4} y={base - h * 0.45} width={8} height={h * 0.45} fill="#0B0A14" />
					<ellipse cx={x} cy={base - h * 0.62} rx={h * 0.26} ry={h * 0.32} fill={color} />
				</g>
			);
		})}
		<rect x={x0} y={base - 2} width={width + 200} height={400} fill={color} />
	</g>
);

/** Goetheturm (stilisiert nach der Holzarchitektur): schlanker, sich verjüngender Holzturm mit Querriegeln, Andreaskreuzen, Plattformen, kleinem Dach. */
const Goetheturm: React.FC<{x: number; base: number; h: number; lit: number}> = ({x, base, h, lit}) => {
	const frame = useCurrentFrame();
	const bw = h * 0.16;
	const tw = h * 0.07;
	const levels = 8;
	const parts: React.ReactNode[] = [];
	const wAt = (t: number) => bw + (tw - bw) * t;
	for (let i = 0; i < levels; i++) {
		const t0 = i / levels;
		const t1 = (i + 1) / levels;
		const y0 = base - h * 0.9 * t0;
		const y1 = base - h * 0.9 * t1;
		const w0 = wAt(t0);
		const w1 = wAt(t1);
		parts.push(<path key={`x${i}`} d={`M${x - w0 / 2} ${y0} L${x + w1 / 2} ${y1} M${x + w0 / 2} ${y0} L${x - w1 / 2} ${y1}`} stroke="#9C6B3E" strokeWidth={4} />);
		parts.push(<line key={`h${i}`} x1={x - w1 / 2 - 6} y1={y1} x2={x + w1 / 2 + 6} y2={y1} stroke="#B98552" strokeWidth={6} />);
		if (i % 2 === 1) parts.push(<rect key={`p${i}`} x={x - w1 / 2 - 10} y={y1 - 4} width={w1 + 20} height={8} fill="#7A5230" />);
	}
	const topY = base - h * 0.9;
	return (
		<g>
			<ellipse cx={x} cy={base - h * 0.5} rx={h * 0.35} ry={h * 0.6} fill={withAlpha(XC.gold, 0.06 * lit)} />
			<path d={`M${x - bw / 2} ${base} L${x - tw / 2} ${topY} M${x + bw / 2} ${base} L${x + tw / 2} ${topY}`} stroke="#B98552" strokeWidth={9} />
			<path d={`M${x - bw / 4} ${base} L${x - tw / 4} ${topY} M${x + bw / 4} ${base} L${x + tw / 4} ${topY}`} stroke="#8A5C34" strokeWidth={5} />
			{parts}
			<rect x={x - tw / 2 - 12} y={topY - 34} width={tw + 24} height={34} fill="#6E4A2A" stroke="#3A2416" strokeWidth={2} />
			<path d={`M${x - tw / 2 - 22} ${topY - 34} L${x} ${topY - 34 - h * 0.08} L${x + tw / 2 + 22} ${topY - 34} Z`} fill="#3A2A2A" />
			{/* Lichterketten am Turm */}
			{new Array(16).fill(0).map((_, i) => {
				const t = i / 15;
				const yy = base - h * 0.88 * t;
				const ww = wAt(t);
				const tw2 = 0.55 + 0.45 * Math.sin(frame / 6 + i);
				return <circle key={i} cx={x + (i % 2 ? ww / 2 : -ww / 2)} cy={yy} r={4} fill={XC.warm} opacity={tw2 * lit} />;
			})}
		</g>
	);
};

/** Waldszene am Goetheturm: Kamera gleitet zwischen Baumschichten hindurch, die Schichten öffnen sich und geben Turm + Markt frei. */
export const GoetheView: React.FC<{open: number; lit?: number}> = ({open, lit = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('gv');
	const G = 1330;
	const dolly = 1 + (1 - open) * 0.25;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id={`${id}-fog`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#8FA2D8" stopOpacity={0} />
					<stop offset="50%" stopColor="#8FA2D8" stopOpacity={0.18} />
					<stop offset="100%" stopColor="#8FA2D8" stopOpacity={0} />
				</linearGradient>
			</defs>
			<NightSky height={1920} seed="gs" tint="#26305E" />
			<g transform={`translate(540 ${G}) scale(${dolly}) translate(-540 ${-G})`}>
				<ForestLayer base={G - 120} n={26} hMin={200} hMax={340} color="#141A3C" seed="f1" />
				<rect x={-200} y={G - 380} width={1480} height={220} fill={`url(#${id}-fog)`} transform={`translate(${Math.sin(frame / 50) * 30} 0)`} />
				<Goetheturm x={560} base={G - 40} h={720} lit={lit} />
				<ForestLayer base={G - 40} n={18} hMin={260} hMax={420} color="#101532" seed="f2" />
				{/* Markt am Fuß des Turms */}
				<rect x={-200} y={G - 50} width={1480} height={700} fill="#14142A" />
				<LightString x1={40} y1={G - 330} x2={500} y2={G - 300} sag={40} n={14} seed="gl1" on={lit} />
				<LightString x1={620} y1={G - 300} x2={1060} y2={G - 330} sag={40} n={14} seed="gl2" on={lit} />
				<Booth x={60} y={G + 40} w={190} roof="#3A2A2A" seed="gb1" lit={lit} goods="craft" />
				<Booth x={300} y={G + 30} w={170} roof={XC.pineDark} seed="gb2" lit={lit} />
				<Booth x={640} y={G + 30} w={170} roof="#3A2A2A" seed="gb3" lit={lit} goods="sweets" />
				<Booth x={850} y={G + 40} w={190} roof={XC.pineDark} seed="gb4" lit={lit} goods="craft" />
				<rect x={-200} y={G + 330} width={1480} height={180} fill={`url(#${id}-fog)`} />
				<Crowd y={G + 200} width={1080} n={13} seed="gc" scale={1.05} />
			</g>
			{/* Vordergrund-Bäume öffnen sich (links/rechts) */}
			<g transform={`translate(${-open * 520} 0)`}>
				<Fir x={160} base={1950} h={1500} color="#070A1A" />
				<Fir x={380} base={1990} h={1250} color="#090C20" />
			</g>
			<g transform={`translate(${open * 520} 0)`}>
				<Fir x={920} base={1950} h={1500} color="#070A1A" />
				<Fir x={700} base={1990} h={1250} color="#090C20" />
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ CityAlm: Parkhausfassade + Dach mit Almhütten + Skyline */

const Hut: React.FC<{x: number; base: number; w: number; lit: number; seed: string}> = ({x, base, w, lit, seed}) => {
	const frame = useCurrentFrame();
	const h = w * 0.62;
	const logs = 6;
	return (
		<g>
			<rect x={x} y={base - h} width={w} height={h} fill="#7A4A2A" />
			{new Array(logs).fill(0).map((_, i) => (
				<line key={i} x1={x} y1={base - h + (i + 1) * (h / (logs + 1))} x2={x + w} y2={base - h + (i + 1) * (h / (logs + 1))} stroke="#4E2E1A" strokeWidth={3} />
			))}
			<path d={`M${x - w * 0.12} ${base - h + 4} L${x + w / 2} ${base - h - w * 0.36} L${x + w * 1.12} ${base - h + 4} Z`} fill="#3E2A24" stroke="#24160F" strokeWidth={3} />
			<path d={`M${x - w * 0.12} ${base - h + 4} L${x + w / 2} ${base - h - w * 0.36} L${x + w * 1.12} ${base - h + 4}`} fill="none" stroke={withAlpha('#FFFFFF', 0.25)} strokeWidth={6} />
			<rect x={x + w * 0.14} y={base - h * 0.72} width={w * 0.26} height={h * 0.3} rx={3} fill={XC.window} opacity={0.85 * lit} />
			<rect x={x + w * 0.6} y={base - h * 0.72} width={w * 0.26} height={h * 0.3} rx={3} fill={XC.window} opacity={0.85 * lit} />
			<rect x={x + w * 0.42} y={base - h * 0.55} width={w * 0.16} height={h * 0.55} fill="#2A1A10" />
			{new Array(9).fill(0).map((_, i) => (
				<circle key={i} cx={x - w * 0.08 + (i * w * 1.16) / 8} cy={base - h + 8 - Math.sin((i / 8) * Math.PI) * w * 0.02} r={3.4} fill={i % 3 ? XC.gold : XC.red} opacity={(0.6 + 0.4 * Math.sin(frame / 5 + i + random(seed) * 6)) * lit} />
			))}
		</g>
	);
};

/** Hochhäuser mit Glasfassaden-Reflexen (keine echten Logos/Beschriftungen). */
export const GlassTowers: React.FC<{base: number; lit: number; scale?: number}> = ({base, lit, scale = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('gt');
	const T = [
		{x: 60, w: 110, h: 620, c: '#1B2559'},
		{x: 190, w: 120, h: 900, c: '#223070'},
		{x: 330, w: 100, h: 760, c: '#1E2A62'},
		{x: 450, w: 130, h: 1040, c: '#253577'},
		{x: 600, w: 110, h: 820, c: '#1B2559'},
		{x: 730, w: 120, h: 960, c: '#223070'},
		{x: 870, w: 140, h: 700, c: '#1E2A62'},
	];
	const sweep = ((frame * 6) % 1600) - 300;
	return (
		<g transform={`translate(540 ${base}) scale(${scale}) translate(-540 ${-base})`}>
			<defs>
				<linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
					<stop offset="50%" stopColor="#FFE3A3" stopOpacity={0.35} />
					<stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
				</linearGradient>
			</defs>
			{T.map((t, i) => (
				<g key={i}>
					<rect x={t.x} y={base - t.h} width={t.w} height={t.h} fill={t.c} stroke="#4256B0" strokeWidth={2} />
					{i === 3 ? <path d={`M${t.x} ${base - t.h} L${t.x + t.w / 2} ${base - t.h - 90} L${t.x + t.w} ${base - t.h} Z`} fill={t.c} stroke="#4256B0" strokeWidth={2} /> : null}
					{new Array(Math.floor(t.h / 26)).fill(0).map((_, k) => (
						<rect key={k} x={t.x + 8} y={base - t.h + 14 + k * 26} width={t.w - 16} height={5} fill={XC.window} opacity={((k * 7 + i * 3) % 5 === 0 ? 0.15 : 0.5) * lit} />
					))}
					<rect x={t.x} y={base - t.h} width={t.w} height={t.h} fill={`url(#${id}-r)`} opacity={Math.max(0, 1 - Math.abs(sweep - t.x) / 260)} />
				</g>
			))}
			<circle cx={515} cy={base - 1130} r={6} fill="#FF4D5E" opacity={0.5 + 0.5 * Math.sin(frame / 6)} />
		</g>
	);
};

/** CityAlm: Leinwand 1080 × 3400, `climb` 0 = Straße (Fassade unten), 1 = Dach mit Hütten und Skyline. */
export const CityAlmView: React.FC<{climb: number; lit?: number}> = ({climb, lit = 1}) => {
	const frame = useCurrentFrame();
	const ROOF = 1500;
	const camY = -(1 - climb) * 1640 - 40 * climb + 40;
	return (
		<svg width={1080} height={3400} viewBox="0 0 1080 3400" style={{position: 'absolute', left: 0, top: camY}}>
			<NightSky height={1500} seed="ca" tint="#2E2A66" />
			<GlassTowers base={ROOF - 40} lit={lit} scale={1 + (1 - climb) * 0.08} />
			{/* Parkhaus: Decks */}
			<rect x={0} y={ROOF} width={1080} height={1900} fill="#2A2E48" />
			{new Array(7).fill(0).map((_, i) => {
				const y = ROOF + 120 + i * 250;
				return (
					<g key={i}>
						<rect x={0} y={y} width={1080} height={46} fill="#3A3F60" />
						<rect x={0} y={y + 46} width={1080} height={130} fill="#141729" />
						{new Array(6).fill(0).map((_, k) => (
							<rect key={k} x={40 + k * 180} y={y + 120} width={120} height={46} rx={14} fill={['#3D4A7A', '#5A3A4E', '#2F5A58'][(i + k) % 3]} opacity={0.75} />
						))}
						<rect x={0} y={y + 52} width={1080} height={6} fill={withAlpha('#FFF1CF', 0.35)} />
						{new Array(8).fill(0).map((_, k) => (
							<rect key={`p${k}`} x={k * 140} y={y + 46} width={14} height={130} fill="#3A3F60" />
						))}
					</g>
				);
			})}
			{/* Dachkante + Hütten */}
			<rect x={0} y={ROOF - 30} width={1080} height={40} fill="#3E4466" />
			<rect x={0} y={ROOF - 34} width={1080} height={6} fill={withAlpha(XC.gold, 0.6 * lit)} />
			<LightString x1={0} y1={ROOF - 300} x2={1080} y2={ROOF - 320} sag={50} n={22} seed="cal" on={lit} />
			<Hut x={40} base={ROOF - 30} w={300} lit={lit} seed="h1" />
			<Hut x={390} base={ROOF - 30} w={300} lit={lit} seed="h2" />
			<Hut x={740} base={ROOF - 30} w={300} lit={lit} seed="h3" />
			{[350, 700].map((x) => (
				<g key={x}>
					<rect x={x + 4} y={ROOF - 120} width={32} height={90} fill="#5A3A2A" />
					<path d={`M${x - 20} ${ROOF - 110} L${x + 20} ${ROOF - 240} L${x + 60} ${ROOF - 110} Z`} fill={XC.pine} />
				</g>
			))}
			<Crowd y={ROOF - 32} width={1080} n={10} seed="cac" scale={0.95} />
			{/* Straßenebene */}
			<rect x={0} y={3260} width={1080} height={140} fill="#151626" />
			<rect x={0} y={3256} width={1080} height={8} fill={withAlpha(XC.gold, 0.3)} />
			{new Array(5).fill(0).map((_, i) => (
				<circle key={i} cx={100 + i * 220} cy={3230} r={10} fill={XC.warm} opacity={0.4 + 0.3 * Math.sin(frame / 9 + i)} />
			))}
		</svg>
	);
};

/* ------------------------------------------------------------------ Main + Eiserner Steg */

/** Eiserner Steg (stilisiert): Fachwerk-Fußgängerbrücke mit Bögen über drei Felder, Steinpfeiler. */
const IronBridge: React.FC<{y: number; x0: number; x1: number; lit: number}> = ({y, x0, x1, lit}) => {
	const frame = useCurrentFrame();
	const spans = [0, 0.3, 0.7, 1];
	const L = x1 - x0;
	const parts: React.ReactNode[] = [];
	for (let s = 0; s < 3; s++) {
		const a = x0 + spans[s] * L;
		const b = x0 + spans[s + 1] * L;
		const rise = s === 1 ? 70 : 46;
		parts.push(<path key={`arc${s}`} d={`M${a} ${y} Q${(a + b) / 2} ${y - rise * 2} ${b} ${y}`} fill="none" stroke="#5E6CA8" strokeWidth={7} />);
		const n = s === 1 ? 14 : 9;
		for (let k = 1; k < n; k++) {
			const t = k / n;
			const xx = a + (b - a) * t;
			const yy = y - rise * 2 * 2 * t * (1 - t);
			parts.push(<line key={`v${s}${k}`} x1={xx} y1={y} x2={xx} y2={yy} stroke="#5E6CA8" strokeWidth={2.4} />);
			parts.push(<circle key={`l${s}${k}`} cx={xx} cy={yy - 4} r={3} fill={XC.warm} opacity={(0.5 + 0.5 * Math.sin(frame / 6 + k + s)) * lit} />);
		}
	}
	return (
		<g>
			{parts}
			<rect x={x0} y={y} width={L} height={12} fill="#4E5A92" />
			{[0.3, 0.7].map((t) => (
				<rect key={t} x={x0 + t * L - 16} y={y + 10} width={32} height={60} fill="#5A5470" />
			))}
		</g>
	);
};

/** Dom (stilisiert): gotischer Westturm mit Kuppelhelm. */
const DomTower: React.FC<{x: number; base: number; s: number; lit: number}> = ({x, base, s, lit}) => (
	<g transform={`translate(${x} ${base}) scale(${s})`}>
		<rect x={-50} y={-420} width={100} height={420} fill="#6A4E58" stroke="#2A1C24" strokeWidth={3} />
		<rect x={-40} y={-520} width={80} height={100} fill="#6E525C" stroke="#2A1C24" strokeWidth={3} />
		<path d="M-40 -520 Q0 -620 40 -520 Z" fill="#4A3A48" stroke="#2A1C24" strokeWidth={3} />
		<path d="M-8 -600 L0 -660 L8 -600 Z" fill="#4A3A48" />
		{[-330, -230, -130].map((wy) => (
			<rect key={wy} x={-12} y={wy} width={24} height={56} rx={12} fill={XC.window} opacity={0.35 * lit} />
		))}
	</g>
);

/** Flug über den Main (Blick flussabwärts nach Westen): Wasser läuft perspektivisch zum Horizont, links das Sachsenhäuser Ufer mit dem
 * main Weihnachtszauber am Anleger (nur dort Stände), rechts die Altstadt mit Dom, quer der Eiserne Steg, dahinter die Skyline.
 * `glide` 0–1: niedrige Vorwärtsfahrt mit leichter Drift zum Anleger. */
export const MainView: React.FC<{glide: number; lit?: number}> = ({glide, lit = 1}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('mv');
	const H = 1000; // Horizont
	const s = 1 + glide * 0.34;
	const fx = 540 - glide * 150;
	const fy = 1180;
	const reflections: React.ReactNode[] = [];
	const sources: [number, number, string][] = [
		[300, 1080, XC.gold],
		[380, 1070, XC.gold],
		[470, 1050, '#9FD4FF'],
		[560, 1040, XC.gold],
		[650, 1050, '#9FD4FF'],
		[760, 1070, XC.gold],
		[200, 1150, XC.gold],
		[120, 1220, XC.gold],
	];
	sources.forEach(([sx, sy, c], i) => {
		for (let k = 0; k < 9; k++) {
			const yy = sy + 20 + k * (14 + k * 5);
			const w = 14 + k * 7;
			reflections.push(<rect key={`${i}-${k}`} x={sx - w / 2 + Math.sin(frame / 8 + k + i) * (3 + k * 1.5)} y={yy} width={w} height={3 + k * 0.6} rx={2} fill={c} opacity={(0.55 - k * 0.05) * lit} />);
		}
	});
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#24306E" />
					<stop offset="40%" stopColor="#0E1E52" />
					<stop offset="100%" stopColor="#060E2E" />
				</linearGradient>
			</defs>
			<NightSky height={1920} seed="ms" tint="#3A2A66" />
			<g transform={`translate(540 1180) scale(${s}) translate(${-fx} ${-fy})`}>
				{/* Skyline am Horizont (Westen) */}
				<GlassTowers base={H + 6} lit={lit} scale={0.5} />
				{/* Altstadt-Ufer rechts mit Dom */}
				<DomTower x={860} base={H + 30} s={0.62} lit={lit} />
				{new Array(7).fill(0).map((_, i) => (
					<rect key={i} x={690 + i * 56} y={H - 10 - (i % 3) * 16} width={50} height={60 + (i % 3) * 16} fill={['#3A2E4A', '#4A3450', '#33304E'][i % 3]} />
				))}
				<path d={`M600 ${H + 40} L1300 ${H + 40} L1300 1920 L960 1920 Z`} fill="#17152C" />
				{/* Sachsenhäuser Ufer links */}
				<path d={`M-300 ${H + 40} L480 ${H + 40} L180 1920 L-300 1920 Z`} fill="#1A1830" />
				{/* Wasser */}
				<path d={`M480 ${H + 40} L600 ${H + 40} L960 1920 L180 1920 Z`} fill={`url(#${id}-w)`} />
				<path d={`M480 ${H + 40} L600 ${H + 40} L960 1920 L180 1920 Z`} fill="none" stroke={withAlpha('#9FD4FF', 0.15)} strokeWidth={3} />
				{reflections}
				{/* Eiserner Steg quer über den Fluss */}
				<IronBridge y={H + 92} x0={120} x1={960} lit={lit} />
				{/* main Weihnachtszauber am Anleger (vorne links, nur dort Stände) */}
				<LightString x1={-80} y1={1220} x2={330} y2={1130} sag={20} n={14} seed="mzl" on={lit} />
				<Booth x={-60} y={1330} w={180} roof={XC.redDeep} seed="mz1" lit={lit} />
				<Booth x={120} y={1270} w={150} roof={XC.pineDark} seed="mz2" lit={lit} goods="sweets" />
				<Booth x={265} y={1220} w={120} roof={XC.redDeep} seed="mz3" lit={lit} goods="craft" />
				<Crowd y={1380} width={380} n={7} seed="mzc" scale={0.9} x0={-40} />
				<path d={`M330 1240 L180 1920`} stroke={withAlpha(XC.gold, 0.5 * lit)} strokeWidth={6} />
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ Klassikstadt */

/** Generischer Oldtimer (Coupé-Silhouette, keine Marke, kein Modell). */
const ClassicCar: React.FC<{x: number; base: number; w: number; color: string; lit: number}> = ({x, base, w, color, lit}) => {
	const h = w * 0.34;
	return (
		<g>
			<ellipse cx={x + w / 2} cy={base + 4} rx={w * 0.55} ry={10} fill="#000000" opacity={0.4} />
			<path d={`M${x} ${base - h * 0.35} Q${x} ${base - h * 0.62} ${x + w * 0.12} ${base - h * 0.62} L${x + w * 0.3} ${base - h * 0.66} Q${x + w * 0.38} ${base - h} ${x + w * 0.52} ${base - h} H${x + w * 0.66} Q${x + w * 0.76} ${base - h} ${x + w * 0.8} ${base - h * 0.64} L${x + w * 0.96} ${base - h * 0.56} Q${x + w} ${base - h * 0.45} ${x + w} ${base - h * 0.3} V${base - h * 0.18} H${x} Z`} fill={color} />
			<path d={`M${x + w * 0.4} ${base - h * 0.68} Q${x + w * 0.45} ${base - h * 0.92} ${x + w * 0.54} ${base - h * 0.92} H${x + w * 0.64} Q${x + w * 0.72} ${base - h * 0.92} ${x + w * 0.75} ${base - h * 0.66} Z`} fill="#BFD4FF" opacity={0.5} />
			<path d={`M${x + w * 0.05} ${base - h * 0.5} H${x + w * 0.95}`} stroke="#FFE3A3" strokeWidth={3} opacity={0.6 * lit} />
			<path d={`M${x + w * 0.2} ${base - h * 0.7} Q${x + w * 0.5} ${base - h * 0.82} ${x + w * 0.8} ${base - h * 0.6}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} fill="none" />
			{[0.2, 0.78].map((t) => (
				<g key={t}>
					<circle cx={x + w * t} cy={base - h * 0.16} r={h * 0.22} fill="#11121E" />
					<circle cx={x + w * t} cy={base - h * 0.16} r={h * 0.11} fill="#C8CEE6" />
				</g>
			))}
			<circle cx={x + w * 0.97} cy={base - h * 0.4} r={5} fill={XC.warm} opacity={0.9 * lit} />
		</g>
	);
};

const BrickFacade: React.FC<{x: number; base: number; w: number; h: number; lit: number}> = ({x, base, w, h, lit}) => {
	const floors = 4;
	const cols = Math.floor(w / 92);
	const fh = h / floors;
	return (
		<g>
			<rect x={x} y={base - h} width={w} height={h} fill="#8A3F2E" />
			{new Array(Math.floor(h / 14)).fill(0).map((_, i) => (
				<line key={i} x1={x} y1={base - h + i * 14} x2={x + w} y2={base - h + i * 14} stroke="#6E2F22" strokeWidth={1.2} opacity={0.6} />
			))}
			{new Array(floors).fill(0).map((_, f) =>
				new Array(cols).fill(0).map((_, c) => {
					const wx = x + 22 + c * 92;
					const wy = base - h + f * fh + fh * 0.18;
					const ww = 56;
					const wh = fh * 0.62;
					return <path key={`${f}${c}`} d={`M${wx} ${wy + wh} V${wy + ww / 2} Q${wx + ww / 2} ${wy - ww * 0.1} ${wx + ww} ${wy + ww / 2} V${wy + wh} Z`} fill={XC.window} opacity={(random(`kw-${f}-${c}`) > 0.3 ? 0.8 : 0.3) * lit} stroke="#5A2418" strokeWidth={4} />;
				}),
			)}
			<rect x={x} y={base - h - 16} width={w} height={16} fill="#6E2F22" />
		</g>
	);
};

/** Klassikstadt: `inside` 0 = Innenhof vor der Backsteinfassade, 1 = durch das Hallentor in die Halle mit Autoklassikern. */
export const KlassikView: React.FC<{inside: number; lit?: number}> = ({inside, lit = 1}) => {
	const G = 1340;
	const s = 1 + inside * 2.6;
	const hallO = Math.max(0, Math.min(1, (inside - 0.45) / 0.35));
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<NightSky height={1920} seed="ks" tint="#3A2A4E" />
			<g transform={`translate(540 ${G - 260}) scale(${s}) translate(-540 ${-(G - 260)})`} opacity={1 - hallO}>
				<BrickFacade x={-40} base={G - 40} w={1160} h={760} lit={lit} />
				{/* Hallentor */}
				<path d={`M400 ${G - 40} V${G - 330} Q540 ${G - 440} 680 ${G - 330} V${G - 40} Z`} fill="#FFD9A0" opacity={0.85 * lit} stroke="#5A2418" strokeWidth={8} />
				<ClassicCar x={430} base={G - 50} w={220} color="#B8323F" lit={lit} />
				<rect x={-40} y={G - 40} width={1160} height={700} fill="#24202E" />
				<LightString x1={0} y1={G - 250} x2={380} y2={G - 220} sag={30} n={12} seed="kl1" on={lit} />
				<LightString x1={700} y1={G - 220} x2={1080} y2={G - 250} sag={30} n={12} seed="kl2" on={lit} />
				<Booth x={30} y={G + 60} w={190} roof={XC.redDeep} seed="kb1" lit={lit} goods="sweets" />
				<Booth x={240} y={G + 40} w={150} roof={XC.pineDark} seed="kb2" lit={lit} goods="craft" />
				<Booth x={700} y={G + 40} w={150} roof={XC.redDeep} seed="kb3" lit={lit} />
				<Booth x={870} y={G + 60} w={190} roof={XC.pineDark} seed="kb4" lit={lit} goods="deco" />
				<Crowd y={G + 210} width={1080} n={13} seed="kc" scale={1.1} />
			</g>
			{/* Halle mit Autoklassikern */}
			<g opacity={hallO}>
				<rect x={0} y={0} width={1080} height={1920} fill="#1C1620" />
				<rect x={0} y={0} width={1080} height={1920} fill={withAlpha('#FFB45C', 0.08)} />
				{new Array(5).fill(0).map((_, i) => (
					<g key={i}>
						<rect x={60 + i * 200} y={520} width={150} height={6} fill="#4A3A40" />
						<circle cx={135 + i * 200} cy={560} r={22} fill={XC.warm} opacity={0.65 * lit} />
						<circle cx={135 + i * 200} cy={560} r={70} fill={withAlpha(XC.gold, 0.12 * lit)} />
					</g>
				))}
				{/* Glasboxen */}
				{[80, 560].map((bx) => (
					<rect key={bx} x={bx} y={760} width={440} height={300} fill="#BFD4FF" opacity={0.08} stroke="#BFD4FF" strokeOpacity={0.35} strokeWidth={4} />
				))}
				<ClassicCar x={110} base={1040} w={380} color="#2F6E5A" lit={lit} />
				<ClassicCar x={590} base={1040} w={380} color="#D9C7A0" lit={lit} />
				<ClassicCar x={300} base={1300} w={480} color="#B8323F" lit={lit} />
				<rect x={0} y={1320} width={1080} height={600} fill="#120E16" />
				<LightString x1={0} y1={640} x2={1080} y2={620} sag={60} n={26} seed="kh" on={lit} />
				{/* kleiner Weihnachtsbaum */}
				<path d="M920 1300 L990 1120 L1060 1300 Z" fill={XC.pine} />
				{new Array(7).fill(0).map((_, i) => (
					<circle key={i} cx={960 + (i % 3) * 22} cy={1180 + i * 16} r={7} fill={i % 2 ? XC.red : XC.gold} />
				))}
			</g>
		</svg>
	);
};
