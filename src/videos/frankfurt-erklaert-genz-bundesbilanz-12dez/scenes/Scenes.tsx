import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {RaumText} from '../../../formats/frankfurt-erklaert/visuals/ErwartungBilanz';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {type MapColumn, MapColumns, columnHeight} from '../../../formats/frankfurt-erklaert/visuals/MapColumns';
import {type KalenderBlatt, TagesKalender3D} from '../../../formats/frankfurt-erklaert/visuals/TagesKalender3D';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {CityPanorama} from '../../frankfurt-erklaert-eine-woche-danach/visuals/Cities';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {germanyGeo, GermanyPlane} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {COVER, OUTRO, STAND} from '../content';
import {BUNDES_COVER_CAM, BUNDES_COVER_LAYOUT} from '../cover-layout';
import {anteil, anzeige, BUNDESWEIT, DATEN, formatDe, FRANKFURT, SKALA_MAX, stadt, STAEDTE, type Stadt, type StadtId} from '../data/staedte';
import {Wahrzeichen, type WahrzeichenId} from '../visuals/Wahrzeichen';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/**
 * Episodenfarben (Funktion, keine Wertung – kein Rot für „wenig“, kein Grün für „viel“): Blaugrau = erwartet/angemeldet (Glas),
 * Mint = gemeldet (laut Polizei), Amber = keine belegte Zahl / strittig, Violett = andere Versammlung (nicht Gen Z), Gold = Akzent.
 */
const Z = {
	erw: '#B9C4E8',
	ist: '#7FE0C0',
	offen: '#FFB547',
	andere: '#B794F6',
	blue: '#9EC2F0',
	gold: '#FFC86A',
	panel: 'rgba(8,12,32,0.93)',
} as const;
const STEEL_SIDE = '#26386A';
const GOLD_SIDE = '#6E5410';

/* ------------------------------------------------------------------ Bausteine */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const Illu: React.FC<{text?: string; top: number; left?: number; opacity?: number}> = ({text = 'ILLUSTRATION · STILISIERT', top, left = LAYOUT.left, opacity = 1}) => (
	<div style={{position: 'absolute', left, top, opacity, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

const Pill: React.FC<{text: string; color: string; icon?: P2IconName; size?: number; dashed?: boolean}> = ({text, color, icon, size = 26, dashed}) => (
	<div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.3}px ${size * 0.62}px`, borderRadius: size * 0.6, background: Z.panel, border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
		{icon ? <P2Icon name={icon} size={size * 1.05} color={color} stroke={3} /> : null}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

const Chip: React.FC<{text: string; color: string; icon: P2IconName; on: number; sub?: string}> = ({text, color, icon, on, sub}) => {
	const longest = Math.max(...text.split(' ').map((w) => w.length));
	const fs = longest > 16 ? 22 : longest > 13 ? 24 : 27;
	return (
	<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 16, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.85)}`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', opacity: Math.min(1, on * 1.6), translate: `${(1 - on) * 40}px 0`}}>
		<P2Icon name={icon} size={34} color={color} stroke={2.8} />
		<div style={{display: 'flex', flexDirection: 'column'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: fs, lineHeight: 1.1, color: COLORS.text}}>{text}</span>
			{sub ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha(color, 0.95)}}>{sub}</span> : null}
		</div>
	</div>
	);
};

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to` = Wort-Cue), danach steht die Zahl (kein stehendes „0“). */
const Counter: React.FC<{value: number; prefix?: string; suffix?: string; from: number; to: number; size: number; color: string; start?: number}> = ({value, prefix = '', suffix = '', from, to, size, color, start}) => {
	const frame = useCurrentFrame();
	const s0 = start ?? Math.round(value * 0.55);
	const v = Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [s0, value], {...clamp, easing: EASE_OUT}) / 10) * 10;
	const shown = frame >= to ? value : v;
	return (
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 40px ${withAlpha(color, 0.35)}, 0 12px 30px rgba(0,0,0,0.85)`}}>
			{prefix}
			{formatDe(shown)}
			{suffix}
		</span>
	);
};

/** Isometrische Säule im Bildraum (gleiche Skala innerhalb einer Szene): Glas = Erwartung/Anmeldung, massiv = gemeldet. */
const IsoBar: React.FC<{x: number; bottom: number; w: number; h: number; color: string; glass?: boolean; d?: number; opacity?: number}> = ({x, bottom, w, h, color, glass = false, d = 34, opacity = 1}) => {
	const frame = useCurrentFrame();
	const dx = d * 0.85;
	const dy = d * 0.5;
	const top = bottom - h;
	const front = `${x},${bottom} ${x + w},${bottom} ${x + w},${top} ${x},${top}`;
	const side = `${x + w},${bottom} ${x + w + dx},${bottom - dy} ${x + w + dx},${top - dy} ${x + w},${top}`;
	const cap = `${x},${top} ${x + w},${top} ${x + w + dx},${top - dy} ${x + dx},${top - dy}`;
	const dash = glass ? {strokeDasharray: '8 6', strokeDashoffset: -frame * 0.6} : {};
	return (
		<g opacity={opacity}>
			<ellipse cx={x + w / 2 + dx / 2} cy={bottom + 6} rx={w * 0.85} ry={12} fill="rgba(0,0,0,0.45)" />
			<polygon points={side} fill={glass ? withAlpha(color, 0.08) : withAlpha(color, 0.62)} stroke={glass ? color : withAlpha('#FFFFFF', 0.2)} strokeWidth={glass ? 2.5 : 1.5} {...dash} />
			<polygon points={front} fill={glass ? withAlpha(color, 0.12) : color} stroke={glass ? color : withAlpha('#FFFFFF', 0.35)} strokeWidth={glass ? 3 : 1.5} {...dash} />
			<polygon points={cap} fill={glass ? withAlpha(color, 0.22) : withAlpha('#FFFFFF', 0.85)} stroke={glass ? color : withAlpha('#FFFFFF', 0.9)} strokeWidth={glass ? 3 : 1.5} {...dash} />
			{!glass ? <rect x={x} y={top} width={w} height={Math.min(h, 40)} fill="url(#bar-sheen)" /> : null}
		</g>
	);
};

const BarDefs: React.FC = () => (
	<defs>
		<linearGradient id="bar-sheen" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} />
			<stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
		</linearGradient>
	</defs>
);

/* ------------------------------------------------------------------ Deutschlandkarte: Kamera, Säulen, Beschriftungen */

export const MAP_ANCHOR: [number, number] = [540, 990];
const PERSPECTIVE = 1400;
export const DE_OVERVIEW: PlaneCamera = {x: 500, y: 690, zoom: 0.6, tilt: 44, rotate: -2};
/** Gemeinsame Skala aller Kartensäulen: SKALA_MAX (2.500, Leipzig erwartet) → 300 Ebenen-px, Basis 0. */
export const SAEULE_HOEHE = 300;

const stadtXY = (id: StadtId): [number, number] => {
	const s = stadt(id);
	return germanyGeo().project([s.lon, s.lat]);
};
const focusCam = (id: StadtId, zoom = 2.1, tilt = 52): PlaneCamera => {
	const [x, y] = stadtXY(id);
	return {x, y: y - 20, zoom, tilt, rotate: -4};
};

const MapBg: React.FC = () => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 52%, #252A70 0%, #111444 52%, #060920 100%)'}} />
		<Stars seed="st33" n={46} height={560} />
	</>
);

type ColState = {on?: number; grow?: number; focus?: number; vorab?: boolean};

/** Kartensäulen einer Stadt: Glas (vorab), massiv (gemeldet) bzw. Ring (keine Zahl); Frankfurt = Ring „strittig“. */
const saeulen = (ids: StadtId[], state: (id: StadtId) => ColState): MapColumn[] =>
	ids.flatMap((id) => {
		const s = stadt(id);
		const st = state(id);
		const [x, y] = stadtXY(id);
		const out: MapColumn[] = [];
		if (s.gemeldet.art === 'keine') {
			out.push({key: `${id}-ring`, x, y, kind: 'open', color: Z.offen, half: 9, on: st.on ?? 1, focus: st.focus ?? 0});
			return out;
		}
		if (s.vorab && (st.vorab ?? true)) out.push({key: `${id}-glas`, x, y, kind: 'glass', value: s.vorab.wert, color: Z.erw, half: 12, on: st.on ?? 1, grow: st.grow ?? 1});
		out.push({key: `${id}-ist`, x, y, kind: 'solid', value: s.gemeldet.wert, color: Z.ist, half: 7.5, on: st.on ?? 1, grow: st.grow ?? 1, focus: st.focus ?? 0});
		return out;
	});

