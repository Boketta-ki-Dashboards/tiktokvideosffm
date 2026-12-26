import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {FrankfurtSkyline} from '../../../components/backgrounds/FrankfurtSkyline';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {type ConferenceCam, conferencePoint, ConferenceRoom} from '../../../formats/frankfurt-erklaert/visuals/ConferenceRoom';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {DE_ORTE, deXY, Type3D} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Lage';
import {NordendStreet} from '../../frankfurt-erklaert-explosion-berger-strasse/visuals/Nordend';
import {CityPin, GermanyPlane, germanyGeo} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {KONFERENZ_COVER_LAYOUT} from '../cover-layout';
import {
	AUFBRUCH,
	AUSTAUSCH,
	BEKANNT,
	BUNDESINITIATIVE,
	FRANKFURT_1212,
	type Kategorie,
	KATEGORIE_LABEL,
	KARTE,
	KONFERENZ,
	NOCH_OFFEN,
	ORGANISATION,
	ORTSGRUPPE,
	PROGRAMM,
	PROGRAMM_OFFEN,
	REPRESSION,
	RUECKBLICK,
	STAEDTE_LABEL,
	STAEDTE_VERLAUF,
	ZEITLEISTE,
	ABSTAND_TAGE,
} from '../data/fakten';
import {DateCard3D, ExchangeOverlay, KF, OrgModule, PersonGrid, PressDoc3D, SiteWindow} from '../visuals/Konferenz';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;

/** Kategorien (Auftrag): eigene, neutrale Farben – keine Ampel, keine Haken für Behörden. */
export const KAT_COLOR: Record<Kategorie, string> = {
	ankuendigung: '#FF9A6B',
	historisch: '#B794F6',
	selbstauskunft: '#7FD6FF',
	behoerde: '#3DDC84',
	offen: '#FFB547',
};
const KAT_ICON: Record<Kategorie, P2IconName> = {ankuendigung: 'megaphone', historisch: 'clock', selbstauskunft: 'chat', behoerde: 'shield', offen: 'info'};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#25) */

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

/** Neutraler Punkt (statt Haken): „genannt/bekannt“ ohne den Anschein einer Genehmigung. */
const Dot: React.FC<{size?: number; color: string}> = ({size = 30, color}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.16), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		<div style={{width: size * 0.34, height: size * 0.34, borderRadius: size, background: color}} />
	</div>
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
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'ILLUSTRATION', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{text}</div>
);

const Panel: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties; dashed?: boolean}> = ({color, children, style, dashed = false}) => (
	<div style={{borderRadius: 22, background: 'linear-gradient(165deg, rgba(26,32,84,0.96) 0%, rgba(12,16,46,0.96) 100%)', border: `3px ${dashed ? 'dashed' : 'solid'} ${withAlpha(color, 0.8)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 26px ${withAlpha(color, 0.18)}, inset 0 1px 0 rgba(255,255,255,0.14)`, ...style}}>{children}</div>
);

const Stamp: React.FC<{text: string; color: string; at: number; top: number; size?: number}> = ({text, color, at, top, size = 28}) => {
	const frame = useCurrentFrame();
	const s = springIn({frame, fps: 30, delay: at, damping: 12, stiffness: 220});
	if (frame < at - 1) return null;
	return (
		<div style={{position: 'absolute', left: 540, top, translate: '-50% 0', rotate: `${-3 + 3 * (1 - s)}deg`, scale: String(1.25 - 0.25 * s), opacity: Math.min(1, s * 1.6), display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 14, border: `4px solid ${color}`, background: 'rgba(8,10,28,0.94)', boxShadow: `0 0 26px ${withAlpha(color, 0.3)}`, whiteSpace: 'nowrap'}}>
			<QMark size={size * 1.1} color={color} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.8, color: '#FFFFFF'}}>{text}</span>
		</div>
	);
};

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker „BUNDESWEITE KONFERENZ“, Schlagzeile „GEN Z TRIFFT SICH / IN FRANKFURT!“,
 * zwei 3D-Kalenderkarten (5. Dezember Konferenz, 12. Dezember Protesttag – beide angekündigt, gestrichelt) vor der nächtlichen Skyline,
 * Plakette „EINE WOCHE VOR DEM 12.12.“, Logo + Account; im PNG zusätzlich die Themenzeile. `morph` blendet die Texte aus und hebt die Skyline an.
 */
