import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {FrankfurtSkyline} from '../../../components/backgrounds/FrankfurtSkyline';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {PoliceVan} from '../../frankfurt-2026-11-20-ausblick/premium/PoliceVan';
import {CityBus} from '../../frankfurt-erklaert-gratis-nahverkehr/visuals/Transport';
import {CalendarBlock, P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, EINSTIEG, OUTRO, RUECKBLICK, STAND, UHR, VERBOT} from '../content';
import {SILVESTER_COVER_LAYOUT} from '../cover-layout';
import {BILANZ, GRUENDE, HALLOWEEN, KRAEFTE_OFFEN, LEGEND, MAP_CREDIT, MAP_NOTE, MASSNAHMEN, OEPNV, REGEL, SQUARES, STATUS, TIMELINE, type ZoneKind} from '../data/silvester.ts';
import {
	ALL_ZONES,
	BRIDGE_MID,
	CAM_COVER,
	CAM_EAST,
	CAM_OVERVIEW,
	CAM_WEST,
	CAM_ZEIL,
	F2Glyph,
	LegendChip,
	NightClock,
	NoFireworkSign,
	SV,
	Timeline,
	timelineX,
	ZONE_COLOR,
	type ZoneLabel,
	ZoneMap,
	type ZoneState,
} from '../visuals/Silvester';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const ORANGE = ZONE_COLOR.neu;
const CYAN = ZONE_COLOR.bisher;
const AMBER = SV.amber;
const GREEN = SV.green;
const NEWS = 'news' as const;

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#22) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

/** Herkunft/Status einer Angabe (Auftrag: Zahlen immer mit Urheber, Prognosen/Offenes sichtbar). */
export type SrcKind = 'stadt' | 'polizei' | 'minister' | 'angekuendigt' | 'offen' | 'schematisch' | 'hinweis';
export const SRC_LABEL: Record<SrcKind, string> = {stadt: 'LAUT STADT', polizei: 'LAUT POLIZEI', minister: 'LAUT INNENMINISTERIUM', angekuendigt: 'ANGEKÜNDIGT', offen: 'OFFEN', schematisch: 'SCHEMATISCH', hinweis: 'HINWEIS'};
const SRC_COLOR: Record<SrcKind, string> = {stadt: '#DCE3FF', polizei: CYAN, minister: '#B9A8FF', angekuendigt: ORANGE, offen: AMBER, schematisch: '#AEB8E6', hinweis: '#DCE3FF'};
const SRC_ICON: Record<SrcKind, P2IconName> = {stadt: 'doc', polizei: 'shield', minister: 'gavel', angekuendigt: 'megaphone', offen: 'info', schematisch: 'line', hinweis: 'info'};

const QMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = AMBER}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.66, color, lineHeight: 1, flexShrink: 0}}>?</div>
);

const Check: React.FC<{size?: number}> = ({size = 30}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(GREEN, 0.18), border: `2.5px solid ${GREEN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		<P2Icon name="check" size={size * 0.72} color={GREEN} stroke={3.2} />
	</div>
);

const Cross: React.FC<{size?: number}> = ({size = 30}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: SV.red, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: `0 0 14px ${withAlpha(SV.red, 0.6)}`}}>
		<svg width={size * 0.5} height={size * 0.5} viewBox="0 0 10 10">
			<path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
		</svg>
	</div>
);

const SrcChip: React.FC<{kind: SrcKind; text?: string; size?: number}> = ({kind, text, size = 21}) => {
	const c = SRC_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(8,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={SRC_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{text ?? SRC_LABEL[kind]}</span>
		</div>
	);
};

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

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to` = Wort-Cue) – kein stehendes „0“. */
const count = (frame: number, value: number, from: number, to: number) => Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [Math.min(value, Math.max(1, value * 0.08)), value], {...clamp, easing: EASE_OUT}));

const NightBg: React.FC<{seed: string}> = ({seed}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #24286C 0%, #111443 52%, #05071A 100%)'}} />
		<Stars seed={seed} n={44} height={620} />
	</>
);

const Shade: React.FC<{top?: number; mid?: number; bottom?: number}> = ({top = 0.9, mid = 0.2, bottom = 0.75}) => (
	<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${top}) 0%, rgba(4,6,20,${top * 0.7}) 18%, rgba(4,6,20,${mid}) 34%, rgba(4,6,20,${mid}) 62%, rgba(4,6,20,${bottom * 0.8}) 78%, rgba(4,6,20,${bottom}) 100%)`, pointerEvents: 'none'}} />
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker „SILVESTER · 2 MONATE SPÄTER“, Schlagzeile „FRANKFURT VERSCHÄRFT
 * FEUERWERKSVERBOT!“, Verbotssymbol + „20–6 UHR“ über der nächtlichen 2,5D-Zonenkarte, Plakette „VERBOTSZONEN AM MAIN AUSGEWEITET“, Logo + Account;
 * im PNG zusätzlich die Themenzeile. `morph` blendet die Texte aus und fährt die Karte in die Übersicht.
 */
export const SilvesterCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = SILVESTER_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const cam = interpolateCamera(m * 100, [
		{frame: 0, cam: {...CAM_COVER, rotate: (CAM_COVER.rotate ?? 0) + Math.sin(frame / 50) * 1.2}},
		{frame: 100, cam: CAM_OVERVIEW},
	], (t) => t);
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-cover" />
			<ZoneMap camera={cam} anchor={[540, 1060]} zones={ALL_ZONES} squares={1} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${0.5 * text}) 0%, rgba(4,6,20,${0.2 * text}) 15%, rgba(4,6,20,${0.8 * text}) 26%, rgba(4,6,20,${0.84 * text}) 44%, rgba(4,6,20,${0.35 * text}) 52%, rgba(4,6,20,${0.3 * text}) 58%, rgba(4,6,20,${0.62 * text}) 66%, rgba(4,6,20,${0.84 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.15, letterSpacing: 1, color: ORANGE, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.bigTop + bob, height: L.bigBottom - L.bigTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, lineHeight: 1.02, letterSpacing: -1.5, color: COLORS.text, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{fontSize: L.bigSize}}>{COVER.big[0]}</span>
					<span style={{fontSize: L.bigSize}}>{COVER.big[1]}</span>
					<span style={{fontSize: L.bigSmallSize, color: YELLOW, letterSpacing: -1}}>{COVER.big[2]}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.signTop, height: L.signBottom - L.signTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34}}>
					<NoFireworkSign size={L.signSize} />
					<Extruded text={COVER.sign} size={104} color={YELLOW} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${ORANGE}`}}>
						<P2Icon name="pin" size={30} color={ORANGE} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="clock" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Einstieg */

