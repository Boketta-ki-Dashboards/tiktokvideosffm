import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {EraObject, EraSkyline} from '../../../formats/frankfurt-erklaert/visuals/EraSkyline';
import {ERA_OBJECTS} from '../../../formats/frankfurt-erklaert/visuals/era-skyline-data';
import {CompareBars3D, PersonGrid100, TrendLine} from '../../../formats/frankfurt-erklaert/visuals/Stats';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {JUGEND_COVER_LAYOUT} from '../cover-layout';
import {ABSTINENZ, ALKOHOL, CANNABIS, GRUENDE, type Kategorie, KATEGORIE_LABEL, MEDIEN, NIKOTIN, PSYCHE, STUDIE} from '../data/fakten';
import {COOL, GenerationTable, MediaGlyph, MINT, SchoolBuilding, SchoolIcon, SurveyTablet, WARM, WorldAkzeptanz, WorldFreizeit, WorldGesundheit} from '../visuals/Jugend';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;

/** Informationsarten (Auftrag): ruhige Farben – „Zusammenhang nicht belegt“ bernsteinfarben mit Fragezeichen, kein Alarmrot. */
export const KAT_COLOR: Record<Kategorie, string> = {
	befund: '#7FD6FF',
	vergleich: '#B794F6',
	methode: '#F2C14E',
	erklaerung: '#3DDC97',
	herausforderung: '#FF9A6B',
	offen: '#FFB547',
};
const KAT_ICON: Record<Kategorie, P2IconName> = {befund: 'doc', vergleich: 'clock', methode: 'info', erklaerung: 'chat', herausforderung: 'users', offen: 'info'};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#27) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const QMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = KAT_COLOR.offen}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.66, color, lineHeight: 1, flexShrink: 0}}>?</div>
);

