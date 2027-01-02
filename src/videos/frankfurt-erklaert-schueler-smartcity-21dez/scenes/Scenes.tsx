import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {type ConferenceCam, conferencePoint, ConferenceRoom} from '../../../formats/frankfurt-erklaert/visuals/ConferenceRoom';
import {DatenRaumHintergrund} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {RoemerFacade} from '../../frankfurt-erklaert-20nov-oepnv/visuals/Transit';
import {Illu, In, Panel, Pill, RED, Raum, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {DatumBlatt, DokEbene, Lichtstaub} from '../../frankfurt-erklaert-genz-silvester-januar-20dez/visuals/ZweiDaten';
import {COVER, OUTRO, STAND} from '../content';
import {SMART_COVER_LAYOUT} from '../cover-layout';
import {CLIP, DANACH, DATEN_HINWEIS, DATENARTEN, FARBE, KETTE, PROJEKT, RIEDBERG, SCHLUSS, SCHULEN, SCHULEN_KERN, SCHULEN_ZAHL, STATUS} from '../data/fakten';
import {ClipHandy, ClipLeiste, ClipScreen, DATEN_FARBEN, type DatenId, type Ebene, ebeneZ, LABOR_CAMS, LaborKarte, laborXY, Ortsmarke, RIEDBERG_LL, SchulBau, Skizze, STORY_ICONS} from '../visuals/Stadtlabor';

/**
 * #40 „Schüler planen Frankfurts Zukunft“ – Sonderkonzept STADTLABOR: VOM KLASSENZIMMER ZUR STADTENTWICKLUNG.
 * Nachtblau mit Türkis = Stadtdaten, Gelb = Schülerideen/Kurzvideo, Flieder = Stadt/Verwaltung, Grau gestrichelt = offen – Farbe immer mit Text.
 * Keine Schülerinnen/Schüler (nur gesichtslose Symbolfiguren im Saal), keine Namen/Zitate, keine Social-Media-Oberfläche, keine Logos,
 * keine Messwerte; Römer und Saal nur symbolisch; kein grüner Haken für eine Umsetzung, keine „gebaute“ Straße.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});

const Welt: React.FC<{cam: WorldCam; t: number; lights?: number}> = ({cam, t, lights = 1}) => <MainWelt camera={cam} t={t} markt={0} lights={lights} nebel={0.7} />;

/** Raum-Hintergrund mit sanfter Kamerafahrt und Lichtstaub. */
const Raumbuehne: React.FC<{t: number; frame: number; color?: string}> = ({t, frame, color = FARBE.daten}) => (
	<>
		<DatenRaumHintergrund camera={{x: -40 + 80 * t, y: 100, z: -540, pitch: 8, yaw: -3 + 6 * t, f: 1000, cy: 1180}} t={frame} />
		<Lichtstaub t={frame} n={22} color={color} opacity={0.7} />
	</>
);

/** Datenkachel (gestapelte Ebenen) für Titelbild und Übergänge */
const DatenKachel: React.FC<{w: number; rotY?: number; t: number; label: string; color: string; icon: P2IconName; layers?: string[]}> = ({w, rotY = 0, t, label, color, icon, layers = [DATEN_FARBEN.verkehr, DATEN_FARBEN.klima, DATEN_FARBEN.luft]}) => (
	<div style={{width: w, perspective: 1200}}>
		<div style={{position: 'relative', width: w, height: w * 0.8, transformStyle: 'preserve-3d', transform: `rotateX(58deg) rotateZ(${-30 + rotY}deg)`}}>
			{layers.map((c, i) => (
				<div key={c} style={{position: 'absolute', inset: 0, borderRadius: 18, transform: `translateZ(${i * (26 + 4 * Math.sin(t / 24 + i))}px)`, background: withAlpha(c, 0.16), border: `3px solid ${withAlpha(c, 0.9)}`, boxShadow: `0 0 24px ${withAlpha(c, 0.35)}`}}>
					<svg width="100%" height="100%" viewBox="0 0 100 80">
						{new Array(5).fill(0).map((_, k) => (
							<path key={k} d={`M${10 + k * 20} 8 V72`} stroke={withAlpha(c, 0.45)} strokeWidth={2} />
						))}
					</svg>
				</div>
			))}
		</div>
		<div style={{marginTop: 4, display: 'flex', justifyContent: 'center'}}>
			<Pill text={label} color={color} icon={icon} size={20} />
		</div>
	</div>
);

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {...MAIN_CAMS.ost, cy: 1210};
const L = SMART_COVER_LAYOUT;

const CoverHero: React.FC<{frame: number; bob: number}> = ({frame, bob}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: L.heroTop, height: L.heroBottom - L.heroTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
		<div style={{translate: `0 ${bob}px`}}>
			<DatenKachel w={190} t={frame} label="STADTDATEN" color={FARBE.daten} icon="line" />
		</div>
		<Pfeil color={FARBE.daten} />
		<ClipHandy w={L.phoneW} rotY={-10} rotX={6} style={{translate: `0 ${-bob}px`}}>
			<ClipScreen t={frame} />
		</ClipHandy>
		<Pfeil color={FARBE.stadt} />
		<div style={{translate: `0 ${bob}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
			<div style={{width: 170, display: 'flex', justifyContent: 'center', filter: `drop-shadow(0 0 22px ${withAlpha(FARBE.stadt, 0.45)})`}}>
				<RoemerFacade width={170} lit={0.9} />
			</div>
			<Pill text="STADT" color={FARBE.stadt} icon="users" size={20} />
		</div>
	</div>
);

const Pfeil: React.FC<{color: string; on?: number}> = ({color, on = 1}) => (
	<svg width={46} height={30} viewBox="0 0 46 30" style={{opacity: on}}>
		<path d="M2 15 H36 M26 5 L38 15 L26 25" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
	</svg>
);

export const SmartCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; hero?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, hero = true}) => {
	const frame = useCurrentFrame();
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={COVER_CAM} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.62 * text}) 0%, rgba(4,8,24,${0.45 * text}) 18%, rgba(4,8,24,${0.3 * text}) 30%, rgba(4,8,24,${0.74 * text}) 44%, rgba(4,8,24,${0.72 * text}) 58%, rgba(4,8,24,${0.15 * text}) 66%, rgba(4,8,24,${0.78 * text}) 80%, rgba(4,8,24,${0.9 * text}) 100%)`}} />
			{stage ? <Lichtstaub t={frame} n={18} color={FARBE.daten} opacity={0.6 * text} /> : null}
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				{hero ? <CoverHero frame={frame} bob={bob} /> : null}
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				{[
					{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: '#FFFFFF', side: Z.stahlSeite},
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: YELLOW, side: Z.goldSeite},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={11} glow={0.3} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, letterSpacing: 1.5, color: FARBE.daten, textShadow: '0 4px 18px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.hinweisTop, height: L.hinweisBottom - L.hinweisTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 28, background: 'rgba(6,12,28,0.94)', border: `3px dashed ${FARBE.offen}`}}>
						<P2Icon name="info" size={28} color={FARBE.offen} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${FARBE.daten}`}}>
							<P2Icon name="school" size={26} color={FARBE.daten} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → Clip fertig – und dann? */

const E_END: WorldCam = {...MAIN_CAMS.flug, x: 300, y: 26, pitch: 1.5, cy: 1150};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 110);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atIdee = wordFrame(cues, 'Schüleridee', a1.from + 20) - 4;
	const atFertig = wordFrame(cues, 'fertig', a1.from + 60) - 4;
	const atProj = wordFrame(cues, 'Projekt', a2.from + 14) - 4;
	const atStadt = wordFrame(cues, 'Stadt', a2.from + 24) - 4;
	const atDss = wordFrame(cues, 'Digital', a2.from + 34) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: COVER_CAM},
			{frame: morphAt, cam: {...COVER_CAM, x: COVER_CAM.x - 60}},
			{frame: morphAt + 44, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 8, cam: E_END},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 2;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const ph = interpolate(frame, [morphAt, morphAt + 26], [0, 1], {...clamp, easing: EASE_IN_OUT});
	// Handy wächst aus dem Titelbild (128 px) zur Bildmitte (230 px)
	const w = L.phoneW + (230 - L.phoneW) * ph;
	const top = L.heroTop + 10 + (585 - L.heroTop - 10) * ph;
	const done = interpolate(frame, [morphAt + 10, atFertig + 4], [0.35, 1], clamp);
	const frage = useSpring(atFertig + 2, 12, 160);
	const proj = useSpring(atProj, 12, 160);
	const bob = Math.sin(frame / 26) * 3;
	const heroOut = 1 - interpolate(frame, [morphAt, morphAt + 10], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.5) 24%, rgba(4,8,24,0.3) 44%, rgba(4,8,24,0.35) 62%, rgba(4,8,24,0.86) 100%)'}} />
			<Lichtstaub t={frame} n={22} color={FARBE.daten} opacity={0.5 + 0.4 * dim} />
			{frame < morphAt + 14 ? <SmartCover morph={morph} meta={meta} stage={false} hero={false} /> : null}
			{/* Titelbild-Kacheln links/rechts blenden aus, das Handy bleibt und wächst */}
			{heroOut > 0 ? (
				<div style={{opacity: heroOut}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: L.heroTop, height: L.heroBottom - L.heroTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26 + 140 * (1 - heroOut)}}>
						<div style={{translate: `0 ${bob}px`}}>
							<DatenKachel w={190} t={frame} label="STADTDATEN" color={FARBE.daten} icon="line" />
						</div>
						<Pfeil color={FARBE.daten} />
						<div style={{width: L.phoneW}} />
						<Pfeil color={FARBE.stadt} />
						<div style={{translate: `0 ${bob}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
							<RoemerFacade width={170} lit={0.9} />
							<Pill text="STADT" color={FARBE.stadt} icon="users" size={20} />
						</div>
					</div>
				</div>
			) : null}
			<div style={{position: 'absolute', left: 540 - w / 2, top: top + (ph < 1 ? -bob : Math.sin(frame / 30) * 5)}}>
				<ClipHandy w={w} rotY={-10 + 18 * ph * Math.sin(frame / 60)} rotX={6 - 2 * ph}>
					<ClipScreen t={frame} done={done} />
				</ClipHandy>
			</div>
			{after ? (
				<>
					<SceneTag text="STADTLABOR" color={FARBE.daten} icon="school" />
					<In at={atIdee} dy={14} style={{left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center'}}>
						<Pill text="SCHÜLERIDEE FÜR FRANKFURT" color={YELLOW} icon="plus" size={26} />
					</In>
					<div style={{position: 'absolute', left: 0, right: 0, top: 452, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, frage * 1.6), translate: `0 ${(1 - frage) * 24}px`}}>
						<Raum text="CLIP FERTIG –" size={58} color="#FFFFFF" depth={8} glow={0.2} />
					</div>
					{/* „UND DANN?“ unter dem Handy */}
					<div style={{position: 'absolute', left: 0, right: 0, top: 1066, display: 'flex', justifyContent: 'center', opacity: Math.min(1, frage * 1.6) * (1 - proj), scale: String(0.85 + 0.15 * frage)}}>
						<Raum text="UND DANN?" size={84} color={YELLOW} side={Z.goldSeite} depth={11} glow={0.4} />
					</div>
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1074, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: Math.min(1, proj * 1.6)}}>
						<In at={atStadt} dy={20} style={{position: 'relative'}}>
							<Pill text="STADT FRANKFURT" color={FARBE.stadt} icon="users" size={26} />
						</In>
						<In at={atDss} dy={20} style={{position: 'relative'}}>
							<Pill text="DIGITALSCHOOLSTORY" color={FARBE.daten} icon="school" size={26} />
						</In>
					</div>
					<In at={atDss + 8} dy={14} style={{left: 0, right: 0, top: 1160, display: 'flex', justifyContent: 'center'}}>
						<Pill text={`${STATUS.angekuendigt} · SMART-CITY-VORHABEN`} color={COLORS.text} icon="megaphone" size={22} />
					</In>
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} volume={0.6} />
			<Sfx name="notify.soft" at={atFertig + 4} volume={0.7} />
			<Sfx name="headline.accent" at={atProj} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Zeitplan */

export const StartScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 100);
	const t = frame / Math.max(1, durationInFrames);
	const at17 = wordFrame(cues, '17.', b1.from + 6) - 4;
	const atStart = wordFrame(cues, 'Start', b1.from + 50) - 4;
	const atAnf = wordFrame(cues, 'Anfang', b1.from + 70) - 4;
	const atPart = wordFrame(cues, 'Projektpartner', b2.from + 2) - 4;
	const atFeb = wordFrame(cues, 'Februar', b2.from + 30) - 4;
	const s1 = ease(frame, Math.min(2, at17 - 6), 16);
	const path = interpolate(frame, [atStart - 6, atAnf + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const s2 = ease(frame, atAnf - 2, 14);
	const s3 = ease(frame, atFeb - 2, 14);
	const head = useSpring(atStart, 12, 160);
	const sway = Math.sin(frame / 40) * 3;
	// Pfad zwischen den Blättern (Bildschirmkoordinaten)
	const P0: [number, number] = [258, 720];
	const P1: [number, number] = [822, 720];
	const d = `M${P0[0]},${P0[1]} C${P0[0] + 150},${P0[1] - 190} ${P1[0] - 150},${P1[1] - 190} ${P1[0]},${P1[1]}`;
	const dot = (u: number): [number, number] => {
		const q = 1 - u;
		return [q * q * q * P0[0] + 3 * q * q * u * (P0[0] + 150) + 3 * q * u * u * (P1[0] - 150) + u * u * u * P1[0], q * q * q * P0[1] + 3 * q * q * u * (P0[1] - 190) + 3 * q * u * u * (P1[1] - 190) + u * u * u * P1[1]];
	};
	const [dx, dy] = dot(path);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 44%, ${withAlpha(FARBE.daten, 0.12)}, rgba(0,0,0,0) 70%)`}} />
			<SceneTag text="ZEITPLAN" color={FARBE.daten} icon="clock" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center', opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 24}px`}}>
				<Raum text="START GEPLANT: 2027" size={66} color="#FFFFFF" depth={9} glow={0.25} />
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={d} fill="none" stroke={withAlpha(FARBE.daten, 0.35)} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
				<path d={d} fill="none" stroke={FARBE.daten} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${path} 1`} />
				{path > 0 && path < 1 ? <circle cx={dx} cy={dy} r={12} fill={FARBE.daten} style={{filter: `drop-shadow(0 0 12px ${FARBE.daten})`}} /> : null}
			</svg>
			<div style={{position: 'absolute', left: 258 - 150, top: 560 + Math.sin(frame / 30) * 4}}>
				<DatumBlatt tag="17" monat="DEZ" jahr="2026" color={FARBE.stadt} w={300} label={`PROJEKT ${STATUS.angekuendigt}`} icon="megaphone" rotY={14 + sway} rotX={8} on={s1} glow={0.35 + 0.4 * ease(frame, at17, 10) * (1 - path)} />
			</div>
			<div style={{position: 'absolute', left: 822 - 150, top: 560 - Math.sin(frame / 30) * 4}}>
				<DatumBlatt tag="?" monat="ANFANG" jahr="2027" color={FARBE.daten} w={300} label={`START ${STATUS.geplant}`} icon="clock" rotY={-14 - sway} rotX={8} on={s2} glow={0.4 + 0.4 * s2 * (1 - s3)} />
			</div>
			{/* Februar laut Projektpartner – Monat genannt, Tag offen */}
			<div style={{position: 'absolute', left: 600, top: 980, opacity: Math.min(1, s3 * 1.5), translate: `0 ${(1 - s3) * 40}px`}}>
				<DatumBlatt tag="?" monat="FEB" jahr="2027" color={YELLOW} w={170} rotY={-18 - sway} rotX={10} glow={0.5} />
			</div>
			<In at={atPart} dx={-30} dy={0} style={{left: LAYOUT.left + 10, top: 1000, width: 500}}>
				<Panel color={YELLOW} style={{padding: '14px 18px'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 1, color: YELLOW}}>LAUT PROJEKTPARTNER</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 29, lineHeight: 1.2, color: COLORS.text}}>„ab Februar 2027“</div>
					<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.62)}}>DigitalSchoolStory · LinkedIn</div>
				</Panel>
			</In>
			<In at={atFeb + 12} dy={14} style={{left: 0, right: 0, top: 1186, display: 'flex', justifyContent: 'center'}}>
				<Pill text="KEIN GENAUER STARTTAG VERÖFFENTLICHT" color={FARBE.offen} icon="info" size={22} dashed />
			</In>
			<Sfx name="page.turn" at={Math.max(2, at17 - 4)} volume={1} />
			<Sfx name="data.click" at={atFeb} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Stadtdaten-Ebenen über der Karte */

const EBENEN_ORDER: DatenId[] = ['raum', 'luft', 'klima', 'mobilitaet', 'verkehr'];

export const DatenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const atDaten = wordFrame(cues, 'Stadtdaten', c1.from + 26) - 6;
	const atVerk = wordFrame(cues, 'Verkehr', c1.from + 60) - 4;
	const atKlima = wordFrame(cues, 'Klima', c1.from + 76) - 4;
	const atLuft = wordFrame(cues, 'Luftqualität', c1.from + 90) - 4;
	const cam = interpolateCamera(frame, [{frame: 0, cam: LABOR_CAMS.weit}, {frame: Math.max(atDaten + 30, durationInFrames * 0.55), cam: LABOR_CAMS.ebenen}, {frame: durationInFrames + 10, cam: {...LABOR_CAMS.ebenen, rotate: -20, zoom: 0.9}}], EASE_IN_OUT);
	const hiOf = (id: DatenId) => {
		if (id === 'verkehr') return ease(frame, atVerk, 8) * (1 - ease(frame, atKlima, 8));
		if (id === 'klima') return ease(frame, atKlima, 8) * (1 - ease(frame, atLuft, 8));
		if (id === 'luft') return ease(frame, atLuft, 8);
		return 0;
	};
	const ebenen: Ebene[] = EBENEN_ORDER.map((id, i) => ({id, on: interpolate(frame, [atDaten - 10 + i * 5, atDaten + 18 + i * 5], [0, 1], {...clamp, easing: EASE_OUT}), hi: hiOf(id)}));
	const head = useSpring(Math.max(2, atDaten - 6), 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte camera={cam} ebenen={ebenen} glow={0.4} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(5,10,30,0.92) 0%, rgba(5,10,30,0.5) 24%, rgba(5,10,30,0) 40%, rgba(5,10,30,0) 62%, rgba(5,10,30,0.85) 82%, rgba(5,10,30,0.95) 100%)'}} />
			<SceneTag text="STADTDATEN" color={FARBE.daten} icon="line" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 24}px`}}>
				<Raum text="MIT ECHTEN" size={56} color="#FFFFFF" depth={8} glow={0.2} />
				<Raum text="STADTDATEN" size={78} color={FARBE.daten} side="#11524C" depth={11} glow={0.35} />
			</div>
			{/* Legende der Datenarten (gleiche Reihenfolge wie die Ebenen, oben = höchste Ebene) */}
			<div style={{position: 'absolute', left: LAYOUT.left, top: 1000, width: LAYOUT.width, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10}}>
				{DATENARTEN.map((a, i) => {
					const id = a.id as DatenId;
					const hi = hiOf(id);
					const on = ease(frame, atDaten + i * 5, 10);
					return (
						<div key={a.id} style={{opacity: Math.min(1, on * 1.5), translate: `0 ${(1 - on) * 20 - 8 * hi}px`, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 16, background: hi > 0.2 ? withAlpha(DATEN_FARBEN[id], 0.28) : 'rgba(6,12,30,0.92)', border: `2.5px solid ${DATEN_FARBEN[id]}`, boxShadow: `0 10px 24px rgba(0,0,0,0.5), 0 0 ${30 * hi}px ${withAlpha(DATEN_FARBEN[id], 0.6)}`, scale: String(1 + 0.08 * hi)}}>
							<div style={{width: 18, height: 18, borderRadius: 5, background: DATEN_FARBEN[id]}} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{a.label}</span>
						</div>
					);
				})}
			</div>
			<In at={atDaten + 30} dy={10} style={{left: 0, right: 0, top: 1140, display: 'flex', justifyContent: 'center'}}>
				<Pill text={DATEN_HINWEIS} color={FARBE.offen} icon="info" size={19} dashed />
			</In>
			<In at={atLuft + 6} dy={10} style={{left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '6px 14px', borderRadius: 12, background: 'rgba(6,12,30,0.86)', border: `2px solid ${withAlpha(FARBE.daten, 0.6)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.86)}}>{PROJEKT.smartCityStelle}</div>
			</In>
			<Sfx name="map.zoom" at={Math.max(6, atDaten - 4)} volume={0.6} />
			<Sfx name="graph.rise" at={atDaten + 14} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Riedberg – kleiner Stadtwald (Beispiel) */

export const RiedbergScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c2 = cue(cues, 'c2', 0);
	const atRied = wordFrame(cues, 'Riedberg', c2.from + 14) - 4;
	const atKoen = wordFrame(cues, 'könnten', c2.from + 30) - 4;
	const atWald = wordFrame(cues, 'Stadtwälder', c2.from + 70) - 6;
	const atKlima = wordFrame(cues, 'Klima', c2.from + 90) - 4;
	const start: PlaneCamera = {...LABOR_CAMS.ebenen, rotate: -20, zoom: 0.9};
	const cam = interpolateCamera(frame, [{frame: 0, cam: start}, {frame: Math.max(28, atRied + 10), cam: {...LABOR_CAMS.riedberg, zoom: 3.6, tilt: 52}}, {frame: durationInFrames + 10, cam: LABOR_CAMS.riedberg}], EASE_IN_OUT);
	const lower = 1 - interpolate(frame, [0, 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const ebenen: Ebene[] = lower > 0 ? EBENEN_ORDER.map((id) => ({id, on: lower})) : [];
	const wald = interpolate(frame, [atWald - 14, atWald + 26], [0, 1], clamp);
	const [rx, ry] = laborXY(...RIEDBERG_LL);
	const klima = ease(frame, Math.min(atKlima, atWald + 12), 14);
	const schule = ease(frame, atRied - 4, 12);
	const markers: PlaneBillboard[] = [
		{key: 'schule', x: rx, y: ry, node: schule > 0 ? <div style={{position: 'absolute', left: -90, top: -108, opacity: Math.min(1, schule * 1.5), scale: String(0.6 + 0.4 * schule), transformOrigin: '50% 100%'}}><SchulBau width={180} /></div> : null},
		{key: 'label', x: rx, y: ry, node: <div style={{position: 'absolute', left: 70, top: -60}}><Ortsmarke text={RIEDBERG.schule} sub="Schule laut Projektmitteilung" color={YELLOW} on={ease(frame, atRied, 12)} side="right" /></div>},
		{
			key: 'klima',
			x: rx - 16,
			y: ry + 4,
			z: 30,
			node: klima > 0 ? (
				<svg width={420} height={220} viewBox="0 0 420 220" style={{position: 'absolute', left: -210, top: -214, opacity: klima, overflow: 'visible'}}>
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M${40 + i * 30} 190 C ${120 + i * 20} ${40 - i * 10}, ${300 - i * 20} ${40 - i * 10}, ${380 - i * 30} 190`} fill="none" stroke={withAlpha(FARBE.daten, 0.75 - i * 0.18)} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 16" strokeDashoffset={-frame * 2.2 - i * 10} />
					))}
					<path d="M372 176 L382 192 L364 194" fill="none" stroke={FARBE.daten} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			) : null,
		},
	];
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte camera={cam} ebenen={ebenen} wald={wald} riedberg={ease(frame, atRied, 20)} markers={markers} glow={0.3} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(5,10,30,0.94) 0%, rgba(5,10,30,0.55) 26%, rgba(5,10,30,0) 42%, rgba(5,10,30,0) 62%, rgba(5,10,30,0.85) 82%, rgba(5,10,30,0.95) 100%)'}} />
			<SceneTag text={STATUS.beispiel} color={FARBE.gruen} icon="info" />
			<In at={atKoen} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 384}}>
				<Panel color={FARBE.gruen} style={{padding: '16px 22px'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1.2, color: FARBE.gruen}}>{RIEDBERG.status}</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1.08, color: COLORS.text, marginTop: 4}}>
						{RIEDBERG.frage[0]}
						<br />
						<span style={{color: FARBE.gruen}}>{RIEDBERG.frage[1]}</span>
					</div>
				</Panel>
			</In>
			<In at={atWald + 2} dy={14} style={{left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center'}}>
				<Pill text={RIEDBERG.schwerpunkt.toUpperCase()} color={FARBE.daten} icon="info" size={22} />
			</In>
			<Illu text={RIEDBERG.hinweis} top={1186} left={LAYOUT.left + 86} opacity={ease(frame, atWald, 10)} />
			<Sfx name="map.zoom" at={4} volume={0.55} />
			<Sfx name="map.location" at={atRied + 2} volume={0.9} />
			<Sfx name="reveal.accent" at={atWald + 6} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Arbeitsweise → Kurzvideo */

const STEP_ICON: Record<string, P2IconName> = {daten: 'line', beobachtung: 'pin', loesung: 'plus', video: 'clock'};
const STEP_COLOR: Record<string, string> = {daten: FARBE.daten, beobachtung: FARBE.daten, loesung: YELLOW, video: YELLOW};
const STEP_TEXT: Record<string, string> = {daten: 'Stadtdaten auswerten', beobachtung: 'eigene Beobachtungen vergleichen', loesung: 'Lösungsvorschläge entwickeln', video: 'Ergebnisse erklären'};
const STEP_LABEL = ['DATEN', 'BEOBACHTUNG', 'LÖSUNG', 'KURZVIDEO'] as const;
const STEP_IDS = ['daten', 'beobachtung', 'loesung', 'video'] as const;

export const ProzessScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', 90);
	const t = frame / Math.max(1, durationInFrames);
	const atVergl = Math.max(2, wordFrame(cues, 'vergleichen', d1.from + 6) - 6);
	const atBeob = wordFrame(cues, 'Beobachtungen', d1.from + 30) - 4;
	const atLoes = wordFrame(cues, 'Lösungen', d1.from + 60) - 4;
	const atVideo = wordFrame(cues, 'Videos', d2.from + 30) - 6;
	const atErk = Math.min(atVideo - 10, wordFrame(cues, 'Erklärt', d2.from) - 4);
	const at60 = wordFrame(cues, '60', d2.from + 40) - 4;
	const atKi = wordFrame(cues, 'KI', d2.from + 80) - 4;
	const atDs = wordFrame(cues, 'Datenschutz', d2.from + 96) - 4;
	// aktiver Schritt (fließend): 0 Daten · 1 Beobachtung · 2 Lösung · 3 Video
	const act = interpolate(frame, [atVergl, atBeob, atLoes, atErk], [0, 1, 2, 3], {...clamp, easing: EASE_IN_OUT});
	const phone = interpolate(frame, [atErk, atErk + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const railTop = 590 - 190 * phone;
	const railScale = 1 - 0.5 * phone;
	const story = interpolate(frame, [atErk + 4, atVideo + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const leiste = ease(frame, at60, 14);
	const head = useSpring(atVergl, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 200} color={YELLOW} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 50%, ${withAlpha(YELLOW, 0.08)}, rgba(0,0,0,0) 70%)`}} />
			<SceneTag text="ARBEITSWEISE · GEPLANT" color={YELLOW} icon="school" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center', opacity: Math.min(1, head * 1.6) * (1 - phone), translate: `0 ${(1 - head) * 20}px`}}>
				<Raum text="VON DER FRAGE ZUR IDEE" size={56} color="#FFFFFF" depth={8} glow={0.2} />
			</div>
			{/* 3D-Schiene: Karten im Halbkreis, aktiver Schritt vorn */}
			<div style={{position: 'absolute', left: 0, right: 0, top: railTop, height: 320, scale: String(railScale), transformOrigin: '50% 0%', perspective: 1400}}>
				{STEP_IDS.map((id, i) => {
					const rel = i - act;
					const on = ease(frame, Math.max(0, atVergl - 8) + i * 4, 12);
					const x = 540 + rel * 340;
					const ry = -rel * 28;
					const z = -Math.abs(rel) * 180;
					const hi = Math.max(0, 1 - Math.abs(rel));
					const c = STEP_COLOR[id];
					return (
						<div key={id} style={{position: 'absolute', left: x - 170, top: 0, width: 340, opacity: Math.min(1, on * 1.6) * (Math.abs(rel) > 2.2 ? 0 : 1), transform: `translateZ(${z}px) rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>
							<div style={{height: 300, boxSizing: 'border-box', borderRadius: 28, padding: '26px 22px', background: `linear-gradient(160deg, ${withAlpha(c, 0.2 + 0.2 * hi)}, rgba(8,12,34,0.94) 55%)`, border: `3px solid ${withAlpha(c, 0.5 + 0.5 * hi)}`, boxShadow: `0 30px 60px rgba(0,0,0,0.55), 0 0 ${40 * hi}px ${withAlpha(c, 0.4)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: withAlpha(c, 0.9)}}>SCHRITT {i + 1}</div>
								<div style={{width: 88, height: 88, borderRadius: 24, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
									<P2Icon name={STEP_ICON[id]} size={54} color="#081024" stroke={2.8} />
								</div>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COLORS.text, whiteSpace: 'nowrap'}}>{STEP_LABEL[i]}</div>
								<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.15, textAlign: 'center', color: withAlpha('#FFFFFF', 0.75)}}>{STEP_TEXT[id]}</div>
							</div>
						</div>
					);
				})}
			</div>
			{/* Daten ↔ Beobachtung */}
			<In at={atBeob + 6} dy={10} out={1 - phone} style={{left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center'}}>
				<Pill text="STADTDATEN ↔ EIGENE BEOBACHTUNG" color={FARBE.daten} icon="pin" size={24} />
			</In>
			{/* Storyboard-Felder fliegen ins Handy */}
			{phone > 0
				? STORY_ICONS.map((k, i) => {
						const col = i % 3;
						const row = Math.floor(i / 3);
						const sx = 150 + col * 300 + (row ? 40 : -40);
						const sy = 640 + row * 300;
						const u = Math.max(0, Math.min(1, story * 1.4 - i * 0.07));
						const x = sx + (540 - sx) * u;
						const y = sy + (760 - sy) * u;
						return (
							<div key={k} style={{position: 'absolute', left: x - 70, top: y - 50, opacity: phone * (1 - u * 0.9), scale: String(1 - 0.6 * u), rotate: `${(1 - u) * (i % 2 ? 6 : -6)}deg`}}>
								<Skizze kind={k} w={140} color={i % 2 ? YELLOW : FARBE.daten} />
							</div>
						);
					})
				: null}
			{phone > 0 ? (
				<div style={{position: 'absolute', left: 540 - 105, top: 560 + (1 - phone) * 120, opacity: Math.min(1, phone * 1.4)}}>
					<ClipHandy w={210} rotY={-8 + 6 * Math.sin(frame / 50)} rotX={4}>
						<ClipScreen t={frame} done={Math.min(1, story)} label="60–90 SEKUNDEN" />
					</ClipHandy>
				</div>
			) : null}
			{phone > 0 ? (
				<div style={{position: 'absolute', left: 280, top: 1012, opacity: ease(frame, at60 - 6, 10)}}>
					<ClipLeiste w={520} on={leiste} play={story} />
					<div style={{marginTop: 4, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, color: withAlpha('#FFFFFF', 0.7)}}>{CLIP.laengeHinweis}</div>
				</div>
			) : null}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1126, display: 'flex', justifyContent: 'center', gap: 12}}>
				<In at={atKi} dy={16} style={{position: 'relative'}}>
					<Pill text={CLIP.themen[0]} color={FARBE.stadt} icon="info" size={23} />
				</In>
				<In at={atDs} dy={16} style={{position: 'relative'}}>
					<Pill text={CLIP.themen[1]} color={FARBE.stadt} icon="shield" size={23} />
				</In>
			</div>
			<Illu text={CLIP.hinweis} top={1196} left={LAYOUT.left + 60} opacity={phone} />
			<Sfx name="whoosh.short" at={atLoes} volume={0.5} />
			<Sfx name="whoosh.short" at={atErk + 4} volume={0.5} />
			<Sfx name="number.reveal" at={at60 + 2} volume={1.2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: vier Schulen vorgesehen */

const SCHULEN_START: PlaneCamera = {...LABOR_CAMS.riedberg, zoom: 3.2, tilt: 52};

export const SchulenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 120);
	const atVorg = wordFrame(cues, 'vorgesehen', e1.from + 24) - 4;
	const atGym = wordFrame(cues, 'Gymnasium', e1.from + 40) - 4;
	const atFuer = wordFrame(cues, 'Fürstenbergerschule', e1.from + 70) - 4;
	const atAnni = wordFrame(cues, 'Anni-Albers-Schule', e1.from + 100) - 4;
	const atGes = wordFrame(cues, 'Gesamtschule', e2.from + 8) - 4;
	const cam = interpolateCamera(frame, [{frame: 0, cam: SCHULEN_START}, {frame: Math.max(atGym + 10, 40), cam: LABOR_CAMS.schulen}, {frame: durationInFrames + 10, cam: {...LABOR_CAMS.schulen, rotate: -10, zoom: 2.25}}], EASE_IN_OUT);
	const pinAt = {riedberg: atGym, fuerstenberger: atFuer, anni: atAnni} as const;
	const hiOf = (a: number, b: number) => ease(frame, a, 8) * (1 - ease(frame, b, 8));
	const hi = {riedberg: hiOf(atGym, atFuer), fuerstenberger: hiOf(atFuer, atAnni), anni: hiOf(atAnni, atGes)} as const;
	const sides = {riedberg: 'right', fuerstenberger: 'left', anni: 'left'} as const;
	const dys = {riedberg: 0, fuerstenberger: -74, anni: -18} as const;
	const markers: PlaneBillboard[] = SCHULEN.filter((s) => s.pin !== 'keiner').map((s) => {
		const [x, y] = laborXY(s.lat!, s.lon!);
		const id = s.id as 'riedberg' | 'fuerstenberger' | 'anni';
		return {
			key: s.id,
			x,
			y,
			node: <Ortsmarke text={s.name} sub={s.pin === 'stammsitz' ? s.hinweis : `${s.art} · ${s.viertel}`} color={s.pin === 'stammsitz' ? FARBE.stadt : YELLOW} on={ease(frame, pinAt[id], 12)} dashed={s.pin === 'stammsitz'} side={sides[id]} hi={hi[id]} dy={dys[id]} />,
		};
	});
	const zahl = useSpring(Math.max(2, Math.min(atVorg - 2, wordFrame(cues, 'Vier', e1.from) + 6)), 12, 160);
	const ges = ease(frame, atGes, 12);
	const benannt = [atGym, atFuer, atAnni].filter((a) => frame >= a).length;
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte camera={cam} markers={markers} glow={0.5} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(5,10,30,0.94) 0%, rgba(5,10,30,0.55) 24%, rgba(5,10,30,0) 38%, rgba(5,10,30,0) 62%, rgba(5,10,30,0.85) 80%, rgba(5,10,30,0.95) 100%)'}} />
			<SceneTag text="SCHULEN" color={YELLOW} icon="school" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: Math.min(1, zahl * 1.6), translate: `0 ${(1 - zahl) * 20}px`}}>
				<Raum text={`${SCHULEN_ZAHL.vorgesehen} SCHULEN VORGESEHEN`} size={56} color="#FFFFFF" depth={8} glow={0.25} />
				{/* vier Plätze: benannt = gefüllt, offen = gestrichelt */}
				<div style={{display: 'flex', gap: 14}}>
					{[0, 1, 2, 3].map((i) => {
						const filled = i < benannt;
						const isGes = i === 3;
						return (
							<div key={i} style={{width: 66, height: 66, borderRadius: 18, border: `3px ${isGes ? 'dashed' : 'solid'} ${isGes ? FARBE.offen : YELLOW}`, background: filled ? withAlpha(YELLOW, 0.28) : 'rgba(6,12,30,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(filled ? 1 : 0.92), boxShadow: filled ? `0 0 20px ${withAlpha(YELLOW, 0.5)}` : 'none'}}>
								{isGes ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: FARBE.offen, opacity: 0.4 + 0.6 * ges}}>?</span> : <P2Icon name="school" size={38} color={filled ? YELLOW : withAlpha(YELLOW, 0.35)} stroke={2.6} />}
							</div>
						);
					})}
				</div>
			</div>
			<In at={atGes} dy={20} style={{left: LAYOUT.left + 40, width: LAYOUT.width - 80, top: 1094}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 20, background: 'rgba(6,12,30,0.94)', border: `3px dashed ${FARBE.offen}`, boxShadow: '0 16px 36px rgba(0,0,0,0.55)'}}>
					<div style={{width: 56, height: 56, borderRadius: 16, border: `3px dashed ${FARBE.offen}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: FARBE.offen}}>?</div>
					<div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>GESAMTSCHULE</div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1, color: FARBE.offen}}>{STATUS.nichtBenannt} · KEIN KARTENPUNKT</div>
					</div>
				</div>
			</In>
			<In at={atGes + 16} dy={12} style={{left: 0, right: 0, top: 1192, display: 'flex', justifyContent: 'center'}}>
				<Pill text={SCHULEN_KERN} color={YELLOW} icon="school" size={24} />
			</In>
			<Sfx name="map.zoom" at={6} volume={0.5} />
			<Sfx name="map.marker" at={atGym + 2} volume={0.6} />
			<Sfx name="map.marker" at={atFuer + 2} volume={0.6} />
			<Sfx name="map.marker" at={atAnni + 2} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Ergebnisse → Stadt → Diskussion */

const ROLLEN_COLORS = [FARBE.daten, FARBE.stadt, '#FF9B5A', YELLOW] as const;
const ROLLEN = [DANACH.runde[0], DANACH.runde[1], DANACH.runde[2], 'SCHÜLERIDEEN'] as const;
const ROLLEN_ICON: P2IconName[] = ['info', 'gavel', 'users', 'plus'];

export const DanachScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 120);
	const t = frame / Math.max(1, durationInFrames);
	const atDanach = Math.max(2, wordFrame(cues, 'danach', f1.from) - 4);
	const atErg = wordFrame(cues, 'Ergebnisse', f1.from + 20) - 4;
	const atVerw = wordFrame(cues, 'Stadtverwaltung', f1.from + 50) - 4;
	const atBet = wordFrame(cues, 'Beteiligungsprozesse', f1.from + 80) - 4;
	const atFach = wordFrame(cues, 'Fachleute', f2.from) - 4;
	const atPol = wordFrame(cues, 'Politik', f2.from + 14) - 4;
	const atGes = wordFrame(cues, 'Stadtgesellschaft', f2.from + 26) - 4;
	const atDisk = wordFrame(cues, 'diskutieren', f2.from + 50) - 4;
	const flug = interpolate(frame, [atErg, atVerw + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const saal = interpolate(frame, [f2.from - 10, f2.from + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const head = useSpring(atDanach, 12, 160);
	const kern = useSpring(atDisk - 2, 12, 160);
	// Dokument fliegt vom Handy (links unten) zum Römer (rechts)
	const docX = 120 + (560 - 120) * flug;
	const docY = 760 - 220 * Math.sin(Math.PI * flug) + (640 - 760) * flug;
	const roomCam: ConferenceCam = {x: interpolate(frame, [f2.from, durationInFrames], [-0.3, 0.3], clamp), z: interpolate(frame, [f2.from - 10, durationInFrames], [-4.5, -2.5], {...clamp, easing: EASE_IN_OUT})};
	const focus = frame >= atDisk ? -1 : frame >= atGes ? 2 : frame >= atPol ? 1 : frame >= atFach ? 0 : -1;
	const rolleAt = [atFach, atPol, atGes, atFach + 4];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			{saal < 1 ? (
				<AbsoluteFill style={{opacity: 1 - saal}}>
					<Raumbuehne t={t} frame={frame + 400} color={FARBE.stadt} />
					<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 60% 46%, ${withAlpha(FARBE.stadt, 0.14)}, rgba(0,0,0,0) 70%)`}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center', opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 20}px`}}>
						<Raum text="UND DANACH?" size={84} color={YELLOW} side={Z.goldSeite} depth={11} glow={0.35} />
					</div>
					{/* Handy links */}
					<div style={{position: 'absolute', left: 70, top: 640, opacity: 1 - 0.5 * flug}}>
						<ClipHandy w={150} rotY={18} rotX={4}>
							<ClipScreen t={frame} />
						</ClipHandy>
					</div>
					{/* Römer = Stadtverwaltung (symbolisch) */}
					<div style={{position: 'absolute', left: 560, top: 560, width: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: ease(frame, Math.max(0, atErg - 6), 12)}}>
						<div style={{filter: `drop-shadow(0 0 ${20 + 30 * ease(frame, atVerw, 10)}px ${withAlpha(FARBE.stadt, 0.55)})`}}>
							<RoemerFacade width={360} lit={0.6 + 0.4 * ease(frame, atVerw, 10)} />
						</div>
						<In at={atVerw} dy={12} style={{position: 'relative'}}>
							<Pill text={DANACH.ziel[0]} color={FARBE.stadt} icon="users" size={24} />
						</In>
						<In at={atBet} dy={12} style={{position: 'relative'}}>
							<Pill text="BETEILIGUNGSPROZESSE" color={FARBE.stadt} icon="chat" size={24} />
						</In>
					</div>
					{flug > 0 && flug < 1 ? (
						<div style={{position: 'absolute', left: docX, top: docY, width: 260, rotate: `${-8 + 16 * flug}deg`, scale: String(1 - 0.4 * flug)}}>
							<DokEbene color={YELLOW} typ="ERGEBNISSE" icon="doc" w={260} on={1} style={{position: 'relative'}}>
								<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
									{[0.9, 0.7, 0.8].map((wd, i) => (
										<div key={i} style={{height: 10, width: `${wd * 100}%`, borderRadius: 5, background: withAlpha('#FFFFFF', 0.3)}} />
									))}
								</div>
							</DokEbene>
						</div>
					) : null}
					<Illu text={DANACH.roemerHinweis} top={1190} left={LAYOUT.left + 70} />
				</AbsoluteFill>
			) : null}
			{saal > 0 ? (
				<AbsoluteFill style={{opacity: saal}}>
					<ConferenceRoom cam={roomCam} focus={focus} colors={ROLLEN_COLORS} people={0.6} light={1} seed="sc40" />
					<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.9) 0%, rgba(6,8,24,0.5) 30%, rgba(6,8,24,0.15) 50%, rgba(6,8,24,0.3) 70%, rgba(6,8,24,0.9) 100%)'}} />
					{ROLLEN.map((r, i) => {
						const [sx, sy] = conferencePoint(roomCam, i, 3.4);
						const on = ease(frame, rolleAt[i], 10);
						if (on <= 0 || sx < 60 || sx > 1020) return null;
						return (
							<div key={r} style={{position: 'absolute', left: Math.max(200, Math.min(880, sx)), top: i < 2 ? sy + 70 : sy - 96, translate: '-50% 0', opacity: Math.min(1, on * 1.5), scale: String(0.8 + 0.2 * on + (focus === i ? 0.08 : 0))}}>
								<Pill text={r} color={ROLLEN_COLORS[i]} icon={ROLLEN_ICON[i]} size={i === 3 ? 20 : 22} />
							</div>
						);
					})}
					<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, kern * 1.6), translate: `0 ${(1 - kern) * 20}px`}}>
						<Raum text="IDEEN SOLLEN" size={62} color="#FFFFFF" depth={8} glow={0.2} />
						<Raum text="DISKUTIERT WERDEN" size={66} color={FARBE.stadt} side="#3A2D7A" depth={10} glow={0.35} />
						<span style={{marginTop: 6, padding: '5px 14px', borderRadius: 12, background: 'rgba(6,12,30,0.88)', fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: withAlpha('#FFFFFF', 0.82)}}>{DANACH.quelle}</span>
					</div>
					<Illu text={DANACH.roemerHinweis} top={1190} left={LAYOUT.left + 70} />
				</AbsoluteFill>
			) : null}
			<SceneTag text="RÜCKKOPPLUNG · GEPLANT" color={FARBE.stadt} icon="chat" />
			<Sfx name="paper.move" at={atErg + 2} volume={0.6} />
			<Sfx name="whoosh.short" at={f2.from - 6} volume={0.45} />
			<Sfx name="reveal.accent" at={atDisk} volume={1} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Kette – Umsetzung offen */

