import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {Chronik3D, type ChronikItem} from '../../../formats/frankfurt-erklaert/visuals/Chronik3D';
import {LEGAL_STATUS, type LegalTrack} from '../../../formats/frankfurt-erklaert/visuals/legal-tracks';
import {LegalFile, LegalTracks, ScaleIcon, StatusChip} from '../../../formats/frankfurt-erklaert/visuals/LegalTracks';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {ZEIL_CAMS, ZeilWelt, zeilPoint} from '../../../formats/frankfurt-erklaert/visuals/ZeilWelt';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, EINSTIEG, OUTRO, STAND} from '../content';
import {ZEIL_COVER_CAM, ZEIL_COVER_LAYOUT} from '../cover-layout';
import {ABSCHIEBUNG, AUFENTHALT, CHRONIK, EINSTELLUNG, HINTERGRUND, MELDUNG, POLITIK, RECHT, type Status, STATUS_LABEL, UEBERSICHT, UNTERSCHIEDE, VERURTEILUNG, VORWUERFE} from '../data/fakten';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/** Ruhige Episodenfarben (Auftrag): Blau-Grau = bestätigte Verfahrenshandlung, Amber = offen, Anthrazit; kein Alarmrot. */
const Z = {
	blue: '#9EC2F0',
	steel: '#8FB6EA',
	violet: '#B7A9E6',
	amber: '#E8B65A',
	ink: '#0B1230',
	panel: 'rgba(8,12,32,0.93)',
	anthracite: '#151A2C',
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
const AMBER_SIDE = '#6E4810';

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'SYMBOLISCHE DARSTELLUNG', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

const Panel: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = Z.blue, style}) => (
	<div style={{padding: '12px 18px', borderRadius: 20, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 18px 44px rgba(0,0,0,0.5)', ...style}}>{children}</div>
);

const SmallNote: React.FC<{text: string; top: number; color?: string; size?: number}> = ({text, top, color = withAlpha('#FFFFFF', 0.75), size = 21}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: size, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

/** Neutrale Wortmarke eines Mediums (keine Logos, keine Hausschrift). */
const MediaMark: React.FC<{name: string; size?: number}> = ({name, size = 30}) => (
	<span style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.25}px ${size * 0.6}px`, borderRadius: 12, background: '#F2F5FB', border: '2px solid #FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 1.5, color: Z.ink, whiteSpace: 'nowrap'}}>
		<P2Icon name="doc" size={size} color={Z.ink} stroke={2.6} />
		{name.toUpperCase()}
	</span>
);

/** Ruhiger Hintergrund der Informationswelten (Nachtblau/Anthrazit, Bodenraster, leise Lichtpunkte). */
const InfoWorldBg: React.FC<{seed: string; t: number; tone?: 'blue' | 'anthracite'; floorY?: number}> = ({seed, t, tone = 'blue', floorY = 1000}) => (
	<>
		<AbsoluteFill style={{background: tone === 'blue' ? 'radial-gradient(ellipse 120% 70% at 50% 35%, #1C2C5E 0%, #0E1838 50%, #060A1E 100%)' : 'radial-gradient(ellipse 120% 70% at 50% 32%, #2A3048 0%, #161B2E 52%, #080A16 100%)'}} />
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			{new Array(13).fill(0).map((_, i) => {
				const x = 540 + (i - 6) * 180;
				return <line key={`v${i}`} x1={540 + (i - 6) * 40} y1={floorY} x2={x * 1 + (x - 540) * 1.6} y2={1920} stroke={withAlpha('#8FB6EA', 0.08)} strokeWidth={1.5} />;
			})}
			{new Array(10).fill(0).map((_, i) => {
				const q = i / 9;
				const y = floorY + (1920 - floorY) * q * q;
				return <line key={`h${i}`} x1={0} y1={y} x2={1080} y2={y} stroke={withAlpha('#8FB6EA', 0.06 + 0.04 * q)} strokeWidth={1.2} />;
			})}
			{new Array(26).fill(0).map((_, i) => {
				const x = random(`${seed}-bx${i}`) * 1080;
				const y = 300 + random(`${seed}-by${i}`) * 1100 + Math.sin(t / 40 + i) * 8;
				const r = 2 + random(`${seed}-br${i}`) * 7;
				return <circle key={`b${i}`} cx={x} cy={y} r={r} fill={withAlpha(i % 4 === 0 ? Z.amber : '#9EC2F0', 0.06 + 0.06 * random(`${seed}-bo${i}`))} />;
			})}
		</svg>
		<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 18% at 50% ${(floorY / 1920) * 100}%, ${withAlpha('#9EC2F0', 0.12)} 0%, transparent 100%)`}} />
	</>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

const CoverCard: React.FC<{tag: number; monat: string; text: string; color: string; rot: number}> = ({tag, monat, text, color, rot}) => (
	<div style={{transform: `perspective(900px) rotateY(${rot}deg) rotateX(6deg)`, transformStyle: 'preserve-3d', position: 'relative'}}>
		{new Array(6).fill(0).map((_, i) => (
			<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 18, background: i === 5 ? '#121A3C' : '#C3CEDF', transform: `translateZ(${-(i + 1) * 3}px)`}} />
		))}
		<div style={{position: 'relative', width: 196, height: 160, borderRadius: 18, overflow: 'hidden', background: 'linear-gradient(160deg, #F6F9FF 0%, #DCE6F3 100%)', boxShadow: `0 20px 40px rgba(0,0,0,0.55), 0 0 0 3px ${withAlpha(color, 0.9)}`}}>
			<div style={{height: 38, background: 'linear-gradient(90deg, #2C3B6E, #3B4D88)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: '#FFFFFF'}}>{monat}</div>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 76, lineHeight: 1, letterSpacing: -3, color: Z.ink}}>{tag}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1, color: '#2C3B6E', whiteSpace: 'nowrap'}}>{text}</span>
			</div>
		</div>
	</div>
);

/**
 * Titelbild „ABGESCHOBEN / WAS WIRD AUS DEM STRAFVERFAHREN?“ – Zeil-Welt in der blauen Stunde (Blick zur Hauptwache mit Skyline),
 * drei räumliche Kalenderkarten 4. · 7. · 9. Dezember, Plakette „Neuer Stand vom 9. Dezember“. Kein Bild des Mannes, keine Gitter, keine Flaggen.
 */
export const ZeilCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cam?: WorldCam}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cam = ZEIL_COVER_CAM}) => {
	const frame = useCurrentFrame();
	const L = ZEIL_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <ZeilWelt camera={cam} t={frame} glow={0.55} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.6 * text}) 0%, rgba(4,8,24,${0.42 * text}) 15%, rgba(4,8,24,${0.8 * text}) 24%, rgba(4,8,24,${0.78 * text}) 42%, rgba(4,8,24,${0.12 * text}) 44.5%, rgba(4,8,24,${0.08 * text}) 51%, rgba(4,8,24,${0.55 * text}) 54%, rgba(4,8,24,${0.66 * text}) 62%, rgba(4,8,24,${0.72 * text}) 68%, rgba(4,8,24,${0.86 * text}) 100%)`}} />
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
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Extruded text={COVER.big} size={L.bigSize} color="#FFFFFF" side={STEEL_SIDE} depth={12} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.frageTop, height: L.frageBottom - L.frageTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.frageSize, lineHeight: 1.1, letterSpacing: -0.5, color: Z.amber, textShadow: '0 10px 30px rgba(0,0,0,0.95)'}}>
					<span style={{whiteSpace: 'nowrap'}}>{COVER.frage[0]}</span>
					<span style={{whiteSpace: 'nowrap'}}>{COVER.frage[1]}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.cardsTop + bob * 0.5, height: L.cardsBottom - L.cardsTop, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
					{COVER.karten.map((k, i) => (
						<CoverCard key={k.tag} tag={k.tag} monat={k.monat} text={k.text} color={i === 2 ? Z.amber : Z.blue} rot={(i - 1) * -14} />
					))}
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(30,20,6,0.94)', border: `3px solid ${Z.amber}`}}>
						<P2Icon name="clock" size={30} color={Z.amber} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 0.3, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.zusatz}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="doc" size={28} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
				<div style={{position: 'absolute', left: L.sideMin, top: 1306}}>
					<span style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap', opacity: thumbnail ? 0 : 1}}>ILLUSTRATION · ZEIL STILISIERT · KEINE ORIGINALAUFNAHME</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → Skyline → Zeil, Schlagzeile + Frage */

const Pin: React.FC<{p: {x: number; y: number} | null; text: string; o: number; color?: string}> = ({p, text, o, color = Z.blue}) =>
	p && o > 0 ? (
		<div style={{position: 'absolute', left: p.x, top: p.y - 12, translate: '-50% -100%', opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<span style={{padding: '4px 12px', borderRadius: 10, background: 'rgba(6,12,28,0.88)', border: `2px solid ${color}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1.2, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
			<div style={{width: 3, height: 22, background: color}} />
		</div>
	) : null;

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 39);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atHallo = Math.max(morphAt + 6, wordFrame(cues, 'Halloween-Krawallen', morphAt + 12) - 2);
	const atErst = Math.max(atHallo + 12, wordFrame(cues, 'erstmals', morphAt + 70) - 4);
	const atDoch = Math.max(atErst + 12, wordFrame(cues, 'Doch', morphAt + 140) - 3);
	const atStraf = Math.max(atDoch + 4, wordFrame(cues, 'Strafverfahren', atDoch + 22) - 4);
	const flyEnd = morphAt + 34;
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: ZEIL_COVER_CAM},
			{frame: morphAt, cam: {...ZEIL_COVER_CAM, z: -252}},
			{frame: flyEnd, cam: ZEIL_CAMS.skyline},
			{frame: atErst, cam: ZEIL_CAMS.high},
			{frame: atDoch + 6, cam: ZEIL_CAMS.approach},
			{frame: durationInFrames + 10, cam: ZEIL_CAMS.street},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 6;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const histOut = interpolate(frame, [atErst - 2, atErst + 8], [1, 0], clamp);
	const head = interpolate(frame, [atDoch, atDoch + 10], [0, 1], clamp);
	const hw = zeilPoint(cam, 'hauptwache');
	const coba = zeilPoint(cam, 'commerzbank');
	const mt = zeilPoint(cam, 'maintower');
	const skyPins = interpolate(frame, [flyEnd - 6, flyEnd + 6, atErst - 6, atErst + 4], [0, 1, 1, 0], clamp);
	const hwPin = interpolate(frame, [atDoch + 4, atDoch + 14], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ZeilWelt camera={cam} t={frame} glow={interpolate(frame, [atDoch, atStraf + 10], [0.35, 0.7], clamp)} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.8) 0%, rgba(4,8,24,0.55) 24%, rgba(4,8,24,0.2) 40%, rgba(4,8,24,0.05) 60%, rgba(4,8,24,0.3) 80%, rgba(4,8,24,0.82) 100%)'}} />
			{frame < morphAt + 14 ? <ZeilCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="FRANKFURT · ZEIL" color={Z.blue} icon="pin" />
					<Pin p={coba} text="COMMERZBANK TOWER" o={skyPins} />
					<Pin p={mt} text="MAINTOWER" o={skyPins} />
					<Pin p={hw} text="HAUPTWACHE" o={hwPin} color={Z.amber} />
					<In at={atHallo} dy={18} out={histOut} style={{left: LAYOUT.left, width: LAYOUT.width, top: 392, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 18, background: Z.panel, border: `2.5px dashed ${withAlpha('#FFFFFF', 0.45)}`}}>
							<P2Icon name="clock" size={30} color={withAlpha('#FFFFFF', 0.8)} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: withAlpha('#FFFFFF', 0.9), whiteSpace: 'nowrap'}}>{EINSTIEG.hintergrund}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.7), whiteSpace: 'nowrap'}}>{HINTERGRUND.label}</span>
						</div>
					</In>
					<In at={atErst} dy={34} style={{left: LAYOUT.left - 20, width: LAYOUT.width + 40, top: 392 - 14 * head, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
						<div style={{scale: String(1 - 0.12 * head), transformOrigin: '50% 0%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
							<Extruded text={EINSTIEG.schlagzeile[0]} size={74} color="#FFFFFF" side={STEEL_SIDE} depth={9} />
							<Extruded text={EINSTIEG.schlagzeile[1]} size={60} color={Z.blue} side={STEEL_SIDE} depth={8} />
							<div style={{marginTop: 10}}>
								<StatusChip status="bestaetigt" text={`BESTÄTIGT · LAUT INNENMINISTERIUM`} size={21} />
							</div>
						</div>
					</In>
					<In at={atDoch} dy={26} style={{left: LAYOUT.left - 20, width: LAYOUT.width + 40, top: 640, display: 'flex', justifyContent: 'center'}}>
						<div style={{padding: '14px 26px', borderRadius: 22, background: 'rgba(28,18,4,0.93)', border: `3px solid ${Z.amber}`, boxShadow: `0 20px 50px rgba(0,0,0,0.55), 0 0 ${interpolate(frame, [atStraf, atStraf + 8, atStraf + 30], [0, 34, 16], clamp)}px ${withAlpha(Z.amber, 0.45)}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, letterSpacing: -0.3, color: Z.amber, whiteSpace: 'nowrap'}}>{EINSTIEG.frage}</span>
						</div>
					</In>
					<Illu text="ILLUSTRATION · ZEIL STILISIERT · KEINE ORIGINALAUFNAHME" top={1244} />
				</>
			) : null}
			<Sfx name="whoosh" variant="cinematic" at={flyEnd} />
			<Sfx name="news" variant="document" at={atErst} />
			<Sfx name="data" variant="click" at={atStraf} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Kalenderchronik 04.12. → 07.12. */

const CHRONIK_ITEMS: ChronikItem[] = CHRONIK.map((c, i) => ({
	tag: c.tag,
	monat: c.monat,
	titel: c.titel,
	sub: c.sub,
	kind: c.typ as ChronikItem['kind'],
	status: c.status,
	klein: c.klein,
	symbol: i === 0 ? 'stadt' : i === 1 ? 'reise' : i === 2 ? 'presse' : 'zeitung',
}));

const KalenderHeader: React.FC<{at: number; out?: number; icon: P2IconName; color: string; kopf: string; zeile: string}> = ({at, out = 1, icon, color, kopf, zeile}) => (
	<In at={at} dy={20} out={out} style={{left: LAYOUT.left, width: LAYOUT.width, top: 386, display: 'flex', justifyContent: 'center'}}>
		<Panel color={color} style={{display: 'flex', alignItems: 'center', gap: 14, maxWidth: 880}}>
			<P2Icon name={icon} size={40} color={color} stroke={2.6} />
			<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: COLORS.text, whiteSpace: 'nowrap'}}>{kopf}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.2, color: withAlpha('#FFFFFF', 0.82)}}>{zeile}</span>
			</div>
		</Panel>
	</In>
);

export const KalenderScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d2 = cue(cues, 'd2', 130);
	const at4 = Math.max(4, wordFrame(cues, '4.', 6) - 2);
	const atTun = Math.max(at4 + 10, wordFrame(cues, 'Tunesien', 80) - 3);
	const atDrei = Math.max(atTun + 10, wordFrame(cues, 'Drei', d2.from) - 2);
	const atMeld = Math.max(atDrei + 10, wordFrame(cues, 'meldete', d2.from + 30) - 2);
	const atErste = Math.max(atMeld + 10, wordFrame(cues, 'erste', d2.from + 75) - 3);
	const atAus = Math.max(atErste + 10, wordFrame(cues, 'Ausschreitungen', d2.from + 140) - 3);
	const focus = interpolate(frame, [0, at4 + 6, atDrei, atMeld + 4], [0.55, 1, 1, 2], {...clamp, easing: EASE_IN_OUT});
	const on = [1, interpolate(frame, [0, 8], [0, 1], clamp), interpolate(frame, [atDrei - 4, atDrei + 8], [0, 1], clamp), interpolate(frame, [atAus, atAus + 12], [0, 0.6], clamp)];
	const flip = [1, interpolate(frame, [at4, at4 + 14], [0, 1], clamp), interpolate(frame, [atMeld, atMeld + 14], [0, 1], clamp), 0];
	const active = [0, interpolate(frame, [at4 + 6, at4 + 14, atMeld, atMeld + 8], [0, 1, 1, 0.2], clamp), interpolate(frame, [atMeld + 6, atMeld + 14], [0, 1], clamp), 0];
	const gap = interpolate(frame, [atDrei, atDrei + 14], [0, 1], clamp);
	const head1Out = interpolate(frame, [atDrei - 4, atDrei + 4], [1, 0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<InfoWorldBg seed="kal" t={frame} floorY={980} />
			<Chronik3D items={CHRONIK_ITEMS} on={on} flip={flip} focus={focus} active={active} gaps={[{from: 1, to: 2, label: `${MELDUNG.abstandTage} TAGE`, on: gap}]} top={560} t={frame} />
			<SceneTag text="CHRONOLOGIE" color={Z.blue} icon="clock" />
			<KalenderHeader at={Math.max(2, at4 - 2)} out={head1Out} icon="check" color={Z.blue} kopf={`${ABSCHIEBUNG.wochentag.toUpperCase()}, 4. DEZEMBER · VOLLZUG`} zeile={`${ABSCHIEBUNG.tageszeit[0].toUpperCase()}${ABSCHIEBUNG.tageszeit.slice(1)} vom ${ABSCHIEBUNG.ort} nach ${ABSCHIEBUNG.ziel}`} />
			<KalenderHeader at={atDrei + 4} icon="doc" color={Z.blue} kopf={`${MELDUNG.wochentag.toUpperCase()}, 7. DEZEMBER · MELDUNG`} zeile={`Pressemitteilung: ${MELDUNG.von}`} />
			<In at={atErste} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 506, display: 'flex', justifyContent: 'center'}}>
				<StatusChip status="bestaetigt" text="ERSTE ABSCHIEBUNG IN DIESEM ZUSAMMENHANG · LAUT MINISTERIUM" size={19} />
			</In>
			<Illu text={`EREIGNISDATUM ≠ VERÖFFENTLICHUNGSDATUM · STAND ${STAND.date}`} top={1244} />
			<Sfx name="paper" variant="page" at={at4 + 7} />
			<Sfx name="data" variant="counter" at={atDrei + 4} />
			<Sfx name="paper" variant="page" at={atMeld + 7} />
			<Sfx name="paper" variant="move" at={atErste + 2} />
			{durationInFrames < 0 ? null : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Ermittlungsakte – damalige Vorwürfe */

const VorwurfModul: React.FC<{titel: string; zeile: string; quelle: string; norm?: string; big?: boolean; on: number; hl?: number}> = ({titel, zeile, quelle, norm, big = false, on, hl = 0}) => {
	const c = LEGAL_STATUS.verdacht.color;
	return (
		<div style={{opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - EASE_OUT(Math.min(1, on))) * -60}px`, scale: String(0.9 + 0.1 * Math.min(1, on)), padding: big ? '14px 22px' : '12px 16px', borderRadius: 20, background: Z.panel, border: `2.5px solid ${withAlpha(c, 0.8)}`, boxShadow: `0 18px 44px rgba(0,0,0,0.55), 0 0 ${10 + 24 * hl}px ${withAlpha(c, 0.15 + 0.25 * hl)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: big ? 46 : 31, lineHeight: 1.05, color: COLORS.text, whiteSpace: 'nowrap'}}>{titel}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: big ? 26 : 21, color: withAlpha('#FFFFFF', 0.84), whiteSpace: 'nowrap'}}>{zeile}</span>
			<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
				<StatusChip status="verdacht" text={`TATVERDACHT · ${quelle.toUpperCase()}`} size={big ? 19 : 16} />
				{norm ? <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: withAlpha('#FFFFFF', 0.65)}}>{norm}</span> : null}
			</div>
		</div>
	);
};

export const VorwuerfeScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const v2 = cue(cues, 'v2', 115);
	const v3 = cue(cues, 'v3', 220);
	const atBes = Math.max(14, wordFrame(cues, 'besonders', 50) - 4);
	const atBel = Math.max(atBes + 10, wordFrame(cues, 'Beleidigung', v2.from + 45) - 3);
	const atKoe = Math.max(atBel + 6, wordFrame(cues, 'Körperverletzung', v2.from + 70) - 3);
	const atHr = Math.max(atBes + 8, wordFrame(cues, 'Hessische', v2.from) - 2);
	const atVer = Math.max(atKoe + 8, wordFrame(cues, 'Verurteilt', v3.from) - 3);
	const open = interpolate(frame, [3, 20], [0, 1], clamp);
	const shrink = interpolate(frame, [atBes - 6, atBes + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const m0 = springIn({frame, fps, delay: atBes, damping: 14, stiffness: 170});
	const m1 = springIn({frame, fps, delay: atBel, damping: 14, stiffness: 170});
	const m2 = springIn({frame, fps, delay: atKoe, damping: 14, stiffness: 170});
	const hrHl = interpolate(frame, [atHr, atHr + 8, atHr + 40], [0, 1, 0.3], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<InfoWorldBg seed="akte" t={frame} tone="anthracite" floorY={960} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 30% at 50% 36%, rgba(158,194,240,0.12) 0%, transparent 100%)'}} />
			<SceneTag text="ERMITTLUNGSSTAND BIS 07.12." color={LEGAL_STATUS.verdacht.color} icon="doc" />
			<div style={{position: 'absolute', left: 540 - 300, top: 392 - 40 * shrink, width: 600, scale: String(1 - 0.32 * shrink), transformOrigin: '50% 0%'}}>
				<LegalFile width={600} height={380} open={open} label="ERMITTLUNGSAKTE" tab="DAMALIGER STAND" color={LEGAL_STATUS.verdacht.color}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, letterSpacing: 1, color: COLORS.text}}>DAMALIGE</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, letterSpacing: 1, color: COLORS.text}}>TATVORWÜRFE</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.75)}}>Verdacht – keine gerichtlich festgestellten Taten</span>
					</div>
				</LegalFile>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left - 30, width: LAYOUT.width + 60, top: 690, display: 'flex', justifyContent: 'center'}}>
				<VorwurfModul big titel={VORWUERFE[0].titel} zeile={VORWUERFE[0].zeile} quelle={VORWUERFE[0].quelle} norm={VORWUERFE[0].norm} on={m0} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left - 30, width: LAYOUT.width + 60, top: 900, display: 'flex', justifyContent: 'center', gap: 22}}>
				<VorwurfModul titel={VORWUERFE[1].titel} zeile={VORWUERFE[1].zeile} quelle={VORWUERFE[1].quelle} on={m1} hl={hrHl} />
				<VorwurfModul titel={VORWUERFE[2].titel} zeile={VORWUERFE[2].zeile} quelle={VORWUERFE[2].quelle} on={m2} hl={hrHl} />
			</div>
			<In at={atVer} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1086, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 20, background: 'rgba(8,14,34,0.95)', border: `3px solid ${Z.blue}`}}>
					<P2Icon name="info" size={36} color={Z.blue} stroke={2.6} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: COLORS.text, whiteSpace: 'nowrap'}}>{VERURTEILUNG.text}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{VERURTEILUNG.zeile}</span>
				</div>
			</In>
			<SmallNote text="Unschuldsvermutung · Vorwürfe ≠ festgestellte Taten" top={1200} size={20} />
			<Sfx name="paper" variant="move" at={6} />
			<Sfx name="news" variant="document" at={atBes + 2} />
			<Sfx name="data" variant="click" at={atBel + 2} />
			<Sfx name="data" variant="click" at={atKoe + 2} />
			<Sfx name="impact" variant="subtle" at={atVer + 2} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Meldung vom 09.12. – Ermittlungen eingestellt (laut Bericht) */

export const MeldungScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const atWk = Math.max(2, wordFrame(cues, 'Wiesbadener', 6) - 2);
	const at9 = Math.max(atWk + 10, wordFrame(cues, '9.', 50) - 3);
	const atBer = Math.max(at9 + 14, wordFrame(cues, 'Berufung', 90) - 6);
	const atEin = Math.max(atBer + 14, wordFrame(cues, 'eingestellt', 175) - 6);
	const atStA = Math.max(atBer + 6, wordFrame(cues, 'Staatsanwaltschaft', 120) - 3);
	const atErm = Math.max(atStA + 10, wordFrame(cues, 'Ermittlungen', 155) - 3);
	const focus = interpolate(frame, [0, at9 + 4], [2, 3], {...clamp, easing: EASE_IN_OUT});
	const card = springIn({frame, fps, delay: atBer, damping: 15, stiffness: 140});
	const back = interpolate(frame, [atBer - 4, atBer + 12], [0, 1], clamp);
	const big = springIn({frame, fps, delay: atErm, damping: 13, stiffness: 170});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<InfoWorldBg seed="mel" t={frame} floorY={980} />
			<div style={{position: 'absolute', inset: 0, opacity: 1 - 0.6 * back, filter: back > 0 ? `blur(${4 * back}px)` : undefined}}>
				<Chronik3D items={CHRONIK_ITEMS} on={[1, 1, 1, 1]} flip={[1, 1, 1, interpolate(frame, [at9, at9 + 14], [0, 1], clamp)]} focus={focus} active={[0, 0, 0.2, interpolate(frame, [at9 + 6, at9 + 14], [0, 1], clamp)]} top={560} t={frame + 300} zoom={interpolate(frame, [at9, atBer], [0, 1], clamp)} />
			</div>
			<SceneTag text="NEUER VERFAHRENSSTAND" color={LEGAL_STATUS.bericht.color} icon="doc" />
			<In at={atWk} dy={18} out={1 - back} style={{left: LAYOUT.left, width: LAYOUT.width, top: 390, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
				<MediaMark name={EINSTELLUNG.medium} size={28} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{`09.12. · ${EINSTELLUNG.berichtZeit}`}</span>
			</In>
			{/* Nachrichtenkarte (3D) */}
			{frame >= atBer - 1 ? (
				<div style={{position: 'absolute', left: 70, width: 940, top: 400, perspective: 1600}}>
					<div style={{transform: `rotateX(${(1 - card) * 70}deg) translateY(${(1 - card) * 120}px)`, transformOrigin: '50% 100%', opacity: Math.min(1, card * 1.6), padding: '22px 26px 24px', borderRadius: 28, background: 'linear-gradient(170deg, rgba(14,22,52,0.97) 0%, rgba(8,12,32,0.97) 100%)', border: `3px solid ${withAlpha(LEGAL_STATUS.bericht.color, 0.85)}`, boxShadow: `0 40px 90px rgba(0,0,0,0.65), 0 0 40px ${withAlpha(LEGAL_STATUS.bericht.color, 0.15)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
							<MediaMark name={EINSTELLUNG.medium} size={26} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: withAlpha('#FFFFFF', 0.9), whiteSpace: 'nowrap'}}>{`${EINSTELLUNG.berichtDatum} · ${EINSTELLUNG.berichtZeit}`}</span>
						</div>
						<StatusChip status="bericht" text="LAUT BERICHT · AUSKUNFT DER STAATSANWALTSCHAFT" size={20} />
						<div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: interpolate(frame, [atStA, atStA + 8], [0, 1], clamp), translate: `0 ${interpolate(frame, [atStA, atStA + 10], [14, 0], clamp)}px`}}>
							<ScaleIcon size={34} color={Z.blue} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{`AUSKUNFT: ${EINSTELLUNG.behoerde.toUpperCase()}`}</span>
						</div>
						<div style={{height: 196 * EASE_OUT(Math.min(1, big)), overflow: 'hidden', opacity: Math.min(1, big * 1.6), scale: String(0.85 + 0.15 * big), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, marginTop: 2}}>
							<Extruded text="ERMITTLUNGEN" size={86} color="#FFFFFF" side={STEEL_SIDE} depth={9} />
							<Extruded text="EINGESTELLT" size={86} color={LEGAL_STATUS.bericht.color} side="#1E5560" depth={9} />
						</div>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.25, color: withAlpha('#FFFFFF', 0.9), textAlign: 'center', opacity: interpolate(frame, [atEin, atEin + 8], [0, 1], clamp)}}>{EINSTELLUNG.zuschreibung}</span>
						<div style={{width: '100%', height: 2, background: withAlpha('#FFFFFF', 0.15), marginTop: 4}} />
						<div style={{display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', opacity: interpolate(frame, [atEin + 10, atEin + 20], [0, 1], clamp)}}>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.78)}}>Datum der Einstellung: nicht veröffentlicht · 09.12. = Tag des Berichts</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.78)}}>Eigene Mitteilung der Staatsanwaltschaft: nicht gefunden</span>
						</div>
					</div>
				</div>
			) : null}
			<Sfx name="paper" variant="page" at={at9 + 7} />
			<Sfx name="news" variant="notify" at={atBer + 2} />
			<Sfx name="news" variant="headline" at={atErm + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Zwei Rechtsebenen + § 154b Abs. 3 StPO (KANN) + ≠ */

export const RECHT_TRACKS: [LegalTrack, LegalTrack] = [
	{
		id: 'aufenthalt',
		title: 'AUFENTHALTSRECHT',
		subtitle: 'Verwaltung · Ausländerbehörden',
		kind: 'verwaltung',
		stations: [
			{label: 'AUSREISEPFLICHT', sub: 'Grundlage nicht veröffentlicht', status: 'offen'},
			{label: 'ABSCHIEBUNG', sub: `${ABSCHIEBUNG.datum} · ${ABSCHIEBUNG.ziel}`, status: AUFENTHALT.status as Status as 'bestaetigt'},
		],
	},
	{
		id: 'straf',
		title: 'STRAFVERFAHREN',
		subtitle: 'Justiz · Staatsanwaltschaft',
		kind: 'justiz',
		stations: [
			{label: 'ERMITTLUNGEN', sub: 'Tatverdacht', status: 'verdacht'},
			{label: 'EINGESTELLT', sub: 'laut Bericht vom 09.12.', status: EINSTELLUNG.status as 'bericht'},
			{label: 'URTEIL', sub: 'weder Verurteilung noch Freispruch', status: 'inaktiv', statusText: 'KEIN URTEIL'},
		],
	},
];

export const RechtsebenenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const n3 = cue(cues, 'n3', 172);
	const atKann = Math.max(16, wordFrame(cues, 'kann', 32) - 4);
	const atGesetz = Math.max(atKann + 8, wordFrame(cues, 'Gesetz', 75) - 4);
	const atAnklage = Math.max(atGesetz + 6, wordFrame(cues, 'Anklage', 96) - 4);
	const atMuss = Math.max(atAnklage + 6, wordFrame(cues, 'muss', 138) - 3);
	const atWichtig = Math.max(atMuss + 10, wordFrame(cues, 'Wichtig', n3.from) - 2);
	const atStrafurteil = Math.max(atWichtig + 10, wordFrame(cues, 'Strafurteil', n3.from + 55));
	const focus = interpolate(frame, [0, atKann - 2, atKann + 16, atWichtig - 2, atWichtig + 16], [0, 0, 1, 1, 0.5], {...clamp, easing: EASE_IN_OUT});
	const on: [number, number] = [interpolate(frame, [0, 10], [0.2, 1], clamp), interpolate(frame, [atKann - 6, atKann + 8], [0, 1], clamp)];
	const stationOn = [
		[interpolate(frame, [2, 12], [0, 1], clamp), interpolate(frame, [6, 16], [0, 1], clamp)],
		[interpolate(frame, [atKann + 2, atKann + 12], [0, 1], clamp), interpolate(frame, [atGesetz, atGesetz + 10], [0, 1], clamp), interpolate(frame, [atAnklage, atAnklage + 10], [0, 1], clamp)],
	];
	const stationHighlight = [
		[0, interpolate(frame, [4, 12, atKann, atKann + 8], [0, 1, 1, 0], clamp)],
		[0, interpolate(frame, [atGesetz + 4, atGesetz + 12, atWichtig, atWichtig + 8], [0, 1, 1, 0], clamp), 0],
	];
	const bridgeOn = interpolate(frame, [atGesetz, atGesetz + 20], [0, 1], clamp);
	const bridgeHl = interpolate(frame, [atMuss - 2, atMuss + 6, atWichtig + 10], [0, 1, 0.4], clamp);
	const s1 = interpolate(frame, [atWichtig + 4, atWichtig + 14], [0, 1], clamp);
	const s2 = interpolate(frame, [atStrafurteil + 14, atStrafurteil + 24], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<InfoWorldBg seed="recht" t={frame} floorY={1160} />
			<div style={{position: 'absolute', inset: 0, maskImage: 'linear-gradient(transparent 0px, transparent 372px, black 404px)', WebkitMaskImage: 'linear-gradient(transparent 0px, transparent 372px, black 404px)'}}>
				<LegalTracks tracks={RECHT_TRACKS} on={on} stationOn={stationOn} stationHighlight={stationHighlight} focus={focus} zoom={1.16} bridge={{from: 1, to: 1, label: RECHT.p154b.norm.toUpperCase(), sub: RECHT.p154b.kann, on: bridgeOn, highlight: bridgeHl}} t={frame} />
			</div>
			<SceneTag text="ZWEI RECHTSEBENEN" color={Z.blue} icon="line" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '10px 0', borderRadius: 20, background: `rgba(6,10,28,${0.9 * Math.max(s1, 0)})`, border: s1 > 0 ? `2px solid ${withAlpha('#FFFFFF', 0.2 * s1)}` : undefined}}>
				{UNTERSCHIEDE.map((u, i) => {
					const o = i === 0 ? s1 : s2;
					return (
						<div key={u.links} style={{opacity: o, translate: `0 ${(1 - o) * 18}px`, display: 'flex', alignItems: 'center', gap: 16}}>
							<Extruded text={u.links} size={44} color="#FFFFFF" side={STEEL_SIDE} depth={6} />
							<Extruded text="≠" size={50} color={Z.amber} side={AMBER_SIDE} depth={5} />
							<Extruded text={u.rechts} size={44} color={Z.blue} side={STEEL_SIDE} depth={6} />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, top: 352, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.7)}}>{`ALLGEMEINE INFO · KEINE RECHTSBERATUNG · STAND ${STAND.date}`}</div>
			<Sfx name="whoosh" variant="short" at={atKann + 12} />
			<Sfx name="data" variant="click" at={atGesetz + 14} />
			<Sfx name="data" variant="compare" at={atWichtig + 6} />
			<Sfx name="data" variant="compare" at={atStrafurteil + 16} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Zwei gleichwertige Perspektiven */

const Perspektive: React.FC<{p: (typeof POLITIK)['ministerium'] | (typeof POLITIK)['fluechtlingsrat']; extra: string; icon: P2IconName; on: number; hlMain?: number; hlDetail?: number; color: string}> = ({p, extra, icon, on, hlMain = 0, hlDetail = 0, color}) => (
	<div style={{width: 900, height: 330, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - EASE_OUT(Math.min(1, on))) * 50}px`, padding: '18px 24px', borderRadius: 26, background: Z.panel, border: `2.5px solid ${withAlpha(color, 0.75)}`, boxShadow: '0 24px 60px rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', gap: 9}}>
		<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
				<P2Icon name={icon} size={38} color={color} stroke={2.6} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{p.titel}</span>
			</div>
			<StatusChip status={p.status} text={p.statusText.toUpperCase()} size={17} />
		</div>
		<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.7)}}>{p.person}</span>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, lineHeight: 1.1, color: hlMain > 0.5 ? color : COLORS.text, textShadow: hlMain > 0 ? `0 0 ${20 * hlMain}px ${withAlpha(color, 0.5)}` : undefined}}>{p.zeile}</span>
		<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.2, color: withAlpha('#FFFFFF', 0.85 + 0.15 * hlDetail)}}>{p.detail}</span>
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, lineHeight: 1.25, color: withAlpha('#FFFFFF', 0.7), fontStyle: 'italic'}}>{extra}</span>
	</div>
);

export const PolitikScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p2 = cue(cues, 'p2', 116);
	const atP1 = 2;
	const atP2 = Math.max(atP1 + 30, p2.from - 2);
	const atMoeg = Math.max(atP1 + 10, wordFrame(cues, 'Möglichkeiten', 58) - 3);
	const atKomm = Math.max(atP2 + 10, wordFrame(cues, 'Kommunikation', p2.from + 50) - 3);
	const atVerm = Math.max(atKomm + 10, wordFrame(cues, 'vermutet', p2.from + 80) - 3);
	const a = springIn({frame, fps, delay: atP1, damping: 15, stiffness: 160});
	const b = springIn({frame, fps, delay: atP2, damping: 15, stiffness: 160});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<InfoWorldBg seed="pol" t={frame} floorY={1180} />
			<SceneTag text="ZWEI PERSPEKTIVEN" color={Z.blue} icon="chat" />
			<div style={{position: 'absolute', left: 90, top: 380}}>
				<Perspektive p={POLITIK.ministerium} extra={POLITIK.ministerium.zitat} icon="megaphone" on={a} hlMain={interpolate(frame, [atMoeg, atMoeg + 8, atP2], [0, 1, 0], clamp)} color={LEGAL_STATUS.angekuendigt.color} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 726, display: 'flex', justifyContent: 'center', opacity: Math.min(a, b)}}>
				<span style={{padding: '5px 14px', borderRadius: 12, background: 'rgba(6,10,28,0.95)', border: `2px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 2, color: withAlpha('#FFFFFF', 0.8)}}>ZUGESCHRIEBENE POSITIONEN · KEINE WERTUNG</span>
			</div>
			<div style={{position: 'absolute', left: 90, top: 780}}>
				<Perspektive p={POLITIK.fluechtlingsrat} extra={POLITIK.fluechtlingsrat.zusatz} icon="chat" on={b} hlMain={interpolate(frame, [atKomm, atKomm + 8, atVerm], [0, 1, 0], clamp)} hlDetail={interpolate(frame, [atVerm, atVerm + 8], [0, 1], clamp)} color={LEGAL_STATUS.einschaetzung.color} />
			</div>
			<SmallNote text="Vermutung des Flüchtlingsrats – von Behörden nicht bestätigt" top={1130} size={21} />
			<Sfx name="paper" variant="move" at={atP1 + 2} />
			<Sfx name="paper" variant="move" at={atP2 + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Rückkehr zur Skyline + Statusübersicht */

const STATUS_ICON: Record<Status, P2IconName> = {bestaetigt: 'check', verdacht: 'info', bericht: 'doc', recht: 'line', angekuendigt: 'megaphone', einschaetzung: 'chat', offen: 'clock'};

export const OffenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o2 = cue(cues, 'o2', 90);
	const atBislang = Math.max(20, wordFrame(cues, 'bislang', 36) - 3);
	const atEinzel = Math.max(atBislang + 20, wordFrame(cues, 'Einzelfall', o2.from + 55) - 3);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: ZEIL_CAMS.approach},
			{frame: 40, cam: ZEIL_CAMS.high},
			{frame: durationInFrames + 12, cam: {...ZEIL_CAMS.skyline, z: -600}},
		],
		EASE_IN_OUT,
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ZeilWelt camera={cam} t={frame + 900} glow={0.45} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.7) 20%, rgba(4,8,24,0.55) 45%, rgba(4,8,24,0.2) 62%, rgba(4,8,24,0.75) 100%)'}} />
			<SceneTag text={`STAND ${STAND.date}`} color={Z.blue} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 384, display: 'flex', flexDirection: 'column', gap: 12}}>
				{UEBERSICHT.map((r, i) => {
					const at = r.status === 'offen' ? atBislang : 2 + i * 7;
					const o = interpolate(frame, [at, at + 10], [0, 1], clamp);
					const c = LEGAL_STATUS[r.status].color;
					const hl = r.status === 'offen' ? interpolate(frame, [atBislang + 4, atBislang + 12], [0, 1], clamp) : 0;
					return (
						<div key={r.kopf} style={{opacity: o, translate: `${(1 - o) * -40}px 0`, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', borderRadius: 20, background: Z.panel, border: `2.5px ${LEGAL_STATUS[r.status].dashed ? 'dashed' : 'solid'} ${withAlpha(c, 0.8)}`, boxShadow: `0 14px 34px rgba(0,0,0,0.5), 0 0 ${24 * hl}px ${withAlpha(c, 0.4 * hl)}`}}>
							<div style={{width: 58, height: 58, borderRadius: 29, background: withAlpha(c, 0.16), border: `2.5px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
								<P2Icon name={STATUS_ICON[r.status]} size={32} color={c} stroke={2.8} />
							</div>
							<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: c}}>{r.kopf}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 31, lineHeight: 1.12, color: COLORS.text}}>{r.text}</span>
							</div>
						</div>
					);
				})}
			</div>
			<In at={atEinzel} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1010, display: 'flex', justifyContent: 'center'}}>
				<StatusChip status="recht" text="VORAUSSETZUNGEN: PRÜFUNG IM EINZELFALL" size={22} />
			</In>
			<Illu text="ILLUSTRATION · SKYLINE STILISIERT" top={1244} />
			<Sfx name="paper" variant="move" at={4} />
			<Sfx name="data" variant="counter" at={atBislang + 4} />
			<Sfx name="data" variant="click" at={atEinzel + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Kommentarfrage + Abo-Aufruf */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 90) - 6;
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
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, lineHeight: 1.14, color: COLORS.text}}>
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
			<Sfx name="paper" variant="move" at={atQ + 2} />
		</AbsoluteFill>
	);
};

export {STATUS_LABEL};
