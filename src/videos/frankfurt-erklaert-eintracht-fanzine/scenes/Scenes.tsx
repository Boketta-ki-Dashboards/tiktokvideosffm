import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {FrankfurtSkyline} from '../../../components/backgrounds/FrankfurtSkyline';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {LawScale} from '../../../components/law/LawScale';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {Magazine3D, MagazineStacks} from '../../../formats/frankfurt-erklaert/visuals/Magazine3D';
import {interpolateWorldCam, projectWorld, Waldstadion, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {Type3D} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Lage';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {DateCard3D} from '../../frankfurt-erklaert-genz-konferenz/visuals/Konferenz';
import {COVER, OUTRO, STAND} from '../content';
import {FANZINE_COVER_LAYOUT} from '../cover-layout';
import {AUSGABE, EINSTIEG, ERMITTLUNGEN, type Kategorie, KATEGORIE_LABEL, SPIEL_STUTTGART, TAGE_SPAETER, VERFAHREN, VORWUERFE, ZEITLEISTE} from '../data/fakten';
import {ChargeModule, CourtFacade, Dossier3D, KatIcon, ProcessStep, StatementCard} from '../visuals/Akte';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;

/** Kategorien (Auftrag): eigene, ruhige Farben – offen = bernsteinfarben mit Fragezeichen, kein Alarmrot. */
export const KAT_COLOR: Record<Kategorie, string> = {
	historisch: '#B794F6',
	behoerde: '#7FD6FF',
	vorwurf: '#FF9A6B',
	schritt: '#3DDC84',
	offen: '#FFB547',
};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#26) */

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
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KatIcon[kind]} size={size * 1.05} color={c} stroke={2.6} />}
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

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to`) – kein stehendes „0“. */
const count = (frame: number, value: number, from: number, to: number) => Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [Math.min(value, 1), value], {...clamp, easing: EASE_OUT}));
const de = (n: number) => n.toLocaleString('de-DE');

const NightBg: React.FC<{seed: string}> = ({seed}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #262C72 0%, #141848 52%, #070A20 100%)'}} />
		<Stars seed={seed} n={44} height={620} />
	</>
);

const SmallNote: React.FC<{text: string; top: number; color?: string}> = ({text, top, color = withAlpha('#FFFFFF', 0.72)}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'ILLUSTRATION', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{text}</div>
);

const Pill: React.FC<{text: string; color: string; icon?: P2IconName; size?: number; solid?: boolean}> = ({text, color, icon, size = 32, solid = false}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: `${size * 0.3}px ${size * 0.7}px`, borderRadius: size * 0.6, background: solid ? color : 'rgba(8,10,28,0.94)', border: `3px solid ${color}`, boxShadow: `0 14px 34px rgba(0,0,0,0.5), 0 0 22px ${withAlpha(color, 0.25)}`}}>
		{icon ? <P2Icon name={icon} size={size * 1.1} color={solid ? ACCENT.ink : color} stroke={2.6} /> : null}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, color: solid ? ACCENT.ink : COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);

/** Beschriftung neben dem Heftmodell: Name nur als Label, Hinweis „symbolische Darstellung“. */
const MagazineLabel: React.FC<{name?: boolean}> = ({name = true}) => (
	<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
		{name ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COLORS.text, whiteSpace: 'nowrap'}}>{`„${AUSGABE.heft.toUpperCase()}“`}</span> : null}
		<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, letterSpacing: 1.2, color: YELLOW, whiteSpace: 'nowrap'}}>FANZINE AUS DER FANKURVE</span>
		<span style={{alignSelf: 'flex-start', padding: '3px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.85)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.35)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>SYMBOLISCHE DARSTELLUNG</span>
	</div>
);

/* ------------------------------------------------------------------ Kameras */

/** Titelbild: von Süden über das Stadion nach Norden – Stadtwald, Main und Hochhäuser am Horizont. */
export const COVER_CAM: WorldCam = {x: 0, y: 200, z: 560, yaw: 180, pitch: 13, f: 1500, cy: 820};

const FLIGHT = {
	start: {x: 0, y: 120, z: -3050, pitch: -6},
	tower: {x: 0, y: 230, z: -2300, pitch: 6},
	river: {x: 0, y: 330, z: -1700, pitch: 15},
	forest: {x: 20, y: 300, z: -800, pitch: 21, yaw: -2},
	stadium: {x: 30, y: 240, z: -470, pitch: 22, yaw: -3},
} satisfies Record<string, WorldCam>;

const orbitCam = (deg: number, r: number, h: number, pitch: number, f = 1000, cy = 960): WorldCam => {
	const a = (deg * Math.PI) / 180;
	return {x: r * Math.sin(a), y: h, z: -r * Math.cos(a), yaw: -deg, pitch, f, cy};
};

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker „FALL FÜR DIE JUSTIZ“, Schlagzeile „EINTRACHT-FANZINE / VOR GERICHT?“,
 * Zusatzzeile „ANKLAGE WEGEN TEXT VON 2023“, symbolisches 3D-Heft vor dem nächtlichen Stadion im Stadtwald (Hochhäuser am Horizont),
 * Plakette „ANKLAGE GEGEN MUTMASSLICHEN AUTOR“, Logo + Account; im PNG zusätzlich die Themenzeile. `morph` blendet die Texte aus.
 */
export const FanzineCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = FANZINE_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	const cam: WorldCam = {...COVER_CAM, z: COVER_CAM.z - 120 * m, y: COVER_CAM.y + 40 * m};
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="world" t={frame} glow={0.75} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,${0.55 * text}) 0%, rgba(6,8,24,${0.25 * text}) 15%, rgba(6,8,24,${0.7 * text}) 24%, rgba(6,8,24,${0.72 * text}) 42%, rgba(6,8,24,${0.1 * text}) 50%, rgba(6,8,24,${0.05 * text}) 58%, rgba(6,8,24,${0.6 * text}) 66%, rgba(6,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.2, letterSpacing: 2, color: KAT_COLOR.behoerde, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.06, letterSpacing: -1.5, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.big[0]}</span>
					<span style={{color: YELLOW, whiteSpace: 'nowrap'}}>{COVER.big[1]}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.zusatzTop, height: L.zusatzBottom - L.zusatzTop, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.zusatzSize, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 6px 20px rgba(0,0,0,0.95)'}}>{COVER.zusatz}</div>
				<div style={{position: 'absolute', left: 170, top: L.visualTop + 6 + bob * 0.6}}>
					<Magazine3D width={L.magazineWidth} rotY={-22 + 6 * Math.sin(frame / 40)} rotX={8} rotZ={-6} thickness={10} />
				</div>
				<div style={{position: 'absolute', left: 372, top: L.visualTop + 150}}>
					<div style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.85)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.35)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>SYMBOLISCHE DARSTELLUNG · ILLUSTRATION</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KAT_COLOR.vorwurf}`}}>
						<P2Icon name="doc" size={30} color={KAT_COLOR.vorwurf} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 0.3, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 50, right: L.sideMin - 50, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="gavel" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Einstieg – Skyline → Main → Stadtwald → Stadion + Heft */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 39);
	const e2 = cue(cues, 'e2', 141);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [e1.from - 10, e1.from], [1, 0], clamp);
	const after = frame >= morphAt + 6;
	const atHeft = Math.max(morphAt + 8, wordFrame(cues, 'Heft', e1.from + 8) - 4);
	const atKurve = Math.max(atHeft + 8, wordFrame(cues, 'Eintracht-Fankurve', e1.from + 30) - 4);
	const atJustiz = Math.max(atKurve + 8, wordFrame(cues, 'Justiz', e1.from + 85) - 4);
	const atWarum = Math.max(atJustiz + 6, wordFrame(cues, 'Warum', e2.from) - 4);
	const atText = Math.max(atWarum + 6, wordFrame(cues, 'Text', e2.from + 45) - 4);
	const at2023 = Math.max(atText + 6, wordFrame(cues, '2023', e2.from + 70) - 4);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: morphAt, cam: FLIGHT.start},
			{frame: morphAt + 34, cam: FLIGHT.tower},
			{frame: morphAt + 62, cam: FLIGHT.river},
			{frame: atWarum, cam: FLIGHT.forest},
			{frame: durationInFrames + 8, cam: FLIGHT.stadium},
		],
		EASE_IN_OUT,
	);
	const river = projectWorld(cam, [-140, 0, -1820]);
	const riverOn = interpolate(frame, [morphAt + 26, morphAt + 36, morphAt + 70, morphAt + 82], [0, 1, 1, 0], clamp);
	const pin = projectWorld(cam, [0, 62, 0]);
	const pinOn = interpolate(frame, [atKurve, atKurve + 10], [0, 1], clamp);
	const mag = springIn({frame, fps: 30, delay: atWarum, damping: 14, stiffness: 120});
	const head1 = interpolate(frame, [atWarum - 6, atWarum], [1, 0], clamp);
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<Waldstadion camera={cam} mode="world" t={frame} glow={0.5 + 0.4 * pinOn} />
					<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.75) 0%, rgba(6,8,24,0.15) 24%, rgba(6,8,24,0) 45%, rgba(6,8,24,0.1) 66%, rgba(6,8,24,0.8) 100%)'}} />
					{river && riverOn > 0 ? (
						<div style={{position: 'absolute', left: river.x, top: river.y - 24, translate: '-50% -100%', opacity: riverOn, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 6, color: withAlpha('#BFD0FF', 0.95), textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>MAIN</div>
					) : null}
					{pin && pinOn > 0 ? (
						<div style={{position: 'absolute', left: pin.x, top: pin.y, translate: '-50% -100%', opacity: pinOn * (1 - mag), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
							<div style={{padding: '6px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{EINSTIEG.stadion}</div>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{EINSTIEG.stadionSub}</span>
							<div style={{width: 3, height: 40 + 30 * pinOn, background: YELLOW}} />
						</div>
					) : null}
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 14 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 6, morphAt + 14], [1, 0], clamp) : 1}}>
					<FanzineCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="FALL FÜR DIE JUSTIZ" color={KAT_COLOR.behoerde} icon="gavel" />
					<In at={atHeft} dy={24} out={head1} style={{left: 0, width: 1080, top: 380, display: 'flex', justifyContent: 'center'}}>
						<Type3D lines={['EIN HEFT AUS', 'DER FANKURVE']} size={68} color="#FFFFFF" side="#2A3570" depth={10} rx={8} ry={-5} />
					</In>
					<In at={atJustiz} dy={16} out={head1} style={{left: 0, width: 1080, top: 548, display: 'flex', justifyContent: 'center'}}>
						<Pill text="BESCHÄFTIGT DIE JUSTIZ" color={KAT_COLOR.behoerde} icon="gavel" size={30} />
					</In>
					<In at={atWarum} dy={24} style={{left: 0, width: 1080, top: 384, display: 'flex', justifyContent: 'center'}}>
						<Type3D lines={['WARUM EIN TEXT', 'VON 2023?']} size={64} color={YELLOW} side="#6B4E00" depth={10} rx={8} ry={-4} />
					</In>
					{frame >= atWarum - 1 ? (
						<div style={{position: 'absolute', left: 380, top: 560 + (1 - mag) * 380, opacity: Math.min(1, mag * 1.6), scale: String(0.6 + 0.4 * mag)}}>
							<Magazine3D width={236} rotY={-30 + 18 * mag + 6 * Math.sin(frame / 22)} rotX={10} rotZ={-4} open={interpolate(frame, [atText, atText + 18], [0, 0.35], {...clamp, easing: EASE_OUT})} thickness={12} />
						</div>
					) : null}
					<In at={atWarum + 8} dx={30} dy={0} style={{left: 640, top: 700}}>
						<div style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.85)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.35)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.82)}}>SYMBOLISCHE DARSTELLUNG</div>
					</In>
					<In at={at2023} dy={14} style={{left: 0, width: 1080, top: 1188, display: 'flex', justifyContent: 'center'}}>
						<Pill text="TEXT AUS DEM JAHR 2023" color={YELLOW} icon="clock" size={28} />
					</In>
					<Illu text="ILLUSTRATION · STILISIERT" top={1250} left={LAYOUT.left + 300} />
					<Sfx name="whoosh" at={morphAt + 2} volume={0.4} />
					<Sfx name="whoosh" at={morphAt + 58} volume={0.25} />
					<Sfx name="pop" at={atHeft} volume={0.35} />
					<Sfx name="blip" at={atKurve} volume={0.4} />
					<Sfx name="click" at={atJustiz} volume={0.4} />
					<Sfx name="paper" at={atWarum} volume={0.45} />
					<Sfx name="click" at={at2023} volume={0.4} />
				</>
			) : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Stuttgart – Stadioninneres + Kalender 25.11.2023 */

