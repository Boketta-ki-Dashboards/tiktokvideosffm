import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {CityPlane, cityPlaneXY} from '../../../components/map/CityPlane';
import type {CityMapData} from '../../../components/map/CityStreetMap';
import {interpolateCamera, type PlaneBillboard} from '../../../components/map/TiltedPlane';
import gutleutMap from '../../../data/maps/frankfurt-gutleut-milchsack.json';
import {FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, projectWorld, Waldstadion, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {SBahnTrain} from '../../frankfurt-erklaert-gratis-nahverkehr/visuals/Transport';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {GoldPartikel, Illu, In, Panel, Pill, RED, Raum, SceneTag, Shade, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {COVER, OUTRO, STAND} from '../content';
import {WEEKEND_COVER_LAYOUT} from '../cover-layout';
import {FARBE, SAMSTAG, SONNTAG, type TagId} from '../data/fakten';
import {ClubHalle, FreiTicket, FunkWellen, IndustrieFassade, RadioGeraet, StadionKonzert, TicketKombi, TribuenenSchnitt, WEEKEND_KARTE, WochenendKarte, ZeitUhr} from '../visuals/Weekend';

/**
 * #38 „Was geht am Wochenende in Frankfurt?“ – FRANKFURT WEEKEND, die Stadt nach Sonnenuntergang: Skyline → Wochenendkalender →
 * Deutsche Bank Park (Flug über Main und Stadtwald) → Konzertlicht im Stadion → Gutleut (OSM-Karte) → Industriehalle mit zwei Bühnen →
 * Freikarte → Radiowellen → Skyline. Farbwelten: Samstag Gold/Bordeaux/Creme, Sonntag Cyan/Violett/Elektrisch.
 * Alles stilisiert und gekennzeichnet; keine Originalaufnahmen, keine Künstlerporträts, keine Verfügbarkeitsangaben.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const F = FARBE;
const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});
const GUT_MAP = gutleutMap as unknown as CityMapData;
const GUT_K = 0.62;

const Welt: React.FC<{cam: WorldCam; t: number; lights?: number}> = ({cam, t, lights = 1}) => <MainWelt camera={cam} t={t} markt={0} lights={lights} nebel={0.6} />;

/** Zwei Lichtwelten: links warm (Samstag), rechts kühl (Sonntag). */
const ZweiWelten: React.FC<{opacity?: number}> = ({opacity = 1}) => (
	<AbsoluteFill style={{opacity, background: `radial-gradient(ellipse 60% 42% at 22% 60%, ${withAlpha(F.gold, 0.28)} 0%, transparent 70%), radial-gradient(ellipse 60% 42% at 78% 60%, ${withAlpha(F.violett, 0.3)} 0%, transparent 70%)`, mixBlendMode: 'screen'}} />
);

/** Kalenderfenster SA/SO aus den Daten (eine Quelle). */
const Karte: React.FC<{id: TagId; t: number; rotY?: number; lit?: number; badgeOn?: number; check?: number}> = ({id, t, rotY = 0, lit = 0, badgeOn = 0, check = 0}) =>
	id === 'samstag' ? (
		<WochenendKarte tag={SAMSTAG.tag} datum={SAMSTAG.datum} titel={SAMSTAG.name} ort={SAMSTAG.ort} zeit={`BEGINN ${SAMSTAG.beginn}`} motiv="stadion" color={F.gold} t={t} rotY={rotY} lit={lit} check={check} />
	) : (
		<WochenendKarte tag={SONNTAG.tag} datum={SONNTAG.datum} titel={SONNTAG.name} ort={`${SONNTAG.ort} · Gutleut`} zeit={`SHOW ${SONNTAG.buehne}`} motiv="buehne" color={F.cyan} t={t} rotY={rotY} lit={lit} badge="EINTRITT FREI" badgeOn={badgeOn} check={check} />
	);

/** Zwei Karten nebeneinander, Mitte bei x 540; `scale` skaliert um die obere Mitte. */
const KartenPaar: React.FC<{t: number; top: number; scale: number; on?: (i: number) => number; lit?: (i: number) => number; badgeOn?: number; check?: (i: number) => number; gap?: number}> = ({t, top, scale, on = () => 1, lit = () => 0, badgeOn = 0, check = () => 0, gap = 44}) => {
	const w = WEEKEND_KARTE.w * scale;
	const total = 2 * w + gap;
	return (
		<div style={{position: 'absolute', left: 540 - total / 2, top, width: total, height: WEEKEND_KARTE.h * scale, display: 'flex', gap}}>
			{(['samstag', 'sonntag'] as TagId[]).map((id, i) => {
				const s = on(i);
				const bob = Math.sin(t / 24 + i * 1.6) * 5;
				return (
					<div key={id} style={{width: w, height: WEEKEND_KARTE.h * scale, opacity: Math.min(1, s * 1.6), translate: `${(1 - s) * (i ? 120 : -120)}px ${(1 - s) * 60 + bob}px`}}>
						<div style={{transformOrigin: '0 0', scale: String(scale)}}>
							<Karte id={id} t={t + i * 40} rotY={(i ? -8 : 8) + (1 - s) * (i ? -40 : 40)} lit={lit(i)} badgeOn={i ? badgeOn : 0} check={check(i)} />
						</div>
					</div>
				);
			})}
		</div>
	);
};

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {...MAIN_CAMS.ost, cy: 1180};

/** Titelbild: nächtliche Skyline über dem Main, „WAS GEHT AM WOCHENENDE?“, zwei Kalenderfenster (SA Stadion | SO Bühne), „1 TIPP KOSTENLOS“. */
export const WeekendCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cards?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cards = true}) => {
	const frame = useCurrentFrame();
	const L = WEEKEND_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={COVER_CAM} t={frame} /> : null}
			{stage ? <ZweiWelten /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.6 * text}) 0%, rgba(4,8,24,${0.5 * text}) 18%, rgba(4,8,24,${0.78 * text}) 30%, rgba(4,8,24,${0.7 * text}) 44%, rgba(4,8,24,${0.42 * text}) 58%, rgba(4,8,24,${0.6 * text}) 72%, rgba(4,8,24,${0.86 * text}) 100%)`}} />
			{stage ? <GoldPartikel t={frame} n={30} opacity={0.6 * text} top={820} bottom={1300} /> : null}
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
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
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: F.gold, side: F.goldSeite},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={12} glow={0.35} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: F.creme, textShadow: '0 4px 18px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				{cards ? <KartenPaar t={frame} top={L.kartenTop} scale={L.kartenScale} badgeOn={0} gap={48} /> : null}
				<div style={{position: 'absolute', left: 0, right: 0, top: L.freiTop, height: L.freiBottom - L.freiTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 26px', borderRadius: 18, background: `linear-gradient(135deg, ${F.cyan}, ${F.violett})`, border: '3px solid #FFFFFF', boxShadow: `0 14px 30px rgba(0,0,0,0.5), 0 0 34px ${withAlpha(F.cyan, 0.5)}`}}>
						<P2Icon name="check" size={32} color="#07061C" stroke={3.4} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1.5, color: '#07061C', whiteSpace: 'nowrap'}}>{COVER.frei}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 70, right: L.sideMin - 70, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${F.gold}`}}>
							<P2Icon name="info" size={26} color={F.gold} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene A: Titelbild → Wochenendkalender über dem Main */