export const KonferenzCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = KONFERENZ_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-cover" />
			<div style={{position: 'absolute', left: -150, top: 230 - 60 * m, scale: String(1 + 0.12 * m), opacity: 0.85}}>
				<FrankfurtSkyline width={1380} litRatio={0.5} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1040, height: 900, background: 'linear-gradient(rgba(6,8,24,0) 0%, #0A0C24 22%, #070A1E 100%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,${0.45 * text}) 0%, rgba(6,8,24,${0.15 * text}) 14%, rgba(6,8,24,${0.72 * text}) 25%, rgba(6,8,24,${0.78 * text}) 44%, rgba(6,8,24,${0.3 * text}) 54%, rgba(6,8,24,${0.55 * text}) 64%, rgba(6,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.2, letterSpacing: 2, color: KF.frankfurt, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.06, letterSpacing: -1, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.big[0]}</span>
					<span style={{color: YELLOW, whiteSpace: 'nowrap'}}>{COVER.big[1]}</span>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.cardsTop, height: L.cardsBottom - L.cardsTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
					<div style={{rotate: '-5deg'}}>
						<DateCard3D width={L.cardWidth} weekday="SAMSTAG" day={KONFERENZ.tag} month={KONFERENZ.monat} accent={RED} lines={[{text: 'KONFERENZ', color: '#141A44'}]} ry={14} rx={8} future glow={0.4} />
					</div>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: YELLOW, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{`${ABSTAND_TAGE} TAGE`}</span>
						<svg width={70} height={20} viewBox="0 0 70 20">
							<path d="M2 10 H62 M52 2 L64 10 L52 18" fill="none" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</div>
					<div style={{rotate: '5deg'}}>
						<DateCard3D width={L.cardWidth} weekday="SAMSTAG" day={12} month="DEZEMBER" accent="#5B6BD6" lines={[{text: 'PROTESTTAG', color: '#141A44'}]} ry={-14} rx={8} future />
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KAT_COLOR.ankuendigung}`}}>
						<P2Icon name="megaphone" size={30} color={KAT_COLOR.ankuendigung} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 0.5, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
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
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Einstieg – Skyline → Bockenheim + Kalenderkarte */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k1 = cue(cues, 'k1', 39);
	const morphAt = k1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 14], [0, 1], clamp);
	const meta = interpolate(frame, [k1.from - 10, k1.from], [1, 0], clamp);
	const after = frame >= morphAt + 8;
	const atMorgen = Math.max(morphAt + 10, wordFrame(cues, 'morgen', k1.from + 40) - 6);
	const atBund = Math.max(atMorgen + 6, wordFrame(cues, 'bundesweite', k1.from + 54) - 4);
	const atBock = Math.max(atBund + 8, wordFrame(cues, 'Frankfurt-Bockenheim', k1.from + 84) - 4);
	// Skyline → Gründerzeitstraße (symbolisch, Bockenheim): Straße ab „bundesweite“, Kamera fährt langsam hinein
	const street = interpolate(frame, [atBund, atBock + 6], [0, 1], {...clamp, easing: EASE_OUT});
	const dolly = interpolate(frame, [atBund, durationInFrames + 10], [0, 17], {...clamp, easing: EASE_IN_OUT});
	const pan = interpolate(frame, [atBund, durationInFrames + 10], [0, -0.8], {...clamp, easing: EASE_IN_OUT});
	const card = springIn({frame, fps: 30, delay: atMorgen, damping: 13, stiffness: 160});
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<NightBg seed="kf-e" />
					<div style={{position: 'absolute', left: -150, top: 170 - 40 * street, scale: String(1.12 + 0.1 * street), opacity: 0.85 * (1 - 0.65 * street), translate: `${-30 * interpolate(frame, [0, durationInFrames], [0, 1], clamp)}px 0`}}>
						<FrankfurtSkyline width={1380} litRatio={0.5} />
					</div>
					<AbsoluteFill style={{opacity: street}}>
						<NordendStreet dolly={dolly} pan={pan} focus={0} warm={0.7} seed="bockenheim" />
					</AbsoluteFill>
					<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.85) 0%, rgba(6,8,24,0.35) 30%, rgba(6,8,24,0.2) 46%, rgba(6,8,24,0.25) 62%, rgba(6,8,24,0.85) 100%)'}} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 16 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 10, morphAt + 16], [1, 0], clamp) : 1}}>
					<KonferenzCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="ANGEKÜNDIGT · 05.12." color={KAT_COLOR.ankuendigung} icon="megaphone" />
					<In at={morphAt + 8} dy={20} style={{left: 0, width: 1080, top: 376, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${YELLOW}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: YELLOW, letterSpacing: 1}}>GEN Z REGELT</span>
						</div>
					</In>
					<In at={atBund} dy={26} style={{left: 0, width: 1080, top: 452, display: 'flex', justifyContent: 'center'}}>
						<Type3D lines={['BUNDESWEITE KONFERENZ']} size={66} color="#FFFFFF" side="#2A3570" depth={10} rx={8} ry={-5} />
					</In>
					{frame >= atMorgen - 1 ? (
						<div style={{position: 'absolute', left: 540, top: 560, translate: `-50% ${(1 - card) * -260}px`, rotate: `${(1 - card) * -18}deg`, opacity: Math.min(1, card * 1.8)}}>
							<div style={{position: 'absolute', left: -60, top: -26, zIndex: 2, padding: '6px 18px', borderRadius: 12, background: RED, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: '#FFFFFF', rotate: '-6deg', boxShadow: '0 10px 26px rgba(0,0,0,0.5)'}}>MORGEN</div>
							<DateCard3D width={330} weekday={KONFERENZ.wochentag} day={KONFERENZ.tag} month={KONFERENZ.monat} accent={RED} lines={[{text: 'BUNDESWEITE KONFERENZ'}, {text: KONFERENZ.dauer.toUpperCase(), color: '#5B6390', size: 20}]} ry={-10 + 4 * Math.sin(frame / 30)} rx={10} future glow={0.35} />
						</div>
					) : null}
					<In at={atBock} dy={20} style={{left: 0, width: 1080, top: 980, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px', borderRadius: 18, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KF.frankfurt}`, boxShadow: `0 0 26px ${withAlpha(KF.frankfurt, 0.35)}`}}>
							<P2Icon name="pin" size={36} color={KF.frankfurt} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text, whiteSpace: 'nowrap'}}>{KONFERENZ.ort.toUpperCase()}</span>
						</div>
					</In>
					<In at={atBock + 8} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1054, display: 'flex', justifyContent: 'center'}}>
						<KatChip kind="ankuendigung" size={22} />
					</In>
					{frame >= atBund ? <Illu text="ILLUSTRATION · SYMBOLISCHE GRÜNDERZEITSTRASSE" top={1112} left={LAYOUT.left + 200} /> : null}
					<Sfx name="whoosh" at={morphAt + 2} volume={0.35} />
					<Sfx name="paper" at={atMorgen} volume={0.4} />
					<Sfx name="pop" at={atBund} volume={0.35} />
					<Sfx name="blip" at={atBock} volume={0.4} />
				</>
			) : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Deutschlandkarte – bundesweiter Austausch, eine Woche vor dem 12.12. */

const [FX, FY] = deXY(DE_ORTE.frankfurt);
const DE_ANCHOR: [number, number] = [540, 800];
const DE_WIDE: PlaneCamera = {x: 500, y: 650, zoom: 0.6, tilt: 42, rotate: -3};
const DE_NEAR: PlaneCamera = {x: (500 + FX) / 2, y: (650 + FY) / 2, zoom: 0.7, tilt: 46, rotate: -6};

