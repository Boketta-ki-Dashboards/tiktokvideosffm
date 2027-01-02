import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import statesData from '../../../data/maps/deutschland-bundeslaender.json';
import {clamp, EASE_IN_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {COLORS, FONTS} from '../../../theme/tokens';
import {germanyGeo} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {de, HESSEN_GRUPPEN} from '../data/fakten';

/**
 * Bausteine #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“: Farbwelt (dunkle Basis + Petrol/Medizinblau, Bernstein NUR für Anstiege,
 * warmes Licht für Prävention – kein Alarmrot), gestapelte 3D-Säulen (Basis 2024 + Zuwachs 2025), neutrale Personensymbole,
 * 2×2-Tabelle, Hessen-Hervorhebung für die Deutschlandkarte, 3D-Kalenderkarte.
 */
export const KC = {
	petrol: '#2BB3B1',
	med: '#5AB0FF',
	amber: '#FFA94D',
	warm: '#FFD39A',
	ink: '#06101F',
	panel: 'rgba(6,14,30,0.9)',
	neutral: '#8FB8D8',
	/** „offen“ – gedämpftes Gold mit Fragezeichen (≠ Bernstein der Anstiege). */
	offen: '#F2C14E',
} as const;

/* ------------------------------------------------------------------ neutrale Personensymbole */

/** Neutrales Personensymbol (ohne Geschlechtsmerkmale, ohne Gesicht). */
export const PersonMark: React.FC<{size?: number; color?: string; opacity?: number}> = ({size = 40, color = KC.neutral, opacity = 1}) => (
	<svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{opacity, overflow: 'visible'}}>
		<circle cx={20} cy={11} r={8.5} fill={color} />
		<path d="M5,48 C5,32 11,24 20,24 C29,24 35,32 35,48 Z" fill={color} />
	</svg>
);

/* ------------------------------------------------------------------ gestapelte 3D-Säule */

/**
 * 3D-Säule aus Basis (2024, neutral) und Zuwachs (2025, Bernstein). `grow` 0–1 lässt die Basis wachsen, `rise` 0–1 den Zuwachs.
 * Höhe proportional zum Wert (`max` = volle Höhe) – gleiche Skala für alle Säulen einer Szene.
 */
