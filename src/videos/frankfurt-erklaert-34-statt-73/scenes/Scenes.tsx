import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {FrankfurtSkyline} from '../../../components/backgrounds/FrankfurtSkyline';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {MiniGermany} from '../../frankfurt-erklaert-eine-woche-danach/visuals/Investigation';
import {CalendarBlock, P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {germanyGeo, GermanyPlane} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {AUSBLICK, COVER, FRANKFURT, type InfoKind, KIND_LABEL, ORGA, OUTRO, STAND, VERGLEICH, ZUSAGEN} from '../content';
import {STAEDTE_COVER_LAYOUT} from '../cover-layout';
import {CITIES, cityById, type CityStatus, HISTORY, LEAD_ORDER, type MapCity, N_BEFORE, N_DIFF, N_NOW, PLEDGES, STATE_BEFORE, STATE_NOW} from '../data/staedte';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
/** Orange = von der Initiative hauptverantwortlich betreut (wie die Kartenlegende der Website), Weiß = angeschlossen. */
const ORANGE = '#FF9F43';
const WHITE = '#EEF1FF';
const GREY = '#7C86B2';
/** Offene Fragen: dezentes Bernstein mit „?“ – kein Rot, kein Alarm. */
const AMBER = '#FFC857';
const CYAN = '#7FD6FF';
const GREEN = '#3DDC97';
const NEWS = 'news' as const;

const KIND_COLOR: Record<InfoKind, string> = {website: '#DCE3FF', veranstalter: ORANGE, eigen: CYAN, offen: AMBER};
const KIND_ICON: Record<InfoKind, P2IconName> = {website: 'doc', veranstalter: 'megaphone', eigen: 'line', offen: 'info'};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#20) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName; showFrom?: number}> = ({text, color, icon, showFrom}) => <TopTag text={text} color={color} showFrom={showFrom} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

/** Kategorie-Chip (bestätigte Webseitenangabe, Veranstalterangabe, eigene Rechnung, offene Frage). */
const KindChip: React.FC<{kind: InfoKind; text?: string; size?: number}> = ({kind, text, size = 21}) => {
	const c = KIND_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(8,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KIND_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.2, color: c, whiteSpace: 'nowrap'}}>{text ?? KIND_LABEL[kind]}</span>
		</div>
	);
};

const QMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = AMBER}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.66, color, lineHeight: 1, flexShrink: 0}}>?</div>
);

const Check: React.FC<{size?: number}> = ({size = 30}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(GREEN, 0.18), border: `2.5px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		<P2Icon name="check" size={size * 0.72} color={GREEN} stroke={3.2} />
	</div>
);

const Pill: React.FC<{text: string; color: string; icon?: P2IconName; size?: number; solid?: boolean}> = ({text, color, icon, size = 28, solid = false}) => (
	<div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.26}px ${size * 0.6}px`, borderRadius: size * 0.6, background: solid ? color : 'rgba(8,10,28,0.94)', border: `3px solid ${color}`, boxShadow: '0 10px 26px rgba(0,0,0,0.45)'}}>
		{icon ? <P2Icon name={icon} size={size * 1.05} color={solid ? ACCENT.ink : color} stroke={3} /> : null}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.8, color: solid ? ACCENT.ink : COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

/** Räumliche Zahl: gestapelte Schatten als Extrusion, weiche Lichtkante, Schlagschatten. */
const Extruded: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number}> = ({text, size, color, side = '#6B4E00', depth = 10, glow = 0.35}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.7), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>
			{text}
		</span>
	);
};

const fmt = (n: number) => Math.round(n).toLocaleString('de-DE');

/* ------------------------------------------------------------------ Deutschlandkarte (GermanyPlane aus #07/#20 + Bundesländer) */

const geoXY = (c: MapCity) => germanyGeo().project([c.lon, c.lat]);
export const MAP_ANCHOR: [number, number] = [540, 1010];
export const DE_OVERVIEW: PlaneCamera = {x: 500, y: 680, zoom: 0.66, tilt: 42, rotate: -2};
const PERSPECTIVE = 1400;
/** Beschriftungs-Versatz der vier hauptverantwortlich betreuten Städte. */
const LEAD_SHIFT: Record<string, number> = {berlin: 26, frankfurt: -34, muenchen: 20, koeln: -36};
const LEAD_LABEL: Record<string, string> = {berlin: 'BERLIN', frankfurt: 'FRANKFURT', muenchen: 'MÜNCHEN', koeln: 'KÖLN'};

type DotState = {on: number; removed: number; lead: number; size?: number; label?: number; pulse?: number};