const DateChip: React.FC<{date: string; label: string; color: string; on: number; dashed?: boolean}> = ({date, label, color, on, dashed = true}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '10px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.94)', border: `3px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: on, scale: String(0.8 + 0.2 * on)}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: COLORS.text, whiteSpace: 'nowrap'}}>{date}</span>
		<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color, whiteSpace: 'nowrap'}}>{label}</span>
	</div>
);

export const KarteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const k2 = cue(cues, 'k2', 0);
	const atWoche = Math.max(6, wordFrame(cues, 'Woche', k2.from + 10) - 4);
	const atProt = Math.max(atWoche + 6, wordFrame(cues, 'Protesttag', k2.from + 45) - 4);
	const at12 = Math.max(atProt + 4, wordFrame(cues, '12', k2.from + 69) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const cam = interpolateCamera(frame, [{frame: 0, cam: DE_WIDE}, {frame: durationInFrames + 8, cam: DE_NEAR}], EASE_IN_OUT);
	const draw = interpolate(frame, [0, 40], [0, 1], {...clamp, easing: EASE_OUT});
	const markers: PlaneBillboard[] = [{key: 'ff', x: FX, y: FY, z: 6, node: <CityPin name="FRANKFURT" sub="KONFERENZ · 05.12." color={YELLOW} on={on(0)} size={0.95} stem={60} />}];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 45%, #252A70 0%, #111444 52%, #060920 100%)'}} />
			<Stars seed="kf-de" n={34} height={420} />
			<GermanyPlane camera={cam} anchor={DE_ANCHOR} markers={markers} glow={1} stateBorders={0.28} overlay={<ExchangeOverlay draw={draw} frankfurt={on(0)} />} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.2) 24%, rgba(6,8,24,0.05) 45%, rgba(6,8,24,0.35) 70%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text="BUNDESWEIT · ANGEKÜNDIGT" color={KAT_COLOR.ankuendigung} icon="users" />
			<In at={0} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 372, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KF.frankfurt}`}}>
					<P2Icon name="route" size={34} color={KF.frankfurt} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>BUNDESWEITER AUSTAUSCH ANGEKÜNDIGT</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1040, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
				<DateChip date="SA 05.12." label="KONFERENZ" color={KAT_COLOR.ankuendigung} on={on(2)} />
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on(atWoche)}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: YELLOW, whiteSpace: 'nowrap'}}>1 WOCHE</span>
					<svg width={120} height={24} viewBox="0 0 120 24">
						<path d={`M4 12 H${4 + 104 * on(atWoche)}`} stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />
						{on(atWoche) > 0.9 ? <path d="M100 3 L114 12 L100 21" fill="none" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</svg>
				</div>
				<DateChip date="SA 12.12." label="PROTESTTAG" color={KAT_COLOR.ankuendigung} on={on(atProt)} />
			</div>
			<In at={at12} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1180, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="ankuendigung" text="BEIDES ANGEKÜNDIGT – NOCH NICHT GESCHEHEN" size={20} />
			</In>
			<SmallNote text="Linien symbolisch – keine Reisewege, keine Gruppen" top={1236} />
			<Sfx name="whoosh" at={0} volume={0.3} />
			<Sfx name="blip" at={4} volume={0.4} />
			<Sfx name="tick" at={atWoche} volume={0.4} />
			<Sfx name="click" at={atProt} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Konferenz-Welt (SYMBOLISCHE DARSTELLUNG) */

const PROG_COLORS = [KF.frankfurt, KF.amber, KF.violet, KF.green] as const;
const PROG_ICONS: P2IconName[] = ['users', 'chat', 'clock', 'route'];
const CARD_POS = [
	{x: 64, y: 382},
	{x: 540, y: 382},
	{x: 64, y: 492},
	{x: 540, y: 492},
] as const;
const CARD_W = 390;

export const KonferenzScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const p1 = cue(cues, 'p1', 0);
	const p2 = cue(cues, 'p2', 172);
	const p3 = cue(cues, 'p3', 295);
	const atWork = Math.max(4, wordFrame(cues, 'Workshops', p1.from + 50) - 4);
	const atDisk = Math.max(atWork + 6, wordFrame(cues, 'Diskussionen', p1.from + 68) - 4);
	const atBish = Math.max(atDisk + 6, wordFrame(cues, 'bisherigen', p1.from + 106) - 4);
	const atKomm = Math.max(atBish + 6, wordFrame(cues, 'kommende', p1.from + 143) - 4);
	const atThema = Math.max(atKomm + 8, p2.from - 4);
	const atRep = Math.max(atThema + 8, wordFrame(cues, 'Repression', p2.from + 87) - 6);
	const atProg = Math.max(atRep + 8, wordFrame(cues, 'Programm', p3.from + 17) - 6);
	const cardAt = [atWork, atDisk, atBish, atKomm];
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	// Kamera: langsame Fahrt in den Saal; ab „Thema“ weiter zur Projektionsfläche
	const cam: ConferenceCam = {
		x: interpolate(frame, [0, atThema, durationInFrames], [-0.6, 0.4, 0], {...clamp, easing: EASE_IN_OUT}),
		z: interpolate(frame, [0, atThema, atThema + 60, durationInFrames], [-5, -1.5, 4, 5], {...clamp, easing: EASE_IN_OUT}),
	};
	const focus = frame >= atThema ? -1 : frame >= atKomm ? 3 : frame >= atBish ? 2 : frame >= atDisk ? 1 : frame >= atWork ? 0 : -1;
	const cardsDim = interpolate(frame, [atThema, atThema + 14], [1, 0], clamp);
	const dim = interpolate(frame, [atThema, atThema + 20], [0.15, 0.45], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ConferenceRoom cam={cam} focus={focus} colors={PROG_COLORS} people={0.62} light={1} seed="kf26" />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.88) 0%, rgba(6,8,24,0.55) 30%, rgba(6,8,24,${dim}) 50%, rgba(6,8,24,${dim + 0.1}) 70%, rgba(6,8,24,0.9) 100%)`}} />
			<SceneTag text="PROGRAMM · ANGEKÜNDIGT" color={KAT_COLOR.ankuendigung} icon="megaphone" />
			{/* Leitlinien Karte → Insel */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: cardsDim}}>
				{CARD_POS.map((p, i) => {
					const o = on(cardAt[i]);
					if (o <= 0) return null;
					const [sx, sy] = conferencePoint(cam, i, 3.2);
					if (sx < 40 || sx > 1040) return null;
					const x0 = p.x + CARD_W / 2;
					const y0 = p.y + 92;
					return <path key={i} d={`M${x0},${y0} L${sx},${sy}`} stroke={withAlpha(PROG_COLORS[i], 0.8)} strokeWidth={3} strokeDasharray="7 6" opacity={o} />;
				})}
			</svg>
			{CARD_POS.map((p, i) => (
				<In key={i} at={cardAt[i]} dy={-20} out={cardsDim} style={{left: p.x, top: p.y, width: CARD_W}}>
					<Panel color={PROG_COLORS[i]} style={{height: 92, boxSizing: 'border-box', padding: '0 16px', display: 'flex', alignItems: 'center', gap: 14}}>
						<div style={{width: 56, height: 56, borderRadius: 16, background: withAlpha(PROG_COLORS[i], 0.18), border: `2.5px solid ${PROG_COLORS[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
							<P2Icon name={PROG_ICONS[i]} size={32} color={PROG_COLORS[i]} stroke={2.6} />
						</div>
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, lineHeight: 1.05, color: COLORS.text, whiteSpace: 'nowrap'}}>{PROGRAMM[i].title}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{PROGRAMM[i].sub}</span>
						</div>
					</Panel>
				</In>
			))}
			<In at={2} dy={16} out={interpolate(frame, [atWork - 6, atWork + 4], [1, 0], clamp) * cardsDim + (frame < atWork - 6 ? 0 : 0)} style={{left: LAYOUT.left, width: LAYOUT.width, top: 420, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KF.frankfurt}`}}>
					<P2Icon name="users" size={34} color={KF.frankfurt} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>{AUSTAUSCH}</span>
				</div>
			</In>
			{/* Repression: Begriff der Initiative */}
			<In at={atThema} dy={30} style={{left: LAYOUT.left + 40, width: LAYOUT.width - 80, top: 420}}>
				<Panel color={KAT_COLOR.ankuendigung} style={{padding: '18px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 1, color: COLORS.textMuted}}>AUCH THEMA LAUT ANKÜNDIGUNG</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, lineHeight: 1.1, color: COLORS.text, textAlign: 'center', textShadow: `0 0 ${26 * on(atRep)}px ${withAlpha(KAT_COLOR.ankuendigung, 0.7)}`}}>{REPRESSION.title}</span>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, scale: String(1 + 0.08 * on(atRep) * (1 - on(atRep + 10)))}}>
						<KatChip kind="ankuendigung" text={REPRESSION.label} size={20} />
					</div>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{REPRESSION.sub}</span>
				</Panel>
			</In>
			<Stamp text={PROGRAMM_OFFEN} color={KAT_COLOR.offen} at={atProg} top={790} size={27} />
			<In at={6} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1180, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="ankuendigung" text="SYMBOLISCHE DARSTELLUNG · KEIN ECHTER RAUM" size={19} />
			</In>
			{cardAt.map((a, i) => (
				<Sfx key={i} name="pop" at={a} volume={0.35} />
			))}
			<Sfx name="whoosh" at={atThema} volume={0.3} />
			<Sfx name="click" at={atRep} volume={0.35} />
			<Sfx name="stamp" at={atProg} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: 3D-Zeitleiste 31.10. → 12.12. */

const TL_TOP = 372;
const TL_ROW = 80;
const TL_EXTRA = 66;
const TL_FOCUS = ZEITLEISTE.findIndex((t) => t.date === '20.11.');
const TL_TODAY = ZEITLEISTE.findIndex((t) => t.future);

export const ZeitleisteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const r1 = cue(cues, 'r1', 0);
	const at20 = Math.max(10, wordFrame(cues, '20', r1.from + 6) - 2);
	const atOrts = Math.max(at20 + 8, wordFrame(cues, 'Ortsgruppe', r1.from + 64) - 4);
	const atBund = Math.max(atOrts + 6, wordFrame(cues, 'Bundesinitiative', r1.from + 86) - 4);
	const atGetr = Math.max(atBund + 6, wordFrame(cues, 'getrennt', r1.from + 112) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const expand = interpolate(frame, [atOrts - 6, atOrts + 8], [0, 1], {...clamp, easing: EASE_OUT});
	const rowY = (i: number) => TL_TOP + i * TL_ROW + (i > TL_FOCUS ? TL_EXTRA * expand : 0) + (i >= TL_TODAY ? 18 : 0);
	const ry = interpolate(frame, [0, durationInFrames], [-12, -4], clamp);
	const rx = interpolate(frame, [0, durationInFrames], [16, 10], clamp);
	const axisDraw = interpolate(frame, [0, 34], [0, 1], {...clamp, easing: EASE_OUT});
	const focusOn = on(at20);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-tl" />
			<div style={{position: 'absolute', left: -160, top: 900, opacity: 0.3}}>
				<FrankfurtSkyline width={1400} litRatio={0.4} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.7) 0%, rgba(6,8,24,0.35) 40%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text="ZEITLEISTE · RÜCKBLICK" color={KAT_COLOR.historisch} icon="clock" />
			<div style={{position: 'absolute', inset: 0, transform: `perspective(1700px) rotateX(${rx}deg) rotateY(${ry}deg)`, transformOrigin: '50% 30%'}}>
				{/* Achse */}
				<div style={{position: 'absolute', left: 118, top: TL_TOP + 20, width: 6, height: (rowY(ZEITLEISTE.length - 1) - TL_TOP) * axisDraw, borderRadius: 3, background: `linear-gradient(${KAT_COLOR.historisch}, ${KAT_COLOR.historisch} ${((TL_TODAY - 0.5) / ZEITLEISTE.length) * 100}%, ${withAlpha(KAT_COLOR.ankuendigung, 0.6)} ${((TL_TODAY - 0.3) / ZEITLEISTE.length) * 100}%)`, boxShadow: `0 0 18px ${withAlpha(KAT_COLOR.historisch, 0.6)}`}} />
				{/* „Heute“-Trenner */}
				<div style={{position: 'absolute', left: 80, width: 860, top: rowY(TL_TODAY) - 16, display: 'flex', alignItems: 'center', gap: 10, opacity: on(TL_TODAY * 3 + 4)}}>
					<div style={{flex: 1, height: 0, borderTop: `3px dashed ${YELLOW}`}} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: YELLOW, whiteSpace: 'nowrap'}}>HEUTE · 04.12.</span>
				</div>
				{ZEITLEISTE.map((t, i) => {
					const o = on(i * 3);
					const isF = i === TL_FOCUS;
					const c = KAT_COLOR[t.kind];
					const hi = isF ? focusOn : 0;
					return (
						<div key={t.date} style={{position: 'absolute', left: 100, top: rowY(i), width: 830, height: isF ? TL_ROW + TL_EXTRA * expand : TL_ROW, opacity: o * (frame >= at20 && !isF ? 0.72 : 1), translate: `${(1 - o) * 40}px 0`}}>
							<div style={{position: 'absolute', left: 6, top: 14, width: 36, height: 36, borderRadius: 18, boxSizing: 'border-box', background: t.future ? 'rgba(8,10,28,0.9)' : c, border: t.future ? `3px dashed ${c}` : '3px solid #FFFFFF', boxShadow: `0 0 ${12 + 16 * hi}px ${withAlpha(c, 0.7)}`}} />
							<div style={{position: 'absolute', left: 64, top: 4, right: 0, height: (isF ? TL_ROW + TL_EXTRA * expand : TL_ROW) - 12, borderRadius: 16, background: isF ? withAlpha(c, 0.16 * hi) : 'transparent', border: isF ? `2.5px solid ${withAlpha(c, 0.8 * hi)}` : 'none'}} />
							<div style={{position: 'absolute', left: 84, top: 12, display: 'flex', alignItems: 'baseline', gap: 18}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, color: t.future ? c : COLORS.text, width: 112}}>{t.date}</span>
								<div style={{display: 'flex', flexDirection: 'column'}}>
									<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.05, color: COLORS.text, whiteSpace: 'nowrap'}}>{t.title}</span>
									<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{t.sub}</span>
								</div>
							</div>
							{t.future ? (
								<div style={{position: 'absolute', right: 14, top: 18}}>
									<KatChip kind="ankuendigung" text="ANGEKÜNDIGT" size={17} />
								</div>
							) : null}
							{isF ? (
								<div style={{position: 'absolute', left: 84, top: 76, display: 'flex', alignItems: 'center', gap: 12, opacity: expand}}>
									<div style={{padding: '5px 12px', borderRadius: 12, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${c}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, opacity: on(atOrts), whiteSpace: 'nowrap'}}>ORTSGRUPPE</div>
									<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: c, opacity: on(atGetr)}}>≠</div>
									<div style={{padding: '5px 12px', borderRadius: 12, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${c}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, opacity: on(atBund), whiteSpace: 'nowrap'}}>BUNDESINITIATIVE</div>
									<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: c, opacity: on(atGetr), whiteSpace: 'nowrap'}}>getrennt geplant</span>
								</div>
							) : null}
						</div>
					);
				})}
			</div>
			<In at={atGetr} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1206, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="historisch" size={19} />
			</In>
			{ZEITLEISTE.map((_, i) => (i % 3 === 0 ? <Sfx key={i} name="tick" at={i * 3} volume={0.3} /> : null))}
			<Sfx name="pop" at={at20} volume={0.4} />
			<Sfx name="click" at={atOrts} volume={0.35} />
			<Sfx name="click" at={atBund} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Vergleich 20.11. (nie addiert) */

export const VergleichScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const r2 = cue(cues, 'r2', 0);
	const atKund = Math.max(2, wordFrame(cues, 'Kundgebung', r2.from + 7) - 6);
	const atIm = Math.max(atKund + 4, wordFrame(cues, 'Innenministerium', r2.from + 43) - 4);
	const at30 = Math.max(atIm + 4, wordFrame(cues, '30', r2.from + 79));
	const atZug = Math.max(at30 + 4, wordFrame(cues, 'Demozug', r2.from + 110) - 6);
	const at1000 = Math.max(atZug + 4, wordFrame(cues, '1.000', r2.from + 146));
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const L = RUECKBLICK.links;
	const R = RUECKBLICK.rechts;
	const col = KAT_COLOR.historisch;
	const nL = L.tatsaechlich / RUECKBLICK.proSymbol;
	const nR = R.tatsaechlich / RUECKBLICK.proSymbol;
	const shownL = interpolate(frame, [atKund + 4, at30 + 2], [0, nL], clamp);
	const shownR = interpolate(frame, [atZug + 2, at1000 + 4], [0, nR], {...clamp, easing: EASE_OUT});
	const Side: React.FC<{wer: string; was: string; ort: string; value: number; prefix: string; at: number; to: number; shown: number; n: number; slots?: number; children?: React.ReactNode}> = ({wer, was, ort, value, prefix, at, to, shown, n, slots = 0, children}) => (
		<Panel color={col} style={{width: 421, height: 700, boxSizing: 'border-box', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.05, color: COLORS.text}}>{wer}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{`${was} · ${ort}`}</span>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 10, minHeight: 112, opacity: on(at)}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.textMuted}}>{prefix}</span>
				<Extruded text={de(count(frame, value, at, to))} size={104} color="#FFFFFF" side="#3A3478" depth={9} glow={0.2} />
			</div>
			<PersonGrid n={n} shown={shown} cols={10} size={30} color={withAlpha('#DCD3FF', 0.92)} gap={8} slots={slots} />
			{children}
		</Panel>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-vg" />
			<div style={{position: 'absolute', left: -150, top: 820, opacity: 0.35}}>
				<FrankfurtSkyline width={1380} litRatio={0.4} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.75) 0%, rgba(6,8,24,0.45) 50%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="RÜCKBLICK · 20.11." color={col} icon="doc" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', justifyContent: 'space-between'}}>
				<In at={0} dx={-30} dy={0} style={{position: 'relative'}}>
					<Side wer={L.wer} was={L.was} ort={L.ort} value={L.tatsaechlich} prefix="ca." at={atKund} to={at30 + 2} shown={shownL} n={nL}>
						<div style={{marginTop: 'auto', padding: '10px 12px', borderRadius: 14, border: `2px dashed ${withAlpha('#FFFFFF', 0.35)}`, background: 'rgba(255,255,255,0.04)', opacity: on(atIm)}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 21, color: COLORS.textMuted, lineHeight: 1.2}}>
								ERWARTET WAREN
								<br />
								<span style={{color: COLORS.text, fontSize: 28}}>BIS ZU {de(L.erwartet)}</span>
								<br />
								PROGNOSE – KEINE ZÄHLUNG
							</span>
						</div>
					</Side>
				</In>
				<In at={4} dx={30} dy={0} style={{position: 'relative'}}>
					<Side wer={R.wer} was={R.was} ort={R.ort} value={R.tatsaechlich} prefix="rund" at={atZug} to={at1000 + 4} shown={shownR} n={nR} slots={0.35 * interpolate(frame, [4, 18], [0, 1], clamp)} />
				</In>
			</div>
			<SmallNote text={`1 Symbol ≈ ${RUECKBLICK.proSymbol} Personen (symbolisch)`} top={1096} />
			<SmallNote text="zwei verschiedene Versammlungen – Werte nicht addieren" top={1126} color={withAlpha('#FFFFFF', 0.9)} />
			<In at={at1000 + 4} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1172, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="historisch" size={19} />
			</In>
			<Sfx name="pop" at={atKund} volume={0.35} />
			<Sfx name="softImpact" at={at30} volume={0.3} />
			<Sfx name="pop" at={atZug} volume={0.35} />
			<Sfx name="softImpact" at={at1000} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Generation Aufbruch – eigene Pressemitteilung (Selbstauskunft) */

export const AufbruchScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 0);
	const atGen = Math.max(2, wordFrame(cues, 'Generation', a1.from + 20) - 6);
	const at18 = Math.max(atGen + 6, wordFrame(cues, '18', a1.from + 69) - 4);
	const atAn = Math.max(at18 + 6, wordFrame(cues, 'Anschluss', a1.from + 125) - 4);
	const atBund = Math.max(atAn + 4, wordFrame(cues, 'Bundesbewegung', a1.from + 143) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const doc = springIn({frame, fps: 30, delay: 3, damping: 14, stiffness: 120});
	const ry = interpolate(frame, [0, durationInFrames], [-18, -8], clamp);
	const arrow = interpolate(frame, [atAn - 4, atAn + 14], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-ga" />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 62%, rgba(127,214,255,0.12) 0%, rgba(0,0,0,0) 70%)'}} />
			<SceneTag text="SELBSTAUSKUNFT · 18.11." color={KAT_COLOR.selbstauskunft} icon="chat" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				<In at={0} dx={-30} dy={0} style={{position: 'relative'}}>
					<OrgModule width={372} title={AUFBRUCH.name.replace(' ', '\n')} sub="eigene Initiative" color={KAT_COLOR.selbstauskunft} icon="megaphone" />
				</In>
				<div style={{position: 'absolute', left: 372, width: LAYOUT.width - 744, top: 0, height: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
					<svg width={110} height={30} viewBox="0 0 110 30" style={{opacity: arrow}}>
						<path d={`M6 15 H${6 + 86 * arrow}`} stroke={KAT_COLOR.selbstauskunft} strokeWidth={4} strokeDasharray="8 6" strokeLinecap="round" />
						{arrow > 0.9 ? <path d="M88 5 L102 15 L88 25" fill="none" stroke={KAT_COLOR.selbstauskunft} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</svg>
				</div>
				<In at={2} dx={30} dy={0} style={{position: 'relative', opacity: 0.45 + 0.55 * on(atBund)}}>
					<OrgModule width={372} title={BUNDESINITIATIVE.name} sub="Bundesbewegung" color={KF.amber} icon="users" />
				</In>
			</div>
			<In at={atAn} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 528, display: 'flex', justifyContent: 'center', zIndex: 3}}>
				<div style={{padding: '6px 16px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `2.5px dashed ${KAT_COLOR.selbstauskunft}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.text, whiteSpace: 'nowrap'}}>{`ANSCHLUSS ERKLÄRT · ${AUFBRUCH.anschluss}`}</div>
			</In>
			{frame >= 2 ? (
				<div style={{position: 'absolute', left: 540, top: 600, translate: `-50% ${(1 - doc) * 500}px`, opacity: Math.min(1, doc * 1.6), rotate: `${(1 - doc) * 12}deg`}}>
					<PressDoc3D width={470} date={AUFBRUCH.dokument[0]} label={AUFBRUCH.dokument[1]} quote={AUFBRUCH.zitat} color={KAT_COLOR.selbstauskunft} ry={ry} rx={12} highlight={on(atAn)} />
				</div>
			) : null}
			{frame >= at18 ? <div style={{position: 'absolute', left: 300, top: 615, width: 300, height: 58, borderRadius: 12, border: `3px solid ${YELLOW}`, opacity: on(at18) * interpolate(frame, [at18 + 30, at18 + 50], [1, 0], clamp), boxShadow: `0 0 20px ${withAlpha(YELLOW, 0.5)}`}} /> : null}
			<In at={atGen + 14} dy={12} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1176, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="selbstauskunft" text="SELBSTAUSKUNFT · EIGENE PRESSEMITTEILUNG" size={19} />
			</In>
			<SmallNote text="Nachbildung des Dokuments – kein Screenshot" top={1232} />
			<Sfx name="paper" at={3} volume={0.4} />
			<Sfx name="tick" at={at18} volume={0.4} />
			<Sfx name="click" at={atAn} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Organisationsgrafik (drei Module, gestrichelte Beziehungen) */