/** Label-Versatz (eng beieinander liegende Städte). */
const SHIFT: Partial<Record<StadtId, [number, number]>> = {
	leipzig: [-20, 0],
	dresden: [60, 30],
	erfurt: [-56, 26],
	nuernberg: [44, 0],
	augsburg: [-70, 34],
	muenchen: [40, 40],
	hamburg: [-30, 0],
	schwerin: [70, -6],
	stuttgart: [-40, 10],
	koeln: [-10, 0],
	frankfurt: [-24, 18],
};

const MapLabel: React.FC<{s: Stadt; on: number; value?: boolean; focus?: number; small?: boolean}> = ({s, on, value = false, focus = 0, small = false}) => {
	const color = s.gemeldet.art === 'keine' ? Z.offen : focus > 0.5 ? Z.ist : '#E8ECFF';
	const [sx, sy] = SHIFT[s.id] ?? [0, 0];
	const val = s.gemeldet.art === 'zahl' ? anzeige(s.gemeldet) : s.id === 'frankfurt' ? 'STRITTIG' : 'KEINE ZAHL';
	const f = small ? 0.82 : 1;
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, translate: `${sx}px ${sy}px`, scale: String(0.7 + 0.3 * on + 0.12 * focus), transformOrigin: '50% 100%'}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: `${4 * f}px ${12 * f}px`, borderRadius: 10, background: 'rgba(8,10,28,0.92)', border: `${focus > 0.5 ? 3 : 2}px ${s.gemeldet.art === 'keine' ? 'dashed' : 'solid'} ${color}`, boxShadow: `0 8px 22px rgba(0,0,0,0.5), 0 0 ${14 * focus}px ${withAlpha(color, 0.6)}`}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21 * f, letterSpacing: 1, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{s.label}</span>
				{value ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: (s.gemeldet.art === 'zahl' ? 27 : 17) * f, lineHeight: 1.05, color, whiteSpace: 'nowrap'}}>{val}</span> : null}
			</div>
			<div style={{width: 2, height: 14, background: withAlpha(color, 0.7)}} />
		</div>
	);
};

/** Beschriftungen auf den Säulen (Billboards: Höhe = Säulenoberkante). */
const labels = (ids: StadtId[], st: (id: StadtId) => {on: number; value?: boolean; focus?: number; grow?: number; small?: boolean}): PlaneBillboard[] =>
	ids.map((id) => {
		const s = stadt(id);
		const [x, y] = stadtXY(id);
		const o = st(id);
		const h = s.gemeldet.art === 'zahl' ? Math.max(columnHeight(s.gemeldet.wert, SKALA_MAX, SAEULE_HOEHE), s.vorab && o.value !== false ? 0 : 0) * (o.grow ?? 1) : 0;
		return {key: `l-${id}`, x, y, z: h + 4, node: <MapLabel s={s} on={o.on} value={o.value} focus={o.focus} small={o.small} />};
	});

const DeutschlandWelt: React.FC<{cam: PlaneCamera; cols: MapColumn[]; marks: PlaneBillboard[]; borders?: number}> = ({cam, cols, marks, borders = 0.35}) => (
	<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
		<MapBg />
		<GermanyPlane camera={cam} anchor={MAP_ANCHOR} markers={[]} glow={1} stateBorders={borders} />
		<MapColumns camera={cam} anchor={MAP_ANCHOR} perspective={PERSPECTIVE} columns={cols} max={SKALA_MAX} height={SAEULE_HOEHE} />
		<GermanyBillboards cam={cam} marks={marks} />
	</AbsoluteFill>
);

/** Billboards über den Säulen (gleiche Projektion wie TiltedPlane, nach Tiefe sortiert). */
const GermanyBillboards: React.FC<{cam: PlaneCamera; marks: PlaneBillboard[]}> = ({cam, marks}) => {
	const placed = marks
		.map((b) => ({b, p: projectPlanePoint(cam, MAP_ANCHOR, PERSPECTIVE, b.x, b.y, b.z ?? 0)}))
		.filter(({p}) => p.z < PERSPECTIVE * 0.85)
		.sort((a, c) => a.p.z - c.p.z);
	return (
		<AbsoluteFill>
			{placed.map(({b, p}) => (
				<div key={b.key} style={{position: 'absolute', left: p.x, top: p.y, width: 0, height: 0}}>
					<div style={{position: 'absolute', left: 0, bottom: 0, translate: '-50% 0', scale: String(Math.min(1.15, Math.max(0.78, p.scale))), transformOrigin: '50% 100%'}}>{b.node}</div>
				</div>
			))}
		</AbsoluteFill>
	);
};

/** Legende der Kartensprache (immer Text + Form, nie nur Farbe). */
const Legende: React.FC<{top: number; on?: number}> = ({top, on = 1}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, display: 'flex', justifyContent: 'center', gap: 8, opacity: on}}>
		{[
			{t: 'GLAS = ERWARTET / ANGEMELDET', c: Z.erw, d: true},
			{t: 'MASSIV = GEMELDET', c: Z.ist, d: false},
			{t: 'RING = KEINE ZAHL', c: Z.offen, d: true},
		].map((x) => (
			<div key={x.t} style={{display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 12, background: Z.panel, border: `2px ${x.d ? 'dashed' : 'solid'} ${withAlpha(x.c, 0.9)}`}}>
				<div style={{width: 12, height: 16, borderRadius: 3, background: x.d ? 'transparent' : x.c, border: `2px ${x.d ? 'dashed' : 'solid'} ${x.c}`}} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 16, letterSpacing: 0.3, color: COLORS.text, whiteSpace: 'nowrap'}}>{x.t}</span>
			</div>
		))}
	</div>
);

/* ------------------------------------------------------------------ Stadt-Bühne: Kartenflug → Stadtansicht öffnet sich aus dem Marker */

const HOP = 18;
const REVEAL: [number, number] = [12, 28];