export const StuttgartScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const s1 = cue(cues, 's1', 0);
	const atAnlass = Math.max(4, wordFrame(cues, 'Anlass', s1.from) - 2);
	const atAus = Math.max(atAnlass + 8, wordFrame(cues, 'Ausschreitungen', s1.from + 40) - 4);
	const atBL = Math.max(atAus + 6, wordFrame(cues, 'Bundesligaspiel', s1.from + 80) - 4);
	const atStu = Math.max(atBL + 6, wordFrame(cues, 'Stuttgart', s1.from + 120) - 4);
	const at25 = Math.max(atStu + 4, wordFrame(cues, '25', s1.from + 150) - 4);
	const at2023 = Math.max(at25 + 6, wordFrame(cues, '2023', s1.from + 200) - 4);
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cam: WorldCam = {x: -40 + 60 * p, y: 23 + 2 * p, z: -74 + 10 * p, pitch: 9 - 2 * p, yaw: 10 - 16 * p, f: 1000};
	const card = springIn({frame, fps: 30, delay: 2, damping: 13, stiffness: 150});
	const lines = [{text: String(SPIEL_STUTTGART.jahr), color: '#141A44', size: 38}, {text: SPIEL_STUTTGART.wettbewerb, color: KAT_COLOR.historisch}, ...(frame >= atStu ? [{text: `${SPIEL_STUTTGART.paarung[0]} –`, color: '#2A3368', size: 22}, {text: SPIEL_STUTTGART.paarung[1], color: '#2A3368', size: 22}] : [])];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="interior" t={frame} lights={0.9} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.75) 0%, rgba(6,8,24,0.35) 22%, rgba(6,8,24,0.25) 50%, rgba(6,8,24,0.55) 70%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="25.11.2023 · BUNDESLIGA" color={KAT_COLOR.historisch} icon="clock" />
			<div style={{position: 'absolute', left: 540, top: 380, translate: `-50% ${(1 - card) * -240}px`, rotate: `${(1 - card) * -14}deg`, opacity: Math.min(1, card * 1.8)}}>
				<DateCard3D width={380} weekday="SAMSTAG" day={SPIEL_STUTTGART.tag} month={SPIEL_STUTTGART.monatName} accent={KAT_COLOR.historisch} lines={lines} ry={-8 + 4 * Math.sin(frame / 34)} rx={10} glow={0.3} daySize={132} />
			</div>
			<In at={atAnlass} dx={-40} dy={0} style={{left: LAYOUT.left + 20, top: 905}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 20px', borderRadius: 16, background: 'rgba(8,10,28,0.93)', border: `2.5px solid ${withAlpha(KAT_COLOR.historisch, 0.8)}`}}>
					<svg width={58} height={46} viewBox="0 0 58 46">
						<path d="M2 8 Q2 4 6 4 H20 L25 9 H52 Q56 9 56 13 V40 Q56 44 52 44 H6 Q2 44 2 40 Z" fill="#2E3A7E" stroke={KAT_COLOR.historisch} strokeWidth={2.5} />
						<rect x={8} y={15} width={42} height={4} rx={2} fill={withAlpha('#FFFFFF', 0.5)} />
					</svg>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{SPIEL_STUTTGART.ordner}</span>
				</div>
			</In>
			<In at={atAus} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1010, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.94)', border: `3px solid ${withAlpha('#FFFFFF', 0.55)}`}}>
					<P2Icon name="info" size={34} color={COLORS.text} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{SPIEL_STUTTGART.hinweis.toUpperCase()}</span>
				</div>
			</In>
			<In at={at2023} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1100, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="historisch" size={21} />
			</In>
			<Illu text="ILLUSTRATION · STADION STILISIERT, OHNE PUBLIKUM" top={1168} left={LAYOUT.left + 200} />
			<Sfx name="whoosh" at={0} volume={0.3} />
			<Sfx name="click" at={3} volume={0.45} />
			<Sfx name="paper" at={atAnlass} volume={0.35} />
			<Sfx name="pop" at={atAus} volume={0.35} />
			<Sfx name="click" at={atStu} volume={0.35} />
			<Sfx name="tick" at={at25} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Fanzine-Ausgabe 30.11.2023 – Kalender 25 → 30, Heftmodell */

