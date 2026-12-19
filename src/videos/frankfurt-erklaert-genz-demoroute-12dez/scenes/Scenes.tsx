import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {CityPlane, cityPlaneXY} from '../../../components/map/CityPlane';
import {type CityMapData, type LatLon, projectLatLon} from '../../../components/map/CityStreetMap';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera} from '../../../components/map/TiltedPlane';
import nordwestMap from '../../../data/maps/frankfurt-innenstadt-nordwest.json';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {ZEIL_CAMS, ZeilWelt} from '../../../formats/frankfurt-erklaert/visuals/ZeilWelt';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {NordendStreet} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Nordend';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {ROUTE_COVER_CAM, ROUTE_COVER_LAYOUT} from '../cover-layout';
import {AUFTAKT, PROGRAMM, ROUTE, type RouteId, SCHREIBWEISE, STATUS, VERANSTALTUNG, WAHRZEICHEN, ZEITEN} from '../data/fakten';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/** Episodenfarben: Gelb = Route laut Veranstaltungsleitung, Blau = Orientierung, Violett = Programm, Amber = offen. Kein Alarmrot. */
const Z = {
	blue: '#9EC2F0',
	violet: '#B7A9E6',
	amber: '#E8B65A',
	mint: '#7FE0C0',
	ink: '#0B1230',
	panel: 'rgba(8,12,32,0.93)',
} as const;

/* ------------------------------------------------------------------ Bausteine */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

/** Räumliche Typografie: gestapelte Schatten als Extrusion, Lichtkante, Schlagschatten. */
const Extruded: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number}> = ({text, size, color, side = '#22305E', depth = 10, glow = 0.25}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.025, color, whiteSpace: 'nowrap', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.75), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>
			{text}
		</span>
	);
};
const STEEL_SIDE = '#26386A';
const GOLD_SIDE = '#6E5410';

