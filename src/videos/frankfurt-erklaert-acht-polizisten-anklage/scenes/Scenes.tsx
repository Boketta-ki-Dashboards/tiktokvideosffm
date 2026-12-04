import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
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
import {FolderStack, JusticeScale} from '../../frankfurt-erklaert-eine-woche-danach/visuals/Investigation';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, EINSTIEG, ERGEBNIS, type InfoKind, KIND_LABEL, OUTRO, STAND, VERFAHREN_TEXT} from '../content';
import {ACHT_COVER_LAYOUT} from '../cover-layout';
import {ANKLAGEN, BEKANNT, DIENSTRECHT, EINSTELLUNG, ERMITTLUNG, NEUAUFSTELLUNG, STELLUNGNAHMEN, TIMELINE, VERFAHREN} from '../data/anklagen.ts';
import {CAM_REVIER, CAM_SKYLINE, CAM_ZEIL_OST, CAM_ZEIL_WEST, CaseFile, CaseTimeline, ORT_TAGS, PatrolCarOutline, PersonGlyph, RevierCity, RevierFacade, RV, type TLItem} from '../visuals/Revier';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/** Farben der drei Anklagen (neutral unterscheidbar, keine Schuld-Ampel). */
const AK_COLOR = ['#FF9F6E', RV.cyan, RV.violet] as const;
/** Angeschuldigte vs. eingestellt: zwei neutrale Farben (kein Rot, kein Grün). */
const C_ANGE = RV.cyan;
const C_EIN = RV.violet;

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#23) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const KIND_COLOR: Record<InfoKind, string> = {stand: '#DCE3FF', vorwurf: RV.amber, dienstrecht: RV.cyan, laufend: '#9FB4FF', offen: RV.amber, symbolisch: '#AEB8E6'};
const KIND_ICON: Record<InfoKind, P2IconName> = {stand: 'doc', vorwurf: 'info', dienstrecht: 'gavel', laufend: 'clock', offen: 'info', symbolisch: 'line'};

const QMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = RV.amber}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.66, color, lineHeight: 1, flexShrink: 0}}>?</div>
);

const Check: React.FC<{size?: number}> = ({size = 30}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(RV.green, 0.18), border: `2.5px solid ${RV.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		<P2Icon name="check" size={size * 0.72} color={RV.green} stroke={3.2} />
	</div>
);

const KindChip: React.FC<{kind: InfoKind; text?: string; size?: number}> = ({kind, text, size = 20}) => {
	const c = KIND_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(8,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KIND_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{text ?? KIND_LABEL[kind]}</span>
		</div>
	);
};

/** Räumliche Zahl: gestapelte Schatten als Extrusion, weiche Lichtkante, Schlagschatten. */
const Extruded: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number}> = ({text, size, color, side = '#6B4E00', depth = 10, glow = 0.35}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.7), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>
			{text}
		</span>
	);
};

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to`) – kein stehendes „0“. */
const count = (frame: number, value: number, from: number, to: number) => Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [Math.min(value, 1), value], {...clamp, easing: EASE_OUT}));

const NightBg: React.FC<{seed: string}> = ({seed}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #262C72 0%, #141848 52%, #070A20 100%)'}} />
		<Stars seed={seed} n={44} height={620} />
	</>
);