export const PaokScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const atTage = Math.max(2, wordFrame(cues, 'Tage', f1.from + 8) - 6);
	const atAusgabe = Math.max(atTage + 12, wordFrame(cues, 'Ausgabe', f1.from + 40) - 6);
	const atEuro = Math.max(atAusgabe + 6, wordFrame(cues, 'Europapokalspiel', f1.from + 120) - 4);
	const atPaok = Math.max(atEuro + 4, wordFrame(cues, 'PAOK', f1.from + 160) - 4);
	const atVerb = Math.max(atPaok + 6, wordFrame(cues, 'verbreitet', f1.from + 190) - 4);
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cam = orbitCam(-24 + 30 * p, 560, 200, 15, 1000, 1090);
	const roll = interpolate(frame, [atTage, atTage + 22], [SPIEL_STUTTGART.tag, AUSGABE.tag], {...clamp, easing: EASE_OUT});
	const day = Math.round(roll);
	const flip = springIn({frame, fps: 30, delay: atTage + 20, damping: 12, stiffness: 200});
	const mag = springIn({frame, fps: 30, delay: atAusgabe, damping: 14, stiffness: 130});
	const lines = [{text: String(AUSGABE.jahr), color: '#141A44', size: 32}, ...(frame >= atEuro ? [{text: AUSGABE.wettbewerb, color: '#2A8FC0'}] : []), ...(frame >= atPaok ? [{text: `GEGEN ${AUSGABE.gegner}`, color: '#2A3368', size: 23}] : [])];
	/** Wochentag nur an den belegten Tagen (25.11.2023 Samstag, 30.11.2023 Donnerstag) – während des Weiterblätterns leer. */
	const weekday = day === SPIEL_STUTTGART.tag ? 'SAMSTAG' : day === AUSGABE.tag ? 'DONNERSTAG' : '\u00A0';
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="stadium" t={frame} lights={1} glow={0.7} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.45) 24%, rgba(6,8,24,0.35) 44%, rgba(6,8,24,0.3) 62%, rgba(6,8,24,0.88) 100%)'}} />
			<SceneTag text="30.11.2023 · EUROPAPOKAL" color={KAT_COLOR.behoerde} icon="clock" />
			<div style={{position: 'absolute', left: 92, top: 404, opacity: interpolate(frame, [0, 6], [0, 0.85], clamp), rotate: '-6deg'}}>
				<DateCard3D width={200} weekday="SAMSTAG" day={SPIEL_STUTTGART.tag} month="NOV 2023" accent={KAT_COLOR.historisch} lines={[{text: 'STUTTGART', size: 17}]} ry={16} rx={8} />
			</div>
			<div style={{position: 'absolute', left: 316, top: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: interpolate(frame, [atTage, atTage + 8], [0, 1], clamp)}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: YELLOW, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{`${TAGE_SPAETER} TAGE`}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: YELLOW, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>SPÄTER</span>
				<svg width={120} height={24} viewBox="0 0 120 24">
					<path d={`M4 12 H${4 + 100 * interpolate(frame, [atTage, atTage + 14], [0, 1], clamp)}`} stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />
					<path d="M100 3 L114 12 L100 21" fill="none" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={interpolate(frame, [atTage + 12, atTage + 15], [0, 1], clamp)} />
				</svg>
			</div>
			<div style={{position: 'absolute', left: 470, top: 380, scale: String(1 + 0.06 * Math.sin(flip * Math.PI)), rotate: '4deg'}}>
				<DateCard3D width={310} weekday={weekday} day={day} month={AUSGABE.monatName} accent={KAT_COLOR.behoerde} lines={lines} ry={-12 + 4 * Math.sin(frame / 30)} rx={8} glow={0.4} daySize={118} />
			</div>
			{frame >= atAusgabe - 1 ? (
				<div style={{position: 'absolute', left: 150, top: 760 + (1 - mag) * 420, opacity: Math.min(1, mag * 1.6)}}>
					<Magazine3D width={216} rotY={-34 + 26 * mag + 5 * Math.sin(frame / 24)} rotX={9} rotZ={-5} thickness={12} />
				</div>
			) : null}
			<In at={atAusgabe + 6} dx={40} dy={0} style={{left: 430, top: 850}}>
				<MagazineLabel />
			</In>
			<In at={atVerb} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1130, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
					<Pill text="VOR DEM SPIEL VERBREITET" color={KAT_COLOR.behoerde} icon="doc" size={27} />
					<KatChip kind="behoerde" text="LAUT STAATSANWALTSCHAFT" size={19} />
				</div>
			</In>
			<Sfx name="tick" at={atTage + 2} volume={0.35} />
			<Sfx name="tick" at={atTage + 10} volume={0.35} />
			<Sfx name="tick" at={atTage + 18} volume={0.35} />
			<Sfx name="click" at={atTage + 20} volume={0.45} />
			<Sfx name="paper" at={atAusgabe} volume={0.5} />
			<Sfx name="click" at={atPaok} volume={0.35} />
			<Sfx name="pop" at={atVerb} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Auflage 3.500 Exemplare (keine Leserzahl) */

export const AuflageScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f2 = cue(cues, 'f2', 0);
	const at3500 = Math.max(16, wordFrame(cues, '3.500', f2.from + 50));
	const atKeine = Math.max(at3500 + 10, wordFrame(cues, 'keine', f2.from + 110) - 4);
	const n = count(frame, AUSGABE.auflage, 2, at3500 + 4);
	const per = 500;
	const stacks = AUSGABE.auflage / per;
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const stamp = springIn({frame, fps: 30, delay: atKeine, damping: 12, stiffness: 220});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Waldstadion camera={orbitCam(8 + 8 * p, 700, 260, 17, 1000, 1500)} mode="stadium" t={frame} lights={0.8} glow={0.5} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.86) 0%, rgba(6,8,24,0.62) 40%, rgba(6,8,24,0.55) 62%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="AUFLAGE · BEHÖRDE" color={KAT_COLOR.behoerde} icon="shield" />
			<div style={{position: 'absolute', left: 0, width: 1080, top: 392, display: 'flex', justifyContent: 'center', translate: `0 ${interpolate(frame, [0, 10], [30, 0], {...clamp, easing: EASE_OUT})}px`, opacity: interpolate(frame, [0, 6], [0, 1], clamp)}}>
				<Extruded text={de(n)} size={190} color={YELLOW} />
			</div>
			<In at={4} dy={16} style={{left: 0, width: 1080, top: 590, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, letterSpacing: 4, color: COLORS.text, textShadow: '0 8px 24px rgba(0,0,0,0.9)'}}>EXEMPLARE</span>
			</In>
			<In at={8} dy={12} style={{left: 0, width: 1080, top: 668, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="behoerde" text={AUSGABE.auflageSub.toUpperCase()} size={21} />
			</In>
			<div style={{position: 'absolute', left: 120, top: 736}}>
				<MagazineStacks stacks={stacks} width={840} maxHeight={200} fill={(i) => n / per - i} label={() => de(per)} />
			</div>
			<SmallNote text="SYMBOLISCH: 1 STAPEL = 500 GEDRUCKTE EXEMPLARE" top={1050} />
			{frame >= atKeine - 1 ? (
				<div style={{position: 'absolute', left: 540, top: 1098, translate: '-50% 0', rotate: `${-3 + 3 * (1 - stamp)}deg`, scale: String(1.25 - 0.25 * stamp), opacity: Math.min(1, stamp * 1.6), display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 14, border: `4px solid ${COLORS.text}`, background: 'rgba(8,10,28,0.95)', whiteSpace: 'nowrap'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>AUFLAGE</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: YELLOW}}>≠</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>LESERZAHL</span>
				</div>
			) : null}
			<In at={atKeine + 8} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1182, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.8)}}>{`${AUSGABE.keineLeserzahl} · symbolische Darstellung`}</span>
			</In>
			<Sfx name="softImpact" at={at3500} volume={0.45} />
			<Sfx name="pop" at={8} volume={0.3} />
			<Sfx name="stamp" at={atKeine + 2} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Vorwürfe der Staatsanwaltschaft */