const E_END: WorldCam = {...MAIN_CAMS.anflug, y: 90, pitch: 8, cy: 1100};
const E_CARD_TOP = 640;
const E_CARD_SCALE = 0.9;

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const L = WEEKEND_COVER_LAYOUT;
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 80);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atWochenende = wordFrame(cues, 'Wochenende', a1.from + 20) - 4;
	const atZwei = Math.max(a2.from, wordFrame(cues, 'zwei', a2.from + 10) - 4);
	const atFrei = wordFrame(cues, 'freiem', atZwei + 40) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: COVER_CAM},
			{frame: morphAt, cam: {...COVER_CAM, x: COVER_CAM.x - 60}},
			{frame: atWochenende + 16, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 8, cam: E_END},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const title = useSpring(morphAt + 2, 12, 150);
	const sub = useSpring(atWochenende, 12, 160);
	// Kalenderfenster wandern aus dem Titelbild an ihre Szenenposition
	const k = interpolate(frame, [morphAt, morphAt + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cardTop = interpolate(k, [0, 1], [L.kartenTop, E_CARD_TOP]);
	const cardScale = interpolate(k, [0, 1], [L.kartenScale, E_CARD_SCALE]);
	const lit = (i: number) => interpolate(frame, [atZwei + i * 5, atZwei + i * 5 + 8, atZwei + i * 5 + 22], [0, 1, 0.35], clamp);
	const badge = ease(frame, atFrei, 12);
	const push = interpolate(frame, [durationInFrames - 20, durationInFrames + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} />
			<ZweiWelten />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.45) 26%, rgba(4,8,24,0.2) 46%, rgba(4,8,24,0.35) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<GoldPartikel t={frame} n={30} opacity={0.6} top={820} bottom={1300} />
			{frame < morphAt + 14 ? <WeekendCover morph={morph} meta={meta} stage={false} cards={false} /> : null}
			<div style={{position: 'absolute', inset: 0, transformOrigin: '30% 46%', scale: String(1 + push * 1.4), opacity: 1 - push * 0.7}}>
				<KartenPaar t={frame} top={cardTop} scale={cardScale} lit={lit} badgeOn={badge} gap={interpolate(k, [0, 1], [48, 40])} />
			</div>
			{after ? (
				<>
					<SceneTag text="WOCHENENDE · 19.–20.12." color={F.gold} icon="clock" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - push}}>
						<div style={{opacity: Math.min(1, title * 1.6), scale: String(0.6 + 0.4 * title), translate: `0 ${(1 - title) * 50}px`}}>
							<Raum text="NOCH KEINE PLÄNE?" size={84} color="#FFFFFF" depth={12} glow={0.3} />
						</div>
						<div style={{marginTop: 10, opacity: Math.min(1, sub * 1.6), translate: `0 ${(1 - sub) * 26}px`}}>
							<Raum text="FRANKFURT WEEKEND" size={60} color={F.gold} side={F.goldSeite} depth={9} glow={0.35} />
						</div>
					</div>
					<In at={atZwei + 2} dy={16} style={{left: 0, right: 0, top: 1140, display: 'flex', justifyContent: 'center'}} out={1 - push}>
						<Pill text="2 ABENDTIPPS · SA + SO" color={F.creme} icon="check" size={30} />
					</In>
					<Illu top={1226} text="ILLUSTRATION · STILISIERT" opacity={1 - push} />
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} volume={0.6} />
			<Sfx name="page.turn" at={atZwei} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B1: Flug über Main und Stadtwald zum Deutsche Bank Park */

const FLIGHT = {
	river: {x: 0, y: 330, z: -1700, pitch: 15},
	forest: {x: 20, y: 300, z: -800, pitch: 21, yaw: -2},
	stadium: {x: 30, y: 240, z: -470, pitch: 22, yaw: -3, cy: 1060},
} satisfies Record<string, WorldCam>;

const OrtsMarke: React.FC<{top: string; title: string; sub: string; color: string; on: number; small?: boolean}> = ({top, title, sub, color, on, small = false}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.7 + 0.3 * on), transformOrigin: '50% 100%'}}>
		<div style={{padding: small ? '4px 12px 6px' : '8px 18px 10px', borderRadius: 16, background: 'rgba(8,10,28,0.95)', border: `3px solid ${color}`, textAlign: 'center', whiteSpace: 'nowrap', boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 24px ${withAlpha(color, 0.35)}`}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: small ? 16 : 20, letterSpacing: 1.3, color}}>{top}</div>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: small ? 24 : 36, color: COLORS.text}}>{title}</div>
			{sub ? <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: small ? 17 : 22, color: COLORS.textMuted}}>{sub}</div> : null}
		</div>
		<div style={{width: 4, height: small ? 22 : 40, background: `linear-gradient(${color}, ${withAlpha(color, 0.1)})`}} />
		<div style={{width: small ? 14 : 22, height: small ? 14 : 22, borderRadius: 11, marginTop: -5, background: color, border: '3px solid #FFFFFF', boxShadow: `0 0 20px ${withAlpha(color, 0.9)}`}} />
	</div>
);

export const StadionScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const atSa = Math.max(2, wordFrame(cues, 'Samstag', b1.from) - 4);
	const atPark = wordFrame(cues, 'Deutsche', b1.from + 20) - 6;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: FLIGHT.river},
			{frame: Math.round(durationInFrames * 0.45), cam: FLIGHT.forest},
			{frame: durationInFrames + 8, cam: FLIGHT.stadium},
		],
		EASE_IN_OUT,
	);
	const head = useSpring(atSa, 12, 170);
	const mark = ease(frame, atPark, 10);
	const p = projectWorld(cam, [0, 46, 0]);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="world" t={frame} lights={0.9} glow={0.7} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 50% 30% at 50% 62%, ${withAlpha(F.gold, 0.32)} 0%, transparent 70%)`, mixBlendMode: 'screen'}} />
			<Shade top={0.85} mid={0.05} bottom={0.75} />
			<GoldPartikel t={frame + 100} n={24} opacity={0.5} top={500} bottom={1200} seed="st" />
			<SceneTag text="SAMSTAG · TIPP 1" color={F.gold} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 388, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 40}px`}}>
				<Raum text="SAMSTAG · 19.12." size={88} color={F.gold} side={F.goldSeite} depth={13} glow={0.4} />
			</div>
			{p && mark > 0 ? (
				<div style={{position: 'absolute', left: p.x, top: p.y, translate: '-50% -100%'}}>
					<OrtsMarke top="SAMSTAG · AB 16 UHR" title={SAMSTAG.ort.toUpperCase()} sub={SAMSTAG.adresse} color={F.gold} on={mark} />
				</div>
			) : null}
			<Illu top={1200} />
			<Sfx name="map.zoom" at={atPark} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B2: Konzertlicht im Stadion, Programm, „RUND 500 MUSIKER“ */

const ProgrammZeile: React.FC<{rolle: string; name: string; zusatz: string; on: number; color: string}> = ({rolle, name, zusatz, on, color}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: Math.min(1, on * 1.6), translate: `${(1 - on) * -40}px 0`}}>
		<span style={{width: 10, height: 52, borderRadius: 5, background: color}} />
		<div style={{display: 'flex', flexDirection: 'column'}}>
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 2, color}}>{rolle}</span>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: COLORS.text}}>{name}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{zusatz}</span>
		</div>
	</div>
);

export const KonzertScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b2 = cue(cues, 'b2', 0);
	const atHr3 = Math.max(2, wordFrame(cues, 'hr3', b2.from) - 4);
	const atPub = wordFrame(cues, 'Publikum', atHr3 + 30) - 4;
	const atAlec = wordFrame(cues, 'Alec', atPub + 10) - 4;
	const atStreet = wordFrame(cues, 'StreetLive', atAlec + 30) - 4;
	const at500 = wordFrame(cues, '500', atStreet + 30);
	const atGrand = wordFrame(cues, 'Grand', at500 + 10) - 4;
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cam: WorldCam = {x: -40 + 60 * p, y: 23 + 2 * p, z: -74 + 10 * p, pitch: 9 - 2 * p, yaw: 10 - 16 * p, f: 1000, cy: 1040};
	const title = useSpring(atHr3, 12, 160);
	const zaehlStart = atStreet + 6;
	const n = Math.round(interpolate(frame, [zaehlStart, at500], [0, SAMSTAG.musiker], {...clamp, easing: EASE_OUT}));
	const musikerOn = interpolate(frame, [zaehlStart, at500 + 4], [0, 1], clamp);
	const big = ease(frame, zaehlStart, 10);
	const warm = interpolate(frame, [0, 16], [0.4, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="interior" t={frame} lights={0.55} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${withAlpha('#2A0A18', 0.55)} 0%, ${withAlpha(F.bordeaux, 0.18)} 45%, transparent 70%)`}} />
			<StadionKonzert cam={cam} t={frame} warm={warm} musiker={SAMSTAG.musiker} musikerOn={musikerOn} />
			<Shade top={0.86} mid={0.12} bottom={0.7} />
			<GoldPartikel t={frame + 300} n={30} opacity={0.55} top={700} bottom={1250} seed="kz" />
			<SceneTag text="SAMSTAG · KONZERT" color={F.gold} icon="megaphone" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, title * 1.6), translate: `0 ${(1 - title) * 40}px`}}>
				<Pill text="HR3" color={F.gold} size={26} solid />
				<Raum text="WEIHNACHTSSINGEN" size={64} color={F.creme} side={F.goldSeite} depth={11} glow={0.35} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 1.5, color: F.goldHell}}>{SAMSTAG.erstmals.toUpperCase()}</span>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left - 14, top: 588, width: 480, padding: '12px 14px', borderRadius: 20, background: withAlpha('#0A0612', 0.62 * Math.min(1, ease(frame, atPub, 10) * 1.5)), display: 'flex', flexDirection: 'column', gap: 16}}>
				<ProgrammZeile rolle="MITSINGEN" name="DAS PUBLIKUM" zusatz={SAMSTAG.liederbuch} on={ease(frame, atPub, 12)} color={F.creme} />
				<ProgrammZeile rolle={SAMSTAG.programm[0].rolle} name={SAMSTAG.programm[0].name.toUpperCase()} zusatz={SAMSTAG.programm[0].zusatz} on={ease(frame, atAlec, 12)} color={F.gold} />
				<ProgrammZeile rolle="BAND" name={SAMSTAG.programm[1].name.toUpperCase()} zusatz="Band" on={ease(frame, atStreet, 12)} color={F.gold} />
			</div>
			<div style={{position: 'absolute', right: 150, top: 600, width: 330, padding: '10px 0 12px', borderRadius: 22, background: withAlpha('#0A0612', 0.62), display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, big * 1.6), scale: String(0.8 + 0.2 * big)}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: F.goldHell}}>RUND</span>
				<Raum text={String(n)} size={150} color={F.gold} side={F.goldSeite} depth={16} glow={0.5} shine={interpolate(frame, [at500, at500 + 30], [0, 1], clamp)} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text}}>MUSIKER</span>
				<span style={{opacity: ease(frame, atGrand, 10), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: F.gold}}>THE GRAND JAM</span>
				<span style={{marginTop: 6, opacity: ease(frame, at500 + 4, 10), fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, lineHeight: 1.25, color: COLORS.textMuted, textAlign: 'center'}}>
					Punkte symbolisch
					<br />
					1 Punkt = 1 Musiker
					<br />
					keine Besucherzahl
				</span>
			</div>
			<Illu top={1256} text="ILLUSTRATION · KEINE ORIGINALAUFNAHME" />
			<Sfx name="impact.statistic" at={at500} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B3: Uhr 16 → 18 Uhr, Stadion wechselt zu Konzertlicht */