/** Stadtpunkt: weiß (angeschlossen), orange (hauptverantwortlich), grauer leerer Ring (nicht mehr aufgeführt – keine Absage-Markierung). */
const CityDot: React.FC<{c: MapCity; s: DotState}> = ({c, s}) => {
	const frame = useCurrentFrame();
	const isLead = c.status === 'lead';
	const lead = isLead ? s.lead : 0;
	const rem = c.status === 'removed' ? s.removed : 0;
	const base = (s.size ?? 13) * (1 + 0.55 * lead);
	const fillColor = lead > 0.5 ? ORANGE : WHITE;
	const pulse = (s.pulse ?? 0) * (0.5 + 0.5 * Math.sin(frame / 4));
	const label = isLead ? (s.label ?? 0) : 0;
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s.on * (1 - 0.45 * rem), scale: String(0.5 + 0.5 * s.on), transformOrigin: '50% 100%'}}>
			{label > 0 ? (
				<>
					<div style={{translate: `${LEAD_SHIFT[c.id] ?? 0}px 0`, padding: '4px 12px', borderRadius: 10, background: 'rgba(8,10,28,0.94)', border: `3px solid ${ORANGE}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 1.2, color: '#FFFFFF', whiteSpace: 'nowrap', opacity: label, scale: String(0.8 + 0.2 * label), boxShadow: `0 8px 22px rgba(0,0,0,0.5), 0 0 18px ${withAlpha(ORANGE, 0.45)}`}}>{LEAD_LABEL[c.id]}</div>
					<div style={{width: 3, height: 30 * label, background: `linear-gradient(${ORANGE}, ${withAlpha(ORANGE, 0.1)})`}} />
				</>
			) : null}
			<div
				style={{
					width: base,
					height: base,
					marginTop: -base / 2,
					borderRadius: base,
					boxSizing: 'border-box',
					background: rem > 0.5 ? 'transparent' : fillColor,
					border: rem > 0.5 ? `2.5px solid ${GREY}` : `2px solid ${lead > 0.5 ? '#FFFFFF' : withAlpha('#FFFFFF', 0.9)}`,
					boxShadow: rem > 0.5 ? 'none' : `0 0 ${10 + 14 * lead + 16 * pulse}px ${withAlpha(fillColor, 0.85)}`,
				}}
			/>
		</div>
	);
};

const markers = (state: (c: MapCity, i: number) => DotState): PlaneBillboard[] =>
	CITIES.map((c, i) => {
		const [x, y] = geoXY(c);
		return {key: `m-${c.id}`, x, y, z: c.status === 'lead' ? 6 : 3, node: <CityDot c={c} s={state(c, i)} />};
	});

/** Reihenfolge Nord → Süd für Wellen-Animationen (deterministisch aus der Geografie). */
const WAVE = (() => {
	const order = [...CITIES].sort((a, b) => b.lat - a.lat).map((c) => c.id);
	return Object.fromEntries(order.map((id, i) => [id, i / Math.max(1, order.length - 1)])) as Record<string, number>;
})();

/** Verbindungslinien der vier hauptverantwortlich betreuten Städte (flach auf der Karte). */
const LeadLinks: React.FC<{draw: number}> = ({draw}) => {
	const pts = ['berlin', 'muenchen', 'frankfurt', 'koeln', 'berlin'].map((id) => geoXY(cityById(id)));
	const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
	if (draw <= 0) return null;
	return (
		<g>
			<path d={d} fill="none" stroke={ORANGE} strokeOpacity={0.3} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
			<path d={d} fill="none" stroke={ORANGE} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
		</g>
	);
};

const MapBg: React.FC = () => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 50%, #252A70 0%, #111444 52%, #060920 100%)'}} />
		<Stars seed="st22" n={40} height={520} />
	</>
);

/** Karte mit Zustandsfunktion für alle 73 Punkte. */
const DeMap: React.FC<{cam: PlaneCamera; anchor?: [number, number]; state: (c: MapCity, i: number) => DotState; links?: number; borders?: number}> = ({cam, anchor = MAP_ANCHOR, state, links = 0, borders = 0.32}) => (
	<GermanyPlane camera={cam} anchor={anchor} markers={markers(state)} glow={1} stateBorders={borders} overlay={<LeadLinks draw={links} />} />
);

/* ------------------------------------------------------------------ Visualisierter Webseitenstand (Browserfenster, keine Bildschirmaufnahme) */

const WebWindow: React.FC<{width: number; children: React.ReactNode; ry?: number; rx?: number; glow?: number}> = ({width, children, ry = 0, rx = 0, glow = 0}) => (
	<div style={{width, transform: `perspective(1600px) rotateY(${ry}deg) rotateX(${rx}deg)`, transformOrigin: '50% 50%'}}>
		<div style={{borderRadius: 26, overflow: 'hidden', background: 'linear-gradient(165deg, #1A2156 0%, #0E1236 70%)', border: `2px solid ${withAlpha('#B9C6FF', 0.35)}`, boxShadow: `0 40px 90px rgba(0,0,0,0.7), 0 0 ${40 * glow}px ${withAlpha(YELLOW, 0.35 * glow)}, inset 0 1px 0 rgba(255,255,255,0.18)`}}>
			<div style={{height: 58, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', background: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.12)'}}>
				{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
					<div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c, opacity: 0.85}} />
				))}
				<div style={{marginLeft: 14, flex: 1, height: 34, borderRadius: 17, background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px'}}>
					<P2Icon name="doc" size={20} color={COLORS.textMuted} />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, letterSpacing: 1, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>WEBSITE · GEN Z REGELT</span>
				</div>
			</div>
			{children}
		</div>
	</div>
);

/* ------------------------------------------------------------------ Titelbild + Szene 1: Einstieg */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker, Schlagzeile „NUR NOCH 34 STÄDTE?“, räumliche Zahlen „73 → 34“
 * über der 2,5D-Deutschlandkarte (34 Punkte, 39 graue Ringe), Plakette „LAUT WEBSITE · 26.11. → 30.11.“, Logo + Account; im PNG zusätzlich
 * die Themenzeile. `morph` blendet die Texte aus und fährt die Karte in die Übersicht.
 */
export const StaedteCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = STAEDTE_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const coverCam: PlaneCamera = {x: 500, y: 700, zoom: 0.5, tilt: 54, rotate: -2 + Math.sin(frame / 40)};
	const cam = interpolateCamera(m * 100, [
		{frame: 0, cam: coverCam},
		{frame: 100, cam: DE_OVERVIEW},
	], (t) => t);
	const anchor: [number, number] = [540, 1090 - 80 * m];
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MapBg />
			<DeMap cam={cam} anchor={anchor} state={() => ({on: 1, removed: 1, lead: 1, size: 12})} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${0.5 * text}) 0%, rgba(4,6,20,${0.2 * text}) 15%, rgba(4,6,20,${0.78 * text}) 26%, rgba(4,6,20,${0.86 * text}) 41%, rgba(4,6,20,${0.45 * text}) 50%, rgba(4,6,20,${0.35 * text}) 58%, rgba(4,6,20,${0.6 * text}) 66%, rgba(4,6,20,${0.82 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.1, letterSpacing: 1, color: ORANGE, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.bigTop + bob, height: L.bigBottom - L.bigTop, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.02, letterSpacing: -1.5, color: COLORS.text, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					{COVER.big[0]}
					<br />
					{COVER.big[1]}
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.numTop, height: L.numBottom - L.numTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30}}>
					<div style={{opacity: 0.85}}>
						<Extruded text={String(N_BEFORE)} size={L.numSize * 0.82} color="#AEB8E6" side="#2C3470" glow={0.15} />
					</div>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 96, color: YELLOW, textShadow: '0 8px 30px rgba(0,0,0,0.8)'}}>→</span>
					<Extruded text={String(N_NOW)} size={L.numSize} color={YELLOW} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`}}>
						<P2Icon name="doc" size={30} color={YELLOW} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="pin" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/**
 * Einstieg: Titelbild → Karte mit allen 73 Punkten (Welle Nord → Süd) und räumliches Browserfenster „26. NOVEMBER 2026 · 73 STÄDTE“
 * → Datumswechsel auf 30. November, Zahl läuft 73 → 34, 39 Punkte werden zu grauen Ringen → „34“ kurz im Vordergrund.
 */
export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 40);
	const e2 = cue(cues, 'e2', e1.to);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 14], [0, 1], clamp);
	const meta = interpolate(frame, [e1.from - 10, e1.from], [1, 0], clamp);
	const after = frame >= morphAt + 10;
	const winAt = morphAt + 8;
	const at73 = Math.max(winAt + 16, wordFrame(cues, '73', e1.from + 70));
	const atJetzt = Math.max(at73 + 8, wordFrame(cues, 'Jetzt', e2.from));
	const at34 = Math.max(atJetzt + 10, wordFrame(cues, '34', e2.from + 26));
	const win = useSpring(winAt, 15, 120);
	const wave = interpolate(frame, [winAt, at73], [0, 1], clamp);
	const flip = interpolate(frame, [atJetzt - 2, atJetzt + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const numT = interpolate(frame, [atJetzt + 2, at34], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const value = frame < atJetzt ? interpolate(frame, [winAt + 6, at73], [0, N_BEFORE], {...clamp, easing: EASE_OUT}) : N_BEFORE - N_DIFF * numT;
	const pop = useSpring(at34, 10, 160);
	const front = frame >= at34 ? Math.min(1, pop) * interpolate(frame, [at34 + 26, at34 + 44], [1, 0.55], clamp) : 0;
	const camT = interpolate(frame, [morphAt, durationInFrames], [0, 1], clamp);
	const cam: PlaneCamera = {...DE_OVERVIEW, zoom: DE_OVERVIEW.zoom * (1 + 0.05 * camT), rotate: -2 + 2 * camT, y: DE_OVERVIEW.y + 10};
	const dateFlipA = Math.min(1, flip * 2);
	const dateFlipB = Math.max(0, flip * 2 - 1);
	const ry = interpolate(win, [0, 1], [34, -7]) + Math.sin(frame / 34) * 2.5 + 7 * front;
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<MapBg />
					<DeMap cam={cam} state={(c) => ({on: interpolate(wave, [WAVE[c.id] * 0.85, WAVE[c.id] * 0.85 + 0.15], [0, 1], clamp), removed: numT, lead: 1, size: 12, pulse: c.status === 'removed' ? numT * (1 - numT) * 4 : 0})} />
					<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.88) 0%, rgba(4,6,20,0.35) 26%, rgba(4,6,20,0.25) 55%, rgba(4,6,20,0.65) 100%)'}} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 16 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 10, morphAt + 16], [1, 0], clamp) : 1}}>
					<StaedteCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="WEBSEITENSTAND" color={YELLOW} icon="doc" />
					<In at={winAt} dy={-14} style={{left: 0, right: 0, top: 378, display: 'flex', justifyContent: 'center'}}>
						<KindChip kind="website" text="VISUALISIERTER WEBSEITENSTAND" size={22} />
					</In>
					<div style={{position: 'absolute', left: 150, top: 440, opacity: Math.min(1, win * 1.6), translate: `0 ${(1 - win) * 80}px`, scale: String(0.86 + 0.14 * win + 0.04 * front)}}>
						<WebWindow width={780} ry={ry} rx={6 - 6 * front} glow={front}>
							<div style={{height: 470, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 30, boxSizing: 'border-box'}}>
								<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, letterSpacing: 2, color: COLORS.textMuted}}>PROTESTTAG · SAMSTAG, 12. DEZEMBER</div>
								<div style={{position: 'relative', height: 62, marginTop: 14, width: 560, perspective: 600}}>
									<div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: 1 - dateFlipA, transform: `rotateX(${dateFlipA * 90}deg)`, transformOrigin: '50% 100%'}}>
										<Pill text={STATE_BEFORE.date} color="#AEB8E6" icon="clock" size={28} />
									</div>
									<div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: dateFlipB, transform: `rotateX(${(1 - dateFlipB) * -90}deg)`, transformOrigin: '50% 0%'}}>
										<Pill text={STATE_NOW.date} color={YELLOW} icon="clock" size={28} />
									</div>
								</div>
								<div style={{marginTop: 26, scale: String(1 + 0.16 * front)}}>
									<Extruded text={String(Math.round(value))} size={210} color={frame >= atJetzt + 4 ? YELLOW : '#E3E8FF'} side={frame >= atJetzt + 4 ? '#6B4E00' : '#2C3470'} glow={0.25 + 0.35 * front} />
								</div>
								<div style={{marginTop: 18, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, letterSpacing: 6, color: COLORS.text}}>STÄDTE</div>
							</div>
						</WebWindow>
					</div>
					<In at={at34 + 4} dy={20} style={{left: 0, right: 0, top: 1046, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
							<KindChip kind="website" text={`LAUT WEBSITE · ABRUF 30.11., 14:59 UHR`} size={22} />
						</div>
					</In>
					<In at={atJetzt + 6} dy={16} style={{left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '8px 20px', borderRadius: 14, background: 'rgba(8,10,28,0.88)'}}>
							<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.text}}>
								<span style={{width: 16, height: 16, borderRadius: 8, background: WHITE, boxShadow: `0 0 10px ${WHITE}`}} />
								{VERGLEICH.legendListed}
							</span>
							<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>
								<span style={{width: 16, height: 16, borderRadius: 8, border: `2.5px solid ${GREY}`, boxSizing: 'border-box'}} />
								{VERGLEICH.legendRemoved}
							</span>
						</div>
					</In>
				</>
			) : null}
			<Sfx name="softImpact" at={0} volume={0.5} />
			<Sfx name="whoosh" at={morphAt} volume={0.4} />
			<Sfx name="pop" at={winAt + 4} volume={0.4} />
			<Sfx name="blip" at={at73} volume={0.4} />
			<Sfx name="tick" at={atJetzt} volume={0.45} />
			<Sfx name="softImpact" at={at34} volume={0.5} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Vergleich der Webseitenstände */

