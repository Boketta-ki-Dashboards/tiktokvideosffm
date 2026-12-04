import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {CityPlane, cityPlaneXY} from '../../../components/map/CityPlane';
import {type CityMapData, projectLatLon} from '../../../components/map/CityStreetMap';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import mapData from '../../../data/maps/frankfurt-altstadt-oepnv.json';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, HOURS, KIDS, LIGHTS, MAIN, OUTRO, STAND, THEMA_TEXT, TREE} from '../content';
import {XMAS_COVER_LAYOUT} from '../cover-layout';
import {AUCH_AM_WOCHENENDE, MAIN_AREAS, MARKETS, marketById, type Market, type MarketId, RUN_LABEL, THEMA} from '../data/maerkte';
import {HoechstView, KinderView, RoemerbergView} from '../visuals/Places';
import {CityAlmView, GoetheView, KlassikView, MainView} from '../visuals/Places2';
import {Glow, IllustrationMark, WinterParticles, XC, XStar, XTree} from '../visuals/Xmas';
import {focusMarket, MarketIcon, MarketPin, marketPins, marketXY, MiniFrankfurt, XMAP_ANCHOR, XMAP_OVERVIEW, XMAP_PERSPECTIVE, XmasCityPlane, type XmasFocus} from '../visuals/XmasMap';

const RED = ACCENT.brand;
const GOLD = XC.gold;
const GREEN = '#3DDC97';
const NEWS = 'news' as const;

/* ------------------------------------------------------------------ Bausteine (wie #15–#20) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const Pill: React.FC<{text: string; color: string; icon?: React.ReactNode; size?: number; solid?: boolean}> = ({text, color, icon, size = 28, solid = false}) => (
	<div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.26}px ${size * 0.6}px`, borderRadius: size * 0.6, background: solid ? color : 'rgba(8,10,28,0.94)', border: `3px solid ${color}`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
		{icon}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.8, color: solid ? ACCENT.ink : COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to` = Wort-Cue). */
const Counter: React.FC<{value: number; prefix?: string; suffix?: string; from: number; to: number; size: number; color: string}> = ({value, prefix = '', suffix = '', from, to, size, color}) => {
	const frame = useCurrentFrame();
	const v = Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [0, value], {...clamp, easing: EASE_OUT}));
	return (
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 50px ${withAlpha(color, 0.45)}, 0 14px 36px rgba(0,0,0,0.85)`}}>
			{prefix}
			{v.toLocaleString('de-DE')}
			{suffix}
		</span>
	);
};

const Shade: React.FC<{top?: number; bottom?: number}> = ({top = 0.85, bottom = 0.7}) => (
	<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${top}) 0%, rgba(4,6,20,${top * 0.6}) 20%, rgba(4,6,20,0) 36%, rgba(4,6,20,0) 62%, rgba(4,6,20,${bottom * 0.6}) 76%, rgba(4,6,20,${bottom}) 100%)`, pointerEvents: 'none'}} />
);

