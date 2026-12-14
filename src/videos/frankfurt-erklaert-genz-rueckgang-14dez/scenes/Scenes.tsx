import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import statesData from '../../../data/maps/deutschland-bundeslaender.json';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {DatenRaumHintergrund, type GeoOrigin, geoToWelt, landesPlatte, lichtSaeule, plattform, prisma, type V3, weltLinie, type WeltObjekt, WeltObjekte} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {RaumText} from '../../../formats/frankfurt-erklaert/visuals/ErwartungBilanz';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {type KalenderBlatt, TagesKalender3D} from '../../../formats/frankfurt-erklaert/visuals/TagesKalender3D';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {Rain} from '../../frankfurt-erklaert-20nov-vorbilanz/visuals/Weather';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND, STAND_KURZ} from '../content';
import {RUECKGANG_COVER_CAM, RUECKGANG_COVER_LAYOUT} from '../cover-layout';
import {
	FRANKFURT,
	formatDe,
	type Kategorie,
	KATEGORIE_FARBE,
	LEIPZIG,
	LEIPZIG_HINWEIS,
	leipzigNovDez,
	leipzigRueckgang,
	MUENCHEN,
	THEMEN,
	URSACHEN,
	type Versammlung,
	ZITATE,
} from '../data/verlauf';

/**
 * #34 „Gen Z regelt – warum kommen immer weniger Menschen?“ – eine zusammenhängende 3D-Analysewelt „Protest-Zeitachse“:
 * Skyline → Daten-Raum mit drei Protesttagen (gleiche Skala, getrennte Versammlungen) → Deutschland-Platte (Leipzig, München) →
 * Medienwelt (Demo ≠ Ausschreitungen) → Organisationsnetz → zwei gleichwertige Perspektiven → Regen über dem Main → fünf gleichrangige
 * Gründe → zurück zur Skyline. Alles symbolisch; keine Menschenmengen, keine Krawallbilder, keine echten Personen.
 */

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/** Farben = Funktion, keine Wertung (kein Rot für „wenig“, kein Grün für „viel“). */
const Z = {
	erw: '#B9C4E8',
	ist: '#7FE0C0',
	offen: '#FFB547',
	blue: '#9EC2F0',
	violet: '#B794F6',
	gold: '#FFC86A',
	panel: 'rgba(8,12,32,0.93)',
} as const;
const STEEL_SIDE = '#26386A';
const GOLD_SIDE = '#6E5410';

/* ------------------------------------------------------------------ Bausteine */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1 || out <= 0.001) return null;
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

const KAT_ICON: Record<Kategorie, P2IconName> = {DOKUMENTIERT: 'doc', 'FACHLICHE EINSCHÄTZUNG': 'chat', 'MÖGLICHER EINFLUSS': 'info'};

/** Kennzeichnung jeder Ursache: DOKUMENTIERT · FACHLICHE EINSCHÄTZUNG · MÖGLICHER EINFLUSS (Farbe + Text + Symbol). */
const KatChip: React.FC<{k: Kategorie; size?: number}> = ({k, size = 19}) => {
	const c = KATEGORIE_FARBE[k];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: withAlpha(c, 0.16), border: `2px solid ${c}`}}>
			<P2Icon name={KAT_ICON[k]} size={size * 1.1} color={c} stroke={2.6} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 1, color: c, whiteSpace: 'nowrap'}}>{k}</span>
		</div>
	);
};

const Panel: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({color, children, style}) => (
	<div style={{padding: '16px 20px', borderRadius: 22, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.85)}`, boxShadow: `0 18px 44px rgba(0,0,0,0.55), 0 0 30px ${withAlpha(color, 0.12)}`, ...style}}>{children}</div>
);

/** Zähler: läuft vom Erscheinen bis zum gesprochenen Wert (Wort-Cue), danach steht die Zahl (kein stehendes „0“). */
const Counter: React.FC<{value: number; prefix?: string; from: number; to: number; size: number; color: string; step?: number}> = ({value, prefix = '', from, to, size, color, step}) => {
	const frame = useCurrentFrame();
	const st = step ?? (value >= 1000 ? 100 : value >= 100 ? 10 : 1);
	const v = Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [value * 0.4, value], {...clamp, easing: EASE_OUT}) / st) * st;
	const shown = frame >= to ? value : v;
	return (
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -1.5, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 0 36px ${withAlpha(color, 0.35)}, 0 10px 26px rgba(0,0,0,0.85)`}}>
			{prefix}
			{formatDe(shown)}
		</span>
	);
};

/** Isometrische Säule im Bildraum (Titelbild/Infografik): Glas = Erwartung, massiv = gemeldet. */
const IsoBar: React.FC<{x: number; bottom: number; w: number; h: number; color: string; glass?: boolean; d?: number}> = ({x, bottom, w, h, color, glass = false, d = 30}) => {
	const dx = d * 0.85;
	const dy = d * 0.5;
	const top = bottom - h;
	const dash = glass ? {strokeDasharray: '8 6'} : {};
	return (
		<g>
			<ellipse cx={x + w / 2 + dx / 2} cy={bottom + 6} rx={w * 0.85} ry={10} fill="rgba(0,0,0,0.45)" />
			<polygon points={`${x + w},${bottom} ${x + w + dx},${bottom - dy} ${x + w + dx},${top - dy} ${x + w},${top}`} fill={glass ? withAlpha(color, 0.08) : withAlpha(color, 0.62)} stroke={glass ? color : withAlpha('#FFFFFF', 0.2)} strokeWidth={glass ? 2.5 : 1.5} {...dash} />
			<polygon points={`${x},${bottom} ${x + w},${bottom} ${x + w},${top} ${x},${top}`} fill={glass ? withAlpha(color, 0.12) : color} stroke={glass ? color : withAlpha('#FFFFFF', 0.35)} strokeWidth={glass ? 3 : 1.5} {...dash} />
			<polygon points={`${x},${top} ${x + w},${top} ${x + w + dx},${top - dy} ${x + dx},${top - dy}`} fill={glass ? withAlpha(color, 0.22) : withAlpha('#FFFFFF', 0.85)} stroke={glass ? color : withAlpha('#FFFFFF', 0.9)} strokeWidth={glass ? 3 : 1.5} {...dash} />
		</g>
	);
};

const Shade: React.FC<{top?: number; mid?: number; bottom?: number}> = ({top = 0.8, mid = 0.1, bottom = 0.75}) => (
	<AbsoluteFill style={{background: `linear-gradient(rgba(4,6,20,${top}) 0%, rgba(4,6,20,${top * 0.55}) 22%, rgba(4,6,20,${mid}) 40%, rgba(4,6,20,${mid}) 62%, rgba(4,6,20,${bottom}) 100%)`}} />
);

/** 2D-Beschriftung an einem Weltpunkt (nur oberhalb des Untertitel-Bands, darunter weich ausgeblendet). */
const WeltLabel: React.FC<{cam: WorldCam; p: V3; children: React.ReactNode; on?: number; dy?: number; dx?: number; maxY?: number}> = ({cam, p, children, on = 1, dy = -10, dx = 0, maxY = 1250}) => {
	const q = projectWorld(cam, p);
	if (!q || on <= 0.01) return null;
	const fade = interpolate(q.y + dy, [maxY - 90, maxY], [1, 0], clamp);
	if (fade <= 0.01) return null;
	return <div style={{position: 'absolute', left: q.x + dx, top: q.y + dy, translate: '-50% -100%', opacity: on * fade}}>{children}</div>;
};

const Bubble: React.FC<{text: string; color: string; sub?: string; size?: number; dashed?: boolean}> = ({text, color, sub, size = 24, dashed}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3px 12px', borderRadius: 10, background: 'rgba(8,10,28,0.92)', border: `2px ${dashed ? 'dashed' : 'solid'} ${color}`, boxShadow: '0 8px 20px rgba(0,0,0,0.5)'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap'}}>{text}</span>
			{sub ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: size * 0.68, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{sub}</span> : null}
		</div>
		<div style={{width: 2, height: 12, background: withAlpha(color, 0.7)}} />
	</div>
);

/* ------------------------------------------------------------------ Titelbild */

/** Mini-Zeitachse Leipzig (einzige Stadt mit drei vergleichbaren Polizeizahlen) – gleiche Skala, Basis 0. */
const CoverLeipzig: React.FC<{top: number; height: number}> = ({top, height}) => {
	const base = top + height - 34;
	const maxH = height - 92;
	const xs = [300, 500, 700];
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<line x1={200} x2={860} y1={base + 4} y2={base + 4} stroke={withAlpha(Z.blue, 0.7)} strokeWidth={3} />
			{LEIPZIG.map((l, i) => {
				const h = (l.wert / LEIPZIG[0].wert) * maxH;
				return (
					<g key={l.tag}>
						<IsoBar x={xs[i] - 30} bottom={base} w={60} h={h} color={Z.ist} d={26} />
						<text x={xs[i] + 10} y={base - h - 26} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={34} fill="#FFFFFF" stroke="rgba(0,0,0,0.6)" strokeWidth={5} paintOrder="stroke">
							{formatDe(l.wert)}
						</text>
						<text x={xs[i]} y={base + 30} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={24} fill={Z.blue}>
							{l.tag}
						</text>
					</g>
				);
			})}
			<text x={880} y={top + 40} textAnchor="end" fontFamily={FONTS.heading} fontWeight={900} fontSize={24} fill={Z.ist}>
				LEIPZIG LAUT POLIZEI
			</text>
		</svg>
	);
};