export const KatChip: React.FC<{kind: Kategorie; text?: string; size?: number}> = ({kind, text, size = 20}) => {
	const c = KAT_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(8,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KAT_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{text ?? KATEGORIE_LABEL[kind]}</span>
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

const WARM_SIDE = '#7A3A12';
const COOL_SIDE = '#123E6A';

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to`) – kein stehendes „0“. */
const count = (frame: number, value: number, from: number, to: number) => Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [Math.min(value, 1), value], {...clamp, easing: EASE_OUT}));
const de = (n: number, digits = 0) => n.toLocaleString('de-DE', {minimumFractionDigits: digits, maximumFractionDigits: digits});

const NightBg: React.FC<{seed: string; warm?: number}> = ({seed, warm = 0}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #262C72 0%, #141848 52%, #070A20 100%)'}} />
		{warm > 0 ? <AbsoluteFill style={{opacity: warm, background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #5A2B3E 0%, #2A1626 55%, #0E0712 100%)'}} /> : null}
		<Stars seed={seed} n={40} height={560} />
	</>
);

const SmallNote: React.FC<{text: string; top: number; color?: string; size?: number}> = ({text, top, color = withAlpha('#FFFFFF', 0.72), size = 21}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: size, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'ILLUSTRATION', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{text}</div>
);

const Title: React.FC<{lines: string[]; top: number; color?: string; size?: number; sub?: string}> = ({lines, top, color = COLORS.text, size = 50, sub}) => (
	<div style={{position: 'absolute', left: LAYOUT.left - 10, width: LAYOUT.width + 20, top, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
		{lines.map((l) => (
			<span key={l} style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.85)'}}>
				{l}
			</span>
		))}
		{sub ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.72), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{sub}</span> : null}
	</div>
);

/* ------------------------------------------------------------------ Bühne: zwei Epochen + Zeitscheibe */

/** Zeitscheiben-Ebene: leuchtende, leicht schräg stehende Ebene mit Scanlinien an der Naht `x`. */
const SlicePlane: React.FC<{x: number; opacity?: number}> = ({x, opacity = 1}) => {
	const frame = useCurrentFrame();
	const gid = useSvgId('slice');
	if (opacity <= 0.001) return null;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity, overflow: 'visible'}}>
			<defs>
				<linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
					<stop offset="0.55" stopColor="#BFE6FF" stopOpacity={0.35} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0.05} />
				</linearGradient>
			</defs>
			<polygon points={`${x - 90},200 ${x + 30},140 ${x + 30},1860 ${x - 90},1790`} fill={`url(#${gid})`} />
			{new Array(42).fill(true).map((_, i) => {
				const y = 160 + ((i * 41 + frame * 3) % 1680);
				return <line key={i} x1={x - 90} y1={y + 30} x2={x + 30} y2={y} stroke="#DFF3FF" strokeOpacity={0.22} strokeWidth={2} />;
			})}
			<rect x={x - 16} y={0} width={32} height={1920} fill="#9FD8FF" opacity={0.25} />
			<rect x={x - 3} y={0} width={6} height={1920} fill="#FFFFFF" opacity={0.95} />
		</svg>
	);
};

/**
 * Zwei Epochen nebeneinander: 2026 (kühl) liegt unten, 2002 (warm) darüber und ist links der Naht `seam` sichtbar.
 * `zoom`/`lift` = Kamerafahrt über den Main (gleiche Transformation für beide Ebenen, die Naht bleibt deckungsgleich).
 */
export const EraStage: React.FC<{seam: number; zoom?: number; lift?: number; plane?: number; pan?: number}> = ({seam, zoom = 1, lift = 0, plane = 1, pan = 0}) => {
	const city = (year: number, tone: 'warm' | 'cool') => (
		<AbsoluteFill style={{backgroundColor: tone === 'warm' ? '#1E1430' : '#050820', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: -330 + pan, top: 230 + lift, scale: String(zoom), transformOrigin: '870px 1000px'}}>
				<EraSkyline year={year} tone={tone} width={1740} litRatio={tone === 'warm' ? 0.38 : 0.42} />
			</div>
		</AbsoluteFill>
	);
	const s = Math.max(0, Math.min(1080, seam));
	return (
		<AbsoluteFill>
			{city(2026, 'cool')}
			{s > 0 ? <AbsoluteFill style={{clipPath: `inset(0 ${1080 - s}px 0 0)`}}>{city(2002, 'warm')}</AbsoluteFill> : null}
			{s > 2 && s < 1078 ? <SlicePlane x={s} opacity={plane} /> : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): geteilte Skyline – links 2002 (warm, ohne die später gebauten Hochhäuser), rechts 2026 (kühl),
 * Zeitscheibe als Naht; Serientitel, Kicker „DROGENTRENDSTUDIE MoSyD“, Schlagzeile „FRANKFURTS JUGEND / 2002 VS. 2026“, Zusatzzeile,
 * „4 % → 28 %“ über den beiden Hälften, Plakette „NOCH NIE ALKOHOL, TABAK ODER DROGEN“, Logo + Account; im PNG zusätzlich die Quellenzeile.
 */
export const JugendCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const L = JUGEND_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <EraStage seam={L.seamX} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,${0.55 * text}) 0%, rgba(6,8,24,${0.3 * text}) 15%, rgba(6,8,24,${0.72 * text}) 24%, rgba(6,8,24,${0.66 * text}) 44%, rgba(6,8,24,${0.2 * text}) 52%, rgba(6,8,24,${0.15 * text}) 58%, rgba(6,8,24,${0.62 * text}) 66%, rgba(6,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.2, letterSpacing: 2, color: KAT_COLOR.befund, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.08, letterSpacing: -1.5, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.big[0]}</span>
					<span style={{whiteSpace: 'nowrap'}}>
						<span style={{color: WARM}}>2002</span>
						<span style={{color: COLORS.text}}> VS. </span>
						<span style={{color: COOL}}>2026</span>
					</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.zusatzTop, height: L.zusatzBottom - L.zusatzTop, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.zusatzSize, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 6px 20px rgba(0,0,0,0.95)'}}>{COVER.zusatz}</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.visualTop + 10 + bob * 0.6, height: L.visualBottom - L.visualTop - 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
					<div style={{width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<Extruded text={`${COVER.from} %`} size={L.numberSize} color={WARM} side={WARM_SIDE} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: WARM, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>2002</span>
					</div>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 70, color: COLORS.text, textShadow: '0 6px 20px rgba(0,0,0,0.9)'}}>→</span>
					<div style={{width: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<Extruded text={`${COVER.to} %`} size={L.numberSize} color={COOL} side={COOL_SIDE} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COOL, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>2025/26</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${MINT}`}}>
						<P2Icon name="users" size={30} color={MINT} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.3, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 50, right: L.sideMin - 50, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="doc" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
				<div style={{position: 'absolute', left: L.sideMin, top: 1302}}>
					<span style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap', opacity: thumbnail ? 0 : 1}}>ILLUSTRATION · KEINE ARCHIVAUFNAHME</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Zeitreise (Titelbild → 2002 → 2026) */

const EraObjects: React.FC<{year: 2002 | 2026; opacity: number; top: number}> = ({year, opacity, top}) => {
	const frame = useCurrentFrame();
	if (opacity <= 0.01) return null;
	const color = year === 2002 ? WARM : COOL;
	return (
		<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, display: 'flex', justifyContent: 'center', gap: 34, opacity}}>
			{ERA_OBJECTS[year].map((n, i) => (
				<div key={n} style={{translate: `0 ${Math.sin(frame / 18 + i) * 6}px`, padding: 10, borderRadius: 20, background: 'rgba(8,10,28,0.72)', border: `2px solid ${withAlpha(color, 0.55)}`}}>
					<EraObject name={n} size={92} color="#FFFFFF" accent={color} />
				</div>
			))}
		</div>
	);
};

export const ZeitreiseScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const j1 = cue(cues, 'j1', 39);
	const j2 = cue(cues, 'j2', 233);
	const morphAt = j1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [j1.from - 10, j1.from], [1, 0], clamp);
	const at2002 = Math.max(morphAt + 2, wordFrame(cues, '2002', j1.from) - 2);
	const atVier = Math.max(at2002 + 20, wordFrame(cues, 'vier', j1.from + 28) - 3);
	const atAlk = Math.max(atVier + 8, wordFrame(cues, 'Alkohol', j1.from + 110) - 3);
	const atTabak = Math.max(atAlk + 5, wordFrame(cues, 'Tabak', atAlk + 18) - 3);
	const atDrogen = Math.max(atTabak + 5, wordFrame(cues, 'Drogen', atTabak + 22) - 3);
	const atHeute = Math.max(atDrogen + 10, wordFrame(cues, 'Heute', j2.from) - 3);
	const at28 = Math.max(atHeute + 10, wordFrame(cues, '28', j2.from + 16) - 3);
	const toPast = interpolate(frame, [at2002, at2002 + 36], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const toNow = interpolate(frame, [atHeute, atHeute + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	// Naht: Titelbild 540 → rechts hinaus (ganz 2002) → nach links hinaus (ganz 2026)
	const seam = frame < atHeute ? interpolate(toPast, [0, 1], [540, 1100]) : interpolate(toNow, [0, 1], [1100, -20]);
	const zoom = interpolate(frame, [morphAt, durationInFrames], [1, 1.16], clamp);
	const lift = interpolate(frame, [morphAt, durationInFrames], [0, 50], clamp);
	// Kamerafahrt am Main entlang (2002 nach Osten, 2026 zurück) – kein stehendes Bild
	const pan = frame < atHeute ? interpolate(frame, [morphAt, atHeute], [60, -110], clamp) : interpolate(frame, [atHeute, durationInFrames], [-110, -40], clamp);
	const past = frame < atHeute ? toPast : 1 - toNow;
	const year = Math.round(frame < atHeute ? interpolate(toPast, [0, 1], [2026, 2002]) : interpolate(toNow, [0, 1], [2002, 2026]));
	const after = frame >= morphAt + 6;
	const yearColor = year <= 2014 ? WARM : COOL;
	const vier = useSpring(atVier, 12, 170);
	const shift = interpolate(frame, [atHeute, atHeute + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<EraStage seam={seam} zoom={zoom} lift={-lift} pan={pan} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(6,8,24,0.72) 0%, rgba(6,8,24,0.55) 30%, rgba(6,8,24,0.62) 50%, rgba(6,8,24,0.15) 64%, rgba(6,8,24,0.2) 80%, rgba(6,8,24,0.75) 100%)'}} />
			{frame < morphAt + 14 ? <JugendCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="ZEITREISE 2002 → 2026" color={KAT_COLOR.vergleich} icon="clock" />
					<In at={morphAt + 8} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 364, display: 'flex', justifyContent: 'center'}}>
						<KatChip kind="vergleich" />
					</In>
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [morphAt + 6, morphAt + 14], [0, 1], clamp)}}>
						<Extruded text={String(year)} size={112} color={yearColor} side={year <= 2014 ? WARM_SIDE : COOL_SIDE} depth={9} />
					</div>
					{frame >= atVier - 1 ? (
						<div style={{position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', opacity: Math.min(1, vier * 1.6)}}>
							<div style={{translate: `${-250 * shift}px ${(1 - vier) * 40 + 30 * shift}px`, scale: String(1 - 0.42 * shift), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
								<Extruded text={`${ABSTINENZ.lebenszeit['2002']} %`} size={190} color={WARM} side={WARM_SIDE} />
								{shift > 0.5 ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: WARM, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>2002</span> : null}
							</div>
						</div>
					) : null}
					{frame >= at28 - 1 ? (
						<In at={at28} dy={30} style={{left: 480, width: 520, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Extruded text={`${ABSTINENZ.lebenszeit['2025/26']} %`} size={200} color={COOL} side={COOL_SIDE} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: COOL, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>2025/26</span>
						</In>
					) : null}
					<In at={atVier + 6} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 790, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.1, color: COLORS.text, textAlign: 'center', textShadow: '0 6px 20px rgba(0,0,0,0.95)'}}>NOCH NIE ALKOHOL, TABAK ODER DROGEN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.8), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>befragte 15- bis 18-Jährige in Frankfurt · im ganzen Leben</span>
					</In>
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 890, display: 'flex', justifyContent: 'center', gap: 14}}>
						{[
							{at: atAlk, t: 'ALKOHOL'},
							{at: atTabak, t: 'TABAK'},
							{at: atDrogen, t: 'ANDERE DROGEN'},
						].map((c) => (
							<In key={c.t} at={c.at} dy={14} style={{position: 'relative'}}>
								<div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 22, background: 'rgba(8,10,28,0.9)', border: `2.5px solid ${withAlpha('#FFFFFF', 0.55)}`}}>
									<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text, textDecoration: 'line-through', textDecorationColor: withAlpha(MINT, 0.9), textDecorationThickness: 4}}>{c.t}</span>
								</div>
							</In>
						))}
					</div>
					<EraObjects year={2002} opacity={interpolate(past, [0.6, 1], [0, 1], clamp)} top={990} />
					<EraObjects year={2026} opacity={frame > atHeute ? interpolate(past, [0, 0.4], [1, 0], clamp) : 0} top={990} />
					<Illu text={past > 0.5 ? 'ILLUSTRATION · SKYLINE UM 2002, STILISIERT – KEINE ARCHIVAUFNAHME' : 'ILLUSTRATION · SKYLINE 2026, STILISIERT'} top={1240} />
				</>
			) : null}
			<Sfx name="whoosh" at={morphAt + 2} volume={0.45} />
			<Sfx name="riser" at={at2002} volume={0.35} />
			<Sfx name="tick" at={at2002 + 8} volume={0.5} />
			<Sfx name="tick" at={at2002 + 18} volume={0.5} />
			<Sfx name="tick" at={at2002 + 28} volume={0.5} />
			<Sfx name="softImpact" at={atVier} volume={0.5} />
			<Sfx name="click" at={atAlk} volume={0.4} />
			<Sfx name="click" at={atTabak} volume={0.4} />
			<Sfx name="click" at={atDrogen} volume={0.4} />
			<Sfx name="whoosh" at={atHeute} volume={0.5} />
			<Sfx name="softImpact" at={at28} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Die Studie (Schulwelt + Stichprobe) */

export const StudieScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const m1 = cue(cues, 'm1', 0);
	const atStudie = Math.max(2, wordFrame(cues, 'Drogentrendstudie', m1.from + 20) - 4);
	const at1144 = Math.max(atStudie + 8, wordFrame(cues, '1.144', m1.from + 60) - 4);
	const atSchueler = Math.max(at1144 + 8, wordFrame(cues, 'Schülern', at1144 + 50) - 2);
	const at15 = Math.max(atSchueler + 4, wordFrame(cues, '15', at1144 + 70) - 3);
	const at16 = Math.max(at15 + 8, wordFrame(cues, '16', at15 + 40) - 3);
	const atSchulen = Math.max(at16 + 6, wordFrame(cues, 'Schulen', at16 + 16));
	const drift = interpolate(frame, [0, durationInFrames], [0, -40]);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-studie" />
			<div style={{position: 'absolute', left: 90, top: 860 + drift * 0.4, scale: String(interpolate(frame, [0, durationInFrames], [1, 1.05]))}}>
				<SchoolBuilding width={900} lit={0.55} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.55) 0%, rgba(6,8,24,0.2) 40%, rgba(6,8,24,0.1) 60%, rgba(6,8,24,0.8) 100%)'}} />
			<SceneTag text="DIE STUDIE" color={KAT_COLOR.befund} icon="school" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="befund" />
			</In>
			<In at={atStudie} dy={22} style={{left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 6px 20px rgba(0,0,0,0.9)'}}>FRANKFURTER DROGENTRENDSTUDIE</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 27, color: KAT_COLOR.befund, whiteSpace: 'nowrap'}}>{`${STUDIE.name} · ${STUDIE.langname.toUpperCase()} · SEIT ${STUDIE.seit}`}</span>
			</In>
			{frame >= at1144 - 1 ? (
				<In at={at1144} dy={26} style={{left: LAYOUT.left, width: LAYOUT.width, top: 540, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Extruded text={de(count(frame, STUDIE.ausgewertet, at1144, atSchueler))} size={150} color={YELLOW} />
					<span style={{marginTop: 8, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>SCHÜLERINNEN UND SCHÜLER AUSGEWERTET</span>
				</In>
			) : null}
			<In at={at15} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 768, display: 'flex', justifyContent: 'center', gap: 14}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 22, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${KAT_COLOR.befund}`}}>
					<P2Icon name="users" size={30} color={KAT_COLOR.befund} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>{`${STUDIE.alter[0]}–${STUDIE.alter[1]} JAHRE`}</span>
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 22, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${withAlpha('#FFFFFF', 0.5)}`}}>
					<P2Icon name="clock" size={30} color={withAlpha('#FFFFFF', 0.85)} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text}}>OKT. 2025 – MÄRZ 2026</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 840, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6}}>
				{new Array(STUDIE.schulen).fill(true).map((_, i) => {
					const on = interpolate(frame, [at16 + i * 1.2, at16 + i * 1.2 + 6], [0, 1], clamp);
					return (
						<div key={i} style={{opacity: Math.max(0.0001, on), translate: `0 ${(1 - on) * 12}px`}}>
							<SchoolIcon size={48} on={on} />
						</div>
					);
				})}
			</div>
			<In at={at16 + 10} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 900, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: KAT_COLOR.befund, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{`${STUDIE.schulen} FRANKFURTER SCHULEN`}</span>
			</In>
			<In at={atStudie + 10} dx={40} dy={0} style={{left: 690, top: 990, rotate: '-6deg'}}>
				<SurveyTablet width={290} progress={interpolate(frame, [atStudie + 10, durationInFrames - 20], [0.15, 1], clamp)} />
			</In>
			<In at={atSchulen + 2} dy={14} style={{left: LAYOUT.left, width: 610, top: 1000, display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 16px', borderRadius: 16, background: 'rgba(8,10,28,0.9)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.25)}`}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: COLORS.text}}>{STUDIE.institut}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.8)}}>{`Leitung: ${STUDIE.leitung} · ${STUDIE.foerderung}`}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.7)}}>Befragung auf Tablets im Unterricht · gewichtet</span>
			</In>
			<Illu text="SCHULE UND TABLET: ILLUSTRATION" top={1240} />
			<Sfx name="paper" at={atStudie} volume={0.4} />
			<Sfx name="softImpact" at={at1144} volume={0.45} />
			<Sfx name="click" at={at15} volume={0.35} />
			<Sfx name="blip" at={at16} volume={0.4} />
			<Sfx name="blip" at={at16 + 8} volume={0.3} />
			<Sfx name="typewriter" at={atSchulen + 2} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Abstinenz – zwei 100er-Raster, ×7 */