/** Marktkarte nach dem Typo-System des Auftrags: obere Zeile Ort, große Hauptzeile Name, Zeitraum, Zusatzzeile, Laufzeit-Chip. */
const MarketCard: React.FC<{m: Market; at: number; atDate?: number; title?: string}> = ({m, at, atDate, title}) => {
	const frame = useCurrentFrame();
	const d = useSpring(atDate ?? at + 8, 14, 170);
	const runColor = m.run === 'wochenende' ? '#FF9F6E' : m.run === 'jahreswechsel' ? '#6FD3FF' : GREEN;
	return (
		<In at={at} dy={24} style={{left: LAYOUT.left, top: 372, width: 636}}>
			<div style={{padding: '14px 20px 16px', borderRadius: 22, background: 'rgba(8,10,28,0.9)', border: `3px solid ${m.color}`, boxShadow: `0 20px 50px rgba(0,0,0,0.55), 0 0 30px ${withAlpha(m.color, 0.25)}`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<div style={{width: 38, height: 38, borderRadius: 19, background: m.color, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<MarketIcon kind={m.marker} size={26} color={ACCENT.ink} />
					</div>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 21, letterSpacing: 1.6, color: m.color}}>{m.district}</span>
				</div>
				<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: (title ?? m.name).length > 22 ? 44 : 52, lineHeight: 1.02, color: COLORS.text}}>{title ?? m.name}</div>
				<div style={{marginTop: 8, display: 'flex', alignItems: 'center', gap: 12, opacity: Math.min(1, d * 1.6), translate: `${(1 - d) * 20}px 0`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: GOLD, fontVariantNumeric: 'tabular-nums'}}>{m.dates}</span>
				</div>
				<div style={{marginTop: 8, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', opacity: Math.min(1, d * 1.6)}}>
					<span style={{padding: '4px 12px', borderRadius: 10, background: withAlpha(runColor, 0.2), border: `2px solid ${runColor}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1, color: runColor, scale: String(1 + 0.03 * Math.sin(frame / 8))}}>{RUN_LABEL[m.run]}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{m.special}</span>
				</div>
			</div>
		</In>
	);
};

/* ------------------------------------------------------------------ Innenstadt-Karte (OSM) bei Nacht */

const CITY = mapData as unknown as CityMapData;
const CK = 0.62;
const cxy = (lat: number, lon: number) => cityPlaneXY(CITY, CK, [lat, lon]);
const CITY_ANCHOR: [number, number] = [540, 1090];

/** Punkte entlang einer benannten OSM-Straße (alle ~step Meter), als Ebenen-px. */
const streetPoints = (name: string, step: number): [number, number][] => {
	const d = (CITY.streets as Record<string, string>)[name];
	if (!d) return [];
	const W = CITY.meta.sizeMeters.width;
	const H = CITY.meta.sizeMeters.height;
	const out: [number, number][] = [];
	for (const seg of d.split('M').filter(Boolean)) {
		const nums = seg.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
		let carry = 0;
		for (let i = 0; i + 3 < nums.length; i += 2) {
			const [x1, y1, x2, y2] = [nums[i], nums[i + 1], nums[i + 2], nums[i + 3]];
			const len = Math.hypot(x2 - x1, y2 - y1);
			let t = carry;
			while (t < len) {
				const x = x1 + ((x2 - x1) * t) / len;
				const y = y1 + ((y2 - y1) * t) / len;
				out.push([(x + W / 2) * CK, (y + H / 2) * CK]);
				t += step;
			}
			carry = t - len;
		}
	}
	return out;
};
const STARS_NOW = [...streetPoints('Zeil', 42), ...streetPoints('Große Bockenheimer Straße', 38)];
const STARS_LATER = [...streetPoints('Braubachstraße', 34), ...streetPoints('Markt', 26), ...streetPoints('Hühnermarkt', 26), ...streetPoints('Hinter dem Lämmchen', 26)];
const RIVER_STARS = [...streetPoints('Mainkai', 60)];

/** stilisierte Hochhäuser des Bankenviertels (ungefähre Lage, keine bestimmten Gebäude; Höhe in Metern → maßstäblich zur Karte). */
const TOWERS: {lat: number; lon: number; m: number; crown: 'flat' | 'spire' | 'slant'}[] = [
	{lat: 50.1103, lon: 8.6741, m: 259, crown: 'spire'},
	{lat: 50.1124, lon: 8.6716, m: 200, crown: 'flat'},
	{lat: 50.1092, lon: 8.6712, m: 186, crown: 'slant'},
	{lat: 50.1134, lon: 8.6697, m: 155, crown: 'flat'},
	{lat: 50.1081, lon: 8.6733, m: 148, crown: 'slant'},
	{lat: 50.1116, lon: 8.6688, m: 166, crown: 'flat'},
];

const Tower: React.FC<{h: number; crown: 'flat' | 'spire' | 'slant'; seed: number}> = ({h, crown, seed}) => {
	const frame = useCurrentFrame();
	const w = Math.max(14, h * 0.2);
	const rows = Math.max(4, Math.floor(h / 7));
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id={`tw-g-${seed}`} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#2B3A8E" />
					<stop offset="55%" stopColor="#1A2462" />
					<stop offset="100%" stopColor="#0F1642" />
				</linearGradient>
			</defs>
			{crown === 'spire' ? <line x1={w / 2} y1={-h * 0.14} x2={w / 2} y2={0} stroke="#8C9BDA" strokeWidth={1.5} /> : null}
			{crown === 'slant' ? <path d={`M0 ${h * 0.06} L${w} 0 V${h * 0.08} H0 Z`} fill="#3B4AA0" /> : null}
			<rect x={0} y={crown === 'slant' ? h * 0.06 : 0} width={w} height={h} fill={`url(#tw-g-${seed})`} stroke="#4A5BC0" strokeWidth={1} />
			{new Array(rows).fill(0).map((_, k) => (
				<rect key={k} x={2} y={4 + k * 7} width={w - 4} height={1.8} fill={XC.window} opacity={(k * 5 + seed) % 7 === 0 ? 0.15 : 0.35 + 0.15 * Math.sin(frame / 14 + k + seed)} />
			))}
			<circle cx={w / 2} cy={crown === 'spire' ? -h * 0.14 : 2} r={1.8} fill="#FF4D5E" opacity={0.5 + 0.5 * Math.sin(frame / 6 + seed)} />
		</svg>
	);
};

const towerBillboards = (zoom: number): PlaneBillboard[] =>
	TOWERS.map((t, i) => {
		const [x, y] = cxy(t.lat, t.lon);
		return {key: `tw-${i}`, x, y, z: 2, node: <Tower h={t.m * CK * zoom * 0.85} crown={t.crown} seed={i} />};
	});

const starBillboards = (pts: [number, number][], on: (i: number) => number, prefix: string, size = 30): PlaneBillboard[] =>
	pts.map(([x, y], i) => ({key: `${prefix}-${i}`, x, y, z: 24, node: <XStar size={size} on={on(i)} seed={`${prefix}${i}`} glow={0.9} />}));

const NightCityPlane: React.FC<{camera: PlaneCamera; nowOn: number; laterOn: number; laterDim?: boolean; riverOn?: number; extra?: PlaneBillboard[]; spots?: {lat: number; lon: number; on: number}[]; route?: {pts: [number, number][]; draw: number}}> = ({camera, nowOn, laterOn, laterDim = true, riverOn = 0, extra = [], spots = [], route}) => {
	const frame = useCurrentFrame();
	const n1 = STARS_NOW.length;
	const n2 = STARS_LATER.length;
	return (
		<CityPlane
			map={CITY}
			k={CK}
			camera={camera}
			anchor={CITY_ANCHOR}
			perspective={1300}
			floors={6}
			tint="#2A2C6A"
			ground={{base: '#070A1E', parks: '#0C2422', water: '#0E2C62', squares: '#1A1E46', pedestrian: '#3A3560'}}
			groundExtras={
				<g>
					<path d={CITY.layers.streetsMajor} fill="none" stroke={withAlpha(XC.goldDeep, 0.22)} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
					<path d={CITY.layers.pedestrian} fill="none" stroke={withAlpha(XC.gold, 0.16)} strokeWidth={10} strokeLinecap="round" />
					{route && route.draw > 0 ? <RoutePath pts={route.pts} draw={route.draw} /> : null}
				</g>
			}
			highlightStreets={[
				{name: 'Zeil', color: GOLD, on: nowOn},
				{name: 'Große Bockenheimer Straße', color: GOLD, on: nowOn},
				{name: 'Braubachstraße', color: laterDim ? '#9FB4FF' : GOLD, on: laterOn * 0.7},
			]}
			spots={spots.map((s) => ({at: [s.lat, s.lon] as [number, number], color: GOLD, radius: 62, on: s.on, pulse: 0.5 + 0.5 * Math.sin(frame / 7)}))}
			markers={[
				...towerBillboards(camera.zoom),
				...starBillboards(STARS_NOW, (i) => Math.max(0, Math.min(1, nowOn * n1 - i * 0.6)), 'sn'),
				...starBillboards(STARS_LATER, (i) => (laterDim ? 0.5 : 1) * Math.max(0, Math.min(1, laterOn * n2 - i * 0.5)), 'sl', 26),
				...starBillboards(RIVER_STARS, () => riverOn, 'sr', 22),
				...extra,
			]}
		/>
	);
};

const COVER_CAM: PlaneCamera = (() => {
	const [x, y] = cxy(50.1121, 8.6800);
	return {x, y, zoom: 0.78, tilt: 56, rotate: -10};
})();
const LIGHT_CAM: PlaneCamera = (() => {
	const [x, y] = cxy(50.1116, 8.6790);
	return {x, y, zoom: 0.98, tilt: 54, rotate: -14};
})();
const ROEMER_CAM: PlaneCamera = (() => {
	const [x, y] = cxy(50.1110, 8.6808);
	return {x, y, zoom: 1.25, tilt: 54, rotate: -16};
})();

/** Goldene Verbindung der Marktbereiche am Boden (Reihenfolge laut Frankfurt Tourismus, Linie schematisch – kein Laufweg). */
const RoutePath: React.FC<{pts: [number, number][]; draw: number}> = ({pts, draw}) => {
	const m = pts.map(([lat, lon]) => projectLatLon(CITY, [lat, lon]));
	let len = 0;
	for (let i = 1; i < m.length; i++) len += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]);
	const d = 'M' + m.map(([x, y]) => `${x} ${y}`).join(' L');
	return (
		<g>
			<path d={d} fill="none" stroke={withAlpha(XC.gold, 0.25)} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
			<path d={d} fill="none" stroke={XC.gold} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
		</g>
	);
};

/** Schwebendes Etikett über der Karte (Billboard). */
const MapLabel: React.FC<{text: string; sub?: string; color: string; on: number; dx?: number; dy?: number}> = ({text, sub, color, on, dx = 0, dy = 0}) => (
	<div style={{opacity: on, scale: String(0.7 + 0.3 * on), transformOrigin: '50% 100%', marginBottom: 30 - dy, translate: `${dx}px 0`, padding: '5px 12px 6px', borderRadius: 12, background: 'rgba(8,10,28,0.92)', border: `3px solid ${color}`, textAlign: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
		<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 0.8, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</div>
		{sub ? <div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 18, color, whiteSpace: 'nowrap'}}>{sub}</div> : null}
	</div>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

export const XmasCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = XMAS_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const cam = interpolateCamera(m * 100, [
		{frame: 0, cam: {...COVER_CAM, rotate: (COVER_CAM.rotate ?? 0) + Math.sin(frame / 50) * 1.2}},
		{frame: 100, cam: LIGHT_CAM},
	], (t) => t);
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 30%, #2A2466 0%, #121240 50%, #05071A 100%)'}} />
			<AbsoluteFill style={{top: 120}}>
				<NightCityPlane camera={cam} nowOn={1} laterOn={0} riverOn={0.6} />
			</AbsoluteFill>
			<WinterParticles n={44} seed="cv" opacity={0.35} />
			{/* große Sterne als Rahmen (oben links/rechts, außerhalb der Schrift) */}
			<div style={{position: 'absolute', left: 30, top: 150, opacity: text, rotate: `${Math.sin(frame / 40) * 4}deg`}}>
				<XStar size={150} seed="c1" />
			</div>
			<div style={{position: 'absolute', right: 40, top: 110, opacity: text, rotate: `${Math.sin(frame / 34) * -4}deg`}}>
				<XStar size={120} seed="c2" />
			</div>
			{/* geschmückte Bäume als Rahmen der Kartenbühne (nur Titelbild) */}
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: text}}>
				<XTree x={850} y={1225} h={330} seed="cvt1" />
				<XTree x={190} y={1225} h={250} seed="cvt2" />
			</svg>
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${0.3 * text}) 0%, rgba(4,6,20,${0.2 * text}) 15%, rgba(4,6,20,${0.72 * text}) 27%, rgba(4,6,20,${0.82 * text}) 40%, rgba(4,6,20,${0.4 * text}) 46%, rgba(4,6,20,0) 52%, rgba(4,6,20,0) 66%, rgba(4,6,20,${0.55 * text}) 76%, rgba(4,6,20,${0.8 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.1, letterSpacing: 1, color: GOLD, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.bigTop + bob, height: L.bigBottom - L.bigTop, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.02, letterSpacing: -1.5, color: COLORS.text, textShadow: `0 20px 50px rgba(0,0,0,0.85), 0 0 40px ${withAlpha(GOLD, 0.25)}`}}>
					{COVER.big[0]}
					<br />
					{COVER.big[1]}
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${GOLD}`}}>
						<XStar size={40} seed="ct" />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${GOLD}`}}>
							<MarketIcon kind="tree" size={32} color={GOLD} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → neue Weihnachtsbeleuchtung */