const StateCard: React.FC<{date: string; n: number; color: string; side: string; active?: number}> = ({date, n, color, side, active = 0}) => (
	<div style={{width: 390, height: 226, boxSizing: 'border-box', borderRadius: 24, background: 'linear-gradient(165deg, rgba(26,33,86,0.96), rgba(10,13,40,0.96))', border: `3px solid ${withAlpha(color, 0.5 + 0.5 * active)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 ${30 * active}px ${withAlpha(color, 0.35)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
			<P2Icon name="clock" size={24} color={color} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 1.5, color}}>{date}</span>
		</div>
		<div style={{marginTop: 4}}>
			<Extruded text={String(n)} size={118} color={color} side={side} depth={8} glow={0.2 + 0.2 * active} />
		</div>
		<span style={{marginTop: 4, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, letterSpacing: 1.5, color: COLORS.textMuted}}>{VERGLEICH.label}</span>
	</div>
);

/** Verlauf der Städtezahl auf der Website (eigene Abrufe), 04.11. und 30.11. als „dieselben 34“ markiert. */
const HistoryChart: React.FC<{grow: number; bracket: number; width: number}> = ({grow, bracket, width}) => {
	const max = Math.max(...HISTORY.map((h) => h.n));
	const H = 170;
	const colW = width / HISTORY.length;
	return (
		<div style={{position: 'relative', width, height: H + 74}}>
			{HISTORY.map((h, i) => {
				const g = Math.min(1, Math.max(0, grow * HISTORY.length - i));
				const bh = (h.n / max) * H * EASE_OUT(g);
				const hi = h.same34 ? 1 : 0;
				const color = hi ? YELLOW : '#8E9AD6';
				return (
					<div key={h.date} style={{position: 'absolute', left: i * colW, width: colW, top: 40, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color, opacity: g, marginBottom: 6}}>{h.n}</span>
						<div style={{width: colW * 0.56, height: bh, borderRadius: '10px 10px 4px 4px', background: `linear-gradient(${color}, ${withAlpha(color, 0.55)})`, boxShadow: `inset 0 2px 0 rgba(255,255,255,0.4), 0 0 ${18 * hi}px ${withAlpha(color, 0.5)}`}} />
						<span style={{position: 'absolute', top: H + 8, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: COLORS.text, opacity: g}}>{h.date}</span>
						<span style={{position: 'absolute', top: H + 40, fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted, opacity: g, whiteSpace: 'nowrap'}}>{h.note}</span>
					</div>
				);
			})}
			{/* Klammer: dieselben 34 */}
			<svg width={width} height={40} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: bracket}}>
				<path d={`M${colW * 0.5},36 L${colW * 0.5},14 L${width - colW * 0.5},14 L${width - colW * 0.5},36`} fill="none" stroke={YELLOW} strokeWidth={3.5} strokeDasharray="10 7" pathLength={1} />
			</svg>
			<div style={{position: 'absolute', left: 0, right: 0, top: -24, display: 'flex', justifyContent: 'center', opacity: bracket, scale: String(0.85 + 0.15 * bracket)}}>
				<div style={{padding: '4px 16px', borderRadius: 12, background: YELLOW, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: ACCENT.ink, whiteSpace: 'nowrap'}}>{VERGLEICH.same}</div>
			</div>
		</div>
	);
};

export const VergleichScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v1 = cue(cues, 'v1', 0);
	const v2 = cue(cues, 'v2', v1.to);
	const v3 = cue(cues, 'v3', v2.to);
	const at39 = Math.max(4, wordFrame(cues, '39', v1.from + 8) - 4);
	const atHalb = wordFrame(cues, 'Hälfte', at39 + 30) - 4;
	const atUebrig = Math.max(atHalb + 10, wordFrame(cues, 'Übrig', v2.from) - 4);
	const atAnfang = wordFrame(cues, 'Anfang', atUebrig + 40) - 4;
	const atWarum = Math.max(atAnfang + 10, wordFrame(cues, 'Warum', v3.from) - 4);
	const atAbs = wordFrame(cues, 'Absagen', atWarum + 40) - 4;
	const cards = useSpring(0, 14, 170);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const mapDim = interpolate(frame, [atUebrig, atUebrig + 10], [1, 0.22], clamp);
	const grow = interpolate(frame, [atUebrig + 2, atUebrig + 30], [0, 1], clamp);
	const bracket = interpolate(frame, [atAnfang, atAnfang + 10], [0, 1], clamp);
	const ringPulse = interpolate(frame, [at39 + 6, at39 + 20, at39 + 40], [0, 1, 0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MapBg />
			<div style={{opacity: mapDim}}>
				<DeMap cam={{x: 500, y: 640, zoom: 0.5 + 0.03 * camT, tilt: 46, rotate: -3 + 2 * camT}} anchor={[540, 1010]} state={(c) => ({on: 1, removed: 1, lead: 1, size: 13, pulse: c.status === 'removed' ? ringPulse : 0})} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.92) 0%, rgba(4,6,20,0.88) 36%, rgba(4,6,20,0.2) 46%, rgba(4,6,20,0.15) 80%, rgba(4,6,20,0.7) 100%)'}} />
			<SceneTag text="VORHER · NACHHER" color={YELLOW} icon="line" />
			{/* Vorher | Nachher */}
			<div style={{position: 'absolute', left: LAYOUT.left, top: 380, width: LAYOUT.width, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: Math.min(1, cards * 1.6), translate: `0 ${(1 - cards) * 40}px`}}>
				<StateCard date={STATE_BEFORE.short} n={STATE_BEFORE.n} color="#AEB8E6" side="#2C3470" />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, color: YELLOW}}>→</span>
				<StateCard date={STATE_NOW.short} n={STATE_NOW.n} color={YELLOW} side="#6B4E00" active={1} />
			</div>
			<In at={at39} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 626, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
				<div style={{padding: '6px 22px 8px', borderRadius: 16, background: 'linear-gradient(160deg, #FFE07A 0%, #FFD23F 55%, #E3B514 100%)', boxShadow: '0 5px 0 #B38E0C, 0 10px 0 #7E6408, 0 26px 50px rgba(0,0,0,0.6)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: ACCENT.ink, whiteSpace: 'nowrap'}}>{VERGLEICH.diff}</div>
				<In at={atHalb} dx={-20} dy={0} style={{position: 'relative'}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: CYAN}}>{VERGLEICH.pct}</span>
						<KindChip kind="eigen" size={18} />
					</div>
				</In>
			</In>
			<In at={at39 + 12} dy={14} style={{left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="website" text={VERGLEICH.change} size={24} />
			</In>
			{/* Legende der Karte */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 1186, display: 'flex', justifyContent: 'center', opacity: mapDim > 0.9 ? 1 : 0}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '8px 20px', borderRadius: 14, background: 'rgba(8,10,28,0.88)'}}>
					<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.text}}>
						<span style={{width: 16, height: 16, borderRadius: 8, background: WHITE}} />
						{VERGLEICH.legendListed}
					</span>
					<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>
						<span style={{width: 16, height: 16, borderRadius: 8, border: `2.5px solid ${GREY}`, boxSizing: 'border-box'}} />
						{VERGLEICH.legendRemoved}
					</span>
				</div>
			</div>
			{/* Verlauf */}
			<In at={atUebrig} dy={30} style={{left: LAYOUT.left + 10, top: 796}}>
				<div style={{width: LAYOUT.width - 20, padding: '14px 0 0', borderRadius: 22, background: 'rgba(8,10,28,0.82)', border: `2px solid ${withAlpha('#8E9AD6', 0.4)}`}}>
					<div style={{display: 'flex', justifyContent: 'center', marginBottom: 30}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 1.2, color: COLORS.text}}>{VERGLEICH.historyTitle}</span>
					</div>
					<HistoryChart grow={grow} bracket={bracket} width={LAYOUT.width - 20} />
				</div>
			</In>
			{/* Offene Fragen (nebeneinander, bernsteinfarben – kein Alarm) */}
			<In at={atWarum} dy={16} style={{left: LAYOUT.left, top: 1156}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 14, background: 'rgba(8,10,28,0.95)', border: `2.5px solid ${AMBER}`}}>
					<QMark size={28} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>{VERGLEICH.open[0]}</span>
				</div>
			</In>
			<In at={atAbs} dy={16} style={{right: 150, top: 1156}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', borderRadius: 14, background: 'rgba(8,10,28,0.95)', border: `2.5px solid ${AMBER}`}}>
					<QMark size={28} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>{VERGLEICH.open[1]}</span>
				</div>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="pop" at={4} volume={0.4} />
			<Sfx name="softImpact" at={at39} volume={0.45} />
			<Sfx name="tick" at={atHalb} volume={0.4} />
			<Sfx name="paper" at={atUebrig} volume={0.4} />
			<Sfx name="click" at={atAnfang} volume={0.45} />
			<Sfx name="pop" at={atWarum} volume={0.4} />
			<Sfx name="pop" at={atAbs} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Wer organisiert? */

export const OrganisationScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o1 = cue(cues, 'o1', 0);
	const o2 = cue(cues, 'o2', o1.to);
	const atLead = LEAD_ORDER.map((_, i) => wordFrame(cues, ['Berlin', 'Frankfurt', 'München', 'Köln'][i], o1.from + 60 + i * 12) - 4);
	const atVier = Math.max(2, wordFrame(cues, 'vier', o1.from + 30) - 6);
	const atUebrig = Math.max(atLead[3] + 10, wordFrame(cues, 'übrigen', o2.from) - 4);
	const atGruppen = wordFrame(cues, 'Gruppen', atUebrig + 30) - 4;
	const atAuft = Math.max(atGruppen + 10, wordFrame(cues, 'Aufteilung', atGruppen + 30) - 4);
	const links = interpolate(frame, [atLead[3] + 4, atLead[3] + 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cam: PlaneCamera = {x: 500, y: 690, zoom: 0.6 + 0.04 * camT, tilt: 44, rotate: -3 + 2 * camT};
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MapBg />
			<DeMap
				cam={cam}
				anchor={[540, 930]}
				links={links}
				borders={0.38}
				state={(c) => {
					if (c.status === 'removed') return {on: 0, removed: 1, lead: 0};
					if (c.status === 'lead') {
						const k = LEAD_ORDER.indexOf(c.id as (typeof LEAD_ORDER)[number]);
						const t = interpolate(frame, [atLead[k], atLead[k] + 8], [0, 1], clamp);
						return {on: 1, removed: 0, lead: 1, size: 14, label: t, pulse: frame >= atLead[k] && frame < atLead[k] + 30 ? 1 : 0};
					}
					return {on: interpolate(frame, [atUebrig + WAVE[c.id] * 14, atUebrig + WAVE[c.id] * 14 + 8], [0.3, 1], clamp), removed: 0, lead: 0, size: 12};
				}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.9) 0%, rgba(4,6,20,0.45) 27%, rgba(4,6,20,0) 38%, rgba(4,6,20,0) 74%, rgba(4,6,20,0.75) 100%)'}} />
			<SceneTag text="ORGANISATION" color={ORANGE} icon="users" />
			<In at={2} dy={-16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', justifyContent: 'center'}}>
				<Pill text={ORGA.lead} color={ORANGE} icon="users" size={29} />
			</In>
			<In at={atVier} dy={-10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 450, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="veranstalter" text="LAUT INITIATIVE" size={20} />
			</In>
			<In at={atAuft} dy={16} style={{right: 150, top: 500}}>
				<div style={{rotate: '-3deg', padding: '8px 18px 10px', borderRadius: 14, border: `4px solid ${CYAN}`, background: 'rgba(8,10,28,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: CYAN}}>{ORGA.notNew}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.text, maxWidth: 380}}>schon am 31.10.: vier Städte hauptverantwortlich</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, color: COLORS.textMuted}}>tagesschau 01.11. · Website 04.11.</span>
				</div>
			</In>
			{/* Legende */}
			<In at={atUebrig} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1146}}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha('#FFFFFF', 0.2)}`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
						<span style={{width: 22, height: 22, borderRadius: 11, background: ORANGE, border: '2px solid #FFFFFF', flexShrink: 0}} />
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, color: COLORS.text}}>Orange: Gen Z regelt organisiert Inhalt + Ablauf</span>
					</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: interpolate(frame, [atGruppen, atGruppen + 8], [0.35, 1], clamp)}}>
						<span style={{width: 22, height: 22, borderRadius: 11, background: WHITE, flexShrink: 0}} />
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, color: COLORS.text}}>Weiß: angeschlossen – Gruppen vor Ort</span>
					</div>
				</div>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			{atLead.map((a, i) => (
				<Sfx key={i} name="blip" at={a} volume={0.42} />
			))}
			<Sfx name="click" at={atLead[3] + 6} volume={0.4} />
			<Sfx name="pop" at={atUebrig} volume={0.38} />
			<Sfx name="stamp" at={atAuft} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Online-Zusagen */

