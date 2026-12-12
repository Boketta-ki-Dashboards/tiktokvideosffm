import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {KLINIK_CAMS, Klinikwelt, klinikPoint} from '../../../formats/frankfurt-erklaert/visuals/Klinikwelt';
import {CompareBars3D} from '../../../formats/frankfurt-erklaert/visuals/Stats';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {NordendStreet} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Nordend';
import {GermanyPlane, germanyGeo, CityPin} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {SchoolBuilding, SurveyTablet} from '../../frankfurt-erklaert-mosyd-jugend/visuals/Jugend';
import {COVER, OUTRO, SCHLUSS, STAND} from '../content';
import {KLINIK_COVER_CAM, KLINIK_COVER_LAYOUT} from '../cover-layout';
import {ABSTAND_PP, BUND, de, DEFINITION, HALT, HESSEN_GRUPPEN, HESSEN_VERLAUF, JAHRE, KAMPAGNE, type Kategorie, KATEGORIE_KURZ, KATEGORIE_LABEL, KENNZAHLEN, KLINIK, MOSYD, plusProzent} from '../data/fakten';
import {CalendarCard3D, ColorSheets, FRANKFURT_LL, GroupTable, HessenOverlay, KC, PersonMark, StackColumn, StudioFloor} from '../visuals/Klinik';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;

/** Status-Kategorien (Auftrag) – ruhige Farben, „offen“ gedämpftes Gold mit Fragezeichen, kein Alarmrot. */
export const KAT_COLOR: Record<Kategorie, string> = {
	amtlich: KC.med,
	rechnerisch: '#B9A6FF',
	befund: '#7FE0D2',
	historisch: '#8FD3FF',
	angebot: KC.warm,
	ankuendigung: '#8FE3A8',
	offen: KC.offen,
};
const KAT_ICON: Record<Kategorie, P2IconName> = {amtlich: 'doc', rechnerisch: 'line', befund: 'school', historisch: 'clock', angebot: 'users', ankuendigung: 'megaphone', offen: 'info'};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#28) */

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

export const KatChip: React.FC<{kind: Kategorie; text?: string; size?: number; short?: boolean}> = ({kind, text, size = 20, short = false}) => {
	const c = KAT_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(6,12,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KAT_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{text ?? (short ? KATEGORIE_KURZ[kind] : KATEGORIE_LABEL[kind])}</span>
		</div>
	);
};

/** Räumliche Zahl: gestapelte Schatten als Extrusion, weiche Lichtkante, Schlagschatten. */
const Extruded: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number}> = ({text, size, color, side = '#0E4A5C', depth = 11, glow = 0.3}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.6)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.75), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>
			{text}
		</span>
	);
};
const PETROL_SIDE = '#0E4A5C';
const AMBER_SIDE = '#7A4310';


/** Dunkle Basis mit Petrol/Medizinblau (Auftrag) – kein Rot. */
const ClinicBg: React.FC<{seed: string; warm?: number}> = ({seed, warm = 0}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 62% at 50% 30%, #12405A 0%, #0B2240 50%, #050B1E 100%)'}} />
		{warm > 0 ? <AbsoluteFill style={{opacity: warm, background: 'radial-gradient(ellipse 120% 62% at 50% 30%, #4A3624 0%, #22202C 55%, #0B0A14 100%)'}} /> : null}
		<Stars seed={seed} n={36} height={520} />
	</>
);