export const VorwuerfeScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v1 = cue(cues, 'v1', 0);
	const v2 = cue(cues, 'v2', 200);
	const atMann = Math.max(6, wordFrame(cues, 'Mann', v1.from + 30) - 4);
	const atGewalt = Math.max(atMann + 10, wordFrame(cues, 'Gewalt', v1.from + 80) - 4);
	const atSta = Math.max(atGewalt + 10, wordFrame(cues, 'Staatsanwaltschaft', v1.from + 160) - 4);
	const atVorw = Math.max(atSta + 6, wordFrame(cues, 'Vorwürfe', v2.from) - 4);
	const atVolk = Math.max(atVorw + 6, wordFrame(cues, 'Volksverhetzung', v2.from + 20) - 4);
	const atBill = Math.max(atVolk + 8, wordFrame(cues, 'Billigung', v2.from + 60) - 4);
	const open = interpolate(frame, [atMann, atMann + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const drift = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const card = springIn({frame, fps: 30, delay: 0, damping: 14, stiffness: 140});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="fz-v" />
			<div style={{position: 'absolute', left: 540, top: 1000, translate: '-50% 0', opacity: 0.18, scale: String(1.05 + 0.05 * drift)}}>
				<CourtFacade width={980} glow={0.6} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.7) 0%, rgba(6,8,24,0.15) 40%, rgba(6,8,24,0.5) 75%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="TATVORWÜRFE" color={KAT_COLOR.vorwurf} icon="doc" />
			<div style={{position: 'absolute', left: 140, top: 384 + (1 - card) * 120, opacity: Math.min(1, card * 1.7), rotate: `${-1.5 + drift * 1.5}deg`}}>
				<Dossier3D width={800} height={500} open={open} tab="STAATSANWALTSCHAFT" cover={VORWUERFE.titel} color={KAT_COLOR.vorwurf} tilt={8}>
					<div style={{padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 20}}>
						<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: KAT_COLOR.vorwurf}}>{VORWUERFE.titel}</span>
						</div>
						<div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: interpolate(frame, [atMann + 6, atMann + 14], [0, 1], clamp)}}>
							<div style={{width: 56, height: 70, borderRadius: 7, background: '#F3F1EA', boxShadow: '4px 6px 0 rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<P2Icon name="doc" size={34} color="#3A4060" />
							</div>
							<div style={{display: 'flex', flexDirection: 'column'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text}}>MUTMASSLICHER AUTOR</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.75)}}>eine Person · keine weiteren Angaben</span>
							</div>
							<div style={{marginLeft: 'auto', padding: '8px 16px', borderRadius: 14, background: withAlpha(YELLOW, 0.15), border: `2.5px solid ${YELLOW}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: YELLOW, whiteSpace: 'nowrap'}}>{VORWUERFE.alterLabel}</div>
						</div>
						<div style={{padding: '16px 20px', borderRadius: 14, background: 'rgba(8,10,28,0.7)', border: `2px solid ${withAlpha(KAT_COLOR.vorwurf, 0.6)}`, opacity: interpolate(frame, [atGewalt, atGewalt + 8], [0, 1], clamp), translate: `0 ${interpolate(frame, [atGewalt, atGewalt + 10], [16, 0], clamp)}px`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, lineHeight: 1.2, color: COLORS.text}}>Text soll Gewalt gegen Polizisten gerechtfertigt haben</span>
						</div>
						<div style={{opacity: interpolate(frame, [atSta, atSta + 8], [0, 1], clamp)}}>
							<KatChip kind="vorwurf" text="LAUT STAATSANWALTSCHAFT · KEIN URTEIL" size={20} />
						</div>
					</div>
				</Dossier3D>
			</div>
			<div style={{position: 'absolute', left: 107, top: 912, display: 'flex', flexDirection: 'column', gap: 16}}>
				{frame >= atVolk - 1 ? <ChargeModule title={VORWUERFE.module[0].title} norm={`${VORWUERFE.module[0].norm} · Volksverhetzung`} color={KAT_COLOR.vorwurf} on={springIn({frame, fps: 30, delay: atVolk, damping: 14, stiffness: 160})} width={866} index={0} /> : null}
				{frame >= atBill - 1 ? <ChargeModule title={VORWUERFE.module[1].title} norm={`${VORWUERFE.module[1].norm} · Belohnung und Billigung von Straftaten`} color={KAT_COLOR.vorwurf} on={springIn({frame, fps: 30, delay: atBill, damping: 14, stiffness: 160})} width={866} index={1} /> : null}
			</div>
			<In at={atVorw} dy={0} dx={30} style={{left: 676, top: 866}}>
				<div style={{padding: '6px 14px', borderRadius: 12, background: KAT_COLOR.vorwurf, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: ACCENT.ink, whiteSpace: 'nowrap', rotate: '4deg', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>{`${VORWUERFE.anzahl} TATVORWÜRFE`}</div>
			</In>
			<Sfx name="paper" at={2} volume={0.4} />
			<Sfx name="paper" at={atMann} volume={0.45} />
			<Sfx name="pop" at={atGewalt} volume={0.3} />
			<Sfx name="click" at={atVorw} volume={0.4} />
			<Sfx name="stamp" at={atVolk + 2} volume={0.3} />
			<Sfx name="stamp" at={atBill + 2} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Zeitleiste November 2023 → August 2026 → 3. Dezember 2026 */

const TL_TOP = [452, 772, 1072] as const;

export const ZeitleisteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const a2 = cue(cues, 'a2', 140);
	const atErm = Math.max(4, wordFrame(cues, 'mehrjährigen', a1.from + 10) - 4);
	const atAug = Math.max(atErm + 12, wordFrame(cues, 'August', a1.from + 60) - 4);
	const atErh = Math.max(atAug + 6, wordFrame(cues, 'erhoben', a1.from + 120) - 4);
	const atBer = Math.max(atErh + 6, wordFrame(cues, 'Öffentlich', a2.from) - 4);
	const at3 = Math.max(atBer + 4, wordFrame(cues, '3', a2.from + 40) - 4);
	const on = [springIn({frame, fps: 30, delay: 1, damping: 14, stiffness: 160}), springIn({frame, fps: 30, delay: atAug, damping: 14, stiffness: 160}), springIn({frame, fps: 30, delay: atBer, damping: 14, stiffness: 160})];
	const band = interpolate(frame, [atErm, atAug + 4], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const band2 = interpolate(frame, [atAug + 6, atBer + 4], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const drift = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const AX = 170;
	const cols = [KAT_COLOR.behoerde, KAT_COLOR.schritt, KAT_COLOR.historisch];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="fz-t" />
			<div style={{position: 'absolute', left: -140, top: 1060 - 40 * drift, opacity: 0.35}}>
				<FrankfurtSkyline width={1360} litRatio={0.4} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.75) 0%, rgba(6,8,24,0.35) 30%, rgba(6,8,24,0.45) 70%, rgba(6,8,24,0.92) 100%)'}} />
			<SceneTag text="ZEITLEISTE" color={KAT_COLOR.schritt} icon="clock" />
			<SmallNote text="MEILENSTEINE – NICHT MASSSTABSGETREU" top={370} />
			<AbsoluteFill style={{transform: `perspective(1800px) rotateX(${6 - 3 * drift}deg) rotateY(${-6 + 4 * drift}deg)`, transformOrigin: '50% 50%'}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<line x1={AX} x2={AX} y1={TL_TOP[0] + 40} y2={TL_TOP[2] + 40} stroke={withAlpha('#FFFFFF', 0.18)} strokeWidth={6} strokeLinecap="round" />
					<line x1={AX} x2={AX} y1={TL_TOP[0] + 40} y2={TL_TOP[0] + 40 + (TL_TOP[1] - TL_TOP[0]) * band} stroke={KAT_COLOR.offen} strokeWidth={10} strokeDasharray="14 10" strokeLinecap="round" />
					<line x1={AX} x2={AX} y1={TL_TOP[1] + 40} y2={TL_TOP[1] + 40 + (TL_TOP[2] - TL_TOP[1]) * band2} stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={6} strokeLinecap="round" />
				</svg>
				{ZEITLEISTE.map((st, i) => (
					<div key={st.id} style={{position: 'absolute', left: AX - 30, top: TL_TOP[i] + 10, width: 60, height: 60, borderRadius: 30, background: cols[i], border: '5px solid #0B0E2A', boxShadow: `0 0 ${26 * on[i]}px ${withAlpha(cols[i], 0.6)}`, scale: String(0.4 + 0.6 * on[i]), opacity: Math.min(1, on[i] * 2)}} />
				))}
				{ZEITLEISTE.map((st, i) => (
					<div key={`c${st.id}`} style={{position: 'absolute', left: AX + 60, top: TL_TOP[i] - 14, width: 690, opacity: Math.min(1, on[i] * 1.7), translate: `${(1 - on[i]) * 60}px 0`}}>
						<div style={{padding: '16px 24px', borderRadius: 20, background: 'linear-gradient(165deg, rgba(30,36,92,0.97) 0%, rgba(14,18,52,0.97) 100%)', border: `3px solid ${withAlpha(cols[i], 0.85)}`, boxShadow: `0 22px 50px rgba(0,0,0,0.55), 8px 10px 0 ${withAlpha(cols[i], 0.25)}`}}>
							<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1, color: cols[i], whiteSpace: 'nowrap'}}>{st.top}</div>
							<div style={{marginTop: 6, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COLORS.text, whiteSpace: 'nowrap'}}>{st.title}</div>
							<div style={{marginTop: 2, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.78)}}>{st.sub}</div>
						</div>
					</div>
				))}
				<div style={{position: 'absolute', left: AX + 40, top: (TL_TOP[0] + TL_TOP[1]) / 2 + 52, opacity: band, translate: `${(1 - band) * 30}px 0`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2.5px dashed ${KAT_COLOR.offen}`}}>
						<P2Icon name="clock" size={28} color={KAT_COLOR.offen} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text, whiteSpace: 'nowrap'}}>{ERMITTLUNGEN}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: AX + 470, top: TL_TOP[1] + 112, opacity: interpolate(frame, [atErh, atErh + 8], [0, 1], clamp)}}>
					<KatChip kind="schritt" text="VERFAHRENSSCHRITT" size={18} />
				</div>
			</AbsoluteFill>
			<In at={at3} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1236, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.78)}}>Anklage im August erhoben · Berichte am 3. Dezember</span>
			</In>
			<Sfx name="tick" at={2} volume={0.35} />
			<Sfx name="whoosh" at={atErm} volume={0.2} />
			<Sfx name="tick" at={atAug} volume={0.4} />
			<Sfx name="click" at={atErh} volume={0.35} />
			<Sfx name="tick" at={atBer} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Verfahren – Schritte + Stellungnahme */