const Illu: React.FC<{text?: string; top: number; left?: number; opacity?: number}> = ({text = 'ILLUSTRATION · STILISIERT', top, left = LAYOUT.left, opacity = 1}) => (
	<div style={{position: 'absolute', left, top, opacity, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

const Panel: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = Z.blue, style}) => (
	<div style={{padding: '12px 18px', borderRadius: 20, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 18px 44px rgba(0,0,0,0.5)', ...style}}>{children}</div>
);

/** Statusplakette (immer mit Text, nie nur Farbe). */
const Chip: React.FC<{text: string; color?: string; size?: number}> = ({text, color = YELLOW, size = 17}) => (
	<span style={{display: 'inline-flex', alignItems: 'center', gap: 6, padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: 8, background: withAlpha(color, 0.16), border: `2px solid ${color}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 1.2, color, whiteSpace: 'nowrap'}}>{text}</span>
);

/** Uhr mit laufendem Zeiger (Zeitmodul). */
const ClockFace: React.FC<{size: number; hour: number; minute: number; spin: number; color: string}> = ({size, hour, minute, spin, color}) => {
	const r = size / 2;
	const mAngle = (minute / 60) * 360 - 360 * (1 - spin);
	const hAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30 - 60 * (1 - spin);
	const hand = (deg: number, len: number, w: number) => <line x1={r} y1={r} x2={r + Math.sin((deg * Math.PI) / 180) * len} y2={r - Math.cos((deg * Math.PI) / 180) * len} stroke={COLORS.text} strokeWidth={w} strokeLinecap="round" />;
	return (
		<svg width={size} height={size}>
			<circle cx={r} cy={r} r={r - 3} fill="#0C1434" stroke={color} strokeWidth={4} />
			{new Array(12).fill(0).map((_, i) => {
				const a = (i / 12) * Math.PI * 2;
				return <line key={i} x1={r + Math.sin(a) * (r - 10)} y1={r - Math.cos(a) * (r - 10)} x2={r + Math.sin(a) * (r - (i % 3 === 0 ? 18 : 14))} y2={r - Math.cos(a) * (r - (i % 3 === 0 ? 18 : 14))} stroke={withAlpha('#FFFFFF', 0.7)} strokeWidth={i % 3 === 0 ? 3 : 1.6} />;
			})}
			{hand(hAngle, r * 0.48, 5)}
			{hand(mAngle, r * 0.72, 3.4)}
			<circle cx={r} cy={r} r={4} fill={color} />
		</svg>
	);
};

const TimeCard: React.FC<{at: number; zeit: string; text: string; hour: number; minute: number; color: string}> = ({at, zeit, text, hour, minute, color}) => {
	const frame = useCurrentFrame();
	const spin = interpolate(frame, [at, at + 20], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<Panel color={color} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px 12px 14px'}}>
			<ClockFace size={86} hour={hour} minute={minute} spin={spin} color={color} />
			<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, lineHeight: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{zeit}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color, whiteSpace: 'nowrap'}}>{text}</span>
			</div>
		</Panel>
	);
};

/* ------------------------------------------------------------------ Kartengeometrie (eine Datenquelle: ROUTE) */

const MAP = nordwestMap as unknown as CityMapData;
const K = 0.5;
const ROT = -62;
const LL = ROUTE.map((r) => r.at as unknown as LatLon);
const lerpLL = (t: number): LatLon => {
	const i = Math.min(LL.length - 2, Math.max(0, Math.floor(t)));
	const f = Math.min(1, Math.max(0, t - i));
	return [LL[i][0] + (LL[i + 1][0] - LL[i][0]) * f, LL[i][1] + (LL[i + 1][1] - LL[i][1]) * f];
};
const planeAt = (t: number) => cityPlaneXY(MAP, K, lerpLL(t));
const metersAt = (t: number) => projectLatLon(MAP, lerpLL(t));

/** Gezeichnete Route bis `head` (0 … 10 = Index der genannten Punkte): Lichtband + laufende Strichlinie, erreichte Punkte als Leuchtpunkte. */
const RouteTrail: React.FC<{head: number; overview: number}> = ({head, overview}) => {
	const frame = useCurrentFrame();
	if (head <= 0) return null;
	const steps = Math.max(2, Math.round(head * 24));
	const d = new Array(steps + 1)
		.fill(0)
		.map((_, i) => {
			const [x, y] = metersAt((head * i) / steps);
			return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
		})
		.join(' ');
	const w = 1 + overview * 0.7;
	const [hx, hy] = metersAt(head);
	return (
		<g>
			<path d={d} fill="none" stroke={withAlpha(YELLOW, 0.28)} strokeWidth={46 * w} strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} fill="none" stroke={YELLOW} strokeWidth={11 * w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${26 * w} ${16 * w}`} strokeDashoffset={-frame * 2.4} />
			{ROUTE.map((r, i) => {
				if (i > head + 0.02) return null;
				const [x, y] = metersAt(i);
				return <circle key={r.id} cx={x} cy={y} r={(i === 0 || i === ROUTE.length - 1 ? 26 : 16) * w} fill={i === ROUTE.length - 1 ? YELLOW : '#FFFFFF'} stroke={YELLOW} strokeWidth={6 * w} />;
			})}
			{head < ROUTE.length - 1 ? <circle cx={hx} cy={hy} r={(20 + Math.sin(frame / 4) * 6) * w} fill={withAlpha(YELLOW, 0.5)} /> : null}
		</g>
	);
};

const Marker: React.FC<{title: string; sub?: string; color: string; on: number; small?: boolean}> = ({title, sub, color, on, small}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.7 + 0.3 * on), transformOrigin: '50% 100%'}}>
		<div style={{padding: small ? '4px 10px 5px' : '6px 14px 8px', borderRadius: 14, background: 'rgba(8,10,28,0.95)', border: `3px solid ${color}`, boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 24px ${withAlpha(color, 0.35)}`, textAlign: 'center', whiteSpace: 'nowrap'}}>
			{sub ? <div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: small ? 16 : 19, letterSpacing: 1.4, color}}>{sub}</div> : null}
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: small ? 21 : 26, color: COLORS.text}}>{title}</div>
		</div>
		<div style={{width: 4, height: small ? 18 : 28, background: `linear-gradient(${color}, ${withAlpha(color, 0.1)})`}} />
	</div>
);

const KEY_STOPS: RouteId[] = ['start', 'oper', 'tor', 'ziel'];
const SUBS: Partial<Record<RouteId, string>> = {start: 'AUFTAKT · 14:00', oper: 'WAHRZEICHEN', tor: 'PLATZ', ziel: 'ABSCHLUSSKUNDGEBUNG'};

/** Stadtkarte mit Route (gemeinsam für Teil 1, Teil 2 und Gesamtroute). */
const RouteMap: React.FC<{head: number; cam: PlaneCamera; overview: number; seen?: Partial<Record<RouteId, number>>}> = ({head, cam, overview, seen = {}}) => {
	const markers: PlaneBillboard[] = ROUTE.map((r, i) => {
		const [x, y] = cityPlaneXY(MAP, K, r.at as unknown as LatLon);
		const reached = interpolate(head, [i - 0.15, i + 0.05], [0, 1], clamp);
		// Beim Weiterziehen verblassen ältere Namen; in der Gesamtansicht bleiben nur Auftakt, Alte Oper, Eschenheimer Tor und Ziel stehen
		const fade = interpolate(head, [i + 1.6, i + 2.4], [1, 0], clamp);
		const key = KEY_STOPS.includes(r.id);
		const on = reached * Math.max(fade * (1 - overview), key ? overview : 0, seen[r.id] ?? 0);
		const color = r.id === 'ziel' || r.id === 'start' ? YELLOW : key ? Z.blue : '#FFFFFF';
		return {key: r.id, x, y, z: key ? 8 : 4, node: <Marker title={r.kurz} sub={SUBS[r.id]} color={color} on={on} small={!key || overview > 0.5} />};
	});
	return (
		<CityPlane
			map={MAP}
			k={K}
			camera={cam}
			anchor={[540, 860]}
			floors={4}
			tint="#2A3770"
			spots={[
				{at: ROUTE[0].at as unknown as LatLon, color: YELLOW, radius: 70, on: 1, pulse: 0},
				{at: ROUTE[ROUTE.length - 1].at as unknown as LatLon, color: YELLOW, radius: 80, on: interpolate(head, [9.6, 10], [0, 1], clamp), pulse: 0},
			]}
			groundExtras={<RouteTrail head={head} overview={overview} />}
			markers={markers}
		/>
	);
};

const MapShade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(rgba(6,9,26,0.9) 0%, rgba(6,9,26,0.35) 24%, rgba(6,9,26,0) 40%, rgba(6,9,26,0) 60%, rgba(6,9,26,0.55) 74%, rgba(6,9,26,0.92) 100%)'}} />;

const OsmNote: React.FC<{top?: number}> = ({top = 1250}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, top, display: 'flex', alignItems: 'center', gap: 10}}>
		<Chip text="VERLAUF SCHEMATISCH" color={Z.amber} size={15} />
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted, padding: '2px 8px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', whiteSpace: 'nowrap'}}>© OpenStreetMap-Mitwirkende</span>
	</div>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/** Mini-Route (normierte Form aus ROUTE) für das Titelbild – zeigt nur den Verlauf zwischen Auftakt und Abschluss, schematisch. */
const CoverRibbon: React.FC<{top: number; height: number}> = ({top, height}) => {
	const frame = useCurrentFrame();
	const lats = ROUTE.map((r) => r.at[0]);
	const lons = ROUTE.map((r) => r.at[1]);
	const [la0, la1, lo0, lo1] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
	const W = 640;
	const H = height - 20;
	const sx = W / ((lo1 - lo0) * 0.64);
	const sy = H / (la1 - la0);
	const s = Math.min(sx, sy);
	const ox = (1080 - (lo1 - lo0) * 0.64 * s) / 2 - 90;
	const pts = ROUTE.map((r) => [ox + (r.at[1] - lo0) * 0.64 * s, top + 10 + (la1 - r.at[0]) * s] as const);
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<path d={d} fill="none" stroke={withAlpha(YELLOW, 0.3)} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
			<path d={d} fill="none" stroke={YELLOW} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="16 11" strokeDashoffset={-frame * 1.6} />
			{pts.map((p, i) => (
				<circle key={i} cx={p[0]} cy={p[1]} r={i === 0 || i === pts.length - 1 ? 13 : 6} fill={i === pts.length - 1 ? YELLOW : '#FFFFFF'} stroke={YELLOW} strokeWidth={3} />
			))}
			<text x={pts[0][0] - 4} y={pts[0][1] + 40} textAnchor="start" fontFamily={FONTS.heading} fontWeight={900} fontSize={20} fill={COLORS.text} stroke="#050817" strokeWidth={5} paintOrder="stroke">MESSETURM</text>
			<text x={pts[pts.length - 1][0] + 20} y={pts[pts.length - 1][1] + 7} textAnchor="start" fontFamily={FONTS.heading} fontWeight={900} fontSize={20} fill={COLORS.text} stroke="#050817" strokeWidth={5} paintOrder="stroke">FRIEDBERGER PLATZ</text>
		</svg>
	);
};

/**
 * Titelbild „DIE NEUE DEMOROUTE STEHT!“ – Skyline in der blauen Stunde (Zeil-Welt), Datum „SAMSTAG · 12. DEZEMBER“, Mini-Route
 * Messeturm → Friedberger Platz (schematisch), Quellenkarte „FRANKFURTREDNEWS · EIGENE ANFRAGE“. Kein Chat, keine Profilbilder, keine Menschenmenge.
 */
export const RouteCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cam?: WorldCam}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cam = ROUTE_COVER_CAM}) => {
	const frame = useCurrentFrame();
	const L = ROUTE_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <ZeilWelt camera={cam} t={frame} glow={0.55} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.6 * text}) 0%, rgba(4,8,24,${0.45 * text}) 15%, rgba(4,8,24,${0.82 * text}) 24%, rgba(4,8,24,${0.8 * text}) 44%, rgba(4,8,24,${0.5 * text}) 46%, rgba(4,8,24,${0.5 * text}) 52%, rgba(4,8,24,${0.7 * text}) 56%, rgba(4,8,24,${0.86 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.kickerTop, height: L.kickerBottom - L.kickerTop, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, letterSpacing: 2, color: Z.blue, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.line1Top, height: L.line1Bottom - L.line1Top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Extruded text={COVER.big[0]} size={L.line1Size} color={Z.blue} side={STEEL_SIDE} depth={6} glow={0.25} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Extruded text={COVER.big[1]} size={L.heroSize} color="#FFFFFF" side={STEEL_SIDE} depth={12} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.line3Top + bob, height: L.line3Bottom - L.line3Top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Extruded text={COVER.big[2]} size={L.line3Size} color={YELLOW} side={GOLD_SIDE} depth={12} glow={0.4} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.dateTop, height: L.dateBottom - L.dateTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 32, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.blue}`}}>
						<P2Icon name="clock" size={32} color={Z.blue} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.datum}</span>
					</div>
				</div>
				<CoverRibbon top={L.viewTop} height={L.viewBottom - L.viewTop} />
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.sourceTop + bob * 0.5, height: L.sourceBottom - L.sourceTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 20, background: 'rgba(10,14,34,0.95)', border: `3px solid ${YELLOW}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
						<P2Icon name="doc" size={44} color={YELLOW} stroke={2.6} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.quelle.top}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: YELLOW, whiteSpace: 'nowrap'}}>{COVER.quelle.sub}</span>
						</div>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${Z.blue}`}}>
							<P2Icon name="info" size={28} color={Z.blue} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → Skyline, eigene Anfrage */