/**
 * Einstieg: Titelbild → nächtliche Innenstadt mit Main, Brücken und Hochhäusern (2,5D), Skyline am Horizont; „31.10. → 31.12.“ mit
 * „2 MONATE“, Zeitleiste 29.09. → 31.12. und Teaser „Feuerwerksverbotszonen ausgeweitet (laut Stadt)“ – die neuen Zonen leuchten auf.
 */
export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 40);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 14], [0, 1], clamp);
	const meta = interpolate(frame, [e1.from - 10, e1.from], [1, 0], clamp);
	const after = frame >= morphAt + 10;
	const atSilv = Math.max(morphAt + 8, wordFrame(cues, 'Silvester', e1.from) - 2);
	const atMon = Math.max(atSilv + 10, wordFrame(cues, 'Monate', e1.from + 30) - 4);
	const atHall = Math.max(atMon + 6, wordFrame(cues, 'Halloween', e1.from + 50) - 4);
	const atWeit = Math.max(atHall + 10, wordFrame(cues, 'weitet', e1.from + 100) - 4);
	const atZonen = Math.max(atWeit + 6, wordFrame(cues, 'Feuerwerksverbotszonen', atWeit + 10) - 2);
	const camT = interpolate(frame, [morphAt, durationInFrames], [0, 1], clamp);
	const cam: PlaneCamera = {...CAM_OVERVIEW, zoom: CAM_OVERVIEW.zoom * (1.04 + 0.08 * camT), rotate: (CAM_OVERVIEW.rotate ?? 0) + 6 * camT, tilt: 56};
	const zoneDraw = interpolate(frame, [atZonen - 4, atZonen + 26], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const zones: ZoneState = {
		zeil: {on: 0.55 * zoneDraw},
		eisernersteg: {on: 0.55 * zoneDraw},
		nordufer: {on: 1, draw: zoneDraw},
		suedufer: {on: 1, draw: zoneDraw},
		holbeinsteg: {on: zoneDraw},
		untermainbruecke: {on: zoneDraw},
		altebruecke: {on: zoneDraw},
	};
	const tlDraw = interpolate(frame, [atMon - 6, atHall + 10], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<NightBg seed="sv-e" />
					<div style={{position: 'absolute', left: -110, top: 310, opacity: 0.55, translate: `${-20 * camT}px 0`}}>
						<FrankfurtSkyline width={1300} litRatio={0.45} />
					</div>
					<ZoneMap camera={cam} anchor={[540, 1030]} zones={zones} />
					<Shade top={0.85} mid={0.05} bottom={0.9} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 16 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 10, morphAt + 16], [1, 0], clamp) : 1}}>
					<SilvesterCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="SILVESTER 2026/27" color={YELLOW} icon="clock" />
					<In at={atSilv} dy={-14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
						<In at={atHall} dx={-20} dy={0} style={{position: 'relative'}}>
							<Pill text={`${EINSTIEG.from} HALLOWEEN`} color="#AEB8E6" size={27} />
						</In>
						<In at={atMon} dy={10} style={{position: 'relative'}}>
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: YELLOW, whiteSpace: 'nowrap'}}>{EINSTIEG.gap}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: YELLOW, lineHeight: 0.8}}>→</span>
							</div>
						</In>
						<Pill text={`${EINSTIEG.to} SILVESTER`} color={YELLOW} size={27} />
					</In>
					<In at={atWeit} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 486, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
						<div style={{padding: '8px 22px 10px', borderRadius: 16, background: 'linear-gradient(160deg, #FFB36B 0%, #FF8A3D 60%, #E26A1F 100%)', boxShadow: '0 5px 0 #A9501A, 0 22px 44px rgba(0,0,0,0.55)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: ACCENT.ink, whiteSpace: 'nowrap'}}>{EINSTIEG.headline}</div>
						<SrcChip kind="stadt" text={EINSTIEG.by.toUpperCase()} size={20} />
					</In>
					<div style={{position: 'absolute', left: LAYOUT.left, top: 1000, opacity: interpolate(frame, [atMon - 6, atMon + 4], [0, 1], clamp)}}>
						<div style={{padding: '0 0 4px', borderRadius: 24, background: 'rgba(6,8,26,0.82)', border: `2px solid ${withAlpha('#9FB4FF', 0.3)}`}}>
							<Timeline
								width={LAYOUT.width}
								draw={tlDraw}
								on={(i) => interpolate(tlDraw, [i / TIMELINE.length, i / TIMELINE.length + 0.15], [0, 1], clamp)}
								focus={{halloween: frame >= atHall ? 1 : 0, silvester: frame >= atSilv + 4 ? 1 : 0}}
							/>
						</div>
					</div>
				</>
			) : null}
			<Sfx name="softImpact" at={0} volume={0.5} />
			<Sfx name="whoosh" at={morphAt} volume={0.4} />
			<Sfx name="pop" at={atSilv} volume={0.4} />
			<Sfx name="tick" at={atMon} volume={0.4} />
			<Sfx name="click" at={atHall} volume={0.4} />
			<Sfx name="blip" at={atZonen} volume={0.42} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Rückblick Halloween (nüchtern, ohne Gewaltbilder) */

