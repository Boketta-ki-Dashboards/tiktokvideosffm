import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {TagesKalender3D} from '../../../formats/frankfurt-erklaert/visuals/TagesKalender3D';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {camAt, MapLabel, ZMAP_ANCHOR, ZoneMap, type ZoneLabel, zxy} from '../../frankfurt-erklaert-silvester-2026/visuals/Silvester';
import {GoldPartikel, Illu, In, Panel, Pill, RED, Raum, SceneTag, Shade, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {COVER, OUTRO, STAND} from '../content';
import {WINTER_COVER_LAYOUT} from '../cover-layout';
import {DFF, GELAEUT, HOERORTE, KALENDER, KIRCHEN, MARKT, TIPPS, UEBERSICHT, WINTERLICHTER} from '../data/fakten';
import {Filmmuseum, Glocke, GlockenUhr, KALENDER_KARTE, KalenderKarte, KirchenPanorama, Lichterweg, type Motiv, MuseumFassade, Schnee, W} from '../visuals/Winter';

/**
 * #37 „Frankfurts Winterkalender 2026“ – Reise durch einen räumlichen Kalender: Skyline → Mainkai → Altstadt/Geläut → Museumsufer →
 * Palmengarten → Skyline. Farbwelt: Nachtblau, Winterblau/Cyan, Gold (Weihnachten, Geläut), Bordeaux/Violett, Tannengrün (Palmengarten).
 * Alle Bauten/Installationen stilisiert und gekennzeichnet; keine Originalprojektion, kein Originalton, keine Preise, keine Ticketgarantie.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});
const MOTIV: Record<string, Motiv> = {markt: 'markt', gelaeut: 'gelaeut', dff: 'dff', winterlichter: 'winterlichter'};

const Welt: React.FC<{cam: WorldCam; t: number; markt?: number; lights?: number}> = ({cam, t, markt = 0, lights = 1}) => <MainWelt camera={cam} t={t} markt={markt} lights={lights} nebel={0.6} />;


/* ------------------------------------------------------------------ Kalender-Reihe (Titelbild, Einstieg, Abschluss) */

const KartenReihe: React.FC<{t: number; on: (i: number) => number; scale?: number; lit?: (i: number) => number; open?: (i: number) => number; stempel?: number; gap?: number}> = ({t, on, scale = 0.92, lit = () => 0, open = () => 1, stempel = 0, gap = 14}) => {
	const w = KALENDER_KARTE.w * scale;
	return (
		<div style={{display: 'flex', justifyContent: 'center', gap}}>
			{TIPPS.map((k, i) => {
				const s = on(i);
				const bob = Math.sin(t / 24 + i * 1.3) * 5;
				return (
					<div key={k.id} style={{width: w, height: KALENDER_KARTE.h * scale, opacity: Math.min(1, s * 1.6), translate: `0 ${(1 - s) * 70 + bob}px`}}>
						<div style={{transformOrigin: '0 0', scale: String(scale)}}>
							<KalenderKarte
								datum={k.datum}
								titel={k.titel}
								ort={k.ort}
								motiv={MOTIV[k.id]}
								color={k.farbe}
								t={t + i * 30}
								rotX={8}
								rotY={(i - 1.5) * 7 * (1 - 0.4 * s) + (1 - s) * 40}
								lit={lit(i)}
								open={open(i)}
								stempel={k.id === 'winterlichter' ? WINTERLICHTER.geschlossen.replace(' GESCHLOSSEN', '\nGESCHLOSSEN') : undefined}
								stempelOn={k.id === 'winterlichter' ? stempel : 0}
							/>
						</div>
					</div>
				);
			})}
		</div>
	);
};

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {...MAIN_CAMS.ost, cy: 1230};

/** Titelbild: winterliche Main-Welt bei Nacht, 3D-„FRANKFURT“, „4 TIPPS BIS JAHRESENDE“, vier Kalenderblätter – keine Folgennummer. */
export const WinterCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const L = WINTER_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={COVER_CAM} t={frame} markt={1} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.6 * text}) 0%, rgba(4,8,24,${0.5 * text}) 18%, rgba(4,8,24,${0.78 * text}) 30%, rgba(4,8,24,${0.72 * text}) 48%, rgba(4,8,24,${0.5 * text}) 60%, rgba(4,8,24,${0.62 * text}) 72%, rgba(4,8,24,${0.86 * text}) 100%)`}} />
			{stage ? <Schnee t={frame} n={60} opacity={0.8 * text} /> : null}
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.grossTop + bob, height: L.grossBottom - L.grossTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Raum text={COVER.gross} size={L.grossSize} color={W.gold} side={W.goldSeite} depth={14} glow={0.45} />
				</div>
				{[
					{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: '#FFFFFF'},
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: W.eis},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={Z.stahlSeite} depth={11} glow={0.3} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, letterSpacing: 2, color: W.goldHell, textShadow: '0 4px 18px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.kartenTop, height: L.kartenBottom - L.kartenTop}}>
					<KartenReihe t={frame} on={() => 1} scale={L.kartenScale} gap={18} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 70, right: L.sideMin - 70, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${W.eis}`}}>
							<P2Icon name="info" size={26} color={W.eis} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene A: Titelbild → Kalenderwelt über dem Main */