const SmallNote: React.FC<{text: string; top: number; color?: string; size?: number}> = ({text, top, color = withAlpha('#FFFFFF', 0.75), size = 21}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: size, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'SYMBOLISCHE DARSTELLUNG', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

const Panel: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({children, color = KC.med, style}) => (
	<div style={{padding: '12px 18px', borderRadius: 20, background: KC.panel, border: `2.5px solid ${withAlpha(color, 0.7)}`, boxShadow: '0 18px 44px rgba(0,0,0,0.5)', ...style}}>{children}</div>
);

const Up: React.FC<{size?: number; color?: string}> = ({size = 34, color = KC.amber}) => (
	<svg width={size} height={size} viewBox="0 0 34 34">
		<path d="M17,30 L17,6 M7,15 L17,5 L27,15" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ – bewusst anders als #28 (keine geteilte Skyline, keine Jahreszahlen 2002/2026):
 * 3D-Klinikwelt bei Nacht (Petrol/Medizinblau), große räumliche 586, Bernstein-Plakette +10,8 %.
 */
export const KlinikCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cam?: WorldCam}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cam = KLINIK_COVER_CAM}) => {
	const frame = useCurrentFrame();
	const L = KLINIK_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Klinikwelt camera={cam} t={frame} glow={0.85} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,10,24,${0.62 * text}) 0%, rgba(4,10,24,${0.4 * text}) 15%, rgba(4,10,24,${0.78 * text}) 24%, rgba(4,10,24,${0.74 * text}) 42.5%, rgba(4,10,24,${0.12 * text}) 45%, rgba(4,10,24,${0.06 * text}) 51%, rgba(4,10,24,${0.5 * text}) 54%, rgba(4,10,24,${0.6 * text}) 62%, rgba(4,10,24,${0.7 * text}) 68%, rgba(4,10,24,${0.86 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.2, letterSpacing: 2, color: KC.petrol, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.08, letterSpacing: -1.5, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.big[0]}</span>
					<span style={{color: KC.amber, whiteSpace: 'nowrap'}}>{COVER.big[1]}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.zusatzTop, height: L.zusatzBottom - L.zusatzTop, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.zusatzSize, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 6px 20px rgba(0,0,0,0.95)'}}>{COVER.zusatz}</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin + 54, top: L.numberTop + bob * 0.6, height: L.numberBottom - L.numberTop, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
						<Extruded text={de(COVER.zahl)} size={L.numberSize} color="#FFFFFF" side={PETROL_SIDE} glow={0.35} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: KC.petrol, whiteSpace: 'nowrap', textShadow: '0 2px 6px rgba(0,0,0,1), 0 4px 14px rgba(0,0,0,0.95)'}}>{COVER.zahlLabel}</span>
					</div>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginTop: -30}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 20, background: 'rgba(30,16,4,0.92)', border: `3px solid ${KC.amber}`, boxShadow: `0 14px 34px rgba(0,0,0,0.6), 0 0 30px ${withAlpha(KC.amber, 0.35)}`}}>
							<Up size={40} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, color: KC.amber, whiteSpace: 'nowrap'}}>{COVER.plus}</span>
						</div>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.85), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>gegenüber 2024</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderRadius: 30, background: 'rgba(6,12,28,0.94)', border: `3px solid ${KC.petrol}`}}>
						<P2Icon name="plus" size={30} color={KC.petrol} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.3, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 50, right: L.sideMin - 50, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="doc" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
				<div style={{position: 'absolute', left: L.sideMin, top: 1306}}>
					<span style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap', opacity: thumbnail ? 0 : 1}}>SYMBOLISCHE DARSTELLUNG · KEIN ECHTES KRANKENHAUS</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → Skyline (Rückblick) → Anflug auf die Klinikwelt */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const r1 = cue(cues, 'r1', 36);
	const r2 = cue(cues, 'r2', 128);
	const morphAt = r1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [r1.from - 10, r1.from], [1, 0], clamp);
	const atRueck = morphAt + 8;
	const atStudie = Math.max(atRueck + 6, wordFrame(cues, 'sinkenden', r1.from + 30) - 4);
	const atDoch = Math.max(atStudie + 10, wordFrame(cues, 'Doch', r2.from) - 3);
	const atHessen = Math.max(atDoch + 4, wordFrame(cues, 'Hessen', r2.from + 10) - 3);
	const atWieder = Math.max(atHessen + 8, wordFrame(cues, 'wieder', r2.from + 50) - 3);
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: KLINIK_COVER_CAM},
			{frame: morphAt, cam: {...KLINIK_COVER_CAM, z: -162}},
			{frame: morphAt + 26, cam: KLINIK_CAMS.skyline},
			{frame: atDoch, cam: {...KLINIK_CAMS.skyline, x: 24, z: -590}},
			{frame: durationInFrames + 8, cam: KLINIK_CAMS.approach},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 6;
	const rueckOut = interpolate(frame, [atDoch - 2, atDoch + 8], [1, 0], clamp);
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const turm = klinikPoint(cam, 'turm');
	const pin = interpolate(frame, [atHessen + 6, atHessen + 16], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Klinikwelt camera={cam} t={frame} glow={interpolate(frame, [atDoch, atHessen + 20], [0.45, 0.95], clamp)} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,10,24,0.75) 0%, rgba(4,10,24,0.5) 26%, rgba(4,10,24,0.2) 40%, rgba(4,10,24,0.06) 60%, rgba(4,10,24,0.3) 80%, rgba(4,10,24,0.8) 100%)'}} />
			{frame < morphAt + 14 ? <KlinikCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text={frame < atDoch ? 'RÜCKBLICK' : 'HESSEN · KLINIKFÄLLE'} color={frame < atDoch ? KAT_COLOR.befund : KC.petrol} icon={frame < atDoch ? 'clock' : 'plus'} />
					<In at={atRueck} dy={20} out={rueckOut} style={{left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
						<KatChip kind="befund" text="RÜCKBLICK · FOLGE VON GESTERN" />
						<Panel color={KAT_COLOR.befund} style={{display: 'flex', alignItems: 'center', gap: 16, width: 780}}>
							<SurveyTablet width={150} progress={1} />
							<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: COLORS.text}}>FRANKFURTER DROGENTRENDSTUDIE</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.25, color: withAlpha('#FFFFFF', 0.82), opacity: interpolate(frame, [atStudie, atStudie + 8], [0.35, 1], clamp)}}>weniger Alkoholkonsum bei befragten Schülerinnen und Schülern</span>
							</div>
						</Panel>
					</In>
					<In at={atHessen} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 390, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: COLORS.text, letterSpacing: 2, textShadow: '0 8px 26px rgba(0,0,0,0.85)'}}>HESSEN</span>
						<Panel color={KC.petrol} style={{display: 'flex', alignItems: 'center', gap: 14}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.15, color: COLORS.text, textAlign: 'center'}}>
								KRANKENHAUSFÄLLE WEGEN
								<br />
								ALKOHOLVERGIFTUNG
							</span>
							<div style={{display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', borderRadius: 14, background: withAlpha(KC.amber, 0.14), border: `2.5px solid ${KC.amber}`, opacity: interpolate(frame, [atWieder, atWieder + 6], [0.25, 1], clamp)}}>
								<Up size={30} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: KC.amber}}>2025</span>
							</div>
						</Panel>
					</In>
					{turm && pin > 0 ? (
						<div style={{position: 'absolute', left: turm.x, top: turm.y - 18, translate: '-50% -100%', opacity: pin, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<span style={{padding: '4px 12px', borderRadius: 10, background: 'rgba(6,12,28,0.88)', border: `2px solid ${KC.petrol}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1.2, color: COLORS.text, whiteSpace: 'nowrap'}}>KLINIK · SYMBOLBILD</span>
							<div style={{width: 3, height: 26, background: KC.petrol}} />
						</div>
					) : null}
					<Illu text={frame < atDoch ? 'ILLUSTRATION · SKYLINE STILISIERT' : 'SYMBOLISCHE DARSTELLUNG · KEIN ECHTES KRANKENHAUS'} top={1244} />
				</>
			) : null}
			<Sfx name="whoosh" at={morphAt + 2} volume={0.45} />
			<Sfx name="paper" at={atRueck + 2} volume={0.35} />
			<Sfx name="whoosh" at={atDoch} volume={0.4} />
			<Sfx name="pop" at={atHessen} volume={0.45} />
			<Sfx name="softImpact" at={atWieder} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: 586 vor der Klinik */

export const KennzahlScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const atDak = Math.max(2, wordFrame(cues, 'DAK', 4) - 3);
	const at2025 = Math.max(atDak + 4, wordFrame(cues, '2025', 20) - 3);
	const at586 = Math.max(at2025 + 10, wordFrame(cues, '586', 70));
	const atStat = Math.max(at586 + 4, wordFrame(cues, 'stationäre', 120) - 3);
	const atAlk = Math.max(atStat + 6, wordFrame(cues, 'Alkoholvergiftung', 170) - 3);
	const at1019 = Math.max(atAlk + 6, wordFrame(cues, '10-', 210) - 3);
	const atHessen = Math.max(at1019 + 6, wordFrame(cues, 'Hessen', 260) - 3);
	const at529 = Math.max(atHessen + 6, wordFrame(cues, '529', 290) - 3);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: KLINIK_CAMS.approach}, {frame: durationInFrames, cam: {...KLINIK_CAMS.close, y: 44, cy: 1060}}], EASE_IN_OUT);
	const numAt = 2;
	const fill = interpolate(frame, [at586 - 5, at586 + 3], [0, 1], {...clamp, easing: EASE_OUT});
	const pop = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - at586 + 5) / 10)));
	const cmp = interpolate(frame, [at529, at529 + 14], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Klinikwelt camera={cam} t={frame + 200} glow={0.9} skyline={0.8} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,10,24,0.82) 0%, rgba(4,10,24,0.66) 30%, rgba(4,10,24,0.42) 52%, rgba(4,10,24,0.5) 64%, rgba(4,10,24,0.85) 100%)'}} />
			<SceneTag text="KLINIKSTATISTIK HESSEN" color={KC.petrol} icon="plus" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="amtlich" />
			</In>
			<In at={atDak} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 412, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.86), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>LAUT DAK-GESUNDHEIT · DATEN: HESSISCHES STATISTISCHES LANDESAMT</span>
			</In>
			{frame >= numAt - 1 ? (
				<In at={numAt} dy={40} style={{left: LAYOUT.left, width: LAYOUT.width, top: 470, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 18}}>
					<div style={{position: 'relative', scale: String(pop)}}>
						<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 230, lineHeight: 0.92, letterSpacing: -8, color: 'transparent', WebkitTextStroke: `3px ${withAlpha(KC.petrol, 0.75)}`, opacity: 1 - fill}}>{de(KENNZAHLEN.gesamt2025)}</span>
						<div style={{position: 'absolute', left: 0, top: 0, opacity: fill}}>
							<Extruded text={de(KENNZAHLEN.gesamt2025)} size={230} color="#FFFFFF" side={PETROL_SIDE} glow={0.4} />
						</div>
					</div>
					<div style={{marginTop: 18, padding: '6px 12px', borderRadius: 12, background: withAlpha(KC.petrol, 0.18), border: `2.5px solid ${KC.petrol}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.05, color: COLORS.text, textAlign: 'center'}}>
						BEZUGS-
						<br />
						JAHR 2025
					</div>
				</In>
			) : null}
			<In at={atStat} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 706, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, color: KC.petrol, letterSpacing: 0.5, textShadow: '0 6px 20px rgba(0,0,0,0.95)', whiteSpace: 'nowrap'}}>STATIONÄRE BEHANDLUNGSFÄLLE</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, color: withAlpha('#FFFFFF', 0.86), textShadow: '0 2px 8px rgba(0,0,0,0.95)', opacity: interpolate(frame, [atAlk, atAlk + 8], [0, 1], clamp)}}>wegen akuter Alkoholvergiftung (ICD-10 F10.0)</span>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 812, display: 'flex', justifyContent: 'center', gap: 14}}>
				<In at={at1019} dy={14} style={{position: 'relative'}}>
					<Panel color={KC.med} style={{padding: '6px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>10–19 JAHRE</span>
					</Panel>
				</In>
				<In at={atHessen} dy={14} style={{position: 'relative'}}>
					<Panel color={KC.med} style={{padding: '6px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>WOHNORT HESSEN</span>
					</Panel>
				</In>
			</div>
			{frame >= at529 - 1 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 900, display: 'flex', justifyContent: 'center', opacity: Math.min(1, cmp * 1.5), translate: `0 ${(1 - cmp) * 24}px`}}>
					<Panel color={KC.amber} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '12px 22px'}}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.7)}}>2024</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, color: withAlpha('#FFFFFF', 0.85)}}>{de(KENNZAHLEN.gesamt2024)}</span>
						</div>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text}}>→</span>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.7)}}>2025</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, color: COLORS.text}}>{de(KENNZAHLEN.gesamt2025)}</span>
						</div>
						<div style={{width: 2, height: 70, background: withAlpha('#FFFFFF', 0.2)}} />
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 4}}>
								<Up size={36} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, color: KC.amber}}>{plusProzent(KENNZAHLEN.prozentVorjahr)}</span>
							</div>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.8)}}>{`gegenüber 2024 · +${KENNZAHLEN.differenzVorjahr} Fälle`}</span>
						</div>
					</Panel>
				</div>
			) : null}
			<In at={at529 + 8} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1040, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="rechnerisch" text="PROZENTWERT: EIGENE RECHNUNG AUS 529 UND 586" size={18} />
			</In>
			<In at={atStat + 14} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1100, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 14, background: 'rgba(6,12,28,0.9)', border: `2px solid ${withAlpha('#FFFFFF', 0.4)}`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>FÄLLE ≠ PERSONEN</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>Mehrfachbehandlungen zählen mehrfach</span>
				</div>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.72), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>{`Bezugsjahr ${DEFINITION.bezugsjahr} · veröffentlicht am ${DEFINITION.veroeffentlicht}`}</span>
			</In>
			<Illu top={1244} />
			<Sfx name="paper" at={atDak} volume={0.35} />
			<Sfx name="softImpact" at={at586} volume={0.55} />
			<Sfx name="click" at={atStat} volume={0.35} />
			<Sfx name="click" at={at1019} volume={0.35} />
			<Sfx name="click" at={atHessen} volume={0.35} />
			<Sfx name="pop" at={at529} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Säulen 2022–2025 (gleiche Skala, Basis 0) */