const StadtFlug: React.FC<{ziel: StadtId; von: PlaneCamera; tag: string; icon: P2IconName; pano: React.ReactNode; children: React.ReactNode; durationInFrames: number; done: StadtId[]}> = ({ziel, von, tag, icon, pano, children, durationInFrames, done}) => {
	const frame = useCurrentFrame();
	const endCam = focusCam(ziel);
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: von},
		{frame: 6, cam: {...DE_OVERVIEW, zoom: 0.8}},
		{frame: HOP, cam: endCam},
	], EASE_IN_OUT);
	const [mx, my] = stadtXY(ziel);
	const p = projectPlanePoint(endCam, MAP_ANCHOR, PERSPECTIVE, mx, my);
	const rv = interpolate(frame, REVEAL, [0, 1], {...clamp, easing: EASE_IN_OUT});
	const pull = interpolate(frame, [REVEAL[0], durationInFrames], [0, 1], clamp);
	const ids: StadtId[] = ['leipzig', 'hamburg', 'nuernberg', 'muenchen', 'augsburg', 'stuttgart', 'erfurt', 'schwerin', 'dresden', 'koeln', 'frankfurt'];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			{frame < REVEAL[1] + 2 ? (
				<DeutschlandWelt
					cam={cam}
					cols={saeulen(ids, (id) => ({on: id === ziel ? 1 : done.includes(id) ? 0.85 : 0.35, focus: id === ziel ? 1 : 0, vorab: id === ziel}))}
					marks={labels([ziel], () => ({on: 1, focus: 1}))}
				/>
			) : null}
			<AbsoluteFill style={{opacity: Math.min(1, rv * 1.5), scale: String(0.06 + 0.94 * rv), transformOrigin: `${p.x}px ${p.y}px`, borderRadius: (1 - rv) * 400, overflow: 'hidden'}}>
				<AbsoluteFill style={{background: COLORS.night}} />
				<div style={{position: 'absolute', left: 0, top: 150, width: 1080, scale: String(1.1 - 0.07 * pull), transformOrigin: '50% 60%'}}>{pano}</div>
				<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.9) 0%, rgba(4,6,20,0.3) 19%, rgba(4,6,20,0) 27%, rgba(4,6,20,0.05) 33%, rgba(4,6,20,0.6) 41%, rgba(4,6,20,0.93) 48%, rgba(4,6,20,0.97) 100%)'}} />
				<Illu top={366} left={LAYOUT.left} />
				{children}
			</AbsoluteFill>
			<SceneTag text={tag} color={Z.ist} icon={icon} />
			<Sfx name="map" variant="zoom" at={HOP - 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Titelbild */

/** Deutschland-Miniatur fürs Titelbild: Umriss + isometrische Balken (gleiche Skala, nur Polizeiangaben, Frankfurt/Köln/Dresden als Ring). */
const CoverMini: React.FC<{top: number; height: number}> = ({top, height}) => {
	const geo = germanyGeo();
	const sc = height / 1300;
	const w = 1000 * sc;
	const left = 540 - w / 2 - 150;
	const ids: StadtId[] = ['hamburg', 'schwerin', 'koeln', 'erfurt', 'leipzig', 'dresden', 'frankfurt', 'nuernberg', 'stuttgart', 'augsburg', 'muenchen'];
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<BarDefs />
			<g transform={`translate(${left} ${top}) scale(${sc})`}>
				<path d={geo.germany} fill="rgba(42,58,126,0.85)" stroke="#9CC2FF" strokeWidth={6} strokeLinejoin="round" />
			</g>
			{ids.map((id) => {
				const s = stadt(id);
				const [px, py] = geo.project([s.lon, s.lat]);
				const x = left + px * sc;
				const y = top + py * sc;
				if (s.gemeldet.art === 'keine') return <circle key={id} cx={x} cy={y} r={9} fill="none" stroke={Z.offen} strokeWidth={3} strokeDasharray="5 4" />;
				const h = (s.gemeldet.wert / SKALA_MAX) * (height * 0.36);
				return <IsoBar key={id} x={x - 7} bottom={y} w={14} h={Math.max(3, h)} color={Z.ist} d={12} />;
			})}
			<g>
				<rect x={left + w + 26} y={top + 40} width={250} height={150} rx={18} fill="rgba(8,12,32,0.92)" stroke={withAlpha(Z.offen, 0.9)} strokeWidth={3} />
				<text x={left + w + 151} y={top + 96} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={30} fill={Z.offen}>
					BUNDESWEIT:
				</text>
				<text x={left + w + 151} y={top + 140} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={24} fill={COLORS.text}>
					KEINE GESAMTZAHL
				</text>
				<text x={left + w + 151} y={top + 170} textAnchor="middle" fontFamily={FONTS.body} fontWeight={700} fontSize={20} fill={COLORS.textMuted}>
					nur Städte einzeln
				</text>
			</g>
		</svg>
	);
};

/**
 * Titelbild „GEN Z REGELT: WIE VIELE KAMEN WIRKLICH?“ – Frankfurter Skyline am Winterabend (Main-Altstadt-Welt), Datum „12. DEZEMBER · BUNDESWEIT“,
 * Deutschland-Miniatur mit Polizei-Säulen (gleiche Skala) + Hinweis „keine belastbare Gesamtzahl“. Keine Menschenmenge, keine Krawallbilder.
 */
export const BundesCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cam?: WorldCam}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cam = BUNDES_COVER_CAM}) => {
	const frame = useCurrentFrame();
	const L = BUNDES_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <MainWelt camera={cam} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.55 * text}) 0%, rgba(4,8,24,${0.4 * text}) 15%, rgba(4,8,24,${0.78 * text}) 24%, rgba(4,8,24,${0.74 * text}) 44%, rgba(4,8,24,${0.5 * text}) 48%, rgba(4,8,24,${0.45 * text}) 58%, rgba(4,8,24,${0.6 * text}) 66%, rgba(4,8,24,${0.5 * text}) 76%, rgba(4,8,24,${0.75 * text}) 92%, rgba(4,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.kickerTop, height: L.kickerBottom - L.kickerTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={`${COVER.kicker}:`} size={L.kickerSize} color={YELLOW} side={GOLD_SIDE} depth={9} glow={0.35} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={COVER.big[0]} size={L.heroSize} color="#FFFFFF" side={STEEL_SIDE} depth={12} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.line3Top + bob, height: L.line3Bottom - L.line3Top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={COVER.big[1]} size={L.line3Size} color={Z.ist} side={STEEL_SIDE} depth={10} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.dateTop, height: L.dateBottom - L.dateTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 32, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.blue}`}}>
						<P2Icon name="pin" size={32} color={Z.blue} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.datum}</span>
					</div>
				</div>
				<CoverMini top={L.viewTop} height={L.viewBottom - L.viewTop} />
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.sourceTop + bob * 0.5, height: L.sourceBottom - L.sourceTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 20, background: 'rgba(10,14,34,0.95)', border: `3px solid ${Z.ist}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
						<P2Icon name="doc" size={44} color={Z.ist} stroke={2.6} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.quelle.top}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: Z.ist, whiteSpace: 'nowrap'}}>{COVER.quelle.sub}</span>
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

/* ------------------------------------------------------------------ Szene 1: Titelbild → 3D-Kalender 12. → 13. Dezember über der Skyline */

const BLAETTER: KalenderBlatt[] = [
	{tag: '12', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SAMSTAG', zeile: 'BUNDESWEITER AKTIONSTAG', akzent: '#3E5BC8'},
	{tag: '13', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SONNTAG', zeile: 'ERSTE BILANZEN', akzent: '#2E9C7E'},
];

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 40);
	const a2 = cue(cues, 'a2', 110);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atKal = morphAt + 4;
	const atBund = wordFrame(cues, 'bundesweit', a1.from + 30) - 4;
	const atViele = Math.max(atKal + 24, wordFrame(cues, 'viele', a2.from + 4) - 6);
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: BUNDES_COVER_CAM},
			{frame: morphAt, cam: {...BUNDES_COVER_CAM, x: 790}},
			{frame: morphAt + 60, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 10, cam: MAIN_CAMS.hoch},
		],
		EASE_IN_OUT,
	);
	const kalOn = useSpring(atKal, 14, 150);
	const blatt = interpolate(frame, [atViele, atViele + 18], [0, 1], clamp);
	const dateOn = useSpring(atKal, 13, 170);
	const q = useSpring(atViele, 12, 170);
	const bund = useSpring(atBund, 14, 170);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const kalRot = interpolate(frame, [atKal, durationInFrames], [-22, -8], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.8) 0%, rgba(4,8,24,0.35) 24%, rgba(4,8,24,0.15) 45%, rgba(4,8,24,0.3) 66%, rgba(4,8,24,0.82) 100%)'}} />
			{frame < morphAt + 14 ? <BundesCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="1 · DER PROTESTTAG" color={Z.blue} icon="clock" />
					{/* Datum → Frage (Transformation am Wort „viele“) */}
					<div style={{position: 'absolute', left: 0, right: 0, top: 400, height: 220, perspective: 900}}>
						<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, dateOn * 1.6) * (1 - q), rotate: `x ${q * 70}deg`, transformOrigin: '50% 0%'}}>
							<RaumText text="12. DEZEMBER" size={104} color="#FFFFFF" side={STEEL_SIDE} depth={12} glow={0.3} />
							<div style={{marginTop: 8, opacity: bund}}>
								<Pill text="BUNDESWEIT · VIELE STÄDTE" color={Z.blue} icon="pin" size={26} />
							</div>
						</div>
						<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, q * 1.4), rotate: `x ${(1 - q) * -70}deg`, transformOrigin: '50% 100%'}}>
							<RaumText text="WIE VIELE" size={100} color="#FFFFFF" side={STEEL_SIDE} depth={11} glow={0.3} />
							<RaumText text="KAMEN WIRKLICH?" size={84} color={YELLOW} side={GOLD_SIDE} depth={10} glow={0.4} />
						</div>
					</div>
					<div style={{position: 'absolute', left: 540 - 280, top: 680, width: 560, height: 640, opacity: Math.min(1, kalOn * 1.5), translate: `0 ${(1 - kalOn) * 120}px`, scale: String(0.8)}}>
						<TagesKalender3D blaetter={BLAETTER} blatt={blatt} rotX={14} rotY={kalRot} on={kalOn} />
					</div>
					<Illu top={1280} left={LAYOUT.left} opacity={kalOn} />
				</>
			) : null}
			<Sfx name="whoosh" variant="short" at={morphAt + 6} />
			<Sfx name="news" variant="page" at={atViele + 4} />
			<Sfx name="news" variant="headline" at={atViele} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Deutschlandkarte – Städte leuchten auf, Säulen wachsen (ohne Zahlen) */