/** Anfrage ⇄ Auskunft als neutrales Schema (kein Chat, keine Profilbilder). */
const Exchange: React.FC<{atAsk: number; atAnswer: number}> = ({atAsk, atAnswer}) => {
	const frame = useCurrentFrame();
	const go = interpolate(frame, [atAsk, atAsk + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const back = interpolate(frame, [atAnswer, atAnswer + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const node = (title: string, sub: string, color: string, logo: boolean) => (
		<div style={{width: 300, padding: '16px 12px', borderRadius: 22, background: Z.panel, border: `3px solid ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, boxShadow: '0 18px 44px rgba(0,0,0,0.55)'}}>
			{logo ? <BrandLogo size={84} border={false} /> : <div style={{width: 84, height: 84, borderRadius: 42, background: withAlpha(color, 0.18), border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><P2Icon name="megaphone" size={48} color={color} stroke={2.6} /></div>}
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text, whiteSpace: 'nowrap'}}>{title}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color, whiteSpace: 'nowrap'}}>{sub}</span>
		</div>
	);
	const x0 = 344;
	const x1 = 650;
	return (
		<div style={{position: 'relative', width: 1080, height: 330}}>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 0}}>{node('FRANKFURTREDNEWS', 'Unsere Anfrage', Z.blue, true)}</div>
			<div style={{position: 'absolute', left: 930 - 300, top: 0}}>{node(VERANSTALTUNG.gruppe.toUpperCase(), 'Veranstaltungsleitung', YELLOW, false)}</div>
			<svg width={1080} height={330} style={{position: 'absolute', left: 0, top: 0}}>
				<line x1={x0 + 20} y1={95} x2={x1 - 30} y2={95} stroke={withAlpha(Z.blue, 0.6)} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-frame} />
				<line x1={x1 - 30} y1={150} x2={x0 + 20} y2={150} stroke={withAlpha(YELLOW, 0.6 * Math.min(1, back * 3))} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={frame} />
				{go > 0 && go < 1 ? <rect x={x0 + 20 + (x1 - x0 - 70) * go - 18} y={80} width={36} height={28} rx={4} fill={Z.blue} /> : null}
				{back > 0 && back < 1 ? <rect x={x1 - 50 - (x1 - x0 - 70) * back - 14} y={132} width={30} height={36} rx={4} fill={YELLOW} /> : null}
			</svg>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 266, display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [atAnswer + 14, atAnswer + 22], [0, 1], clamp)}}>
				<Chip text="SCHRIFTLICHE AUSKUNFT · NUTZUNG FREIGEGEBEN" color={YELLOW} size={19} />
			</div>
		</div>
	);
};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 40);
	const a2 = cue(cues, 'a2', 110);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atSteht = Math.max(morphAt + 10, wordFrame(cues, 'steht', morphAt + 50) - 4);
	const atSams = Math.max(morphAt + 6, wordFrame(cues, 'Samstag', morphAt + 14) - 3);
	const atVL = Math.max(atSteht + 8, wordFrame(cues, 'Veranstaltungsleitung', a2.from + 10) - 4);
	const atAsk = Math.max(atVL + 6, wordFrame(cues, 'Anfrage', atVL + 40) - 10);
	const atAnswer = Math.max(atAsk + 14, wordFrame(cues, 'geschrieben', atAsk + 20) - 6);
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: ROUTE_COVER_CAM},
			{frame: morphAt, cam: {...ROUTE_COVER_CAM, z: -275}},
			{frame: morphAt + 40, cam: ZEIL_CAMS.skyline},
			{frame: durationInFrames + 10, cam: {...ZEIL_CAMS.skyline, z: -620, x: -60, y: 190}},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 6;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const headOn = useSpring(morphAt + 6, 13, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ZeilWelt camera={cam} t={frame} glow={0.5} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.6) 26%, rgba(4,8,24,0.25) 42%, rgba(4,8,24,0.35) 60%, rgba(4,8,24,0.86) 100%)'}} />
			{frame < morphAt + 14 ? <RouteCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="1 · EIGENE ANFRAGE" color={YELLOW} icon="doc" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 388, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, headOn * 1.6), translate: `0 ${(1 - headOn) * 40}px`}}>
						<Extruded text="DIE NEUE DEMOROUTE" size={66} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
						<div style={{scale: String(interpolate(frame, [atSteht, atSteht + 6, atSteht + 12], [1, 1.12, 1], clamp))}}>
							<Extruded text="STEHT!" size={120} color={YELLOW} side={GOLD_SIDE} depth={12} glow={interpolate(frame, [atSteht, atSteht + 10], [0.2, 0.45], clamp)} />
						</div>
					</div>
					<In at={atSams} dy={30} style={{left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 24px', borderRadius: 32, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.blue}`}}>
							<P2Icon name="clock" size={34} color={Z.blue} stroke={3} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>{VERANSTALTUNG.datumKurz}</span>
						</div>
					</In>
					<In at={atVL} dy={50} style={{left: 0, top: 790}}>
						<Exchange atAsk={atAsk} atAnswer={atAnswer} />
					</In>
				</>
			) : null}
			<Sfx name="news" variant="headline" at={atSteht} />
			<Sfx name="whoosh" variant="short" at={atVL} />
			<Sfx name="news" variant="notify" at={atAnswer + 14} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Messeturm · Festhalle · Maritim */

/** Stilisierte Messe-Kulisse (SVG, keine Originalaufnahme): Festhalle mit Kuppel, Maritim als Hochhausscheibe, Messeturm mit Pyramidenspitze. */
const MesseScape: React.FC<{t: number; focus: {turm: number; halle: number; hotel: number; platz: number}}> = ({t, focus}) => {
	const ground = 1180;
	const win = (x0: number, x1: number, y0: number, y1: number, cols: number, rows: number, seed: string, color: string) =>
		new Array(rows).fill(0).flatMap((_, r) =>
			new Array(cols).fill(0).map((__, c) => {
				const on = random(`${seed}-${r}-${c}`) > 0.55;
				if (!on) return null;
				const w = (x1 - x0) / cols;
				const h = (y1 - y0) / rows;
				return <rect key={`${r}-${c}`} x={x0 + c * w + w * 0.22} y={y0 + r * h + h * 0.25} width={w * 0.56} height={h * 0.5} fill={color} opacity={0.35 + 0.5 * random(`${seed}o-${r}-${c}`)} />;
			}),
		);
	const glowT = 0.75 + 0.25 * Math.sin(t / 14);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920">
			<defs>
				<linearGradient id="ms-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#070B26" />
					<stop offset="0.45" stopColor="#1B2258" />
					<stop offset="0.62" stopColor="#4A3A72" />
					<stop offset="0.7" stopColor="#7A4E6E" />
					<stop offset="1" stopColor="#0A0E24" />
				</linearGradient>
				<linearGradient id="ms-turm" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#5A2F3A" />
					<stop offset="0.55" stopColor="#8E5056" />
					<stop offset="1" stopColor="#6A3A44" />
				</linearGradient>
				<linearGradient id="ms-side" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#3A1E2A" />
					<stop offset="1" stopColor="#24121C" />
				</linearGradient>
				<radialGradient id="ms-dome" cx="0.45" cy="0.3" r="0.8">
					<stop offset="0" stopColor="#9FB8E8" />
					<stop offset="0.55" stopColor="#4C628E" />
					<stop offset="1" stopColor="#25304E" />
				</radialGradient>
				<radialGradient id="ms-tip" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} />
					<stop offset="1" stopColor="#FFE9A8" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="ms-floor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1A1F3E" />
					<stop offset="1" stopColor="#070A1C" />
				</linearGradient>
			</defs>
			<rect width={1080} height={1920} fill="url(#ms-sky)" />
			{new Array(40).fill(0).map((_, i) => (
				<circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sty${i}`) * 700} r={1 + random(`str${i}`) * 1.6} fill="#FFFFFF" opacity={0.25 + 0.35 * Math.abs(Math.sin(t / 30 + i))} />
			))}
			{/* ferne Stadt */}
			{new Array(22).fill(0).map((_, i) => {
				const x = i * 52 - 20;
				const h = 60 + random(`fc${i}`) * 170;
				return <rect key={i} x={x} y={ground - h} width={46} height={h} fill="#141A3A" opacity={0.9} />;
			})}
			{/* Maritim: Hochhausscheibe hinter der Festhalle */}
			<g opacity={0.92 + 0.08 * focus.hotel}>
				<rect x={110} y={690} width={240} height={ground - 690} fill="#262F55" />
				<rect x={350} y={705} width={46} height={ground - 705} fill="#1A2140" />
				{win(118, 342, 706, ground - 30, 9, 26, 'mar', '#FFD9A0')}
				<rect x={110} y={690} width={240} height={ground - 690} fill="none" stroke={withAlpha(Z.blue, 0.85 * focus.hotel)} strokeWidth={5} />
			</g>
			{/* Festhalle: Sockel + Glaskuppel */}
			<g>
				<path d={`M 40 ${ground} L 40 1010 L 560 1010 L 560 ${ground} Z`} fill="#3B3F5E" />
				<rect x={40} y={1000} width={520} height={18} fill="#4E5376" />
				{new Array(7).fill(0).map((_, i) => (
					<path key={i} d={`M ${70 + i * 70} ${ground} L ${70 + i * 70} 1070 A 26 26 0 0 1 ${122 + i * 70} 1070 L ${122 + i * 70} ${ground} Z`} fill="#F3C98A" opacity={0.28 + 0.18 * random(`fh${i}`)} />
				))}
				<path d="M 110 1000 A 190 190 0 0 1 490 1000 Z" fill="url(#ms-dome)" />
				{new Array(9).fill(0).map((_, i) => {
					const a = Math.PI * (i / 8);
					return <path key={i} d={`M 300 815 Q ${300 - Math.cos(a) * 210} ${880} ${300 - Math.cos(a) * 190} 1000`} fill="none" stroke={withAlpha('#E2ECFF', 0.35)} strokeWidth={2} />;
				})}
				<path d="M 140 950 Q 300 905 460 950" fill="none" stroke={withAlpha('#E2ECFF', 0.3)} strokeWidth={2} />
				<path d="M 175 890 Q 300 860 425 890" fill="none" stroke={withAlpha('#E2ECFF', 0.3)} strokeWidth={2} />
				<rect x={286} y={790} width={28} height={28} rx={4} fill="#C9D8F5" />
				<path d={`M 40 ${ground} L 40 1010 L 560 1010 L 560 ${ground} Z`} fill="none" stroke={withAlpha(Z.blue, 0.85 * focus.halle)} strokeWidth={5} />
				<path d="M 110 1000 A 190 190 0 0 1 490 1000" fill="none" stroke={withAlpha(Z.blue, 0.85 * focus.halle)} strokeWidth={5} />
			</g>
			{/* Messeturm: Schaft mit Seitenfläche, Pilaster, Pyramidenspitze */}
			<g>
				<circle cx={735} cy={300} r={120} fill="url(#ms-tip)" opacity={glowT} />
				<path d={`M 650 ${ground} L 650 470 L 820 470 L 820 ${ground} Z`} fill="url(#ms-turm)" />
				<path d={`M 820 ${ground} L 820 470 L 868 486 L 868 ${ground} Z`} fill="url(#ms-side)" />
				{new Array(6).fill(0).map((_, i) => (
					<line key={i} x1={668 + i * 27} y1={480} x2={668 + i * 27} y2={ground} stroke="#C79A8C" strokeOpacity={0.35} strokeWidth={3} />
				))}
				{new Array(40).fill(0).map((_, i) => (
					<line key={`h${i}`} x1={650} y1={500 + i * 17} x2={820} y2={500 + i * 17} stroke="#2A1520" strokeOpacity={0.45} strokeWidth={2} />
				))}
				{win(652, 818, 500, ground - 20, 6, 40, 'mt', '#FFE3B0')}
				<path d="M 650 470 L 735 300 L 820 470 Z" fill="#B86A64" />
				<path d="M 735 300 L 820 470 L 868 486 Z" fill="#6E3A40" />
				<path d="M 690 450 L 735 345 L 780 450" fill="none" stroke="#FFE3B0" strokeOpacity={0.55} strokeWidth={2.5} />
				<path d={`M 600 ${ground} L 600 1080 L 650 1080 L 650 ${ground} Z M 820 1080 L 900 1080 L 900 ${ground} L 820 ${ground} Z`} fill="#5E3440" />
				<path d={`M 650 ${ground} L 650 470 L 735 300 L 820 470 L 820 ${ground} Z`} fill="none" stroke={withAlpha(YELLOW, 0.9 * focus.turm)} strokeWidth={5} />
			</g>
			{/* Vorplatz */}
			<rect x={0} y={ground} width={1080} height={1920 - ground} fill="url(#ms-floor)" />
			{new Array(12).fill(0).map((_, i) => (
				<line key={i} x1={540 + (i - 5.5) * 60} y1={ground} x2={540 + (i - 5.5) * 260} y2={1920} stroke={withAlpha('#8FB6EA', 0.08)} strokeWidth={1.5} />
			))}
			{new Array(7).fill(0).map((_, i) => {
				const q = (i + 1) / 7;
				return <line key={`l${i}`} x1={0} y1={ground + (1920 - ground) * q * q} x2={1080} y2={ground + (1920 - ground) * q * q} stroke={withAlpha('#8FB6EA', 0.06)} strokeWidth={1.2} />;
			})}
			<ellipse cx={420} cy={ground + 34} rx={230 * (0.6 + 0.4 * focus.platz)} ry={46 * (0.6 + 0.4 * focus.platz)} fill={withAlpha(YELLOW, 0.14 * focus.platz)} stroke={YELLOW} strokeOpacity={focus.platz} strokeWidth={5} strokeDasharray="18 12" strokeDashoffset={-t * 1.5} />
		</svg>
	);
};

export const AuftaktScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 120);
	const at14 = Math.max(2, wordFrame(cues, '14', b1.from + 40) - 4);
	const atTurm = Math.max(at14 + 6, wordFrame(cues, 'Messeturm', at14 + 40) - 4);
	const atPlatz = Math.max(atTurm + 6, wordFrame(cues, 'Vorplatz', atTurm + 20) - 4);
	const atHalle = Math.max(atPlatz + 4, wordFrame(cues, 'Festhalle', atPlatz + 14) - 4);
	const atHotel = Math.max(atHalle + 6, wordFrame(cues, 'Maritim', atHalle + 20) - 4);
	const at1430 = Math.max(atHotel + 8, wordFrame(cues, '14:30', b2.from + 4) - 4);
	const atZug = Math.max(at1430 + 8, wordFrame(cues, 'Demonstrationszug', at1430 + 30) - 4);
	const s = interpolate(frame, [0, durationInFrames], [1.04, 1.13], clamp);
	const dx = interpolate(frame, [0, durationInFrames], [10, -26], clamp);
	const pivot = [560, 1000];
	const sp = (x: number, y: number) => ({x: pivot[0] + (x - pivot[0]) * s + dx, y: pivot[1] + (y - pivot[1]) * s});
	const f = (a: number) => interpolate(frame, [a, a + 10], [0, 1], clamp);
	const turmF = f(atTurm) * interpolate(frame, [atPlatz + 4, atPlatz + 14], [1, 0.35], clamp);
	const halleF = f(atHalle) * interpolate(frame, [atHotel + 4, atHotel + 14], [1, 0.35], clamp);
	const hotelF = f(atHotel) * interpolate(frame, [at1430, at1430 + 10], [1, 0.35], clamp);
	const lbl = (p: {x: number; y: number}, text: string, on: number, color: string, align: 'left' | 'right' | 'center' = 'left') =>
		on > 0 ? (
			<div style={{position: 'absolute', left: p.x, top: p.y, translate: align === 'left' ? '0 -50%' : align === 'center' ? '-50% -50%' : '-100% -50%', opacity: Math.min(1, on * 1.4), padding: '5px 14px', borderRadius: 12, background: 'rgba(6,10,28,0.92)', border: `3px solid ${color}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,0.5)'}}>
				{text}
			</div>
		) : null;
	const ring = sp(420, 1214);
	const zugOn = interpolate(frame, [atZug, atZug + 16], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: '#070B22', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${pivot[0]}px ${pivot[1]}px`, scale: String(s), translate: `${dx}px 0`}}>
				<MesseScape t={frame} focus={{turm: f(atTurm), halle: f(atHalle), hotel: f(atHotel), platz: f(atPlatz)}} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,9,26,0.82) 0%, rgba(6,9,26,0.2) 22%, rgba(6,9,26,0) 40%, rgba(6,9,26,0) 64%, rgba(6,9,26,0.5) 72%, rgba(6,9,26,0.92) 100%)'}} />
			{lbl(sp(735, 1010), 'MESSETURM', turmF + 0.35 * f(atTurm), YELLOW, 'center')}
			{lbl(sp(330, 760), 'MARITIM', hotelF + 0.35 * f(atHotel), Z.blue)}
			{lbl(sp(160, 930), 'FESTHALLE', halleF + 0.35 * f(atHalle), Z.blue)}
			{f(atPlatz) > 0 ? (
				<div style={{position: 'absolute', left: ring.x, top: ring.y - 104, translate: '-50% 0', opacity: f(atPlatz), padding: '4px 12px', borderRadius: 10, background: 'rgba(30,24,6,0.94)', border: `2.5px solid ${YELLOW}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 0.6, color: YELLOW, whiteSpace: 'nowrap'}}>
					AUFTAKT · {AUFTAKT.detail.toUpperCase()}
				</div>
			) : null}
			{zugOn > 0 ? (
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<path d={`M ${ring.x + 120} ${ring.y + 10} Q ${ring.x + 330} ${ring.y + 30} ${ring.x + 120 + 440 * zugOn} ${ring.y - 30 * zugOn}`} fill="none" stroke={YELLOW} strokeWidth={9} strokeLinecap="round" strokeDasharray="22 14" strokeDashoffset={-frame * 2} opacity={0.95} />
				</svg>
			) : null}
			<SceneTag text="2 · AUFTAKT AM MESSETURM" color={YELLOW} icon="pin" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 374, display: 'flex', flexDirection: 'column', gap: 14}}>
				<In at={at14} dx={-60} dy={0} style={{position: 'relative'}}>
					<TimeCard at={at14} zeit={ZEITEN.auftakt.zeit} text={ZEITEN.auftakt.text} hour={14} minute={0} color={YELLOW} />
				</In>
				<In at={at1430} dx={-60} dy={0} style={{position: 'relative'}}>
					<TimeCard at={at1430} zeit={ZEITEN.start.zeit} text={ZEITEN.start.text} hour={14} minute={30} color={Z.blue} />
				</In>
				<div style={{opacity: f(at14)}}>
					<Chip text="LAUT VERANSTALTUNGSLEITUNG" color={YELLOW} size={16} />
				</div>
			</div>
			<Illu top={1252} left={700} opacity={interpolate(frame, [0, 8], [0, 1], clamp)} />
			<Sfx name="data" variant="click" at={at14} />
			<Sfx name="map" variant="location" at={atPlatz} />
			<Sfx name="data" variant="click" at={at1430} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Wahrzeichen-Einsätze (stilisiert) */