const BARS = {left: 97, top: 520, height: 500, barWidth: 150, gap: 60, depth: 26, max: 700, valueSize: 60} as const;
const barX = (i: number) => BARS.left + 60 + i * (BARS.barWidth + BARS.gap);
const barTopY = (v: number) => BARS.top + BARS.valueSize + 30 + BARS.height - (v / BARS.max) * BARS.height;

export const VerlaufScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const atProz = Math.max(16, wordFrame(cues, 'Prozent', 30) - 4);
	const atWeniger = Math.max(atProz + 10, wordFrame(cues, 'weniger', 80) - 4);
	const at2022 = Math.max(atWeniger + 6, wordFrame(cues, '2022', 110) - 4);
	const items = JAHRE.map((j, i) => ({key: String(j), label: String(j), value: HESSEN_VERLAUF[j], color: j === 2025 ? KC.amber : KC.med, from: 1 + i * 3}));
	const arrow = interpolate(frame, [atProz, atProz + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const ref = interpolate(frame, [atWeniger, atWeniger + 14], [0, 1], {...clamp, easing: EASE_OUT});
	const x24 = barX(2) + BARS.barWidth / 2 + BARS.depth / 2;
	const x25 = barX(3) + BARS.barWidth / 2 + BARS.depth / 2;
	const y24 = barTopY(HESSEN_VERLAUF[2024]) - BARS.valueSize - 40;
	const y25 = barTopY(HESSEN_VERLAUF[2025]) - BARS.valueSize - 40;
	const yRef = barTopY(HESSEN_VERLAUF[2022]);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ClinicBg seed="kl-verlauf" />
			<StudioFloor top={1050} height={300} glow={0.8} />
			<SceneTag text="VERLAUF 2022–2025" color={KAT_COLOR.historisch} icon="clock" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="historisch" text="HISTORISCHER VERGLEICH · ZAHLEN LAUT DAK" />
			</In>
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 414, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 6px 18px rgba(0,0,0,0.9)'}}>HESSEN · 10–19 JAHRE · STATIONÄRE FÄLLE</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.72)}}>gleiche Skala für alle Jahre · Achse beginnt bei 0</span>
			</In>
			<div style={{position: 'absolute', left: BARS.left, top: BARS.top}}>
				<CompareBars3D items={items} max={BARS.max} height={BARS.height} barWidth={BARS.barWidth} gap={BARS.gap} depth={BARS.depth} suffix="" ticks={[0, 200, 400, 600]} valueSize={BARS.valueSize} labelSize={32} grow={16} ghostFrom={0} floor />
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				{ref > 0 ? (
					<g opacity={ref}>
						<line x1={barX(0) + BARS.barWidth + BARS.depth + 6} x2={barX(0) + BARS.barWidth + BARS.depth + 6 + (barX(3) - 14 - (barX(0) + BARS.barWidth + BARS.depth + 6)) * ref} y1={yRef} y2={yRef} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="12 9" />
						<path d={`M${barX(3) - 30},${yRef - 10} L${barX(3) - 14},${yRef} L${barX(3) - 30},${yRef + 10}`} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={ref > 0.95 ? 1 : 0} />
						<text x={barX(1) + 20} y={yRef - 12} fontFamily={FONTS.heading} fontWeight={900} fontSize={22} fill="#FFFFFF">
							NIVEAU 2022
						</text>
					</g>
				) : null}
				{arrow > 0 ? (
					<g opacity={arrow}>
						<path d={`M${x24},${y24} Q${(x24 + x25) / 2},${Math.min(y24, y25) - 34} ${x25},${y25 - 6}`} fill="none" stroke={KC.amber} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
						{arrow > 0.9 ? <path d={`M${x25 - 14},${y25 - 22} L${x25},${y25 - 4} L${x25 + 16},${y25 - 20}`} fill="none" stroke={KC.amber} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</g>
				) : null}
			</svg>
			<In at={atProz} dy={16} style={{left: 500, width: 440, top: 494, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 16, background: 'rgba(30,16,4,0.94)', border: `3px solid ${KC.amber}`}}>
					<Up size={32} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: KC.amber, whiteSpace: 'nowrap'}}>{plusProzent(KENNZAHLEN.prozentVorjahr)}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, lineHeight: 1.1, color: withAlpha('#FFFFFF', 0.85), marginLeft: 4}}>
						2024 → 2025
						<br />
						eigene Rechnung
					</span>
				</div>
			</In>
			<In at={at2022} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1196, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<Panel color="#FFFFFF" style={{padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 12}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>2025 WEITER UNTER 2022</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{`${de(HESSEN_VERLAUF[2025])} < ${de(HESSEN_VERLAUF[2022])}`}</span>
				</Panel>
			</In>
			<SmallNote text="Laut DAK zuvor drei Jahre in Folge gesunken" top={1258} size={20} color={withAlpha('#FFFFFF', interpolate(frame, [atWeniger, atWeniger + 8], [0, 0.78], clamp))} />
			<Sfx name="click" at={1} volume={0.3} />
			<Sfx name="click" at={4} volume={0.3} />
			<Sfx name="click" at={7} volume={0.3} />
			<Sfx name="softImpact" at={10} volume={0.4} />
			<Sfx name="pop" at={atProz} volume={0.45} />
			<Sfx name="tick" at={atWeniger} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Demografie-Studio 15–19 */

const STUDIO = {floorTop: 900, base: 1150, colHeight: 380, max: 300} as const;

const ColumnLabel: React.FC<{title: string; sub: string; on?: number; color?: string}> = ({title, sub, on = 1, color = COLORS.text}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color, whiteSpace: 'nowrap'}}>{title}</span>
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.75), whiteSpace: 'nowrap'}}>{sub}</span>
	</div>
);