const E_END: WorldCam = {...MAIN_CAMS.anflug, y: 90, pitch: 8, cy: 1100};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 90);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atJahr = wordFrame(cues, 'Jahreswechsel', a1.from + 20) - 4;
	const atVier = wordFrame(cues, 'vier', a2.from + 10) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: COVER_CAM},
			{frame: morphAt, cam: {...COVER_CAM, x: COVER_CAM.x - 60}},
			{frame: atJahr + 16, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 8, cam: E_END},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const title = useSpring(morphAt + 2, 12, 150);
	const sub = useSpring(atJahr, 12, 160);
	// Karten erscheinen zeitversetzt, alle stehen spätestens bei „vier“
	const starts = [morphAt + 8, atJahr + 4, atJahr + 12, Math.min(atVier - 2, atJahr + 20)];
	const kartenOn = (i: number) => ease(frame, starts[i], 14);
	const glow = (i: number) => interpolate(frame, [atVier + i * 3, atVier + i * 3 + 8, atVier + i * 3 + 20], [0, 1, 0.35], clamp);
	// Zum Schluss nähert sich die Kamera dem ersten Kalenderfenster
	const push = interpolate(frame, [durationInFrames - 22, durationInFrames + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} markt={1} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.45) 26%, rgba(4,8,24,0.2) 46%, rgba(4,8,24,0.35) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<Schnee t={frame} n={70} />
			{frame < morphAt + 14 ? <WinterCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text="WINTERKALENDER 2026" color={W.gold} icon="clock" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - push}}>
						<div style={{opacity: Math.min(1, title * 1.6), scale: String(0.6 + 0.4 * title), translate: `0 ${(1 - title) * 50}px`}}>
							<Raum text="FRANKFURT 2026" size={96} color={W.gold} side={W.goldSeite} depth={14} glow={0.45} />
						</div>
						<div style={{marginTop: 10, opacity: Math.min(1, sub * 1.6), translate: `0 ${(1 - sub) * 26}px`}}>
							<Raum text="DAS KANNST DU NOCH MACHEN" size={56} color="#FFFFFF" depth={8} glow={0.2} />
						</div>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 690, transformOrigin: '22% 30%', scale: String(1 + push * 1.6), opacity: 1 - push * 0.6}}>
						<KartenReihe t={frame} on={kartenOn} lit={glow} />
					</div>
					<In at={atVier + 4} dy={16} style={{left: 0, right: 0, top: 1010, display: 'flex', justifyContent: 'center'}} out={1 - push}>
						<Pill text="4 TIPPS · BIS JAHRESENDE" color={W.eis} icon="check" size={30} />
					</In>
					<Illu top={1196} text="ILLUSTRATION · STILISIERT" opacity={1 - push} />
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} volume={0.6} />
			<Sfx name="page.turn" at={atVier} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B1: Mainkai mit Weihnachtsmarkt – bis 22. Dezember */

export const MarktScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const atMarkt = wordFrame(cues, 'Weihnachtsmarkt', b1.from + 14) - 6;
	const atDi = wordFrame(cues, 'Dienstag', b1.from + 50) - 6;
	const at22 = wordFrame(cues, '22.', b1.from + 70) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: {...MAIN_CAMS.markt, x: 110, y: 30, pitch: 5}},
			{frame: durationInFrames + 8, cam: {...MAIN_CAMS.marktNah, cy: 1180}},
		],
		EASE_IN_OUT,
	);
	const big = useSpring(Math.max(2, atMarkt - 4), 12, 160);
	const kal = useSpring(atDi, 13, 160);
	const n22 = interpolate(frame, [at22 - 2, at22 + 8], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 200} markt={1} />
			<Shade top={0.86} mid={0.08} bottom={0.82} />
			<Schnee t={frame + 300} n={60} seed={1} />
			<GoldPartikel t={frame} n={26} opacity={0.6} top={700} bottom={1300} />
			<SceneTag text="TIPP 1 · WEIHNACHTSMARKT" color={W.gold} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				<div style={{opacity: Math.min(1, big * 1.6), scale: String(0.7 + 0.3 * big), translate: `0 ${(1 - big) * 40}px`}}>
					<Raum text={MARKT.endeLang} size={90} color={W.gold} side={W.goldSeite} depth={13} glow={0.4} shine={interpolate(frame, [at22, at22 + 30], [0, 1], clamp)} />
				</div>
				<In at={Math.max(4, atMarkt)} dy={16} style={{position: 'relative'}}>
					<Pill text={MARKT.name.toUpperCase()} color={W.eis} icon="pin" size={30} />
				</In>
			</div>
			{/* 3D-Kalender: Dienstag, 22. Dezember */}
			<div style={{position: 'absolute', left: 780 - 118, top: 600, opacity: Math.min(1, kal * 1.5), translate: `${(1 - kal) * 80}px 0`}}>
				<div style={{transformOrigin: '0 0', scale: '0.42'}}>
					<TagesKalender3D blaetter={[{tag: '22', monat: 'DEZEMBER', jahr: '2026', wochentag: MARKT.wochentag, zeile: 'LETZTER MARKTTAG', akzent: W.gold}]} blatt={0} rotY={-16} rotX={10} on={1} />
				</div>
			</div>
			<In at={at22 + 6} dy={20} style={{left: LAYOUT.left, top: 640, width: 520}}>
				<Panel color={W.gold} style={{padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 8}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 1.5, color: W.gold}}>ÖFFNUNGSZEITEN</span>
					{MARKT.oeffnung.map((o) => (
						<div key={o.tage} style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, width: 110}}>{o.tage}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.text}}>{o.zeit}</span>
						</div>
					))}
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>
						{MARKT.staende} · {MARKT.gebiet}
					</span>
				</Panel>
			</In>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center', opacity: n22}}>
				<Pill text={`ZENTRALER MARKT · ${MARKT.zeitraum}`} color={W.gold} icon="clock" size={24} />
			</div>
			<Illu top={1200} />
			<Sfx name="number.reveal" at={at22} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene B2/B3: Museumsfassade + Zeitreihe 17:05 → 21:05 */