export const AbstinenzScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const atSieben = Math.max(10, wordFrame(cues, 'siebenmal', a1.from + 22) - 4);
	const x7 = useSpring(atSieben, 11, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-abst" />
			<SceneTag text="ABSTINENZ" color={MINT} icon="users" />
			<Title lines={['NOCH NIE ALKOHOL, TABAK', 'ODER DROGEN']} top={372} size={44} sub="1 Symbol = 1 % der befragten 15- bis 18-Jährigen" />
			<div style={{position: 'absolute', left: 64, top: 560, display: 'flex', gap: 46, alignItems: 'flex-start'}}>
				{[
					{y: '2002', v: ABSTINENZ.lebenszeit['2002'], c: WARM, from: 2},
					{y: '2025/26', v: ABSTINENZ.lebenszeit['2025/26'], c: COOL, from: 6},
				].map((g) => (
					<div key={g.y} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: g.c}}>{`${g.y} · ${g.v} %`}</span>
						<PersonGrid100 groups={[{count: g.v, color: g.c, from: g.from}]} cell={41} stagger={0.45} at={0} />
					</div>
				))}
			</div>
			{frame >= atSieben - 1 ? (
				<div style={{position: 'absolute', left: 540, top: 990, translate: '-50% 0', opacity: Math.min(1, x7 * 1.6), scale: String(0.8 + 0.2 * x7), display: 'flex', alignItems: 'center', gap: 18, padding: '10px 26px', borderRadius: 24, background: 'rgba(8,10,28,0.95)', border: `4px solid ${YELLOW}`, whiteSpace: 'nowrap'}}>
					<Extruded text="× 7" size={84} color={YELLOW} depth={7} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>28 ÷ 4 = 7 · EIGENE RECHNUNG</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.78)}}>{`Anstieg um ${ABSTINENZ.prozentpunkte} Prozentpunkte (≠ Prozent)`}</span>
					</div>
				</div>
			) : null}
			<In at={4} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1140, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha(KAT_COLOR.methode, 0.8)}`}}>
					<KatChip kind="methode" size={18} />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>Verschiedene Jahrgänge, nicht dieselben Personen · Fragen seit 2002 teils angepasst</span>
				</div>
			</In>
			<Sfx name="blip" at={2} volume={0.4} />
			<Sfx name="blip" at={8} volume={0.4} />
			<Sfx name="softImpact" at={atSieben} volume={0.5} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Alkohol – zwei Vergleiche auf gleicher Skala */

const ChartTitle: React.FC<{text: string; sub: string; color?: string}> = ({text, sub, color = COLORS.text}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, color, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{text}</span>
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.72), whiteSpace: 'nowrap'}}>{sub}</span>
	</div>
);

export const AlkoholScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a2 = cue(cues, 'a2', 0);
	const a3 = cue(cues, 'a3', 137);
	const atMonat = Math.max(2, wordFrame(cues, 'Monat', a2.from + 30) - 6);
	const at78 = Math.max(atMonat + 4, wordFrame(cues, '78', a2.from + 60) - 4);
	const at40 = Math.max(at78 + 10, wordFrame(cues, '40', a2.from + 110) - 4);
	const atMind = Math.max(at40 + 8, wordFrame(cues, 'Mindestens', a3.from) - 4);
	const at18 = Math.max(atMind + 8, wordFrame(cues, '18', a3.from + 60) - 4);
	const atDrei = Math.max(at18 + 8, wordFrame(cues, 'drei', a3.from + 100) - 4);
	const drift = interpolate(frame, [0, 300], [0, -18]);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-alk" warm={0.25} />
			<SceneTag text="ALKOHOL" color={KAT_COLOR.vergleich} icon="clock" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="vergleich" />
			</In>
			<div style={{position: 'absolute', left: 40, top: 450 + drift, display: 'flex', gap: 6}}>
				<In at={atMonat} dy={20} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<ChartTitle text="IM LETZTEN MONAT" sub="Alkohol getrunken (30 Tage)" />
					<CompareBars3D
						items={[
							{key: 'a02', label: '2002', value: ALKOHOL.monat['2002'], color: WARM, from: at78},
							{key: 'a26', label: '2025/26', value: ALKOHOL.monat['2025/26'], color: COOL, from: at40},
						]}
						height={440}
						barWidth={124}
						gap={56}
						valueSize={56}
					/>
				</In>
				<In at={atMind} dy={20} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: 1}}>
					<ChartTitle text="MIND. 10-MAL IM MONAT" sub={`Alkohol ${ALKOHOL.haeufigLabel}`} />
					<CompareBars3D
						items={[
							{key: 'h02', label: '2002', value: ALKOHOL.haeufig['2002'], color: WARM, from: at18},
							{key: 'h26', label: '2025/26', value: ALKOHOL.haeufig['2025/26'], color: COOL, from: atDrei},
						]}
						height={440}
						barWidth={124}
						gap={56}
						valueSize={56}
					/>
				</In>
			</div>
			{frame < atMind - 1 ? (
				<div style={{position: 'absolute', left: 520, top: 760, width: 400, textAlign: 'center', opacity: interpolate(frame, [4, 12], [0, 0.6], clamp), fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.6)}}>zweiter Vergleich folgt</div>
			) : null}
			<SmallNote text="Gleiche Skala 0–100 % · Anteil der befragten 15- bis 18-Jährigen · verschiedene Jahrgänge" top={1200} />
			<Sfx name="click" at={atMonat} volume={0.35} />
			<Sfx name="softImpact" at={at78} volume={0.4} />
			<Sfx name="softImpact" at={at40} volume={0.4} />
			<Sfx name="click" at={atMind} volume={0.35} />
			<Sfx name="softImpact" at={at18} volume={0.4} />
			<Sfx name="softImpact" at={atDrei} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Cannabis – 4 von 5, Monatskonsum mit Marker (ohne Kausalpfeil) */

const FigureRow: React.FC<{lit: number; total: number; color: string; at: number}> = ({lit, total, color, at}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{display: 'flex', gap: 18}}>
			{new Array(total).fill(true).map((_, i) => {
				const on = i < lit ? interpolate(frame, [at + i * 3, at + i * 3 + 6], [0, 1], clamp) : 0;
				const c = on > 0 ? color : withAlpha('#FFFFFF', 0.25);
				return (
					<svg key={i} width={74} height={110} viewBox="0 0 100 150">
						<circle cx={50} cy={32} r={24} fill={c} opacity={on > 0 ? 0.4 + 0.6 * on : 1} />
						<path d="M 12 148 C 12 96 28 66 50 66 C 72 66 88 96 88 148 Z" fill={c} opacity={on > 0 ? 0.4 + 0.6 * on : 1} />
					</svg>
				);
			})}
		</div>
	);
};

export const CannabisScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 116);
	const atVier = Math.max(2, wordFrame(cues, 'vier', c1.from + 20) - 4);
	const atNie = Math.max(atVier + 6, wordFrame(cues, 'probiert', c1.from + 50) - 6);
	const atZuvor = Math.max(atNie + 6, wordFrame(cues, 'zuvor', c1.from + 100) - 6);
	const atMonat = Math.max(atZuvor + 6, wordFrame(cues, 'Monatskonsum', c2.from) - 4);
	const at2024 = Math.max(atMonat + 6, wordFrame(cues, '2024', c2.from + 40) - 4);
	const atNeun = Math.max(at2024 + 6, wordFrame(cues, 'neun', c2.from + 110) - 4);
	const atZehn = Math.max(atNeun + 6, wordFrame(cues, 'zehn', c2.from + 130) - 4);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-can" />
			<SceneTag text="CANNABIS" color={KAT_COLOR.vergleich} icon="clock" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="befund" />
			</In>
			<In at={atVier} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<FigureRow lit={CANNABIS.vierVonFuenf[0]} total={CANNABIS.vierVonFuenf[1]} color={MINT} at={atVier} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>4 VON 5 HABEN NOCH NIE PROBIERT</span>
			</In>
			<In at={atNie + 4} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 610, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
				<div style={{padding: '6px 16px', borderRadius: 16, background: 'rgba(8,10,28,0.9)', border: `2.5px solid ${WARM}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: WARM}}>{`2002: ${CANNABIS.nieProbiert['2002']} %`}</div>
				<div style={{padding: '6px 16px', borderRadius: 16, background: 'rgba(8,10,28,0.9)', border: `2.5px solid ${COOL}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COOL}}>{`2025/26: ${CANNABIS.nieProbiert['2025/26']} %`}</div>
			</In>
			<In at={atZuvor} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 668, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: MINT}}>HÖCHSTER ANTEIL SEIT ERHEBUNGSBEGINN 2002</span>
			</In>
			<In at={atMonat} dy={24} style={{left: 60, width: 900, top: 720, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<ChartTitle text="IN DEN LETZTEN 30 TAGEN KONSUMIERT" sub="Skala 0–50 % · gleiche Skala für alle drei Jahre" />
				<div style={{position: 'relative'}}>
					<CompareBars3D
						items={[
							{key: 'c02', label: '2002', value: CANNABIS.monat['2002'], color: WARM, from: atMonat + 4},
							{key: 'c24', label: '2024', sub: 'Okt. 24 – März 25', value: CANNABIS.monat['2024'], color: withAlpha(COOL, 0.75), from: atNeun},
							{key: 'c26', label: '2025/26', value: CANNABIS.monat['2025/26'], color: COOL, from: atZehn},
						]}
						max={50}
						ticks={[0, 25, 50]}
						height={250}
						barWidth={120}
						gap={86}
						valueSize={48}
						labelSize={27}
					/>
					{frame >= at2024 - 1 ? (
						<div style={{position: 'absolute', left: 312, top: 40, height: 300, opacity: interpolate(frame, [at2024, at2024 + 8], [0, 1], clamp), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<div style={{width: 0, height: 300, borderLeft: `3px dashed ${withAlpha(KAT_COLOR.offen, 0.85)}`}} />
						</div>
					) : null}
				</div>
			</In>
			{frame >= at2024 - 1 ? (
				<In at={at2024} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1128, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 14px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2px solid ${withAlpha(KAT_COLOR.offen, 0.85)}`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: KAT_COLOR.offen, whiteSpace: 'nowrap'}}>┆ {CANNABIS.teillegalisierung.toUpperCase()}</span>
					</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<KatChip kind="offen" size={17} />
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.78), whiteSpace: 'nowrap'}}>beide Befragungen danach · keine Ursache belegt</span>
					</div>
				</In>
			) : null}
			<Sfx name="pop" at={atVier} volume={0.4} />
			<Sfx name="click" at={atNie + 4} volume={0.35} />
			<Sfx name="click" at={atMonat} volume={0.35} />
			<Sfx name="tick" at={at2024} volume={0.4} />
			<Sfx name="softImpact" at={atNeun} volume={0.35} />
			<Sfx name="softImpact" at={atZehn} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Rauchen und E-Produkte (gleiche Skala, keine Produktbilder) */