export const DemografieScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const at1519 = Math.max(4, wordFrame(cues, '15-', 40) - 4);
	const atJungen = Math.max(at1519 + 6, wordFrame(cues, 'Jungen', 80) - 4);
	const at18 = Math.max(atJungen + 6, wordFrame(cues, '18', 120) - 4);
	const at273 = Math.max(at18 + 6, wordFrame(cues, '273', 160) - 2);
	const J = HESSEN_GRUPPEN.jungen1519;
	const M = HESSEN_GRUPPEN.maedchen1519;
	const grow = interpolate(frame, [2, 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const riseJ = interpolate(frame, [atJungen, atJungen + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const riseM = interpolate(frame, [atJungen + 6, atJungen + 24], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const nJ = Math.round(J.v2024 + (J.v2025 - J.v2024) * riseJ);
	const nM = Math.round(M.v2024 + (M.v2025 - M.v2024) * riseM);
	const hl = interpolate(frame, [atJungen, atJungen + 8], [0, 1], clamp);
	const colH = (v: number) => (v / STUDIO.max) * STUDIO.colHeight;
	const colW = 170;
	const xJ = 200;
	const xM = 620;
	const valueTop = (v: number) => STUDIO.base - colH(v) - 46 - 70;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ClinicBg seed="kl-demo" />
			<StudioFloor top={STUDIO.floorTop} height={460} />
			<SceneTag text="ALTER & GESCHLECHT" color={KC.med} icon="users" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="amtlich" text="AMTLICHE STATISTIK · HESSEN · 2024 → 2025" />
			</In>
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 412, display: 'flex', justifyContent: 'center', gap: 12}}>
				{[
					{t: '10–14 JAHRE', on: 0.4},
					{t: '15–19 JAHRE', on: interpolate(frame, [at1519, at1519 + 6], [0.4, 1], clamp)},
				].map((p) => (
					<div key={p.t} style={{padding: '6px 18px', borderRadius: 16, background: withAlpha(KC.petrol, 0.08 + 0.22 * p.on), border: `2.5px solid ${withAlpha(KC.petrol, p.on)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: withAlpha('#FFFFFF', 0.45 + 0.55 * p.on)}}>
						{p.t}
					</div>
				))}
			</In>
			<In at={at18} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 480, display: 'flex', justifyContent: 'center'}}>
				<Panel color={KAT_COLOR.rechnerisch} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 20px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: COLORS.text, whiteSpace: 'nowrap'}}>
						{`${KENNZAHLEN.jungen1519AnteilZuwachs.teil} VON ${KENNZAHLEN.jungen1519AnteilZuwachs.ganz}`}
					</span>
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, lineHeight: 1.2, color: withAlpha('#FFFFFF', 0.88), whiteSpace: 'nowrap'}}>zusätzlichen Fällen im Vergleich</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, lineHeight: 1.2, color: withAlpha('#FFFFFF', 0.88), whiteSpace: 'nowrap'}}>zu 2024: Jungen 15–19</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 16, letterSpacing: 1, color: KAT_COLOR.rechnerisch}}>EIGENE RECHNUNG</span>
					</div>
				</Panel>
			</In>
			{/* Werte über den Säulen */}
			<div style={{position: 'absolute', left: xJ - 30, width: colW + 106, top: valueTop(nJ), display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: grow}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: COLORS.text, fontVariantNumeric: 'tabular-nums', textShadow: '0 6px 18px rgba(0,0,0,0.9)'}}>{de(nJ)}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: KC.amber, opacity: interpolate(frame, [at18, at18 + 8], [0, 1], clamp)}}>{plusProzent(KENNZAHLEN.gruppe.jungen1519.prozent)}</span>
			</div>
			<div style={{position: 'absolute', left: xM - 30, width: colW + 106, top: valueTop(nM), display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: grow}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: COLORS.text, fontVariantNumeric: 'tabular-nums', textShadow: '0 6px 18px rgba(0,0,0,0.9)'}}>{de(nM)}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: KC.amber, opacity: interpolate(frame, [atJungen + 20, atJungen + 28], [0, 1], clamp)}}>{plusProzent(KENNZAHLEN.gruppe.maedchen1519.prozent)}</span>
			</div>
			<div style={{position: 'absolute', left: xJ, top: STUDIO.base - STUDIO.colHeight - 46}}>
				<StackColumn base={J.v2024} plus={J.v2025 - J.v2024} max={STUDIO.max} height={STUDIO.colHeight} width={colW} grow={grow} rise={riseJ} highlight={hl} />
			</div>
			<div style={{position: 'absolute', left: xM, top: STUDIO.base - STUDIO.colHeight - 46}}>
				<StackColumn base={M.v2024} plus={M.v2025 - M.v2024} max={STUDIO.max} height={STUDIO.colHeight} width={colW} grow={grow} rise={riseM} />
			</div>
			<div style={{position: 'absolute', left: xJ - 40, width: colW + 120, top: STUDIO.base + 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<PersonMark size={34} color={KC.neutral} />
				<ColumnLabel title="JUNGEN 15–19" sub={`2024: ${J.v2024} → 2025: ${J.v2025}`} color={hl > 0.5 ? KC.amber : COLORS.text} />
			</div>
			<div style={{position: 'absolute', left: xM - 40, width: colW + 120, top: STUDIO.base + 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
				<PersonMark size={34} color={KC.neutral} />
				<ColumnLabel title="MÄDCHEN 15–19" sub={`2024: ${M.v2024} → 2025: ${M.v2025}`} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 600, display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center'}}>
				<div style={{width: 22, height: 22, borderRadius: 4, background: KC.petrol}} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: withAlpha('#FFFFFF', 0.8)}}>Fälle 2024</span>
				<div style={{width: 22, height: 22, borderRadius: 4, background: KC.amber}} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: withAlpha('#FFFFFF', 0.8)}}>Zuwachs 2025</span>
			</div>
			<Sfx name="click" at={at1519} volume={0.35} />
			<Sfx name="pop" at={atJungen} volume={0.45} />
			<Sfx name="pop" at={at18} volume={0.4} />
			<Sfx name="softImpact" at={at273} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: 10–14 Jahre + 2×2-Tabelle */

export const JuengereScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const at1014 = Math.max(2, wordFrame(cues, '10-', 4) - 3);
	const atUm = Math.max(at1014 + 6, wordFrame(cues, 'umgekehrt', 50) - 4);
	const at60 = Math.max(atUm + 6, wordFrame(cues, '60', 80) - 3);
	const at29 = Math.max(at60 + 8, wordFrame(cues, '29', 120) - 3);
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const M = HESSEN_GRUPPEN.maedchen1014;
	const J = HESSEN_GRUPPEN.jungen1014;
	const colMax = STUDIO.max;
	const colH = STUDIO.colHeight;
	const colW = 150;
	const riseM = interpolate(frame, [at60 - 4, at60 + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const riseJ = interpolate(frame, [at29 - 4, at29 + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const base = 1130;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ClinicBg seed="kl-jung" />
			<StudioFloor top={900} height={460} glow={0.7} />
			<SceneTag text="10- BIS 14-JÄHRIGE" color={KC.med} icon="users" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="amtlich" text="AMTLICHE STATISTIK · HESSEN · STATIONÄRE FÄLLE 2025" size={19} />
			</In>
			<div style={{position: 'absolute', left: 90, top: 414}}>
				<GroupTable
					width={900}
					scale={0.92}
					total={KENNZAHLEN.gesamt2025}
					activeRow={frame >= at1014 ? '1014' : null}
					cells={[
						{key: 'jungen1519', on: 1},
						{key: 'maedchen1519', on: 1},
						{key: 'maedchen1014', on: on(at60)},
						{key: 'jungen1014', on: on(at29)},
					]}
				/>
			</div>
			<In at={atUm} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 812, display: 'flex', justifyContent: 'center'}}>
				<Panel color={KC.med} style={{padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 10}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>⇄ UMGEKEHRT:</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, color: withAlpha('#FFFFFF', 0.86)}}>bei 10–14 mehr Fälle bei Mädchen</span>
				</Panel>
			</In>
			{[
				{x: 250, g: M, rise: riseM, at: at60, title: 'MÄDCHEN 10–14'},
				{x: 680, g: J, rise: riseJ, at: at29, title: 'JUNGEN 10–14'},
			].map((c) => {
				const h = (c.g.v2025 / colMax) * colH * c.rise;
				return (
					<React.Fragment key={c.title}>
						<div style={{position: 'absolute', left: c.x - 30, width: colW + 86, top: base - h - 46 - 76, display: 'flex', justifyContent: 'center', opacity: Math.min(1, c.rise * 2)}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 60, color: COLORS.text, textShadow: '0 6px 18px rgba(0,0,0,0.9)'}}>{c.g.v2025}</span>
						</div>
						<div style={{position: 'absolute', left: c.x, top: base - colH - 46}}>
							<StackColumn base={c.g.v2025} plus={0} max={colMax} height={colH} width={colW} depth={46} grow={c.rise} rise={0} color={KC.petrol} />
						</div>
						<div style={{position: 'absolute', left: c.x - 40, width: colW + 110, top: base + 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
							<PersonMark size={30} />
							<ColumnLabel title={c.title} sub="Stationäre Fälle 2025" />
						</div>
					</React.Fragment>
				);
			})}
			<SmallNote text="Gleiche Skala wie 15–19 · absolute Fallzahlen, keine Risikoraten · Fälle ≠ Personen" top={1262} size={19} />
			<Sfx name="click" at={at1014} volume={0.35} />
			<Sfx name="pop" at={atUm} volume={0.4} />
			<Sfx name="click" at={at60} volume={0.45} />
			<Sfx name="click" at={at29} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Hessen → Deutschland */

const [FX, FY] = germanyGeo().project(FRANKFURT_LL);
const DE_ANCHOR: [number, number] = [540, 720];
const CAM_HESSEN: PlaneCamera = {x: FX, y: FY - 30, zoom: 1.05, tilt: 44, rotate: -4};
const CAM_DE: PlaneCamera = {x: 500, y: 640, zoom: 0.56, tilt: 42, rotate: -2};

export const CompareModule: React.FC<{title: string; pct: string; n: string; color: string; on: number; highlight?: number}> = ({title, pct, n, color, on, highlight = 0}) => (
	<div style={{width: 400, padding: '14px 18px', borderRadius: 22, background: KC.panel, border: `${2.5 + highlight * 1.5}px solid ${withAlpha(color, 0.6 + 0.4 * highlight)}`, boxShadow: `0 18px 44px rgba(0,0,0,0.5), 0 0 ${30 * highlight}px ${withAlpha(color, 0.35)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: Math.min(1, on * 1.5), translate: `0 ${(1 - on) * 30}px`}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 2, color}}>{title}</span>
		<div style={{display: 'flex', alignItems: 'center', gap: 4}}>
			<Up size={36} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 62, color: KC.amber, fontVariantNumeric: 'tabular-nums'}}>{pct}</span>
		</div>
		<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>{n}</span>
	</div>
);

export const DeutschlandScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d2 = cue(cues, 'd2', 160);
	const atBund = Math.max(14, wordFrame(cues, 'Bundesweit', 4) - 2);
	const at9438 = Math.max(atBund + 8, wordFrame(cues, '9.438', 40) - 3);
	const atPlus = Math.max(at9438 + 6, wordFrame(cues, 'plus', 80) - 3);
	const atStaerker = Math.max(d2.from, wordFrame(cues, 'stärker', d2.from + 40) - 4);
	const zoomStart = Math.max(16, atBund);
	const cam = interpolateCamera(frame, [{frame: 0, cam: CAM_HESSEN}, {frame: zoomStart, cam: CAM_HESSEN}, {frame: zoomStart + 34, cam: CAM_DE}, {frame: durationInFrames + 10, cam: {...CAM_DE, zoom: CAM_DE.zoom * 1.04}}], EASE_IN_OUT);
	const on = (a: number) => interpolate(frame, [a, a + 10], [0, 1], clamp);
	const markers: PlaneBillboard[] = [{key: 'ffm', x: FX, y: FY, z: 6, node: <CityPin name="FRANKFURT" color="#FFFFFF" on={interpolate(frame, [0, 6, zoomStart + 10, zoomStart + 24], [1, 1, 1, 0], clamp)} size={0.9} stem={46} />}];
	const hl = on(atStaerker);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 125% 85% at 50% 46%, #1D5C7A 0%, #133863 50%, #0E2347 100%)'}} />
			<Stars seed="kl-de" n={30} height={380} />
			<GermanyPlane camera={cam} anchor={DE_ANCHOR} markers={markers} glow={1} stateBorders={0.32} overlay={<HessenOverlay hessen={1} frankfurt={1} pulse={0.6 + 0.4 * hl} />} />
			{/* Aufhellung nur in dieser Szene: GermanyPlane (fertige Folge #07, unverändert) füllt den Hintergrund mit #070B22 – Dunkelprüfung ≤ 85 % */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 80% at 50% 45%, rgba(46,120,150,0.4) 0%, rgba(30,74,122,0.34) 60%, rgba(22,50,96,0.3) 100%)', mixBlendMode: 'screen'}} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,10,24,0.66) 0%, rgba(4,10,24,0.14) 22%, rgba(4,10,24,0.02) 42%, rgba(4,10,24,0.16) 60%, rgba(4,10,24,0.4) 100%)'}} />
			<SceneTag text="HESSEN & DEUTSCHLAND" color={KC.petrol} icon="pin" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="amtlich" text="AMTLICHE STATISTIK · 10–19 JAHRE · LAUT DAK" />
			</In>
			<In at={atBund} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 414, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: COLORS.text, textShadow: '0 6px 18px rgba(0,0,0,0.95)'}}>VERÄNDERUNG 2024 → 2025</span>
			</In>
			<div style={{position: 'absolute', left: 64, width: 866, top: 900, display: 'flex', justifyContent: 'space-between'}}>
				<CompareModule title="HESSEN" pct={plusProzent(KENNZAHLEN.prozentVorjahr)} n={`${de(KENNZAHLEN.gesamt2025)} Fälle 2025`} color={KC.petrol} on={on(0)} highlight={hl} />
				<CompareModule title="DEUTSCHLAND" pct={frame >= atPlus ? plusProzent(KENNZAHLEN.bundProzent) : '…'} n={frame >= at9438 - 2 ? `${de(BUND.gesamt.v2025)} Fälle 2025` : '… Fälle 2025'} color={KC.med} on={on(atBund + 4)} />
			</div>
			<In at={atStaerker + 4} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1124, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
				<KatChip kind="rechnerisch" text={`ABSTAND: ${de(ABSTAND_PP, 1)} PROZENTPUNKTE · EIGENE RECHNUNG`} size={19} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: withAlpha('#FFFFFF', 0.78), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>keine Rangliste der Länder · Fälle nach Wohnort</span>
			</In>
			<Illu text="KARTE: NATURAL EARTH · SCHEMATISCH" top={1244} />
			<Sfx name="blip" at={2} volume={0.4} />
			<Sfx name="whoosh" at={zoomStart} volume={0.4} />
			<Sfx name="softImpact" at={at9438} volume={0.45} />
			<Sfx name="pop" at={atPlus} volume={0.4} />
			<Sfx name="click" at={atStaerker} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Schulwelt ↔ Klinikwelt (Methodik) */