export const VerfahrenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 0);
	const g2 = cue(cues, 'g2', 160);
	const atGericht = Math.max(8, wordFrame(cues, 'Gericht', g1.from + 40) - 4);
	const atHaupt = Math.max(atGericht + 10, wordFrame(cues, 'Hauptverfahren', g1.from + 100) - 4);
	const atHR = Math.max(atHaupt + 10, wordFrame(cues, 'Hessische', g2.from) - 4);
	const atAntwort = Math.max(atHR + 10, wordFrame(cues, 'Antwort', g2.from + 140) - 4);
	const shift = interpolate(frame, [atHR - 8, atHR + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const drift = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const on = [springIn({frame, fps: 30, delay: 2, damping: 14, stiffness: 160}), springIn({frame, fps: 30, delay: atGericht, damping: 14, stiffness: 160}), springIn({frame, fps: 30, delay: atHaupt, damping: 14, stiffness: 160})];
	const cols = [KAT_COLOR.schritt, KAT_COLOR.behoerde, KAT_COLOR.offen];
	const card = springIn({frame, fps: 30, delay: atHR, damping: 14, stiffness: 140});
	const stepTop = 716 - 330 * shift;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="fz-g" />
			<div style={{position: 'absolute', left: 540, top: 372 - 40 * shift, translate: '-50% 0', opacity: 1 - shift, scale: String(1 + 0.04 * drift)}}>
				<CourtFacade width={560} />
			</div>
			<div style={{position: 'absolute', left: 540, top: 648, translate: '-50% 0', opacity: interpolate(frame, [0, 8], [0, 1], clamp) * (1 - shift)}}>
				<Illu text="ILLUSTRATION · SYMBOLISCHES JUSTIZGEBÄUDE" top={0} left={-210} />
			</div>
			<SceneTag text="VERFAHRENSSTAND" color={KAT_COLOR.offen} icon="gavel" />
			<div style={{position: 'absolute', left: LAYOUT.left + 10, top: stepTop, display: 'flex', flexDirection: 'column', gap: 18}}>
				{VERFAHREN.schritte.map((s, i) => (
					<ProcessStep key={s.id} title={s.title} sub={s.sub} status={s.status} color={cols[i]} on={on[i]} width={846} note={s.id === 'pruefung' ? `${VERFAHREN.norm}: ${VERFAHREN.normText}` : undefined} />
				))}
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
				{[0, 1].map((i) => (
					<line key={i} x1={LAYOUT.left + 48} x2={LAYOUT.left + 48} y1={stepTop + 80 + i * 158} y2={stepTop + 80 + i * 158 + 74 * on[i + 1]} stroke={withAlpha(cols[i + 1], 0.7)} strokeWidth={5} strokeDasharray={i ? '8 8' : undefined} />
				))}
			</svg>
			{frame >= atHR - 1 ? (
				<div style={{position: 'absolute', left: LAYOUT.left + 10, top: 920}}>
					<StatementCard title={VERFAHREN.stellungnahme.title} who={VERFAHREN.stellungnahme.wer} stand={VERFAHREN.stellungnahme.stand} color={KAT_COLOR.offen} width={846} on={card} />
				</div>
			) : null}
			<In at={atAntwort} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1110, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="offen" text="STAND 03.12. · SPÄTERE ANTWORT NICHT BEKANNT" size={19} />
			</In>
			<Sfx name="click" at={3} volume={0.35} />
			<Sfx name="pop" at={atGericht} volume={0.35} />
			<Sfx name="pop" at={atHaupt} volume={0.35} />
			<Sfx name="notify" at={atHR + 2} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Unschuldsvermutung – Waage, Rückkehr zur Skyline */

export const UnschuldScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g3 = cue(cues, 'g3', 0);
	const atSchuld = Math.max(10, wordFrame(cues, 'Schuldspruch', g3.from + 30) - 4);
	const atUnsch = Math.max(atSchuld + 10, wordFrame(cues, 'Unschuldsvermutung', g3.from + 60) - 4);
	const rise = interpolate(frame, [0, durationInFrames + 10], [0, 1], {...clamp, easing: EASE_OUT});
	const banner = springIn({frame, fps: 30, delay: atUnsch, damping: 13, stiffness: 180});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="fz-u" />
			<div style={{position: 'absolute', left: -160, top: 1240 - 360 * rise, scale: String(1.05 - 0.05 * rise), opacity: 0.55 + 0.35 * rise}}>
				<FrankfurtSkyline width={1400} litRatio={0.5} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.7) 0%, rgba(6,8,24,0.2) 30%, rgba(6,8,24,0.25) 60%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text="UNSCHULDSVERMUTUNG" color={KAT_COLOR.schritt} icon="shield" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 396, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
				<In at={1} dy={20} style={{position: 'relative'}}>
					<Pill text={VERFAHREN.waage.left} color={KAT_COLOR.vorwurf} size={40} />
				</In>
				<In at={atSchuld - 4} dy={0} style={{position: 'relative'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 80, color: YELLOW, lineHeight: 1, textShadow: '0 8px 24px rgba(0,0,0,0.8)'}}>≠</span>
				</In>
				<In at={atSchuld} dy={20} style={{position: 'relative'}}>
					<Pill text={VERFAHREN.waage.right} color={withAlpha('#FFFFFF', 0.7)} size={40} />
				</In>
			</div>
			<div style={{position: 'absolute', left: 540, top: 540, translate: '-50% 0'}}>
				<LawScale leftLabel="ANKLAGE" rightLabel="URTEIL" tilt={[{frame: 0, deg: -10}, {frame: atUnsch, deg: 0}]} width={640} delay={2} leftColor={KAT_COLOR.vorwurf} rightColor={KAT_COLOR.schritt} />
			</div>
			{frame >= atUnsch - 1 ? (
				<div style={{position: 'absolute', left: 540, top: 1080, translate: '-50% 0', opacity: Math.min(1, banner * 1.6), scale: String(0.85 + 0.15 * banner), display: 'flex', alignItems: 'center', gap: 14, padding: '14px 30px', borderRadius: 22, background: 'rgba(8,10,28,0.95)', border: `4px solid ${KAT_COLOR.schritt}`, boxShadow: `0 0 34px ${withAlpha(KAT_COLOR.schritt, 0.35)}`, whiteSpace: 'nowrap'}}>
					<P2Icon name="shield" size={44} color={KAT_COLOR.schritt} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text}}>{VERFAHREN.waage.line.toUpperCase()}</span>
				</div>
			) : null}
			<Sfx name="click" at={2} volume={0.35} />
			<Sfx name="pop" at={atSchuld} volume={0.35} />
			<Sfx name="softImpact" at={atUnsch} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Kommentarfrage + Abo-Aufruf */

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
			<NightBg seed="fz-o" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.55}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.3) 24%, rgba(6,8,24,${0.25 + 0.25 * dim}) 45%, rgba(6,8,24,${0.3 + 0.3 * dim}) 75%, rgba(6,8,24,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.1, color: COLORS.text}}>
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