const FactRow: React.FC<{at: number; value: number; countTo: number; label: string; sub?: string; subAt?: number; by: string; icon: P2IconName; color: string}> = ({at, value, countTo, label, sub, subAt, by, icon, color}) => {
	const frame = useCurrentFrame();
	const subOn = subAt !== undefined ? interpolate(frame, [subAt, subAt + 8], [0, 1], clamp) : 0;
	return (
		<In at={at} dx={-40} dy={0} style={{left: LAYOUT.left, width: LAYOUT.width, position: 'relative'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '16px 22px', borderRadius: 24, background: 'linear-gradient(165deg, rgba(26,33,86,0.95), rgba(10,13,40,0.95))', border: `2.5px solid ${withAlpha(color, 0.6)}`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>
				<div style={{width: 78, height: 78, borderRadius: 39, background: withAlpha(color, 0.16), border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
					<P2Icon name={icon} size={44} color={color} stroke={2.8} />
				</div>
				<div style={{width: 200, flexShrink: 0, textAlign: 'center'}}>
					<Extruded text={String(count(frame, value, at, countTo))} size={92} color={COLORS.text} side="#2C3470" depth={8} glow={0.12} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, lineHeight: 1.05, color: COLORS.text}}>{label}</span>
					{sub ? <span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: AMBER, opacity: subOn}}>{sub}</span> : null}
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{by}</span>
				</div>
			</div>
		</In>
	);
};

export const RueckblickScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const h1 = cue(cues, 'h1', 0);
	const h2 = cue(cues, 'h2', h1.to);
	const atMin = Math.min(6, Math.max(2, wordFrame(cues, 'Innenminister', h1.from + 20) - 6));
	const at181 = wordFrame(cues, '181', atMin + 30);
	const atGesch = Math.max(at181 + 10, wordFrame(cues, 'Geschäfte', at181 + 30) - 6);
	const atBesch = wordFrame(cues, 'beschädigt', atGesch + 14);
	const atPl = wordFrame(cues, 'geplündert', atBesch + 20);
	const atPol = Math.max(atPl + 8, wordFrame(cues, 'Polizei', h2.from) - 6);
	const atHund = wordFrame(cues, 'hundert', atPol + 24);
	const atTat = wordFrame(cues, 'Tatverdächtige', atHund + 10);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cal = useSpring(0, 14, 160);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-r" />
			<ZoneMap camera={{...CAM_ZEIL, zoom: CAM_ZEIL.zoom * (0.96 + 0.06 * camT), rotate: (CAM_ZEIL.rotate ?? 0) - 4 * camT}} anchor={[540, 1060]} zones={{}} cold={1} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.9) 0%, rgba(4,6,20,0.62) 30%, rgba(4,6,20,0.4) 62%, rgba(4,6,20,0.8) 100%)'}} />
			<SceneTag text={RUECKBLICK.title} color="#C9D4FF" icon="clock" />
			<div style={{position: 'absolute', left: LAYOUT.left + 6, top: 392, opacity: Math.min(1, cal * 1.6), transform: `perspective(1200px) rotateX(${(1 - cal) * 50}deg)`, transformOrigin: '50% 0%'}}>
				<CalendarBlock day="31" month="OKTOBER" weekday="SAMSTAG" width={170} accent="#5B6AC8" tilt={-4} />
			</div>
			<In at={2} dx={30} dy={0} style={{left: LAYOUT.left + 230, top: 410, width: 636}}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, lineHeight: 1, color: COLORS.text}}>HALLOWEEN</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{RUECKBLICK.date} · Frankfurt</span>
					<div style={{marginTop: 6}}>
						<SrcChip kind="stadt" text="NUR OFFIZIELLE ANGABEN" size={20} />
					</div>
				</div>
			</In>
			<div style={{position: 'absolute', left: 0, top: 640, display: 'flex', flexDirection: 'column', gap: 18}}>
				<FactRow at={atMin} value={HALLOWEEN.injured} countTo={at181 + 4} label={RUECKBLICK.injured} by={HALLOWEEN.injuredBy} icon="shield" color={CYAN} />
				<FactRow at={atGesch} value={HALLOWEEN.shopsDamaged} countTo={atBesch + 4} label={RUECKBLICK.shops} sub={RUECKBLICK.shopsSub} subAt={atPl} by={HALLOWEEN.shopsBy} icon="pin" color="#B9A8FF" />
				<FactRow at={atPol} value={HALLOWEEN.suspects} countTo={atHund + 4} label={RUECKBLICK.suspects} by={HALLOWEEN.suspectsBy} icon="doc" color="#DCE3FF" />
			</div>
			<In at={atTat + 6} dy={14} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<SrcChip kind="hinweis" text={RUECKBLICK.note.toUpperCase()} size={21} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={2} volume={0.4} />
			<Sfx name="softImpact" at={atMin} volume={0.4} />
			<Sfx name="softImpact" at={atGesch} volume={0.4} />
			<Sfx name="click" at={atPl} volume={0.36} />
			<Sfx name="softImpact" at={atPol} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Polizeibilanz 2025/26 (3D-Dashboard) */

const TILE_COLOR = [CYAN, '#9FB4FF', '#B9A8FF', ORANGE];
const TILE_ICON: P2IconName[] = ['users', 'shield', 'route', 'gavel'];