const MINI_CAM: WorldCam = {x: 0, y: 44, z: -175, pitch: 9, yaw: 0, f: 430, cx: 209, cy: 190};

const MethodRow: React.FC<{text: string; on: number; color: string}> = ({text, on, color}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 8, opacity: 0.3 + 0.7 * on, translate: `${(1 - on) * 8}px 0`}}>
		<div style={{width: 10, height: 10, borderRadius: 5, background: color, flexShrink: 0}} />
		<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, lineHeight: 1.2, color: COLORS.text}}>{text}</span>
	</div>
);

export const MethodikScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k2 = cue(cues, 'k2', 64);
	const k3 = cue(cues, 'k3', 176);
	const k4 = cue(cues, 'k4', 306);
	const atWid = Math.max(2, wordFrame(cues, 'widerspricht', 6) - 4);
	const atBefragt = Math.max(atWid + 6, wordFrame(cues, 'befragt', k2.from + 2) - 3);
	const at1518 = Math.max(atBefragt + 4, wordFrame(cues, '15-', k2.from + 20) - 3);
	const atSchulen = Math.max(at1518 + 4, wordFrame(cues, 'Schulen', k2.from + 60) - 3);
	const atKonsum = Math.max(atSchulen + 4, wordFrame(cues, 'Konsum', k2.from + 90) - 3);
	const atKlinik = Math.max(atKonsum + 4, wordFrame(cues, 'Klinikstatistik', k3.from + 6) - 3);
	const atKh = Math.max(atKlinik + 4, wordFrame(cues, 'Krankenhausfälle', k3.from + 40) - 3);
	const atBreit = Math.max(atKh + 4, wordFrame(cues, 'breiteren', k3.from + 70) - 3);
	const atGanz = Math.max(atBreit + 4, wordFrame(cues, 'ganz', k3.from + 100) - 3);
	const atUrs = Math.max(k4.from, wordFrame(cues, 'Ursachen', k4.from + 14) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const leftAct = interpolate(frame, [atBefragt - 4, atBefragt + 6, atKlinik - 4, atKlinik + 6], [0.6, 1, 1, 0.6], clamp);
	const rightAct = interpolate(frame, [atKlinik - 4, atKlinik + 6], [0.6, 1], clamp);
	const mini = interpolateWorldCam(frame, [{frame: 0, cam: MINI_CAM}, {frame: durationInFrames, cam: {...MINI_CAM, x: 26, yaw: -6, z: -160}}], EASE_IN_OUT);
	const col = (left: number, act: number, children: React.ReactNode) => (
		<div style={{position: 'absolute', left, top: 486, width: 418, display: 'flex', flexDirection: 'column', gap: 12, opacity: 0.55 + 0.45 * act}}>{children}</div>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ClinicBg seed="kl-meth" />
			<SceneTag text="ZWEI DATENQUELLEN" color={KAT_COLOR.befund} icon="info" />
			<In at={atWid} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 366, display: 'flex', justifyContent: 'center'}}>
				<Panel color="#FFFFFF" style={{padding: '8px 18px', textAlign: 'center'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: COLORS.text, whiteSpace: 'nowrap'}}>UNTERSCHIEDLICHE DATEN –</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.1, color: KC.petrol, whiteSpace: 'nowrap'}}>KEIN AUTOMATISCHER WIDERSPRUCH</div>
				</Panel>
			</In>
			{col(
				64,
				leftAct,
				<>
					<div style={{height: 300, borderRadius: 20, overflow: 'hidden', position: 'relative', background: 'linear-gradient(#10264A, #0A1830)', border: `2.5px solid ${withAlpha(KAT_COLOR.befund, 0.7)}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center'}}>
						<Stars seed="kl-sch" n={14} height={120} />
						<div style={{marginBottom: 18}}>
							<SchoolBuilding width={360} lit={0.7} />
						</div>
						<div style={{position: 'absolute', right: 14, top: 14, rotate: '-6deg'}}>
							<SurveyTablet width={120} progress={interpolate(frame, [atBefragt, atKonsum + 10], [0.2, 1], clamp)} />
						</div>
					</div>
					<Panel color={KAT_COLOR.befund} style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: KAT_COLOR.befund, whiteSpace: 'nowrap'}}>{`${MOSYD.name} – ${MOSYD.ort}`}</span>
						<MethodRow text={MOSYD.alter} on={on(at1518)} color={KAT_COLOR.befund} />
						<MethodRow text={MOSYD.art} on={on(atSchulen)} color={KAT_COLOR.befund} />
						<MethodRow text={MOSYD.messung} on={on(atKonsum)} color={KAT_COLOR.befund} />
						<MethodRow text={MOSYD.zeitraum} on={on(atKonsum + 8)} color={KAT_COLOR.befund} />
					</Panel>
				</>,
			)}
			<div style={{position: 'absolute', left: 482, top: 590, width: 30, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>≠</span>
			</div>
			{col(
				512,
				rightAct,
				<>
					<div style={{height: 300, borderRadius: 20, overflow: 'hidden', position: 'relative', border: `2.5px solid ${withAlpha(KC.med, 0.7)}`}}>
						<Klinikwelt camera={mini} t={frame} width={418} height={300} glow={0.8} skyline={0.6} />
					</div>
					<Panel color={KC.med} style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: KC.med, whiteSpace: 'nowrap'}}>{`${KLINIK.name} – ${KLINIK.ort}`}</span>
						<MethodRow text={KLINIK.alter} on={on(atBreit)} color={KC.med} />
						<MethodRow text={KLINIK.art} on={on(atKlinik + 6)} color={KC.med} />
						<MethodRow text={KLINIK.messung} on={on(atKh)} color={KC.med} />
						<MethodRow text={KLINIK.zeitraum} on={on(atGanz)} color={KC.med} />
					</Panel>
				</>,
			)}
			<In at={atGanz + 4} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1100, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.85), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>Frankfurter Kliniktrend 2025 nicht separat belegt</span>
			</In>
			<In at={atUrs} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1150, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="offen" text="URSACHEN DES ANSTIEGS: NICHT ABSCHLIESSEND GEKLÄRT" size={21} />
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG" top={1244} />
			<Sfx name="stamp" at={atWid} volume={0.35} />
			<Sfx name="click" at={atBefragt} volume={0.35} />
			<Sfx name="click" at={atSchulen} volume={0.3} />
			<Sfx name="whoosh" at={atKlinik - 2} volume={0.3} />
			<Sfx name="click" at={atKh} volume={0.3} />
			<Sfx name="click" at={atGanz} volume={0.3} />
			<Sfx name="pop" at={atUrs} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: HaLT im Nordend */

const ModuleCard: React.FC<{title: string; text: string; on: number; icon: P2IconName}> = ({title, text, on, icon}) => (
	<div style={{width: 422, minHeight: 168, padding: '12px 16px', borderRadius: 20, background: 'rgba(28,20,14,0.9)', border: `2.5px solid ${withAlpha(KC.warm, 0.45 + 0.45 * on)}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 6, opacity: 0.25 + 0.75 * on, translate: `0 ${(1 - on) * 16}px`}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
			<P2Icon name={icon} size={30} color={KC.warm} stroke={2.6} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, lineHeight: 1.1, color: COLORS.text}}>{title}</span>
		</div>
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, lineHeight: 1.25, color: withAlpha('#FFFFFF', 0.86)}}>{text}</span>
	</div>
);