/**
 * Titelbild „GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?“ – Frankfurter Skyline am Winterabend, Zeitachse Halloween → 20.11. → 12.12.,
 * Leipzig-Säulen (Polizei, gleiche Skala) und „Mögliche Gründe im Check“. Frage statt Behauptung, keine Krawallbilder.
 */
export const RueckgangCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const L = RUECKGANG_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <MainWelt camera={RUECKGANG_COVER_CAM} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.55 * text}) 0%, rgba(4,8,24,${0.4 * text}) 15%, rgba(4,8,24,${0.78 * text}) 24%, rgba(4,8,24,${0.74 * text}) 44%, rgba(4,8,24,${0.55 * text}) 50%, rgba(4,8,24,${0.6 * text}) 62%, rgba(4,8,24,${0.7 * text}) 76%, rgba(4,8,24,${0.85 * text}) 100%)`}} />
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
				<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.line3Top + bob, height: L.line3Bottom - L.line3Top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={COVER.big[1]} size={L.line3Size} color={Z.ist} side={STEEL_SIDE} depth={10} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.dateTop, height: L.dateBottom - L.dateTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 32, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.blue}`}}>
						<P2Icon name="clock" size={32} color={Z.blue} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.datum}</span>
					</div>
				</div>
				<CoverLeipzig top={L.viewTop} height={L.viewBottom - L.viewTop} />
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.sourceTop + bob * 0.5, height: L.sourceBottom - L.sourceTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 20, background: 'rgba(10,14,34,0.95)', border: `3px solid ${Z.violet}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
						<P2Icon name="info" size={44} color={Z.violet} stroke={2.6} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.quelle.top}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: Z.violet, whiteSpace: 'nowrap'}}>{COVER.quelle.sub}</span>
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

/* ------------------------------------------------------------------ Szene 1: Titelbild → 8.000 an Halloween → Frage */

const TAGE = FRANKFURT.map((t) => ({kurz: t.kurz, label: t.label}));

/** Zeitachse aus drei Tagen (ohne Zahlen – Frankfurt hat keine vergleichbare Reihe); `lit` = wie viele Punkte leuchten. */
const TagesLeiste: React.FC<{top: number; lit: number; on: number}> = ({top, lit, on}) => (
	<div style={{position: 'absolute', left: 130, right: 130, top, height: 120, opacity: on}}>
		<div style={{position: 'absolute', left: 40, right: 40, top: 30, height: 4, borderRadius: 2, background: withAlpha(Z.blue, 0.3)}} />
		<div style={{position: 'absolute', left: 40, top: 30, height: 4, width: `${Math.max(0, Math.min(1, lit / 2)) * 740}px`, maxWidth: 740, borderRadius: 2, background: Z.blue, boxShadow: `0 0 18px ${Z.blue}`}} />
		{TAGE.map((t, i) => {
			const a = Math.max(0, Math.min(1, lit - i + 1));
			return (
				<div key={t.kurz} style={{position: 'absolute', left: 40 + i * 370, top: 0, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<div style={{width: 64, height: 64, borderRadius: 32, background: a > 0.5 ? Z.blue : 'rgba(10,16,40,0.95)', border: `4px solid ${Z.blue}`, boxShadow: `0 0 ${24 * a}px ${Z.blue}`, scale: String(0.85 + 0.15 * a)}} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 4px 12px rgba(0,0,0,0.9)'}}>{t.kurz}</span>
				</div>
			);
		})}
	</div>
);

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 40);
	const a2 = cue(cues, 'a2', 140);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const at8 = wordFrame(cues, '8.000', a1.from + 50);
	const atWeniger = wordFrame(cues, 'weniger', a2.from + 14) - 4;
	const atWarum = wordFrame(cues, 'warum', a2.from + 40) - 4;
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: RUECKGANG_COVER_CAM},
			{frame: morphAt, cam: {...RUECKGANG_COVER_CAM, x: 790}},
			{frame: morphAt + 70, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 10, cam: MAIN_CAMS.hoch},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const big = useSpring(morphAt + 6, 13, 160);
	const shrink = interpolate(frame, [atWeniger, atWeniger + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const q = useSpring(atWarum - 6, 12, 170);
	const lit = interpolate(frame, [atWeniger, atWeniger + 12, atWarum, durationInFrames], [0, 1, 1, 3], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.4) 24%, rgba(4,8,24,0.2) 45%, rgba(4,8,24,0.35) 66%, rgba(4,8,24,0.85) 100%)'}} />
			{frame < morphAt + 14 ? <RueckgangCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="1 · DIE AUSGANGSLAGE" color={Z.blue} icon="clock" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, big * 1.6) * (1 - 0.45 * shrink), scale: String((0.8 + 0.2 * big) * (1 - 0.38 * shrink)), transformOrigin: '50% 0%'}}>
						<Pill text="31. OKTOBER · HALLOWEEN · FRANKFURT" color={Z.blue} icon="pin" size={25} />
						<div style={{marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 16}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>RUND</span>
							<Counter value={8000} from={morphAt + 6} to={at8} size={170} color="#FFFFFF" />
						</div>
						<span style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: Z.ist, whiteSpace: 'nowrap'}}>AUF DER STRASSE · LAUT POLIZEI</span>
						<span style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>Ausschreitungen auf der Zeil erst nach der Demo</span>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, q * 1.5), translate: `0 ${(1 - q) * 40}px`, scale: String(0.85 + 0.15 * q)}}>
						<RaumText text="WARUM KOMMEN" size={92} color="#FFFFFF" side={STEEL_SIDE} depth={11} glow={0.3} />
						<RaumText text="WENIGER?" size={108} color={YELLOW} side={GOLD_SIDE} depth={12} glow={0.4} />
					</div>
					<TagesLeiste top={1060} lit={lit} on={interpolate(frame, [atWeniger, atWeniger + 10], [0, 1], clamp)} />
					<Illu top={1200} opacity={dim} />
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} />
			{/* 3 Frames nach dem Wortanfang: nicht auf Adams lautester Stelle („8.000“) – True Peak im Mix */}
			<Sfx name="impact.statistic" at={at8 + 3} volume={0.8} />
			<Sfx name="headline.accent" at={atWarum} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Daten-Raum – drei Protesttage auf EINER Skala */

/** Skala aller Säulen der Zeitachse: 8.000 → 150 Welteinheiten, Basis 0 (Test: dieselbe Skala für alle Versammlungen). */
export const ACHSE_SKALA = {max: 8000, hoehe: 150} as const;
export const achsenHoehe = (v: number) => (v / ACHSE_SKALA.max) * ACHSE_SKALA.hoehe;

/** Plattform-Mitten (x) der drei Protesttage; Versammlungen eines Tages stehen getrennt nebeneinander. */
export const TAG_X = {halloween: 0, nov: 300, dez: 600} as const;
const VERS_X: Record<string, number> = {'ffm-1031': 0, 'ffm-1120-werft': 252, 'ffm-1120-zug': 348, 'ffm-1212-messe': 552, 'ffm-1212-gallus': 648};
const PLATTFORM_R = 96;
const ACHSE_Z = -128;

const axisCam = (x: number): WorldCam => ({x, y: 150, z: -360, pitch: 22, yaw: 0, f: 1000, cy: 1000});
const AXIS_WIDE: WorldCam = {x: 300, y: 380, z: -1000, pitch: 20, yaw: 0, f: 1000, cy: 980};

type Wachstum = Record<string, {vorab: number; ist: number}>;

const zeitachseObjekte = (cam: WorldCam, g: Wachstum, rise: number[], t: number): WeltObjekt[] => {
	const objs: WeltObjekt[] = [];
	FRANKFURT.forEach((tag, i) => {
		const p = plattform(cam, {key: `pl-${tag.id}`, x: TAG_X[tag.id], z: 0, r: PLATTFORM_R, h: 5, rise: rise[i], color: '#1A2858', edge: Z.blue, glow: 0.9});
		if (p) objs.push(p);
		tag.versammlungen.forEach((v) => {
			const x = VERS_X[v.id];
			const gw = g[v.id] ?? {vorab: 0, ist: 0};
			if (v.vorab && gw.vorab > 0) {
				const o = prisma(cam, {key: `${v.id}-v`, x, z: 0, w: 38, h: achsenHoehe(v.vorab.wert) * gw.vorab, stil: 'ghost', color: Z.erw, t});
				if (o) objs.push({...o, depth: o.depth + 2});
			}
			if (v.gemeldet && gw.ist > 0) {
				const h = Math.max(0.9, achsenHoehe(v.gemeldet.wert)) * gw.ist;
				const o = prisma(cam, {key: `${v.id}-i`, x, z: 0, w: v.vorab ? 22 : 40, h, stil: 'solid', color: Z.ist, t});
				if (o) objs.push(o);
			}
		});
	});
	return objs;
};

const AchsenLinie: React.FC<{cam: WorldCam; on: number}> = ({cam, on}) => {
	const seg = weltLinie(cam, [-220, 0.2, ACHSE_Z], [-220 + 1060 * on, 0.2, ACHSE_Z]);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			{seg ? (
				<>
					<line x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={withAlpha(Z.blue, 0.25)} strokeWidth={14} strokeLinecap="round" />
					<line x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={Z.blue} strokeWidth={3.5} strokeLinecap="round" />
				</>
			) : null}
		</svg>
	);
};

const Zeile: React.FC<{glas?: boolean; label: string; wert: React.ReactNode; urheber: string; color: string}> = ({glas, label, wert, urheber, color}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
		<div style={{width: 22, height: 30, borderRadius: 4, background: glas ? withAlpha(color, 0.12) : color, border: `2.5px ${glas ? 'dashed' : 'solid'} ${color}`, flexShrink: 0}} />
		<div style={{display: 'flex', flexDirection: 'column'}}>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color, whiteSpace: 'nowrap'}}>{label}</span>
				{wert}
			</div>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{urheber}</span>
		</div>
	</div>
);

const Wert: React.FC<{text: string; color: string}> = ({text, color}) => <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1, color, whiteSpace: 'nowrap'}}>{text}</span>;

const VersammlungKarte: React.FC<{v: Versammlung; atIst: number; atIstWort: number; width: number}> = ({v, atIst, atIstWort, width}) => {
	const frame = useCurrentFrame();
	return (
		<Panel color={v.strittig ? Z.offen : Z.blue} style={{width, display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px'}}>
			<div style={{display: 'flex', flexDirection: 'column'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.05, color: COLORS.text}}>{v.name.toUpperCase()}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha(Z.blue, 0.95)}}>{v.zuordnung}</span>
			</div>
			{v.vorab ? <Zeile glas label={v.vorab.art === 'angemeldet' ? 'ANGEMELDET' : 'ERWARTET'} wert={<Wert text={formatDe(v.vorab.wert)} color={Z.erw} />} urheber={`laut ${v.vorab.urheber}`} color={Z.erw} /> : null}
			{v.gemeldet && frame >= atIst - 1 ? (
				<Zeile label="GEMELDET" wert={<Counter value={v.gemeldet.wert} prefix="≈ " from={atIst} to={atIstWort} size={40} color={Z.ist} />} urheber={`laut ${v.gemeldet.urheber}`} color={Z.ist} />
			) : null}
			{v.hinweis ? <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, lineHeight: 1.2, color: v.strittig ? Z.offen : COLORS.textMuted}}>{v.hinweis}</span> : null}
		</Panel>
	);
};

const Fade: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [from, from + 8, to - 6, to], [0, 1, 1, 0], clamp);
	if (o <= 0.001) return null;
	return <div style={{position: 'absolute', inset: 0, opacity: o}}>{children}</div>;
};

export const FrankfurtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 130);
	const b3 = cue(cues, 'b3', 200);
	const b4 = cue(cues, 'b4', 360);
	const atWerft = wordFrame(cues, 'Weseler', b1.from + 30) - 6;
	const at30 = wordFrame(cues, '30', b1.to - 10);
	const at1000 = wordFrame(cues, '1.000', b2.to - 10);
	const atMesse = wordFrame(cues, 'Messe', b3.from + 20) - 6;
	const at60 = wordFrame(cues, '60', b3.from + 60);
	const atGallus = wordFrame(cues, 'Gallusanlage', b3.from + 80) - 6;
	const at400 = wordFrame(cues, '400', b3.to - 8);
	const atAdd = wordFrame(cues, 'Zusammenzählen', b4.from + 2) - 4;
	const atWechsel = wordFrame(cues, 'wechselten', b4.from + 40) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: {...axisCam(-40), yaw: 6}},
			{frame: Math.max(8, b1.from - 4), cam: axisCam(0)},
			{frame: b1.from + 22, cam: axisCam(300)},
			{frame: Math.max(b1.from + 24, b3.from - 6), cam: {...axisCam(316), z: -390}},
			{frame: b3.from + 18, cam: axisCam(600)},
			{frame: Math.max(b3.from + 20, b4.from - 6), cam: {...axisCam(612), z: -390}},
			{frame: b4.from + 24, cam: AXIS_WIDE},
			{frame: durationInFrames + 6, cam: {...AXIS_WIDE, x: 312, z: -1030}},
		],
		EASE_IN_OUT,
	);
	const sp = (at: number) => interpolate(frame, [at, at + 18], [0, 1], {...clamp, easing: EASE_OUT});
	const grow: Wachstum = {
		'ffm-1031': {vorab: 0, ist: sp(-12)},
		'ffm-1120-werft': {vorab: sp(atWerft), ist: sp(at30 - 8)},
		'ffm-1120-zug': {vorab: 0, ist: sp(at1000 - 10)},
		'ffm-1212-messe': {vorab: sp(atMesse), ist: sp(at60 - 8)},
		'ffm-1212-gallus': {vorab: sp(atGallus), ist: sp(at400 - 10)},
	};
	const rise = [sp(-14), sp(b1.from - 10), sp(b3.from - 10)];
	const objs = zeitachseObjekte(cam, grow, rise, frame);
	const [hal] = FRANKFURT[0].versammlungen;
	const [werft, zug] = FRANKFURT[1].versammlungen;
	const [messe, gallus] = FRANKFURT[2].versammlungen;
	const stamp = useSpring(atAdd, 11, 190);
	const wechsel = interpolate(frame, [atWechsel, atWechsel + 18], [0, 1], {...clamp, easing: EASE_OUT});
	// Bogen „einige wechselten“ zwischen den Säulen am 12.12.
	const pm = projectWorld(cam, [VERS_X['ffm-1212-messe'], 14, 0]);
	const pg = projectWorld(cam, [VERS_X['ffm-1212-gallus'], 14, 0]);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} />
			<AchsenLinie cam={cam} on={sp(-10)} />
			<WeltObjekte objs={objs} />
			{FRANKFURT.map((t) => (
				<WeltLabel key={t.id} cam={cam} p={[TAG_X[t.id], 0, ACHSE_Z]} dy={56} on={rise[FRANKFURT.indexOf(t)]}>
					<div style={{padding: '4px 14px', borderRadius: 12, background: 'rgba(8,12,32,0.94)', border: `2px solid ${Z.blue}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{t.kurz} · {t.label === 'HALLOWEEN' ? 'HALLOWEEN' : t.id === 'nov' ? 'FREITAG' : 'SAMSTAG'}</div>
				</WeltLabel>
			))}
			{wechsel > 0.01 && pm && pg ? (
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<path d={`M ${pm.x} ${pm.y} Q ${(pm.x + pg.x) / 2} ${Math.min(pm.y, pg.y) - 90} ${pg.x} ${pg.y}`} fill="none" stroke={Z.offen} strokeWidth={3.5} strokeDasharray="9 8" pathLength={1} strokeDashoffset={0} opacity={wechsel} />
				</svg>
			) : null}
			{/* Werte an den Säulen in der Gesamtansicht (nur gemeldete Zahlen; Glas = Legende) */}
			<WeltLabel cam={cam} p={[VERS_X[hal.id], achsenHoehe(8000) * grow['ffm-1031'].ist + 2, 0]} on={grow['ffm-1031'].ist}>
				<Bubble text="≈ 8.000" color={Z.ist} size={24} />
			</WeltLabel>
			<WeltLabel cam={cam} p={[VERS_X[werft.id], 6, 0]} dx={-34} on={grow[werft.id].ist}>
				<Bubble text="≈ 30" color={Z.ist} size={22} />
			</WeltLabel>
			<WeltLabel cam={cam} p={[VERS_X[zug.id], achsenHoehe(1000) * grow[zug.id].ist + 2, 0]} dx={34} on={grow[zug.id].ist}>
				<Bubble text="≈ 1.000" color={Z.ist} size={22} />
			</WeltLabel>
			<WeltLabel cam={cam} p={[VERS_X[messe.id], 12, 0]} dx={-30} on={grow[messe.id].ist}>
				<Bubble text="≈ 60" color={Z.offen} size={22} dashed />
			</WeltLabel>
			<WeltLabel cam={cam} p={[VERS_X[gallus.id], 12, 0]} dx={30} on={grow[gallus.id].ist}>
				<Bubble text="≈ 400" color={Z.offen} size={22} dashed />
			</WeltLabel>
			<Shade top={0.86} mid={0} bottom={0.4} />
			<SceneTag text="2 · FRANKFURT: DREI TAGE" color={Z.blue} icon="pin" />
			{/* Phase 1: Halloween */}
			<Fade from={-10} to={b1.from + 6}>
				<div style={{position: 'absolute', left: LAYOUT.left, top: 380}}>
					<Panel color={Z.blue} style={{display: 'flex', flexDirection: 'column', gap: 6, width: 520}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text}}>31.10. · HALLOWEEN</span>
						<Zeile label="GEMELDET" wert={<Wert text="≈ 8.000" color={Z.ist} />} urheber={`laut ${hal.gemeldet?.urheber ?? ''}`} color={Z.ist} />
					</Panel>
				</div>
			</Fade>
			{/* Phase 2: 20. November – zwei getrennte Versammlungen */}
			<Fade from={atWerft - 4} to={b3.from + 4}>
				<div style={{position: 'absolute', left: LAYOUT.left, top: 380}}>
					<VersammlungKarte v={werft} atIst={at30 - 14} atIstWort={at30} width={420} />
				</div>
				<In at={at1000 - 18} dx={40} dy={0} style={{left: LAYOUT.left + 446, top: 380}}>
					<VersammlungKarte v={zug} atIst={at1000 - 14} atIstWort={at1000} width={420} />
				</In>
			</Fade>
			{/* Phase 3: 12. Dezember – zwei getrennte Versammlungen, Zuordnung strittig */}
			<Fade from={atMesse - 4} to={b4.from + 8}>
				<div style={{position: 'absolute', left: LAYOUT.left, top: 380}}>
					<VersammlungKarte v={messe} atIst={at60 - 14} atIstWort={at60} width={420} />
				</div>
				<In at={atGallus - 4} dx={40} dy={0} style={{left: LAYOUT.left + 446, top: 380}}>
					<VersammlungKarte v={gallus} atIst={at400 - 14} atIstWort={at400} width={420} />
				</In>
			</Fade>
			{/* Phase 4: Gesamtansicht – nicht addierbar, keine Verlaufslinie */}
			{frame >= atAdd - 2 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
					<div style={{opacity: Math.min(1, stamp * 1.5), scale: String(1.25 - 0.25 * stamp), rotate: `${-3 * stamp}deg`, padding: '8px 26px', borderRadius: 16, border: `5px solid ${Z.offen}`, background: 'rgba(30,18,4,0.92)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, letterSpacing: 2, color: Z.offen}}>NICHT ADDIERBAR</div>
					<In at={atAdd + 8} dy={16} style={{position: 'relative'}}>
						<Pill text="VERSCHIEDENE VERSAMMLUNGEN · KEINE VERLAUFSLINIE" color={Z.blue} icon="line" size={22} />
					</In>
					<In at={atWechsel} dy={16} style={{position: 'relative'}}>
						<Pill text="EINIGE WECHSELTEN DIE DEMO · t-online ordnet anders zu" color={Z.offen} icon="users" size={21} dashed />
					</In>
				</div>
			) : null}
			<In at={b4.from + 20} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 600, display: 'flex', justifyContent: 'center', gap: 10}}>
				<Pill text="GLAS = ANGEMELDET/ERWARTET" color={Z.erw} size={18} dashed />
				<Pill text="MASSIV = GEMELDET" color={Z.ist} size={18} />
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG · GLEICHE SKALA" top={1226} opacity={interpolate(frame, [0, 10], [0, 1], clamp)} />
			<Sfx name="whoosh.short" at={b1.from + 8} volume={0.55} />
			<Sfx name="number.reveal" at={at30} />
			<Sfx name="number.reveal" at={at1000} volume={0.75} />
			<Sfx name="compare.accent" at={at400} />
			<Sfx name="stamp.factcheck" at={atAdd + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Deutschland-Platte – Leipzig (drei Polizeizahlen) und München */

type StateRec = {iso: string; rings: [number, number][][]};
const STATES = (statesData as unknown as {states: StateRec[]}).states.map((s) => ({iso: s.iso, ring: s.rings.reduce((a, b) => (b.length > a.length ? b : a))}));
export const DE_ORIGIN: GeoOrigin = {lon: 10.45, lat: 51.16, k: 0.9};
export const ORTE = {
	frankfurt: [8.6821, 50.1109],
	leipzig: [12.3731, 51.3397],
	muenchen: [11.5761, 48.1372],
} as const;
const welt = (id: keyof typeof ORTE) => geoToWelt(DE_ORIGIN, ORTE[id][0], ORTE[id][1]);
const PLATTE_H = 7;
/** Skala der Städtesäulen: 7.000 → 170 Einheiten (Leipzig und München auf derselben Skala, Basis 0). */
export const STADT_SKALA = {max: 7000, hoehe: 170} as const;
const stadtHoehe = (v: number) => (v / STADT_SKALA.max) * STADT_SKALA.hoehe;

const DE_WIDE: WorldCam = {x: 0, y: 980, z: -1040, pitch: 42, yaw: 0, f: 1000, cy: 780};
const camOn = (id: keyof typeof ORTE, dx = 30, dist = 470): WorldCam => {
	const [x, z] = welt(id);
	return {x: x + dx, y: 300, z: z - dist, pitch: 22, yaw: -3, f: 1000, cy: 920};
};

const LEIPZIG_DX = [-42, 0, 42];
const MUENCHEN_DX = [-15, 15];

export const StaedteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 220);
	const c3 = cue(cues, 'c3', 260);
	const atL = [wordFrame(cues, '7.000', c1.from + 60), wordFrame(cues, '2.500', c1.from + 120), wordFrame(cues, '2.300', c1.from + 180)];
	const atDrittel = wordFrame(cues, 'Drittel', c2.from + 16) - 6;
	const atM5 = wordFrame(cues, '5.000', c3.from + 40);
	const atM500 = wordFrame(cues, '500', c3.to - 10);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: {...camOn('frankfurt', 20, 420), y: 360, pitch: 26}},
			{frame: 22, cam: DE_WIDE},
			{frame: Math.max(30, c1.from + 26), cam: camOn('leipzig')},
			{frame: Math.max(c1.from + 30, c3.from - 8), cam: {...camOn('leipzig', 44, 500), y: 320}},
			{frame: c3.from + 22, cam: camOn('muenchen', 20, 440)},
			{frame: durationInFrames + 6, cam: {...camOn('muenchen', 30, 470), y: 330}},
		],
		EASE_IN_OUT,
	);
	const sp = (at: number, d = 16) => interpolate(frame, [at, at + d], [0, 1], {...clamp, easing: EASE_OUT});
	const objs: WeltObjekt[] = [];
	for (const s of STATES) {
		const o = landesPlatte(cam, {key: s.iso, ring: s.ring, origin: DE_ORIGIN, h: PLATTE_H, top: s.iso === 'DE-SN' || s.iso === 'DE-BY' || s.iso === 'DE-HE' ? '#22336E' : '#1A285A', side: '#0E173E', edge: withAlpha(Z.blue, 0.75), glow: 0.4});
		if (o) objs.push(o);
	}
	const [lx, lz] = welt('leipzig');
	const [mx, mz] = welt('muenchen');
	const [fx, fz] = welt('frankfurt');
	LEIPZIG.forEach((l, i) => {
		const o = prisma(cam, {key: `lei-${i}`, x: lx + LEIPZIG_DX[i], z: lz, y0: PLATTE_H, w: 18, h: stadtHoehe(l.wert) * sp(atL[i] - 14, 14), stil: 'solid', color: Z.ist, t: frame});
		if (o) objs.push({...o, depth: o.depth - 600});
	});
	MUENCHEN.forEach((m, i) => {
		const o = prisma(cam, {key: `mue-${i}`, x: mx + MUENCHEN_DX[i], z: mz, y0: PLATTE_H, w: 18, h: stadtHoehe(m.wert) * sp((i === 0 ? atM5 : atM500) - 14, 14), stil: 'solid', color: Z.ist, t: frame});
		if (o) objs.push({...o, depth: o.depth - 600});
	});
	const lsL = lichtSaeule(cam, {key: 'ls-l', x: lx, z: lz, r: 40, h: 240, color: Z.ist, o: 0.6 * interpolate(frame, [c1.from, c1.from + 16, c3.from, c3.from + 14], [0, 1, 1, 0.2], clamp)});
	if (lsL) objs.push({...lsL, depth: lsL.depth - 590});
	const lsM = lichtSaeule(cam, {key: 'ls-m', x: mx, z: mz, r: 40, h: 240, color: Z.ist, o: 0.6 * sp(c3.from)});
	if (lsM) objs.push({...lsM, depth: lsM.depth - 590});
	const leipzigCard = interpolate(frame, [c1.from - 4, c1.from + 8, c3.from, c3.from + 10], [0, 1, 1, 0], clamp);
	const drittel = useSpring(atDrittel, 12, 180);
	const ffm = interpolate(frame, [0, 6, 22, 34], [1, 1, 1, 0.55], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} raster={0.5} />
			<WeltObjekte objs={objs} />
			<WeltLabel cam={cam} p={[fx, PLATTE_H, fz]} on={ffm}>
				<Bubble text="FRANKFURT" color={Z.blue} size={20} />
			</WeltLabel>
			{LEIPZIG.map((l, i) => (
				<WeltLabel key={l.tag} cam={cam} p={[lx + LEIPZIG_DX[i], PLATTE_H + stadtHoehe(l.wert) * sp(atL[i] - 14, 14), lz]} on={sp(atL[i] - 6, 8) * leipzigCard} dx={(i - 1) * 30}>
					<Bubble text={formatDe(l.wert)} sub={l.tag} color={Z.ist} size={23} />
				</WeltLabel>
			))}
			{MUENCHEN.map((m, i) => (
				<WeltLabel key={m.tag} cam={cam} p={[mx + MUENCHEN_DX[i], PLATTE_H + stadtHoehe(m.wert) * sp((i === 0 ? atM5 : atM500) - 14, 14), mz]} on={sp((i === 0 ? atM5 : atM500) - 6, 8)} dx={(i - 0.5) * 40}>
					<Bubble text={m.text} sub={`${m.tag}${m.zeit ? ` · ${m.zeit}` : ''}`} color={Z.ist} size={22} />
				</WeltLabel>
			))}
			<Shade top={0.86} mid={0} bottom={0.4} />
			<SceneTag text="3 · LEIPZIG UND MÜNCHEN" color={Z.ist} icon="pin" />
			{leipzigCard > 0.01 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, top: 380, opacity: leipzigCard}}>
					<Panel color={Z.ist} style={{width: 520, display: 'flex', flexDirection: 'column', gap: 6}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>LEIPZIG · LAUT POLIZEI</span>
						{LEIPZIG.map((l, i) => (
							<div key={l.tag} style={{display: 'flex', alignItems: 'baseline', gap: 12, opacity: Math.max(0.22, sp(atL[i] - 8, 8))}}>
								<span style={{width: 92, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.blue}}>{l.tag}</span>
								<span style={{width: 150, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: Z.ist}}>{l.ca ? '≈ ' : ''}{formatDe(l.wert)}</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{l.zeit}</span>
							</div>
						))}
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, lineHeight: 1.2, color: COLORS.textMuted}}>{LEIPZIG_HINWEIS}</span>
					</Panel>
				</div>
			) : null}
			{frame >= atDrittel - 2 && leipzigCard > 0.01 ? (
				<div style={{position: 'absolute', left: LAYOUT.left + 520 + 18, width: LAYOUT.width - 538, top: 380, opacity: Math.min(1, drittel * 1.5) * leipzigCard, scale: String(0.85 + 0.15 * drittel)}}>
					<Panel color={Z.gold} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 10px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: Z.gold}}>−{Math.round(leipzigRueckgang() * 100)} %</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, textAlign: 'center'}}>≈ ZWEI DRITTEL WENIGER ALS AN HALLOWEEN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted, textAlign: 'center'}}>Nov → Dez: −{Math.round(leipzigNovDez() * 100)} %</span>
						<span style={{marginTop: 4, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 16, letterSpacing: 1, color: Z.gold}}>EIGENE RECHNUNG</span>
					</Panel>
				</div>
			) : null}
			{frame >= c3.from + 8 ? (
				<In at={c3.from + 10} dx={-30} dy={0} style={{left: LAYOUT.left, top: 380}}>
					<Panel color={Z.ist} style={{width: 560, display: 'flex', flexDirection: 'column', gap: 6}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>MÜNCHEN · LAUT POLIZEI</span>
						{MUENCHEN.map((m, i) => (
							<div key={m.tag} style={{display: 'flex', alignItems: 'baseline', gap: 12, opacity: Math.max(0.22, sp((i === 0 ? atM5 : atM500) - 8, 8))}}>
								<span style={{width: 92, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.blue}}>{m.tag}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: Z.ist, whiteSpace: 'nowrap'}}>{m.text}</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{m.zeit}</span>
							</div>
						))}
						<span style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: Z.offen}}>Kein Prozentwert: Spitzenwert ≠ Zählung</span>
					</Panel>
				</In>
			) : null}
			<Illu text="KARTE: NATURAL EARTH · SÄULEN GLEICHE SKALA" top={1226} />
			<Sfx name="map.zoom" at={Math.max(14, c1.from + 10)} />
			<Sfx name="graph.rise" at={atL[0] - 6} volume={0.8} />
			<Sfx name="impact.statistic" at={atDrittel + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Medienwelt – Demo ≠ spätere Ausschreitungen, Einschätzung Zick */

type Kachel = {x: number; y: number; z: number; ry: number; w: number; h: number; art: 'demo' | 'nacht'};
const KACHELN: Kachel[] = [
	{x: -330, y: -170, z: -300, ry: 24, w: 300, h: 200, art: 'demo'},
	{x: -360, y: 90, z: -120, ry: 26, w: 320, h: 210, art: 'demo'},
	{x: -250, y: 330, z: -420, ry: 20, w: 280, h: 190, art: 'demo'},
	{x: 330, y: -180, z: -260, ry: -24, w: 300, h: 200, art: 'nacht'},
	{x: 360, y: 80, z: -80, ry: -26, w: 330, h: 220, art: 'nacht'},
	{x: 250, y: 330, z: -380, ry: -20, w: 290, h: 190, art: 'nacht'},
	{x: 0, y: -40, z: -700, ry: 0, w: 380, h: 250, art: 'nacht'},
	{x: -40, y: 300, z: -900, ry: 6, w: 340, h: 220, art: 'demo'},
];

/** Neutrale Nachrichten-Kachel (keine Logos, keine echten Bilder): Bildfläche + Zeilen. */
const NewsKachel: React.FC<{k: Kachel; t: number; i: number}> = ({k, t, i}) => {
	const demo = k.art === 'demo';
	const c = demo ? Z.blue : Z.offen;
	return (
		<div style={{position: 'absolute', left: -k.w / 2, top: -k.h / 2, width: k.w, height: k.h, transform: `translate3d(${k.x}px, ${k.y + Math.sin(t / 30 + i) * 6}px, ${k.z}px) rotateY(${k.ry}deg)`, borderRadius: 14, background: 'rgba(10,14,34,0.95)', border: `2px solid ${withAlpha(c, 0.7)}`, boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 26px ${withAlpha(c, 0.18)}`, overflow: 'hidden'}}>
			<div style={{height: k.h * 0.62, background: demo ? 'linear-gradient(180deg, #23366E 0%, #3A5AA8 100%)' : 'radial-gradient(ellipse 60% 70% at 50% 85%, #C9701E 0%, #5A2A10 45%, #140A12 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<P2Icon name={demo ? 'megaphone' : 'flare'} size={k.h * 0.3} color={withAlpha('#FFFFFF', 0.75)} stroke={2.4} />
			</div>
			<div style={{padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 7}}>
				<div style={{height: 10, width: '82%', borderRadius: 5, background: withAlpha('#FFFFFF', 0.55)}} />
				<div style={{height: 8, width: '58%', borderRadius: 4, background: withAlpha('#FFFFFF', 0.3)}} />
			</div>
		</div>
	);
};

export const BilderScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', 30);
	const d3 = cue(cues, 'd3', 170);
	const atZick = wordFrame(cues, 'Gewaltforscher', d2.from) - 4;
	const atGeschadet = wordFrame(cues, 'geschadet', d2.to - 14);
	const atZweimal = wordFrame(cues, 'zweimal', d3.from + 20) - 10;
	const dolly = interpolate(frame, [0, durationInFrames], [-200, 420], {easing: EASE_IN_OUT, ...clamp});
	const yaw = interpolate(frame, [0, durationInFrames], [-6, 6], clamp);
	const layers = useSpring(Math.max(0, d1.from - 6), 14, 150);
	const zick = useSpring(atZick, 13, 170);
	const q2 = interpolate(frame, [atZweimal, atZweimal + 10], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 45%, #1E2A66 0%, #0C1238 55%, #050818 100%)'}} />
			<div style={{position: 'absolute', left: 540, top: 820, perspective: 1100, perspectiveOrigin: '0px 0px'}}>
				<div style={{transformStyle: 'preserve-3d', transform: `translateZ(${dolly}px) rotateY(${yaw}deg)`}}>
					{KACHELN.map((k, i) => (
						<div key={i} style={{opacity: interpolate(frame, [i * 2, i * 2 + 10], [0, 1], clamp)}}>
							<NewsKachel k={k} t={frame} i={i} />
						</div>
					))}
				</div>
			</div>
			<Shade top={0.85} mid={0.15} bottom={0.55} />
			<SceneTag text="4 · DIE BILDER" color={Z.violet} icon="chat" />
			{/* zwei zeitliche Ebenen */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 372, display: 'flex', justifyContent: 'space-between', opacity: Math.min(1, layers * 1.5)}}>
				<Pill text="1 · NACHMITTAG: DEMO" color={Z.blue} icon="megaphone" size={22} />
				<Pill text="2 · SPÄTER: AUSSCHREITUNGEN" color={Z.offen} icon="flare" size={22} />
			</div>
			<In at={Math.max(2, d1.from + 4)} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 440, display: 'flex', justifyContent: 'center'}}>
				<Pill text="DEMO ≠ AUSSCHREITUNGEN" color={COLORS.text} size={26} />
			</In>
			{frame >= atZick - 1 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 540, opacity: Math.min(1, zick * 1.6), translate: `0 ${(1 - zick) * 40}px`}}>
					<Panel color={Z.violet} style={{display: 'flex', flexDirection: 'column', gap: 10}}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
							<KatChip k="FACHLICHE EINSCHÄTZUNG" />
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>{ZITATE.zickSchaden.quelle}</span>
						</div>
						<div style={{position: 'relative', height: 150}}>
							<div style={{position: 'absolute', inset: 0, opacity: 1 - q2, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, lineHeight: 1.12, color: COLORS.text}}>
								„Die Ausschreitungen haben der Bewegung <span style={{color: YELLOW, textShadow: `0 0 ${frame >= atGeschadet ? 18 : 0}px ${withAlpha(YELLOW, 0.5)}`}}>enorm geschadet</span>.“
							</div>
							<div style={{position: 'absolute', inset: 0, opacity: q2, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.12, color: COLORS.text}}>
								„Viele junge Menschen werden sich <span style={{color: YELLOW}}>zweimal überlegen</span>, ob sie erneut demonstrieren.“
							</div>
						</div>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: Z.violet}}>{ZITATE.zickSchaden.wer.toUpperCase()}</span>
					</Panel>
				</div>
			) : null}
			<In at={atZweimal + 20} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 900}}>
				<Panel color={Z.blue} style={{padding: '10px 16px'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, lineHeight: 1.25, color: COLORS.text}}>Zick auch: „falsch, ihnen pauschal die Verantwortung für die Ausschreitungen zuzuschreiben“</span>
				</Panel>
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG · KEINE ECHTEN BILDER" top={1226} />
			<Sfx name="paper.move" at={Math.max(2, d1.from)} volume={0.55} />
			<Sfx name="headline.accent" at={atZick + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Organisationsnetz → Themenplattformen */

/** Abstrakte Knoten (keine echten Ortsgruppen außer Frankfurt): Ring um die zentrale Struktur. */
const NETZ_R = 190;
const KNOTEN = new Array(8).fill(0).map((_, i) => {
	const a = ((i / 8) * 360 + 202.5) * (Math.PI / 180);
	return {i, x: Math.cos(a) * NETZ_R, z: Math.sin(a) * NETZ_R * 0.8 + 40, ffm: i === 0};
});
const NETZ_CAM: WorldCam = {x: 0, y: 330, z: -520, pitch: 26, yaw: 0, f: 1000, cy: 880};

export const OrganisationScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 140);
	const e3 = cue(cues, 'e3', 270);
	const atGetrennt = wordFrame(cues, 'getrennt', e1.to - 14) - 8;
	const atKolleck = wordFrame(cues, 'Jugendforscherin', e2.from) - 4;
	const atThemen = wordFrame(cues, 'Themen', e3.from + 30) - 8;
	const atFff = wordFrame(cues, 'Fridays', e3.from + 70) - 6;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: {...NETZ_CAM, x: -60, y: 260, z: -480, yaw: 6}},
			{frame: Math.max(10, atGetrennt + 10), cam: {...NETZ_CAM, x: -110, y: 240, z: -470, yaw: 4}},
			{frame: Math.max(atGetrennt + 12, e3.from - 4), cam: NETZ_CAM},
			{frame: durationInFrames + 6, cam: {...NETZ_CAM, y: 420, z: -620, pitch: 32}},
		],
		EASE_IN_OUT,
	);
	const sp = (at: number, d = 16) => interpolate(frame, [at, at + d], [0, 1], {...clamp, easing: EASE_OUT});
	const split = sp(atGetrennt, 20);
	const net = sp(-6, 20) * interpolate(frame, [atThemen - 6, atThemen + 10], [1, 0.25], clamp);
	const objs: WeltObjekt[] = [];
	const zentrum = plattform(cam, {key: 'z', x: 0, z: 40, r: 46, h: 8, rise: sp(-10), color: '#2A2860', edge: Z.violet, glow: 1});
	if (zentrum) objs.push(zentrum);
	const lines: React.ReactNode[] = [];
	const nodes: {x: number; z: number; ffm?: 'orts' | 'bund'; key: string}[] = [];
	KNOTEN.forEach((k) => {
		if (k.ffm) {
			nodes.push({x: k.x - 46 * split, z: k.z - 30 * split, ffm: 'orts', key: 'orts'});
			nodes.push({x: k.x + 46 * split, z: k.z + 16 * split, ffm: 'bund', key: 'bund'});
		} else nodes.push({x: k.x, z: k.z, key: `k${k.i}`});
	});
	nodes.forEach((n, i) => {
		const broken = n.ffm === 'orts' && split > 0.4;
		const flicker = frame >= atKolleck && !n.ffm && i % 3 === 1;
		const seg = weltLinie(cam, [0, 9, 40], [n.x, 6, n.z]);
		if (seg) {
			const o = net * (broken ? 0.35 : 1);
			lines.push(<line key={`l${n.key}`} x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={broken ? Z.offen : Z.violet} strokeWidth={broken ? 3 : 3.5} strokeDasharray={broken || flicker ? '10 10' : undefined} opacity={o} />);
		}
		const p = plattform(cam, {key: `n${n.key}`, x: n.x, z: n.z, r: 20, h: 6, rise: sp(i * 2 - 4) * (n.ffm ? 1 : net * 0.9 + 0.1), color: '#1E2A5C', edge: n.ffm ? (n.ffm === 'orts' ? Z.offen : Z.blue) : Z.violet, glow: n.ffm ? 1 : 0.5});
		if (p) objs.push(p);
	});
	const kolleck = useSpring(atKolleck, 13, 170);
	const themen = sp(atThemen - 4, 18);
	const fff = useSpring(atFff, 13, 170);
	const ffmCard = interpolate(frame, [4, 14, e2.from - 2, e2.from + 8], [0, 1, 1, 0], clamp);
	const kolleckCard = interpolate(frame, [atKolleck, atKolleck + 8, atThemen - 8, atThemen + 2], [0, 1, 1, 0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} />
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{lines}
			</svg>
			<WeltObjekte objs={objs} />
			<WeltLabel cam={cam} p={[0, 9, 40]} on={net}>
				<Bubble text="BUNDESINITIATIVE" color={Z.violet} size={20} />
			</WeltLabel>
			{nodes
				.filter((n) => n.ffm)
				.map((n) => (
					<WeltLabel key={n.key} cam={cam} p={[n.x, 6, n.z]} on={split > 0.3 ? 1 : n.ffm === 'orts' ? 1 : 0} dx={n.ffm === 'orts' ? -40 : 70} dy={n.ffm === 'bund' && split > 0.3 ? 74 : -10}>
						<Bubble text={split > 0.3 ? (n.ffm === 'orts' ? 'ORTSGRUPPE' : 'ZUG BUNDESINITIATIVE') : 'FRANKFURT'} sub={split > 0.3 ? (n.ffm === 'orts' ? 'Weseler Werft' : 'Bahnhofsviertel') : undefined} color={n.ffm === 'orts' ? Z.offen : Z.blue} size={20} />
					</WeltLabel>
				))}
			<Shade top={0.86} mid={0} bottom={0.45} />
			<SceneTag text="5 · STREIT UND VIELE THEMEN" color={Z.violet} icon="users" />
			{ffmCard > 0.01 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, opacity: ffmCard}}>
					<Panel color={KATEGORIE_FARBE.DOKUMENTIERT} style={{display: 'flex', flexDirection: 'column', gap: 8}}>
						<KatChip k="DOKUMENTIERT" />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.08, color: COLORS.text}}>FRANKFURT, 20.11.: GETRENNTE PLANUNGEN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted, opacity: split}}>Ortsgruppe spricht laut hessenschau von „{ZITATE.ortsgruppe.text.split(' mit')[0]}“</span>
					</Panel>
				</div>
			) : null}
			{kolleckCard > 0.01 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, opacity: kolleckCard, translate: `0 ${(1 - kolleck) * 30}px`}}>
					<Panel color={Z.violet} style={{display: 'flex', flexDirection: 'column', gap: 8}}>
						<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
							<KatChip k="FACHLICHE EINSCHÄTZUNG" />
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>{ZITATE.kolleck.quelle}</span>
						</div>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, lineHeight: 1.08, color: COLORS.text}}>
							„<span style={{color: YELLOW}}>{ZITATE.kolleck.text}</span>“
						</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: Z.violet}}>{ZITATE.kolleck.wer.toUpperCase()}</span>
					</Panel>
				</div>
			) : null}
			{themen > 0.01 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', flexDirection: 'column', gap: 12, opacity: Math.min(1, themen * 1.5)}}>
					<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<KatChip k="FACHLICHE EINSCHÄTZUNG" />
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>Zick: „große Themenbreite“</span>
					</div>
					<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, perspective: 900}}>
						{THEMEN.map((th, i) => {
							const r = sp(atThemen - 4 + i * 3, 14);
							return (
								<div key={th} style={{height: 84, borderRadius: 14, background: 'rgba(16,22,56,0.95)', border: `2.5px solid ${withAlpha(Z.blue, 0.85)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px', textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, lineHeight: 1.1, color: COLORS.text, transform: `rotateX(${(1 - r) * 70}deg)`, transformOrigin: '50% 100%', opacity: r, boxShadow: '0 12px 26px rgba(0,0,0,0.5)'}}>
									{th}
								</div>
							);
						})}
					</div>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>Sechs Themen laut Website der Initiative (Stand 19.11.) · gleich gewichtet</span>
					{frame >= atFff - 1 ? (
						<div style={{alignSelf: 'center', marginTop: 6, opacity: Math.min(1, fff * 1.5), scale: String(0.85 + 0.15 * fff)}}>
							<Panel color={Z.ist} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 20px'}}>
								<div style={{width: 150, height: 56, borderRadius: 12, background: withAlpha(Z.ist, 0.18), border: `2.5px solid ${Z.ist}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: Z.ist}}>1 ANLIEGEN</div>
								<div style={{display: 'flex', flexDirection: 'column'}}>
									<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text}}>FRIDAYS FOR FUTURE</span>
									<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>Zick: „Das Anliegen war klar“</span>
								</div>
							</Panel>
						</div>
					) : null}
				</div>
			) : null}
			<Illu text="SYMBOLISCHE DARSTELLUNG · KEINE ECHTE ORGANISATIONSKARTE" top={1226} />
			<Sfx name="compare.accent" at={atGetrennt + 6} />
			<Sfx name="document.reveal" at={atKolleck + 4} volume={0.85} />
			<Sfx name="graph.rise" at={atThemen} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Zwei gleichwertige Perspektiven */

const Perspektive: React.FC<{side: 'l' | 'r'; on: number; icon: P2IconName; kopf: string; wer: string; zitat: string; kontext: string}> = ({side, on, icon, kopf, wer, zitat, kontext}) => (
	<div style={{width: 410, height: 470, transform: `rotateY(${side === 'l' ? 12 : -12}deg) translateZ(${(1 - on) * -200}px)`, opacity: Math.min(1, on * 1.5), transformOrigin: side === 'l' ? '100% 50%' : '0% 50%'}}>
		<Panel color={Z.blue} style={{height: '100%', display: 'flex', flexDirection: 'column', gap: 12, boxSizing: 'border-box'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
				<div style={{width: 64, height: 64, borderRadius: 32, background: withAlpha(Z.blue, 0.16), border: `2.5px solid ${Z.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<P2Icon name={icon} size={38} color={Z.blue} stroke={2.6} />
				</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: Z.blue}}>{kopf}</span>
			</div>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.1, color: COLORS.text}}>{wer}</span>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.1, color: YELLOW}}>„{zitat}“</span>
			<span style={{marginTop: 'auto', fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, lineHeight: 1.25, color: COLORS.textMuted}}>{kontext}</span>
		</Panel>
	</div>
);

