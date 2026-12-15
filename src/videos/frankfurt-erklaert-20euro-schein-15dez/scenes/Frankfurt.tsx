import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {EntwurfTafel, Kennzeichnung} from '../../../formats/frankfurt-erklaert/visuals/EntwurfTafel';
import {EZB_ABGLEICH, EZB_ORBITS, EZB_PUNKTE, ezbZusatz, interpolateOrbit, type OrbitCam, orbitToCam} from '../../../formats/frankfurt-erklaert/visuals/EzbTurm';
import {MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {SCHEIN_COVER_LAYOUT, SCHEIN_COVER_ORBIT} from '../cover-layout';
import {ENTSCHEIDUNG, ZWANZIGER} from '../data/fakten';
import {Bubble, GoldPartikel, Illu, In, Pill, RED, Raum, SceneTag, WeltLabel, YELLOW, Z} from './Kit';

/**
 * #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“ – Frankfurter Teil der Reise „From Frankfurt to Europe“:
 * Titelbild über dem Main am Abend → 3D-„20 €“ über der Skyline → Kamerafahrt um den EZB-Doppelturm (eigenes Detailmodell mit
 * Großmarkthalle) → Match-Cut: der Turm steht genau dort, wo er auf der offiziellen Rückseite des ausgewählten Gestaltungsentwurfs
 * steht → zurück zur Skyline für Kommentarfrage und Abo-Aufruf.
 * Offizielle Abbildungen nur als unveränderte, gekennzeichnete Bildtafel (`EntwurfTafel`), nie als fertiger Geldschein.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;

/** Main-Welt mit EZB-Detailmodell statt des einfachen Turms. */
const Welt: React.FC<{cam: OrbitCam; t: number; kante?: number; licht?: number}> = ({cam, t, kante = 0, licht = 1}) => (
	<MainWelt camera={orbitToCam(cam)} t={t} ausblenden={['ezb']} zusatz={ezbZusatz({licht, t, kante, kantenFarbe: Z.goldHell})} />
);

/* ------------------------------------------------------------------ Titelbild */

/**
 * Titelbild „FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!“: Main-Welt am Abend mit EZB-Doppelturm, darüber die Schlagzeile, darunter die
 * offizielle Rückseite (Gestaltungsentwurf H, Quelle EZB) mit Kennzeichnung „Ausgewählter Entwurf · noch kein fertiger Schein“.
 */
export const SchCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const L = SCHEIN_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={SCHEIN_COVER_ORBIT} t={frame} kante={0.35} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.6 * text}) 0%, rgba(4,8,24,${0.45 * text}) 16%, rgba(4,8,24,${0.8 * text}) 26%, rgba(4,8,24,${0.72 * text}) 44%, rgba(4,8,24,${0.4 * text}) 52%, rgba(4,8,24,${0.35 * text}) 66%, rgba(4,8,24,${0.78 * text}) 80%, rgba(4,8,24,${0.9 * text}) 100%)`}} />
			{stage ? <GoldPartikel t={frame} n={36} opacity={0.6 * text} top={420} bottom={1300} /> : null}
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
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: Z.blau, side: Z.stahlSeite},
					{t: COVER.zeilen[2], top: L.line3Top, bottom: L.line3Bottom, size: L.line3Size, color: Z.gold, side: Z.goldSeite},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={11} glow={0.32} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.dateTop, height: L.dateBottom - L.dateTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 30, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.gold}`}}>
						<P2Icon name="clock" size={30} color={Z.gold} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.datum}</span>
					</div>
				</div>
				<EntwurfTafel src={ZWANZIGER.hinten} width={L.panelWidth} ratio={ZWANZIGER.ratio} glow={0.55} glowColor={Z.gold} labelSize={20} hinweis={COVER.hinweis} hinweisColor={Z.goldHell} style={{left: (1080 - L.panelWidth) / 2, top: L.panelTop}} />
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${Z.blau}`}}>
							<P2Icon name="info" size={26} color={Z.blau} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → „20 €“ über der Skyline → Entscheidung 14.12. */

const E_WEIT: OrbitCam = {psi: -80, d: 1300, y: 70, pitch: 4.5, f: 1750, cx: 770, cy: 1260};
const E_NAH: OrbitCam = {psi: -58, d: 860, y: 44, pitch: 4, f: 1560, cx: 720, cy: 1240};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 119);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const at20 = wordFrame(cues, '20-Euro-Schein', a1.from + 40) - 3;
	const atKuenftig = wordFrame(cues, 'künftigen', a1.from + 30) - 3;
	const atEzb = wordFrame(cues, 'Europäische', a2.from) - 2;
	const atGestern = wordFrame(cues, 'gestern', a2.from + 40) - 4;
	const cam = interpolateOrbit(
		frame,
		[
			{frame: 0, cam: SCHEIN_COVER_ORBIT},
			{frame: morphAt, cam: {...SCHEIN_COVER_ORBIT, psi: -72}},
			{frame: at20 + 10, cam: E_WEIT},
			{frame: durationInFrames + 8, cam: E_NAH},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const big = useSpring(at20 - 8, 12, 150);
	const shine = interpolate(frame, [at20 + 4, at20 + 34], [0, 1], clamp);
	const up = interpolate(frame, [atGestern - 10, atGestern + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const kante = interpolate(frame, [atEzb, atEzb + 14], [0.3, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} kante={kante} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.85) 0%, rgba(4,8,24,0.45) 24%, rgba(4,8,24,0.12) 46%, rgba(4,8,24,0.22) 66%, rgba(4,8,24,0.85) 100%)'}} />
			{frame < morphAt + 14 ? <SchCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<GoldPartikel t={frame} n={42} opacity={0.8 * dim} top={360} bottom={1250} />
					<SceneTag text="DIE NACHRICHT" color={Z.gold} icon="info" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', transformOrigin: '50% 0%', scale: String(1 - 0.36 * up), translate: `0 ${-12 * up}px`}}>
						<In at={morphAt + 4} dy={-20} style={{position: 'relative'}}>
							<Raum text="FRANKFURT KOMMT AUF DEN" size={50} color="#FFFFFF" depth={6} glow={0.2} />
						</In>
						<div style={{marginTop: 8, opacity: Math.min(1, big * 1.6), scale: String(0.6 + 0.4 * big), translate: `0 ${(1 - big) * 60}px`}}>
							<Raum text="20 €" size={250} color={Z.gold} side={Z.goldSeite} depth={16} glow={0.5} shine={shine} />
						</div>
						<div style={{marginTop: 6, opacity: interpolate(frame, [atKuenftig, atKuenftig + 8], [0, 1], clamp)}}>
							<Raum text="KÜNFTIGEN 20-EURO-SCHEIN" size={52} color={Z.blau} depth={7} glow={0.2} />
						</div>
					</div>
					<In at={atGestern - 4} dy={40} style={{left: 64, width: 866, top: 772, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 24px', borderRadius: 24, background: Z.panel, border: `3px solid ${Z.gold}`, boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 34px ${withAlpha(Z.gold, 0.2)}`}}>
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 116, borderRadius: 14, overflow: 'hidden', border: `2px solid ${withAlpha(Z.gold, 0.6)}`}}>
								<div style={{width: '100%', padding: '3px 0', background: Z.gold, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, color: '#0B1029'}}>{ENTSCHEIDUNG.wochentag.toUpperCase()}</div>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, lineHeight: 1.05, color: '#FFFFFF'}}>14</div>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, color: Z.blau, paddingBottom: 4}}>DEZ 2026</div>
							</div>
							<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: COLORS.text}}>DIE EZB HAT DAS DESIGN</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: COLORS.text}}>DER NÄCHSTEN EURO-SCHEINE</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.05, color: Z.gold}}>AUSGEWÄHLT</span>
							</div>
						</div>
					</In>
					<WeltLabel cam={orbitToCam(cam)} p={EZB_PUNKTE.antenne} on={interpolate(frame, [atEzb, atEzb + 10], [0, 1], clamp) * (1 - up)} dy={-14}>
						<Bubble text="EZB" sub="FRANKFURT-OSTEND" color={Z.gold} size={26} />
					</WeltLabel>
					<Illu top={1200} opacity={dim} />
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} volume={0.6} />
			<Sfx name="impact.statistic" at={at20 + 2} volume={0.85} />
			<Sfx name="headline.accent" at={atGestern} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Orbit um den EZB-Turm → Match-Cut auf die Rückseite */