const BridgeStars: React.FC<{on: number}> = ({on}) => {
	const frame = useCurrentFrame();
	return (
		<svg width={760} height={210} viewBox="0 0 760 210">
			<rect x={0} y={150} width={760} height={60} rx={14} fill="#0E2C62" />
			{new Array(8).fill(0).map((_, i) => (
				<rect key={i} x={40 + i * 90 + Math.sin(frame / 9 + i) * 8} y={170 + (i % 3) * 10} width={50} height={3} rx={1.5} fill={GOLD} opacity={0.4 * on} />
			))}
			{[0, 1, 2].map((b) => {
				const x0 = 20 + b * 250;
				const x1 = x0 + 220;
				const n = 6;
				return (
					<g key={b}>
						<path d={`M${x0} 150 Q${(x0 + x1) / 2} 80 ${x1} 150`} fill="none" stroke="#8C9BDA" strokeWidth={6} />
						<line x1={x0} y1={150} x2={x1} y2={150} stroke="#8C9BDA" strokeWidth={6} />
						{new Array(n).fill(0).map((_, k) => {
							const t = (k + 0.5) / n;
							const x = x0 + (x1 - x0) * t;
							const y = 150 - 4 * 70 * t * (1 - t) - 26;
							const o = Math.max(0, Math.min(1, on * (3 * n) - (b * n + k)));
							return (
								<g key={k} transform={`translate(${x - 14} ${y - 14})`}>
									<XStar size={28} on={o} seed={`bs${b}${k}`} />
								</g>
							);
						})}
					</g>
				);
			})}
		</svg>
	);
};