const StatTile: React.FC<{i: number; at: number; countTo: number}> = ({i, at, countTo}) => {
	const frame = useCurrentFrame();
	const t = BILANZ.tiles[i];
	const c = TILE_COLOR[i];
	const s = useSpring(at, 13, 170);
	const v = count(frame, t.value, at, countTo);
	const shown = t.prefix === 'über ' ? `${v}+` : t.prefix === 'ca. ' ? `≈ ${v}` : String(v);
	const lit = frame >= countTo ? 1 : 0;
	if (frame < at - 1) return <div style={{width: 420, height: 300}} />;
	return (
		<div style={{width: 420, height: 300, opacity: Math.min(1, s * 1.6), translate: `0 ${(1 - s) * -60}px`, scale: String(0.9 + 0.1 * s)}}>
			<div style={{position: 'relative', width: 420, height: 286, borderRadius: 26, background: 'linear-gradient(165deg, #1E2766 0%, #10153F 75%)', border: `3px solid ${withAlpha(c, 0.55 + 0.45 * lit)}`, boxShadow: `0 6px 0 #0A0D2C, 0 12px 0 #070920, 0 30px 60px rgba(0,0,0,0.6), 0 0 ${30 * lit}px ${withAlpha(c, 0.3)}, inset 0 1px 0 rgba(255,255,255,0.18)`, padding: '18px 22px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<div style={{width: 48, height: 48, borderRadius: 24, background: withAlpha(c, 0.18), border: `2.5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<P2Icon name={TILE_ICON[i]} size={28} color={c} stroke={2.8} />
					</div>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.8, color: COLORS.text}}>{t.label}</span>
				</div>
				<div style={{marginTop: 18, display: 'flex', justifyContent: 'center'}}>
					<Extruded text={shown} size={110} color={c} side={withAlpha('#000000', 0.55)} depth={9} glow={0.25 + 0.2 * lit} />
				</div>
				<div style={{marginTop: 'auto', textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{t.note}</div>
			</div>
		</div>
	);
};

export const BilanzScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', b1.to);
	const atUeber = Math.max(4, wordFrame(cues, 'über', b1.from + 50) - 8);
	const at700a = wordFrame(cues, '700', atUeber + 10);
	const atVorl = Math.max(at700a + 12, wordFrame(cues, 'Vorläufige', b2.from) - 4);
	const atKontr = wordFrame(cues, 'Kontrollen', atVorl + 40);
	const at200 = Math.max(atKontr + 4, wordFrame(cues, '200', atKontr + 12) - 6);
	const atPlatz = wordFrame(cues, 'Platzverweise', at200 + 10);
	const at73 = Math.max(atPlatz + 4, wordFrame(cues, '73', atPlatz + 18) - 6);
	const atFest = wordFrame(cues, 'Festnahmen', at73 + 10);
	const tiles = [
		{at: atUeber, to: at700a + 6},
		{at: atVorl, to: atKontr},
		{at: at200, to: atPlatz},
		{at: at73, to: atFest},
	];
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const plate = useSpring(0, 15, 120);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-b" />
			<div style={{position: 'absolute', left: -120, top: 260, opacity: 0.6, translate: `${-30 * camT}px 0`}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<div style={{position: 'absolute', inset: 0, top: 380, opacity: 0.7}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.9 + 0.05 * camT, rotate: -18 + 4 * camT}} anchor={[540, 1000]} zones={{}} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.8) 0%, rgba(4,6,20,0.35) 26%, rgba(4,6,20,0.5) 60%, rgba(4,6,20,0.85) 100%)'}} />
			<SceneTag text="BILANZ SILVESTER 2025/26" color={CYAN} icon="shield" />
			<In at={0} dy={-16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 374, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{BILANZ.title}</span>
				<SrcChip kind="polizei" text={`LAUT POLIZEI · ${BILANZ.by}`} size={21} />
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left + 6, top: 506, width: 860, opacity: Math.min(1, plate * 1.5), transform: `perspective(1800px) rotateX(${14 - 4 * camT}deg) rotateY(${-4 + 6 * camT}deg)`, transformOrigin: '50% 30%'}}>
				<div style={{display: 'grid', gridTemplateColumns: '420px 420px', gap: 20}}>
					{tiles.map((t, i) => (
						<StatTile key={i} i={i} at={t.at} countTo={t.to} />
					))}
				</div>
			</div>
			<In at={atFest + 8} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1176, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '8px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha(CYAN, 0.4)}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.3, color: COLORS.textMuted, textAlign: 'center', maxWidth: 820}}>
					{BILANZ.reasons}
				</div>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="pop" at={atUeber} volume={0.4} />
			<Sfx name="softImpact" at={at700a + 4} volume={0.4} />
			<Sfx name="pop" at={atVorl} volume={0.4} />
			<Sfx name="pop" at={at200} volume={0.4} />
			<Sfx name="pop" at={at73} volume={0.4} />
			<Sfx name="softImpact" at={atFest} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Vor Halloween festgelegt + Begründung laut Stadt */