export const NikotinScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const z1 = cue(cues, 'z1', 0);
	const z2 = cue(cues, 'z2', 96);
	const at36 = Math.max(4, wordFrame(cues, '36', z1.from + 34) - 4);
	const atAcht = Math.max(at36 + 8, wordFrame(cues, 'acht', z1.from + 80) - 4);
	const atE = Math.max(atAcht + 6, wordFrame(cues, 'E-Produkte', z2.from) - 4);
	const atZehn = Math.max(atE + 8, wordFrame(cues, 'zehn', z2.from + 50) - 4);
	const atZig = Math.max(atZehn + 6, wordFrame(cues, 'Zigaretten', z2.from + 100) - 4);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-nik" />
			<SceneTag text="RAUCHEN & E-PRODUKTE" color={KAT_COLOR.vergleich} icon="clock" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="vergleich" />
			</In>
			<div style={{position: 'absolute', left: 36, top: 440, display: 'flex', gap: 18, scale: String(1 + Math.min(frame, 300) * 0.00012), transformOrigin: '540px 300px'}}>
				<In at={2} dy={20} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<ChartTitle text="TÄGLICH GERAUCHT" sub="2002 vs. 2025/26" />
					<CompareBars3D
						items={[
							{key: 'r02', label: '2002', sub: 'alle Tabakprodukte', value: NIKOTIN.taeglichRauchen['2002'], color: WARM, from: at36},
							{key: 'r26', label: '2025/26', value: NIKOTIN.taeglichRauchen['2025/26'], color: COOL, from: atAcht},
						]}
						max={50}
						ticks={[0, 25, 50]}
						height={400}
						barWidth={112}
						gap={48}
						valueSize={52}
						labelSize={27}
					/>
				</In>
				<In at={atE} dy={20} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<ChartTitle text="TÄGLICH · 2025/26" sub="gleiche Skala" color={MINT} />
					<CompareBars3D
						items={[
							{key: 'e26', label: 'E-PRODUKTE', value: NIKOTIN.eTaeglich['2025/26'], color: KAT_COLOR.vergleich, from: atZehn},
							{key: 'z26', label: 'ZIGARETTEN', value: NIKOTIN.taeglichRauchen['2025/26'], color: COOL, from: atZig},
						]}
						max={50}
						ticks={[0, 25, 50]}
						height={400}
						barWidth={112}
						gap={48}
						valueSize={52}
						labelSize={24}
					/>
				</In>
			</div>
			<In at={atE + 6} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.8), textAlign: 'center'}}>{`${NIKOTIN.eHinweis}`}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.7), textAlign: 'center'}}>Gruppen können sich überschneiden · keine Produktdarstellung</span>
			</In>
			<Sfx name="softImpact" at={at36} volume={0.4} />
			<Sfx name="softImpact" at={atAcht} volume={0.4} />
			<Sfx name="click" at={atE} volume={0.35} />
			<Sfx name="softImpact" at={atZehn} volume={0.35} />
			<Sfx name="softImpact" at={atZig} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Mögliche Erklärungen (drei Welten, keine Kausalpfeile) */