const AlteOperIllu: React.FC<{w?: number}> = ({w = 360}) => (
	<svg width={w} height={w * 0.58} viewBox="0 0 360 210">
		<defs>
			<linearGradient id="op-f" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#E9D6B0" />
				<stop offset="1" stopColor="#B99A6E" />
			</linearGradient>
		</defs>
		<rect x={10} y={96} width={340} height={104} fill="url(#op-f)" />
		<rect x={10} y={90} width={340} height={10} fill="#8C7656" />
		<path d="M 110 96 L 110 64 L 250 64 L 250 96 Z" fill="#D8C29A" />
		<path d="M 104 66 L 180 24 L 256 66 Z" fill="#CDB48A" stroke="#8C7656" strokeWidth={3} />
		<path d="M 150 30 Q 180 4 210 30" fill="#6E8F98" />
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M ${128 + i * 40} 200 L ${128 + i * 40} 132 A 14 14 0 0 1 ${156 + i * 40} 132 L ${156 + i * 40} 200 Z`} fill="#FFE3A8" opacity={0.85} />
		))}
		{new Array(6).fill(0).map((_, i) => (
			<rect key={i} x={124 + i * 22} y={70} width={6} height={24} fill="#F3E4C6" />
		))}
		{[24, 62, 274, 312].map((x) => (
			<g key={x}>
				<path d={`M ${x} 150 L ${x} 122 A 12 12 0 0 1 ${x + 24} 122 L ${x + 24} 150 Z`} fill="#FFE3A8" opacity={0.7} />
				<rect x={x} y={166} width={24} height={26} fill="#FFE3A8" opacity={0.55} />
			</g>
		))}
		<rect x={10} y={200} width={340} height={6} fill="#6E5A40" />
	</svg>
);

const TurmIllu: React.FC<{h?: number}> = ({h = 230}) => (
	<svg width={h * 0.56} height={h} viewBox="0 0 130 230">
		<path d="M 30 222 L 30 96 L 100 96 L 100 222 Z" fill="#8E7A6A" />
		<path d="M 30 96 L 100 96 L 100 222 L 80 222 L 80 96 Z" fill="#6E5C50" opacity={0.6} />
		<rect x={24} y={88} width={82} height={12} fill="#A08A78" />
		<path d="M 38 90 L 65 8 L 92 90 Z" fill="#4E6A7A" />
		{[24, 94].map((x) => (
			<g key={x}>
				<rect x={x - 6} y={72} width={18} height={20} fill="#8E7A6A" />
				<path d={`M ${x - 8} 74 L ${x + 3} 44 L ${x + 14} 74 Z`} fill="#4E6A7A" />
			</g>
		))}
		<rect x={55} y={130} width={20} height={26} rx={10} fill="#FFE3A8" opacity={0.75} />
		<rect x={55} y={176} width={20} height={26} rx={10} fill="#FFE3A8" opacity={0.6} />
		<rect x={44} y={196} width={42} height={26} rx={21} fill="#2A2026" />
	</svg>
);

const Landmark: React.FC<{title: string; note: string; children: React.ReactNode; extra?: string}> = ({title, note, children, extra}) => (
	<Panel color={Z.blue} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px'}}>
		{children}
		<div style={{display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 440}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>{title}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: Z.blue}}>{note}</span>
			{extra ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, lineHeight: 1.2, color: COLORS.textMuted}}>{extra}</span> : null}
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 15, letterSpacing: 1, color: withAlpha('#FFFFFF', 0.6)}}>ILLUSTRATION · STILISIERT</span>
		</div>
	</Panel>
);

/* ------------------------------------------------------------------ Szene 3: Route Teil 1 (bis Alte Oper) */

const camAt = (t: number, zoom: number, dx = 0, dy = 0): PlaneCamera => {
	const [x, y] = planeAt(t);
	return {x: x + dx, y: y + dy, zoom, tilt: 52, rotate: ROT};
};

export const Route1Scene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 110);
	const c3 = cue(cues, 'c3', 170);
	const atFea = Math.max(4, wordFrame(cues, 'Friedrich-Ebert-Anlage', c1.from + 20) - 6);
	const atPdr = Math.max(atFea + 10, wordFrame(cues, 'Republik', atFea + 30) - 10);
	const atMainz = Math.max(atPdr + 10, wordFrame(cues, 'Mainzer', atPdr + 20) - 6);
	const atOper = Math.max(atMainz + 14, wordFrame(cues, 'Oper', c2.from + 20) - 10);
	const atSchema = Math.max(atOper + 10, c3.from - 2);
	const head = interpolate(frame, [0, atFea, atFea + 14, atPdr + 12, atMainz + 20, atOper + 6], [0, 0.3, 1, 2, 3, 4], {...clamp, easing: EASE_IN_OUT});
	const cam = interpolateCamera(
		frame,
		[
			{frame: 0, cam: camAt(0.2, 1.25, 0, -40)},
			{frame: atPdr + 6, cam: camAt(1.6, 1.15)},
			{frame: atOper + 6, cam: camAt(3.3, 1.05)},
			{frame: durationInFrames + 8, cam: camAt(3.2, 0.82, 30, 0)},
		],
		EASE_IN_OUT,
	);
	const operOn = interpolate(frame, [atOper, atOper + 10, atSchema + 2, atSchema + 10], [0, 1, 1, 0.0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#080C1F', overflow: 'hidden'}}>
			<RouteMap head={head} cam={cam} overview={0} />
			<MapShade />
			<SceneTag text="3 · ROUTE TEIL 1" color={YELLOW} icon="route" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 374, opacity: Math.min(1, operOn * 1.5), translate: `${(1 - operOn) * -50}px 0`}}>
				<Landmark title={WAHRZEICHEN.oper.name} note={WAHRZEICHEN.oper.note}>
					<AlteOperIllu w={300} />
				</Landmark>
			</div>
			<In at={atSchema} dy={30} style={{left: LAYOUT.left, top: 374, width: LAYOUT.width}}>
				<Panel color={Z.amber} style={{display: 'flex', alignItems: 'center', gap: 14}}>
					<P2Icon name="route" size={46} color={Z.amber} stroke={2.6} />
					<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>ZWISCHENSTRASSEN NICHT GENANNT</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: Z.amber}}>Verlauf schematisch zwischen den genannten Punkten</span>
					</div>
				</Panel>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 1200, opacity: interpolate(frame, [0, 8], [0, 1], clamp)}}>
				<Chip text="ROUTE LAUT VERANSTALTUNGSLEITUNG" color={YELLOW} size={15} />
			</div>
			<OsmNote />
			<Sfx name="map" variant="route" at={atFea} />
			<Sfx name="map" variant="marker" at={atOper + 4} />
			<Sfx name="paper" variant="move" at={atSchema} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Route Teil 2 (bis Friedberger Platz) + Gesamtroute */

const OVERVIEW_CAM: PlaneCamera = (() => {
	const [x0, y0] = planeAt(0);
	const [x1, y1] = planeAt(ROUTE.length - 1);
	return {x: x0 + (x1 - x0) * 0.5, y: y0 + (y1 - y0) * 0.5 - 60, zoom: 0.55, tilt: 40, rotate: 0};
})();

export const Route2Scene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', 120);
	const atReuter = Math.max(4, wordFrame(cues, 'Reuterweg', d1.from + 20) - 8);
	const atGrueneburg = Math.max(atReuter + 10, wordFrame(cues, 'Grüneburgweg', atReuter + 20) - 8);
	const atTor = Math.max(atGrueneburg + 10, wordFrame(cues, 'Eschenheimer', atGrueneburg + 20) - 8);
	const atBleich = Math.max(atTor + 14, wordFrame(cues, 'Bleichstraße', d2.from + 10) - 8);
	const atFried = Math.max(atBleich + 10, wordFrame(cues, 'Friedberger', atBleich + 20) - 8);
	const atZiel = Math.max(atFried + 14, wordFrame(cues, 'Platz', atFried + 30) - 8);
	const head = interpolate(frame, [0, atReuter + 10, atGrueneburg + 12, atTor + 12, atBleich + 16, atFried + 14, atZiel + 8], [4, 5, 6, 7, 8, 9, 10], {...clamp, easing: EASE_IN_OUT});
	const ov = interpolate(frame, [atFried - 6, atZiel + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cam = interpolateCamera(
		frame,
		[
			{frame: 0, cam: camAt(4.2, 1.0, 20, 0)},
			{frame: atTor + 8, cam: camAt(6.3, 1.0)},
			{frame: atBleich + 6, cam: camAt(7.4, 0.95)},
			{frame: atZiel + 14, cam: OVERVIEW_CAM},
			{frame: durationInFrames + 8, cam: {...OVERVIEW_CAM, zoom: OVERVIEW_CAM.zoom * 0.97}},
		],
		EASE_IN_OUT,
	);
	const torOn = interpolate(frame, [atTor, atTor + 10, atFried - 8, atFried], [0, 1, 1, 0], clamp);
	const ovCard = interpolate(frame, [atZiel + 6, atZiel + 16], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#080C1F', overflow: 'hidden'}}>
			<RouteMap head={head} cam={cam} overview={ov} />
			<MapShade />
			<SceneTag text={ov > 0.5 ? '4 · GESAMTROUTE' : '4 · ROUTE TEIL 2'} color={YELLOW} icon="route" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 374, opacity: Math.min(1, torOn * 1.5), translate: `${(1 - torOn) * -50}px 0`}}>
				<Landmark title={WAHRZEICHEN.turm.name} note={WAHRZEICHEN.turm.note} extra={`Auskunft: „${SCHREIBWEISE.auskunft}“ – gemeint laut Lage: Platz ${SCHREIBWEISE.karte}`}>
					<TurmIllu h={200} />
				</Landmark>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 374, opacity: ovCard, translate: `0 ${(1 - ovCard) * -30}px`}}>
				<Panel color={YELLOW} style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 20px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: COLORS.text, whiteSpace: 'nowrap'}}>ROUTE LAUT VERANSTALTUNGSLEITUNG</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: YELLOW}}>Messeturm → Alte Oper → Eschenheimer Tor → Friedberger Platz</span>
				</Panel>
			</div>
			<OsmNote />
			<Sfx name="map" variant="route" at={atReuter} />
			<Sfx name="map" variant="marker" at={atTor + 4} />
			<Sfx name="map" variant="zoom" at={atZiel + 10} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Friedberger Platz – Abschlusskundgebung */

/** Symbolische Bühne (ohne Personen, ohne Schrift auf der Leinwand). */
const Stage: React.FC<{on: number; t: number}> = ({on, t}) => {
	const beam = (x: number, phase: number, color: string) => {
		const a = Math.sin(t / 22 + phase) * 16;
		return <path d={`M ${x} 70 L ${x - 70 + a * 3} 330 L ${x + 70 + a * 3} 330 Z`} fill={withAlpha(color, 0.12 * on)} />;
	};
	return (
		<svg width={700} height={360} viewBox="0 0 700 360">
			{beam(150, 0, YELLOW)}
			{beam(350, 2, Z.violet)}
			{beam(550, 4, Z.blue)}
			<rect x={70} y={60} width={560} height={14} fill="#3A3F5E" />
			<rect x={70} y={60} width={14} height={250} fill="#3A3F5E" />
			<rect x={616} y={60} width={14} height={250} fill="#3A3F5E" />
			{[150, 250, 350, 450, 550].map((x, i) => (
				<circle key={x} cx={x} cy={84} r={9} fill={[YELLOW, Z.violet, Z.blue, Z.violet, YELLOW][i]} opacity={0.5 + 0.5 * on * Math.abs(Math.sin(t / 10 + i))} />
			))}
			<rect x={190} y={104} width={320} height={150} rx={8} fill="#141A3A" stroke={withAlpha(Z.violet, 0.6)} strokeWidth={3} />
			{new Array(16).fill(0).map((_, i) => {
				const h = 14 + Math.abs(Math.sin(t / 6 + i * 0.7)) * 70 * on;
				return <rect key={i} x={210 + i * 18.5} y={230 - h} width={11} height={h} rx={3} fill={i % 3 === 0 ? YELLOW : Z.violet} opacity={0.8} />;
			})}
			<rect x={96} y={190} width={60} height={110} rx={6} fill="#1C2038" />
			<rect x={544} y={190} width={60} height={110} rx={6} fill="#1C2038" />
			{[96, 544].map((x) => (
				<g key={x}>
					<circle cx={x + 30} cy={222} r={14} fill="#0A0D1E" stroke="#4A5070" strokeWidth={3} />
					<circle cx={x + 30} cy={268} r={20} fill="#0A0D1E" stroke="#4A5070" strokeWidth={3} />
				</g>
			))}
			<path d="M 40 300 L 660 300 L 690 340 L 10 340 Z" fill="#2A2F4E" />
			<rect x={10} y={340} width={680} height={14} fill="#161A30" />
		</svg>
	);
};

const ProgramRow: React.FC<{at: number; icon: P2IconName; title: string; sub: string; color: string}> = ({at, icon, title, sub, color}) => (
	<In at={at} dx={-60} dy={0} style={{position: 'relative'}}>
		<Panel color={color} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 18px'}}>
			<div style={{width: 64, height: 64, borderRadius: 16, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<P2Icon name={icon} size={40} color={color} stroke={2.6} />
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>{title}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color, whiteSpace: 'nowrap'}}>{sub}</span>
			</div>
		</Panel>
	</In>
);

export const PlatzScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 120);
	const e3 = cue(cues, 'e3', 170);
	const atAbschluss = Math.max(2, wordFrame(cues, 'Abschlusskundgebung', e1.from + 10) - 6);
	const atMusik = Math.max(atAbschluss + 10, wordFrame(cues, 'Musik', atAbschluss + 40) - 4);
	const atGordie = Math.max(atMusik + 10, wordFrame(cues, 'Gordie', e2.from + 20) - 6);
	const atWm = Math.max(atGordie + 10, wordFrame(cues, 'Weihnachtsmann', e3.from + 14) - 6);
	const dolly = interpolate(frame, [0, durationInFrames], [6, 30], {...clamp, easing: EASE_IN_OUT});
	const stageOn = interpolate(frame, [atAbschluss, atAbschluss + 20], [0, 1], {...clamp, easing: EASE_OUT});
	const P = PROGRAMM.punkte;
	return (
		<AbsoluteFill style={{backgroundColor: '#080A1C', overflow: 'hidden'}}>
			<NordendStreet dolly={dolly} pan={Math.sin(frame / 60) * 0.3} warm={0.7} seed="fbp" />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.9) 0%, rgba(6,8,24,0.55) 30%, rgba(6,8,24,0.15) 46%, rgba(6,8,24,0.1) 60%, rgba(6,8,24,0.6) 72%, rgba(6,8,24,0.92) 100%)'}} />
			<div style={{position: 'absolute', left: 190, top: 860, opacity: stageOn, translate: `0 ${(1 - stageOn) * 60}px`}}>
				<Stage on={stageOn} t={frame} />
			</div>
			<SceneTag text="5 · FRIEDBERGER PLATZ" color={Z.violet} icon="megaphone" />
			<In at={0} dy={20} style={{left: LAYOUT.left, top: 372}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
					<Extruded text={PROGRAMM.titel} size={58} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 452, display: 'flex', flexDirection: 'column', gap: 12}}>
				<ProgramRow at={atMusik} icon="clock" title={P[0].titel} sub={P[0].sub} color={YELLOW} />
				<ProgramRow at={atGordie} icon="megaphone" title={P[1].titel} sub={P[1].sub} color={Z.violet} />
				<ProgramRow at={atWm} icon="flare" title={P[2].titel} sub={P[2].sub} color={Z.mint} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 1236, display: 'flex', gap: 10}}>
				<Chip text="SYMBOLISCHE DARSTELLUNG – PROGRAMM LAUT VERANSTALTER" color={Z.violet} size={15} />
			</div>
			<Sfx name="reveal" variant="accent" at={atAbschluss} />
			<Sfx name="data" variant="click" at={atMusik} />
			<Sfx name="data" variant="click" at={atGordie} />
			<Sfx name="data" variant="click" at={atWm} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Quelle + Dank */

const StatusRow: React.FC<{at: number; ok: boolean; label: string; text: string; color: string}> = ({at, ok, label, text, color}) => (
	<In at={at} dx={-50} dy={0} style={{position: 'relative'}}>
		<Panel color={color} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px'}}>
			<div style={{width: 58, height: 58, borderRadius: 29, background: withAlpha(color, 0.2), border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				{ok ? <P2Icon name="check" size={34} color={color} stroke={3.2} /> : <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color}}>?</span>}
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color, whiteSpace: 'nowrap'}}>{label}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
			</div>
		</Panel>
	</In>
);

export const QuelleScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 70);
	const f3 = cue(cues, 'f3', 150);
	const atAnm = Math.max(2, wordFrame(cues, 'Anmelderin', f1.from + 30) - 8);
	const atBeh = Math.max(atAnm + 10, wordFrame(cues, 'Bestätigung', f2.from + 14) - 6);
	const atDank = Math.max(atBeh + 14, wordFrame(cues, 'Dank', f3.from + 6) - 6);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...ZEIL_CAMS.skyline, z: -640, x: 40}}, {frame: durationInFrames, cam: {...ZEIL_CAMS.skyline, z: -600, x: -20}}], EASE_IN_OUT);
	const topOut = interpolate(frame, [atDank - 4, atDank + 6], [1, 0.45], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ZeilWelt camera={cam} t={frame + 900} glow={0.45} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.62) 30%, rgba(4,8,24,0.45) 50%, rgba(4,8,24,0.65) 70%, rgba(4,8,24,0.9) 100%)'}} />
			<SceneTag text="6 · QUELLE" color={Z.blue} icon="doc" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 380, opacity: topOut, display: 'flex', flexDirection: 'column', gap: 14}}>
				<In at={0} dy={20} style={{position: 'relative'}}>
					<Extruded text="INFORMATIONEN" size={64} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
					<div style={{marginTop: 4}}>
						<Extruded text="AUS ERSTER HAND" size={64} color={YELLOW} side={GOLD_SIDE} depth={8} />
					</div>
				</In>
				<StatusRow at={atAnm} ok label={STATUS.veranstalter.label} text={STATUS.veranstalter.text} color={YELLOW} />
				<StatusRow at={atBeh} ok={false} label={STATUS.behoerde.label} text={STATUS.behoerde.text} color={Z.amber} />
				<In at={atBeh + 12} dy={10} style={{position: 'relative'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STATUS.hinweis}</span>
				</In>
			</div>
			<In at={atDank} dy={60} style={{left: LAYOUT.left, width: LAYOUT.width, top: 930}}>
				<div style={{padding: '20px 24px', borderRadius: 26, background: 'rgba(10,14,34,0.96)', border: `3px solid ${YELLOW}`, boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 40px ${withAlpha(YELLOW, 0.2)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: COLORS.text, whiteSpace: 'nowrap'}}>DANKE FÜR DIE DIREKTE AUSKUNFT</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: YELLOW, whiteSpace: 'nowrap'}}>{VERANSTALTUNG.handle}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>
						{VERANSTALTUNG.rolle} · {VERANSTALTUNG.gruppe}
					</span>
				</div>
			</In>
			<Sfx name="news" variant="document" at={atAnm} />
			<Sfx name="reveal" variant="accent" at={atDank} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 110) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...ZEIL_CAMS.skyline, z: -600}}, {frame: durationInFrames, cam: {...ZEIL_CAMS.skyline, z: -660, x: -50}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ZeilWelt camera={cam} t={frame + 1100} glow={0.4} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.4) 24%, rgba(4,8,24,${0.3 + 0.3 * dim}) 45%, rgba(4,8,24,${0.35 + 0.3 * dim}) 75%, rgba(4,8,24,0.88) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 22px', borderRadius: 26, background: 'rgba(6,12,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={50} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.14, color: COLORS.text}}>
						{OUTRO.question[0]}
						<br />
						{OUTRO.question[1]}
						<br />
						{OUTRO.question[2]}
					</span>
				</div>
				<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{OUTRO.comment}</span>
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={200} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? '#3DDC84' : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Infografik „Veranstalterangaben“ (ein Bild, gleiche Daten) */

export const VeranstalterInfografik: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#080C1F', overflow: 'hidden'}}>
		<RouteMap head={ROUTE.length - 1} cam={OVERVIEW_CAM} overview={1} />
		<MapShade />
		<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 150, display: 'flex', flexDirection: 'column', gap: 10}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: Z.blue}}>GEN Z FFM · {VERANSTALTUNG.datumKurz}</span>
			<Extruded text="DIE DEMOROUTE" size={84} color={YELLOW} side={GOLD_SIDE} depth={10} />
			<div style={{display: 'flex', gap: 12, marginTop: 8}}>
				<TimeCard at={-30} zeit="14:00" text="Auftakt Messeturm" hour={14} minute={0} color={YELLOW} />
				<TimeCard at={-30} zeit="CA. 14:30" text="Start Demozug" hour={14} minute={30} color={Z.blue} />
			</div>
		</div>
		<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1200, display: 'flex', flexDirection: 'column', gap: 10}}>
			<Panel color={YELLOW} style={{padding: '12px 18px'}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: YELLOW, letterSpacing: 1}}>ROUTE LAUT VERANSTALTUNGSLEITUNG</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.3, color: COLORS.text}}>Messeturm / Vorplatz Festhalle · Friedrich-Ebert-Anlage · Platz der Republik · Mainzer Landstraße · Alte Oper · Reuterweg · Grüneburgweg · Eschenheimer Tor · Bleichstraße · Friedberger Landstraße · Friedberger Platz</div>
			</Panel>
			<Panel color={Z.violet} style={{padding: '12px 18px'}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.violet, letterSpacing: 1}}>ABSCHLUSSKUNDGEBUNG FRIEDBERGER PLATZ</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.3, color: COLORS.text}}>Musik bis 18:30 Uhr · Musikact Gordie · Gen-Z-Weihnachtsmann verteilt Sticker (angekündigt)</div>
			</Panel>
			<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, lineHeight: 1.3, color: COLORS.textMuted}}>
				Alle Angaben laut Veranstaltungsleitung ({VERANSTALTUNG.handle}) auf eigene Anfrage · Behördenbestätigung liegt uns nicht vor · Verlauf schematisch · © OpenStreetMap-Mitwirkende · {STAND.label}
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
				<BrandLogo size={44} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
			</div>
		</div>
	</AbsoluteFill>
);