export const VerbotScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v1 = cue(cues, 'v1', 0);
	const v2 = cue(cues, 'v2', v1.to);
	const atZonen = Math.max(2, wordFrame(cues, 'Zonen', v1.from + 10) - 6);
	const atSept = wordFrame(cues, 'September', atZonen + 30) - 4;
	const atVor = Math.max(atSept + 8, wordFrame(cues, 'vor', atSept + 20) - 4);
	const atHall = wordFrame(cues, 'Halloween', atVor + 8);
	const atGrund = Math.max(atHall + 8, wordFrame(cues, 'Grund', v2.from) - 4);
	const atMenge = wordFrame(cues, 'Menschenmengen', atGrund + 20) - 6;
	const atAngr = Math.max(atMenge + 10, wordFrame(cues, 'Angriffe', atMenge + 30) - 6);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const W = LAYOUT.width;
	const tlDraw = interpolate(frame, [0, Math.max(14, atSept)], [0.15, 1], {...clamp, easing: EASE_OUT});
	const bracket = interpolate(frame, [atVor, atVor + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const reasonsDim = interpolate(frame, [atGrund - 4, atGrund + 8], [0, 1], clamp);
	const x0 = timelineX(W, 0);
	const x1 = timelineX(W, 1);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-v" />
			<div style={{opacity: 1 - 0.55 * reasonsDim}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.96 + 0.08 * camT, rotate: -18 + 5 * camT, tilt: 56}} anchor={[540, 1130]} zones={ALL_ZONES} squares={1} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,0.92) 0%, rgba(4,6,20,0.78) 38%, rgba(4,6,20,${0.2 + 0.5 * reasonsDim}) 52%, rgba(4,6,20,${0.2 + 0.5 * reasonsDim}) 66%, rgba(4,6,20,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1196, display: 'flex', justifyContent: 'center', opacity: 1 - reasonsDim}}>
				<div style={{display: 'flex', gap: 12}}>
					<LegendChip kind="bisher" text={LEGEND.bisher} size={19} />
					<LegendChip kind="neu" text={LEGEND.neu} size={19} />
				</div>
			</div>
			<SceneTag text="FEUERWERKSVERBOT" color={ORANGE} icon="gavel" />
			<In at={0} dy={-14} style={{left: LAYOUT.left, width: W, top: 372, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 22px', borderRadius: 20, background: 'linear-gradient(165deg, #F7F4EC, #E3DED2)', boxShadow: '0 6px 0 #B9B3A4, 0 24px 50px rgba(0,0,0,0.55)', rotate: '-1.5deg'}}>
					<P2Icon name="doc" size={44} color="#1B1F3B" stroke={2.6} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: '#14141C'}}>ALLGEMEINVERFÜGUNG DER STADT</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: '#4A4A5A'}}>{VERBOT.beforeSub}</span>
					</div>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 530, opacity: interpolate(frame, [0, 6], [0, 1], clamp)}}>
				<div style={{borderRadius: 24, background: 'rgba(6,8,26,0.85)', border: `2px solid ${withAlpha('#9FB4FF', 0.3)}`}}>
					<Timeline width={W} draw={tlDraw} on={(i) => interpolate(tlDraw, [i / 5, i / 5 + 0.12], [0, 1], clamp)} focus={{beschluss: frame >= atSept ? 1 : 0, halloween: frame >= atHall ? 0.6 : 0}} dim={frame >= atSept ? 0.45 : 0} />
				</div>
				{/* Klammer 29.09. → 31.10.: „vorher“ */}
				<svg width={W} height={60} style={{position: 'absolute', left: 0, top: 256, overflow: 'visible', opacity: bracket}}>
					<path d={`M${x0},4 L${x0},26 L${x1},26 L${x1},4`} fill="none" stroke={ORANGE} strokeWidth={4} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - bracket} />
				</svg>
				<div style={{position: 'absolute', left: 0, width: W, top: 296, display: 'flex', justifyContent: 'center', opacity: bracket, scale: String(0.85 + 0.15 * bracket)}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 20px', borderRadius: 16, background: ORANGE, boxShadow: '0 5px 0 #A9501A, 0 20px 40px rgba(0,0,0,0.5)', rotate: '-2deg'}}>
						<P2Icon name="check" size={32} color={ACCENT.ink} stroke={3.2} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: ACCENT.ink, whiteSpace: 'nowrap'}}>{VERBOT.before}</span>
					</div>
				</div>
			</div>
			<In at={atGrund} dy={16} style={{left: 0, right: 0, top: 922, display: 'flex', justifyContent: 'center'}}>
				<SrcChip kind="stadt" text={VERBOT.why} size={22} />
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: W, top: 984, display: 'flex', gap: 20}}>
				{GRUENDE.map((g, i) => (
					<In key={g.title} at={i === 0 ? atMenge : atAngr} dy={30} style={{position: 'relative', flex: 1}}>
						<div style={{height: 210, boxSizing: 'border-box', padding: '16px 18px', borderRadius: 22, background: 'linear-gradient(165deg, rgba(26,33,86,0.96), rgba(10,13,40,0.96))', border: `3px solid ${withAlpha(i === 0 ? CYAN : ORANGE, 0.7)}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 8}}>
							<div style={{width: 64, height: 64, borderRadius: 32, background: withAlpha(i === 0 ? CYAN : ORANGE, 0.18), border: `3px solid ${i === 0 ? CYAN : ORANGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<P2Icon name={g.icon} size={38} color={i === 0 ? CYAN : ORANGE} stroke={2.8} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.05, color: COLORS.text}}>{g.title}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.2, color: COLORS.textMuted}}>{g.sub}</span>
						</div>
					</In>
				))}
			</div>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={2} volume={0.42} />
			<Sfx name="tick" at={atSept} volume={0.42} />
			<Sfx name="stamp" at={atVor + 4} volume={0.42} />
			<Sfx name="pop" at={atMenge} volume={0.4} />
			<Sfx name="pop" at={atAngr} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Zonenkarte bisher / Erweiterung 2026/27 */