/** „Dokumentenwelt“: helleres Blau mit Raster und langsam treibenden Blättern (abstrakt, ohne Text). */
const DocWorld: React.FC<{seed: string; tint?: string}> = ({seed, tint = '#1E2766'}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse 110% 70% at 50% 40%, ${tint} 0%, #151B4C 55%, #0B0F2E 100%)`, overflow: 'hidden'}}>
			<AbsoluteFill style={{backgroundImage: `linear-gradient(${withAlpha('#9FB4FF', 0.06)} 2px, transparent 2px), linear-gradient(90deg, ${withAlpha('#9FB4FF', 0.06)} 2px, transparent 2px)`, backgroundSize: '72px 72px', translate: `0 ${(frame * 0.6) % 72}px`}} />
			{new Array(9).fill(0).map((_, i) => {
				const x = random(`${seed}x${i}`) * 1080;
				const y = random(`${seed}y${i}`) * 1900;
				const r = (random(`${seed}r${i}`) - 0.5) * 30;
				const dy = -frame * (0.3 + random(`${seed}s${i}`) * 0.5);
				return (
					<div key={i} style={{position: 'absolute', left: x - 70, top: ((y + dy) % 1950 + 1950) % 1950 - 60, width: 140, height: 180, borderRadius: 8, background: withAlpha('#DCE3FF', 0.05), border: `1px solid ${withAlpha('#DCE3FF', 0.1)}`, rotate: `${r}deg`}}>
						{[0.2, 0.34, 0.48, 0.62].map((t) => (
							<div key={t} style={{position: 'absolute', left: 16, top: 180 * t, width: 100 - t * 60, height: 6, borderRadius: 3, background: withAlpha('#DCE3FF', 0.08)}} />
						))}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const SmallNote: React.FC<{text: string; top: number; color?: string}> = ({text, top, color = withAlpha('#FFFFFF', 0.7)}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

const COVER_CAM: PlaneCamera = {...CAM_ZEIL_OST, zoom: 1.1, tilt: 60, rotate: -14};

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker „1. POLIZEIREVIER FRANKFURT“, räumliche „8“ + „POLIZISTEN ANGEKLAGT!“,
 * stilisierte Revier-Außenansicht über der nächtlichen Zeil, Plakette „3 ANKLAGEN · ANKLAGE ≠ VERURTEILUNG“, Logo + Account; im PNG zusätzlich die
 * Themenzeile. `morph` blendet die Texte aus und fährt die Karte zur Skyline-Perspektive.
 */
export const AchtCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = ACHT_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const cam = interpolateCamera(m * 100, [
		{frame: 0, cam: {...COVER_CAM, rotate: (COVER_CAM.rotate ?? 0) + Math.sin(frame / 50) * 1.2}},
		{frame: 100, cam: CAM_SKYLINE},
	], (t) => t);
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="ak-cover" />
			<RevierCity camera={cam} anchor={[540, 1080]} zeil={1} revier={1} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,${0.45 * text}) 0%, rgba(6,8,24,${0.2 * text}) 15%, rgba(6,8,24,${0.78 * text}) 26%, rgba(6,8,24,${0.8 * text}) 46%, rgba(6,8,24,${0.35 * text}) 56%, rgba(6,8,24,${0.6 * text}) 64%, rgba(6,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.15, letterSpacing: 1, color: RV.blue, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28}}>
					<Extruded text={COVER.num} size={L.numSize} color={YELLOW} depth={14} />
					<div style={{display: 'flex', flexDirection: 'column', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.02, letterSpacing: -1, color: COLORS.text, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
						<span>POLIZISTEN</span>
						<span style={{color: YELLOW}}>ANGEKLAGT!</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: (1080 - L.facadeWidth) / 2, top: L.facadeTop, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.6))'}}>
					<RevierFacade width={L.facadeWidth} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${RV.blue}`}}>
						<P2Icon name="gavel" size={30} color={RV.blue} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.5, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="doc" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Einstieg – Skyline → Zeil → Revier */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 40);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 14], [0, 1], clamp);
	const meta = interpolate(frame, [e1.from - 10, e1.from], [1, 0], clamp);
	const after = frame >= morphAt + 10;
	const atAcht = Math.max(morphAt + 8, wordFrame(cues, 'acht', e1.from + 6) - 4);
	const atRevier = Math.max(atAcht + 10, wordFrame(cues, 'Polizeireviers', e1.from + 40) - 4);
	const atZeil = Math.max(atRevier + 6, wordFrame(cues, 'Zeil', atRevier + 20) - 4);
	const atStA = Math.max(atZeil + 6, wordFrame(cues, 'Staatsanwaltschaft', atZeil + 12) - 4);
	const atDrei = Math.max(atStA + 6, wordFrame(cues, 'drei', atStA + 20) - 4);
	const atErhoben = Math.max(atDrei + 6, wordFrame(cues, 'erhoben', atDrei + 16) - 2);
	const cam = interpolateCamera(
		frame,
		[
			{frame: morphAt + 10, cam: CAM_SKYLINE},
			{frame: atRevier, cam: CAM_ZEIL_WEST},
			{frame: atZeil + 6, cam: CAM_ZEIL_OST},
			{frame: atDrei, cam: CAM_REVIER},
			{frame: durationInFrames, cam: {...CAM_REVIER, zoom: CAM_REVIER.zoom * 1.06}},
		],
		EASE_IN_OUT,
	);
	const zeilDraw = interpolate(frame, [morphAt + 6, atZeil + 10], [0, 1], {...clamp, easing: EASE_OUT});
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const facade = useSpring(atStA, 14, 150);
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<NightBg seed="ak-e" />
					<div style={{position: 'absolute', left: -110, top: 300, opacity: 0.55, translate: `${-30 * interpolate(frame, [0, durationInFrames], [0, 1], clamp)}px 0`}}>
						<FrankfurtSkyline width={1300} litRatio={0.45} />
					</div>
					<RevierCity camera={cam} anchor={[540, 1000]} zeil={zeilDraw} revier={on(atRevier)} tags={ORT_TAGS({hw: on(morphAt + 14), kw: on(atZeil), revier: on(atRevier)})} />
					<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.82) 0%, rgba(6,8,24,0.25) 30%, rgba(6,8,24,0.05) 45%, rgba(6,8,24,0.05) 62%, rgba(6,8,24,0.8) 100%)'}} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 16 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 10, morphAt + 16], [1, 0], clamp) : 1}}>
					<AchtCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="1. POLIZEIREVIER · ZEIL" color={RV.blue} icon="pin" />
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
						<In at={atAcht} dy={24} style={{position: 'relative'}}>
							<div style={{display: 'flex', alignItems: 'flex-end', gap: 12}}>
								<Extruded text={String(ERMITTLUNG.angeschuldigte)} size={170} color={YELLOW} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text, marginBottom: 14}}>BEAMTE</span>
							</div>
						</In>
						<In at={atDrei} dy={24} style={{position: 'relative'}}>
							<div style={{display: 'flex', alignItems: 'flex-end', gap: 12}}>
								<Extruded text={String(ERMITTLUNG.anklagen)} size={170} color={RV.blue} side="#163A6E" />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text, marginBottom: 14}}>ANKLAGEN</span>
							</div>
						</In>
					</div>
					<In at={Math.min(atErhoben, atDrei + 8)} dy={14} style={{left: 0, right: 0, top: 580, display: 'flex', justifyContent: 'center'}}>
						<KindChip kind="stand" text={BEKANNT.label.toUpperCase()} size={21} />
					</In>
					<div style={{position: 'absolute', left: 340, top: 900, opacity: Math.min(1, facade * 1.6), scale: String(0.7 + 0.3 * facade), transformOrigin: '50% 100%'}}>
						<div style={{filter: 'drop-shadow(0 18px 36px rgba(0,0,0,0.65))'}}>
							<RevierFacade width={400} />
						</div>
						<div style={{marginTop: 4, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, letterSpacing: 1, color: withAlpha('#FFFFFF', 0.65)}}>ILLUSTRATION · stilisierte Außenansicht</div>
					</div>
					<SmallNote text="Karte: © OpenStreetMap-Mitwirkende" top={1238} />
				</>
			) : null}
			<Sfx name="softImpact" at={0} volume={0.5} />
			<Sfx name="whoosh" at={morphAt} volume={0.4} />
			<Sfx name="pop" at={atAcht} volume={0.42} />
			<Sfx name="whoosh" at={atRevier} volume={0.3} />
			<Sfx name="blip" at={atRevier + 4} volume={0.4} />
			<Sfx name="pop" at={atDrei} volume={0.42} />
			<Sfx name="click" at={atErhoben} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Ermittlungsbeginn – Monitoring + Zeitleiste */

const TL_COLORS = [RV.amber, '#C9D4FF', '#C9D4FF', YELLOW];

export const ErmittlungScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const h1 = cue(cues, 'h1', 0);
	const h2 = cue(cues, 'h2', h1.to);
	const atMon = Math.max(2, wordFrame(cues, 'Monitoring', h1.from + 30) - 6);
	const at15 = Math.max(atMon + 8, wordFrame(cues, '15', h2.from + 16) - 4);
	const atFeb = Math.max(at15 + 6, wordFrame(cues, 'Februar', at15 + 20) - 4);
	const at2025 = Math.max(atFeb + 6, wordFrame(cues, '2025', atFeb + 30));
	const items: TLItem[] = TIMELINE.map((t, i) => ({date: t.date, title: t.title, sub: t.sub, color: TL_COLORS[i]}));
	const draw = interpolate(frame, [0, Math.max(20, at2025)], [0.1, 1], {...clamp, easing: EASE_OUT});
	const flag = interpolate(frame, [atMon, atMon + 10], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<DocWorld seed="ak-m" />
			<SceneTag text="ERMITTLUNGSBEGINN" color={RV.amber} icon="doc" />
			{/* Monitoring: neutrale Berichtssymbole, eines fällt auf → Ermittlungsakte */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, height: 250, borderRadius: 24, background: 'rgba(8,10,28,0.78)', border: `2px solid ${withAlpha('#9FB4FF', 0.3)}`, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 26, top: 22, display: 'flex', gap: 16}}>
					{new Array(6).fill(0).map((_, i) => {
						const hot = i === 3;
						const s = interpolate(frame, [i * 2, i * 2 + 8], [0, 1], clamp);
						return (
							<div key={i} style={{position: 'relative', width: 62, height: 80, borderRadius: 8, background: hot ? withAlpha(RV.amber, 0.18 * flag) : 'rgba(220,227,255,0.08)', border: `2.5px solid ${hot && flag > 0 ? RV.amber : withAlpha('#DCE3FF', 0.35)}`, opacity: s, scale: String(hot ? 1 + 0.12 * flag : 1)}}>
								{[0.24, 0.42, 0.6, 0.78].map((t) => (
									<div key={t} style={{position: 'absolute', left: 10, top: 80 * t, width: 42 - t * 16, height: 5, borderRadius: 3, background: withAlpha('#DCE3FF', 0.35)}} />
								))}
								{hot && flag > 0 ? (
									<div style={{position: 'absolute', right: -14, top: -14, width: 32, height: 32, borderRadius: 16, background: RV.amber, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: RV.ink, scale: String(flag)}}>!</div>
								) : null}
							</div>
						);
					})}
				</div>
				<svg width={140} height={60} style={{position: 'absolute', left: 520, top: 40, opacity: flag}}>
					<path d="M6 30 L120 30" stroke={RV.amber} strokeWidth={5} strokeLinecap="round" strokeDasharray="12 8" />
					<path d="M112 18 L132 30 L112 42 Z" fill={RV.amber} />
				</svg>
				<div style={{position: 'absolute', left: 680, top: 10, opacity: flag, scale: String(0.8 + 0.2 * flag)}}>
					<FolderStack width={150} n={3} color={RV.amber} />
				</div>
				<div style={{position: 'absolute', left: 26, top: 134, display: 'flex', flexDirection: 'column', gap: 8, opacity: interpolate(frame, [atMon - 4, atMon + 6], [0, 1], clamp)}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, color: COLORS.text}}>INTERNES MONITORING</span>
					<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>Amtsdelikte + Widerstände</span>
						<KindChip kind="stand" text="LAUT INNENMINISTERIUM" size={17} />
					</div>
				</div>
			</div>
			{/* Zeitleiste */}
			<div style={{position: 'absolute', left: LAYOUT.left, top: 660}}>
				<div style={{borderRadius: 24, background: 'rgba(8,10,28,0.82)', border: `2px solid ${withAlpha('#9FB4FF', 0.3)}`}}>
					<CaseTimeline width={LAYOUT.width} items={items} draw={draw} on={(i) => interpolate(draw, [i / 4, i / 4 + 0.15], [0, 1], clamp)} focus={frame >= atFeb ? 0 : -1} />
				</div>
			</div>
			{/* Kennzahlen */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 970, display: 'flex', gap: 18}}>
				{[
					{n: ERMITTLUNG.tatkomplexe, label: 'TATKOMPLEXE', at: 10, to: at15 + 4},
					{n: ERMITTLUNG.geschaedigte, label: 'MUTMASSLICH GESCHÄDIGTE', at: 16, to: at15 + 16},
				].map((k) => (
					<In key={k.label} at={k.at} dy={24} style={{position: 'relative', flex: 1}}>
						<div style={{height: 150, boxSizing: 'border-box', borderRadius: 22, padding: '12px 18px', background: 'linear-gradient(165deg, rgba(30,39,102,0.96), rgba(12,16,46,0.96))', border: `3px solid ${withAlpha(RV.amber, 0.6)}`, display: 'flex', alignItems: 'center', gap: 16}}>
							<Extruded text={String(count(frame, k.n, k.at, k.to))} size={96} color={RV.amber} side="#6B4E00" depth={8} glow={0.2} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.1, color: COLORS.text}}>{k.label}</span>
						</div>
					</In>
				))}
			</div>
			<In at={atFeb + 4} dy={10} style={{left: 0, right: 0, top: 1140, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="stand" text={`${ERMITTLUNG.video.toUpperCase()} · ${ERMITTLUNG.videoBy}`} size={16} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={2} volume={0.4} />
			<Sfx name="blip" at={atMon} volume={0.42} />
			<Sfx name="softImpact" at={at15} volume={0.4} />
			<Sfx name="tick" at={atFeb} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Akten-Bausteine */

const PersonRow: React.FC<{n: number; color: string; at: number; size?: number}> = ({n, color, at, size = 54}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{display: 'flex', gap: 12}}>
			{new Array(n).fill(0).map((_, i) => {
				const s = interpolate(frame, [at + i * 3, at + i * 3 + 8], [0, 1], {...clamp, easing: EASE_OUT});
				return (
					<div key={i} style={{opacity: s, translate: `0 ${(1 - s) * 16}px`}}>
						<PersonGlyph size={size} color={color} />
					</div>
				);
			})}
		</div>
	);
};

const FileHeader: React.FC<{nr: number; color: string; at: number}> = ({nr, color, at}) => {
	const a = ANKLAGEN[nr - 1];
	return (
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px 6px'}}>
			<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 12}}>
					<Extruded text={String(a.personen)} size={84} color={color} side={withAlpha('#000000', 0.55)} depth={7} glow={0.2} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text}}>{a.personen === 1 ? 'ANGESCHULDIGTER' : 'ANGESCHULDIGTE'}</span>
				</div>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{a.zusammensetzung}</span>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8}}>
				<PersonRow n={a.personen} color={withAlpha(color, 0.9)} at={at} size={a.personen > 3 ? 38 : 48} />
				<div style={{padding: '5px 12px', borderRadius: 10, background: withAlpha(color, 0.16), border: `2px solid ${color}`, textAlign: 'right'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text}}>{a.gericht}</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color}}>{a.spruchkoerper}</div>
				</div>
			</div>
		</div>
	);
};

/** Einblendung, die ihren Platz von Anfang an reserviert (kein Springen des Layouts). */
const Reveal: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number}> = ({at, children, dx = 0, dy = 16}) => {
	const s = useSpring(at, 13, 180);
	return <div style={{opacity: Math.min(1, s * 1.7), translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`}}>{children}</div>;
};

const VorwurfCard: React.FC<{at: number; text: string; color: string; icon?: P2IconName}> = ({at, text, color, icon = 'info'}) => (
	<Reveal at={at} dx={-30} dy={0}>
		<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 16, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha(color, 0.6)}`}}>
			<P2Icon name={icon} size={30} color={color} stroke={2.6} />
			<span style={{flex: 1, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 25, lineHeight: 1.15, color: COLORS.text}}>{text}</span>
			<KindChip kind="vorwurf" size={15} />
		</div>
	</Reveal>
);

const TatbestandRow: React.FC<{at: number; items: string[]; color: string}> = ({at, items, color}) => (
	<Reveal at={at} dy={14}>
		<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 16, letterSpacing: 1.2, color: COLORS.textMuted, marginBottom: 6}}>TATBESTÄNDE IM KOMPLEX (LAUT ANKLAGE)</div>
		<div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
			{items.map((t) => (
				<span key={t} style={{padding: '5px 12px', borderRadius: 10, background: withAlpha(color, 0.12), border: `1.5px solid ${withAlpha(color, 0.6)}`, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{t}</span>
			))}
		</div>
	</Reveal>
);

/** Fortschritt der drei Akten (oben rechts unter der Kopfzeile). */
const FileTabs: React.FC<{active: number; done: number[]}> = ({active, done}) => (
	<div style={{position: 'absolute', right: 150, top: 372, display: 'flex', gap: 8}}>
		{[1, 2, 3].map((n) => (
			<div key={n} style={{width: 52, height: 40, borderRadius: '10px 10px 4px 4px', background: n === active ? AK_COLOR[n - 1] : withAlpha(AK_COLOR[n - 1], done.includes(n) ? 0.45 : 0.15), border: `2px solid ${AK_COLOR[n - 1]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: n === active ? RV.ink : COLORS.text}}>{n}</div>
		))}
	</div>
);