const SICHER_CAM: WorldCam = {x: 0, y: 70, z: -420, pitch: 4, yaw: 0, f: 1000, cy: 1180};
const BLOECKE = new Array(14).fill(0).map((_, i) => ({x: (i - 6.5) * 70 + ((i * 37) % 23), z: 260 + ((i * 53) % 140), h: 40 + ((i * 71) % 110), w: 34 + ((i * 13) % 20)}));

export const SicherheitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 110);
	const atLinke = wordFrame(cues, 'Linke', f1.from + 30) - 8;
	const atBehoerde = wordFrame(cues, 'Innenbehörde', f2.from) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...SICHER_CAM, x: -40}}, {frame: durationInFrames, cam: {...SICHER_CAM, x: 40, z: -380}}], EASE_IN_OUT);
	const objs: WeltObjekt[] = [];
	BLOECKE.forEach((b, i) => {
		const o = prisma(cam, {key: `b${i}`, x: b.x, z: b.z, w: b.w, h: b.h, stil: 'solid', color: '#2B3766'});
		if (o) objs.push(o);
	});
	const l = useSpring(atLinke, 14, 160);
	const r = useSpring(atBehoerde, 14, 160);
	const head = useSpring(Math.max(0, f1.from - 4), 13, 170);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} raster={0.6} />
			<WeltObjekte objs={objs} />
			<Shade top={0.86} mid={0.35} bottom={0.6} />
			<SceneTag text="6 · DIE POLIZEI" color={Z.blue} icon="shield" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, head * 1.6)}}>
				<RaumText text="SICHERHEIT ODER" size={60} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
				<RaumText text="ABSCHRECKUNG?" size={74} color={YELLOW} side={GOLD_SIDE} depth={10} glow={0.35} />
				<span style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1.5, color: COLORS.textMuted}}>ZWEI PERSPEKTIVEN · HAMBURG · taz 13.12.</span>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 610, display: 'flex', justifyContent: 'space-between', perspective: 1200}}>
				<Perspektive side="l" on={l} icon="megaphone" kopf="KRITIK" wer="DIE LINKE HAMBURG (Deniz Çelik)" zitat={ZITATE.linke.text} kontext="zu Gefährderansprachen vor dem 20.11." />
				<Perspektive side="r" on={r} icon="shield" kopf="BEGRÜNDUNG" wer="INNENBEHÖRDE HAMBURG" zitat="konkrete Anhaltspunkte für mögliche Störungen" kontext="Grund für die Gefährderansprachen" />
			</div>
			<In at={atBehoerde + 24} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1104, display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center'}}>
				<KatChip k="MÖGLICHER EINFLUSS" size={18} />
				<Pill text="WIRKUNG NICHT GEMESSEN" color={Z.offen} size={20} dashed />
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG" top={1226} />
			<Sfx name="whoosh.short" at={atBehoerde} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Dauerregen am 20. November */