export const GruendeScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const w1 = cue(cues, 'w1', 0);
	const atWerse = Math.max(2, wordFrame(cues, 'Werse', w1.from + 40) - 6);
	const atFrei = Math.max(atWerse + 6, wordFrame(cues, 'Freizeitverhalten', w1.from + 80) - 6);
	const atAkz = Math.max(atFrei + 8, wordFrame(cues, 'Akzeptanz', w1.from + 130) - 6);
	const atGes = Math.max(atAkz + 8, wordFrame(cues, 'Gesundheitsbewusstsein', w1.from + 180) - 6);
	const worlds = [
		{at: atFrei, g: GRUENDE[0], node: <WorldFreizeit t={frame - atFrei} />, c: COOL},
		{at: atAkz, g: GRUENDE[1], node: <WorldAkzeptanz t={frame - atAkz} />, c: MINT},
		{at: atGes, g: GRUENDE[2], node: <WorldGesundheit t={frame - atGes} />, c: WARM},
	];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-gruende" />
			<SceneTag text="MÖGLICHE GRÜNDE" color={KAT_COLOR.erklaerung} icon="chat" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="erklaerung" />
			</In>
			<In at={atWerse} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>ERKLÄRUNGSANSÄTZE DES STUDIENLEITERS</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.75)}}>{`${STUDIE.leitung} laut dpa · Einschätzung, nicht bewiesen`}</span>
			</In>
			<div style={{position: 'absolute', left: 50, width: 980, top: 530, display: 'flex', justifyContent: 'space-between'}}>
				{worlds.map((w, i) => (
					<In key={w.g.key} at={w.at} dy={36} style={{position: 'relative'}}>
						<div style={{width: 310, height: 470, borderRadius: 26, background: 'rgba(8,10,28,0.9)', border: `3px solid ${withAlpha(w.c, 0.8)}`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 30px ${withAlpha(w.c, 0.18)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 14px', gap: 10, rotate: `${(i - 1) * 2}deg`, translate: `0 ${Math.sin((frame + i * 20) / 22) * 5}px`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: w.c}}>{i + 1}</span>
							{w.node}
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, lineHeight: 1.1, color: COLORS.text, textAlign: 'center'}}>{w.g.titel}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, lineHeight: 1.25, color: withAlpha('#FFFFFF', 0.78), textAlign: 'center'}}>{w.g.text}</span>
						</div>
					</In>
				))}
			</div>
			<In at={atGes + 12} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1036, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 18px', borderRadius: 16, background: 'rgba(8,10,28,0.88)', border: `2px dashed ${withAlpha('#FFFFFF', 0.4)}`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 19, letterSpacing: 0.8, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>GETRENNT DAVON · SELBSTAUSKUNFT 2024 (Abstinente, Mehrfachnennung)</span>
					<div style={{display: 'flex', gap: 18, justifyContent: 'center'}}>
						{ABSTINENZ.gruende2024.map((g) => (
							<span key={g.text} style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>
								<span style={{color: YELLOW}}>{`${g.wert} %`}</span>
								{` ${g.text}`}
							</span>
						))}
					</div>
				</div>
			</In>
			<Sfx name="paper" at={atWerse} volume={0.35} />
			<Sfx name="pop" at={atFrei} volume={0.4} />
			<Sfx name="pop" at={atAkz} volume={0.4} />
			<Sfx name="pop" at={atGes} volume={0.4} />
			<Sfx name="click" at={atGes + 12} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Digitale Lebenswelt (Kacheln nicht addieren) */