export const EzbScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 108);
	const atRueck = Math.max(0, wordFrame(cues, 'Rückseite', b1.from + 8) - 6);
	const atHoch = wordFrame(cues, 'EZB-Hochhaus', b1.from + 30) - 3;
	const atOst = wordFrame(cues, 'Ostend', b1.from + 80) - 3;
	const match = b2.from - 6;
	const atFertig = wordFrame(cues, 'fertige', b2.from + 60) - 4;
	const cam = interpolateOrbit(
		frame,
		[
			{frame: 0, cam: E_NAH},
			{frame: atOst - 6, cam: EZB_ORBITS.sueden},
			{frame: match, cam: EZB_ORBITS.abgleich},
			{frame: durationInFrames + 20, cam: {...EZB_ORBITS.abgleich, psi: EZB_ORBITS.abgleich.psi + 5, d: 470}},
		],
		EASE_IN_OUT,
	);
	const kante = interpolate(frame, [atHoch, atHoch + 10, match - 4, match + 8], [0.3, 1, 1, 0.5], clamp);
	const reveal = interpolate(frame, [match - 8, match + 8], [0, 1], {...clamp, easing: EASE_OUT});
	const dimWelt = interpolate(frame, [match - 8, match + 10], [0, 0.62], clamp);
	const lab = interpolate(frame, [atHoch, atHoch + 10, match - 10, match - 2], [0, 1, 1, 0], clamp);
	const ostLab = interpolate(frame, [atOst, atOst + 10, match - 10, match - 2], [0, 1, 1, 0], clamp);
	const panelScale = 1 + 0.018 * interpolate(frame, [match, durationInFrames], [0, 1], clamp);
	const kopf = useSpring(atRueck, 13, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 260} kante={kante} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.84) 0%, rgba(4,8,24,0.3) 22%, rgba(4,8,24,0.05) 42%, rgba(4,8,24,0.1) 64%, rgba(4,8,24,0.82) 100%)'}} />
			<AbsoluteFill style={{backgroundColor: `rgba(4,6,20,${dimWelt})`}} />
			<SceneTag text="DIE RÜCKSEITE" color={Z.gold} icon="pin" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: Math.min(1, kopf * 1.6), translate: `0 ${(1 - kopf) * -24}px`}}>
				<Pill text={frame < match ? 'AUF DER RÜCKSEITE DES ZWANZIGERS' : 'RÜCKSEITE · 20 EURO · ENTWURF H'} color={Z.gold} icon="doc" size={27} />
			</div>
			<WeltLabel cam={orbitToCam(cam)} p={EZB_PUNKTE.antenne} on={lab} dy={-16}>
				<Bubble text="EZB-HOCHHAUS" sub="SITZ DER EUROPÄISCHEN ZENTRALBANK" color={Z.gold} size={30} stem={22} />
			</WeltLabel>
			<WeltLabel cam={orbitToCam(cam)} p={EZB_PUNKTE.halle} on={ostLab} dy={-8} dx={40}>
				<Pill text="FRANKFURT-OSTEND" color={Z.blau} icon="pin" size={22} />
			</WeltLabel>
			{reveal > 0.001 ? (
				<div style={{position: 'absolute', inset: 0, opacity: reveal}}>
					<EntwurfTafel
						src={ZWANZIGER.hinten}
						width={EZB_ABGLEICH.tafel.width}
						ratio={ZWANZIGER.ratio}
						glow={interpolate(frame, [match, match + 20, match + 50], [1, 1, 0.45], clamp)}
						glowColor={Z.gold}
						labelSize={23}
						hinweis={frame >= atFertig ? 'AUSGEWÄHLTER ENTWURF – NOCH KEIN FERTIGER SCHEIN' : undefined}
						hinweisColor={Z.goldHell}
						style={{left: EZB_ABGLEICH.tafel.left, top: EZB_ABGLEICH.tafel.top, scale: String(panelScale), transformOrigin: `${EZB_ABGLEICH.turmX - EZB_ABGLEICH.tafel.left}px ${EZB_ABGLEICH.dachY - EZB_ABGLEICH.tafel.top}px`}}
					/>
				</div>
			) : null}
			{frame < match + 6 ? <Illu top={1200} opacity={1 - reveal} /> : null}
			<Sfx name="whoosh.cinematic" at={atOst - 6} volume={0.9} />
			<Sfx name="reveal.accent" at={match + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Kommentarfrage über der nächtlichen Skyline */

const F_START: OrbitCam = {psi: -62, d: 1500, y: 120, pitch: 7, f: 1600, cx: 700, cy: 1300};
const F_END: OrbitCam = {psi: -76, d: 1250, y: 80, pitch: 5, f: 1650, cx: 760, cy: 1290};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 0);
	const atFindet = Math.max(0, wordFrame(cues, 'findet', g1.from) - 6);
	const atZw = wordFrame(cues, 'Zwanziger', g1.from + 36) - 4;
	const atKom = wordFrame(cues, 'Kommentare', g1.from + 70) - 6;
	const cam = interpolateOrbit(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	const q = useSpring(atFindet, 12, 160);
	const zw = useSpring(atZw, 12, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} kante={0.7} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.55) 26%, rgba(4,8,24,0.25) 46%, rgba(4,8,24,0.3) 66%, rgba(4,8,24,0.85) 100%)'}} />
			<GoldPartikel t={frame + 300} n={40} opacity={0.8} top={380} bottom={1250} />
			<SceneTag text="EURE MEINUNG" color={Z.gold} icon="chat" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, q * 1.6), translate: `0 ${(1 - q) * 40}px`, scale: String(0.88 + 0.12 * q)}}>
				<Raum text="WIE FINDET IHR" size={84} color="#FFFFFF" depth={10} glow={0.25} />
				<Raum text="FRANKFURT AUF DEM" size={80} color={Z.blau} depth={10} glow={0.25} />
				<div style={{opacity: Math.min(1, zw * 1.6), scale: String(0.7 + 0.3 * zw)}}>
					<Raum text="ZWANZIGER?" size={124} color={Z.gold} side={Z.goldSeite} depth={14} glow={0.45} />
				</div>
			</div>
			<In at={atKom} dy={30} style={{left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center'}}>
				<Pill text="AB IN DIE KOMMENTARE" color={Z.gold} icon="chat" size={34} />
			</In>
			<Illu top={1200} />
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
	const cam = interpolateOrbit(frame, [{frame: 0, cam: F_END}, {frame: durationInFrames, cam: {...F_END, psi: -84, d: 1400}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 900} kante={0.6} />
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

/** Kennzeichnung allein (für Stellen, an denen mehrere Tafeln eine gemeinsame Zeile haben). */
export const GemeinsameKennzeichnung: React.FC<{top: number; text?: string; hinweis?: string; size?: number}> = ({top, text = 'GESTALTUNGSENTWÜRFE · QUELLE: EZB', hinweis, size = 21}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
		<Kennzeichnung text={text} size={size} hinweis={hinweis} hinweisColor={Z.goldHell} />
	</div>
);