const REGEN_BLATT: KalenderBlatt[] = [{tag: '20', monat: 'NOVEMBER', jahr: '2026', wochentag: 'FREITAG', zeile: 'DAUERREGEN', akzent: '#3E5BC8'}];

export const WetterScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 0);
	const atRegen = wordFrame(cues, 'Dauerregen', g1.to - 24) - 8;
	const atHs = Math.max(6, wordFrame(cues, 'hessenschau', g1.from + 30) - 6);
	const atWohl = wordFrame(cues, 'wohl', atHs + 20) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: MAIN_CAMS.hoch}, {frame: durationInFrames, cam: {...MAIN_CAMS.hoch, x: MAIN_CAMS.hoch.x - 60}}], EASE_IN_OUT);
	const kal = useSpring(2, 14, 150);
	const rain = interpolate(frame, [0, 12, atRegen, atRegen + 10], [0.3, 0.75, 0.75, 1], clamp);
	const chip = useSpring(atHs, 13, 170);
	const chip2 = interpolate(frame, [atWohl, atWohl + 8], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 300} markt={0} lights={0.7} nebel={0.85} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,10,24,0.85) 0%, rgba(10,16,34,0.55) 30%, rgba(10,16,34,0.45) 60%, rgba(6,10,24,0.8) 100%)'}} />
			<div style={{opacity: rain}}>
				<Rain n={140} opacity={0.42} seed="r34" angle={10} speed={44} />
			</div>
			<SceneTag text="7 · DAS WETTER" color={Z.blue} icon="info" />
			<div style={{position: 'absolute', left: 540 - 250, top: 420, width: 500, height: 560, opacity: Math.min(1, kal * 1.5), translate: `0 ${(1 - kal) * 80}px`, scale: String(0.72)}}>
				<TagesKalender3D blaetter={REGEN_BLATT} blatt={0} rotX={12} rotY={-14} on={kal} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1000, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '14px 10px', borderRadius: 20, background: 'rgba(6,10,26,0.88)', border: `2px solid ${withAlpha(Z.blue, 0.5)}`, boxSizing: 'border-box', opacity: Math.min(1, chip * 1.5), translate: `0 ${(1 - chip) * 24}px`}}>
				<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
					<KatChip k="DOKUMENTIERT" />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>DAUERREGEN · hessenschau</span>
				</div>
				<div style={{display: 'flex', gap: 10, alignItems: 'center', opacity: chip2}}>
					<KatChip k="MÖGLICHER EINFLUSS" />
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: COLORS.text}}>„dürfte“ ein Grund gewesen sein</span>
				</div>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, opacity: chip2}}>Offen: Termine · Mobilisierung</span>
			</div>
			<Illu top={1226} />
			<Sfx name="page.turn" at={4} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: fünf gleichrangige Gründe → Einordnung → Frage */