export const StrukturScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a2 = cue(cues, 'a2', 0);
	const a3 = cue(cues, 'a3', 110);
	const atBest = Math.max(4, wordFrame(cues, 'Bestätigung', a2.from + 6) - 4);
	const atNicht = Math.max(atBest + 8, wordFrame(cues, 'nicht', a2.from + 93) - 6);
	const atGen = Math.max(atNicht + 6, a3.from - 2);
	const atEig = Math.max(atGen + 6, wordFrame(cues, 'eigener', a3.from + 67) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const link = interpolate(frame, [6, 30], [0, 1], {...clamp, easing: EASE_OUT});
	const og = interpolate(frame, [16, 40], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-st" />
			<SceneTag text="ORGANISATIONEN" color={KF.amber} icon="users" />
			{/* Beziehungen (gestrichelt) */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d="M264 640 C264 700 420 720 540 722 C660 720 816 700 816 640" fill="none" stroke={KAT_COLOR.selbstauskunft} strokeWidth={4} strokeDasharray="10 8" pathLength={1} opacity={link} />
				<path d="M150 650 C150 820 230 900 330 930" fill="none" stroke={withAlpha(KAT_COLOR.offen, 0.85)} strokeWidth={4} strokeDasharray="10 9" opacity={og} />
				<path d="M930 650 C930 820 850 900 750 930" fill="none" stroke={withAlpha(KAT_COLOR.offen, 0.85)} strokeWidth={4} strokeDasharray="10 9" opacity={og} />
			</svg>
			<In at={0} dx={-24} dy={0} style={{left: LAYOUT.left, top: 380}}>
				<OrgModule width={400} title={BUNDESINITIATIVE.name} sub={BUNDESINITIATIVE.sub} color={KF.amber} icon="users">
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 14, background: withAlpha(KAT_COLOR.offen, 0.1), border: `2px solid ${withAlpha(KAT_COLOR.offen, 0.6)}`, opacity: on(atBest)}}>
						<QMark size={34} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, lineHeight: 1.1, color: COLORS.text}}>Bestätigung auf eigener Website</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: KAT_COLOR.offen, opacity: on(atNicht)}}>NICHT GEFUNDEN</span>
						</div>
					</div>
				</OrgModule>
			</In>
			<In at={2} dx={24} dy={0} style={{left: LAYOUT.left + LAYOUT.width - 400, top: 380}}>
				<OrgModule width={400} title={AUFBRUCH.name.replace(' ', '\n')} sub={AUFBRUCH.anschlussLabel} color={KAT_COLOR.selbstauskunft} icon="megaphone">
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 14, background: withAlpha(KAT_COLOR.selbstauskunft, 0.1), border: `2px solid ${withAlpha(KAT_COLOR.selbstauskunft, 0.6)}`, opacity: on(atGen)}}>
						<P2Icon name="doc" size={32} color={KAT_COLOR.selbstauskunft} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, opacity: 0.4 + 0.6 * on(atEig)}}>{AUFBRUCH.eigeneWebsite}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>eigene Termine, eigene Städte</span>
						</div>
					</div>
				</OrgModule>
			</In>
			<In at={8} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 696, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '6px 16px', borderRadius: 14, background: 'rgba(8,10,28,0.95)', border: `2.5px dashed ${KAT_COLOR.selbstauskunft}`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: COLORS.text, whiteSpace: 'nowrap'}}>{AUFBRUCH.verbindung}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: KAT_COLOR.selbstauskunft, whiteSpace: 'nowrap'}}>laut Generation Aufbruch</span>
				</div>
			</In>
			<In at={18} dy={20} style={{left: 290, top: 880, width: 500, opacity: 0.55 + 0.45 * og}}>
				<OrgModule width={500} title={ORTSGRUPPE.name} sub={ORTSGRUPPE.sub} color={KAT_COLOR.offen} icon="pin" dashed>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<QMark size={30} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: COLORS.text}}>{ORTSGRUPPE.verhaeltnis}</span>
					</div>
				</OrgModule>
			</In>
			{[
				[178, 800],
				[880, 800],
			].map(([x, y], i) => (
				<div key={i} style={{position: 'absolute', left: x - 18, top: y - 18, opacity: og}}>
					<QMark size={36} />
				</div>
			))}
			<In at={atEig} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1130, display: 'flex', justifyContent: 'center'}}>
				<KatChip kind="offen" text="ORTSGRUPPE ≠ GENERATION AUFBRUCH" size={20} />
			</In>
			<SmallNote text="Keine Fusion und keine Spaltung belegt – nur Selbstauskunft und Websites" top={1196} />
			<Sfx name="click" at={atBest} volume={0.35} />
			<Sfx name="pop" at={atNicht} volume={0.4} />
			<Sfx name="click" at={atGen} volume={0.35} />
			<Sfx name="pop" at={atEig} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: 73 → 34 → 35 (veröffentlichte Städtezahl) */