const ALLE: StadtId[] = ['hamburg', 'schwerin', 'koeln', 'erfurt', 'leipzig', 'dresden', 'frankfurt', 'nuernberg', 'stuttgart', 'augsburg', 'muenchen'];

export const UeberblickScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const atPol = wordFrame(cues, 'Polizei', b1.from + 20) - 4;
	const atUnt = wordFrame(cues, 'unterscheiden', atPol + 20) - 6;
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: {...DE_OVERVIEW, zoom: 0.5, tilt: 30, y: 640}},
		{frame: 40, cam: DE_OVERVIEW},
		{frame: durationInFrames, cam: {...DE_OVERVIEW, zoom: 0.66, rotate: -6}},
	], EASE_IN_OUT);
	const order = (id: StadtId) => ALLE.indexOf(id);
	const on = (id: StadtId) => interpolate(frame, [4 + order(id) * 3, 12 + order(id) * 3], [0, 1], clamp);
	const grow = interpolate(frame, [atUnt, atUnt + 26], [0.04, 1], {...clamp, easing: EASE_OUT});
	const head = useSpring(2, 13, 170);
	const legend = interpolate(frame, [atUnt + 10, atUnt + 22], [0, 1], clamp);
	const pol = useSpring(atPol, 13, 170);
	return (
		<AbsoluteFill>
			<DeutschlandWelt cam={cam} cols={saeulen(ALLE, (id) => ({on: on(id), grow, vorab: true}))} marks={labels(ALLE, (id) => ({on: on(id), grow, small: true}))} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.88) 0%, rgba(4,6,20,0.3) 26%, rgba(4,6,20,0) 36%, rgba(4,6,20,0) 74%, rgba(4,6,20,0.75) 100%)'}} />
			<SceneTag text="2 · STADT FÜR STADT" color={Z.ist} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 30}px`}}>
				<RaumText text="DEUTSCHLAND" size={78} color="#FFFFFF" side={STEEL_SIDE} depth={9} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', opacity: Math.min(1, pol * 1.6), translate: `0 ${(1 - pol) * 20}px`}}>
				<Pill text="ZAHLEN MEIST LAUT POLIZEI · VERSCHIEDENE ZEITPUNKTE" color={Z.ist} icon="shield" size={22} />
			</div>
			<Legende top={1206} on={legend} />
			<Sfx name="map" variant="marker" at={6} />
			<Sfx name="data" variant="rise" at={atUnt + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Vergleich ERWARTET/ANGEMELDET ⇄ GEMELDET (Stadtszenen, gleiche Skala) */

const Vergleich: React.FC<{s: Stadt; atVorab: number; atVorabWort: number; atIst: number; atIstWort: number; vorabLabel: string; istLabel: string; top: number; h: number; out?: number}> = ({s, atVorab, atVorabWort, atIst, atIstWort, vorabLabel, istLabel, top, h, out = 1}) => {
	const frame = useCurrentFrame();
	if (!s.vorab || s.gemeldet.art !== 'zahl') return null;
	const max = s.vorab.wert;
	const g1 = interpolate(frame, [atVorab, atVorabWort + 4], [0, 1], {...clamp, easing: EASE_OUT});
	const g2 = interpolate(frame, [atIst, atIstWort + 4], [0, 1], {...clamp, easing: EASE_OUT});
	const bottom = top + h;
	const x1 = 120;
	const x2 = 330;
	const w = 150;
	const hv = (s.vorab.wert / max) * (h - 90);
	const hi = (s.gemeldet.wert / max) * (h - 90);
	const pct = anteil(s);
	const pctOn = interpolate(frame, [atIstWort + 10, atIstWort + 22], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: out}}>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				<BarDefs />
				{[0.25, 0.5, 0.75, 1].map((k) => (
					<line key={k} x1={x1 - 30} x2={x2 + w + 60} y1={bottom - k * (h - 90)} y2={bottom - k * (h - 90)} stroke={withAlpha('#FFFFFF', 0.08)} strokeWidth={2} />
				))}
				<line x1={x1 - 40} x2={x2 + w + 70} y1={bottom} y2={bottom} stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={3} />
				{frame >= atVorab ? <IsoBar x={x1} bottom={bottom} w={w} h={Math.max(4, hv * g1)} color={Z.erw} glass /> : null}
				{frame >= atIst ? <IsoBar x={x2} bottom={bottom} w={w} h={Math.max(4, hi * g2)} color={Z.ist} /> : null}
				{frame >= atIst ? <line x1={x2 - 20} x2={x2 + w + 40} y1={bottom - hv} y2={bottom - hv} stroke={Z.erw} strokeWidth={2.5} strokeDasharray="8 7" opacity={0.8 * g2} /> : null}
			</svg>
			{frame >= atVorab ? (
				<div style={{position: 'absolute', left: x1 - 20, width: w + 60, top: bottom - hv * g1 - 112, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Counter value={s.vorab.wert} from={atVorab} to={atVorabWort} size={66} color={Z.erw} />
				</div>
			) : null}
			{frame >= atIst ? (
				<div style={{position: 'absolute', left: x2 - 20, width: w + 60, top: bottom - hi * g2 - 112, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Counter value={s.gemeldet.wert} from={atIst} to={atIstWort} size={66} color={Z.ist} />
				</div>
			) : null}
			<div style={{position: 'absolute', left: x1 - 30, width: w + 70, top: bottom + 16, textAlign: 'center', opacity: Math.min(1, g1 * 2)}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.erw, letterSpacing: 0.8}}>{vorabLabel}</div>
			</div>
			<div style={{position: 'absolute', left: x2 - 30, width: w + 70, top: bottom + 16, textAlign: 'center', opacity: Math.min(1, g2 * 2)}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.ist, letterSpacing: 0.8}}>{istLabel}</div>
			</div>
			{pct !== null ? (
				<div style={{position: 'absolute', left: x1 - 30, width: x2 + w - x1 + 100, top: top - 78, display: 'flex', justifyContent: 'center', opacity: pctOn, translate: `0 ${(1 - pctOn) * 16}px`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 12, background: Z.panel, border: `2px solid ${withAlpha(Z.gold, 0.9)}`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: Z.gold}}>≈ {pct} %</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>EIGENE RECHNUNG</span>
					</div>
				</div>
			) : null}
		</div>
	);
};

/* ------------------------------------------------------------------ Szene 3: Leipzig */

export const LeipzigScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const s = stadt('leipzig');
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', c1.to);
	const c3 = cue(cues, 'c3', c2.to);
	const c4 = cue(cues, 'c4', c3.to);
	const at2500 = wordFrame(cues, '2.500', c1.from + 30);
	const at2300 = wordFrame(cues, '2.300', c2.from + 30);
	const atFried = wordFrame(cues, 'friedlich', c3.from + 10) - 4;
	const atPyro = wordFrame(cues, 'Pyrotechnik', atFried + 20) - 4;
	const atVerm = wordFrame(cues, 'Vermummung', atPyro + 14) - 4;
	const atErm = wordFrame(cues, 'Ermittlungsverfahren', c4.from) - 4;
	const chips = [
		{t: 'FRIEDLICH', sub: 'laut Polizei', c: Z.ist, i: 'shield' as P2IconName, at: atFried},
		{t: 'VEREINZELT PYROTECHNIK', sub: 'Störungen laut Polizei', c: Z.offen, i: 'flare' as P2IconName, at: atPyro},
		{t: 'EINZELNE VERMUMMT', sub: 'laut Polizei', c: Z.offen, i: 'alert' as P2IconName, at: atVerm},
		{t: 'ERMITTLUNGSVERFAHREN', sub: 'eingeleitet – kein Urteil', c: Z.blue, i: 'doc' as P2IconName, at: atErm},
	];
	const andere = s.andere;
	return (
		<StadtFlug ziel="leipzig" von={DE_OVERVIEW} tag="3 · LEIPZIG" icon="pin" pano={<CityPanorama city="leipzig" accent={Z.ist} />} durationInFrames={durationInFrames} done={[]}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center'}}>
				<RaumText text="LEIPZIG" size={92} color="#FFFFFF" side={STEEL_SIDE} depth={11} />
			</div>
			<Vergleich s={s} atVorab={Math.max(REVEAL[1], c1.from + 6)} atVorabWort={at2500} atIst={c2.from} atIstWort={at2300} vorabLabel="ERWARTET" istLabel="BEIM START" top={760} h={420} />
			<div style={{position: 'absolute', left: 560, width: 370, top: 800, display: 'flex', flexDirection: 'column', gap: 12}}>
				{chips.map((x) => (frame >= x.at - 1 ? <Chip key={x.t} text={x.t} sub={x.sub} color={x.c} icon={x.i} on={interpolate(frame, [x.at, x.at + 10], [0, 1], {...clamp, easing: EASE_OUT})} /> : null))}
			</div>
			<div style={{position: 'absolute', left: 120, top: 1222, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>Polizei: erwartet (11.12.) · 18:25 Uhr gestartet (12.12.)</div>
			{andere ? (
				<In at={atErm + 6} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1262}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 12, background: Z.panel, border: `2px dashed ${withAlpha(Z.andere, 0.9)}`}}>
						<P2Icon name="users" size={26} color={Z.andere} />
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: COLORS.text}}>
							Am selben Tag: {andere.name} – {formatDe(andere.zahl.wert)} laut Polizei · andere Versammlung, nicht mitgezählt
						</span>
					</div>
				</In>
			) : null}
			<Sfx name="data" variant="number" at={at2500 + 2} volume={0.8} />
			<Sfx name="impact" variant="statistic" at={at2300 + 2} />
			<Sfx name="data" variant="click" at={atFried} volume={0.7} />
			<Sfx name="news" variant="document" at={atErm + 2} volume={0.7} />
		</StadtFlug>
	);
};

/* ------------------------------------------------------------------ Szene 4: Hamburg (angemeldet ⇄ laut Polizei, nach dem Ende, zwei getrennte Versammlungen) */

const PunktFeld: React.FC<{n: number; cols: number; size: number; gap: number; color: string; on: number; seed: number}> = ({n, cols, size, gap, color, on, seed}) => {
	const frame = useCurrentFrame();
	return (
		<svg width={cols * (size + gap)} height={Math.ceil(n / cols) * (size + gap)} style={{display: 'block', overflow: 'visible'}}>
			{new Array(n).fill(0).map((_, i) => {
				const r = Math.floor(i / cols);
				const c = i % cols;
				const appear = interpolate(on * n * 1.15 - i, [0, 1], [0, 1], clamp);
				return <circle key={i} cx={c * (size + gap) + size / 2} cy={r * (size + gap) + size / 2} r={(size / 2) * appear} fill={color} opacity={0.75 + 0.25 * Math.sin(frame / 9 + i * 0.7 + seed)} />;
			})}
		</svg>
	);
};

export const HamburgScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const s = stadt('hamburg');
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', d1.to);
	const d3 = cue(cues, 'd3', d2.to);
	const d4 = cue(cues, 'd4', d3.to);
	const d5 = cue(cues, 'd5', d4.to);
	const at2000 = wordFrame(cues, '2.000', d1.from + 20);
	const at1300 = wordFrame(cues, '1.300', d2.from + 20);
	const atEnde = d3.from - 4;
	const atBoell = wordFrame(cues, 'Böllerwürfen', d4.from + 4) - 4;
	const atKessel = wordFrame(cues, 'kesselte', atBoell + 14) - 4;
	const at25 = wordFrame(cues, '25.000', d5.from + 10) - 4;
	const atDazu = wordFrame(cues, 'dazu', at25 + 30) - 4;
	const phaseB = interpolate(frame, [atEnde, atEnde + 12], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const phaseC = interpolate(frame, [d5.from - 6, d5.from + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const andere = s.andere!;
	const gemeldet = s.gemeldet.art === 'zahl' ? s.gemeldet.wert : 0;
	const PRO_PUNKT = 100;
	const nGen = Math.round(gemeldet / PRO_PUNKT);
	const nAnd = Math.round(andere.zahl.wert / PRO_PUNKT);
	const cOn = interpolate(frame, [d5.from, at25 + 14], [0, 1], clamp);
	const genOn = interpolate(frame, [d5.from - 2, d5.from + 10], [0, 1], clamp);
	const rows = [
		{t: 'GUT 100 BLIEBEN AUF DER STRASSE', sub: 'teils vermummt – nach dem Ende', i: 'users' as P2IconName, at: atEnde + 6, c: Z.offen},
		{t: 'VEREINZELT BÖLLER', sub: 'und Gegenstände Richtung Polizei', i: 'flare' as P2IconName, at: atBoell, c: Z.offen},
		{t: 'KESSEL · PERSONALIEN', sub: 'danach Platzverweise', i: 'shield' as P2IconName, at: atKessel, c: Z.blue},
	];
	return (
		<StadtFlug ziel="hamburg" von={focusCam('leipzig', 1.1, 46)} tag="4 · HAMBURG" icon="pin" pano={<CityPanorama city="hamburg" accent={Z.ist} />} durationInFrames={durationInFrames} done={['leipzig']}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', opacity: 1 - phaseC}}>
				<RaumText text="HAMBURG" size={92} color="#FFFFFF" side={STEEL_SIDE} depth={11} />
			</div>
			{/* Phase A: angemeldet ⇄ laut Polizei; in Phase B klein nach links */}
			<div style={{position: 'absolute', inset: 0, opacity: 1 - phaseC, scale: String(1 - 0.38 * phaseB), transformOrigin: '60px 1180px'}}>
				<Vergleich s={s} atVorab={Math.max(REVEAL[1], d1.from + 4)} atVorabWort={at2000} atIst={d2.from} atIstWort={at1300} vorabLabel="ANGEMELDET" istLabel="LAUT POLIZEI" top={760} h={420} />
			</div>
			{phaseB > 0 && phaseC < 1 ? (
				<div style={{position: 'absolute', left: 400, width: 530, top: 800, display: 'flex', flexDirection: 'column', gap: 14, opacity: phaseB * (1 - phaseC)}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>NACH DEM ENDE</span>
						<span style={{padding: '3px 10px', borderRadius: 8, border: `2px solid ${Z.blue}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, color: Z.blue}}>LAUT DPA</span>
					</div>
					{rows.map((x) => (frame >= x.at - 1 ? <Chip key={x.t} text={x.t} sub={x.sub} color={x.c} icon={x.i} on={interpolate(frame, [x.at, x.at + 10], [0, 1], {...clamp, easing: EASE_OUT})} /> : null))}
				</div>
			) : null}
			{/* Phase C: zwei getrennte Versammlungen, gleiche Einheit (1 Punkt = 100 Personen laut Polizei) */}
			{phaseC > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: phaseC}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<RaumText text="ZWEI VERSAMMLUNGEN" size={62} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.gold, letterSpacing: 1.5}}>NICHT ADDIEREN · 1 PUNKT = 100 PERSONEN</span>
					</div>
					<div style={{position: 'absolute', left: 72, top: 590, width: 300, padding: 18, borderRadius: 22, background: Z.panel, border: `3px solid ${Z.ist}`, opacity: genOn}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: Z.ist}}>GEN Z REGELT</div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, color: COLORS.text, lineHeight: 1}}>{formatDe(gemeldet)}</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, marginBottom: 12}}>laut Polizei</div>
						<PunktFeld n={nGen} cols={10} size={18} gap={8} color={Z.ist} on={genOn} seed={1} />
					</div>
					<div style={{position: 'absolute', left: 386, top: 700, width: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: cOn}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, color: Z.gold}}>≠</span>
					</div>
					<div style={{position: 'absolute', left: 440, top: 590, width: 490, padding: 18, borderRadius: 22, background: Z.panel, border: `3px dashed ${Z.andere}`, opacity: cOn > 0 ? 1 : 0}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.andere, lineHeight: 1.15}}>DEMO GEGEN RECHTS</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>Bündnis „Zeit zum Handeln“</div>
						<div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
							<Counter value={andere.zahl.wert} prefix="≈ " from={d5.from} to={at25 + 4} size={60} color={COLORS.text} start={2000} />
						</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, marginBottom: 10}}>laut Polizei · gleiche Zeit, eigene Route</div>
						<PunktFeld n={nAnd} cols={22} size={13} gap={7} color={Z.andere} on={cOn} seed={2} />
					</div>
					<In at={atDazu} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1236, display: 'flex', justifyContent: 'center'}}>
						<Pill text="ANDERE VERSAMMLUNG – ZÄHLT NICHT ZU GEN Z" color={Z.andere} icon="alert" size={24} dashed />
					</In>
				</div>
			) : null}
			<Sfx name="data" variant="number" at={at2000 + 2} volume={0.7} />
			<Sfx name="data" variant="compare" at={at1300 + 2} />
			<Sfx name="news" variant="document" at={atEnde + 6} volume={0.7} />
			<Sfx name="whoosh" variant="sweep" at={d5.from} volume={0.7} />
			<Sfx name="reveal" variant="accent" at={atDazu} volume={0.75} />
		</StadtFlug>
	);
};