export const StackColumn: React.FC<{base: number; plus: number; max: number; height: number; width?: number; depth?: number; color?: string; grow: number; rise: number; highlight?: number}> = ({base, plus, max, height, width = 150, depth = 46, color = KC.petrol, grow, rise, highlight = 0}) => {
	const gid = useSvgId('stack');
	const hb = (base / max) * height * grow;
	const hp = (plus / max) * height * rise;
	const H = height + depth;
	const W = width + depth;
	const yb = H - hb;
	const yp = yb - hp;
	const dx = depth;
	const dy = depth * 0.6;
	const block = (y0: number, y1: number, c: string, key: string) =>
		y1 - y0 < 0.5 ? null : (
			<g key={key}>
				<rect x={0} y={y0} width={width} height={y1 - y0} fill={`url(#${gid}-${key})`} />
				<polygon points={`${width},${y0} ${width + dx},${y0 - dy} ${width + dx},${y1 - dy} ${width},${y1}`} fill={withAlpha(c, 0.42)} />
				<polygon points={`${width},${y0} ${width + dx},${y0 - dy} ${width + dx},${y1 - dy} ${width},${y1}`} fill="rgba(0,0,0,0.38)" />
			</g>
		);
	const top = Math.min(yb, yp);
	const topColor = hp > 0.5 ? KC.amber : color;
	return (
		<svg width={W} height={H} viewBox={`0 ${-dy} ${W} ${H + dy}`} style={{overflow: 'visible'}}>
			<defs>
				{[
					['b', color],
					['p', KC.amber],
				].map(([k, c]) => (
					<linearGradient key={k} id={`${gid}-${k}`} x1="0" x2="1" y1="0" y2="0">
						<stop offset="0" stopColor={withAlpha(c, 0.95)} />
						<stop offset="1" stopColor={withAlpha(c, 0.62)} />
					</linearGradient>
				))}
			</defs>
			<polygon points={`0,${H} ${dx},${H - dy} ${width + dx},${H - dy} ${width},${H}`} fill={withAlpha(color, 0.18)} stroke={withAlpha(color, 0.6)} strokeWidth={2} strokeDasharray="6 6" />
			{block(yb, H, color, 'b')}
			{block(yp, yb, KC.amber, 'p')}
			{hb + hp > 1 ? <polygon points={`0,${top} ${dx},${top - dy} ${width + dx},${top - dy} ${width},${top}`} fill={withAlpha(topColor, 0.85)} stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={1.5} /> : null}
			{hp > 0.5 ? <line x1={0} x2={width} y1={yb} y2={yb} stroke={withAlpha('#FFFFFF', 0.85)} strokeWidth={3} strokeDasharray="8 6" /> : null}
			{highlight > 0 ? <rect x={-8} y={top - dy - 8} width={W + 8} height={H - top + dy + 8} rx={10} fill="none" stroke={withAlpha(KC.amber, highlight * 0.9)} strokeWidth={4} /> : null}
			<rect x={10} y={top + 8} width={10} height={Math.max(0, H - top - 16)} rx={5} fill={withAlpha('#FFFFFF', 0.2)} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Studio-Boden */

/** Perspektivischer Studioboden (Raster) mit weichem Lichtkegel – für die Demografie-Szenen. */
export const StudioFloor: React.FC<{top: number; height: number; glow?: number}> = ({top, height, glow = 1}) => {
	const frame = useCurrentFrame();
	const gid = useSvgId('studio');
	const lines = 14;
	return (
		<svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} style={{position: 'absolute', left: 0, top}}>
			<defs>
				<radialGradient id={gid} cx="0.5" cy="0.35" r="0.65">
					<stop offset="0" stopColor={KC.petrol} stopOpacity={0.32 * glow} />
					<stop offset="1" stopColor={KC.petrol} stopOpacity={0} />
				</radialGradient>
			</defs>
			<polygon points={`140,0 940,0 1180,${height} -100,${height}`} fill="#0A1C30" />
			<polygon points={`140,0 940,0 1180,${height} -100,${height}`} fill={`url(#${gid})`} />
			{new Array(lines).fill(0).map((_, i) => {
				const t = i / (lines - 1);
				const y = Math.pow(t, 1.6) * height;
				const half = 400 + 240 * (y / height) * 2.2;
				return <line key={`h${i}`} x1={540 - half} x2={540 + half} y1={y} y2={y} stroke={withAlpha(KC.med, 0.16)} strokeWidth={1.5} />;
			})}
			{new Array(13).fill(0).map((_, i) => {
				const u = (i - 6) / 6;
				return <line key={`v${i}`} x1={540 + u * 400} y1={0} x2={540 + u * 640} y2={height} stroke={withAlpha(KC.med, 0.14)} strokeWidth={1.5} />;
			})}
			{new Array(10).fill(0).map((_, i) => {
				const x = 120 + random(`st-p-${i}`) * 840;
				const y = ((random(`st-q-${i}`) * height + frame * (0.4 + random(`st-r-${i}`) * 0.5)) % height);
				return <circle key={`p${i}`} cx={x} cy={y} r={2} fill={withAlpha('#BFEFFF', 0.25)} />;
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ 2×2-Tabelle */

export type TableCell = {key: keyof typeof HESSEN_GRUPPEN; on: number; highlight?: number};

/** 2×2-Tabelle Alter × Geschlecht (2025, stationäre Fälle) + Summenzeile. Zellen erscheinen über `on`. */
export const GroupTable: React.FC<{cells: TableCell[]; total: number; width?: number; activeRow?: '1014' | '1519' | null; scale?: number}> = ({cells, total, width = 900, activeRow = null, scale = 1}) => {
	const cell = (k: keyof typeof HESSEN_GRUPPEN) => cells.find((c) => c.key === k) ?? {key: k, on: 0, highlight: 0};
	const head = (t: string) => (
		<div style={{flex: 1, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24 * scale, letterSpacing: 1.5, color: withAlpha('#FFFFFF', 0.78)}}>{t}</div>
	);
	const row = (label: string, rowKey: '1014' | '1519', a: keyof typeof HESSEN_GRUPPEN, b: keyof typeof HESSEN_GRUPPEN) => {
		const active = activeRow === rowKey;
		return (
			<div style={{display: 'flex', alignItems: 'stretch', gap: 10 * scale, padding: `${6 * scale}px 0`, borderRadius: 14, background: active ? withAlpha(KC.petrol, 0.14) : 'transparent'}}>
				<div style={{width: 190 * scale, display: 'flex', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28 * scale, color: active ? KC.petrol : COLORS.text, paddingLeft: 12 * scale}}>{label}</div>
				{[a, b].map((k) => {
					const c = cell(k);
					const v = HESSEN_GRUPPEN[k].v2025;
					return (
						<div key={k} style={{flex: 1, height: 74 * scale, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2.5px ${c.on > 0.5 ? 'solid' : 'dashed'} ${withAlpha(c.highlight ? KC.amber : KC.neutral, c.on > 0.5 ? 0.85 : 0.45)}`, background: withAlpha(KC.petrol, 0.06 + 0.12 * c.on)}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46 * scale, color: COLORS.text, opacity: c.on, translate: `0 ${(1 - c.on) * 12}px`, fontVariantNumeric: 'tabular-nums'}}>{de(v)}</span>
							{c.on < 0.5 ? <span style={{position: 'absolute', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30 * scale, color: withAlpha('#FFFFFF', 0.3 * (1 - c.on))}}>…</span> : null}
						</div>
					);
				})}
			</div>
		);
	};
	return (
		<div style={{width, padding: `${16 * scale}px ${18 * scale}px`, borderRadius: 24, background: KC.panel, border: `2.5px solid ${withAlpha(KC.med, 0.55)}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 6 * scale}}>
			<div style={{display: 'flex', gap: 10 * scale}}>
				<div style={{width: 190 * scale}} />
				{head('JUNGEN')}
				{head('MÄDCHEN')}
			</div>
			{row('10–14', '1014', 'jungen1014', 'maedchen1014')}
			{row('15–19', '1519', 'jungen1519', 'maedchen1519')}
			<div style={{marginTop: 6 * scale, paddingTop: 10 * scale, borderTop: `2px solid ${withAlpha('#FFFFFF', 0.18)}`, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 12 * scale}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40 * scale, color: COLORS.text}}>{de(total)}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25 * scale, letterSpacing: 1.5, color: KC.petrol}}>FÄLLE INSGESAMT</span>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Deutschlandkarte: Hessen hervorgehoben */

type StatesFile = {states: {name: string; iso: string; rings: [number, number][][]}[]};
/** Umriss eines Bundeslands in Ebenenkoordinaten der `GermanyPlane` (Natural Earth Admin 1). */
export const statePathDE = (iso: string): string => {
	const {project} = germanyGeo();
	const st = (statesData as unknown as StatesFile).states.find((s) => s.iso === iso);
	if (!st) return '';
	return st.rings
		.map(
			(ring) =>
				ring
					.map(([lon, lat], i) => {
						const [x, y] = project([lon, lat]);
						return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
					})
					.join('') + 'Z',
		)
		.join('');
};
export const FRANKFURT_LL: [number, number] = [8.6821, 50.1109];

/** Hessen in Petrol (KEIN Rot, keine Heatmap), Frankfurt als Lichtpunkt; `germany` hellt die übrige Landmasse dezent auf. */
export const HessenOverlay: React.FC<{hessen: number; frankfurt: number; pulse?: number}> = ({hessen, frankfurt, pulse = 1}) => {
	const frame = useCurrentFrame();
	const he = React.useMemo(() => statePathDE('DE-HE'), []);
	const [fx, fy] = germanyGeo().project(FRANKFURT_LL);
	const p = 0.6 + 0.4 * Math.sin(frame / 8);
	return (
		<g>
			{hessen > 0 ? (
				<g opacity={hessen}>
					<path d={he} fill={withAlpha(KC.petrol, 0.34)} stroke={KC.petrol} strokeWidth={3.5} strokeLinejoin="round" />
					<path d={he} fill="none" stroke={withAlpha(KC.petrol, 0.3 * p * pulse)} strokeWidth={16} strokeLinejoin="round" />
				</g>
			) : null}
			{frankfurt > 0 ? (
				<g opacity={frankfurt}>
					<circle cx={fx} cy={fy} r={22 + 6 * p} fill={withAlpha('#FFFFFF', 0.12)} />
					<circle cx={fx} cy={fy} r={9} fill="#FFFFFF" />
				</g>
			) : null}
		</g>
	);
};

/* ------------------------------------------------------------------ 3D-Kalenderkarte */

/** Abreißkalender als CSS-3D-Karte (Vorderseite + gestapelte Blätter als Tiefe). */
export const CalendarCard3D: React.FC<{year: string; lines: string[]; sub: string; rotY: number; rotX: number; on: number; flip?: number}> = ({year, lines, sub, rotY, rotX, on, flip = 1}) => {
	const sheets = 8;
	const face = (
		<div style={{width: 580, height: 430, borderRadius: 30, background: 'linear-gradient(160deg, #F7FBFF 0%, #DCEAF5 100%)', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.8)', overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
			<div style={{height: 110, background: `linear-gradient(90deg, ${KC.petrol}, ${KC.med})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 70, position: 'relative'}}>
				{[0, 1, 2, 3].map((i) => (
					<div key={i} style={{width: 22, height: 44, borderRadius: 11, background: '#0B2033', marginTop: -70, boxShadow: '0 0 0 4px #C9D6E2'}} />
				))}
			</div>
			<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 150, lineHeight: 0.9, letterSpacing: -4, color: '#0B2033', opacity: flip, translate: `0 ${(1 - flip) * -30}px`}}>{year}</span>
				{lines.map((l) => (
					<span key={l} style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.5, color: '#0E4F5C', whiteSpace: 'nowrap'}}>
						{l}
					</span>
				))}
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: '#33506A', whiteSpace: 'nowrap'}}>{sub}</span>
			</div>
		</div>
	);
	return (
		<div style={{transform: `perspective(1600px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${0.85 + 0.15 * on})`, transformStyle: 'preserve-3d', position: 'relative', opacity: Math.min(1, on * 1.6)}}>
			{new Array(sheets).fill(0).map((_, i) => (
				<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 30, background: i === sheets - 1 ? '#1A2E44' : '#B8C9D8', transform: `translateZ(${-(i + 1) * 4}px)`, boxShadow: i === sheets - 1 ? '0 40px 80px rgba(0,0,0,0.6)' : undefined}} />
			))}
			<div style={{position: 'relative', transform: 'translateZ(1px)'}}>{face}</div>
		</div>
	);
};

/* ------------------------------------------------------------------ bunte, leere Blätter (keine Originalplakate) */

/** Farbige, leere Papierbögen an einer Pinnwand – symbolisch für Schülerarbeiten; bewusst ohne Motive/Texte. */
export const ColorSheets: React.FC<{width: number; on: number; seed?: string}> = ({width, on, seed = 'cs'}) => {
	const frame = useCurrentFrame();
	const colors = ['#FF8FA3', '#FFD166', '#7BE0C3', '#8EC5FF', '#C9A7FF', '#FFB07A', '#9BE38B', '#FF9ED8'];
	const n = 8;
	const gap = 14;
	const w = (width - gap * (n / 2 - 1)) / (n / 2);
	return (
		<div style={{position: 'relative', width, height: w * 1.3 * 2 + gap}}>
			{colors.map((c, i) => {
				const col = i % (n / 2);
				const row = Math.floor(i / (n / 2));
				const d = interpolate(on, [i / n, i / n + 0.35], [0, 1], {...clamp, easing: EASE_IN_OUT});
				const rot = (random(`${seed}-r-${i}`) - 0.5) * 10 + Math.sin(frame / 30 + i) * 1.2;
				return (
					<div key={c} style={{position: 'absolute', left: col * (w + gap), top: row * (w * 1.3 + gap), width: w, height: w * 1.3, borderRadius: 8, background: `linear-gradient(160deg, ${c} 0%, ${withAlpha(c, 0.75)} 100%)`, boxShadow: '0 10px 24px rgba(0,0,0,0.45)', rotate: `${rot}deg`, opacity: d, translate: `0 ${(1 - d) * 40}px`}}>
						<div style={{position: 'absolute', left: '50%', top: 8, width: 14, height: 14, borderRadius: 7, translate: '-50% 0', background: '#F4F4F4', boxShadow: '0 2px 4px rgba(0,0,0,0.5)'}} />
					</div>
				);
			})}
		</div>
	);
};