/* ------------------------------------------------------------------ Szene 3a: Anklage 1 */

export const Anklage1Scene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const a2 = cue(cues, 'a2', a1.to);
	const atVier = Math.max(10, wordFrame(cues, 'Vier', a1.from + 40) - 4);
	const atBer = Math.max(atVier + 16, wordFrame(cues, 'Berichten', a2.from + 30) - 10);
	const atMesser = Math.max(atBer + 6, wordFrame(cues, 'Messerdrohung', atBer + 14) - 4);
	const atErf = Math.max(atMesser + 6, wordFrame(cues, 'erfunden', atMesser + 16) - 4);
	const open = interpolate(frame, [0, 14], [0, 1], {...clamp, easing: EASE_OUT});
	const c = AK_COLOR[0];
	const cmp = interpolate(frame, [atBer, atBer + 10], [0, 1], clamp);
	const stamp = interpolate(frame, [atErf, atErf + 8], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<DocWorld seed="ak-1" tint="#2A2560" />
			<SceneTag text="ANKLAGE 1" color={c} icon="doc" />
			<FileTabs active={1} done={[]} />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 426}}>
				<CaseFile width={LAYOUT.width} height={730} open={open} nr={1} color={c}>
					<FileHeader nr={1} color={c} at={8} />
					<div style={{padding: '6px 20px', display: 'flex', flexDirection: 'column', gap: 12}}>
						<TatbestandRow at={16} items={ANKLAGEN[0].tatbestaende} color={c} />
						<VorwurfCard at={atVier} text="Mutmaßlich grundlose Schläge gegen einen kontrollierten Mann" color={c} />
						{/* Gegenüberstellung: Dienstbericht vs. Ermittlungsergebnis (symbolisch) */}
						<div style={{position: 'relative', opacity: cmp, translate: `0 ${(1 - cmp) * 20}px`, display: 'flex', gap: 12, alignItems: 'stretch'}}>
							<div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: 'linear-gradient(170deg, #F4F1E8, #E2DDD0)', color: RV.ink}}>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, letterSpacing: 1, color: '#4A5078'}}>ANGABEN IM DIENSTBERICHT</div>
								<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: RV.ink}}>„Messerdrohung“</div>
								{[0.9, 0.7].map((w) => (
									<div key={w} style={{marginTop: 8, height: 6, width: `${w * 100}%`, borderRadius: 3, background: 'rgba(20,20,28,0.18)'}} />
								))}
							</div>
							<div style={{width: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, color: RV.amber}}>≠</div>
							<div style={{flex: 1, padding: '12px 14px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2px solid ${withAlpha(RV.amber, 0.7)}`}}>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, letterSpacing: 1, color: RV.amber}}>LAUT STAATSANWALTSCHAFT</div>
								<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text}}>frei erfunden</div>
								<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>Stand der Ermittlungen</div>
							</div>
						</div>
						<div style={{display: 'flex', justifyContent: 'center', opacity: stamp, scale: String(1.25 - 0.25 * stamp)}}>
							<div style={{padding: '6px 18px', borderRadius: 12, border: `3px solid ${RV.amber}`, background: withAlpha(RV.amber, 0.14), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: RV.amber, rotate: '-2deg'}}>VORWURF: BEWUSST FALSCHE ANGABEN</div>
						</div>
						<Reveal at={atErf + 8} dy={8}>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>Tatbestände nicht jeder Person einzeln zugerechnet · eine Kollegin soll einen weiteren Übergriff nicht angezeigt haben</span>
						</Reveal>
					</div>
				</CaseFile>
			</div>
			<SmallNote text={`SYMBOLISCHE DARSTELLUNG · Vorwürfe laut Staatsanwaltschaft · ${ANKLAGEN[0].src}`} top={1238} />
			<Sfx name="paper" at={0} volume={0.45} />
			<Sfx name="pop" at={atVier} volume={0.36} />
			<Sfx name="paper" at={atBer} volume={0.4} />
			<Sfx name="stamp" at={atErf} volume={0.42} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3b: Anklage 2 */