export const MedienScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const at24 = Math.max(4, wordFrame(cues, '24', d1.from + 40) - 4);
	const atVideos = Math.max(at24 + 6, wordFrame(cues, 'Videos', d1.from + 80) - 4);
	const atFern = Math.max(atVideos + 6, wordFrame(cues, 'Fernsehen', d1.from + 120) - 4);
	const tiles = [
		{k: 'video' as const, v: MEDIEN.video.wert, u: MEDIEN.video.einheit, l: MEDIEN.video.label, at: at24, c: COOL, big: true, ca: false},
		{k: 'internet' as const, v: MEDIEN.internet.wert, u: MEDIEN.internet.einheit, l: MEDIEN.internet.label, at: atVideos + 4, c: KAT_COLOR.vergleich, big: false, ca: true},
		{k: 'spiele' as const, v: MEDIEN.spiele.wert, u: MEDIEN.spiele.einheit, l: MEDIEN.spiele.label, at: atFern, c: MINT, big: false, ca: false},
	];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-medien" />
			{ERA_OBJECTS[2026].slice(0, 3).map((n, i) => (
				<div key={n} style={{position: 'absolute', left: [70, 820, 760][i], top: [980, 400, 1080][i] + Math.sin((frame + i * 30) / 20) * 10, opacity: 0.22, rotate: `${[-12, 10, -6][i]}deg`}}>
					<EraObject name={n} size={170} color="#9FD8FF" accent={COOL} />
				</div>
			))}
			<SceneTag text="DIGITALE LEBENSWELT" color={KAT_COLOR.befund} icon="doc" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="befund" />
			</In>
			<SmallNote text="Durchschnitt der befragten 15- bis 18-Jährigen · 2025/26" top={424} size={22} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 470, display: 'flex', flexDirection: 'column', gap: 18}}>
				{tiles.map((t) => (
					<In key={t.k} at={t.at} dx={-40} dy={0} style={{position: 'relative'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: t.big ? '22px 26px' : '14px 26px', borderRadius: 24, background: 'rgba(8,10,28,0.92)', border: `3px solid ${withAlpha(t.c, 0.85)}`, boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 26px ${withAlpha(t.c, 0.16)}`}}>
							<MediaGlyph kind={t.k} size={t.big ? 96 : 70} color={t.c} />
							<div style={{display: 'flex', flexDirection: 'column'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: t.big ? 92 : 58, lineHeight: 1, color: COLORS.text, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>
									{`${t.ca ? '≈ ' : ''}${de(t.v, Number.isInteger(t.v) ? 0 : 1)}`}
									<span style={{fontSize: t.big ? 40 : 30, color: t.c}}>{` ${t.u}`}</span>
								</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: t.big ? 26 : 22, color: withAlpha('#FFFFFF', 0.82)}}>{t.l}</span>
							</div>
						</div>
					</In>
				))}
			</div>
			<In at={atFern + 6} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1110, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${KAT_COLOR.methode}`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: KAT_COLOR.methode, textDecoration: 'line-through'}}>Σ</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 23, color: COLORS.text, whiteSpace: 'nowrap'}}>{MEDIEN.hinweis.toUpperCase()}</span>
				</div>
			</In>
			<Sfx name="notify" at={at24} volume={0.4} />
			<Sfx name="blip" at={atVideos + 4} volume={0.35} />
			<Sfx name="blip" at={atFern} volume={0.35} />
			<Sfx name="click" at={Math.min(durationInFrames - 6, atFern + 6)} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Psychische Belastungen (Zeitreihe, Selbstauskunft) */

export const PsycheScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const p1 = cue(cues, 'p1', 0);
	const at21 = Math.max(2, wordFrame(cues, '21', p1.from + 6) - 4);
	const atBer = Math.max(at21 + 6, wordFrame(cues, 'berichten', p1.from + 30) - 4);
	const atZwoelf = Math.max(atBer + 6, wordFrame(cues, 'zwölf', p1.from + 100) - 4);
	const at19 = Math.max(atZwoelf + 6, wordFrame(cues, '19', p1.from + 150) - 4);
	const big = useSpring(at21, 12, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="mj-psyche" />
			<SceneTag text="PSYCHISCHE BELASTUNG" color={KAT_COLOR.herausforderung} icon="users" />
			<In at={1} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="herausforderung" />
			</In>
			{frame >= at21 - 1 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: Math.min(1, big * 1.6), translate: `0 ${(1 - big) * 30}px`}}>
					<Extruded text={`${PSYCHE.aktuell} %`} size={150} color={KAT_COLOR.herausforderung} side="#6A2A14" />
					<div style={{display: 'flex', flexDirection: 'column', gap: 2, opacity: interpolate(frame, [atBer, atBer + 8], [0, 1], clamp)}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.1, color: COLORS.text}}>BERICHTEN VON</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.1, color: COLORS.text}}>PSYCHISCHEN PROBLEMEN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.78), opacity: interpolate(frame, [atZwoelf, atZwoelf + 8], [0, 1], clamp)}}>in den letzten 12 Monaten · 2025/26</span>
					</div>
				</div>
			) : null}
			<In at={atBer} dy={20} style={{left: 110, top: 680}}>
				<TrendLine
					points={PSYCHE.reihe.map((p) => ({label: p.jahr, value: p.wert}))}
					min={0}
					max={30}
					width={820}
					height={330}
					color={KAT_COLOR.herausforderung}
					from={atBer + 2}
					draw={Math.max(20, at19 - atBer - 4)}
					highlight={frame >= at19 ? ['2024', '2025/26'] : ['2025/26']}
				/>
			</In>
			<In at={atBer + 10} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1108, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 23, color: COLORS.text}}>{`SELBSTAUSKUNFT – KEINE ÄRZTLICHE DIAGNOSE · HÖCHSTER WERT DER REIHE: ${PSYCHE.hoechst.wert} % (${PSYCHE.hoechst.jahr})`}</span>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<KatChip kind="offen" size={17} />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.78), whiteSpace: 'nowrap'}}>z. B. mit der Mediennutzung</span>
				</div>
			</In>
			<Sfx name="softImpact" at={at21} volume={0.45} />
			<Sfx name="tick" at={atBer + 2} volume={0.35} />
			<Sfx name="blip" at={at19} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 10: Generationenvergleich (= Infografik) */