const PhoneGlyph: React.FC<{size: number; color: string}> = ({size, color}) => (
	<svg width={size * 0.62} height={size} viewBox="0 0 62 100">
		<rect x={4} y={3} width={54} height={94} rx={11} fill="none" stroke={color} strokeWidth={5} />
		<rect x={12} y={14} width={38} height={62} rx={4} fill={withAlpha(color, 0.25)} />
		<circle cx={31} cy={86} r={4} fill={color} />
		<path d="M21 45 l7 7 l14 -16" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

const PersonGlyph: React.FC<{size: number; color: string}> = ({size, color}) => (
	<svg width={size * 0.7} height={size} viewBox="0 0 70 100">
		<circle cx={35} cy={22} r={16} fill={color} />
		<path d="M8 96 Q8 50 35 48 Q62 50 62 96 Z" fill={color} />
	</svg>
);

/** Stilisiertes Smartphone mit visualisiertem Webseitenstand (keine Bildschirmaufnahme, keine Knöpfe/Links). */
const PledgePhone: React.FC<{value: number; spin: number}> = ({value, spin}) => (
	<div style={{width: 350, height: 590, borderRadius: 52, padding: 14, boxSizing: 'border-box', background: 'linear-gradient(150deg, #2A3170, #10143A)', border: '3px solid rgba(255,255,255,0.25)', boxShadow: '0 40px 90px rgba(0,0,0,0.7), inset 0 2px 0 rgba(255,255,255,0.2)'}}>
		<div style={{width: '100%', height: '100%', borderRadius: 40, background: 'linear-gradient(170deg, #0F1440, #070A24)', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 30, boxSizing: 'border-box'}}>
			<div style={{width: 90, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.18)'}} />
			<span style={{marginTop: 26, fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, letterSpacing: 1.5, color: COLORS.textMuted}}>WEBSITE · GEN Z REGELT</span>
			<span style={{marginTop: 22, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: COLORS.text}}>{ZUSAGEN.headline}</span>
			<span style={{marginTop: 8, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 70, letterSpacing: -2, color: YELLOW, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 30px ${withAlpha(YELLOW, 0.35)}`}}>{fmt(value)}</span>
			<span style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: COLORS.text, textAlign: 'center', lineHeight: 1.2}}>
				ZUSAGEN
				<br />
				AUF DER WEBSITE
			</span>
			<div style={{marginTop: 26, width: 250, height: 2, background: 'rgba(255,255,255,0.15)'}} />
			<span style={{marginTop: 22, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: COLORS.textMuted}}>ZUSAGEN BUNDESWEIT</span>
			<div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 12}}>
				<svg width={34} height={34} viewBox="0 0 34 34" style={{rotate: `${spin * 360}deg`}}>
					<circle cx={17} cy={17} r={13} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
					<path d="M17 4 A13 13 0 0 1 30 17" fill="none" stroke={AMBER} strokeWidth={4} strokeLinecap="round" />
				</svg>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.textMuted}}>–</span>
			</div>
		</div>
	</div>
);

export const ZusagenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const z1 = cue(cues, 'z1', 0);
	const z2 = cue(cues, 'z2', z1.to);
	const atPhone = 0;
	const at200 = Math.max(16, wordFrame(cues, '200.000', z1.from + 30));
	const atAllen = wordFrame(cues, 'allen', at200 + 20) - 4;
	const at12 = Math.max(atAllen + 12, wordFrame(cues, '12', atAllen + 40) - 4);
	const atKonto = Math.max(at12 + 10, wordFrame(cues, 'Konto', z2.from + 10) - 6);
	const atGeraet = wordFrame(cues, 'Gerät', atKonto + 20) - 6;
	const atGar = Math.max(atGeraet + 8, wordFrame(cues, 'Garantie', atGeraet + 40) - 6);
	const phone = useSpring(atPhone, 15, 130);
	const value = interpolate(frame, [atPhone + 6, at200], [0, PLEDGES.allRounds], {...clamp, easing: EASE_OUT});
	const how = [atKonto, atGeraet, atGeraet + 8];
	const eq = useSpring(atGar - 8, 14, 160);
	const drift = Math.sin(frame / 30) * 6;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 30% 45%, #26307A 0%, #121650 50%, #060920 100%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.16}}>
				{new Array(24).fill(0).map((_, i) => (
					<line key={`h${i}`} x1={0} x2={1080} y1={i * 90 + ((frame * 0.6) % 90)} y2={i * 90 + ((frame * 0.6) % 90)} stroke="#6E80FF" strokeWidth={1} />
				))}
				{new Array(14).fill(0).map((_, i) => (
					<line key={`v${i}`} y1={0} y2={1920} x1={i * 90} x2={i * 90} stroke="#6E80FF" strokeWidth={1} />
				))}
			</svg>
			{/* schwebende Geräte-Symbole (abstrakt, keine Zählung) */}
			{new Array(10).fill(0).map((_, i) => {
				const x = 80 + random(`zg-x-${i}`) * 900;
				const y = 380 + random(`zg-y-${i}`) * 820;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y + Math.sin(frame / 22 + i) * 12, opacity: 0.12}}>
						<PhoneGlyph size={56} color="#C9D3FF" />
					</div>
				);
			})}
			<SceneTag text="ONLINE-ZUSAGEN" color={YELLOW} icon="users" />
			<In at={2} dy={-14} style={{left: LAYOUT.left, top: 378}}>
				<KindChip kind="website" text="VISUALISIERTER WEBSEITENSTAND" size={21} />
			</In>
			<div style={{position: 'absolute', left: 70, top: 424 + drift, opacity: Math.min(1, phone * 1.6), transform: `perspective(1500px) rotateY(${interpolate(phone, [0, 1], [40, 14])}deg) rotateX(4deg)`, transformOrigin: '50% 50%', scale: String(0.82 + 0.18 * phone)}}>
				<PledgePhone value={value} spin={frame / 30} />
			</div>
			{/* Bedeutung der Zahl */}
			<In at={atAllen} dx={30} dy={0} style={{left: 470, top: 440, width: 460}}>
				<div style={{padding: '16px 18px', borderRadius: 20, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 8}}>
					<KindChip kind="website" text="LAUT SEITENCODE" size={19} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, lineHeight: 1.1, color: COLORS.text}}>= {ZUSAGEN.meaning}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: YELLOW}}>nicht nur der 12.12.</span>
				</div>
			</In>
			<In at={at12} dx={30} dy={0} style={{left: 470, top: 690, width: 460}}>
				<div style={{padding: '16px 18px', borderRadius: 20, background: 'rgba(8,10,28,0.94)', border: `3px solid ${AMBER}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 8}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.1, color: COLORS.text}}>{ZUSAGEN.counter}</span>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<QMark size={30} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: AMBER}}>{ZUSAGEN.counterNow}</span>
					</div>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.25, color: COLORS.textMuted}}>{ZUSAGEN.counterLast}</span>
				</div>
			</In>
			{/* So wird zugesagt */}
			<div style={{position: 'absolute', left: 470, width: 460, top: 878, display: 'flex', flexWrap: 'wrap', gap: 10}}>
				{ZUSAGEN.how.map((t, i) => {
					const s = interpolate(frame, [how[i], how[i] + 8], [0, 1], {...clamp, easing: EASE_OUT});
					return (
						<div key={t} style={{opacity: s, translate: `0 ${(1 - s) * 20}px`, padding: '7px 14px', borderRadius: 14, background: 'rgba(8,10,28,0.94)', border: `2px solid ${withAlpha('#C9D3FF', 0.6)}`, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, letterSpacing: 0.8, color: COLORS.text, whiteSpace: 'nowrap'}}>{t}</div>
					);
				})}
			</div>
			{/* Zusage ≠ Teilnahme */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1052, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: Math.min(1, eq * 1.6), scale: String(0.9 + 0.1 * eq)}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<PhoneGlyph size={76} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: COLORS.text}}>
						ONLINE-
						<br />
						ZUSAGE
					</span>
				</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 92, color: AMBER, lineHeight: 1, textShadow: `0 0 30px ${withAlpha(AMBER, 0.45)}`}}>≠</span>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<PersonGlyph size={76} color={WHITE} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: COLORS.text}}>
						TATSÄCHLICHE
						<br />
						TEILNAHME
					</span>
				</div>
			</div>
			<In at={atGar + 4} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1176, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="veranstalter" text="LAUT INITIATIVE: „KEINE GARANTIE“" size={21} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="softImpact" at={at200} volume={0.45} />
			<Sfx name="pop" at={atAllen} volume={0.42} />
			<Sfx name="tick" at={at12} volume={0.42} />
			<Sfx name="click" at={atKonto} volume={0.4} />
			<Sfx name="click" at={atGeraet} volume={0.4} />
			<Sfx name="stamp" at={atGar - 6} volume={0.42} />
			<Sfx name="pop" at={Math.min(durationInFrames - 10, atGar + 4)} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Frankfurt (Kartenflug, Skyline, Status-Dashboard) */