const ST_ANCHOR: [number, number] = [540, 960];
const ST_CAM_A: PlaneCamera = {x: 500, y: 660, zoom: 0.56, tilt: 40, rotate: -2};
const ST_CAM_B: PlaneCamera = {x: 505, y: 650, zoom: 0.6, tilt: 44, rotate: -5};
const geoXY = (c: {lat: number; lon: number}) => germanyGeo().project([c.lon, c.lat]);
const NORTH_SOUTH = (() => {
	const order = [...KARTE].sort((a, b) => b.lat - a.lat).map((c) => c.id);
	return Object.fromEntries(order.map((id, i) => [id, i / Math.max(1, order.length - 1)])) as Record<string, number>;
})();

const MapDot: React.FC<{listed: boolean; on: number; grey: number; ff: boolean}> = ({listed, on, grey, ff}) => {
	const frame = useCurrentFrame();
	const size = ff ? 24 : 14;
	if (!listed) {
		return <div style={{width: size, height: size, marginTop: -size / 2, borderRadius: size, boxSizing: 'border-box', border: `2.5px solid ${KF.grey}`, opacity: grey, scale: String(0.5 + 0.5 * grey)}} />;
	}
	const c = ff ? YELLOW : '#EEF1FF';
	return <div style={{width: size, height: size, marginTop: -size / 2, borderRadius: size, background: c, border: '2px solid #FFFFFF', opacity: on, scale: String(0.4 + 0.6 * on), boxShadow: `0 0 ${10 + (ff ? 10 * (0.5 + 0.5 * Math.sin(frame / 5)) : 0)}px ${withAlpha(c, 0.85)}`}} />;
};