export const MuseumScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b2 = cue(cues, 'b2', 0);
	const b3 = cue(cues, 'b3', 170);
	const atFassade = wordFrame(cues, 'Fassade', b2.from + 40) - 6;
	const atAdvent = wordFrame(cues, 'Adventskalender', b2.from + 120) - 6;
	const at1705 = wordFrame(cues, '17:05', b3.from + 4) - 4;
	const at2105 = wordFrame(cues, '21:05', at1705 + 30) - 4;
	const atStd = wordFrame(cues, 'stündlich', at2105 + 20) - 4;
	const atTuer = wordFrame(cues, 'Türchen', atStd + 20) - 6;
	const lebkuchen = interpolate(frame, [atFassade, atFassade + 24], [0, 1], clamp);
	const fenster = interpolate(frame, [atAdvent, atAdvent + 30], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const tuer = interpolate(frame, [atTuer, atTuer + 16], [0, 1], {...clamp, easing: EASE_OUT});
	const dolly = interpolate(frame, [0, durationInFrames], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const zeitenLauf = (i: number) => {
		const span = Math.max(20, at2105 - at1705);
		return ease(frame, at1705 + (i * span) / 4, 8);
	};
	const head = useSpring(2, 12, 160);
	const glanz = interpolate(frame, [atTuer, atTuer + 10, atTuer + 30], [0, 1, 0.3], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#040818', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, #1A2366 0%, #0A0F33 45%, #040818 100%)'}} />
			<Schnee t={frame + 500} n={50} seed={2} opacity={0.8} />
			<div style={{position: 'absolute', left: 40 - dolly * 60, top: 470 - dolly * 30, width: 1000 + dolly * 120, height: (1000 + dolly * 120) * (760 / 900)}}>
				<MuseumFassade t={frame} lebkuchen={lebkuchen} fenster={fenster} heute={KALENDER.heute} tuer={tuer} glanz={glanz} />
			</div>
			<GoldPartikel t={frame} n={Math.round(20 + 30 * tuer)} opacity={0.4 + 0.6 * glanz} top={500} bottom={1100} seed="mu" />
			<Shade top={0.85} mid={0.05} bottom={0.85} />
			<SceneTag text="EXTRA-TIPP · MAINKAI" color={W.gold} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, head * 1.5)}}>
				<Raum text="ADVENTSKALENDER" size={84} color={W.goldHell} side={W.goldSeite} depth={11} glow={0.35 + 0.3 * fenster} />
				<In at={Math.max(6, atFassade - 4)} dy={14} style={{position: 'relative'}}>
					<Pill text={`${KALENDER.ort.toUpperCase()} · MAINSEITE`} color={W.eis} icon="pin" size={26} />
				</In>
			</div>
			{/* Zeitreihe 17:05 → 21:05 */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1056, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
				{KALENDER.zeiten.map((z, i) => {
					const s = zeitenLauf(i);
					const last = i === KALENDER.zeiten.length - 1;
					return (
						<React.Fragment key={z}>
							<div style={{opacity: s, scale: String(0.7 + 0.3 * s), padding: '8px 12px', borderRadius: 14, background: i === 0 || last ? W.gold : 'rgba(8,12,34,0.94)', border: `2.5px solid ${W.gold}`, boxShadow: `0 10px 24px rgba(0,0,0,0.5), 0 0 ${14 * s}px ${withAlpha(W.gold, 0.4)}`}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: i === 0 || last ? ACCENT.ink : COLORS.text}}>{z}</span>
							</div>
							{!last ? <div style={{flex: 1, height: 4, margin: '0 4px', borderRadius: 2, background: W.gold, opacity: zeitenLauf(i + 1), transformOrigin: '0 50%', scale: `${zeitenLauf(i + 1)} 1`}} /> : null}
						</React.Fragment>
					);
				})}
			</div>
			<In at={atStd} dy={16} style={{left: 0, right: 0, top: 1142, display: 'flex', justifyContent: 'center', gap: 12}}>
				<Pill text={KALENDER.stuendlich} color={W.gold} icon="clock" size={24} solid />
			</In>
			<In at={atTuer + 8} dy={16} style={{left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center', gap: 12}}>
				<Pill text="MARKT BIS 22.12." color={W.eis} size={22} />
				<Pill text={KALENDER.bis} color={W.gold} size={22} />
			</In>
			<Illu top={980} left={LAYOUT.left + 4} text="ILLUSTRATION · NICHT DIE ORIGINALPROJEKTION" opacity={ease(frame, atFassade, 10)} />
			<Sfx name="reveal.accent" at={atAdvent + 4} volume={0.6} />
			<Sfx name="counter.tick" at={at1705} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C1/C2: Heiligabend, Uhr 17:00–17:30 → Kirchenkarte */

const KIRCHEN_CAM: PlaneCamera = camAt([50.1113, 8.6823], 1.5, 48, -8);
const KIRCHEN_ANCHOR: [number, number] = [540, 960];

/** Glocken einer Kirche als kleine Reihe (Anzahl laut Programm) + Zahl. */
const GlockenGruppe: React.FC<{n: number; on: number; t: number; gross?: boolean; name?: string}> = ({n, on, t, gross, name}) => {
	const size = gross ? 24 : 19;
	const perRow = n <= 6 ? n : Math.ceil(n / 2);
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: on, scale: String(0.6 + 0.4 * on), transformOrigin: '50% 100%'}}>
			{name ? <span style={{marginBottom: 2, padding: '2px 8px', borderRadius: 8, background: 'rgba(8,10,28,0.92)', border: `2px solid ${W.gold}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, color: COLORS.text, whiteSpace: 'nowrap'}}>{name}</span> : null}
			<div style={{display: 'flex', alignItems: 'center', gap: 4, padding: '3px 7px', borderRadius: 12, background: 'rgba(8,10,28,0.88)', border: `1.5px solid ${withAlpha(W.gold, 0.7)}`}}>
				<div style={{display: 'grid', gridTemplateColumns: `repeat(${perRow}, ${size - 4}px)`, gap: 1}}>
					{new Array(n).fill(0).map((_, i) => (
						<Glocke key={i} size={size - 2} swing={Math.sin(t / 5 + i) * 10 * on} />
					))}
				</div>
				<span style={{marginLeft: 4, fontFamily: FONTS.heading, fontWeight: 900, fontSize: gross ? 26 : 22, color: W.goldHell}}>{n}</span>
			</div>
			<div style={{width: 2, height: 16, background: withAlpha(W.gold, 0.8)}} />
			<div style={{width: 10, height: 10, borderRadius: 5, background: W.gold, boxShadow: `0 0 14px ${W.gold}`}} />
		</div>
	);
};

export const GelaeutScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 56);
	const at17 = Math.max(c2.from, wordFrame(cues, '17', c2.from + 4) - 4);
	const at1730 = Math.max(at17 + 10, wordFrame(cues, '17:30', at17 + 20) - 4);
	const atKling = Math.max(at1730 + 10, wordFrame(cues, 'erklingen', at1730 + 30) - 6);
	const at50 = Math.max(atKling + 6, wordFrame(cues, '50', atKling + 14) - 4);
	const at10 = Math.max(at50 + 8, wordFrame(cues, '10', at50 + 24) - 4);
	const atKirchen = Math.max(at10 + 4, wordFrame(cues, 'Innenstadtkirchen', at10 + 10) - 4);
	const arc = interpolate(frame, [at17, at1730 + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const karte = interpolate(frame, [atKling - 6, atKling + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const head = useSpring(Math.max(2, c1.from), 12, 160);
	const uhrOn = useSpring(Math.max(6, c1.from + 10), 13, 150);
	const worldCam = interpolateWorldCam(frame, [{frame: 0, cam: {...MAIN_CAMS.hoch, y: 200, pitch: 22}}, {frame: atKling + 10, cam: {...MAIN_CAMS.hoch, y: 260, pitch: 30, z: -240}}], EASE_IN_OUT);
	const mapCam: PlaneCamera = interpolateCamera(
		frame,
		[
			{frame: atKling - 6, cam: {...KIRCHEN_CAM, zoom: 1.2, rotate: -16}},
			{frame: durationInFrames + 6, cam: {...KIRCHEN_CAM, zoom: 1.55, rotate: -4}},
		],
		EASE_IN_OUT,
	);
	// Kirchen leuchten nacheinander auf, bis „50“ gesprochen ist (Reihenfolge = Darstellung, keine Läutreihenfolge)
	const lightStart = atKling - 8;
	const kircheOn = (i: number) => ease(frame, lightStart + ((at50 - 2 - lightStart) * i) / KIRCHEN.length, 6);
	const lit = KIRCHEN.reduce((s, _, i) => s + (kircheOn(i) > 0.5 ? 1 : 0), 0);
	const glocken = KIRCHEN.reduce((s, k, i) => s + (kircheOn(i) > 0.5 ? k.glocken : 0), 0);
	const ringe = interpolate(frame, [atKling, atKling + 20], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<div style={{opacity: 1 - karte}}>
				<Welt cam={worldCam} t={frame + 400} markt={1} />
				<Shade top={0.85} mid={0.25} bottom={0.85} />
			</div>
			{karte > 0 ? (
				<div style={{opacity: karte}}>
					<ZoneMap camera={mapCam} anchor={KIRCHEN_ANCHOR} zones={{}} />
					<Shade top={0.9} mid={0.05} bottom={0.86} />
					{/* Schallringe (stilisiert) um die Innenstadt */}
					<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
						{[0, 1, 2].map((i) => {
							const p = ((frame / 50 + i / 3) % 1) * ringe;
							return <ellipse key={i} cx={540} cy={900} rx={120 + p * 520} ry={60 + p * 260} fill="none" stroke={W.gold} strokeWidth={5 - 3 * p} opacity={(1 - p) * 0.55 * ringe} />;
						})}
					</svg>
					{KIRCHEN.map((k, i) => {
						const [x, y] = zxy(k.at);
						const q = projectPlanePoint(mapCam, KIRCHEN_ANCHOR, 1300, x, y, 30);
						const gross = k.id === 'paul' || k.id === 'dom';
						return (
							<div key={k.id} style={{position: 'absolute', left: q.x, top: q.y, translate: '-50% -100%'}}>
								<GlockenGruppe n={k.glocken} on={kircheOn(i)} t={frame + i * 7} gross={gross} name={gross ? k.kurz : undefined} />
							</div>
						);
					})}
				</div>
			) : null}
			<Schnee t={frame + 700} n={40} seed={3} opacity={0.7 * (1 - karte * 0.6)} />
			<SceneTag text="TIPP 2 · STADTGELÄUTE" color={W.gold} icon="clock" />
			{/* Kopf: Datum + Uhr; schrumpft beim Wechsel auf die Karte */}
			<div style={{position: 'absolute', left: 0, right: 0, top: interpolate(karte, [0, 1], [400, 372]), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, scale: String(1 - 0.38 * karte), transformOrigin: '50% 0%'}}>
				<div style={{opacity: Math.min(1, head * 1.6), scale: String(0.7 + 0.3 * head)}}>
					<Raum text={GELAEUT.datum} size={104} color={W.gold} side={W.goldSeite} depth={14} glow={0.45} />
				</div>
				<div style={{opacity: Math.min(1, head * 1.6), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, letterSpacing: 8, color: W.goldHell, textShadow: '0 4px 16px rgba(0,0,0,0.9)'}}>{GELAEUT.tag}</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: Math.min(1, uhrOn * 1.5) * (1 - karte), scale: String(0.8 + 0.2 * uhrOn)}}>
				<div style={{transform: `perspective(1200px) rotateY(${12 - 8 * arc}deg) rotateX(6deg)`}}>
					<GlockenUhr size={330} arc={arc} t={frame} />
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
					<Raum text={GELAEUT.von} size={84} color={COLORS.text} depth={7} glow={0.15} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: W.eis, marginLeft: 6}}>BIS</span>
					<div style={{opacity: interpolate(frame, [at1730 - 2, at1730 + 8], [0.35, 1], clamp)}}>
						<Raum text={`${GELAEUT.bis} UHR`} size={84} color={W.gold} side={W.goldSeite} depth={9} glow={0.3} />
					</div>
				</div>
			</div>
			{/* Kennzahlen 50 · 10 · 30 */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 486, display: 'flex', justifyContent: 'space-between', opacity: karte}}>
				{[
					{ziel: GELAEUT.glocken, text: 'GLOCKEN', at: lightStart + 4},
					{ziel: GELAEUT.kirchen, text: 'KIRCHEN', at: at10},
					{ziel: GELAEUT.minuten, text: 'MINUTEN', at: atKirchen + 6},
				].map((k, i) => {
					const s = ease(frame, k.at - 2, 8);
					// Glocken zählen mit den aufleuchtenden Kirchen und stehen bei „50“ auf 50; Kirchen/Minuten erscheinen mit dem Wert
					const v = i === 0 ? (frame >= at50 + 4 ? k.ziel : Math.min(k.ziel, glocken)) : i === 1 ? Math.max(lit, frame >= at10 ? k.ziel : lit) : k.ziel;
					return (
						<div key={k.text} style={{width: 270, padding: '10px 0 12px', borderRadius: 22, background: 'rgba(8,12,34,0.94)', border: `3px solid ${i === 2 ? W.eis : W.gold}`, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s, translate: `0 ${(1 - s) * 30}px`, boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 26px ${withAlpha(W.gold, 0.18)}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 80, lineHeight: 1, color: i === 2 ? W.eis : W.gold}}>{Math.max(1, v)}</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: COLORS.text}}>{k.text}</span>
						</div>
					);
				})}
			</div>
			{karte > 0.5 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, top: 1240, display: 'flex', flexDirection: 'column', gap: 4, opacity: ease(frame, atKirchen, 10)}}>
					<span style={{padding: '3px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.86)', fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>Glocken je Kirche laut Programm · Lage gerundet · © OpenStreetMap-Mitwirkende</span>
				</div>
			) : null}
			<Sfx name="counter.tick" at={at17} volume={0.6} />
			<Sfx name="impact.statistic" at={at50} volume={0.75} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C3: Paulskirche → Kaiserdom */

export const KirchenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c3 = cue(cues, 'c3', 0);
	const atBuerger = Math.max(2, wordFrame(cues, 'Bürgerglocke', c3.from + 2) - 6);
	const atAnfang = wordFrame(cues, 'Anfang', atBuerger + 40) - 4;
	const atGloriosa = wordFrame(cues, 'Gloriosa', atAnfang + 16) - 6;
	const atDom = wordFrame(cues, 'Kaiserdom', atGloriosa + 14) - 4;
	const kamera = interpolate(frame, [atAnfang - 6, atDom + 4], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const paul = ease(frame, atBuerger, 10);
	const mitte = interpolate(frame, [atAnfang, atAnfang + 12, atDom, atDom + 20], [0, 1, 1, 0.5], clamp);
	const dom = ease(frame, atGloriosa, 12);
	const lblP = interpolate(frame, [atBuerger, atBuerger + 8, atAnfang + 10, atAnfang + 20], [0, 1, 1, 0], clamp);
	const lblD = ease(frame, atGloriosa + 2, 10);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<KirchenPanorama kamera={kamera} t={frame} ringe={{paul, mitte, dom}} />
			<Schnee t={frame + 900} n={45} seed={4} opacity={0.7} />
			<Shade top={0.75} mid={0.0} bottom={0.8} />
			<SceneTag text="TIPP 2 · AUFTAKT UND FINALE" color={W.gold} icon="clock" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: lblP, translate: `0 ${(1 - lblP) * 20}px`}}>
				<Panel color={W.gold} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 26px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: W.eis}}>AUFTAKT</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 62, lineHeight: 1.04, color: W.gold}}>{GELAEUT.auftakt.glocke.toUpperCase()}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: COLORS.text}}>{GELAEUT.auftakt.kirche}</span>
				</Panel>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: lblD, translate: `0 ${(1 - lblD) * 20}px`}}>
				<Panel color={W.gold} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 26px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: W.eis}}>FINALE</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 62, lineHeight: 1.04, color: W.gold}}>{GELAEUT.finale.glocke.toUpperCase()}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: COLORS.text}}>
						{GELAEUT.finale.kirche} · {GELAEUT.finale.gewicht}
					</span>
				</Panel>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1236, display: 'flex', justifyContent: 'center', opacity: ease(frame, 6, 10) * (durationInFrames > 0 ? 1 : 0)}}>
				<Illu top={0} left={LAYOUT.left} text="ILLUSTRATION · STILISIERT · KEIN ORIGINALTON" />
			</div>
			<Sfx name="reveal.accent" at={atGloriosa + 4} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene C4: zwei mögliche Hörorte */

const HOER_ANCHOR: [number, number] = [540, 960];

export const HoerorteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c4 = cue(cues, 'c4', 0);
	const atPaul = wordFrame(cues, 'Paulsplatz', c4.from + 40) - 6;
	const atSteg = wordFrame(cues, 'Eisernen', atPaul + 20) - 6;
	const cam: PlaneCamera = interpolateCamera(
		frame,
		[
			{frame: 0, cam: camAt([50.1100, 8.6824], 1.45, 50, -14)},
			{frame: atPaul + 6, cam: camAt([50.1106, 8.6817], 1.9, 52, -10)},
			{frame: atSteg + 6, cam: camAt([50.1093, 8.6820], 1.95, 54, -8)},
			{frame: durationInFrames + 6, cam: camAt([50.1099, 8.6820], 1.75, 52, -6)},
		],
		EASE_IN_OUT,
	);
	const on = (a: number) => ease(frame, a, 10);
	const labels: ZoneLabel[] = [
		{key: 'paul', at: HOERORTE[0].at, text: `1 · ${HOERORTE[0].name}`, color: W.gold, on: on(atPaul), lift: 70, size: 26},
		{key: 'steg', at: HOERORTE[1].at, text: `2 · ${HOERORTE[1].name}`, color: W.cyan, on: on(atSteg), lift: 60, size: 26},
		{key: 'pk', at: KIRCHEN[2].at, text: 'PAULSKIRCHE', color: withAlpha(W.gold, 0.8), on: on(4) * 0.9, lift: 120, size: 19, dx: -60},
		{key: 'dom', at: KIRCHEN[0].at, text: 'KAISERDOM', color: withAlpha(W.gold, 0.8), on: on(4) * 0.9, lift: 110, size: 19},
	];
	const ringe = (ll: [number, number], col: string, k: string) => {
		const [x, y] = zxy(ll);
		const q = projectPlanePoint(cam, HOER_ANCHOR, 1300, x, y, 0);
		return [0, 1, 2].map((i) => {
			const p = (frame / 45 + i / 3) % 1;
			return <ellipse key={`${k}${i}`} cx={q.x} cy={q.y} rx={(30 + p * 200) * q.scale} ry={(14 + p * 90) * q.scale} fill="none" stroke={col} strokeWidth={4 - 2 * p} opacity={(1 - p) * 0.7} />;
		});
	};
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ZoneMap camera={cam} anchor={HOER_ANCHOR} zones={{}} labels={labels} />
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{ringe(KIRCHEN[2].at, W.gold, 'p')}
				{ringe(KIRCHEN[0].at, W.gold, 'd')}
			</svg>
			<Shade top={0.88} mid={0.04} bottom={0.84} />
			<Schnee t={frame + 1100} n={40} seed={5} opacity={0.6} />
			<SceneTag text="TIPP 2 · WO ZUHÖREN?" color={W.gold} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
				<In at={2} dy={20} style={{position: 'relative'}}>
					<Raum text="ZWEI MÖGLICHE HÖRORTE" size={62} color="#FFFFFF" depth={8} glow={0.2} />
				</In>
				<In at={8} dy={14} style={{position: 'relative'}}>
					<Pill text="ZUM BEISPIEL · AUCH: RÖMERBERG, HAUPTWACHE, LIEBFRAUENBERG" color={W.eis} icon="info" size={21} />
				</In>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1150, display: 'flex', justifyContent: 'center', gap: 14}}>
				<In at={atPaul + 4} dy={18} style={{position: 'relative'}}>
					<Pill text={`1 ${HOERORTE[0].name}`} color={W.gold} icon="pin" size={26} />
				</In>
				<In at={atSteg + 4} dy={18} style={{position: 'relative'}}>
					<Pill text={`2 ${HOERORTE[1].name}`} color={W.cyan} icon="pin" size={26} />
				</In>
			</div>
			<span style={{position: 'absolute', left: LAYOUT.left, top: 1240, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.72), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>Karte: © OpenStreetMap-Mitwirkende · Schallringe stilisiert</span>
			<Sfx name="map.marker" at={atPaul + 2} volume={0.7} />
			<Sfx name="map.marker" at={atSteg + 2} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene D: DFF am Museumsufer */

export const DffScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const atFeier = wordFrame(cues, 'Weihnachtsfeiertag', d1.from + 30) - 6;
	const atAus = wordFrame(cues, 'Ausstellungen', atFeier + 20) - 6;
	const atDff = wordFrame(cues, 'DFF', atAus + 16) - 6;
	const at11 = wordFrame(cues, '11', atDff + 30) - 4;
	const at18 = wordFrame(cues, '18', at11 + 10) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: {...MAIN_CAMS.flug, x: 300, y: 40, z: -10, yaw: -70}},
			{frame: atDff + 10, cam: {x: 60, y: 60, z: 130, pitch: 3, yaw: 172, f: 1100, cy: 1120}},
			{frame: durationInFrames + 8, cam: {x: 20, y: 70, z: 150, pitch: 3, yaw: 176, f: 1150, cy: 1120}},
		],
		EASE_IN_OUT,
	);
	const haus = interpolate(frame, [atDff - 14, atDff + 10], [0, 1], {...clamp, easing: EASE_OUT});
	const licht = ease(frame, atAus, 14);
	const head = useSpring(2, 12, 160);
	const zeit = ease(frame, at11, 10);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 1200} />
			<Shade top={0.86} mid={0.12} bottom={0.84} />
			<div style={{position: 'absolute', left: 40, top: 540 + (1 - haus) * 160, width: 1000, height: 1000 * (760 / 900), opacity: haus}}>
				<Filmmuseum t={frame} licht={licht} streifen={ease(frame, 6, 16)} />
			</div>
			<Schnee t={frame + 1300} n={40} seed={6} opacity={0.6} />
			<SceneTag text="TIPP 3 · MUSEUMSUFER" color={W.eis} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
				<div style={{opacity: Math.min(1, head * 1.6), scale: String(0.7 + 0.3 * head)}}>
					<Raum text={DFF.tage} size={82} color={W.eis} side={Z.stahlSeite} depth={12} glow={0.35} />
				</div>
				<In at={Math.max(6, atFeier - 6)} dy={14} style={{position: 'relative'}}>
					<Pill text={DFF.feiertage.toUpperCase()} color={W.gold} icon="clock" size={24} />
				</In>
				<In at={atDff} dy={14} style={{position: 'relative'}}>
					<Pill text={`${DFF.name} – MUSEUMSUFER`} color={W.eis} icon="pin" size={30} solid />
				</In>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left + 60, width: LAYOUT.width - 120, top: 1020, opacity: zeit, translate: `0 ${(1 - zeit) * 30}px`}}>
				<Panel color={W.eis} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 18px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: W.eis}}>{DFF.bereich}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1.02, color: COLORS.text, opacity: interpolate(frame, [at18 - 2, at18 + 8], [0.85, 1], clamp)}}>{DFF.zeit}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: W.goldHell}}>{DFF.geschlossen}</span>
				</Panel>
			</div>
			<Illu top={1238} text="ILLUSTRATION · STILISIERT · NICHT DAS KINOPROGRAMM" />
			<Sfx name="whoosh.short" at={6} volume={0.45} />
			<Sfx name="number.reveal" at={at11 + 2} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene E: Winterlichter im Palmengarten */

const ZEIT_ACHSE = {von: 16, bis: 21} as const;
const EINLASS_FENSTER = WINTERLICHTER.einlassFenster;

/** Zeitachse 16 → 21 Uhr: Lichter 17–21 (Gold), Einlass ab 16, letzter Einlass 20, drei Einlass-Zeitfenster (laut FAQ). */
const ZeitLeiste: React.FC<{licht: number; ersterEinlass: number; letzterEinlass: number; fenster: number}> = ({licht, ersterEinlass, letzterEinlass, fenster}) => {
	const w = LAYOUT.width;
	const x = (h: number) => 40 + ((h - ZEIT_ACHSE.von) / (ZEIT_ACHSE.bis - ZEIT_ACHSE.von)) * (w - 80);
	const AX = 226;
	return (
		<svg width={w} height={290} style={{overflow: 'visible'}}>
			<rect x={0} y={0} width={w} height={290} rx={24} fill="rgba(8,14,34,0.94)" stroke={withAlpha(W.gruen, 0.8)} strokeWidth={2.5} />
			{/* Lichter 17–21 */}
			<rect x={x(17)} y={22} width={(x(21) - x(17)) * licht} height={44} rx={12} fill={W.gold} />
			<text x={x(17) + 16} y={53} fontFamily={FONTS.heading} fontWeight={900} fontSize={26} fill={ACCENT.ink} opacity={licht > 0.6 ? 1 : 0}>
				WINTERLICHTER 17–21 UHR
			</text>
			{/* Einlass-Zeitfenster laut FAQ */}
			{EINLASS_FENSTER.map((f, i) => (
				<g key={i} opacity={fenster}>
					<rect x={x(f.von)} y={84} width={(x(f.bis) - x(f.von)) * fenster} height={34} rx={9} fill={withAlpha(W.cyan, 0.9)} />
					<text x={(x(f.von) + x(f.bis)) / 2} y={108} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={19} fill={ACCENT.ink}>
						{f.text.replace(' Uhr', '')}
					</text>
				</g>
			))}
			<text x={x(16)} y={148} fontFamily={FONTS.heading} fontWeight={800} fontSize={20} letterSpacing={1} fill={W.cyan} opacity={fenster}>
				EINLASS-ZEITFENSTER (TICKET)
			</text>
			{/* Achse */}
			<line x1={x(16)} y1={AX} x2={x(21)} y2={AX} stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={3} />
			{[16, 17, 18, 19, 20, 21].map((h) => (
				<g key={h}>
					<line x1={x(h)} y1={AX - 8} x2={x(h)} y2={AX + 8} stroke={withAlpha('#FFFFFF', 0.7)} strokeWidth={3} />
					<text x={x(h)} y={AX + 40} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={26} fill={COLORS.text}>
						{h}
					</text>
				</g>
			))}
			{/* Marker erster / letzter Einlass */}
			{[
				{h: 16, on: ersterEinlass, t: 'ERSTER EINLASS 16:00', dx: 12, anchor: 'start' as const},
				{h: 20, on: letzterEinlass, t: 'LETZTER EINLASS 20:00', dx: -12, anchor: 'end' as const},
			].map((m) => (
				<g key={m.h} opacity={m.on}>
					<line x1={x(m.h)} y1={164} x2={x(m.h)} y2={AX} stroke={W.cyan} strokeWidth={4} strokeDasharray="6 6" />
					<circle cx={x(m.h)} cy={AX} r={10} fill={W.cyan} />
					<text x={x(m.h) + m.dx} y={200} textAnchor={m.anchor} fontFamily={FONTS.heading} fontWeight={900} fontSize={23} fill={COLORS.text}>
						{m.t}
					</text>
				</g>
			))}
		</svg>
	);
};

export const WinterlichterScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 180);
	const e3 = cue(cues, 'e3', 260);
	const e4 = cue(cues, 'e4', 340);
	const at27 = wordFrame(cues, '27.', e1.from + 20) - 6;
	const atWl = wordFrame(cues, 'Winterlichter', at27 + 40) - 6;
	const atLeucht = Math.max(e2.from, wordFrame(cues, 'leuchten', e2.from + 4) - 4);
	const at16 = Math.max(e3.from, wordFrame(cues, '16', e3.from + 10) - 4);
	const at20 = Math.max(at16 + 8, wordFrame(cues, '20', at16 + 30) - 4);
	const atTickets = Math.max(e4.from, wordFrame(cues, 'Tickets', e4.from) - 4);
	const camZ = interpolate(frame, [0, durationInFrames], [0, 1500], {easing: EASE_IN_OUT});
	const head = useSpring(4, 12, 160);
	const panel = ease(frame, atLeucht - 6, 12);
	const shrink = interpolate(frame, [atLeucht - 8, atLeucht + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: '#030716', overflow: 'hidden'}}>
			<Lichterweg camZ={camZ} t={frame} horizont={1020 - 60 * shrink} />
			<Schnee t={frame + 1500} n={50} seed={7} opacity={0.6} />
			<Shade top={0.84} mid={0.0} bottom={0.8} />
			<SceneTag text="TIPP 4 · PALMENGARTEN" color={W.gruen} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, scale: String(1 - 0.22 * shrink), transformOrigin: '50% 0%'}}>
				<In at={2} dy={14} style={{position: 'relative'}}>
					<Pill text={WINTERLICHTER.tippLabel} color={W.gruen} icon="check" size={26} solid />
				</In>
				<div style={{marginTop: 50, opacity: Math.min(1, head * 1.6), scale: String(0.7 + 0.3 * head)}}>
					<Raum text={WINTERLICHTER.tipp} size={90} color={W.goldHell} side={W.goldSeite} depth={12} glow={0.4} />
				</div>
				<In at={atWl} dy={16} style={{position: 'relative', marginTop: 112}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
						<Raum text={`${WINTERLICHTER.name} · ${WINTERLICHTER.ort.toUpperCase()}`} size={50} color={W.gruen} side={W.tanne} depth={8} glow={0.35} />
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: COLORS.textMuted, textShadow: '0 2px 10px rgba(0,0,0,0.9)'}}>{WINTERLICHTER.saisonKurz} · Datum = unser Vorschlag</span>
					</div>
				</In>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 904, opacity: panel, translate: `0 ${(1 - panel) * 40}px`}}>
				<ZeitLeiste licht={interpolate(frame, [atLeucht, atLeucht + 24], [0, 1], {...clamp, easing: EASE_OUT})} ersterEinlass={ease(frame, at16, 8)} letzterEinlass={ease(frame, at20, 8)} fenster={interpolate(frame, [atTickets, atTickets + 20], [0, 1], {...clamp, easing: EASE_OUT})} />
			</div>
			<In at={atTickets + 10} dy={14} style={{left: 0, right: 0, top: 1210, display: 'flex', justifyContent: 'center'}}>
				<Pill text="KONTINGENT BEGRENZT · LAUT PALMENGARTEN" color={W.cyan} icon="info" size={22} dashed />
			</In>
			<Illu top={864} left={LAYOUT.left + 4} text="ILLUSTRATION · KEINE ORIGINALINSTALLATION" opacity={panel} />
			<Sfx name="reveal.accent" at={atWl + 2} volume={0.6} />
			<Sfx name="graph.rise" at={atLeucht + 4} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene F: Kalender komplett → Kommentarfrage */

const F_START: WorldCam = {...MAIN_CAMS.weit, y: 110, pitch: 4};
const F_END: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e5 = cue(cues, 'e5', 0);
	const q1 = cue(cues, 'q1', 70);
	const atGeschl = wordFrame(cues, 'geschlossen', e5.from + 40) - 6;
	const atWelchen = Math.max(q1.from, wordFrame(cues, 'Welchen', q1.from) - 4);
	const atKomm = wordFrame(cues, 'Kommentare', atWelchen + 40) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	// Winterlichter-Blatt ist schon da (aus der Palmengarten-Szene), die anderen drei fliegen dazu
	const kartenOn = (i: number) => (i === 3 ? 1 : ease(frame, 2 + i * 4, 14));
	const stempel = ease(frame, atGeschl, 8);
	const frage = useSpring(atWelchen, 12, 160);
	const hoch = interpolate(frame, [atWelchen - 6, atWelchen + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} markt={1} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.5) 26%, rgba(4,8,24,0.25) 46%, rgba(4,8,24,0.35) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<Schnee t={frame + 1700} n={60} seed={8} />
			<SceneTag text="WINTERKALENDER 2026" color={W.gold} icon="check" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 388, display: 'flex', justifyContent: 'center', opacity: ease(frame, 0, 10)}}>
				<Raum text={UEBERSICHT.komplett} size={54} color={W.gold} side={W.goldSeite} depth={10} glow={0.35} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: interpolate(hoch, [0, 1], [520, 480]), scale: String(1 - 0.16 * hoch), transformOrigin: '50% 0%'}}>
				<KartenReihe t={frame} on={kartenOn} stempel={stempel} lit={(i) => (i === 3 ? 0.6 * (1 - hoch) : 0)} />
			</div>
			<In at={atGeschl} dy={14} style={{left: 0, right: 0, top: 792, display: 'flex', justifyContent: 'center'}}>
				<Pill text={`${WINTERLICHTER.name}: ${WINTERLICHTER.geschlossen}`} color={W.gruen} icon="clock" size={24} solid />
			</In>
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, frage * 1.6), translate: `0 ${(1 - frage) * 40}px`, scale: String(0.88 + 0.12 * frage)}}>
				<Raum text="WELCHEN TIPP" size={84} color="#FFFFFF" depth={9} glow={0.25} />
				<Raum text="NEHMT IHR MIT?" size={92} color={W.gold} side={W.goldSeite} depth={12} glow={0.4} />
				<div style={{marginTop: 14, opacity: ease(frame, atKomm, 8)}}>
					<Pill text="SCHREIBT'S IN DIE KOMMENTARE" color={W.eis} icon="chat" size={26} />
				</div>
			</div>
			<Sfx name="stamp.factcheck" at={atGeschl} volume={0.5} />
			<Sfx name="reveal.accent" at={atWelchen + 2} volume={0.6} />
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
			<Welt cam={cam} t={frame + 900} markt={1} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.84) 0%, rgba(4,8,24,0.42) 24%, rgba(4,8,24,0.55) 45%, rgba(4,8,24,0.62) 75%, rgba(4,8,24,0.9) 100%)'}} />
			<Schnee t={frame + 1900} n={50} seed={9} opacity={0.8} />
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

export {MapLabel, ZMAP_ANCHOR};