export const Anklage2Scene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const atFaust = Math.max(6, wordFrame(cues, 'Faustschlag', b1.from + 20) - 6);
	const atVersch = Math.max(atFaust + 6, wordFrame(cues, 'Verschweigen', atFaust + 16) - 6);
	const atBesch = Math.max(atVersch + 6, wordFrame(cues, 'Beschuldigung', atVersch + 20) - 6);
	const slide = interpolate(frame, [0, 12], [1, 0], {...clamp, easing: EASE_OUT});
	const open = interpolate(frame, [2, 14], [0, 1], {...clamp, easing: EASE_OUT});
	const c = AK_COLOR[1];
	const link = interpolate(frame, [atBesch + 4, atBesch + 20], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<DocWorld seed="ak-2" tint="#1C2C6A" />
			<SceneTag text="ANKLAGE 2" color={c} icon="doc" />
			<FileTabs active={2} done={[1]} />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 426, translate: `${slide * 700}px 0`, rotate: `${slide * 6}deg`}}>
				<CaseFile width={LAYOUT.width} height={700} open={open} nr={2} color={c}>
					<FileHeader nr={2} color={c} at={6} />
					<div style={{padding: '6px 20px', display: 'flex', flexDirection: 'column', gap: 12}}>
						<TatbestandRow at={12} items={ANKLAGEN[1].tatbestaende} color={c} />
						<VorwurfCard at={atFaust} text={ANKLAGEN[1].vorwuerfe[0]} color={c} />
						<VorwurfCard at={atVersch} text={ANKLAGEN[1].vorwuerfe[1]} color={c} />
						<VorwurfCard at={atBesch} text={ANKLAGEN[1].vorwuerfe[2]} color={c} />
						{/* Abstrakte Dokumentenverbindung: Dienstbericht → Verfahren gegen den Betroffenen */}
						<div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: link, marginTop: 4}}>
							<div style={{padding: '10px 14px', borderRadius: 12, background: 'linear-gradient(170deg, #F4F1E8, #E2DDD0)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, color: RV.ink}}>DIENSTBERICHT</div>
							<svg width={150} height={30}>
								<path d={`M4 15 L${4 + 130 * link} 15`} stroke={c} strokeWidth={4} strokeDasharray="10 6" />
								{link > 0.9 ? <path d="M132 4 L148 15 L132 26 Z" fill={c} /> : null}
							</svg>
							<div style={{flex: 1, padding: '10px 14px', borderRadius: 12, background: 'rgba(8,10,28,0.92)', border: `2px solid ${c}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, lineHeight: 1.15, color: COLORS.text}}>VERFAHREN GEGEN DEN BETROFFENEN</div>
						</div>
					</div>
				</CaseFile>
			</div>
			<SmallNote text={`SYMBOLISCHE DARSTELLUNG · Vorwürfe laut Staatsanwaltschaft · ${ANKLAGEN[1].src}`} top={1238} />
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={4} volume={0.4} />
			<Sfx name="click" at={atFaust} volume={0.36} />
			<Sfx name="click" at={atVersch} volume={0.36} />
			<Sfx name="click" at={atBesch} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3c: Anklage 3 + 5 + 2 + 1 = 8 */

export const Anklage3Scene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const atStreif = Math.max(6, wordFrame(cues, 'Streifenwagen', c1.from + 40) - 6);
	const atOhr = Math.max(atStreif + 6, wordFrame(cues, 'geohrfeigt', atStreif + 14) - 6);
	const sumAt = Math.min(durationInFrames - 40, atOhr + 8);
	const slide = interpolate(frame, [0, 12], [1, 0], {...clamp, easing: EASE_OUT});
	const open = interpolate(frame, [2, 14], [0, 1], {...clamp, easing: EASE_OUT});
	const c = AK_COLOR[2];
	const sum = interpolate(frame, [sumAt, sumAt + 12], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<DocWorld seed="ak-3" tint="#2A2266" />
			<SceneTag text="ANKLAGE 3" color={c} icon="doc" />
			<FileTabs active={3} done={[1, 2]} />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 426, translate: `${slide * 700}px 0`, rotate: `${slide * 6}deg`, scale: String(1 - 0.22 * sum), transformOrigin: '50% 0%', opacity: 1 - 0.35 * sum}}>
				<CaseFile width={LAYOUT.width} height={560} open={open} nr={3} color={c}>
					<FileHeader nr={3} color={c} at={6} />
					<div style={{padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 18}}>
						<div style={{opacity: interpolate(frame, [atStreif, atStreif + 10], [0.35, 1], clamp)}}>
							<PatrolCarOutline width={220} />
						</div>
						<div style={{display: 'flex', flexDirection: 'column', gap: 8, flex: 1}}>
							<VorwurfCard at={atOhr} text={ANKLAGEN[2].vorwuerfe[0]} color={c} />
							<Reveal at={atOhr + 8} dy={8}>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{ANKLAGEN[2].vorwuerfe[1]}</span>
							</Reveal>
						</div>
					</div>
					<div style={{padding: '4px 20px'}}>
						<TatbestandRow at={10} items={ANKLAGEN[2].tatbestaende} color={c} />
					</div>
				</CaseFile>
			</div>
			{/* Alle drei Akten: 5 + 2 + 1 = 8 */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 900, opacity: sum, translate: `0 ${(1 - sum) * 40}px`}}>
				<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
					{ANKLAGEN.map((a, i) => (
						<React.Fragment key={a.nr}>
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '10px 14px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `3px solid ${AK_COLOR[i]}`}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, color: AK_COLOR[i]}}>{`ANKLAGE ${a.nr}`}</span>
								<Extruded text={String(a.personen)} size={96} color={AK_COLOR[i]} side={withAlpha('#000000', 0.55)} depth={7} glow={0.2} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, color: COLORS.text}}>{i < 2 ? '+' : '='}</span>
						</React.Fragment>
					))}
					<Extruded text={String(ERMITTLUNG.angeschuldigte)} size={130} color={YELLOW} />
				</div>
				<div style={{marginTop: 12, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text}}>ANGESCHULDIGTE IN 3 ANKLAGEN</div>
			</div>
			<SmallNote text={`SYMBOLISCHE DARSTELLUNG · Vorwürfe laut Staatsanwaltschaft · ${ANKLAGEN[2].src}`} top={1238} />
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="paper" at={4} volume={0.4} />
			<Sfx name="click" at={atOhr} volume={0.36} />
			<Sfx name="softImpact" at={sumAt + 4} volume={0.42} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: 18 → 8 | 10 */

const GRID_COLS = 6;
const SPLIT = (() => {
	// 18 Positionen im Raster (Mitte) und Zielpositionen links (8: 4 × 2) bzw. rechts (10: 5 × 2)
	const start = new Array(18).fill(0).map((_, i) => [240 + (i % GRID_COLS) * 100, 520 + Math.floor(i / GRID_COLS) * 112] as [number, number]);
	const left = new Array(8).fill(0).map((_, i) => [96 + (i % 4) * 84, 820 + Math.floor(i / 4) * 100] as [number, number]);
	const right = new Array(10).fill(0).map((_, i) => [520 + (i % 5) * 80, 820 + Math.floor(i / 5) * 100] as [number, number]);
	return {start, end: [...left, ...right]};
})();

export const ErgebnisScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', d1.to);
	const at18 = Math.max(4, wordFrame(cues, '18', d1.from + 30) - 6);
	const atZehn = Math.max(at18 + 10, wordFrame(cues, 'zehn', d2.from) - 6);
	const atMang = Math.max(atZehn + 10, wordFrame(cues, 'mangels', atZehn + 40) - 6);
	const atGer = Math.max(atMang + 10, wordFrame(cues, 'geringer', atMang + 40) - 6);
	const split = interpolate(frame, [atZehn - 6, atZehn + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const fill = interpolate(frame, [0, Math.max(12, at18 + 4)], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 55% at 50% 42%, #2B3180 0%, #171B52 55%, #0B0E2C 100%)'}} />
			<SceneTag text="ERGEBNIS DER ERMITTLUNGEN" color={YELLOW} icon="users" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: 1 - 0.35 * split}}>
				<Extruded text={String(count(frame, ERMITTLUNG.beschuldigtGesamt, 2, at18 + 4))} size={120} color={COLORS.text} side="#2C3470" depth={8} glow={0.12} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: COLORS.text}}>
					BESCHULDIGTE IM
					<br />
					ERMITTLUNGSVERLAUF
				</span>
			</div>
			{SPLIT.start.map((p, i) => {
				const e = SPLIT.end[i];
				const x = p[0] + (e[0] - p[0]) * split;
				const y = p[1] + (e[1] - p[1]) * split;
				const shown = Math.min(1, Math.max(0, fill * 18 - i));
				const color = split > 0.5 ? (i < 8 ? C_ANGE : C_EIN) : '#C9D4FF';
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, opacity: shown, scale: String(0.6 + 0.4 * shown)}}>
						<PersonGlyph size={62} color={color} />
					</div>
				);
			})}
			{/* Linke Gruppe: Anklage erhoben (5 · 2 · 1) */}
			<In at={atZehn + 10} dy={20} style={{left: LAYOUT.left, top: 1040, width: 410}}>
				<div style={{padding: '10px 14px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${C_ANGE}`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<Extruded text={String(ERMITTLUNG.angeschuldigte)} size={70} color={C_ANGE} side="#163A6E" depth={6} glow={0.2} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.05, color: COLORS.text}}>{ERGEBNIS.links}</span>
					</div>
					<div style={{marginTop: 4, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 21, color: C_ANGE}}>5 · 2 · 1 in drei Anklagen</div>
				</div>
			</In>
			{/* Rechte Gruppe: eingestellt */}
			<In at={atZehn + 10} dy={20} style={{left: LAYOUT.left + 446, top: 1040, width: 420}}>
				<div style={{padding: '10px 14px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${C_EIN}`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<Extruded text={String(ERMITTLUNG.eingestellt)} size={70} color={C_EIN} side="#3A2C6E" depth={6} glow={0.2} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.05, color: COLORS.text}}>{ERGEBNIS.rechts}</span>
					</div>
					<div style={{marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: C_EIN, opacity: interpolate(frame, [atMang, atMang + 8], [0.15, 1], clamp)}}>{EINSTELLUNG.gruende[0]}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: C_EIN, opacity: interpolate(frame, [atGer, atGer + 8], [0.15, 1], clamp)}}>{EINSTELLUNG.gruende[1]}</span>
					</div>
				</div>
			</In>
			<In at={atGer + 10} dy={10} style={{left: 0, right: 0, top: 1214, display: 'flex', justifyContent: 'center', gap: 12}}>
				<div style={{display: 'flex', gap: 12}}>
					<KindChip kind="stand" text="ANKLAGE ≠ VERURTEILUNG" size={18} />
					<KindChip kind="stand" text={EINSTELLUNG.hinweis.toUpperCase()} size={18} />
				</div>
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="softImpact" at={at18} volume={0.42} />
			<Sfx name="whoosh" at={atZehn - 4} volume={0.3} />
			<Sfx name="pop" at={atZehn + 10} volume={0.4} />
			<Sfx name="click" at={atMang} volume={0.34} />
			<Sfx name="click" at={atGer} volume={0.34} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5a: Dienstrecht */

const DienstRow: React.FC<{at: number; n: number; title: string; sub: string; color: string; countTo: number}> = ({at, n, title, sub, color, countTo}) => {
	const frame = useCurrentFrame();
	return (
		<In at={at} dx={-40} dy={0} style={{position: 'relative'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '12px 20px', borderRadius: 22, background: 'linear-gradient(165deg, rgba(30,39,102,0.96), rgba(12,16,46,0.96))', border: `3px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 6px 0 #0A0D2C, 0 24px 50px rgba(0,0,0,0.5)'}}>
				<div style={{width: 130, textAlign: 'center', flexShrink: 0}}>
					<Extruded text={String(count(frame, n, at, countTo))} size={110} color={color} side={withAlpha('#000000', 0.55)} depth={8} glow={0.2} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: COLORS.text}}>{title}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{sub}</span>
				</div>
			</div>
		</In>
	);
};

export const DienstrechtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k1 = cue(cues, 'k1', 0);
	const k2 = cue(cues, 'k2', k1.to);
	const atEntl = 4;
	const atEntlWord = Math.max(atEntl + 6, wordFrame(cues, 'Entlassungsverfügungen', k1.from + 30) - 4);
	const atBest = Math.max(atEntlWord + 6, wordFrame(cues, 'bestandskräftig', atEntlWord + 20) - 4);
	const atVerb = Math.max(atBest + 10, wordFrame(cues, 'Dienstgeschäftsverbote', k2.from + 10) - 10);
	const atDisz = Math.max(atVerb + 10, wordFrame(cues, 'Disziplinarverfahren', atVerb + 30) - 10);
	const atEing = Math.max(atDisz + 6, wordFrame(cues, 'eingestellten', atDisz + 20) - 4);
	const quoteAt = Math.min(durationInFrames - 70, atEing + 30);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, #171B4A 0%, #171B4A 50%, #1C2A66 50%, #1C2A66 100%)'}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 100% 60% at 50% 45%, rgba(80,110,220,0.25) 0%, rgba(0,0,0,0) 70%)'}} />
			<SceneTag text="DIENSTRECHT" color={RV.cyan} icon="gavel" />
			{/* Zweiteilung Strafverfahren | Dienstrecht */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, display: 'flex', gap: 16}}>
				{[
					{t: 'STRAFVERFAHREN', s: 'Staatsanwaltschaft · Anklage · Gericht', c: '#AEB8E6', o: 0.55},
					{t: 'DIENSTRECHT', s: 'Disziplinarverfahren · Verbote · Entlassungen', c: RV.cyan, o: 1},
				].map((b, i) => (
					<div key={b.t} style={{flex: 1, padding: '10px 14px', borderRadius: 16, background: 'rgba(8,10,28,0.85)', border: `2.5px solid ${withAlpha(b.c, 0.8)}`, opacity: b.o * interpolate(frame, [i * 4, i * 4 + 8], [0, 1], clamp), translate: `0 ${Math.sin(frame / 30 + i) * 2}px`}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: b.c}}>{b.t}</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>{b.s}</div>
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 520, display: 'flex', flexDirection: 'column', gap: 16, translate: `0 ${-6 * camT}px`}}>
				<DienstRow at={atEntl} n={DIENSTRECHT.entlassungen} title="ENTLASSUNGSVERFÜGUNGEN" sub={`Beamte auf Probe · ${DIENSTRECHT.entlassungBestandskraeftig} bestandskräftig · ${DIENSTRECHT.entlassungAngefochten} angefochten`} color={RV.cyan} countTo={atBest} />
				<DienstRow at={atVerb} n={DIENSTRECHT.verboteWeiter} title="DIENSTGESCHÄFTSVERBOTE BLEIBEN" sub={`von ursprünglich ${DIENSTRECHT.verboteUrspruenglich} · ${DIENSTRECHT.wiederImDienst} Beamter wieder im Dienst`} color="#9FB4FF" countTo={atVerb + 14} />
				<DienstRow at={atDisz} n={DIENSTRECHT.disziplinarFortgesetzt} title="DISZIPLINARVERFAHREN FORTGESETZT" sub={`von ${DIENSTRECHT.disziplinarEingeleitet} · nach eingestellten Strafverfahren`} color={RV.violet} countTo={atDisz + 14} />
			</div>
			<In at={atEing + 6} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1040, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '8px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2px solid ${withAlpha(RV.violet, 0.7)}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, lineHeight: 1.3, color: COLORS.text, textAlign: 'center'}}>
					Die 8 fortgesetzten Disziplinarverfahren ≠ die 8 Angeschuldigten
					<br />
					<span style={{color: COLORS.textMuted}}>Kategorien nicht addieren · Dienstrecht ist keine Strafe</span>
				</div>
			</In>
			<In at={quoteAt} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1150, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderRadius: 16, background: 'rgba(8,10,28,0.94)', border: `2px solid ${withAlpha('#DCE3FF', 0.5)}`}}>
					<P2Icon name="chat" size={30} color="#DCE3FF" />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: COLORS.textMuted}}>{`${STELLUNGNAHMEN[0].who} · ${STELLUNGNAHMEN[0].date}`}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text}}>{STELLUNGNAHMEN[0].quote}</span>
					</div>
				</div>
			</In>
			<SmallNote text={DIENSTRECHT.src} top={1250} />
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="softImpact" at={atEntl} volume={0.42} />
			<Sfx name="softImpact" at={atVerb} volume={0.42} />
			<Sfx name="softImpact" at={atDisz} volume={0.42} />
			<Sfx name="click" at={atEing + 6} volume={0.34} />
			<Sfx name="pop" at={quoteAt} volume={0.36} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5b: Neuaufstellung am Revier */

const STATUS_LABEL = {umgesetzt: 'UMGESETZT', 'in-umsetzung': 'IN UMSETZUNG', geplant: 'GEPLANT'} as const;
const STATUS_COLOR = {umgesetzt: RV.cyan, 'in-umsetzung': RV.amber, geplant: '#AEB8E6'} as const;

export const NeuaufstellungScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k3 = cue(cues, 'k3', 0);
	const atLeit = Math.max(2, wordFrame(cues, 'Leitung', k3.from) - 6);
	const atDg = Math.max(atLeit + 4, wordFrame(cues, 'Dienstgruppe', atLeit + 10) - 6);
	const atErf = Math.max(atDg + 6, wordFrame(cues, 'erfahrene', atDg + 30) - 6);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const main = NEUAUFSTELLUNG.filter((m) => m.main);
	const minor = NEUAUFSTELLUNG.filter((m) => !m.main);
	const mainAt = [atLeit, atDg, atErf, atErf + 10];
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<NightBg seed="ak-n" />
			<div style={{position: 'absolute', left: -120, top: 300, opacity: 0.5}}>
				<FrankfurtSkyline width={1320} litRatio={0.4} />
			</div>
			<div style={{position: 'absolute', left: 90 - 40 * camT, top: 640, scale: String(1 + 0.06 * camT), transformOrigin: '50% 100%', filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.6))'}}>
				<RevierFacade width={900} glow={0.6 + 0.4 * Math.sin(frame / 12)} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.82) 0%, rgba(6,8,24,0.35) 26%, rgba(6,8,24,0.15) 50%, rgba(6,8,24,0.55) 80%, rgba(6,8,24,0.85) 100%)'}} />
			<div style={{position: 'absolute', right: 160, top: 1170, fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, letterSpacing: 1, color: withAlpha('#FFFFFF', 0.6)}}>ILLUSTRATION</div>
			<SceneTag text="NEUAUFSTELLUNG" color={RV.green} icon="users" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12}}>
				{main.map((m, i) => (
					<In key={m.text} at={mainAt[i]} dy={18} style={{position: 'relative'}}>
						<div style={{height: 104, boxSizing: 'border-box', padding: '10px 14px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${withAlpha(STATUS_COLOR[m.status], 0.85)}`, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.05, color: COLORS.text}}>{m.text}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: STATUS_COLOR[m.status]}}>{STATUS_LABEL[m.status]}</span>
						</div>
					</In>
				))}
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1210, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8}}>
				{minor.map((m, i) => {
					const s = interpolate(frame, [atErf + 14 + i * 3, atErf + 22 + i * 3], [0, 1], clamp);
					return (
						<span key={m.text} style={{opacity: s, padding: '4px 10px', borderRadius: 10, background: 'rgba(8,10,28,0.9)', border: `1.5px solid ${withAlpha(STATUS_COLOR[m.status], 0.7)}`, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 17, color: m.status === 'in-umsetzung' ? RV.amber : COLORS.text, whiteSpace: 'nowrap'}}>{m.status === 'in-umsetzung' ? `${m.text} · in Umsetzung` : m.text}</span>
					);
				})}
			</div>
			<Sfx name="whoosh" at={0} volume={0.35} />
			{mainAt.map((a, i) => (
				<Sfx key={i} name="pop" at={a} volume={0.36} />
			))}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Wie geht es weiter? */

