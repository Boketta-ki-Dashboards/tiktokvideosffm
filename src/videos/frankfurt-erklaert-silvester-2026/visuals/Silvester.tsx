import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CityPlane, cityPlaneXY} from '../../../components/map/CityPlane';
import {type CityMapData, projectLatLon} from '../../../components/map/CityStreetMap';
import type {PlaneBillboard, PlaneCamera} from '../../../components/map/TiltedPlane';
import mapData from '../../../data/maps/frankfurt-silvester-innenstadt-main.json';
import {clamp, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {BRIDGES, type LatLon, SQUARES, TIMELINE, type TimelineId, type ZoneKind, ZONES} from '../data/silvester.ts';

/**
 * Bildbausteine #23 (Silvester / Feuerwerksverbotszonen): nächtliche 2,5D-Innenstadtkarte mit schematischen Zonen (bisher / Erweiterung 2026/27),
 * stilisierte Hochhäuser, Zeitleiste 29.09. → 31.12., Verbotssymbol, Uhr 20 → 6 Uhr, Feuerwerks-Glyphen der Kategorie F2. Alles eigene
 * Vektorzeichnungen; Karte aus OpenStreetMap (ODbL), Hinweis „© OpenStreetMap-Mitwirkende“ zeigt die Szene.
 */

export const ZONE_COLOR: Record<ZoneKind, string> = {bisher: '#7FD6FF', neu: '#FF8A3D'};
export const SV = {
	night: '#05071A',
	amber: '#FFC857',
	green: '#3DDC97',
	red: '#FF4D5E',
	yellow: COLORS.signal,
	cool: '#9FB4FF',
} as const;

/* ------------------------------------------------------------------ Karte */

export const ZMAP = mapData as unknown as CityMapData;
export const ZK = 0.5;
export const zxy = (ll: LatLon) => cityPlaneXY(ZMAP, ZK, ll);
export const ZMAP_ANCHOR: [number, number] = [540, 1000];

/** Kamera auf einen Geopunkt (px der Ebene). */
export const camAt = (ll: LatLon, zoom: number, tilt: number, rotate: number): PlaneCamera => {
	const [x, y] = zxy(ll);
	return {x, y, zoom, tilt, rotate};
};

/** Übersicht Main + Zeil, Fahrt entlang des Mains, Zeil-Blick. */
export const CAM_OVERVIEW = camAt([50.1093, 8.6795], 0.98, 50, -14);
export const CAM_COVER = camAt([50.1088, 8.6795], 0.92, 56, -16);
export const CAM_WEST = camAt([50.1052, 8.6738], 1.32, 54, -22);
export const CAM_EAST = camAt([50.1081, 8.6838], 1.3, 54, -12);
export const CAM_ZEIL = camAt([50.1125, 8.6828], 1.12, 52, -8);

const lineLen = (pts: [number, number][]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/** Zonenlinie im Karten-Koordinatensystem (Meter), Zeichnung über `draw` (0–1, Richtung West → Ost bzw. Nord → Süd). */
const ZonePath: React.FC<{pts: LatLon[]; width: number; color: string; draw: number; on: number; pulse: number}> = ({pts, width, color, draw, on, pulse}) => {
	if (on <= 0 || draw <= 0) return null;
	const m = pts.map((p) => projectLatLon(ZMAP, p));
	const len = lineLen(m);
	const d = 'M' + m.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
	const dash = {strokeDasharray: `${len * Math.min(1, draw)} ${len + 10}`};
	return (
		<g opacity={on}>
			<path d={d} fill="none" stroke={withAlpha(color, 0.16 + 0.08 * pulse)} strokeWidth={width * 1.9} strokeLinecap="round" strokeLinejoin="round" {...dash} />
			<path d={d} fill="none" stroke={withAlpha(color, 0.58)} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" {...dash} />
			<path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" {...dash} />
		</g>
	);
};

/** Zustand der Zonen: je Zonen-ID Deckkraft und Zeichenfortschritt. */
export type ZoneState = Record<string, {on: number; draw?: number}>;

/** stilisierte Hochhäuser des Bankenviertels (ungefähre Lage, keine bestimmten Gebäude; Höhe in Metern maßstäblich zur Karte). */
const TOWERS: {at: LatLon; m: number; crown: 'flat' | 'spire' | 'slant'}[] = [
	{at: [50.1103, 8.6741], m: 259, crown: 'spire'},
	{at: [50.1124, 8.6716], m: 200, crown: 'flat'},
	{at: [50.1092, 8.6712], m: 186, crown: 'slant'},
	{at: [50.1134, 8.6697], m: 155, crown: 'flat'},
	{at: [50.1081, 8.6733], m: 148, crown: 'slant'},
	{at: [50.1116, 8.6688], m: 166, crown: 'flat'},
];

const Tower: React.FC<{h: number; crown: 'flat' | 'spire' | 'slant'; seed: number}> = ({h, crown, seed}) => {
	const frame = useCurrentFrame();
	const w = Math.max(14, h * 0.2);
	const rows = Math.max(4, Math.floor(h / 7));
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
			{crown === 'spire' ? <line x1={w / 2} y1={-h * 0.14} x2={w / 2} y2={0} stroke="#8C9BDA" strokeWidth={1.5} /> : null}
			{crown === 'slant' ? <path d={`M0 ${h * 0.06} L${w} 0 V${h * 0.08} H0 Z`} fill="#3B4AA0" /> : null}
			<rect x={0} y={crown === 'slant' ? h * 0.06 : 0} width={w} height={h} fill="#1A2462" stroke="#4A5BC0" strokeWidth={1} />
			<rect x={w * 0.55} y={crown === 'slant' ? h * 0.06 : 0} width={w * 0.45} height={h} fill="#0F1642" opacity={0.7} />
			{new Array(rows).fill(0).map((_, k) => (
				<rect key={k} x={2} y={4 + k * 7} width={w - 4} height={1.8} fill="#FFD98A" opacity={(k * 5 + seed) % 7 === 0 ? 0.12 : 0.3 + 0.12 * Math.sin(frame / 14 + k + seed)} />
			))}
			<circle cx={w / 2} cy={crown === 'spire' ? -h * 0.14 : 2} r={1.8} fill="#FF4D5E" opacity={0.5 + 0.5 * Math.sin(frame / 6 + seed)} />
		</svg>
	);
};

/** Schwebendes Etikett über der Karte (Billboard, nicht im 3D-Kontext). */
export const MapLabel: React.FC<{text: string; color: string; on: number; dx?: number; lift?: number; size?: number}> = ({text, color, on, dx = 0, lift = 26, size = 21}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.7 + 0.3 * on), transformOrigin: '50% 100%', translate: `${dx}px 0`}}>
		<div style={{padding: '4px 11px 5px', borderRadius: 10, background: 'rgba(8,10,28,0.94)', border: `2.5px solid ${color}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.8, color: COLORS.text, whiteSpace: 'nowrap', boxShadow: `0 8px 20px rgba(0,0,0,0.5), 0 0 14px ${withAlpha(color, 0.35)}`}}>{text}</div>
		<div style={{width: 2.5, height: lift, background: `linear-gradient(${color}, ${withAlpha(color, 0.05)})`}} />
	</div>
);

export type ZoneLabel = {key: string; at: LatLon; text: string; color: string; on: number; dx?: number; lift?: number; size?: number};

/** Bodenkreise für Hauptwache/Konstablerwache (Teil der Zeil-Zone laut Stadt). */
const SquareRings: React.FC<{on: number; pulse: number}> = ({on, pulse}) => (
	<g opacity={on}>
		{SQUARES.map((s) => {
			const [x, y] = projectLatLon(ZMAP, s.at);
			return (
				<g key={s.id}>
					<circle cx={x} cy={y} r={78 + 14 * pulse} fill={withAlpha(ZONE_COLOR.bisher, 0.18)} />
					<circle cx={x} cy={y} r={54} fill={withAlpha(ZONE_COLOR.bisher, 0.4)} stroke={ZONE_COLOR.bisher} strokeWidth={9} />
				</g>
			);
		})}
	</g>
);

/** Punkte entlang einer Linie im Abstand von ≈ `step` Metern (für Leuchtperlen über den Dächern). */
const beads = (pts: LatLon[], step: number): LatLon[] => {
	const out: LatLon[] = [];
	for (let i = 1; i < pts.length; i++) {
		const [a, b] = [projectLatLon(ZMAP, pts[i - 1]), projectLatLon(ZMAP, pts[i])];
		const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
		for (let k = i === 1 ? 0 : 1; k <= n; k++) out.push([pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * k) / n, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * k) / n]);
	}
	return out;
};

/** Leuchtperle (Billboard über den Gebäuden) – macht schmale Zonen wie die Zeil zwischen den Häusern sichtbar. */
const Bead: React.FC<{color: string; size: number; on: number}> = ({color, size, on}) => (
	<div style={{width: size, height: size, marginTop: -size / 2, borderRadius: size, background: color, opacity: on, boxShadow: `0 0 ${size * 1.4}px ${withAlpha(color, 0.9)}, 0 0 ${size * 0.5}px #FFFFFF`}} />
);

/** Nächtliche 2,5D-Innenstadtkarte mit Main, Brücken, Zeil und den schematischen Zonen. */
export const ZoneMap: React.FC<{camera: PlaneCamera; anchor?: [number, number]; zones: ZoneState; squares?: number; labels?: ZoneLabel[]; cold?: number}> = ({camera, anchor = ZMAP_ANCHOR, zones, squares = 0, labels = [], cold = 0}) => {
	const frame = useCurrentFrame();
	const pulse = 0.5 + 0.5 * Math.sin(frame / 9);
	const towers: PlaneBillboard[] = TOWERS.map((t, i) => {
		const [x, y] = zxy(t.at);
		return {key: `tw-${i}`, x, y, z: 2, node: <Tower h={t.m * ZK * camera.zoom * 0.85} crown={t.crown} seed={i} />};
	});
	const zeilOn = zones.zeil?.on ?? 0;
	const zeilBeads: PlaneBillboard[] =
		zeilOn > 0
			? beads(ZONES.find((z) => z.id === 'zeil')!.pts, 34).map((p, i) => {
					const [x, y] = zxy(p);
					return {key: `zb-${i}`, x, y, z: 14, node: <Bead color={ZONE_COLOR.bisher} size={Math.max(7, 9 * camera.zoom)} on={zeilOn * (0.75 + 0.25 * Math.sin(frame / 6 + i))} />};
				})
			: [];
	const labelBoards: PlaneBillboard[] = labels
		.filter((l) => l.on > 0)
		.map((l) => {
			const [x, y] = zxy(l.at);
			return {key: `lb-${l.key}`, x, y, z: 30, node: <MapLabel text={l.text} color={l.color} on={l.on} dx={l.dx} lift={l.lift} size={l.size} />};
		});
	return (
		<div style={{position: 'absolute', inset: 0, filter: cold > 0 ? `saturate(${1 - 0.6 * cold}) brightness(${1 - 0.25 * cold})` : undefined}}>
			<CityPlane
				map={ZMAP}
				k={ZK}
				camera={camera}
				anchor={anchor}
				perspective={1300}
				floors={6}
				tint="#2A2E6E"
				ground={{base: '#070A1E', parks: '#0B2224', water: '#0E2E66', squares: '#1A1E46', pedestrian: '#34386A'}}
				groundExtras={
					<g>
						{ZONES.map((z) => {
							const s = zones[z.id];
							if (!s) return null;
							return <ZonePath key={z.id} pts={z.pts} width={z.width} color={ZONE_COLOR[z.kind]} draw={s.draw ?? 1} on={s.on} pulse={pulse} />;
						})}
						<SquareRings on={squares} pulse={pulse} />
					</g>
				}
				markers={[...towers, ...zeilBeads, ...labelBoards]}
			/>
		</div>
	);
};

/** Mittelpunkt einer Linie (für Etiketten). */
export const midOf = (pts: LatLon[]): LatLon => {
	const a = pts[0];
	const b = pts[pts.length - 1];
	return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
};
export const BRIDGE_MID = {
	holbeinsteg: midOf(BRIDGES.holbeinsteg.pts),
	untermainbruecke: midOf(BRIDGES.untermainbruecke.pts),
	eisernersteg: midOf(BRIDGES.eisernersteg.pts),
	altebruecke: midOf(BRIDGES.altebruecke.pts),
};

/** Alle Zonen sichtbar (Titelbild, Hintergründe). */
export const ALL_ZONES: ZoneState = Object.fromEntries(ZONES.map((z) => [z.id, {on: 1, draw: 1}]));

/* ------------------------------------------------------------------ Legende */

export const LegendChip: React.FC<{kind: ZoneKind; text: string; size?: number; on?: number}> = ({kind, text, size = 23, on = 1}) => (
	<div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '7px 14px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2px solid ${withAlpha(ZONE_COLOR[kind], 0.7)}`, opacity: on}}>
		<span style={{width: 34, height: 14, borderRadius: 7, background: withAlpha(ZONE_COLOR[kind], 0.55), border: `2.5px solid ${ZONE_COLOR[kind]}`, boxShadow: `0 0 12px ${withAlpha(ZONE_COLOR[kind], 0.6)}`}} />
		<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

/* ------------------------------------------------------------------ Zeitleiste 29.09. → 31.12. */

/**
 * Zeitleiste mit fünf Stationen in gleichmäßigen Abständen (= Reihenfolge, nicht maßstäblich). Beschriftungen abwechselnd oben/unten.
 * `draw` zeichnet die Achse, `on(i)` blendet Stationen ein, `focus` hebt Stationen hervor, `dim` dämpft andere.
 */
export const Timeline: React.FC<{width: number; draw: number; on: (i: number) => number; focus?: Partial<Record<TimelineId, number>>; dim?: number; colors?: Partial<Record<TimelineId, string>>}> = ({width, draw, on, focus = {}, dim = 0, colors = {}}) => {
	const frame = useCurrentFrame();
	const n = TIMELINE.length;
	const pad = 70;
	const step = (width - 2 * pad) / (n - 1);
	const H = 250;
	const axisY = H / 2;
	return (
		<div style={{position: 'relative', width, height: H}}>
			<svg width={width} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<line x1={pad - 30} y1={axisY} x2={pad - 30 + (width - 2 * pad + 60) * draw} y2={axisY} stroke={withAlpha('#9FB4FF', 0.35)} strokeWidth={12} strokeLinecap="round" />
				<line x1={pad - 30} y1={axisY} x2={pad - 30 + (width - 2 * pad + 60) * draw} y2={axisY} stroke="#C9D4FF" strokeWidth={4} strokeLinecap="round" />
			</svg>
			{TIMELINE.map((t, i) => {
				const o = on(i);
				const f = focus[t.id] ?? 0;
				const color = colors[t.id] ?? (t.id === 'silvester' ? SV.yellow : t.id === 'beschluss' ? ZONE_COLOR.neu : '#C9D4FF');
				const above = i % 2 === 0;
				const x = pad + i * step;
				const fade = 1 - dim * (1 - f);
				const pulse = f > 0 ? 1 + 0.08 * f * Math.sin(frame / 5) : 1;
				return (
					<div key={t.id} style={{position: 'absolute', left: x, top: 0, height: H, opacity: o * fade}}>
						<div style={{position: 'absolute', left: -15, top: axisY - 15, width: 30, height: 30, borderRadius: 15, background: color, border: '4px solid #FFFFFF', boxSizing: 'border-box', scale: String((0.4 + 0.6 * o) * pulse * (1 + 0.25 * f)), boxShadow: `0 0 ${12 + 20 * f}px ${withAlpha(color, 0.9)}`}} />
						<div style={{position: 'absolute', left: 0, top: above ? 0 : axisY + 28, translate: '-50% 0', display: 'flex', flexDirection: above ? 'column-reverse' : 'column', alignItems: 'center', height: axisY - 28, justifyContent: 'flex-start', gap: 2}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34 + 6 * f, color, whiteSpace: 'nowrap', lineHeight: 1}}>{t.date}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{t.title}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{t.sub}</span>
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** x-Position einer Station (für Pfeile/Klammern über der Zeitleiste). */
export const timelineX = (width: number, i: number) => 70 + (i * (width - 140)) / (TIMELINE.length - 1);

/* ------------------------------------------------------------------ Verbotssymbol, Feuerwerks-Glyphen, Uhr */

/** Rakete als einfache Strichzeichnung. */
export const RocketGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#FFFFFF'}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<path d="M50 10 C62 22 64 40 60 62 H40 C36 40 38 22 50 10 Z" fill={withAlpha(color, 0.15)} stroke={color} strokeWidth={5} strokeLinejoin="round" />
		<path d="M40 50 L30 66 L40 64 M60 50 L70 66 L60 64" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
		<circle cx={50} cy={36} r={6} fill="none" stroke={color} strokeWidth={4} />
		<path d="M50 64 V90" stroke={color} strokeWidth={4} strokeDasharray="5 5" strokeLinecap="round" />
	</svg>
);

/** Verbotsschild: Rakete mit rotem Ring und Querbalken. */
export const NoFireworkSign: React.FC<{size: number; on?: number}> = ({size, on = 1}) => {
	const frame = useCurrentFrame();
	const glow = 0.6 + 0.4 * Math.sin(frame / 10);
	return (
		<div style={{position: 'relative', width: size, height: size, opacity: on, scale: String(0.6 + 0.4 * on)}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: size, background: 'radial-gradient(circle, rgba(255,255,255,0.97) 0%, #F2F4FF 70%)', boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 ${40 * glow}px ${withAlpha(SV.red, 0.55)}`}} />
			<div style={{position: 'absolute', inset: size * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<RocketGlyph size={size * 0.6} color="#1B1F3B" />
			</div>
			<svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0}}>
				<circle cx={50} cy={50} r={43} fill="none" stroke={SV.red} strokeWidth={11} />
				<line x1={20} y1={20} x2={80} y2={80} stroke={SV.red} strokeWidth={10} strokeLinecap="round" />
			</svg>
		</div>
	);
};

/** Feuerwerks-Glyphen der Kategorie F2 (Beispiele laut Stadt). */
export const F2Glyph: React.FC<{kind: 'rakete' | 'batterie' | 'fontaene' | 'knaller'; size: number; color: string}> = ({kind, size, color}) => {
	const p = {fill: 'none', stroke: color, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={size} height={size} viewBox="0 0 100 100">
			{kind === 'rakete' ? (
				<g>
					<path d="M50 12 C60 24 62 40 58 60 H42 C38 40 40 24 50 12 Z" {...p} fill={withAlpha(color, 0.15)} />
					<path d="M42 50 L33 64 M58 50 L67 64" {...p} />
					<path d="M50 60 V90" {...p} strokeDasharray="5 6" />
				</g>
			) : null}
			{kind === 'batterie' ? (
				<g>
					<rect x={18} y={40} width={64} height={46} rx={6} {...p} fill={withAlpha(color, 0.15)} />
					{[30, 50, 70].map((x) => (
						<circle key={x} cx={x} cy={52} r={6} {...p} />
					))}
					<path d="M30 34 L26 18 M50 34 V14 M70 34 L74 18" {...p} strokeDasharray="4 5" />
				</g>
			) : null}
			{kind === 'fontaene' ? (
				<g>
					<path d="M36 88 L42 56 H58 L64 88 Z" {...p} fill={withAlpha(color, 0.15)} />
					<path d="M50 52 C46 36 36 26 26 22 M50 52 V16 M50 52 C54 36 64 26 74 22" {...p} strokeDasharray="5 6" />
				</g>
			) : null}
			{kind === 'knaller' ? (
				<g>
					<rect x={30} y={44} width={40} height={40} rx={6} {...p} fill={withAlpha(color, 0.15)} transform="rotate(-18 50 64)" />
					<path d="M56 42 C60 32 70 28 76 20" {...p} />
					<path d="M76 20 L82 14 M78 24 L86 22 M72 16 L72 8" {...p} strokeWidth={3.5} />
				</g>
			) : null}
		</svg>
	);
};

/**
 * Uhr: Zifferblatt (12-Stunden-Darstellung) mit leuchtendem Bogen von 20 Uhr bis 6 Uhr (über Mitternacht = 10 Stunden).
 * `arc` 0–1 zeichnet den Bogen, der Stundenzeiger läuft mit.
 */
export const NightClock: React.FC<{size: number; arc: number; color?: string}> = ({size, arc, color = ZONE_COLOR.neu}) => {
	const r = 40;
	// 20 Uhr = 8 auf dem Zifferblatt (240°), 6 Uhr = 180° → im Uhrzeigersinn 10 Stunden = 300°
	const startDeg = 240;
	const sweep = 300 * Math.min(1, Math.max(0, arc));
	const pt = (deg: number, rr: number) => [50 + rr * Math.sin((deg * Math.PI) / 180), 50 - rr * Math.cos((deg * Math.PI) / 180)];
	const [sx, sy] = pt(startDeg, r);
	const [ex, ey] = pt(startDeg + sweep, r);
	const large = sweep > 180 ? 1 : 0;
	const hand = startDeg + sweep;
	const [hx, hy] = pt(hand, 24);
	return (
		<svg width={size} height={size} viewBox="0 0 100 100">
			<circle cx={50} cy={50} r={47} fill="#0D1236" stroke={withAlpha('#C9D4FF', 0.5)} strokeWidth={2.5} />
			{new Array(12).fill(0).map((_, i) => {
				const [x1, y1] = pt(i * 30, 44);
				const [x2, y2] = pt(i * 30, i % 3 === 0 ? 38 : 41);
				return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9D4FF" strokeWidth={i % 3 === 0 ? 2.4 : 1.2} />;
			})}
			{sweep > 0.5 ? <path d={`M${sx} ${sy} A${r} ${r} 0 ${large} 1 ${ex} ${ey}`} fill="none" stroke={withAlpha(color, 0.35)} strokeWidth={11} strokeLinecap="round" /> : null}
			{sweep > 0.5 ? <path d={`M${sx} ${sy} A${r} ${r} 0 ${large} 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" /> : null}
			<line x1={50} y1={50} x2={hx} y2={hy} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
			<line x1={50} y1={50} x2={pt(hand * 12, 33)[0]} y2={pt(hand * 12, 33)[1]} stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={2} strokeLinecap="round" />
			<circle cx={50} cy={50} r={3.5} fill={color} />
		</svg>
	);
};

/** Ein-/Ausblendwert mit Feder-ähnlichem Ausklang (für einfache Einblendungen). */
export const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});