/** Positionen der fünf Gründe (zwei Reihen, gleiche Größe – keine Rangfolge). */
const GRUND_POS: [number, number][] = [
	[-190, 170],
	[0, 170],
	[190, 170],
	[-100, -90],
	[100, -90],
];
const FAZIT_CAM: WorldCam = {x: 0, y: 330, z: -600, pitch: 22, yaw: 0, f: 1000, cy: 980};

const GRUND_ICON: Record<string, P2IconName> = {bilder: 'flare', streit: 'users', themen: 'chat', polizei: 'shield', regen: 'info'};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const h1 = cue(cues, 'h1', 0);
	const h2 = cue(cues, 'h2', 100);
	const h3 = cue(cues, 'h3', 200);
	const atBelegt = wordFrame(cues, 'belegt', h1.to - 10) - 4;
	const atSorgen = wordFrame(cues, 'Sorgen', h2.to - 10) - 6;
	const atFrage = Math.max(h3.from - 6, 0);
	const skyline = interpolate(frame, [atFrage - 4, atFrage + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...FAZIT_CAM, y: 260, z: -520}}, {frame: atFrage, cam: FAZIT_CAM}, {frame: durationInFrames, cam: {...FAZIT_CAM, y: 520, z: -760, pitch: 30}}], EASE_IN_OUT);
	const sp = (at: number, d = 14) => interpolate(frame, [at, at + d], [0, 1], {...clamp, easing: EASE_OUT});
	const objs: WeltObjekt[] = [];
	URSACHEN.forEach((u, i) => {
		const [x, z] = GRUND_POS[i];
		const p = plattform(cam, {key: `g${u.id}`, x, z, r: 62, h: 6, rise: sp(i * 3 - 10), color: '#1C2A5E', edge: KATEGORIE_FARBE[u.kategorie], glow: 0.9});
		if (p) objs.push(p);
	});
	const stamp = useSpring(atBelegt, 11, 190);
	const sorgen = useSpring(atSorgen, 12, 170);
	const frage = useSpring(atFrage + 4, 12, 170);
	const head = useSpring(-6, 13, 170);
	const grid = 1 - skyline;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, opacity: grid}}>
				<DatenRaumHintergrund camera={cam} t={frame} />
				<WeltObjekte objs={objs} />
				{URSACHEN.map((u, i) => {
					const [x, z] = GRUND_POS[i];
					return (
						<WeltLabel key={u.id} cam={cam} p={[x, 6, z]} on={sp(i * 3 - 6)} dy={-14}>
							<div style={{width: 214, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 8px', borderRadius: 16, background: 'rgba(8,12,32,0.94)', border: `2.5px solid ${KATEGORIE_FARBE[u.kategorie]}`, boxShadow: '0 12px 28px rgba(0,0,0,0.5)'}}>
								<P2Icon name={GRUND_ICON[u.id] ?? 'info'} size={28} color={KATEGORIE_FARBE[u.kategorie]} stroke={2.6} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, lineHeight: 1.08, color: COLORS.text, textAlign: 'center'}}>{u.titel}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 13, letterSpacing: 0.8, color: KATEGORIE_FARBE[u.kategorie], textAlign: 'center'}}>{u.kategorie}</span>
							</div>
						</WeltLabel>
					);
				})}
			</div>
			<div style={{position: 'absolute', inset: 0, opacity: skyline}}>
				{skyline > 0.01 ? <MainWelt camera={interpolateWorldCam(frame, [{frame: atFrage, cam: MAIN_CAMS.weit}, {frame: durationInFrames, cam: {...MAIN_CAMS.weit, x: MAIN_CAMS.weit.x + 40}}], EASE_IN_OUT)} t={frame + 600} /> : null}
			</div>
			<Shade top={0.88} mid={0.05} bottom={0.5} />
			<SceneTag text="8 · DIE EINORDNUNG" color={Z.gold} icon="check" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 378, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, head * 1.6) * (1 - 0.85 * skyline)}}>
				<Pill text="RÜCKGANG: IN MEHREREN STÄDTEN DOKUMENTIERT" color={KATEGORIE_FARBE.DOKUMENTIERT} icon="doc" size={22} />
				<div style={{opacity: Math.min(1, stamp * 1.5), scale: String(1.2 - 0.2 * stamp), padding: '8px 22px', borderRadius: 16, border: `4px solid ${Z.offen}`, background: 'rgba(30,18,4,0.92)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>WELCHER GRUND WIE STARK WIRKT:</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, letterSpacing: 2, color: Z.offen}}>NICHT BELEGT</span>
				</div>
			</div>
			{frame >= atSorgen - 2 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 640, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sorgen * 1.5) * (1 - skyline), scale: String(0.85 + 0.15 * sorgen)}}>
					<Panel color={Z.gold} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>WENIGER DEMONSTRIERENDE</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 60, lineHeight: 1, color: Z.gold}}>≠</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>WENIGER SORGEN</span>
					</Panel>
				</div>
			) : null}
			{frame >= atFrage ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.min(1, frage * 1.5), translate: `0 ${(1 - frage) * 40}px`}}>
					<div style={{width: 96, height: 96, borderRadius: 48, background: withAlpha(YELLOW, 0.14), border: `3px solid ${YELLOW}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<P2Icon name="chat" size={56} color={YELLOW} stroke={2.8} />
					</div>
					<RaumText text="WAS GLAUBT IHR:" size={64} color="#FFFFFF" side={STEEL_SIDE} depth={8} />
					<RaumText text="WORAN LIEGT ES?" size={78} color={YELLOW} side={GOLD_SIDE} depth={10} glow={0.4} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 1.5, color: COLORS.textMuted}}>SCHREIBT ES IN DIE KOMMENTARE</span>
				</div>
			) : null}
			<Sfx name="reveal.accent" at={atBelegt} />
			<Sfx name="impact.subtle" at={atSorgen} volume={0.8} />
			<Sfx name="notify.soft" at={atFrage + 6} volume={0.8} />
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
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...MAIN_CAMS.weit, x: MAIN_CAMS.weit.x + 40}}, {frame: durationInFrames, cam: {...MAIN_CAMS.weit, x: 1060, y: 80}}], EASE_IN_OUT);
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
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND}</span>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Infografik „Warum kommen weniger?“ (ein Bild, gleiche Daten) */

export const RueckgangInfografik: React.FC = () => {
	const cam: WorldCam = {...AXIS_WIDE, y: 520, z: -1200, pitch: 26};
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={0} raster={0.6} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.7) 0%, rgba(4,6,20,0.85) 100%)'}} />
			<div style={{position: 'absolute', left: 70, right: 70, top: 90, display: 'flex', flexDirection: 'column', gap: 22}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={70} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1.02, color: COLORS.text}}>GEN Z REGELT: WARUM KOMMEN WENIGER?</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{STAND} · {handleWithAt(NEWS)}</span>
					</div>
				</div>
				<Panel color={Z.blue} style={{display: 'flex', flexDirection: 'column', gap: 10}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>FRANKFURT – JEDE VERSAMMLUNG EINZELN (keine Summe, keine Verlaufslinie)</span>
					{FRANKFURT.map((t) => (
						<div key={t.id} style={{display: 'flex', gap: 14, alignItems: 'flex-start'}}>
							<span style={{width: 110, flexShrink: 0, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: Z.blue}}>{t.kurz}</span>
							<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
								{t.versammlungen.map((v) => (
									<span key={v.id} style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.25, color: COLORS.text}}>
										<b>{v.name}</b>
										{v.vorab ? ` · ${v.vorab.art} ${formatDe(v.vorab.wert)} (${v.vorab.urheber})` : ''}
										{v.gemeldet ? ` · gemeldet ≈ ${formatDe(v.gemeldet.wert)} (${v.gemeldet.urheber})` : ''}
										{v.hinweis ? <span style={{color: v.strittig ? Z.offen : COLORS.textMuted}}> · {v.hinweis}</span> : null}
									</span>
								))}
							</div>
						</div>
					))}
				</Panel>
				<div style={{display: 'flex', gap: 18}}>
					<Panel color={Z.ist} style={{flex: 1.2, display: 'flex', flexDirection: 'column', gap: 6}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>LEIPZIG · LAUT POLIZEI</span>
						<svg width={480} height={220}>
							{LEIPZIG.map((l, i) => {
								const h = (l.wert / LEIPZIG[0].wert) * 150;
								return (
									<g key={l.tag}>
										<IsoBar x={40 + i * 150} bottom={190} w={56} h={h} color={Z.ist} d={22} />
										<text x={68 + i * 150} y={190 - h - 22} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={28} fill="#FFFFFF">
											{formatDe(l.wert)}
										</text>
										<text x={68 + i * 150} y={214} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={20} fill={Z.blue}>
											{l.tag}
										</text>
									</g>
								);
							})}
						</svg>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.gold}}>−{Math.round(leipzigRueckgang() * 100)} % ggü. Halloween · EIGENE RECHNUNG</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>{LEIPZIG_HINWEIS}</span>
					</Panel>
					<Panel color={Z.ist} style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 8}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>MÜNCHEN · LAUT POLIZEI</span>
						{MUENCHEN.map((m) => (
							<div key={m.tag} style={{display: 'flex', flexDirection: 'column'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: Z.ist, whiteSpace: 'nowrap'}}>
									{m.tag} {m.text}
								</span>
								{m.zeit ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{m.zeit}</span> : null}
							</div>
						))}
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: Z.offen}}>Kein Prozentwert: Spitzenwert ≠ Zählung</span>
					</Panel>
				</div>
				<Panel color={Z.violet} style={{display: 'flex', flexDirection: 'column', gap: 10}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>MÖGLICHE GRÜNDE – GLEICHRANGIG, KEINE ANTEILE</span>
					{URSACHEN.map((u) => (
						<div key={u.id} style={{display: 'flex', alignItems: 'center', gap: 12}}>
							<div style={{width: 300, flexShrink: 0}}>
								<KatChip k={u.kategorie} size={16} />
							</div>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: COLORS.text}}>
								{u.titel} <span style={{fontWeight: 700, color: COLORS.textMuted}}>· {u.kern} ({u.quelle})</span>
							</span>
						</div>
					))}
				</Panel>
				<Panel color={Z.gold} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text}}>RÜCKGANG IN MEHREREN STÄDTEN DOKUMENTIERT</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: Z.offen}}>URSACHEN NICHT ABSCHLIESSEND GEKLÄRT</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>Weniger Demonstrierende ≠ weniger Sorgen · {STAND_KURZ}</span>
				</Panel>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.35, color: COLORS.textMuted}}>
					Quellen: Polizeidirektion Leipzig · Hessisches Innenministerium · hessenschau · t-online · dpa · ZDFheute (Andreas Zick, Nina Kolleck) · taz · Website der Initiative (Themen, Stand 19.11.) · Prozentwert = eigene Rechnung
				</span>
			</div>
		</AbsoluteFill>
	);
};