const orbitCam = (deg: number, r: number, h: number, pitch: number, f = 1000, cy = 960): WorldCam => {
	const a = (deg * Math.PI) / 180;
	return {x: r * Math.sin(a), y: h, z: -r * Math.cos(a), yaw: -deg, pitch, f, cy};
};

const ZeitKarte: React.FC<{zeit: string; label: string; color: string; on: number; aktiv: number}> = ({zeit, label, color, on, aktiv}) => (
	<div style={{width: 380, padding: '14px 18px', borderRadius: 22, background: Z.panel, border: `3px solid ${withAlpha(color, 0.4 + 0.6 * aktiv)}`, boxShadow: `0 18px 40px rgba(0,0,0,0.5), 0 0 ${20 + 30 * aktiv}px ${withAlpha(color, 0.15 + 0.35 * aktiv)}`, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 30}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 84, lineHeight: 1, color}}>{zeit}</span>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 2, color: COLORS.text}}>{label}</span>
	</div>
);

export const ZeitenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b3 = cue(cues, 'b3', 0);
	const at16 = wordFrame(cues, '16', b3.from + 10) - 2;
	const at18 = wordFrame(cues, '18', at16 + 20) - 2;
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const cam = orbitCam(6 + 10 * p, 700, 260, 17, 1000, 1190);
	const time = interpolate(frame, [0, at16, at18], [15.6, 16, 18], {...clamp, easing: EASE_IN_OUT});
	const lights = interpolate(frame, [at16, at18 + 6], [0.3, 1], clamp);
	const uhr = useSpring(0, 12, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Waldstadion camera={cam} mode="stadium" t={frame} lights={lights} glow={0.3 + 0.5 * lights} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 26% at 50% 80%, ${withAlpha(F.gold, 0.3 * lights)} 0%, transparent 70%)`, mixBlendMode: 'screen'}} />
			<Shade top={0.86} mid={0.25} bottom={0.6} />
			<SceneTag text="SAMSTAG · ZEITEN" color={F.gold} icon="clock" />
			<div style={{position: 'absolute', left: 540 - 170, top: 392, opacity: Math.min(1, uhr * 1.6), scale: String(0.8 + 0.2 * uhr)}}>
				<ZeitUhr size={340} time={time} from={16} arcTo={Math.max(16, time)} color={F.gold} marks={[{h: 16, label: 'e', on: ease(frame, at16, 8)}, {h: 18, label: 'b', on: ease(frame, at18, 8)}]} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', gap: 26}}>
				<ZeitKarte zeit={SAMSTAG.einlass} label="EINLASS" color={F.creme} on={ease(frame, at16 - 2, 10)} aktiv={interpolate(frame, [at16, at16 + 6, at18], [0, 1, 0.3], clamp)} />
				<ZeitKarte zeit={SAMSTAG.beginn} label="BEGINN" color={F.gold} on={ease(frame, at18 - 2, 10)} aktiv={ease(frame, at18, 8)} />
			</div>
			<In at={at18 + 8} dy={12} style={{left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center'}}>
				<Pill text={`ENDE ${SAMSTAG.ende.toUpperCase()} · LAUT BESUCHERINFO`} color={F.goldHell} size={22} />
			</In>
			<Illu top={1200} />
			<Sfx name="impact.subtle" at={at18} volume={0.5} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B4: Tribünenschnitt + Preise laut Preisliste */

const preisZahl = (frame: number, from: number, to: number, wert: number) => {
	const v = interpolate(frame, [from, to], [0, wert], {...clamp, easing: EASE_OUT});
	return `${v.toFixed(2).replace('.', ',')} €`;
};

const PreisKachel: React.FC<{preis: string; titel: string; zusatz: string; color: string; on: number; hi: number}> = ({preis, titel, zusatz, color, on, hi}) => (
	<div style={{width: 420, padding: '14px 18px 16px', borderRadius: 22, background: Z.panel, border: `3px solid ${withAlpha(color, 0.5 + 0.5 * hi)}`, boxShadow: `0 18px 40px rgba(0,0,0,0.5), 0 0 ${18 + 30 * hi}px ${withAlpha(color, 0.12 + 0.3 * hi)}`, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 30}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 78, lineHeight: 1, color}}>{preis}</span>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>{titel}</span>
		<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{zusatz}</span>
	</div>
);

export const TicketsScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const b4 = cue(cues, 'b4', 0);
	const atListe = Math.max(2, wordFrame(cues, 'Preisliste', b4.from) - 4);
	const atOber = wordFrame(cues, 'Oberrang', atListe + 10) - 4;
	const atErw = wordFrame(cues, 'Erwachsene', atOber + 10) - 4;
	const at1990 = wordFrame(cues, '19,90', atErw + 10);
	const atJug = wordFrame(cues, 'Jugendliche', at1990 + 10) - 4;
	const at1790 = wordFrame(cues, '17,90', atJug + 20);
	const ober = SAMSTAG.preise[0];
	const unter = SAMSTAG.preise[1];
	const schnitt = useSpring(0, 13, 160);
	const hiOber = ease(frame, atOber, 10);
	return (
		<AbsoluteFill style={{backgroundColor: '#0E0614', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 50% at 50% 40%, ${withAlpha(F.bordeaux, 0.35)} 0%, transparent 70%), linear-gradient(#12081C, #07040E)`}} />
			<GoldPartikel t={frame + 500} n={30} opacity={0.5} top={380} bottom={1250} seed="tk" />
			<SceneTag text="SAMSTAG · TICKETS" color={F.gold} icon="doc" />
			<In at={atListe} dy={12} style={{left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center'}}>
				<Pill text={SAMSTAG.preisQuelle.toUpperCase()} color={F.gold} icon="doc" size={28} />
			</In>
			<div style={{position: 'absolute', left: 540 - 390, top: 468, opacity: Math.min(1, schnitt * 1.6), translate: `0 ${(1 - schnitt) * 40}px`, rotate: `x ${10 * (1 - schnitt)}deg`}}>
				<TribuenenSchnitt w={780} hiOber={hiOber} hiUnter={0} t={frame} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 972, display: 'flex', justifyContent: 'center', gap: 26}}>
				<PreisKachel preis={preisZahl(frame, atErw, at1990, 19.9)} titel="ERWACHSENE" zusatz={`${ober.rang} · ${ober.kat} · Vollzahler`} color={F.gold} on={ease(frame, atErw, 10)} hi={ease(frame, at1990, 8)} />
				<PreisKachel preis={preisZahl(frame, atJug, at1790, 17.9)} titel="JUGENDLICHE" zusatz={`${SAMSTAG.jugendAlter} · ${ober.rang}`} color={F.creme} on={ease(frame, atJug, 10)} hi={ease(frame, at1790, 8)} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1178, display: 'flex', justifyContent: 'center', opacity: ease(frame, at1790 + 8, 10)}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>
					{unter.rang} ({unter.kat}): {unter.vollzahler} · Kinder {SAMSTAG.kindAlter}: {ober.kind}
				</span>
			</div>
			<In at={at1790 + 14} dy={10} style={{left: 0, right: 0, top: 1224, display: 'flex', justifyContent: 'center'}}>
				<Pill text={SAMSTAG.verfuegbarkeit.toUpperCase()} color="#FFB547" icon="alert" size={24} dashed />
			</In>
			<Illu top={476} left={540 - 380} text="ILLUSTRATION · TRIBÜNE SCHEMATISCH" />
			<Sfx name="number.reveal" at={at1990} volume={0.65} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B5: Ticket dreht sich → RMV-Kombiticket vor der Fahrt aktivieren */