export const HaltScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const atFfm = Math.max(2, wordFrame(cues, 'Frankfurt', 4) - 3);
	const atBeraet = Math.max(atFfm + 4, wordFrame(cues, 'berät', 20) - 3);
	const atHart = Math.max(atBeraet + 4, wordFrame(cues, 'Hart', 40) - 3);
	const atJug = Math.max(atHart + 4, wordFrame(cues, 'Jugendliche', 70) - 3);
	const atEltern = Math.max(atJug + 4, wordFrame(cues, 'Eltern', 100) - 3);
	const atKlinik = Math.max(atEltern + 4, wordFrame(cues, 'Klinikaufenthalt', 140) - 3);
	const on = (a: number) => interpolate(frame, [a, a + 10], [0, 1], clamp);
	const icons: P2IconName[] = ['plus', 'chat', 'users', 'route'];
	const cueOf = [atKlinik, atBeraet, atEltern, atKlinik + 12];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NordendStreet dolly={10 + frame / 36} pan={0.8} focus={0} warm={1} seed="kl-halt" />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(14,10,8,0.82) 0%, rgba(14,10,8,0.6) 28%, rgba(14,10,8,0.55) 52%, rgba(14,10,8,0.3) 66%, rgba(14,10,8,0.82) 100%)'}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 62%, rgba(255,190,110,0.16) 0%, rgba(255,190,110,0) 70%)'}} />
			<SceneTag text="HILFE IN FRANKFURT" color={KC.warm} icon="users" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="angebot" />
			</In>
			<In at={atFfm} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 414, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '12px 26px', borderRadius: 22, background: 'linear-gradient(160deg, rgba(60,40,20,0.95), rgba(30,20,12,0.95))', border: `3px solid ${KC.warm}`, boxShadow: `0 20px 50px rgba(0,0,0,0.55), 0 0 40px ${withAlpha(KC.warm, 0.25)}`, textAlign: 'center'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1.05, color: COLORS.text, whiteSpace: 'nowrap'}}>
						<span style={{color: KC.warm}}>{HALT.name}</span>
						{` · ${HALT.lang}`}
					</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, color: withAlpha('#FFFFFF', 0.88), opacity: on(atHart)}}>{HALT.traeger}</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.7), opacity: on(atHart + 6)}}>{HALT.ort}</div>
				</div>
			</In>
			<div style={{position: 'absolute', left: 64, width: 866, top: 600, display: 'flex', flexWrap: 'wrap', gap: 22, justifyContent: 'space-between'}}>
				{HALT.module.map((mo, i) => (
					<ModuleCard key={mo.titel} title={mo.titel} text={mo.text} on={on(cueOf[i])} icon={icons[i]} />
				))}
			</div>
			<In at={atJug} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1004, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.85), textShadow: '0 2px 8px rgba(0,0,0,0.95)'}}>für Jugendliche und ihre Familien · Angaben laut Träger</span>
			</In>
			<Illu text="ILLUSTRATION · NORDEND, STILISIERT – KEIN ECHTES GEBÄUDE" top={1244} />
			<Sfx name="chime" at={atFfm} volume={0.35} />
			<Sfx name="pop" at={atBeraet} volume={0.35} />
			<Sfx name="pop" at={atEltern} volume={0.35} />
			<Sfx name="pop" at={atKlinik} volume={0.35} />
			<Sfx name="pop" at={atKlinik + 12} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Prävention 2027 */