export const StaedteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const z1 = cue(cues, 'z1', 0);
	const at35 = Math.max(10, wordFrame(cues, '35', z1.from + 64));
	const atZuvor = Math.max(at35 + 6, wordFrame(cues, 'zuvor', z1.from + 112) - 4);
	const at34 = Math.max(atZuvor + 4, wordFrame(cues, '34', z1.from + 135) - 2);
	const at73 = Math.max(at34 + 6, wordFrame(cues, '73', z1.from + 178) - 2);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const cam = interpolateCamera(frame, [{frame: 0, cam: ST_CAM_A}, {frame: durationInFrames + 8, cam: ST_CAM_B}], EASE_IN_OUT);
	const markers: PlaneBillboard[] = KARTE.map((c) => {
		const [x, y] = geoXY(c);
		const w = NORTH_SOUTH[c.id] ?? 0;
		const lit = interpolate(frame, [4 + w * (at35 - 10), 12 + w * (at35 - 10)], [0, 1], clamp);
		const grey = interpolate(frame, [at73 - 6 + w * 10, at73 + 4 + w * 10], [0, 1], clamp);
		return {key: c.id, x, y, z: c.id === 'frankfurt' ? 6 : 3, node: <MapDot listed={c.listed} on={lit} grey={grey} ff={c.id === 'frankfurt'} />};
	});
	const slots = [
		{v: STAEDTE_VERLAUF[0], at: at73, color: KF.grey},
		{v: STAEDTE_VERLAUF[1], at: at34, color: '#DCE3FF'},
		{v: STAEDTE_VERLAUF[2], at: 4, color: YELLOW},
	];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 55%, #252A70 0%, #111444 52%, #060920 100%)'}} />
			<Stars seed="kf-st73" n={30} height={380} />
			<GermanyPlane camera={cam} anchor={ST_ANCHOR} markers={markers} glow={0.9} stateBorders={0.25} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.92) 0%, rgba(6,8,24,0.7) 30%, rgba(6,8,24,0.1) 44%, rgba(6,8,24,0.15) 70%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text="WEBSITE · 12.12." color={YELLOW} icon="doc" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1.5, color: COLORS.text, textShadow: '0 4px 16px rgba(0,0,0,0.9)'}}>{STAEDTE_LABEL.titel}</span>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 428, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
				{slots.map((s, i) => {
					const o = on(s.at);
					const val = i === 2 ? count(frame, s.v.n, 4, at35 + 2) : s.v.n;
					return (
						<React.Fragment key={s.v.date}>
							<div style={{width: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: o, translate: `0 ${(1 - o) * 30}px`}}>
								<div style={{transform: `perspective(900px) rotateY(${(i - 1) * -14}deg)`}}>
									<Extruded text={String(val)} size={i === 2 ? 150 : 124} color={s.color} side={i === 2 ? '#6B4E00' : '#2A3570'} depth={12} glow={i === 2 ? 0.4 : 0.15} />
								</div>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: i === 2 ? YELLOW : COLORS.textMuted}}>{s.v.date}</span>
							</div>
							{i < 2 ? (
								<svg width={60} height={140} viewBox="0 0 60 140" style={{opacity: on(Math.max(slots[i].at, slots[i + 1].at) + 4)}}>
									<path d="M6 70 H46 M36 58 L50 70 L36 82" fill="none" stroke={withAlpha('#FFFFFF', 0.7)} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							) : null}
						</React.Fragment>
					);
				})}
			</div>
			<In at={atZuvor} dy={10} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1150, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 14, background: 'rgba(8,10,28,0.94)', border: `3px solid ${KAT_COLOR.offen}`}}>
					<QMark size={32} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{STAEDTE_LABEL.hinweis}</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1222, display: 'flex', justifyContent: 'center', gap: 26, opacity: on(at73)}}>
				<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>
					<span style={{width: 14, height: 14, borderRadius: 7, background: '#EEF1FF'}} /> aufgeführt (04.12.)
				</span>
				<span style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>
					<span style={{width: 14, height: 14, borderRadius: 7, border: `2.5px solid ${KF.grey}`, boxSizing: 'border-box'}} /> {STAEDTE_LABEL.grau}
				</span>
			</div>
			<Sfx name="blip" at={4} volume={0.3} />
			<Sfx name="softImpact" at={at35} volume={0.3} />
			<Sfx name="tick" at={at34} volume={0.4} />
			<Sfx name="tick" at={at73} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Frankfurt am 12.12. – zwei Websites im Vergleich */