const K_CAM: WorldCam = {...MAIN_CAMS.weit, y: 60, pitch: 2, cy: 1240};

export const KombiScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b5 = cue(cues, 'b5', 0);
	const atVerf = Math.max(2, wordFrame(cues, 'Verfügbarkeit', b5.from) - 6);
	const atKombi = wordFrame(cues, 'Kombiticket', atVerf + 10) - 6;
	const atBus = wordFrame(cues, 'Bus', atKombi + 10) - 4;
	const atFahrt = wordFrame(cues, 'Fahrt', atBus + 10) - 4;
	const flip = interpolate(frame, [atKombi, atKombi + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const aktiv = interpolate(frame, [atFahrt, atFahrt + 6], [0, 1], clamp);
	const ticket = useSpring(0, 12, 160);
	const zugX = interpolate(frame, [0, durationInFrames + 8], [1150, -900], clamp);
	const impuls = interpolate(frame, [atBus, atBus + 10, atBus + 30], [0, 1, 0.4], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={K_CAM} t={frame + 400} lights={0.9} />
			<Shade top={0.9} mid={0.3} bottom={0.55} />
			<div style={{position: 'absolute', left: zugX, top: 1040, filter: `drop-shadow(0 0 ${16 * impuls}px ${withAlpha(F.cyan, 0.9)})`}}>
				<SBahnTrain width={1500} lit={0.6 + 0.4 * impuls} line="S" />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 6, background: `linear-gradient(90deg, transparent, ${withAlpha(F.cyan, 0.9 * impuls)}, transparent)`}} />
			<SceneTag text="SAMSTAG · ANREISE" color={F.gold} icon="line" />
			<In at={atVerf} dy={12} style={{left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center'}}>
				<Pill text="VORHER: VERFÜGBARKEIT PRÜFEN" color="#FFB547" icon="alert" size={28} dashed />
			</In>
			<div style={{position: 'absolute', left: 540 - 360, top: 488, opacity: Math.min(1, ticket * 1.6), translate: `0 ${(1 - ticket) * 60}px`}}>
				<TicketKombi flip={flip} aktiv={aktiv} t={frame} rotX={8 + 4 * Math.sin(frame / 30)} />
			</div>
			<In at={atBus} dy={12} style={{left: 0, right: 0, top: 830, display: 'flex', justifyContent: 'center'}}>
				<Pill text="BUS & BAHN · KOMBITICKET" color={F.cyan} icon="line" size={28} />
			</In>
			<div style={{position: 'absolute', left: 0, right: 0, top: 912, display: 'flex', justifyContent: 'center', opacity: ease(frame, atFahrt + 4, 10)}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted, textAlign: 'center'}}>Aktivieren frühestens 7 Tage vorher · App oder Ticketbereich</span>
			</div>
			<Illu top={1246} text="SYMBOLISCHE DARSTELLUNG · KEIN ECHTES TICKET" />
			<Sfx name="data.click" at={atFahrt} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C1/C2: Kartenflug ins Gutleutviertel – Landungsbrücken */

export const GutleutScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 45);
	const atSo = Math.max(2, wordFrame(cues, 'Sonntag', c1.from) - 4);
	const atViertel = wordFrame(cues, 'Gutleutviertel', atSo + 10) - 4;
	const atLB = Math.max(c2.from, wordFrame(cues, 'Landungsbrücken', c2.from) - 6);
	const at294 = wordFrame(cues, '294', atLB + 20) - 4;
	const atVirus = wordFrame(cues, 'VirusMusikRadio', at294 + 20) - 6;
	const [lx, ly] = cityPlaneXY(GUT_MAP, GUT_K, SONNTAG.at);
	const [gx, gy] = cityPlaneXY(GUT_MAP, GUT_K, SONNTAG.galluswarte);
	const cam = interpolateCamera(
		frame,
		[
			{frame: 0, cam: {x: (lx + gx) / 2, y: (ly + gy) / 2 + 60, zoom: 0.62, tilt: 40, rotate: 14}},
			{frame: atLB + 8, cam: {x: lx + 10, y: ly + 40, zoom: 1.3, tilt: 54, rotate: 4}},
			{frame: durationInFrames + 10, cam: {x: lx + 20, y: ly + 50, zoom: 1.42, tilt: 56, rotate: -2}},
		],
		EASE_IN_OUT,
	);
	const lOn = ease(frame, atLB, 10);
	const gOn = interpolate(frame, [6, 16, atLB, atLB + 10], [0, 0.9, 0.9, 0], clamp);
	const bOn = ease(frame, at294, 10);
	const head = useSpring(atSo, 12, 170);
	const pulse = (frame % 40) / 40;
	const markers: PlaneBillboard[] = [
		{key: 'g', x: gx, y: gy, z: 4, node: <OrtsMarke top="S-BAHN" title="GALLUSWARTE" sub="" color="#9AA6CC" on={gOn} small />},
		{key: 'l', x: lx, y: ly, z: 6, node: <OrtsMarke top="SONNTAG · 20.12." title={SONNTAG.ort.toUpperCase()} sub={SONNTAG.adresse} color={F.cyan} on={lOn} />},
	];
	return (
		<AbsoluteFill style={{backgroundColor: '#070A22', overflow: 'hidden'}}>
			<CityPlane
				map={GUT_MAP}
				k={GUT_K}
				camera={cam}
				anchor={[540, 1000]}
				floors={6}
				tint={F.violett}
				spots={[{at: SONNTAG.at, color: F.cyan, radius: 70, on: lOn, pulse}]}
				highlightStreets={[{name: 'Gutleutstraße', color: F.cyan, on: ease(frame, atViertel, 14) * 0.9}]}
				ground={{parks: '#10302E', water: '#173A80'}}
				markers={markers}
			/>
			<Shade top={0.92} mid={0.1} bottom={0.85} />
			<SceneTag text="SONNTAG · TIPP 2" color={F.cyan} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * 40}px`}}>
				<Raum text="SONNTAG · 20.12." size={88} color={F.cyan} side={F.clubSeite} depth={13} glow={0.4} />
				<div style={{opacity: ease(frame, atViertel, 10)}}>
					<Pill text="LIVE IM GUTLEUT" color={F.violett} icon="megaphone" size={30} />
				</div>
			</div>
			<In at={atVirus} dy={18} style={{left: LAYOUT.left, top: 1040, width: LAYOUT.width}}>
				<Panel color={F.cyan} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '14px 18px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: COLORS.text}}>{SONNTAG.nameLang.toUpperCase()}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, color: F.cyan}}>{SONNTAG.titel}</span>
					<span style={{marginTop: 4, opacity: bOn, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>Bus 37 ab Hbf bis vor den Eingang · S-Bahn Galluswarte</span>
				</Panel>
			</In>
			<div style={{position: 'absolute', right: 158, top: 1240, fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, color: withAlpha('#FFFFFF', 0.7)}}>© OpenStreetMap-Mitwirkende</div>
			<Illu top={1236} text="KARTE · ORTE LAUT OSM UND VERANSTALTER" />
			<Sfx name="map.location" at={atLB} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C3: Clubhalle mit zwei Bühnen – 7 ACTS · 2 BÜHNEN */

export const BuehnenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const c3 = cue(cues, 'c3', 0);
	const atSieben = Math.max(2, wordFrame(cues, 'Sieben', c3.from) - 4);
	const atZwei = wordFrame(cues, 'zwei', atSieben + 20) - 4;
	const atBuehnen = wordFrame(cues, 'Bühnen', atZwei + 4) - 4;
	const genres = [
		{w: 'Funkrock', t: 'FUNKROCK', c: F.cyan},
		{w: 'House', t: 'HOUSE', c: F.violett},
		{w: 'Punk', t: 'PUNK', c: F.elektrisch},
	];
	let last = atBuehnen;
	const gAt = genres.map((g) => {
		last = wordFrame(cues, g.w, last + 6) - 4;
		return last;
	});
	const sieben = useSpring(atSieben, 12, 180);
	const zwei = useSpring(atZwei, 12, 180);
	const n7 = Math.round(interpolate(frame, [atSieben, atSieben + 12], [0, SONNTAG.acts.length], clamp));
	return (
		<AbsoluteFill style={{backgroundColor: '#07061C', overflow: 'hidden'}}>
			<ClubHalle t={frame} b1={ease(frame, atZwei, 10)} b2={ease(frame, atBuehnen, 10)} push={interpolate(frame, [0, 140], [0, 1], clamp)} />
			<Shade top={0.88} mid={0.05} bottom={0.4} />
			<SceneTag text="SONNTAG · LINE-UP" color={F.cyan} icon="users" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center', gap: 40}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, sieben * 1.6), scale: String(0.7 + 0.3 * sieben)}}>
					<Raum text={String(n7)} size={130} color={F.cyan} side={F.clubSeite} depth={14} glow={0.45} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: COLORS.text}}>ACTS</span>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, zwei * 1.6), scale: String(0.7 + 0.3 * zwei)}}>
					<Raum text={String(SONNTAG.buehnen)} size={130} color={F.violett} side={F.clubSeite} depth={14} glow={0.45} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: COLORS.text}}>BÜHNEN</span>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 616, display: 'flex', justifyContent: 'center', gap: 16}}>
				{genres.map((g, i) => {
					const on = ease(frame, gAt[i], 8);
					return (
						<div key={g.t} style={{opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 24 + Math.sin(frame / 12 + i) * 4}px`, scale: String(0.7 + 0.3 * on)}}>
							<Pill text={g.t} color={g.c} size={28} />
						</div>
					);
				})}
			</div>
			<In at={atSieben + 4} dy={16} style={{left: LAYOUT.left, top: 1064, width: LAYOUT.width}}>
				<Panel color={F.cyan} style={{padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 1.5, color: F.cyan}}>LINE-UP LAUT VERANSTALTER · OHNE BÜHNEN- UND ZEITPLAN</span>
					<div style={{display: 'flex', flexWrap: 'wrap', gap: '6px 14px'}}>
						{SONNTAG.acts.map((a, i) => (
							<span key={a.name} style={{opacity: ease(frame, atSieben + 4 + i * 3, 8), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: i % 2 ? F.violett : COLORS.text}}>
								{a.name}
							</span>
						))}
					</div>
				</Panel>
			</In>
			<Illu top={1246} text="ILLUSTRATION · KEINE ORIGINALAUFNAHME" />
			<Sfx name="reveal.accent" at={atZwei + 2} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C4: Industriefassade, 19:00 Einlass & Radio · 19:30 Bühnenshow */