export const ZonenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v3 = cue(cues, 'v3', 0);
	const v4 = cue(cues, 'v4', v3.to);
	const atMain = Math.max(2, wordFrame(cues, 'Mainufer', v3.from + 20) - 6);
	const atBeid = wordFrame(cues, 'beidseitig', atMain + 16) - 4;
	const atHolb = wordFrame(cues, 'Holbeinsteg', atBeid + 14) - 4;
	const atAlt = Math.max(atHolb + 12, wordFrame(cues, 'Alten', atHolb + 30) - 4);
	const atEis = Math.max(atAlt + 6, wordFrame(cues, 'Eisernem', atAlt + 24) - 4);
	const atUnt = Math.max(atEis + 6, wordFrame(cues, 'Untermainbrücke', atEis + 20) - 4);
	const atDazu = Math.max(atUnt + 10, wordFrame(cues, 'Dazu', v4.from) - 4);
	const atZeil = Math.max(atDazu + 4, wordFrame(cues, 'Zeil', atDazu + 20) - 4);
	const atHw = Math.max(atZeil + 4, wordFrame(cues, 'Hauptwache', atZeil + 10) - 4);
	const atKw = Math.max(atHw + 4, wordFrame(cues, 'Konstablerwache', atHw + 14) - 4);
	const endPull = Math.max(atKw + 14, durationInFrames - 46);
	const endWide = Math.max(endPull + 18, durationInFrames - 14);
	const cam = interpolateCamera(
		frame,
		[
			{frame: 0, cam: {...CAM_OVERVIEW, zoom: 0.94}},
			{frame: atHolb, cam: CAM_WEST},
			{frame: atUnt + 6, cam: CAM_EAST},
			{frame: atZeil + 6, cam: CAM_ZEIL},
			{frame: endPull, cam: {...CAM_ZEIL, zoom: 1.02, rotate: -10}},
			{frame: endWide, cam: {...CAM_OVERVIEW, zoom: 0.96, rotate: -12}},
			{frame: durationInFrames, cam: {...CAM_OVERVIEW, zoom: 0.95, rotate: -11}},
		],
		EASE_IN_OUT,
	);
	const bankDraw = interpolate(frame, [atBeid, atAlt + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const bisherOn = interpolate(frame, [0, 10, atDazu, atDazu + 8], [0, 0.5, 0.5, 1], clamp);
	const zones: ZoneState = {
		zeil: {on: bisherOn},
		eisernersteg: {on: Math.max(bisherOn, on(atEis))},
		nordufer: {on: 1, draw: bankDraw},
		suedufer: {on: 1, draw: bankDraw},
		holbeinsteg: {on: on(atHolb)},
		altebruecke: {on: on(atAlt)},
		untermainbruecke: {on: on(atUnt)},
	};
	const zeilFocus = frame >= atDazu ? 1 : 0;
	/** Während des Zeil-Blicks treten die Brücken-Etiketten zurück (sonst am Bildrand angeschnitten), in der Schlussübersicht kommen sie wieder. */
	const zeilFade = interpolate(frame, [atDazu, atDazu + 8, endPull, endWide], [0, 1, 1, 0], clamp);
	const bridgeLbl = (a: number) => on(a) * (1 - zeilFade);
	const labels: ZoneLabel[] = [
		{key: 'holb', at: BRIDGE_MID.holbeinsteg, text: 'HOLBEINSTEG', color: ORANGE, on: bridgeLbl(atHolb), lift: 30},
		{key: 'alt', at: BRIDGE_MID.altebruecke, text: 'ALTE BRÜCKE', color: ORANGE, on: bridgeLbl(atAlt), lift: 30},
		{key: 'eis', at: BRIDGE_MID.eisernersteg, text: 'EISERNER STEG', color: CYAN, on: on(atEis), lift: 64, dx: -46},
		{key: 'unt', at: BRIDGE_MID.untermainbruecke, text: 'UNTERMAINBRÜCKE', color: ORANGE, on: bridgeLbl(atUnt), lift: 50},
		{key: 'zeil', at: [50.11472, 8.6826], text: 'ZEIL', color: CYAN, on: on(atZeil), lift: 54, size: 24, dx: 26},
		{key: 'hw', at: SQUARES[0].at, text: 'HAUPTWACHE', color: CYAN, on: on(atHw), lift: 40, dx: -50},
		{key: 'kw', at: SQUARES[1].at, text: 'KONSTABLERWACHE', color: CYAN, on: on(atKw), lift: 70, dx: 60},
	];
	const neuBadge = interpolate(frame, [atMain, atMain + 8], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-z" />
			<ZoneMap camera={cam} anchor={[540, 880]} zones={zones} squares={on(atHw)} labels={labels} />
			<Shade top={0.88} mid={0} bottom={0.8} />
			<SceneTag text="VERBOTSZONEN" color={ORANGE} icon="pin" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap'}}>
				<LegendChip kind="bisher" text={LEGEND.bisher} on={interpolate(frame, [0, 8], [0, 1], clamp)} />
				<LegendChip kind="neu" text={LEGEND.neu} on={neuBadge} />
			</div>
			<In at={atMain} dy={-10} style={{left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '6px 18px', borderRadius: 12, background: ORANGE, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: ACCENT.ink, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', opacity: 1 - 0.4 * zeilFocus}}>NEU: BEIDE MAINUFER</div>
			</In>
			<In at={atZeil} dy={-10} style={{left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '6px 18px', borderRadius: 12, background: CYAN, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: ACCENT.ink, boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>WIE BISHER: ZEIL + PLÄTZE</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1182, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<SrcChip kind="schematisch" text={MAP_NOTE.split(' · ')[0].toUpperCase()} size={19} />
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.7), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{`${MAP_NOTE.split(' · ')[1]} · ${MAP_CREDIT}`}</span>
			</div>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="blip" at={atMain} volume={0.42} />
			<Sfx name="whoosh" at={atHolb} volume={0.3} />
			<Sfx name="pop" at={atHolb} volume={0.38} />
			<Sfx name="pop" at={atAlt} volume={0.38} />
			<Sfx name="pop" at={atEis} volume={0.36} />
			<Sfx name="pop" at={atUnt} volume={0.36} />
			<Sfx name="whoosh" at={atDazu} volume={0.3} />
			<Sfx name="blip" at={atZeil} volume={0.4} />
			<Sfx name="click" at={atHw} volume={0.36} />
			<Sfx name="click" at={atKw} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: 20 bis 6 Uhr + Kategorie F2 */

const F2_KINDS = ['rakete', 'batterie', 'fontaene', 'knaller'] as const;

export const UhrzeitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v5 = cue(cues, 'v5', 0);
	const at20 = Math.max(2, wordFrame(cues, '20', v5.from + 6) - 4);
	const at6 = Math.max(at20 + 8, wordFrame(cues, '6', at20 + 14) - 2);
	const atKat = Math.max(at6 + 8, wordFrame(cues, 'Kategorie', at6 + 30) - 6);
	const atF2 = Math.max(atKat + 6, wordFrame(cues, 'F2', atKat + 16) - 4);
	const atVerb = Math.max(atF2 + 6, wordFrame(cues, 'verboten', atF2 + 14) - 4);
	const atOffen = Math.max(atVerb + 8, wordFrame(cues, 'offen', atVerb + 20) - 4);
	const arc = interpolate(frame, [at20, at6 + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const clock = useSpring(0, 14, 150);
	const hoursOn = interpolate(frame, [at6 + 2, at6 + 12], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-u" />
			<NightBg seed="sv-u2" />
			<div style={{position: 'absolute', left: -120, top: 250, opacity: 0.5, translate: `${-20 * camT}px 0`}}>
				<FrankfurtSkyline width={1320} litRatio={0.4} />
			</div>
			<div style={{opacity: 0.9}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.92 + 0.05 * camT, rotate: -10 - 4 * camT}} anchor={[540, 1180]} zones={ALL_ZONES} squares={1} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.82) 0%, rgba(4,6,20,0.35) 22%, rgba(4,6,20,0.55) 40%, rgba(4,6,20,0.45) 70%, rgba(4,6,20,0.85) 100%)'}} />
			<SceneTag text="UHRZEIT + VERBOT" color={YELLOW} icon="clock" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 380, opacity: Math.min(1, clock * 1.5), scale: String(0.8 + 0.2 * clock), transform: `perspective(1200px) rotateY(${12 - 8 * camT}deg)`}}>
				<NightClock size={330} arc={arc} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left + 360, width: 506, top: 392, display: 'flex', flexDirection: 'column', gap: 12}}>
				{[
					{t: REGEL.from, d: '31.12.', at: at20},
					{t: REGEL.to, d: '01.01.', at: at6},
				].map((r, i) => {
					const lit = interpolate(frame, [r.at, r.at + 8], [0, 1], clamp);
					const base = interpolate(frame, [i * 3, i * 3 + 8], [0, 1], clamp);
					return (
						<div key={r.t} style={{display: 'flex', alignItems: 'baseline', gap: 12, opacity: base * (0.45 + 0.55 * lit), translate: `${(1 - base) * 30}px 0`, scale: String(1 + 0.06 * lit * (1 - interpolate(frame, [r.at + 8, r.at + 20], [0, 1], clamp)))}}>
							<Extruded text={r.t} size={84} color={lit > 0.5 ? COLORS.text : '#9FA8D8'} side="#2C3470" depth={7} glow={0.1 + 0.2 * lit} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{r.d}</span>
						</div>
					);
				})}
				<div style={{opacity: hoursOn, scale: String(0.8 + 0.2 * hoursOn), transformOrigin: '0% 50%'}}>
					<Pill text={UHR.hoursLabel} color={ORANGE} icon="clock" size={30} solid />
				</div>
			</div>
			<In at={atKat} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 776}}>
				<div style={{padding: '14px 20px 16px', borderRadius: 24, background: 'linear-gradient(165deg, rgba(26,33,86,0.96), rgba(10,13,40,0.96))', border: `3px solid ${withAlpha(ORANGE, 0.7)}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
						<div style={{padding: '2px 14px 4px', borderRadius: 12, background: ORANGE, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: ACCENT.ink}}>{REGEL.category}</div>
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>KATEGORIE {REGEL.category}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{REGEL.categorySub} · laut Stadt</span>
						</div>
					</div>
					<div style={{marginTop: 14, display: 'flex', justifyContent: 'space-between'}}>
						{F2_KINDS.map((k, i) => {
							const s = interpolate(frame, [atF2 + i * 3, atF2 + i * 3 + 8], [0, 1], {...clamp, easing: EASE_OUT});
							return (
								<div key={k} style={{width: 196, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: s, translate: `0 ${(1 - s) * 16}px`}}>
									<F2Glyph kind={k} size={78} color="#FFD9B8" />
									<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: COLORS.text}}>{REGEL.examples[i]}</span>
								</div>
							);
						})}
					</div>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1100, display: 'flex', justifyContent: 'center', gap: 16}}>
				{REGEL.banned.map((b, i) => (
					<In key={b} at={i === 0 ? atVerb : atOffen} dy={18} style={{position: 'relative'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.95)', border: `3px solid ${SV.red}`, boxShadow: '0 14px 32px rgba(0,0,0,0.5)'}}>
							<Cross size={36} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{b}</span>
						</div>
					</In>
				))}
			</div>
			<In at={atOffen + 10} dy={10} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.7)}}>{`${REGEL.prev} (${REGEL.prevBy})`}</span>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="tick" at={at20} volume={0.45} />
			<Sfx name="tick" at={at6} volume={0.45} />
			<Sfx name="pop" at={atKat} volume={0.4} />
			<Sfx name="click" at={atF2} volume={0.38} />
			<Sfx name="stamp" at={atVerb} volume={0.4} />
			<Sfx name="stamp" at={atOffen} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Maßnahmen (nur allgemein) */

const MRow: React.FC<{at: number; icon: P2IconName; title: string; sub: string; color: string; kind: SrcKind}> = ({at, icon, title, sub, color, kind}) => (
	<In at={at} dx={-36} dy={0} style={{position: 'relative'}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 18px', borderRadius: 20, background: 'rgba(8,10,28,0.93)', border: `2.5px solid ${withAlpha(color, 0.65)}`, boxShadow: '0 14px 34px rgba(0,0,0,0.5)'}}>
			<div style={{width: 56, height: 56, borderRadius: 28, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
				{kind === 'offen' ? <QMark size={36} /> : <P2Icon name={icon} size={32} color={color} stroke={2.8} />}
			</div>
			<div style={{display: 'flex', flexDirection: 'column', flex: 1}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.08, color: kind === 'offen' ? AMBER : COLORS.text}}>{title}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{sub}</span>
			</div>
			{kind !== 'offen' ? <SrcChip kind={kind} size={17} /> : null}
		</div>
	</In>
);

export const MassnahmenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const m1 = cue(cues, 'm1', 0);
	const m2 = cue(cues, 'm2', m1.to);
	const atVerst = Math.max(2, wordFrame(cues, 'verstärkt', m1.from + 16) - 8);
	const atIM = Math.max(atVerst + 8, wordFrame(cues, 'Innenministerium', atVerst + 30) - 6);
	const atGross = Math.max(atIM + 6, wordFrame(cues, 'Großeinsatz', atIM + 30) - 6);
	const atSperr = Math.max(atGross + 14, wordFrame(cues, 'Sperrungen', m2.from) - 6);
	const atBus = Math.max(atSperr + 10, wordFrame(cues, 'Bus', atSperr + 40) - 6);
	const atOepnv = Math.max(atSperr + 12, wordFrame(cues, 'Main', atSperr + 14));
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const vanX = interpolate(frame, [0, durationInFrames], [120, 60], clamp);
	const busIn = interpolate(frame, [atOepnv - 4, atBus + 10], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-m" />
			<div style={{position: 'absolute', left: -140, top: 250, opacity: 0.5, translate: `${-24 * camT}px 0`}}>
				<FrankfurtSkyline width={1360} litRatio={0.4} />
			</div>
			{/* Straße als Bühne für die Fahrzeug-Illustrationen */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 690, height: 90, background: 'linear-gradient(#1A1F4A, #0B0E2A)', borderTop: `2px solid ${withAlpha('#9FB4FF', 0.3)}`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 730, height: 4, background: `repeating-linear-gradient(90deg, ${withAlpha('#FFFFFF', 0.4)} 0 40px, transparent 40px 80px)`, translate: `${-frame * 3}px 0`}} />
			<div style={{position: 'absolute', left: vanX, top: 548}}>
				<PoliceVan width={330} />
			</div>
			<div style={{position: 'absolute', left: interpolate(busIn, [0, 1], [1100, 560]), top: 556, opacity: Math.min(1, busIn * 2)}}>
				<CityBus width={360} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.88) 0%, rgba(4,6,20,0.15) 22%, rgba(4,6,20,0.1) 38%, rgba(4,6,20,0.75) 44%, rgba(4,6,20,0.85) 100%)'}} />
			<div style={{position: 'absolute', right: 160, top: 476, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, letterSpacing: 1.5, color: withAlpha('#FFFFFF', 0.6)}}>ILLUSTRATION</div>
			<SceneTag text="MASSNAHMEN" color={CYAN} icon="shield" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 808, display: 'flex', flexDirection: 'column', gap: 12}}>
				<MRow at={atVerst} icon={MASSNAHMEN[0].icon} title={MASSNAHMEN[0].title} sub={MASSNAHMEN[0].sub} color={CYAN} kind="angekuendigt" />
				<MRow at={atGross} icon={MASSNAHMEN[1].icon} title={MASSNAHMEN[1].title} sub={MASSNAHMEN[1].sub} color="#B9A8FF" kind="angekuendigt" />
				<MRow at={atGross + 16} icon="info" title="ZAHL DER KRÄFTE: OFFEN" sub={KRAEFTE_OFFEN.split(': ')[1]} color={AMBER} kind="offen" />
				<MRow at={atSperr} icon={MASSNAHMEN[2].icon} title="VERKEHRSSPERRUNGEN AM MAIN" sub={MASSNAHMEN[2].sub} color={ORANGE} kind="stadt" />
			</div>
			<In at={atOepnv} dy={-30} style={{left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<Pill text={OEPNV.title} color={GREEN} icon="route" size={32} solid />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.text, textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{OEPNV.sub}</span>
				</div>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="pop" at={atVerst} volume={0.4} />
			<Sfx name="pop" at={atGross} volume={0.4} />
			<Sfx name="click" at={atGross + 16} volume={0.36} />
			<Sfx name="pop" at={atSperr} volume={0.4} />
			<Sfx name="whoosh" at={atOepnv - 4} volume={0.3} />
			<Sfx name="softImpact" at={atOepnv} volume={0.38} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Ausblick – BESTÄTIGT / NOCH OFFEN */

const StatusCol: React.FC<{title: string; color: string; rows: readonly string[]; at: number[]; ok: boolean; head: number}> = ({title, color, rows, at, ok, head}) => {
	const frame = useCurrentFrame();
	return (
	<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 12}}>
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '10px 14px', borderRadius: 18, background: withAlpha(color, 0.18), border: `3px solid ${color}`, opacity: Math.min(1, head * 1.6)}}>
			{ok ? <Check size={36} /> : <QMark size={36} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, letterSpacing: 1, color}}>{title}</span>
		</div>
		{rows.map((r, i) => {
			const s = interpolate(frame, [at[i], at[i] + 7], [0, 1], {...clamp, easing: EASE_OUT});
			return (
				<div key={r} style={{minHeight: 104, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 18, background: 'rgba(8,10,28,0.93)', border: `2px solid ${withAlpha(color, 0.5)}`, opacity: s, translate: `0 ${(1 - s) * 18}px`}}>
					{ok ? <Check size={30} /> : <QMark size={30} />}
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 25, lineHeight: 1.15, color: COLORS.text}}>{r}</span>
				</div>
			);
		})}
	</div>
);
};

export const AusblickScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const atVoll = Math.max(4, wordFrame(cues, 'voll', a1.from + 6) - 4);
	const atNacht = Math.max(atVoll + 6, wordFrame(cues, 'Nacht', atVoll + 20) - 4);
	const offenAt = [Math.max(6, atVoll - 10), atVoll, atNacht];
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const head = useSpring(0, 14, 180);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="sv-a" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.45}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<div style={{opacity: 0.9}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.9 + 0.05 * camT, rotate: -16 + 3 * camT}} anchor={[540, 1180]} zones={ALL_ZONES} squares={1} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.82) 0%, rgba(4,6,20,0.45) 26%, rgba(4,6,20,0.5) 60%, rgba(4,6,20,0.85) 100%)'}} />
			<SceneTag text="AUSBLICK" color={YELLOW} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 384, display: 'flex', gap: 18}}>
				<StatusCol title="BESTÄTIGT" color={GREEN} rows={STATUS.bestaetigt} at={[2, 5, 8]} ok head={head} />
				<StatusCol title="NOCH OFFEN" color={AMBER} rows={STATUS.offen} at={offenAt} ok={false} head={head} />
			</div>
			<In at={atNacht + 4} dy={10} style={{left: 0, right: 0, top: 1006, display: 'flex', justifyContent: 'center'}}>
				<SrcChip kind="stadt" text={STAND.label.toUpperCase()} size={20} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={2} volume={0.4} />
			{offenAt.map((a, i) => (
				<Sfx key={i} name="click" at={a} volume={0.34} />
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
			<NightBg seed="sv-o" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.45}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<div style={{opacity: 0.9 - 0.25 * dim}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.92, rotate: -14 + frame / 60}} anchor={[540, 1120]} zones={ALL_ZONES} squares={1} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,0.8) 0%, rgba(4,6,20,0.3) 24%, rgba(4,6,20,${0.25 + 0.25 * dim}) 45%, rgba(4,6,20,${0.3 + 0.3 * dim}) 75%, rgba(4,6,20,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, lineHeight: 1.08, color: COLORS.text}}>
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

/** Zonenfarben für Tests (Legende bisher/neu). */
export const LEGEND_COLORS: Record<ZoneKind, string> = ZONE_COLOR;