export const OffenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 0);
	const g2 = cue(cues, 'g2', 90);
	const t = frame / Math.max(1, durationInFrames);
	const atAuto = wordFrame(cues, 'automatisch', g1.from + 20) - 4;
	const atBes = wordFrame(cues, 'beschlossen', g1.from + 40) - 4;
	const atUms = wordFrame(cues, 'umgesetzt', g1.from + 60) - 4;
	const atMit = Math.max(atUms + 8, wordFrame(cues, 'Mitreden', g2.from) - 4);
	const atOffen = wordFrame(cues, 'offen', g2.from + 50) - 4;
	const kern = useSpring(atMit, 12, 160);
	const shrink = interpolate(frame, [atMit - 4, atMit + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const nodes = [...KETTE, SCHLUSS.offen];
	const nodeColors = [FARBE.daten, YELLOW, YELLOW, FARBE.stadt, FARBE.offen];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 600} color={FARBE.offen} />
			<SceneTag text="EINORDNUNG" color={FARBE.offen} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left + 30, width: LAYOUT.width - 60, top: 380 - 20 * shrink, scale: String(1 - 0.28 * shrink), transformOrigin: '50% 0%', perspective: 1400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				{nodes.map((n, i) => {
					const last = i === nodes.length - 1;
					const on = ease(frame, i * 5 + (last ? Math.max(0, atAuto - 26) : 0), 12);
					const c = nodeColors[i];
					return (
						<React.Fragment key={n}>
							{i > 0 ? <div style={{width: 4, height: 26, borderRadius: 2, background: last ? 'transparent' : withAlpha(c, 0.8), borderLeft: last ? `4px dashed ${FARBE.offen}` : undefined, opacity: on}} /> : null}
							<div style={{opacity: Math.min(1, on * 1.6), transform: `rotateX(${(1 - on) * 60}deg) translateZ(${last ? 0 : -i * 6}px)`, transformOrigin: '50% 0%', width: last ? 640 : 480, boxSizing: 'border-box', padding: '14px 18px', borderRadius: 20, background: last ? 'rgba(6,12,30,0.9)' : `linear-gradient(150deg, ${withAlpha(c, 0.24)}, rgba(8,12,34,0.94) 60%)`, border: `3px ${last ? 'dashed' : 'solid'} ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 16px 34px rgba(0,0,0,0.5)'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: last ? 34 : 38, letterSpacing: 1, color: last ? FARBE.offen : COLORS.text, whiteSpace: 'nowrap'}}>{last ? `${n} ?` : n}</span>
							</div>
						</React.Fragment>
					);
				})}
			</div>
			{/* „nicht automatisch“ */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1010 - 120 * shrink, display: 'flex', justifyContent: 'center', gap: 12, opacity: 1 - shrink}}>
				<In at={atBes} dy={14} style={{position: 'relative'}}>
					<Pill text="BESCHLUSS: OFFEN" color={FARBE.offen} icon="gavel" size={24} dashed />
				</In>
				<In at={atUms} dy={14} style={{position: 'relative'}}>
					<Pill text="UMSETZUNG: OFFEN" color={FARBE.offen} icon="info" size={24} dashed />
				</In>
			</div>
			<In at={atAuto} dy={10} out={1 - shrink} style={{left: 0, right: 0, top: 1090, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, textShadow: '0 4px 16px rgba(0,0,0,0.9)'}}>NICHTS PASSIERT AUTOMATISCH</span>
			</In>
			<div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, kern * 1.6), scale: String(0.85 + 0.15 * kern)}}>
				<Raum text="MITREDEN ≠" size={82} color="#FFFFFF" depth={10} glow={0.25} />
				<Raum text="ENTSCHEIDEN" size={88} color={YELLOW} side={Z.goldSeite} depth={12} glow={0.4} />
				<div style={{marginTop: 12, opacity: ease(frame, atOffen, 10)}}>
					<Pill text="WAS DARAUS WIRD: OFFEN" color={FARBE.offen} icon="info" size={24} dashed />
				</div>
			</div>
			<Sfx name="stamp.factcheck" at={atBes + 2} volume={0.8} />
			<Sfx name="impact.subtle" at={atMit + 2} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Kommentarfrage über der Skyline */

const F_START: WorldCam = {...MAIN_CAMS.weit, y: 110, pitch: 4};
const F_END: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3};

export const FrageScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const q1 = cue(cues, 'q1', 0);
	const atWeg = wordFrame(cues, 'Schulweg', q1.from + 30) - 4;
	const atViert = wordFrame(cues, 'Viertel', q1.from + 50) - 4;
	const atKomm = wordFrame(cues, 'Kommentare', q1.from + 90) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	const frage = useSpring(2, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.88) 0%, rgba(4,8,24,0.55) 26%, rgba(4,8,24,0.3) 46%, rgba(4,8,24,0.4) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<Lichtstaub t={frame + 900} n={18} color={YELLOW} opacity={0.6} />
			<SceneTag text="EURE IDEEN" color={YELLOW} icon="chat" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, frage * 1.6), translate: `0 ${(1 - frage) * 40}px`, scale: String(0.88 + 0.12 * frage)}}>
				<Raum text={SCHLUSS.frage[0]} size={80} color="#FFFFFF" depth={9} glow={0.25} />
				<Raum text={SCHLUSS.frage[1]} size={82} color={YELLOW} side={Z.goldSeite} depth={12} glow={0.4} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 800, display: 'flex', justifyContent: 'center', gap: 14}}>
				<In at={atWeg} dy={16} style={{position: 'relative'}}>
					<Pill text="EUER SCHULWEG" color={FARBE.daten} icon="route" size={26} />
				</In>
				<In at={atViert} dy={16} style={{position: 'relative'}}>
					<Pill text="EUER VIERTEL" color={FARBE.gruen} icon="pin" size={26} />
				</In>
			</div>
			<In at={atKomm} dy={16} style={{left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center'}}>
				<Pill text="SCHREIBT'S IN DIE KOMMENTARE" color={YELLOW} icon="chat" size={26} />
			</In>
			<Sfx name="reveal.accent" at={4} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Abo-Aufruf */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atNach = Math.max(2, wordFrame(cues, 'Nachrichten', c.from + 10) - 8);
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_END}, {frame: durationInFrames, cam: {...F_END, x: 1050, y: 95}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 900} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.84) 0%, rgba(4,8,24,0.42) 24%, rgba(4,8,24,0.55) 45%, rgba(4,8,24,0.62) 75%, rgba(4,8,24,0.9) 100%)'}} />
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

/** für Tests/Infografik: Höhe der obersten Datenebene */
export const OBERSTE_EBENE_Z = ebeneZ(EBENEN_ORDER.length - 1, 1);