export const ZeitenSoScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c4 = cue(cues, 'c4', 0);
	const atEinlass = Math.max(2, wordFrame(cues, 'Einlass', c4.from) - 4);
	const at19 = wordFrame(cues, '19', atEinlass + 20) - 2;
	const atShow = wordFrame(cues, 'Bühnenshow', at19 + 10) - 4;
	const atHalb = wordFrame(cues, 'halb', atShow + 6) - 2;
	const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const neon = ease(frame, atEinlass, 12);
	const tor = ease(frame, atShow, 12);
	const bar = interpolate(frame, [at19, atHalb + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: '#05061C', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 78%, ${withAlpha(F.violett, 0.35)} 0%, transparent 70%), linear-gradient(#060A2A 0%, #0B0B30 60%, #05051A 100%)`}} />
			<div style={{position: 'absolute', left: 40, top: 700 - 20 * p, scale: String(1 + 0.04 * p)}}>
				<IndustrieFassade w={1000} t={frame} neon={neon} tor={tor} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1320, height: 600, background: 'linear-gradient(#05051A, #030312)'}} />
			<Shade top={0.85} mid={0.05} bottom={0.3} />
			<SceneTag text="SONNTAG · ZEITEN" color={F.cyan} icon="clock" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 388, display: 'flex', justifyContent: 'center', gap: 26}}>
				<ZeitKarte zeit={SONNTAG.einlass} label="EINLASS & RADIO" color={F.cyan} on={ease(frame, atEinlass, 10)} aktiv={interpolate(frame, [at19, at19 + 6, atHalb], [0, 1, 0.35], clamp)} />
				<ZeitKarte zeit={SONNTAG.buehne} label="BÜHNENSHOW" color={F.violett} on={ease(frame, atShow, 10)} aktiv={ease(frame, atHalb, 8)} />
			</div>
			<div style={{position: 'absolute', left: 150, right: 150, top: 590, height: 10, borderRadius: 5, background: withAlpha('#FFFFFF', 0.15)}}>
				<div style={{width: `${bar * 100}%`, height: '100%', borderRadius: 5, background: `linear-gradient(90deg, ${F.cyan}, ${F.violett})`, boxShadow: `0 0 16px ${withAlpha(F.cyan, 0.7)}`}} />
			</div>
			<In at={atEinlass + 6} dy={12} style={{left: 0, right: 0, top: 628, display: 'flex', justifyContent: 'center'}}>
				<Pill text={`${SONNTAG.ort.toUpperCase()} · MILCHSACKGELÄNDE`} color={F.cyan} icon="pin" size={24} />
			</In>
			<Illu top={1246} />
			<Sfx name="number.reveal" at={at19} volume={0.65} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C5: Freikarte aus der Tiefe – „0,00 €“ → „EINTRITT FREI“ */