/* ------------------------------------------------------------------ Szene 5: Süden + weitere Städte (Karte mit Wahrzeichen) */

const WZ: Partial<Record<StadtId, WahrzeichenId>> = {nuernberg: 'nuernberg', muenchen: 'muenchen', augsburg: 'augsburg'};

export const SuedenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', e1.to);
	const e3 = cue(cues, 'e3', e2.to);
	const atNue = wordFrame(cues, 'Nürnberg', e1.from) - 6;
	const at750 = wordFrame(cues, '750', atNue + 20);
	const atMue = wordFrame(cues, 'München', at750 + 6) - 4;
	const at500 = wordFrame(cues, '500', atMue + 10);
	const atAug = wordFrame(cues, 'Augsburg', at500 + 6) - 4;
	const atStu = wordFrame(cues, 'Stuttgart', e2.from) - 6;
	const atErf = wordFrame(cues, 'Erfurt', atStu + 20) - 4;
	const atKoe = wordFrame(cues, 'Köln', e3.from) - 6;
	const atDre = wordFrame(cues, 'Dresden', atKoe + 8) - 4;
	const bayern: PlaneCamera = {x: 600, y: 1000, zoom: 1.45, tilt: 50, rotate: -4};
	const weit: PlaneCamera = {x: 480, y: 720, zoom: 0.7, tilt: 46, rotate: -3};
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: focusCam('hamburg', 1.1, 46)},
		{frame: 8, cam: {...DE_OVERVIEW, zoom: 0.8}},
		{frame: 20, cam: bayern},
		{frame: Math.max(24, atStu - 4), cam: {...bayern, zoom: 1.55}},
		{frame: Math.max(40, atStu + 14), cam: weit},
		{frame: durationInFrames, cam: {...weit, zoom: 0.73, rotate: -5}},
	], EASE_IN_OUT);
	const at: Record<string, number> = {nuernberg: atNue, muenchen: atMue, augsburg: atAug, stuttgart: atStu, erfurt: atErf, schwerin: atErf + 10, koeln: atKoe, dresden: atDre};
	const ids: StadtId[] = ['hamburg', 'leipzig', 'schwerin', 'koeln', 'erfurt', 'dresden', 'frankfurt', 'nuernberg', 'stuttgart', 'augsburg', 'muenchen'];
	const aktiv = (id: StadtId) => (at[id] !== undefined ? interpolate(frame, [at[id], at[id] + 10], [0, 1], clamp) : 0);
	const grow = (id: StadtId) => (at[id] !== undefined ? interpolate(frame, [at[id], at[id] + 18], [0, 1], {...clamp, easing: EASE_OUT}) : 1);
	const weitOn = interpolate(frame, [atStu, atStu + 14], [0, 1], clamp);
	const sichtbar = (id: StadtId) => (id === 'leipzig' || id === 'hamburg' ? 0.55 * weitOn : id === 'frankfurt' ? 0.4 * weitOn : aktiv(id));
	const wzMarks: PlaneBillboard[] = (Object.keys(WZ) as StadtId[]).map((id) => {
		const [x, y] = stadtXY(id);
		const shift: Record<string, [number, number]> = {nuernberg: [56, 16], muenchen: [60, 34], augsburg: [-110, 70], koeln: [-60, 30]};
		return {key: `wz-${id}`, x: x + shift[id][0], y: y + shift[id][1], z: 2, node: <Wahrzeichen id={WZ[id]!} color={id === 'koeln' ? Z.offen : Z.ist} size={0.62} opacity={aktiv(id) * (id === 'koeln' ? 0.75 : 1)} />};
	});
	const marks = [...wzMarks, ...labels(ids, (id) => ({on: sichtbar(id), value: at[id] !== undefined, grow: grow(id), focus: aktiv(id), small: true}))];
	const southOn = interpolate(frame, [atNue, atNue + 10], [0, 1], clamp) * interpolate(frame, [atStu, atStu + 10], [1, 0], clamp);
	const furtherOn = interpolate(frame, [atStu + 6, atStu + 16], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<DeutschlandWelt cam={cam} cols={saeulen(ids, (id) => ({on: sichtbar(id), grow: grow(id), focus: aktiv(id) * (frame < atStu || at[id] >= atStu ? 1 : 0.4), vorab: id !== 'leipzig' && id !== 'hamburg'}))} marks={marks} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.88) 0%, rgba(4,6,20,0.3) 24%, rgba(4,6,20,0) 34%, rgba(4,6,20,0) 76%, rgba(4,6,20,0.75) 100%)'}} />
			<SceneTag text="5 · WEITERE STÄDTE" color={Z.ist} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: southOn}}>
				<RaumText text="BAYERN" size={80} color="#FFFFFF" side={STEEL_SIDE} depth={9} />
				<span style={{marginTop: 4, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: Z.ist}}>LAUT POLIZEI · OHNE NENNENSWERTE STÖRUNGEN</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: furtherOn}}>
				<RaumText text="UND WEITERE" size={74} color="#FFFFFF" side={STEEL_SIDE} depth={9} />
				<span style={{marginTop: 4, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: Z.ist}}>ALLE ZAHLEN LAUT POLIZEI</span>
			</div>
			<In at={atStu + 8} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 520, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '6px 14px', borderRadius: 12, background: Z.panel, border: `2px solid ${withAlpha(Z.blue, 0.8)}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.text}}>Stuttgart: 2 vorläufige Festnahmen, beide wieder frei · Schwerin: ca. 90, friedlich</div>
			</In>
			<In at={atKoe} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 574, display: 'flex', justifyContent: 'center'}}>
				<Pill text="KÖLN · DRESDEN: KEINE BELEGTE ZAHL" color={Z.offen} icon="info" size={23} dashed />
			</In>
			<Illu top={358} left={LAYOUT.left} text="WAHRZEICHEN: ILLUSTRATION" opacity={Math.min(1, southOn + furtherOn)} />
			<Sfx name="map" variant="zoom" at={14} />
			<Sfx name="data" variant="number" at={at750 + 2} volume={0.8} />
			<Sfx name="map" variant="marker" at={atStu + 4} volume={0.8} />
			<Sfx name="data" variant="click" at={atKoe + 2} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Frankfurt – zwei Versammlungen, zwei Medienfassungen */

const FassungKarte: React.FC<{i: number; on: number}> = ({i, on}) => {
	const f = FRANKFURT.fassungen[i];
	const zeile = (ort: string, w: {wert: number; praefix: string; urheber: string}) => (
		<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{ort}</span>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>≈ {formatDe(w.wert)}</span>
		</div>
	);
	return (
		<div style={{width: 400, padding: '12px 16px', borderRadius: 20, background: Z.panel, border: `2.5px solid ${withAlpha(Z.blue, 0.85)}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 30}px`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6}}>
				<P2Icon name="doc" size={26} color={Z.blue} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: Z.blue}}>{f.name}</span>
			</div>
			{zeile('MESSE', f.werte.messe)}
			<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, color: COLORS.textMuted, marginTop: -2}}>{f.werte.messe.urheber}</div>
			{zeile('GALLUS', f.werte.gallus)}
			<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, color: COLORS.textMuted, marginTop: -2}}>{f.werte.gallus.urheber}</div>
		</div>
	);
};

export const FrankfurtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', f1.to);
	const f3 = cue(cues, 'f3', f2.to);
	const f4 = cue(cues, 'f4', f3.to);
	const at500 = wordFrame(cues, '500', f1.from + 14);
	const at300 = wordFrame(cues, '300', at500 + 10);
	const at60 = wordFrame(cues, '60', f2.from + 20) - 4;
	const atMehr = wordFrame(cues, 'mehrere', at60 + 10) - 4;
	const atHs = wordFrame(cues, 'hessenschau', f3.from + 20) - 6;
	const atTo = wordFrame(cues, 't-online', atHs + 10) - 6;
	const atWech = wordFrame(cues, 'wechselten', f4.from + 10) - 4;
	const atZus = wordFrame(cues, 'zusammenzählen', atWech + 10) - 4;
	const [mx, my] = stadtXY('frankfurt');
	const mapCam = interpolateCamera(frame, [
		{frame: 0, cam: {x: 470, y: 760, zoom: 0.82, tilt: 46, rotate: -5}},
		{frame: HOP, cam: {x: mx, y: my - 20, zoom: 2.2, tilt: 54, rotate: -4}},
	], EASE_IN_OUT);
	const p = projectPlanePoint({x: mx, y: my - 20, zoom: 2.2, tilt: 54, rotate: -4}, MAP_ANCHOR, PERSPECTIVE, mx, my);
	const rv = interpolate(frame, REVEAL, [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cam = interpolateWorldCam(frame, [{frame: REVEAL[0], cam: MAIN_CAMS.ost}, {frame: durationInFrames, cam: {...MAIN_CAMS.ost, x: 820, y: 60}}], EASE_IN_OUT);
	const g1 = interpolate(frame, [Math.max(REVEAL[1], f1.from), at500 + 4], [0, 1], {...clamp, easing: EASE_OUT});
	const g2 = interpolate(frame, [at500, at300 + 4], [0, 1], {...clamp, easing: EASE_OUT});
	const tok = interpolate(frame, [at60, at60 + 10], [0, 1], clamp);
	const tok2 = interpolate(frame, [atMehr, atMehr + 10], [0, 1], clamp);
	const hs = interpolate(frame, [atHs, atHs + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const to = interpolate(frame, [atTo, atTo + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const wech = interpolate(frame, [atWech, atWech + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const H = 300;
	const bottom = 900;
	const vers = FRANKFURT.versammlungen;
	const x1 = 100;
	const x2 = 700;
	const w = 150;
	const h1 = (vers[0].erwartet.wert / vers[0].erwartet.wert) * H;
	const h2 = (vers[1].erwartet.wert / vers[0].erwartet.wert) * H;
	const tokensUp = interpolate(frame, [atHs, atHs + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			{frame < REVEAL[1] + 2 ? (
				<DeutschlandWelt cam={mapCam} cols={saeulen(ALLE, (id) => ({on: id === 'frankfurt' ? 1 : 0.5, focus: id === 'frankfurt' ? 1 : 0}))} marks={labels(['frankfurt'], () => ({on: 1, focus: 1}))} />
			) : null}
			<AbsoluteFill style={{opacity: Math.min(1, rv * 1.5), scale: String(0.06 + 0.94 * rv), transformOrigin: `${p.x}px ${p.y}px`, borderRadius: (1 - rv) * 400, overflow: 'hidden'}}>
				<MainWelt camera={cam} t={frame + 400} />
				<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.3) 20%, rgba(4,8,24,0.18) 34%, rgba(4,8,24,0.35) 46%, rgba(4,8,24,0.78) 58%, rgba(4,8,24,0.93) 100%)'}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
					<RaumText text="FRANKFURT" size={86} color="#FFFFFF" side={STEEL_SIDE} depth={11} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 23, letterSpacing: 1.2, color: Z.erw}}>ZWEI VERSAMMLUNGEN · ERWARTET LAUT ORDNUNGSAMT</span>
				</div>
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<BarDefs />
					<line x1={90} x2={950} y1={bottom} y2={bottom} stroke={withAlpha('#FFFFFF', 0.45)} strokeWidth={3} />
					{g1 > 0 ? <IsoBar x={x1} bottom={bottom} w={w} h={Math.max(4, h1 * g1)} color={Z.erw} glass /> : null}
					{g2 > 0 ? <IsoBar x={x2} bottom={bottom} w={w} h={Math.max(4, h2 * g2)} color={Z.erw} glass /> : null}
					{/* Wechsel zwischen den Versammlungen (laut hessenschau) */}
					{wech > 0 ? (
						<path d={`M ${x1 + w + 34} ${bottom - 30} C ${x1 + w + 140} ${bottom - 110}, ${x2 - 110} ${bottom - 110}, ${x2 - 10} ${bottom - 30}`} fill="none" stroke={Z.gold} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-frame * 1.2} opacity={wech} pathLength={1} style={{strokeDasharray: `${wech} 1`}} />
					) : null}
				</svg>
				{g1 > 0 ? (
					<div style={{position: 'absolute', left: x1 - 30, width: w + 80, top: bottom - h1 * g1 - 96, textAlign: 'center'}}>
						<Counter value={vers[0].erwartet.wert} from={Math.max(REVEAL[1], f1.from)} to={at500} size={58} color={Z.erw} />
					</div>
				) : null}
				{g2 > 0 ? (
					<div style={{position: 'absolute', left: x2 - 30, width: w + 80, top: bottom - h2 * g2 - 96, textAlign: 'center'}}>
						<Counter value={vers[1].erwartet.wert} from={at500} to={at300} size={58} color={Z.erw} />
					</div>
				) : null}
				<div style={{position: 'absolute', left: x1 - 50, width: w + 120, top: bottom + 12, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: Z.erw, opacity: g1}}>{vers[0].ort}</div>
				<div style={{position: 'absolute', left: x2 - 50, width: w + 120, top: bottom + 12, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: Z.erw, opacity: g2}}>{vers[1].ort}</div>
				{/* Gemeldete Werte ohne feste Zuordnung: „≈ 60“ und „mehrere hundert“ schweben zwischen den Versammlungen */}
				<div style={{position: 'absolute', left: 290, width: 400, top: 556, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: Math.max(tok, tok2)}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, letterSpacing: 1, color: Z.ist, opacity: tok}}>BERICHTET</span>
					<div style={{opacity: tok, scale: String(0.8 + 0.2 * tok), padding: '6px 18px', borderRadius: 16, background: Z.panel, border: `3px solid ${Z.ist}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>≈ {FRANKFURT.gemeinsam.klein}</div>
					<div style={{opacity: tok2, scale: String(0.8 + 0.2 * tok2), padding: '8px 18px', borderRadius: 16, background: Z.panel, border: `3px solid ${Z.ist}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{FRANKFURT.gemeinsam.gross}</div>
					<div style={{opacity: tok2 * (1 - 0.5 * tokensUp), padding: '4px 14px', borderRadius: 14, border: `3px dashed ${Z.offen}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: Z.offen, whiteSpace: 'nowrap'}}>WELCHE ZAHL WOHIN?</div>
				</div>
				<div style={{position: 'absolute', left: 64, top: 980, display: 'flex', gap: 46}}>
					<FassungKarte i={0} on={hs} />
					<FassungKarte i={1} on={to} />
				</div>
				<In at={atTo + 10} dy={10} style={{left: 0, right: 150, top: 1206, display: 'flex', justifyContent: 'center'}}>
					<Pill text="ZUORDNUNG WIDERSPRÜCHLICH" color={Z.offen} icon="alert" size={22} dashed />
				</In>
				<In at={atZus} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1262, display: 'flex', justifyContent: 'center'}}>
					<Pill text="TEILNEHMENDE WECHSELTEN · KEINE SUMME" color={Z.gold} icon="route" size={23} />
				</In>
				<Illu top={366} left={LAYOUT.left} text="SKYLINE: ILLUSTRATION" />
			</AbsoluteFill>
			<SceneTag text="6 · FRANKFURT" color={Z.ist} icon="pin" />
			<Sfx name="map" variant="zoom" at={HOP - 4} />
			<Sfx name="data" variant="number" at={at500 + 2} volume={0.7} />
			<Sfx name="data" variant="compare" at={atHs + 4} />
			<Sfx name="data" variant="click" at={atWech + 2} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Deutschland-Übersicht – keine belastbare Gesamtzahl (= Infografik) */