const Row: React.FC<{k: string; v: string; kind: 'offen' | 'genannt'; on: number; color: string; hi?: number}> = ({k, v, kind, on, color, hi = 0}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 14, background: withAlpha(color, 0.08 + 0.1 * hi), border: `2px solid ${withAlpha(color, 0.45 + 0.5 * hi)}`, boxShadow: `0 0 ${20 * hi}px ${withAlpha(color, 0.45)}`, opacity: on, translate: `${(1 - on) * 20}px 0`}}>
		{kind === 'offen' ? <QMark size={34} color={color} /> : <Dot size={34} color={color} />}
		<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 25, color: COLORS.textMuted}}>{k}:</span>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text}}>{v}</span>
	</div>
);

export const FrankfurtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 95);
	const f3 = cue(cues, 'f3', 199);
	const atTreff = Math.max(6, wordFrame(cues, 'Treffpunkt', f1.from + 52) - 4);
	const atUhr = Math.max(atTreff + 4, wordFrame(cues, 'Uhrzeit', f1.from + 72) - 4);
	const atDass = Math.max(atUhr + 6, f2.from - 2);
	const atNicht = Math.max(atDass + 8, wordFrame(cues, 'nicht', f2.from + 83) - 4);
	const atGen = Math.max(atNicht + 6, f3.from - 4);
	const atLauf = Math.max(atGen + 6, wordFrame(cues, 'Laufdemo', f3.from + 67) - 4);
	const atDag = Math.max(atGen + 4, wordFrame(cues, 'dagegen', f3.from + 41) - 4);
	const atStamp = Math.max(atDag + 10, atLauf + 12);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	// Linkes Fenster zuerst mittig, rückt mit Generation Aufbruch nach links (kein leerer Bildteil)
	const shift = interpolate(frame, [atGen - 6, atGen + 12], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const leftX = interpolate(shift, [0, 1], [(1080 - 600) / 2, LAYOUT.left]);
	const leftW = 600 - 180 * shift;
	const strike = interpolate(frame, [atNicht - 2, atNicht + 10], [0, 1], {...clamp, easing: EASE_OUT});
	const drift = interpolate(frame, [0, durationInFrames], [0, -40], clamp);
	const G = FRANKFURT_1212.genz;
	const A = FRANKFURT_1212.aufbruch;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-ff" />
			<div style={{position: 'absolute', left: -150 + drift, top: 560, opacity: 0.85}}>
				<FrankfurtSkyline width={1400} litRatio={0.45} />
			</div>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 30% at 50% 40%, rgba(255,200,87,0.12) 0%, rgba(0,0,0,0) 70%), linear-gradient(rgba(6,8,24,0.72) 0%, rgba(6,8,24,0.2) 28%, rgba(6,8,24,0.3) 58%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text={FRANKFURT_1212.stand} color={YELLOW} icon="info" />
			<In at={0} dy={14} style={{left: LAYOUT.left, width: LAYOUT.width, top: 368, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: COLORS.text, letterSpacing: 0.5, textShadow: '0 6px 20px rgba(0,0,0,0.9)'}}>{FRANKFURT_1212.titel}</span>
			</In>
			<div style={{position: 'absolute', left: leftX, top: 452}}>
				<In at={0} dy={30} style={{position: 'relative'}}>
					<SiteWindow width={leftW} title="WEBSITE · GEN Z REGELT" color={KF.amber} ry={6 * shift} rx={4}>
						<div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 10}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: KF.amber}}>FRANKFURT AM MAIN</span>
							{G.zeilen.map((z, i) => (
								<Row key={z.k} k={z.k} v={z.v} kind="offen" color={KAT_COLOR.offen} on={on(3 + i * 4)} hi={on(i === 0 ? atTreff : atUhr) * (1 - 0.6 * on(atDass))} />
							))}
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: COLORS.textMuted, opacity: on(10)}}>{`Website: ${G.website}`}</span>
						</div>
					</SiteWindow>
				</In>
			</div>
			<In at={atGen} dx={40} dy={0} style={{left: LAYOUT.left + LAYOUT.width - 420, top: 452}}>
				<SiteWindow width={420} title="WEBSITE · GENERATION AUFBRUCH" color={KAT_COLOR.selbstauskunft} ry={-6} rx={4}>
					<div style={{padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: KAT_COLOR.selbstauskunft}}>FRANKFURT</span>
						{A.zeilen.map((z, i) => (
							<Row key={z.k} k={z.k} v={z.v} kind="genannt" color={KAT_COLOR.selbstauskunft} on={on(atGen + 6 + i * 5)} hi={on(atLauf - 2 + i * 21)} />
						))}
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: COLORS.textMuted, opacity: on(atGen + 20)}}>{A.website}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.6), opacity: on(atGen + 20)}}>Ort und Zeit hier bewusst nicht gezeigt</span>
					</div>
				</SiteWindow>
			</In>
			{/* Website-Vergleich 30.11. → 04.12. */}
			<In at={atDass} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 900}}>
				<Panel color={KF.amber} style={{padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: KF.amber, whiteSpace: 'nowrap'}}>{ORGANISATION.vorher.date}</span>
						<span style={{position: 'relative', fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, color: withAlpha('#FFFFFF', 1 - 0.45 * strike)}}>
							{ORGANISATION.vorher.text}
							<span style={{position: 'absolute', left: 0, top: '52%', height: 4, width: `${strike * 100}%`, background: KAT_COLOR.offen, borderRadius: 2}} />
						</span>
					</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: on(atNicht + 4)}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: YELLOW, whiteSpace: 'nowrap'}}>{ORGANISATION.jetzt.date}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text}}>{ORGANISATION.jetzt.text}</span>
					</div>
				</Panel>
			</In>
			<Stamp text={FRANKFURT_1212.fazit} color={KAT_COLOR.offen} at={atStamp} top={1090} size={23} />
			<SmallNote text="Keine Behördenbestätigung gefunden · „bestätigt“ auf einer Veranstalter-Website ≠ Genehmigung" top={1180} />
			<Sfx name="click" at={atTreff} volume={0.35} />
			<Sfx name="click" at={atUhr} volume={0.35} />
			<Sfx name="paper" at={atDass} volume={0.35} />
			<Sfx name="pop" at={atNicht} volume={0.35} />
			<Sfx name="whoosh" at={atGen} volume={0.3} />
			<Sfx name="stamp" at={atStamp} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 10: Kalender 5.12. / 12.12. + BEKANNT / NOCH OFFEN */