export const BilanzScene: React.FC<SceneProps> = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<EraStage seam={540} zoom={1.04} plane={0.5} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.85) 0%, rgba(6,8,24,0.82) 60%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="GENERATIONENVERGLEICH" color={KAT_COLOR.vergleich} icon="clock" />
			<div style={{position: 'absolute', left: 80, top: 380}}>
				<GenerationTable t={frame} width={920} />
			</div>
			<Illu text="HINTERGRUND: ILLUSTRATION 2002 | 2026" top={1240} />
			<Sfx name="paper" at={2} volume={0.4} />
			<Sfx name="click" at={8} volume={0.3} />
			<Sfx name="click" at={13} volume={0.3} />
			<Sfx name="click" at={18} volume={0.3} />
			<Sfx name="softImpact" at={26} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Skyline 2026 + Kommentarfrage + Abo-Aufruf */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 60) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<EraStage seam={-20} zoom={interpolate(frame, [0, durationInFrames], [1.0, 1.08])} lift={-20} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.35) 24%, rgba(6,8,24,${0.3 + 0.3 * dim}) 45%, rgba(6,8,24,${0.35 + 0.3 * dim}) 75%, rgba(6,8,24,0.88) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.1, color: COLORS.text}}>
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
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? '#3DDC84' : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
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