const HOP = 18;
const REVEAL: [number, number] = [11, 28];

const StatusCard: React.FC<{title: string; sub: string; color: string; rows: readonly {ok: boolean; text: string}[]; rowAt: number[]; width: number}> = ({title, sub, color, rows, rowAt, width}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{width, boxSizing: 'border-box', borderRadius: 22, overflow: 'hidden', background: 'rgba(8,10,28,0.95)', border: `3px solid ${withAlpha(color, 0.8)}`, boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
			<div style={{padding: '10px 16px 8px', background: withAlpha(color, 0.18), borderBottom: `2px solid ${withAlpha(color, 0.5)}`}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 1.2, color}}>{title}</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{sub}</div>
			</div>
			<div style={{padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12}}>
				{rows.map((r, i) => {
					const s = interpolate(frame, [rowAt[i], rowAt[i] + 8], [0, 1], {...clamp, easing: EASE_OUT});
					return (
						<div key={r.text} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: s, translate: `${(1 - s) * 24}px 0`}}>
							{r.ok ? <Check size={32} /> : <QMark size={32} />}
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, lineHeight: 1.15, color: r.ok ? COLORS.text : AMBER}}>{r.text}</span>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export const FrankfurtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', f1.to);
	const f3 = cue(cues, 'f3', f2.to);
	const ffm = cityById('frankfurt');
	const [mx, my] = geoXY(ffm);
	const endCam: PlaneCamera = {x: mx, y: my - 10, zoom: 2.3, tilt: 52, rotate: -5};
	const cam = interpolateCamera(frame, [
		{frame: 0, cam: DE_OVERVIEW},
		{frame: HOP, cam: endCam},
	], EASE_IN_OUT);
	const p = projectPlanePoint(endCam, MAP_ANCHOR, PERSPECTIVE, mx, my);
	const rv = interpolate(frame, REVEAL, [0, 1], {...clamp, easing: EASE_IN_OUT});
	const pull = interpolate(frame, [REVEAL[0], durationInFrames], [0, 1], clamp);
	const atBund = Math.max(REVEAL[1], wordFrame(cues, 'bundesweiten', f1.from + 30) - 8);
	const atStand = wordFrame(cues, 'Standort', atBund + 20) - 4;
	const atUhr = wordFrame(cues, 'Uhrzeit', atStand + 16) - 4;
	const atGruppe = Math.max(atUhr + 10, wordFrame(cues, 'Gruppe', f2.from + 16) - 8);
	const atTreff = wordFrame(cues, 'Treffpunkt', atGruppe + 10) - 4;
	const atGilt = wordFrame(cues, 'gilt', atTreff + 40) - 6;
	const atBest = Math.max(atGilt + 10, wordFrame(cues, 'Bestätigung', f3.from + 20) - 8);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			{frame < REVEAL[1] + 2 ? (
				<>
					<MapBg />
					<DeMap cam={cam} state={(c) => ({on: c.status === 'removed' ? 0 : 1, removed: 0, lead: 1, size: 12, label: c.id === 'frankfurt' ? 1 : 0, pulse: c.id === 'frankfurt' ? 1 : 0})} />
				</>
			) : null}
			<AbsoluteFill style={{opacity: Math.min(1, rv * 1.5), scale: String(0.06 + 0.94 * rv), transformOrigin: `${p.x}px ${p.y}px`, borderRadius: (1 - rv) * 400, overflow: 'hidden'}}>
				<AbsoluteFill style={{background: COLORS.night}} />
				<div style={{position: 'absolute', left: 0, top: 110, width: 1080, height: 760, overflow: 'hidden', background: 'linear-gradient(#060A24 0%, #141A52 60%, #2B2A72 100%)', scale: String(1.1 - 0.08 * pull), transformOrigin: '50% 60%'}}>
					<div style={{position: 'absolute', left: 40, top: 40}}>
						<FrankfurtSkyline width={1000} litRatio={0.55} showRiver showBridge />
					</div>
				</div>
				<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.92) 0%, rgba(4,6,20,0.3) 18%, rgba(4,6,20,0) 26%, rgba(4,6,20,0) 30%, rgba(4,6,20,0.55) 36%, rgba(4,6,20,0.93) 42%, rgba(4,6,20,0.97) 100%)'}} />
				<div style={{position: 'absolute', right: 160, top: 640, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, letterSpacing: 1.5, color: withAlpha('#FFFFFF', 0.6)}}>ILLUSTRATION</div>
				<In at={atBund} dy={30} style={{left: LAYOUT.left, top: 700}}>
					<StatusCard title={FRANKFURT.bund.title} sub={FRANKFURT.bund.sub} color={ORANGE} rows={FRANKFURT.bund.rows} rowAt={[atBund + 6, atStand, atUhr]} width={428} />
				</In>
				<In at={atGruppe} dy={30} style={{left: LAYOUT.left + 438, top: 700}}>
					<StatusCard title={FRANKFURT.lokal.title} sub={FRANKFURT.lokal.sub} color={CYAN} rows={FRANKFURT.lokal.rows} rowAt={[atTreff, atTreff + 12, atTreff + 24, atGilt]} width={428} />
				</In>
				<In at={atBest} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1060}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 20, background: 'rgba(8,10,28,0.96)', border: `3px solid ${withAlpha('#9CC2FF', 0.8)}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
						<QMark size={40} />
						<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text}}>{FRANKFURT.behoerde}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{FRANKFURT.behoerdeSub}</span>
						</div>
					</div>
				</In>
			</AbsoluteFill>
			<SceneTag text="FRANKFURT" color={ORANGE} icon="pin" />
			<div style={{position: 'absolute', right: 150, top: 366, opacity: interpolate(frame, [REVEAL[0], REVEAL[1]], [0, 1], clamp)}}>
				<div style={{padding: 8, borderRadius: 14, background: 'rgba(8,10,28,0.78)', border: `2px solid ${withAlpha(ORANGE, 0.6)}`}}>
					<MiniGermany width={104} active="frankfurt" color={ORANGE} />
				</div>
			</div>
			<Sfx name="whoosh" at={0} volume={0.4} />
			<Sfx name="blip" at={HOP - 2} volume={0.45} />
			<Sfx name="pop" at={atBund} volume={0.4} />
			<Sfx name="click" at={atStand} volume={0.38} />
			<Sfx name="click" at={atUhr} volume={0.38} />
			<Sfx name="pop" at={atGruppe} volume={0.4} />
			<Sfx name="click" at={atTreff} volume={0.38} />
			<Sfx name="click" at={atGilt} volume={0.38} />
			<Sfx name="stamp" at={atBest} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Ausblick */

export const AusblickScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const atAng = Math.max(10, wordFrame(cues, 'angekündigt', a1.from + 30) - 6);
	const atProt = wordFrame(cues, 'Proteste', atAng + 20) - 6;
	const atOffen = wordFrame(cues, 'offen', atProt + 30) - 6;
	const rowAt = [atAng, atAng + 10, atProt, atOffen];
	const cal = useSpring(0, 13, 140);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MapBg />
			<div style={{opacity: 0.55}}>
				<DeMap cam={{...DE_OVERVIEW, zoom: 0.6 + 0.05 * camT, y: 640, rotate: -1 - 2 * camT}} anchor={[540, 1090]} state={(c) => ({on: c.status === 'removed' ? 0 : 1, removed: 0, lead: 1, size: 12})} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.9) 0%, rgba(4,6,20,0.55) 30%, rgba(4,6,20,0.55) 70%, rgba(4,6,20,0.85) 100%)'}} />
			<SceneTag text="AUSBLICK" color={YELLOW} icon="clock" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: Math.min(1, cal * 1.5), transform: `perspective(1400px) rotateX(${(1 - cal) * 55}deg) rotateY(${Math.sin(frame / 30) * 5}deg)`, transformOrigin: '50% 0%'}}>
				<CalendarBlock day={AUSBLICK.day} month={AUSBLICK.month} weekday={AUSBLICK.weekday} width={300} accent={RED} tilt={-3} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left + 60, width: LAYOUT.width - 120, top: 790, display: 'flex', flexDirection: 'column', gap: 16}}>
				{AUSBLICK.rows.map((r, i) => {
					const s = interpolate(frame, [rowAt[i], rowAt[i] + 8], [0, 1], {...clamp, easing: EASE_OUT});
					return (
						<div key={r.text} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha(r.ok ? GREEN : AMBER, 0.55)}`, opacity: s, translate: `${(1 - s) * 30}px 0`}}>
							{r.ok ? <Check size={38} /> : <QMark size={38} />}
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: r.ok ? COLORS.text : AMBER}}>{r.text}</span>
						</div>
					);
				})}
			</div>
			<In at={atOffen + 6} dy={10} style={{left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="website" text={STAND.label.toUpperCase()} size={20} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={2} volume={0.45} />
			{rowAt.map((a, i) => (
				<Sfx key={i} name="click" at={a} volume={0.36} />
			))}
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
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MapBg />
			<div style={{opacity: 0.6 - 0.3 * dim}}>
				<DeMap cam={{...DE_OVERVIEW, y: 660, zoom: 0.62, rotate: -2 + frame / 60}} anchor={[540, 1060]} state={(ci) => ({on: ci.status === 'removed' ? 0 : 1, removed: 0, lead: 1, size: 12})} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,0.85) 0%, rgba(4,6,20,${0.3 + 0.4 * dim}) 45%, rgba(4,6,20,${0.4 + 0.4 * dim}) 75%, rgba(4,6,20,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1.08, color: COLORS.text}}>
						{OUTRO.question[0]}
						<br />
						{OUTRO.question[1]}
					</span>
				</div>
				<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{OUTRO.comment}</span>
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 740, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={200} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? GREEN : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
			<Sfx name="pop" at={atQ} volume={0.5} />
			<Sfx name="pop" at={atNach} volume={0.5} />
			<Sfx name="click" at={atName + 2} volume={0.6} />
			<Sfx name="softImpact" at={Math.min(durationInFrames - 20, atName + 8)} volume={0.3} />
		</AbsoluteFill>
	);
};

/** Stadtstatus für Tests (Farben/Legende). */
export const DOT_COLORS: Record<CityStatus, string> = {lead: ORANGE, listed: WHITE, removed: GREY};