export const LichtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const l1 = cue(cues, 'l1', 39);
	const l2 = cue(cues, 'l2', l1.to + 2);
	const morphAt = l1.from - 6;
	const morph = interpolate(frame, [morphAt, morphAt + 16], [0, 1], clamp);
	const meta = interpolate(frame, [l1.from - 10, l1.from], [1, 0], clamp);
	const at1300 = wordFrame(cues, '1.300', l1.from + 20) - 2;
	const at86 = wordFrame(cues, '86', at1300 + 40) - 4;
	const atZeil = wordFrame(cues, 'Zeil', l2.from) - 2;
	const atAlt = wordFrame(cues, 'Altstadt', atZeil + 40) - 4;
	const atDez = wordFrame(cues, 'Dezember', atAlt + 20) - 4;
	const after = frame >= morphAt + 12;
	const dive = interpolate(frame, [durationInFrames - 34, durationInFrames], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const laterOn = interpolate(frame, [atAlt - 2, atAlt + 30], [0, 1], clamp);
	const riverOn = interpolate(frame, [at86, at86 + 20], [0, 1], clamp);
	const cam = interpolateCamera(frame, [
		{frame: morphAt + 12, cam: LIGHT_CAM},
		{frame: atZeil, cam: {...LIGHT_CAM, zoom: LIGHT_CAM.zoom * 1.06, rotate: (LIGHT_CAM.rotate ?? 0) - 2}},
		{frame: durationInFrames - 34, cam: {...LIGHT_CAM, zoom: LIGHT_CAM.zoom * 1.12, rotate: (LIGHT_CAM.rotate ?? 0) - 4}},
		{frame: durationInFrames, cam: ROEMER_CAM},
	], EASE_IN_OUT);
	const [zx, zy] = cxy(50.11425, 8.6835);
	const [fx, fy] = cxy(50.11405, 8.6745);
	const [ax, ay] = cxy(50.11125, 8.6828);
	const labels: PlaneBillboard[] = [
		{key: 'lz', x: zx, y: zy, z: 40, node: <MapLabel text="ZEIL" sub={LIGHTS.zeil.since} color={GOLD} on={interpolate(frame, [atZeil, atZeil + 8], [0, 1], clamp)} />},
		{key: 'lf', x: fx, y: fy, z: 40, node: <MapLabel text="FRESSGASS" sub={LIGHTS.zeil.since} color={GOLD} on={interpolate(frame, [atZeil + 8, atZeil + 16], [0, 1], clamp)} />},
		{key: 'la', x: ax, y: ay, z: 40, node: <MapLabel text="NEUE ALTSTADT" sub={LIGHTS.altstadt.since} color="#9FB4FF" on={interpolate(frame, [atAlt, atAlt + 8], [0, 1], clamp)} />},
	];
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 30%, #2A2466 0%, #121240 50%, #05071A 100%)'}} />
					<AbsoluteFill style={{scale: String(1 + dive * 0.25), opacity: 1 - dive * 0.4}}>
						<NightCityPlane camera={cam} nowOn={1} laterOn={laterOn} riverOn={riverOn} extra={labels} />
					</AbsoluteFill>
					<WinterParticles n={36} seed="lw" opacity={0.3} />
					<Shade top={0.85} bottom={0.6} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 18 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 12, morphAt + 18], [1, 0], clamp) : 1}}>
					<XmasCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="WEIHNACHTSBELEUCHTUNG" color={GOLD} icon="flare" />
					<In at={morphAt + 14} dy={20} style={{left: LAYOUT.left, top: 372, width: 866}}>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 16}}>
							<XStar size={96} seed="h1" />
							<div>
								<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, letterSpacing: 2, color: GOLD}}>ÜBER</div>
								<Counter value={LIGHTS.total} suffix="+" from={morphAt + 14} to={at1300} size={120} color={COLORS.text} />
							</div>
						</div>
						<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: GOLD, textShadow: '0 6px 20px rgba(0,0,0,0.8)'}}>WEIHNACHTSSTERNE</div>
						<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, color: COLORS.textMuted, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{LIGHTS.city} · laut Stadt</div>
					</In>
					<In at={at86} dy={30} style={{left: 0, right: 0, top: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center'}} out={interpolate(frame, [atZeil - 6, atZeil + 6], [1, 0], clamp)}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '8px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: `3px solid ${GOLD}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, color: GOLD}}>86</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>{LIGHTS.bridgesLabel}</span>
						</div>
						<div style={{marginTop: 8}}>
							<BridgeStars on={interpolate(frame, [at86, at86 + 30], [0, 1], clamp)} />
						</div>
					</In>
					<In at={atDez + 10} dy={20} style={{left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center'}}>
						<Pill text={LIGHTS.until} color={GOLD} size={30} icon={<XStar size={36} seed="u" />} />
					</In>
					<IllustrationMark top={1262} left={LAYOUT.left} text="Karte: © OpenStreetMap-Mitwirkende · Sterne und Hochhäuser stilisiert" />
				</>
			) : null}
			<Sfx name="softImpact" at={0} volume={0.5} />
			<Sfx name="whoosh" at={morphAt} volume={0.4} />
			<Sfx name="chime" at={at1300} volume={0.8} />
			<Sfx name="sparkle" at={at86} volume={0.7} />
			<Sfx name="sparkle" at={atZeil} volume={0.6} />
			<Sfx name="chime" at={atAlt} volume={0.6} />
			<Sfx name="click" at={atDez + 10} volume={0.5} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: großer Weihnachtsmarkt + Baum „Nikolaus“ */

/** Etikett-Versatz der sieben Marktbereiche (px), damit sich nahe Plätze nicht überdecken (Reihenfolge wie MAIN_AREAS). */
const AREA_LABEL_SHIFT: [number, number][] = [
	[-70, -10],
	[-30, 46],
	[-150, -70],
	[150, -70],
	[-40, 70],
	[90, -10],
	[90, -40],
];

export const MarktScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const m1 = cue(cues, 'm1', 4);
	const m2 = cue(cues, 'm2', m1.to + 2);
	const at250 = wordFrame(cues, '250', m1.from + 30) - 2;
	const atRoss = wordFrame(cues, 'Roßmarkt', at250 + 20) - 4;
	const atMain = wordFrame(cues, 'Mainkai', atRoss + 30) - 4;
	const atNik = wordFrame(cues, 'Nikolaus', m2.from + 20) - 4;
	const at27 = wordFrame(cues, '27', atNik + 20) - 4;
	const atAus = wordFrame(cues, 'Österreich', at27 + 30) - 4;
	const switchAt = m2.from - 8;
	const toPlace = interpolate(frame, [switchAt, switchAt + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const areaOn = (i: number) => interpolate(frame, [atRoss + i * 7, atRoss + i * 7 + 8], [0, 1], clamp);
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: ROEMER_CAM},
		{frame: atRoss, cam: {...ROEMER_CAM, zoom: 1.1}},
		{frame: switchAt + 14, cam: {...ROEMER_CAM, zoom: 1.9, tilt: 58}},
	], EASE_IN_OUT);
	/* Römerberg: Kamera von den Buden am Baum hinauf */
	const climb = interpolate(frame, [atNik - 6, at27 + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const camY = -480 + climb * 480;
	const ruler = interpolate(frame, [atNik, at27], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const areaBillboards: PlaneBillboard[] = MAIN_AREAS.map((a, i) => {
		const [x, y] = cxy(a.lat, a.lon);
		const [dx, dy] = AREA_LABEL_SHIFT[i] ?? [0, 0];
		return {key: `a-${i}`, x, y, z: 30, node: <MapLabel text={a.name.toUpperCase()} color={GOLD} on={areaOn(i)} dx={dx} dy={dy} />};
	});
	const hm = marketById('hauptmarkt');
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night}}>
			{toPlace < 1 ? (
				<AbsoluteFill style={{opacity: 1 - toPlace, scale: String(1 + toPlace * 0.4)}}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 30%, #2A2466 0%, #121240 50%, #05071A 100%)'}} />
					<NightCityPlane camera={cam} nowOn={1} laterOn={0.6} riverOn={0.6} spots={MAIN_AREAS.map((a, i) => ({lat: a.lat, lon: a.lon, on: areaOn(i)}))} extra={areaBillboards} route={{pts: MAIN_AREAS.map((a) => [a.lat, a.lon] as [number, number]), draw: interpolate(frame, [atRoss, atMain + 6], [0, 1], clamp)}} />
					<Shade top={0.85} bottom={0.6} />
				</AbsoluteFill>
			) : null}
			{toPlace > 0 ? (
				<AbsoluteFill style={{opacity: toPlace, overflow: 'hidden'}}>
					<RoemerbergView camY={camY} ruler={ruler} />
					<WinterParticles n={40} seed="rw" opacity={0.35} />
					<Shade top={0.8} bottom={0.72} />
					<IllustrationMark top={1220} left={LAYOUT.left} />
				</AbsoluteFill>
			) : null}
			<SceneTag text="GROSSER WEIHNACHTSMARKT" color={GOLD} icon="pin" />
			{/* Phase A: 250 Stände, Zeitraum */}
			<In at={m1.from + 2} dy={20} style={{left: LAYOUT.left, top: 372, width: 866}} out={1 - toPlace}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: GOLD}}>{hm.district}</div>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>RUND</span>
					<Counter value={MAIN.stalls} from={m1.from + 2} to={at250} size={120} color={GOLD} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>STÄNDE</span>
				</div>
				<div style={{marginTop: 4, display: 'flex', gap: 12, alignItems: 'center'}}>
					<Pill text={hm.dates} color={GOLD} size={26} />
				</div>
			</In>
			<In at={atMain} dy={16} style={{left: LAYOUT.left, top: 1150, width: 866}} out={1 - toPlace}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha(GOLD, 0.6)}`}}>
					<P2Icon name="users" size={30} color={GOLD} />
					<div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text}}>{MAIN.forecast}</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{MAIN.forecastNote}</div>
					</div>
				</div>
			</In>
			{/* Phase B: Baum „Nikolaus“ */}
			<In at={atNik} dy={20} style={{left: LAYOUT.left, top: 372, width: 700}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: GOLD}}>RÖMERBERG · WEIHNACHTSBAUM</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 84, lineHeight: 1, color: COLORS.text, textShadow: '0 10px 30px rgba(0,0,0,0.85)'}}>{TREE.name}</div>
			</In>
			<In at={at27} dy={20} style={{left: LAYOUT.left, top: 560, width: 560}}>
				<Counter value={TREE.height} suffix=" METER" from={at27 - 14} to={at27 + 4} size={92} color={GOLD} />
				<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{TREE.origin}</div>
			</In>
			<In at={atAus + 4} dy={16} style={{left: LAYOUT.left, top: 760, width: 560}}>
				<div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
					<Pill text={TREE.weight} color="#C9D2FF" size={24} />
					<Pill text={TREE.age} color="#C9D2FF" size={24} />
				</div>
				<div style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{TREE.kind} · {TREE.originDetail}</div>
			</In>
			<Sfx name="softImpact" at={at250} volume={0.5} />
			{MAIN_AREAS.map((_, i) => (
				<Sfx key={i} name="blip" at={atRoss + i * 7} volume={0.35} />
			))}
			<Sfx name="whoosh" at={switchAt} volume={0.4} />
			<Sfx name="chime" at={at27} volume={0.7} />
			<Sfx name="click" at={atAus + 4} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Familien (Kinder-Weihnachtsmarkt, Adventskalender, Gutscheine) */