export const FreiScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const c5 = cue(cues, 'c5', 0);
	const atFrei = wordFrame(cues, 'frei', c5.from + 10) - 2;
	const atGarantie = wordFrame(cues, 'garantiert', atFrei + 10) - 6;
	const z = interpolate(frame, [0, 16], [-900, 0], {...clamp, easing: EASE_OUT});
	const rotY = interpolate(frame, [0, 16, atFrei, atFrei + 12], [-50, 10, 10, 0], {...clamp, easing: EASE_OUT}) + Math.sin(frame / 20) * 3;
	const frei = interpolate(frame, [atFrei, atFrei + 8], [0, 1], clamp);
	const flash = interpolate(frame, [atFrei, atFrei + 3, atFrei + 16], [0, 1, 0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#07061C', overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, opacity: 0.45, filter: 'blur(3px)'}}>
				<ClubHalle t={frame + 200} b1={1} b2={1} />
			</div>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 50% 30% at 50% 44%, ${withAlpha(F.cyan, 0.25 + 0.35 * flash)} 0%, transparent 70%)`}} />
			<GoldPartikel t={frame + 700} n={36} opacity={0.55} top={420} bottom={1250} seed="fr" />
			<SceneTag text="SONNTAG · EINTRITT" color={F.cyan} icon="check" />
			<div style={{position: 'absolute', left: 540 - 380, top: 520, opacity: interpolate(frame, [0, 8], [0, 1], clamp)}}>
				<FreiTicket z={z} rotY={rotY} frei={frei} t={frame} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: frei, scale: String(0.8 + 0.2 * frei)}}>
				<Raum text="EINTRITT FREI" size={92} color={F.cyan} side={F.clubSeite} depth={13} glow={0.5} />
			</div>
			<In at={atGarantie} dy={14} style={{left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center'}}>
				<Pill text={SONNTAG.keineGarantie.toUpperCase()} color="#FFB547" icon="alert" size={32} dashed />
			</In>
			<Illu top={1246} text="SYMBOLISCHE DARSTELLUNG" />
			<Sfx name="impact.statistic" at={atFrei} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C6: Radiowellen über der Skyline – radio x · 91,8 MHz */

const R_CAM: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3, cy: 1240};

export const RadioScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c6 = cue(cues, 'c6', 0);
	const atLive = wordFrame(cues, 'live', c6.from + 20) - 4;
	const atRadio = wordFrame(cues, 'radio', atLive + 4) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: R_CAM}, {frame: durationInFrames + 8, cam: {...R_CAM, x: 980, y: 90}}], EASE_IN_OUT);
	const freq = interpolate(frame, [4, atRadio + 4], [88.2, 91.8], {...clamp, easing: EASE_OUT});
	const live = ease(frame, atLive, 6);
	const radio = useSpring(0, 12, 170);
	const head = useSpring(2, 12, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 800} lights={0.8} />
			<Shade top={0.9} mid={0.2} bottom={0.6} />
			<FunkWellen x={540} y={760} t={frame} on={interpolate(frame, [0, 8], [0.3, 1], clamp)} max={620} />
			<SceneTag text="SONNTAG · RADIO" color={F.cyan} icon="megaphone" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', justifyContent: 'center', opacity: Math.min(1, head * 1.6), scale: String(0.85 + 0.15 * head)}}>
				<Raum text={`AB ${SONNTAG.radio} UHR LIVE`} size={76} color="#FFFFFF" depth={11} glow={0.35} />
			</div>
			<div style={{position: 'absolute', left: 540 - 270, top: 560, opacity: Math.min(1, radio * 1.6), translate: `0 ${(1 - radio) * 50}px`}}>
				<RadioGeraet w={540} freq={freq} t={frame} live={live} />
			</div>
			<In at={atRadio} dy={14} style={{left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center'}}>
				<Pill text={`${SONNTAG.sender} · ${SONNTAG.frequenz}`} color={F.cyan} icon="megaphone" size={34} />
			</In>
			<In at={atRadio + 6} dy={12} style={{left: 0, right: 0, top: 990, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: COLORS.text}}>
					{SONNTAG.stream} · {SONNTAG.sendezeit}
				</span>
			</In>
			<Illu top={1246} />
			<Sfx name="notify.soft" at={atRadio} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Fazit: Wochenende steht → Kommentarfrage */

const F_START: WorldCam = {...MAIN_CAMS.weit, y: 110, pitch: 4};
const F_END: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const q1 = cue(cues, 'q1', 70);
	const atSingen = Math.max(2, wordFrame(cues, 'mitsingen', d1.from) - 4);
	const atFeiern = wordFrame(cues, 'feiern', atSingen + 10) - 4;
	const atSteht = wordFrame(cues, 'Wochenende', atFeiern + 6) - 4;
	const atFrage = Math.max(q1.from, wordFrame(cues, 'Stadion', q1.from) - 4);
	const atKomm = wordFrame(cues, 'Kommentare', atFrage + 40) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	const kartenOn = (i: number) => ease(frame, 2 + i * 5, 14);
	const check = (i: number) => ease(frame, i ? atFeiern : atSingen, 8);
	const frage = useSpring(atFrage, 12, 160);
	const hoch = interpolate(frame, [atFrage - 6, atFrage + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} />
			<ZweiWelten opacity={0.8} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.5) 26%, rgba(4,8,24,0.25) 46%, rgba(4,8,24,0.35) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<GoldPartikel t={frame + 900} n={30} opacity={0.55} top={500} bottom={1250} seed="fz" />
			<SceneTag text="DEIN WOCHENENDE" color={F.gold} icon="check" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 388, display: 'flex', justifyContent: 'center', opacity: ease(frame, 0, 10) * (1 - hoch)}}>
				<Raum text="SAMSTAG + SONNTAG" size={64} color={F.creme} side={F.goldSeite} depth={10} glow={0.3} />
			</div>
			<div style={{position: 'absolute', inset: 0, translate: `0 ${-130 * hoch}px`}}>
				<KartenPaar t={frame} top={500} scale={interpolate(hoch, [0, 1], [0.95, 0.78])} on={kartenOn} lit={(i) => 0.5 * check(i) * (1 - hoch)} badgeOn={1} check={check} />
			</div>
			<In at={atSteht} dy={14} style={{left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center'}} out={1 - hoch}>
				<Pill text="EUER WOCHENENDE STEHT" color="#3DDC84" icon="check" size={32} />
			</In>
			<div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: Math.min(1, frage * 1.6), translate: `0 ${(1 - frage) * 40}px`, scale: String(0.88 + 0.12 * frage)}}>
				<Raum text="STADION ODER" size={80} color={F.gold} side={F.goldSeite} depth={11} glow={0.35} />
				<Raum text="LIVE-SHOW?" size={96} color={F.cyan} side={F.clubSeite} depth={12} glow={0.4} />
				<div style={{marginTop: 14, opacity: ease(frame, atKomm, 8)}}>
					<Pill text="SCHREIBT'S IN DIE KOMMENTARE" color={F.creme} icon="chat" size={26} />
				</div>
			</div>
			<Sfx name="reveal.accent" at={atFrage + 2} volume={0.6} />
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
			<ZweiWelten opacity={0.6} />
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