export const OffenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o1 = cue(cues, 'o1', 0);
	const atDies = Math.max(8, wordFrame(cues, 'dieselbe', o1.from + 13) - 4);
	const atBeh = Math.max(atDies + 6, wordFrame(cues, 'Behörden', o1.from + 102) - 6);
	const atNicht = Math.max(atBeh + 4, wordFrame(cues, 'nicht', o1.from + 137) - 4);
	const knownAt = [2, 6, 10];
	const openAt = [atDies, atBeh, atNicht];
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const drift = interpolate(frame, [0, durationInFrames], [0, -40], clamp);
	const bracket = interpolate(frame, [4, 24], [0, 1], {...clamp, easing: EASE_OUT});
	const Col: React.FC<{title: string; color: string; items: readonly string[]; at: number[]; kind: 'known' | 'q'}> = ({title, color, items, at, kind}) => (
		<Panel color={color} style={{flex: 1, padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 10}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
				{kind === 'known' ? <Dot size={34} color={color} /> : <QMark size={34} />}
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, color, letterSpacing: 1}}>{title}</span>
			</div>
			{items.map((t, i) => (
				<div key={t} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 14, background: withAlpha(color, 0.1), border: `2px solid ${withAlpha(color, 0.5)}`, opacity: on(at[i]), translate: `${(1 - on(at[i])) * (kind === 'known' ? -20 : 20)}px 0`}}>
					{kind === 'known' ? <P2Icon name="doc" size={24} color={color} /> : <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color}}>?</span>}
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, color: COLORS.text, lineHeight: 1.1}}>{t}</span>
				</div>
			))}
		</Panel>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-off" />
			<div style={{position: 'absolute', left: -150 + drift, top: 300, opacity: 0.7}}>
				<FrankfurtSkyline width={1400} litRatio={0.5} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.35) 26%, rgba(6,8,24,0.55) 50%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text={`STAND ${STAND.date}`} color={YELLOW} icon="info" />
			<div style={{position: 'absolute', left: 0, width: 1080, top: 372, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 240}}>
				<In at={0} dy={-30} style={{position: 'relative'}}>
					<DateCard3D width={230} weekday="SAMSTAG" day={5} month="DEZEMBER" accent={RED} lines={[{text: 'KONFERENZ', size: 19}]} ry={12} rx={8} future />
				</In>
				<In at={3} dy={-30} style={{position: 'relative'}}>
					<DateCard3D width={230} weekday="SAMSTAG" day={12} month="DEZEMBER" accent="#5B6BD6" lines={[{text: 'PROTESTTAG', size: 19}]} ry={-12} rx={8} future />
				</In>
				<div style={{position: 'absolute', left: 540, top: 120, translate: '-50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: bracket}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: YELLOW, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{`${ABSTAND_TAGE} TAGE`}</span>
					<svg width={110} height={24} viewBox="0 0 110 24">
						<path d={`M4 12 H${4 + 96 * bracket}`} stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />
						{bracket > 0.9 ? <path d="M92 3 L106 12 L92 21" fill="none" stroke={YELLOW} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
					</svg>
				</div>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 760, display: 'flex', gap: 14}}>
				<Col title="BEKANNT" color={KF.frankfurt} items={BEKANNT} at={knownAt} kind="known" />
				<Col title="NOCH OFFEN" color={KAT_COLOR.offen} items={NOCH_OFFEN} at={openAt} kind="q" />
			</div>
			<SmallNote text="Angekündigt ≠ geschehen · keine öffentliche Behördenbestätigung gefunden" top={1196} />
			{knownAt.map((a, i) => (
				<Sfx key={`k${i}`} name="click" at={a} volume={0.3} />
			))}
			{openAt.map((a, i) => (
				<Sfx key={`q${i}`} name="pop" at={a} volume={0.35} />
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
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 90) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="kf-o" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.55}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.3) 24%, rgba(6,8,24,${0.25 + 0.25 * dim}) 45%, rgba(6,8,24,${0.3 + 0.3 * dim}) 75%, rgba(6,8,24,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 33, lineHeight: 1.1, color: COLORS.text}}>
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