export const UebersichtKarte: React.FC<{start?: number; still?: boolean}> = ({start = 0, still = false}) => {
	const frame = useCurrentFrame() - start;
	const cam = still ? {...DE_OVERVIEW, zoom: 0.64, y: 700} : interpolateCamera(frame, [
		{frame: 0, cam: {x: 470, y: 760, zoom: 0.9, tilt: 48, rotate: -6}},
		{frame: 22, cam: {...DE_OVERVIEW, zoom: 0.64, y: 700}},
		{frame: 400, cam: {...DE_OVERVIEW, zoom: 0.66, y: 700, rotate: -4}},
	], EASE_IN_OUT);
	const on = (i: number) => (still ? 1 : interpolate(frame, [4 + i * 2, 12 + i * 2], [0, 1], clamp));
	return (
		<DeutschlandWelt
			cam={cam}
			cols={saeulen(ALLE, (id) => ({on: on(ALLE.indexOf(id)), vorab: true}))}
			marks={labels(ALLE, (id) => ({on: on(ALLE.indexOf(id)), value: true, small: true}))}
		/>
	);
};

export const FazitScene: React.FC<SceneProps> = ({cues}) => {
	const g1 = cue(cues, 'g1', 0);
	const g2 = cue(cues, 'g2', g1.to);
	const atGes = wordFrame(cues, 'Gesamtzahl', g1.from + 20) - 6;
	const atPm = wordFrame(cues, 'Polizeimeldung', g2.from + 4) - 4;
	const head = useSpring(Math.max(4, g1.from - 2), 13, 170);
	const stamp = useSpring(atGes, 11, 190);
	return (
		<AbsoluteFill>
			<UebersichtKarte />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.9) 0%, rgba(4,6,20,0.55) 24%, rgba(4,6,20,0) 36%, rgba(4,6,20,0) 76%, rgba(4,6,20,0.8) 100%)'}} />
			<SceneTag text="7 · DIE ÜBERSICHT" color={Z.ist} icon="info" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 30}px`}}>
				<RaumText text="KEINE BELASTBARE" size={62} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
				<div style={{scale: String(0.7 + 0.3 * stamp), opacity: Math.min(1, stamp * 1.5)}}>
					<RaumText text="GESAMTZAHL" size={92} color={Z.offen} side={GOLD_SIDE} depth={11} glow={0.35} />
				</div>
				<span style={{marginTop: 2, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: COLORS.textMuted}}>{BUNDESWEIT.hinweis.toUpperCase()}</span>
			</div>
			<Legende top={1206} />
			<In at={atPm} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1262, display: 'flex', justifyContent: 'center'}}>
				<Pill text="FRANKFURT: POLIZEIMELDUNG STEHT NOCH AUS" color={Z.offen} icon="doc" size={23} dashed />
			</In>
			<Sfx name="reveal" variant="accent" at={atGes} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atNach = Math.max(2, wordFrame(cues, 'Nachrichten', c.from + 10) - 8);
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: MAIN_CAMS.weit}, {frame: durationInFrames, cam: {...MAIN_CAMS.weit, x: 1060, y: 80}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 900} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.4) 24%, rgba(4,8,24,0.55) 45%, rgba(4,8,24,0.6) 75%, rgba(4,8,24,0.88) 100%)'}} />
			<div style={{position: 'absolute', left: 64, width: 866, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={220} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? '#3DDC84' : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Infografik „Gen Z regelt am 12. Dezember – die Städte“ (ein Bild, gleiche Daten) */

/** Frankfurt-Zeile der Infografik – aus FRANKFURT (beide Medienfassungen, keine Summe). */
const FRANKFURT_ZEILE = (() => {
	const [m, g] = FRANKFURT.versammlungen;
	const mit = (x: {urheber: string}) => (x.urheber.startsWith('laut') ? ` (${x.urheber})` : '');
	const f = FRANKFURT.fassungen.map((x) => `${x.name}: Messe ${anzeige(x.werte.messe)}${mit(x.werte.messe)}, Gallus ${anzeige(x.werte.gallus)}${mit(x.werte.gallus)}`);
	return `Frankfurt – erwartet ${formatDe(m.erwartet.wert)} (Messe) und ${formatDe(g.erwartet.wert)} (Gallus) laut Ordnungsamt · ${f.join(' · ')} – Zuordnung widersprüchlich, keine Summe`;
})();

export const BundesInfografik: React.FC = () => {
	const zeilen = STAEDTE.filter((s) => s.id !== 'frankfurt');
	return (
		<AbsoluteFill style={{backgroundColor: '#080C1F', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: -60, width: 1080, height: 1920}}>
				<UebersichtKarte still />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.96) 0%, rgba(4,8,24,0.8) 14%, rgba(4,8,24,0.1) 24%, rgba(4,8,24,0.05) 56%, rgba(4,8,24,0.9) 64%, rgba(4,8,24,0.97) 72%)'}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 140, display: 'flex', flexDirection: 'column', gap: 8}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 2, color: Z.blue}}>FRANKFURTREDNEWS · {DATEN.veranstaltungKurz}</span>
				<RaumText text="GEN Z REGELT – DIE STÄDTE" size={58} color={YELLOW} side={GOLD_SIDE} depth={8} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.offen}}>{BUNDESWEIT.text}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: COLORS.textMuted}}>{STAND.label} · {BUNDESWEIT.hinweis}</span>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: 952, top: 1270, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 18, rowGap: 6}}>
				{zeilen.map((s) => (
					<div key={s.id} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, padding: '4px 10px', borderRadius: 10, background: 'rgba(10,14,34,0.85)', border: `1.5px ${s.gemeldet.art === 'keine' ? 'dashed' : 'solid'} ${withAlpha(s.gemeldet.art === 'keine' ? Z.offen : Z.ist, 0.7)}`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: COLORS.text}}>{s.name}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: s.gemeldet.art === 'keine' ? Z.offen : Z.ist, whiteSpace: 'nowrap'}}>
							{s.gemeldet.art === 'zahl' ? anzeige(s.gemeldet) : 'keine Zahl'}
							{s.vorab ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, color: Z.erw}}>{` (${s.vorab.art} ${formatDe(s.vorab.wert)})`}</span> : null}
						</span>
					</div>
				))}
				<div style={{gridColumn: '1 / span 2', padding: '6px 10px', borderRadius: 10, background: 'rgba(10,14,34,0.85)', border: `1.5px dashed ${withAlpha(Z.offen, 0.8)}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, lineHeight: 1.3, color: COLORS.text}}>
					{FRANKFURT_ZEILE}
				</div>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1660, display: 'flex', flexDirection: 'column', gap: 8}}>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, lineHeight: 1.3, color: COLORS.textMuted}}>
					Gemeldet = Polizeiangabe (Leipzig: beim Start) · nicht addiert · andere Versammlungen (Hamburg ≈ 25.000, Leipzig 4.500 gegen rechts) nicht enthalten · Karte und Säulen: Illustration, gleiche Skala
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
					<BrandLogo size={44} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