export const VerfahrenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const z1 = cue(cues, 'z1', 0);
	const z2 = cue(cues, 'z2', z1.to);
	const atGer = Math.max(2, wordFrame(cues, 'Gerichte', z1.from + 10) - 6);
	const atZul = Math.max(atGer + 6, wordFrame(cues, 'zulassen', atGer + 20) - 6);
	const atAnk = Math.max(atZul + 6, wordFrame(cues, 'Anklage', z2.from) - 4);
	const atVer = Math.max(atAnk + 6, wordFrame(cues, 'Verurteilung', atAnk + 16) - 4);
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const stepAt = [2, atGer, atZul];
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<NightBg seed="ak-v" />
			<div style={{position: 'absolute', left: -140 + 40 * camT, top: 560, opacity: 0.6, scale: String(1.05 - 0.05 * camT)}}>
				<FrankfurtSkyline width={1360} litRatio={0.5} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.85) 0%, rgba(6,8,24,0.4) 30%, rgba(6,8,24,0.3) 60%, rgba(6,8,24,0.8) 100%)'}} />
			<SceneTag text="WIE GEHT ES WEITER?" color={YELLOW} icon="gavel" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', alignItems: 'center', gap: 8}}>
				{VERFAHREN.map((v, i) => {
					const s = interpolate(frame, [stepAt[i], stepAt[i] + 8], [0, 1], clamp);
					const c = v.done ? RV.green : i === 1 ? RV.amber : '#AEB8E6';
					return (
						<React.Fragment key={v.text}>
							<div style={{flex: 1, height: 150, boxSizing: 'border-box', padding: '10px 12px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${withAlpha(c, v.done ? 1 : 0.7)}`, opacity: s, translate: `0 ${(1 - s) * 16}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center'}}>
								{v.done ? <Check size={38} /> : <QMark size={38} color={c} />}
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, lineHeight: 1.1, color: COLORS.text}}>{v.text}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 15, letterSpacing: 1, color: c}}>{v.done ? 'BESTÄTIGT' : 'OFFEN'}</span>
							</div>
							{i < VERFAHREN.length - 1 ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: withAlpha('#FFFFFF', 0.5 * s)}}>→</span> : null}
						</React.Fragment>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [atZul, atZul + 10], [0.35, 1], clamp)}}>
				<JusticeScale width={250} color={YELLOW} />
			</div>
			<In at={atAnk} dy={18} style={{left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 22px', borderRadius: 20, background: 'rgba(8,10,28,0.95)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: COLORS.text}}>ANKLAGE</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 60, color: YELLOW, lineHeight: 1, scale: String(frame >= atVer ? 1 + 0.06 * Math.sin((frame - atVer) / 4) : 1)}}>≠</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: COLORS.text}}>VERURTEILUNG</span>
				</div>
			</In>
			<In at={atVer} dy={10} style={{left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: YELLOW}}>{VERFAHREN_TEXT.sub.toUpperCase()}</span>
			</In>
			<In at={atZul + 6} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1030, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 16px', borderRadius: 16, background: 'rgba(8,10,28,0.94)', border: `2px solid ${withAlpha('#DCE3FF', 0.5)}`}}>
					<P2Icon name="chat" size={30} color="#DCE3FF" />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 17, letterSpacing: 1, color: COLORS.textMuted}}>{`${STELLUNGNAHMEN[1].who} · ${STELLUNGNAHMEN[1].date}`}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text}}>{STELLUNGNAHMEN[1].quote}</span>
					</div>
				</div>
			</In>
			<In at={atZul + 4} dy={8} style={{left: 0, right: 0, top: 1130, display: 'flex', justifyContent: 'center'}}>
				<KindChip kind="offen" text={VERFAHREN_TEXT.open.toUpperCase()} size={16} />
			</In>
			<Sfx name="whoosh" at={0} volume={0.35} />
			<Sfx name="click" at={atGer} volume={0.36} />
			<Sfx name="tick" at={atZul} volume={0.38} />
			<Sfx name="stamp" at={atAnk + 4} volume={0.42} />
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
			<NightBg seed="ak-o" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.45}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<div style={{opacity: 0.9 - 0.25 * dim}}>
				<RevierCity camera={{...CAM_SKYLINE, zoom: 0.9, rotate: -6 + frame / 60}} anchor={[540, 1120]} zeil={1} revier={1} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.3) 24%, rgba(6,8,24,${0.25 + 0.25 * dim}) 45%, rgba(6,8,24,${0.3 + 0.3 * dim}) 75%, rgba(6,8,24,0.85) 100%)`}} />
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
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? RV.green : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
			<SmallNote text="Karte: © OpenStreetMap-Mitwirkende" top={1250} />
			<Sfx name="pop" at={atQ} volume={0.5} />
			<Sfx name="pop" at={atNach} volume={0.5} />
			<Sfx name="click" at={atName + 2} volume={0.6} />
			<Sfx name="softImpact" at={Math.min(durationInFrames - 20, atName + 8)} volume={0.3} />
		</AbsoluteFill>
	);
};

/** Farben für Tests (neutrale Unterscheidung, keine Schuld-Ampel). */
export const SPLIT_COLORS = {angeschuldigt: C_ANGE, eingestellt: C_EIN} as const;
export {EINSTIEG};