export const FamilieScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k1 = cue(cues, 'k1', 4);
	const k2 = cue(cues, 'k2', k1.to + 2);
	const atRad = wordFrame(cues, 'Riesenrad', k1.from + 30) - 4;
	const atSchiff = wordFrame(cues, 'Weihnachtsschiff', atRad + 14) - 4;
	const at100 = wordFrame(cues, '100', atSchiff + 14) - 4;
	const atMus = wordFrame(cues, 'Historischen', k2.from + 20) - 6;
	const atTuer = wordFrame(cues, 'Adventskalender-Türchen', atMus + 20) - 4;
	const push = interpolate(frame, [k2.from - 6, k2.from + 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const proj = interpolate(frame, [k2.from - 4, k2.from + 12], [0, 1], clamp);
	const door = interpolate(frame, [atTuer, atTuer + 14], [0, 1], clamp);
	const voucherAt = Math.min(durationInFrames - 58, atTuer + 18);
	const voucher = useSpring(voucherAt, 14, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<KinderView push={push} proj={proj} door={door} />
			<WinterParticles n={40} seed="kw" opacity={0.35} />
			<Shade top={0.78} bottom={0.45} />
			<IllustrationMark top={1240} right={160} />
			<SceneTag text="FÜR FAMILIEN" color="#FF6B8B" icon="users" />
			<In at={k1.from} dy={20} style={{left: LAYOUT.left, top: 372, width: 866}} out={interpolate(frame, [k2.from - 6, k2.from + 4], [1, 0], clamp)}>
				<div style={{padding: '12px 18px 14px', borderRadius: 20, background: 'rgba(8,10,28,0.88)', border: '2px solid rgba(255,107,139,0.6)'}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: '#FF9FB4'}}>{KIDS.tag}</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 1.04, color: COLORS.text, textShadow: '0 8px 24px rgba(0,0,0,0.85)'}}>{KIDS.grown}</div>
				<div style={{marginTop: 10, display: 'flex', gap: 10, flexWrap: 'wrap'}}>
					<In at={atRad} dy={10} style={{position: 'relative'}}>
						<Pill text="RIESENRAD" color="#6FD3FF" size={24} />
					</In>
					<In at={atSchiff} dy={10} style={{position: 'relative'}}>
						<Pill text="WEIHNACHTSSCHIFF" color="#FFD166" size={24} />
					</In>
				</div>
				</div>
			</In>
			<In at={at100} dy={20} style={{left: LAYOUT.left, top: 640, width: 866}} out={interpolate(frame, [k2.from - 6, k2.from + 4], [1, 0], clamp)}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: '3px solid #9BE38B'}}>
					<Counter value={100} from={at100 - 10} to={at100 + 6} size={72} color="#9BE38B" />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.1, color: COLORS.text}}>VON KINDERN GESTALTETE<br />WEIHNACHTSBÄUME</span>
				</div>
				<div style={{marginTop: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>Schiff liegt am Eisernen Steg (mit der Primus-Linie) · {KIDS.sign}</div>
			</In>
			<In at={k2.from + 4} dy={20} style={{left: LAYOUT.left, top: 372, width: 866}} out={interpolate(frame, [voucherAt - 4, voucherAt + 6], [1, 0], clamp)}>
				<div style={{padding: '12px 18px 14px', borderRadius: 20, background: 'rgba(8,10,28,0.88)', border: `2px solid ${withAlpha(GOLD, 0.6)}`}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, letterSpacing: 2, color: GOLD}}>{KIDS.advent.title}</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: COLORS.text}}>{KIDS.advent.door}</div>
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{KIDS.advent.show} · {KIDS.advent.style}</div>
				</div>
			</In>
			{/* Gutschein-Karte (Sozialdezernat) */}
			{frame >= voucherAt - 1 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, top: 372, width: 866, opacity: Math.min(1, voucher * 1.6), translate: `${(1 - voucher) * 60}px 0`}}>
					<div style={{padding: '14px 20px', borderRadius: 22, background: 'rgba(8,10,28,0.94)', border: `3px solid ${GOLD}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
							<P2Icon name="doc" size={30} color={GOLD} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: GOLD}}>WEIHNACHTSMARKT-GUTSCHEINE</span>
						</div>
						<div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
							<Counter value={KIDS.voucher.count} from={voucherAt} to={voucherAt + 16} size={84} color={COLORS.text} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>KINDER</span>
						</div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: GOLD}}>{KIDS.voucher.line}</div>
						<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{KIDS.voucher.detail} · laut Stadt</div>
					</div>
				</div>
			) : null}
			<Sfx name="pop" at={atRad} volume={0.4} />
			<Sfx name="pop" at={atSchiff} volume={0.4} />
			<Sfx name="softImpact" at={at100} volume={0.45} />
			<Sfx name="whoosh" at={k2.from - 6} volume={0.35} />
			<Sfx name="chime" at={atTuer} volume={0.7} />
			<Sfx name="paper" at={voucherAt} volume={0.5} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Kartenreise: Flug zum Markt, dann Ortsszene */

const HOP = 26;
const REVEAL: [number, number] = [22, 36];
const ORDER: MarketId[] = ['hoechst', 'goetheturm', 'cityalm', 'mainzauber', 'klassikstadt'];
const FOCUS_AREA: Partial<Record<MarketId, keyof XmasFocus>> = {hoechst: 'hoechst', goetheturm: 'stadtwald', mainzauber: 'sachsenhausen', klassikstadt: 'fechenheim', cityalm: 'altstadt'};

const MarketStage: React.FC<{id: MarketId; prev: MarketId | 'center'; tag: string; icon: P2IconName; view: (t: number) => React.ReactNode; durationInFrames: number; children?: React.ReactNode; markTop?: number}> = ({id, prev, tag, icon, view, durationInFrames, children, markTop = 1240}) => {
	const frame = useCurrentFrame();
	const m = marketById(id);
	const idx = ORDER.indexOf(id);
	const done = ORDER.slice(0, idx);
	const fromCam = prev === 'center' ? {...XMAP_OVERVIEW, zoom: 1.4, x: marketXY(marketById('hauptmarkt'))[0], y: marketXY(marketById('hauptmarkt'))[1]} : focusMarket(prev, 1.6);
	const endCam = focusMarket(id, id === 'cityalm' || id === 'mainzauber' ? 3.1 : 2.6);
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: fromCam},
		{frame: 10, cam: {...XMAP_OVERVIEW, zoom: XMAP_OVERVIEW.zoom * 1.15}},
		{frame: HOP, cam: endCam},
	], EASE_IN_OUT);
	const [px, py] = marketXY(m);
	const sp = projectPlanePoint(endCam, XMAP_ANCHOR, XMAP_PERSPECTIVE, px, py, 0);
	const reveal = interpolate(frame, [REVEAL[0], REVEAL[1]], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const t = interpolate(frame, [REVEAL[0], durationInFrames], [0, 1], clamp);
	const area = FOCUS_AREA[id];
	const focus: XmasFocus = area ? {[area]: interpolate(frame, [4, HOP], [0, 1], clamp)} : {};
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			{reveal < 1 ? (
				<AbsoluteFill style={{opacity: 1 - reveal}}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 50%, #232470 0%, #101242 52%, #060920 100%)'}} />
					<XmasCityPlane camera={cam} focus={focus} markers={marketPins((x) => ({on: x.id === id ? 1 : done.includes(x.id) ? 0.85 : 0.6, active: x.id === id ? 1 : 0, label: x.id === id ? 1 : 0}), true)} />
				</AbsoluteFill>
			) : null}
			{reveal > 0 ? (
				<AbsoluteFill style={{opacity: Math.min(1, reveal * 1.4), scale: String(0.25 + 0.75 * reveal), transformOrigin: `${sp.x}px ${sp.y}px`}}>
					{view(t)}
					<WinterParticles n={34} seed={`p-${id}`} opacity={0.3} />
					<Shade top={0.8} bottom={0.45} />
					<IllustrationMark top={markTop} right={160} />
				</AbsoluteFill>
			) : null}
			<SceneTag text={tag} color={m.color} icon={icon} />
			<div style={{position: 'absolute', right: 150, top: 372, opacity: interpolate(frame, [REVEAL[0], REVEAL[1]], [0, 1], clamp)}}>
				<MiniFrankfurt current={id} done={done} />
			</div>
			<MarketCard m={m} at={REVEAL[0] + 4} />
			{children}
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="sparkle" at={HOP - 4} volume={0.6} />
		</AbsoluteFill>
	);
};

export const HoechstScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const h1 = cue(cues, 'h1', 4);
	const atNeu = wordFrame(cues, 'Kinderweihnachtsmarkt', h1.to - 30) - 6;
	return (
		<MarketStage id="hoechst" prev="center" tag="FRANKFURTER WESTEN" icon="pin" durationInFrames={durationInFrames} view={(t) => <HoechstView push={t} />}>
			<In at={atNeu} dy={20} style={{left: LAYOUT.left, top: 1130}}>
				<Pill text="NEU: KINDERWEIHNACHTSMARKT" color="#FF9F6E" size={30} solid icon={<P2Icon name="users" size={32} color={ACCENT.ink} stroke={2.6} />} />
			</In>
			<Sfx name="stamp" at={atNeu} volume={0.45} />
		</MarketStage>
	);
};

export const GoetheScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const g1 = cue(cues, 'g1', 4);
	const atWald = wordFrame(cues, 'Stadtwald', g1.to - 20) - 6;
	return (
		<MarketStage id="goetheturm" prev="hoechst" tag="SACHSENHAUSEN" icon="pin" durationInFrames={durationInFrames} view={(t) => <GoetheView open={EASE_IN_OUT(Math.min(1, t * 1.4))} />}>
			<In at={atWald} dy={20} style={{left: LAYOUT.left, top: 1130}}>
				<Pill text="MITTEN AM FRANKFURTER STADTWALD" color="#9BE38B" size={28} />
			</In>
		</MarketStage>
	);
};

export const CityAlmScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const c1 = cue(cues, 'c1', 4);
	const atDach = wordFrame(cues, 'Parkhausdach', c1.to - 20) - 6;
	return (
		<MarketStage id="cityalm" prev="goetheturm" tag="ÜBER DEN DÄCHERN" icon="pin" durationInFrames={durationInFrames} view={(t) => <CityAlmView climb={EASE_IN_OUT(Math.min(1, t * 1.25))} />} markTop={1240}>
			<In at={atDach} dy={20} style={{left: LAYOUT.left, top: 1130}}>
				<Pill text="ROOFTOP-WEIHNACHTSMARKT · PARKHAUS KONSTABLER" color="#FF6B8B" size={24} />
			</In>
		</MarketStage>
	);
};

export const StegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const e1 = cue(cues, 'e1', 4);
	const atJan = wordFrame(cues, 'Januar', e1.to - 20) - 6;
	return (
		<MarketStage id="mainzauber" prev="cityalm" tag="AM MAIN" icon="pin" durationInFrames={durationInFrames} view={(t) => <MainView glide={t} />}>
			<In at={atJan} dy={20} style={{left: LAYOUT.left, top: 1130}}>
				<Pill text="ÜBER DEN JAHRESWECHSEL HINAUS" color="#6FD3FF" size={28} solid />
			</In>
			<Sfx name="chime" at={atJan} volume={0.5} />
		</MarketStage>
	);
};

export const KlassikScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const x1 = cue(cues, 'x1', 4);
	const atAuto = wordFrame(cues, 'Autoklassiker', x1.to - 20) - 6;
	const k = marketById('klassikstadt');
	return (
		<MarketStage id="klassikstadt" prev="mainzauber" tag="FRANKFURTER OSTEN" icon="pin" durationInFrames={durationInFrames} view={(t) => <KlassikView inside={interpolate(t, [0.35, 0.85], [0, 1], {...clamp, easing: EASE_IN_OUT})} />}>
			<In at={atAuto} dy={20} style={{left: LAYOUT.left, top: 1110}}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
					<Pill text="OLDTIMER & WEIHNACHTSMARKT" color="#C9A2FF" size={28} solid />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.95)'}}>{(k.hours ?? []).join(' · ')} · Backsteinfabrik von 1910</span>
				</div>
			</In>
		</MarketStage>
	);
};

/* ------------------------------------------------------------------ Szene: Themenveranstaltung (sachlich, zurückhaltend) */

export const ThemaScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const t1 = cue(cues, 't1', 4);
	const atHigh = wordFrame(cues, 'Highnachtsmarkt', t1.from + 40) - 6;
	const atAng = wordFrame(cues, 'angekündigt', atHigh + 30) - 6;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 100% 70% at 50% 40%, #16233A 0%, #0B1322 55%, #05070F 100%)'}}>
			<WinterParticles n={24} seed="th" opacity={0.18} speed={0.6} />
			<SceneTag text={THEMA_TEXT.tag} color="#9CC2A6" icon="info" />
			<In at={t1.from} dy={20} style={{left: LAYOUT.left, top: 560, width: 866}}>
				<div style={{padding: '22px 26px', borderRadius: 24, background: 'rgba(10,16,30,0.92)', border: '2px solid rgba(156,194,166,0.6)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
						<svg width={70} height={70} viewBox="0 0 48 48">
							<rect x={6} y={10} width={36} height={32} rx={5} fill="none" stroke="#9CC2A6" strokeWidth={3} />
							<path d="M6 18 H42 M16 6 V14 M32 6 V14" stroke="#9CC2A6" strokeWidth={3} strokeLinecap="round" />
							<path d="M14 26 H20 M28 26 H34 M14 34 H20" stroke={withAlpha(GOLD, 0.8)} strokeWidth={3} strokeLinecap="round" />
						</svg>
						<div>
							<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: '#9CC2A6'}}>{THEMA.weekend}</div>
							<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: GOLD}}>{THEMA.dates}</div>
						</div>
					</div>
					<div style={{marginTop: 14, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: COLORS.text, opacity: interpolate(frame, [atHigh, atHigh + 8], [0.25, 1], clamp)}}>{THEMA.name}</div>
					<div style={{marginTop: 10, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{THEMA_TEXT.line}</div>
					<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, color: COLORS.textMuted}}>{THEMA.kind} · {THEMA.stands}</div>
				</div>
			</In>
			<In at={atAng} dy={16} style={{left: LAYOUT.left, top: 1060, width: 866}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 14, background: 'rgba(10,16,30,0.9)', border: '2px solid rgba(255,255,255,0.18)'}}>
					<P2Icon name="info" size={26} color="#9CC2A6" />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>Angekündigt laut {THEMA.source} · {THEMA_TEXT.note}</span>
				</div>
			</In>
			<Sfx name="click" at={t1.from} volume={0.4} />
			<Sfx name="click" at={atAng} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene: Gesamtübersicht + Öffnungszeiten Hauptmarkt */

/** Etikett-Versatz der dicht beieinanderliegenden Innenstadt-Märkte (in Ebenen-px) → saubere Leitlinien. */
const OVERVIEW_OFFSET: Record<MarketId, [number, number]> = {hauptmarkt: [-200, -20], cityalm: [10, -200], mainzauber: [-170, 150], hoechst: [0, 0], goetheturm: [70, 90], klassikstadt: [-30, -40]};

export const OverviewMap: React.FC<{on: (i: number) => number; labels: number; dim?: number}> = ({on, labels, dim = 0}) => {
	const frame = useCurrentFrame();
	const cam: PlaneCamera = {...XMAP_OVERVIEW, zoom: 0.95, x: 660, y: XMAP_OVERVIEW.y - 30, tilt: 44, rotate: (XMAP_OVERVIEW.rotate ?? 0) + Math.sin(frame / 80) * 0.8};
	const pins: PlaneBillboard[] = [];
	const lines: React.ReactNode[] = [];
	MARKETS.forEach((m, i) => {
		const [x, y] = marketXY(m);
		const [ox, oy] = OVERVIEW_OFFSET[m.id];
		const lx = x + ox / cam.zoom;
		const ly = y + oy / cam.zoom;
		pins.push({key: `o-${m.id}`, x: lx, y: ly, z: 6, node: <MarketPin m={m} on={on(i)} label={labels * on(i)} sub={m.dates} small />});
		if (ox !== 0 || oy !== 0) {
			const a = projectPlanePoint(cam, XMAP_ANCHOR, XMAP_PERSPECTIVE, x, y, 0);
			const b = projectPlanePoint(cam, XMAP_ANCHOR, XMAP_PERSPECTIVE, lx, ly, 0);
			lines.push(<line key={m.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={m.color} strokeWidth={3} strokeDasharray="6 5" opacity={on(i)} />);
			lines.push(<circle key={`${m.id}-d`} cx={a.x} cy={a.y} r={7} fill={m.color} stroke="#FFFFFF" strokeWidth={2} opacity={on(i)} />);
		}
	});
	return (
		<AbsoluteFill style={{opacity: 1 - dim * 0.55}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 50%, #232470 0%, #101242 52%, #060920 100%)'}} />
			<XmasCityPlane camera={cam} markers={pins} />
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{lines}
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1236, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: 'rgba(255,255,255,0.6)'}}>Karte: © OpenStreetMap-Mitwirkende · Lage der Märkte</div>
		</AbsoluteFill>
	);
};

export const UebersichtScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const o1 = cue(cues, 'o1', 4);
	const atOeff = wordFrame(cues, 'öffnet', o1.from + 20) - 4;
	const atSonn = wordFrame(cues, 'sonntags', atOeff + 30) - 4;
	const atSchl = wordFrame(cues, 'schließt', atSonn + 20) - 4;
	const on = (i: number) => interpolate(frame, [2 + i * 4, 10 + i * 4], [0, 1], clamp);
	const box = useSpring(atOeff - 6, 14, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night}}>
			<OverviewMap on={on} labels={1} />
			<Shade top={0.75} bottom={0.4} />
			<SceneTag text="ALLE MÄRKTE" color={GOLD} icon="pin" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 372, width: 866, opacity: Math.min(1, box * 1.6), translate: `0 ${(1 - box) * -24}px`}}>
				<div style={{padding: '12px 20px 14px', borderRadius: 22, background: 'rgba(8,10,28,0.94)', border: `3px solid ${GOLD}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<MarketIcon kind="tree" size={30} color={GOLD} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>{HOURS.title}</span>
					</div>
					<div style={{marginTop: 6, display: 'flex', gap: 22, alignItems: 'baseline', flexWrap: 'wrap'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: GOLD, opacity: interpolate(frame, [atOeff, atOeff + 6], [0.35, 1], clamp)}}>{HOURS.lines[0]}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: GOLD, opacity: interpolate(frame, [atSonn, atSonn + 6], [0.35, 1], clamp)}}>{HOURS.lines[1]}</span>
					</div>
					<div style={{marginTop: 2, display: 'flex', gap: 14, alignItems: 'center'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, opacity: interpolate(frame, [atSchl, atSchl + 6], [0.35, 1], clamp)}}>{HOURS.lines[2]}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{HOURS.sub}</span>
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: 866, top: 1180, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, opacity: on(6)}}>Am 1. Advent außerdem: {AUCH_AM_WOCHENENDE.join(' · ')}</div>
			<Sfx name="sparkle" at={2} volume={0.5} />
			<Sfx name="click" at={atOeff} volume={0.45} />
			<Sfx name="click" at={atSonn} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Kommentarfrage + Abo-Aufruf */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 50) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.2, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<OverviewMap on={() => 1} labels={1 - dim} dim={dim} />
			<WinterParticles n={40} seed="ow" opacity={0.35} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,0.85) 0%, rgba(4,6,20,${0.3 + 0.4 * dim}) 45%, rgba(4,6,20,${0.4 + 0.4 * dim}) 75%, rgba(4,6,20,0.85) 100%)`}} />
			{/* Kommentarfrage */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: 866, top: 380, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${GOLD}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={GOLD} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1.08, color: COLORS.text}}>
						WELCHER WEIHNACHTSMARKT
						<br />
						IST EUER FAVORIT?
					</span>
				</div>
				<div style={{marginTop: 12, display: 'flex', gap: 10}}>
					{MARKETS.map((m, i) => (
						<div key={m.id} style={{width: 58, height: 58, borderRadius: 29, background: m.color, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(Math.min(1, Math.max(0, (frame - atQ - 6 - i * 3) / 6)))}}>
							<MarketIcon kind={m.marker} size={36} color={ACCENT.ink} />
						</div>
					))}
				</div>
				<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{OUTRO.comment}</span>
			</div>
			{/* Logo + Folgen */}
			<div style={{position: 'absolute', left: 64, width: 866, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={200} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? GREEN : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: GOLD}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
			<Glow x={540} y={860} r={260} o={0.25 * cta} />
			<Sfx name="pop" at={atQ} volume={0.5} />
			<Sfx name="pop" at={atNach} volume={0.5} />
			<Sfx name="click" at={atName + 2} volume={0.6} />
			<Sfx name="chime" at={Math.min(durationInFrames - 20, atName + 8)} volume={0.4} />
		</AbsoluteFill>
	);
};