export const PraeventionScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const atKamp = Math.max(4, wordFrame(cues, 'Präventionskampagne', 20) - 4);
	const at2027 = Math.max(atKamp + 6, wordFrame(cues, '2027', 60) - 3);
	const card = springIn({frame, fps, delay: 0, damping: 14, stiffness: 140});
	const flip = interpolate(frame, [at2027 - 4, at2027 + 6], [0.35, 1], clamp);
	const rotY = interpolate(frame, [0, durationInFrames], [-16, 10]);
	const sheets = interpolate(frame, [atKamp, atKamp + 40], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ClinicBg seed="kl-prae" warm={0.55} />
			<div style={{position: 'absolute', left: 140, top: 930, opacity: 0.85}}>
				<SchoolBuilding width={800} lit={0.85} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(10,8,14,0.7) 0%, rgba(10,8,14,0.2) 30%, rgba(10,8,14,0.1) 60%, rgba(10,8,14,0.75) 100%)'}} />
			<SceneTag text="PRÄVENTION" color={KAT_COLOR.ankuendigung} icon="megaphone" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 362, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="ankuendigung" />
			</In>
			<div style={{position: 'absolute', left: 260, top: 430}}>
				<CalendarCard3D year={String(KAMPAGNE.jahr)} lines={['PRÄVENTION WIRD FORTGESETZT']} sub={`${KAMPAGNE.traeger}-Kampagne ${KAMPAGNE.name}`} rotY={rotY} rotX={8} on={card} flip={flip} />
			</div>
			<div style={{position: 'absolute', left: 150, top: 900, width: 780, display: 'flex', justifyContent: 'center'}}>
				<ColorSheets width={420} on={sheets} />
			</div>
			<In at={atKamp + 10} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<span style={{padding: '6px 16px', borderRadius: 14, background: 'rgba(10,8,14,0.9)', border: `2px solid ${withAlpha(KAT_COLOR.ankuendigung, 0.6)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.9)}}>{`Zielgruppe laut DAK: ${KAMPAGNE.alter}`}</span>
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG · KEINE ORIGINALPLAKATE" top={1244} />
			<Sfx name="paper" at={2} volume={0.35} />
			<Sfx name="sparkle" at={atKamp} volume={0.3} />
			<Sfx name="pop" at={at2027} volume={0.45} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 10: Schluss-Skyline */

export const SchlussScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const atRisiken = Math.max(20, wordFrame(cues, 'Risiken', 70) - 4);
	const atAuto = Math.max(10, wordFrame(cues, 'automatisch', 40) - 4);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: KLINIK_CAMS.wide}, {frame: durationInFrames + 20, cam: {...KLINIK_CAMS.skyline, z: -660}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Klinikwelt camera={cam} t={frame + 600} glow={0.7} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,10,24,0.82) 0%, rgba(4,10,24,0.55) 30%, rgba(4,10,24,0.25) 48%, rgba(4,10,24,0.1) 62%, rgba(4,10,24,0.8) 100%)'}} />
			<SceneTag text="FAZIT" color={KC.petrol} icon="info" />
			<In at={0} dy={30} style={{left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
				<Extruded text={SCHLUSS.lines[0]} size={84} color="#FFFFFF" side={PETROL_SIDE} depth={8} />
			</In>
			<In at={atAuto} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 530, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, color: withAlpha('#FFFFFF', 0.8)}}>≠</span>
			</In>
			<In at={atRisiken} dy={30} style={{left: LAYOUT.left, width: LAYOUT.width, top: 600, display: 'flex', justifyContent: 'center'}}>
				<Extruded text={SCHLUSS.lines[1]} size={84} color={KC.amber} side={AMBER_SIDE} depth={8} />
			</In>
			<In at={atRisiken + 10} dy={12} style={{left: 100, width: 880, top: 730, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, lineHeight: 1.3, color: withAlpha('#FFFFFF', 0.88), textAlign: 'center', textShadow: '0 2px 10px rgba(0,0,0,0.95)'}}>{SCHLUSS.note}</span>
			</In>
			<Illu text="SYMBOLISCHE DARSTELLUNG · SKYLINE STILISIERT" top={1244} />
			<Sfx name="softImpact" at={2} volume={0.35} />
			<Sfx name="softImpact" at={atRisiken} volume={0.4} />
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
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...KLINIK_CAMS.skyline, z: -660}}, {frame: durationInFrames, cam: {...KLINIK_CAMS.skyline, z: -700, x: -30}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<Klinikwelt camera={cam} t={frame + 800} glow={0.5} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,10,24,0.82) 0%, rgba(4,10,24,0.4) 24%, rgba(4,10,24,${0.3 + 0.3 * dim}) 45%, rgba(4,10,24,${0.35 + 0.3 * dim}) 75%, rgba(4,10,24,0.88) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(6,12,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, lineHeight: 1.12, color: COLORS.text}}>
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
