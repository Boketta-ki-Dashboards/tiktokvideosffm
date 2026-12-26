import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {RoemerFacade} from '../../frankfurt-erklaert-20nov-oepnv/visuals/Transit';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {LABOR_ANCHOR, LABOR_PERSPECTIVE, LaborKarte, laborXY} from '../../frankfurt-erklaert-schueler-smartcity-21dez/visuals/Stadtlabor';
import {COVER, OUTRO, STAND} from '../content';
import {WALD_COVER_LAYOUT} from '../cover-layout';
import {ANBINDUNG, BAUPHASE, DIFFERENZ, FARBE, GESPRAECH, HELLMANN, KAPAZITAET, LOEWENANTEIL, OFFENE_PUNKTE, ORTE, PLUS_AUGUST, PROZENT, RANG3, RECHNUNG, ROLLEN, SCHLUSS, STUFEN, VARIANTEN, ZIEL, zahl} from '../data/fakten';
import {ArenaSvg, bauphase, BESTAND, NEUBAU, orbitCam} from '../visuals/Arena';
import {lookCam, PROFIL, TribuenenModell} from '../visuals/Schnitt';
import {ARENA_POS, arenaCam, flugCam, lokal, WALD_CAMS, WaldDefs, WaldWelt} from '../visuals/WaldWelt';
import {Balken, BALKEN_W, Blende, ease, Karte, PlanHinweis, Skala, T, Zeile, ZielBalken} from './Teile';

/**
 * #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“ – VOM MAIN INS WALDSTADION.
 * Eine Kamera durch eine Welt: Skyline → Main → Stadtwald → Arena → Innenraum → Tribünenschnitt → Modelle → Karte → Römer → Skyline.
 * Bestand = Weiß/Warm (massiv), diskutierte Aufstockung = Gold gestrichelt, möglicher Neubau = kühles Blau, offen = Grau gestrichelt.
 * Zukunftsmodelle immer mit „ILLUSTRATION – KEINE GENEHMIGTE BAUPLANUNG“. Keine Logos, keine Fans, keine Baustellen-Gefahr.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const L = WALD_COVER_LAYOUT;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixCam = (a: WorldCam, b: WorldCam, t: number): WorldCam => ({x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), yaw: mix(a.yaw ?? 0, b.yaw ?? 0, t), pitch: mix(a.pitch, b.pitch, t), f: mix(a.f ?? 1000, b.f ?? 1000, t), cx: mix(a.cx ?? 540, b.cx ?? 540, t), cy: mix(a.cy ?? 960, b.cy ?? 960, t)});

/** Blaupausen-Bühne für Schnitt und Modellvergleich. */
const Modellraum: React.FC<{t: number; opacity?: number}> = ({t, opacity = 1}) => (
	<AbsoluteFill style={{opacity, background: 'radial-gradient(ellipse 80% 46% at 50% 47%, #1B2C66 0%, #0C1434 55%, #070B20 100%)'}}>
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{new Array(23).fill(0).map((_, i) => {
				const x = (i - 11) * 120 + ((t * 0.25) % 120);
				return <line key={`v${i}`} x1={540 + x * 0.42} y1={900} x2={540 + x * 2.6} y2={1920} stroke="rgba(140,180,255,0.13)" strokeWidth={1.6} />;
			})}
			{new Array(11).fill(0).map((_, i) => {
				const y = 900 + 1020 * Math.pow((i + 1) / 11, 1.9);
				return <line key={`h${i}`} x1={0} x2={1080} y1={y} y2={y} stroke="rgba(140,180,255,0.13)" strokeWidth={1.6} />;
			})}
		</svg>
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ Titelbild */

export const WaldCover: React.FC<{thumbnail?: boolean; morph?: number; meta?: number; stage?: boolean}> = ({thumbnail = false, morph = 0, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const text = 1 - Math.min(1, Math.max(0, morph) * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<WaldDefs />
			{stage ? <WaldWelt cam={thumbnail ? WALD_CAMS.tele : WALD_CAMS.skyline} t={frame + 30} arena={{kontur: 1, funken: 1}} /> : null}
			<AbsoluteFill style={{opacity: text, background: 'linear-gradient(rgba(4,7,22,0.7) 0%, rgba(4,7,22,0.55) 18%, rgba(4,7,22,0.72) 26%, rgba(4,7,22,0.52) 37%, rgba(4,7,22,0.04) 42%, rgba(4,7,22,0) 58%, rgba(4,7,22,0.5) 66%, rgba(4,7,22,0.88) 82%, rgba(4,7,22,0.94) 100%)'}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -34}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				{[
					{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: YELLOW, side: Z.goldSeite, d: 14},
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: '#FFFFFF', side: Z.stahlSeite, d: 10},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={z.d} glow={0.35} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 2, color: FARBE.neubau, textShadow: '0 4px 18px rgba(0,0,0,0.95)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.hinweisTop, height: L.hinweisBottom - L.hinweisTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px dashed ${FARBE.offen}`}}>
						<P2Icon name="info" size={28} color={FARBE.offen} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: '2.5px solid #FFFFFF'}}>
							<P2Icon name="users" size={26} color="#FFFFFF" />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 1 · Skyline → Main → Stadtwald → Stadion */

const SKY_DRIFT: WorldCam = {...WALD_CAMS.skyline, x: WALD_CAMS.skyline.x - 46, y: 37};
const FLUG = [SKY_DRIFT, WALD_CAMS.schwenk, WALD_CAMS.waldrand, WALD_CAMS.reveal];

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const start = a1.from - 6;
	const at80 = wordFrame(cues, '80.000', a1.from + 12) - 3;
	const atFans = wordFrame(cues, 'Fans', a1.from + 34) - 3;
	const atWald = wordFrame(cues, 'Waldstadion', a1.from + 62) - 2;
	const morph = interpolate(frame, [start, start + 12], [0, 1], clamp);
	const meta = interpolate(frame, [start - 8, start], [1, 0], clamp);
	const ankunft = atWald + 14;
	const u = interpolate(frame, [start, ankunft], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cam =
		frame <= start
			? mixCam(WALD_CAMS.skyline, SKY_DRIFT, interpolate(frame, [0, start], [0, 1], clamp))
			: frame < ankunft
				? flugCam(u, FLUG)
				: mixCam(WALD_CAMS.reveal, arenaCam(-140, 415, 205, {cy: 1030, ty: 20}), interpolate(frame, [ankunft, durationInFrames + 8], [0, 1], clamp) * 0.9);
	const z = useSpring(at80, 11, 150);
	const fr = useSpring(atFans, 11, 170);
	const licht = interpolate(frame, [start + 20, ankunft], [0.45, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 30} licht={licht} arena={{licht, sweep: interpolate(frame, [ankunft - 6, ankunft + 40], [0, 1], clamp), kontur: ease(frame, ankunft - 4, 16)}} />
			<AbsoluteFill style={{opacity: interpolate(frame, [start, start + 12], [0, 1], clamp)}}>
				<Blende top={0.78} von={44} bis={64} />
			</AbsoluteFill>
			{frame < start + 14 ? <WaldCover stage={false} morph={morph} meta={meta} /> : null}
			{frame > start + 6 ? (
				<>
					<SceneTag text="WALDSTADION" color={YELLOW} icon="pin" />
					<Zeile text="BIS ZU" size={64} top={372} on={z} />
					<Zeile text="80.000" size={214} top={440} color={YELLOW} on={z} depth={18} glow={0.45} dy={60} full />
					<Zeile text="FANS?" size={130} top={650} on={fr} depth={13} full />
					<In at={atWald + 4} dy={18} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
						<Pill text="VORSTELLUNG DER EINTRACHT" color={FARBE.neubau} icon="megaphone" size={27} />
					</In>
				</>
			) : null}
			<Sfx name="whoosh.short" at={start + 16} volume={0.8} />
			<Sfx name="impact.statistic" at={at80 + 6} volume={0.64} />
			<Sfx name="reveal.accent" at={ankunft - 6} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 2 · 51.500 → 59.500 → 60.100 */

const ORBIT_B = arenaCam(-38, 400, 190, {cy: 1070, ty: 20});
const kreis = (deg: number, dist: number, y: number, o: Parameters<typeof orbitCam>[3]) => arenaCam(deg, dist, y, o);

export const ErweitertScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a2 = cue(cues, 'a2', 6);
	const atAug = wordFrame(cues, 'August', a2.from + 14) - 4;
	const at600 = wordFrame(cues, '600', a2.from + 36) - 4;
	const atTrotz = wordFrame(cues, 'Trotzdem', a2.from + 80) - 4;
	const atHell = wordFrame(cues, 'Hellmann', a2.from + 118) - 4;
	const atNeu = wordFrame(cues, 'neu', a2.from + 138) - 4;
	const u = interpolate(frame, [0, durationInFrames + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const cam = kreis(mix(-140, -38, u), mix(415, 400, u), mix(205, 190, u), {cy: mix(1030, 1070, u), ty: 20});
	const an = [2, Math.max(8, atAug - 12), at600 - 6];
	const weg = interpolate(frame, [atTrotz, atTrotz + 12], [1, 0], clamp);
	const lupe = useSpring(at600 + 4, 12, 170);
	const neu = useSpring(atTrotz + 4, 13, 160);
	const wort = useSpring(atNeu, 11, 180);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 150} arena={{sweep: interpolate(frame, [at600, at600 + 40], [0, 1], clamp), kontur: interpolate(frame, [0, 10], [1, 0], clamp) + ease(frame, atNeu, 16)}} />
			<Blende top={0.9} von={46} bis={66} />
			<SceneTag text={frame < atTrotz + 4 ? 'KAPAZITÄT FUSSBALL' : 'DER VORSCHLAG'} color={frame < atTrotz + 4 ? '#FFFFFF' : FARBE.neubau} icon={frame < atTrotz + 4 ? 'users' : 'megaphone'} />
			{weg > 0.01 ? (
				<div style={{position: 'absolute', left: 64, top: 378, width: BALKEN_W, opacity: weg, translate: `0 ${(1 - weg) * -40}px`}}>
					{STUFEN.map((s, i) => {
						const on = ease(frame, an[i], 16);
						const heute = i === 2;
						return (
							<div key={s.label} style={{position: 'relative', height: 124, opacity: Math.min(1, on * 3)}}>
								<div style={{display: 'flex', alignItems: 'baseline', gap: 14, height: 46}}>
									<T size={heute ? 46 : 38} color={heute ? '#FFFFFF' : withAlpha('#FFFFFF', 0.82)} style={{textShadow: '0 3px 12px #000'}}>{zahl(interpolate(on, [0, 1], [s.wert - 2500, s.wert]))}</T>
									<T size={25} body w={800} color={heute ? FARBE.warm : withAlpha('#FFFFFF', 0.7)} ls={1.2} style={{textShadow: '0 2px 8px #000'}}>{s.label}</T>
								</div>
								<div style={{position: 'relative', height: 50, marginTop: 18}}>
									<Balken wert={s.wert} on={on} h={40} farbe={heute ? '#FFF1D2' : '#8E9CCB'} hell={heute ? '#FFFFFF' : '#C4CEF0'} />
									{heute ? (
										<svg width={BALKEN_W + 40} height={90} style={{position: 'absolute', left: 0, top: -20, overflow: 'visible', opacity: Math.min(1, lupe * 1.5)}}>
											<rect x={(BALKEN_W * KAPAZITAET.zuletzt) / ZIEL.bis} y={18} width={(BALKEN_W * PLUS_AUGUST) / ZIEL.bis} height={44} fill={YELLOW} />
											<path d={`M${(BALKEN_W * KAPAZITAET.heute) / ZIEL.bis} 62 L ${BALKEN_W * 0.79} 118`} stroke={YELLOW} strokeWidth={4} fill="none" strokeDasharray="9 7" />
										</svg>
									) : null}
								</div>
							</div>
						);
					})}
					<Skala opacity={ease(frame, 4, 12)} />
				</div>
			) : null}
			{/* Lupe: +600 im gleichen Maßstab vergrößert dargestellt */}
			{weg > 0.01 && lupe > 0.01 ? (
				<div style={{position: 'absolute', left: 440, top: 812, width: 490, opacity: Math.min(1, lupe * 1.6) * weg, scale: String(0.7 + 0.3 * lupe), transformOrigin: '60% 0%'}}>
					<Karte farbe={YELLOW} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '14px 20px'}}>
						<svg width={96} height={96} viewBox="0 0 96 96" style={{flexShrink: 0}}>
							<circle cx={42} cy={42} r={36} fill="#141C42" stroke="#FFFFFF" strokeWidth={5} />
							<path d="M69 69 L90 90" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
							<clipPath id="w41-lupe"><circle cx={42} cy={42} r={33} /></clipPath>
							<g clipPath="url(#w41-lupe)">
								<rect x={0} y={20} width={38} height={18} fill="#8E9CCB" />
								<rect x={0} y={46} width={38} height={18} fill="#FFF1D2" />
								<rect x={38} y={46} width={22} height={18} fill={YELLOW} />
							</g>
						</svg>
						<div>
							<T size={48} color={YELLOW}>+{zahl(PLUS_AUGUST)} PLÄTZE</T>
							<T size={27} body w={800} color={withAlpha('#FFFFFF', 0.85)} ls={1}>AUGUST 2026</T>
						</div>
					</Karte>
				</div>
			) : null}
			{neu > 0.01 ? (
				<>
					<Zeile text="TROTZDEM:" size={70} top={384} on={neu} />
					<Zeile text="KOMPLETT NEU?" size={100} top={474} color={YELLOW} on={wort} depth={13} full />
					<In at={atHell} dy={24} style={{left: 64, width: 866, top: 622, display: 'flex', justifyContent: 'center'}}>
						<Karte farbe={FARBE.neubau} style={{textAlign: 'center'}}>
							<T size={42}>{HELLMANN.name}</T>
							<T size={26} body w={700} color={withAlpha('#FFFFFF', 0.82)}>{HELLMANN.rolle}</T>
						</Karte>
					</In>
				</>
			) : null}
			<Sfx name="graph.rise" at={14} volume={0.42} />
			<Sfx name="number.reveal" at={at600} volume={1.1} />
			<Sfx name="headline.accent" at={atNeu} volume={0.54} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 3 · Innenraum: heute gegen Ziel */

const INNEN = (yaw: number, f = 640): WorldCam => ({x: ARENA_POS.x, y: 15, z: ARENA_POS.z - 40, yaw, pitch: 0.5, f, cx: 540, cy: 1110});
const TAUCH = [ORBIT_B, {x: ARENA_POS.x - 60, y: 190, z: ARENA_POS.z - 190, yaw: -14, pitch: 42, f: 900, cx: 540, cy: 1070} as WorldCam, {x: ARENA_POS.x - 8, y: 74, z: ARENA_POS.z - 62, yaw: -9, pitch: 36, f: 720, cx: 540, cy: 1090} as WorldCam, INNEN(-10)];

export const ZielScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 6);
	const b2 = cue(cues, 'b2', 90);
	const at60 = wordFrame(cues, '60.100', b1.from + 24) - 3;
	const at70 = wordFrame(cues, '70.000', b2.from + 24) - 4;
	const at80 = wordFrame(cues, '80.000', b2.from + 50) - 4;
	const atSteh = wordFrame(cues, 'Stehplätzen', b2.from + 96) - 4;
	const atFam = wordFrame(cues, 'Familien', b2.from + 128) - 4;
	const at199 = wordFrame(cues, '19.900', b2.from + 178) - 4;
	const tief = Math.max(46, at60 + 8);
	const cam = frame < tief ? flugCam(interpolate(frame, [0, tief], [0, 1], {...clamp, easing: EASE_IN_OUT}), TAUCH) : INNEN(interpolate(frame, [tief, durationInFrames + 8], [-10, 12], clamp), interpolate(frame, [tief, durationInFrames + 8], [640, 700], clamp));
	const heute = useSpring(at60, 12, 160);
	const zielOn = interpolate(frame, [at70, at80 + 10], [0, 1], {...clamp, easing: EASE_OUT});
	const mehr = useSpring(at199, 11, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 300} arena={{funken: 1}} />
			<Blende top={0.92} von={50} bis={66} />
			<SceneTag text="HEUTE GEGEN ZIEL" color="#FFFFFF" icon="users" />
			<div style={{position: 'absolute', left: 64, top: 372, width: BALKEN_W, opacity: Math.min(1, heute * 1.6)}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
					<Raum text={zahl(KAPAZITAET.heute)} size={104} color="#FFFFFF" depth={11} glow={0.25} />
					<T size={40} color={FARBE.warm} style={{textShadow: '0 3px 12px #000'}}>HEUTE</T>
				</div>
				<div style={{position: 'relative', height: 62, marginTop: 18}}>
					<Balken wert={KAPAZITAET.heute} on={ease(frame, at60, 18)} h={48} farbe="#FFF1D2" />
				</div>
			</div>
			{zielOn > 0.001 ? (
				<div style={{position: 'absolute', left: 64, top: 584, width: BALKEN_W, opacity: Math.min(1, zielOn * 4)}}>
					<div style={{position: 'relative', height: 62}}>
						<ZielBalken on={zielOn} h={48} t={frame} />
					</div>
					<div style={{marginTop: 12, opacity: ease(frame, at70 + 4, 12)}}>
						<Skala />
					</div>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 20}}>
						<Raum text={`${zahl(ZIEL.von)} – ${zahl(ZIEL.bis)}`} size={70} color={FARBE.neubau} depth={10} glow={0.35} side="#1D3E78" />
						<T size={27} color="#DCEBFF" style={{textShadow: '0 3px 12px #000'}}>HELLMANNS ZIEL</T>
					</div>
				</div>
			) : null}
			<In at={atSteh} dx={-40} dy={0} style={{left: 64, top: 846}} out={1 - mehr}>
				<Pill text="MEHR STEHPLÄTZE" color={FARBE.neubau} icon="users" size={29} />
			</In>
			<In at={atFam} dx={40} dy={0} style={{left: 512, top: 846}} out={1 - mehr}>
				<Pill text="MEHR FAMILIENPLÄTZE" color={FARBE.neubau} icon="plus" size={29} />
			</In>
			{mehr > 0.01 ? (
				<div style={{position: 'absolute', left: 0, width: 1080, top: 822, display: 'flex', justifyContent: 'center', opacity: Math.min(1, mehr * 1.6), scale: String(0.8 + 0.2 * mehr)}}>
					<Karte farbe={YELLOW} dashed style={{textAlign: 'center', padding: '18px 34px 20px'}}>
						<T size={34} color="#FFFFFF" ls={2}>BIS ZU</T>
						<T size={104} color={YELLOW} style={{lineHeight: 1}}>{zahl(DIFFERENZ.bis)}</T>
						<div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18}}>
							<T size={40}>PLÄTZE MEHR</T>
							<T size={40} color={FARBE.neubau}>RUND +{Math.round(PROZENT.bis)} %</T>
						</div>
						<T size={22} body w={800} color={withAlpha('#FFFFFF', 0.75)} ls={1} style={{marginTop: 8}}>{RECHNUNG}</T>
					</Karte>
				</div>
			) : null}
			<Sfx name="whoosh.short" at={24} volume={0.7} />
			<Sfx name="impact.statistic" at={at60 + 2} volume={0.65} />
			<Sfx name="graph.rise" at={at80} volume={0.7} />
			<Sfx name="number.reveal" at={at199 + 2} volume={1.1} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 4 · Tribünenschnitt und dritter Rang */

const S0 = lookCam([-30, 40, -96], [70, 24, 14], {f: 1250, cy: 1000});
const S1 = lookCam([-52, 56, -140], [74, 36, 18], {f: 1460, cy: 960});
const S2 = lookCam([-64, 62, -176], [70, 50, 18], {f: 1400, cx: 566, cy: 945});

export const RangScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 6);
	const c2 = cue(cues, 'c2', 70);
	const atAuf = wordFrame(cues, 'aufstocken', c1.from + 40) - 4;
	const atDritt = wordFrame(cues, 'dritter', c2.from + 6) - 4;
	const at20 = wordFrame(cues, '20.000', c2.from + 26) - 4;
	const at500 = wordFrame(cues, '500', c2.from + 86) - 4;
	const atUn = wordFrame(cues, 'hält', c2.from + 160) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: S0}, {frame: atAuf + 6, cam: S1}, {frame: at20 + 24, cam: S2}, {frame: durationInFrames + 10, cam: {...S2, x: S2.x - 10, yaw: (S2.yaw ?? 0) + 2.4, y: S2.y + 3}}], EASE_IN_OUT);
	const rang = useSpring(atDritt, 14, 70);
	const sicht = interpolate(frame, [at20 + 20, at20 + 56], [0, 1], {...clamp, easing: EASE_OUT});
	const kosten = useSpring(at500, 11, 150);
	const aus = interpolate(frame, [durationInFrames - 15, durationInFrames - 8], [1, 0], clamp);
	const lab = (p: [number, number, number]) => projectWorld(cam, p);
	const lo = lab([98, 40, 0]);
	const lu = lab([62, 8, 0]);
	const lr = lab([PROFIL.dritter.x0 + 4, PROFIL.dritter.y0 + (1 - rang) * 26, 0]);
	const tagStyle = (x: number, y: number, on: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, translate: '-50% -50%', opacity: on, padding: '4px 12px', borderRadius: 9, background: 'rgba(8,12,32,0.88)', border: '2px solid rgba(255,255,255,0.8)'});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Modellraum t={frame} />
			<TribuenenModell cam={cam} t={frame} rang={rang} sicht={sicht} />
			{lu ? <div style={tagStyle(lu.x + 30, lu.y - 6, ease(frame, 8) * 0.95 * Math.max(0, 1 - kosten))}><T size={25}>UNTERRANG</T></div> : null}
			{lo ? <div style={tagStyle(lo.x + 70, lo.y + 26, ease(frame, 14) * 0.95)}><T size={25}>OBERRANG</T></div> : null}
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(4,7,22,0.75) 0%, rgba(4,7,22,0.35) 24%, rgba(4,7,22,0) 34%, rgba(4,7,22,0) 66%, rgba(4,7,22,0.78) 82%)'}} />
			<SceneTag text="WARUM NEU?" color={FARBE.aufstockung} icon="info" />
			<Zeile text="EINFACH AUFSTOCKEN?" size={68} top={378} on={useSpring(4, 13, 170) * (1 - ease(frame, atDritt + 4, 10))} />
			{rang > 0.02 ? (
				<div style={{position: 'absolute', left: 64, top: 372, opacity: Math.min(1, rang * 2)}}>
					<Raum text={RANG3.titel} size={62} color={FARBE.aufstockung} side={Z.goldSeite} depth={9} glow={0.35} />
					<div style={{marginTop: 12, opacity: ease(frame, at20)}}>
						<Pill text={RANG3.zusatz} color={FARBE.aufstockung} icon="users" size={27} dashed />
					</div>
				</div>
			) : null}
			{lr && rang > 0.4 ? (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: ease(frame, atDritt + 14) * (1 - Math.min(1, kosten))}}>
					<path d={`M330 ${530} L${330} ${Math.max(560, lr.y - 30)} L${lr.x - 12} ${lr.y}`} fill="none" stroke={FARBE.aufstockung} strokeWidth={4} strokeDasharray="10 8" />
					<circle cx={lr.x - 8} cy={lr.y} r={9} fill={FARBE.aufstockung} />
				</svg>
			) : null}
			{kosten > 0.01 && aus > 0.01 ? (
				<div style={{position: 'absolute', left: 64, top: 524, opacity: Math.min(1, kosten * 1.6) * aus, scale: String(0.84 + 0.16 * kosten), transformOrigin: '0% 0%'}}>
					<Karte farbe={FARBE.aufstockung} style={{padding: '16px 24px 16px', background: 'rgba(12,12,26,0.95)', width: 676}}>
						<T size={58} color={FARBE.aufstockung}>{RANG3.kosten}</T>
						<T size={27} body w={800} style={{marginTop: 4}}>{RANG3.bezug}</T>
						<div style={{marginTop: 10, paddingTop: 8, borderTop: `2px dashed ${withAlpha('#FFFFFF', 0.4)}`}}>
							<T size={27} color={FARBE.offen}>{RANG3.neubau}</T>
						</div>
					</Karte>
				</div>
			) : null}
			<div style={{position: 'absolute', left: 64, top: 718, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10, opacity: aus}}>
				<In at={atUn} dy={18} style={{position: 'relative'}}>
					<Pill text={RANG3.urteil} color={FARBE.aufstockung} icon="alert" size={30} solid />
				</In>
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 1176, display: 'flex', justifyContent: 'center', opacity: ease(frame, at500 + 14)}}>
				<T size={24} body w={800} style={{padding: '5px 14px', borderRadius: 10, background: 'rgba(6,12,28,0.9)'}}>{RANG3.gegen}</T>
			</div>
			<PlanHinweis opacity={ease(frame, atDritt + 4)} />
			<Sfx name="whoosh.short" at={8} volume={0.6} />
			<Sfx name="map.marker" at={atDritt + 14} volume={1} />
			<Sfx name="impact.statistic" at={at500 + 3} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 5 · Aufstockung ↔ Neubau am selben Standort */


const VariantenKarte: React.FC<{x: number; farbe: string; kopf: string; titel: string; satz: string; on: number; dashed?: boolean}> = ({x, farbe, kopf, titel, satz, on, dashed}) => (
	<div style={{position: 'absolute', left: x - 206, width: 412, top: 1010, display: 'flex', justifyContent: 'center', opacity: Math.min(1, on * 1.5), translate: `0 ${(1 - on) * 30}px`}}>
		<Karte farbe={farbe} dashed={dashed} style={{textAlign: 'center', padding: '12px 18px 14px'}}>
			<T size={24} color={farbe} ls={2}>{kopf}</T>
			<T size={42}>{titel}</T>
			<T size={27} body w={700} color={withAlpha('#FFFFFF', 0.85)}>{satz}</T>
		</Karte>
	</div>
);

export const NeubauScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 6);
	const atSelb = wordFrame(cues, 'selben', d1.from + 32) - 6;
	const atTrib = wordFrame(cues, 'Tribüne', d1.from + 64) - 4;
	const land = interpolate(frame, [atSelb, atSelb + 30], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const dreh = frame * 0.12;
	const cam = arenaCam(-26 + interpolate(frame, [atSelb + 30, durationInFrames + 8], [0, 5], clamp), 345, 262, {cy: 950, ty: 14});
	const camA = orbitCam(-34 + dreh, 560, 330, {cx: mix(286, -280, land), cy: 830, f: 930});
	const camB = mixCam(orbitCam(-34 + dreh, 560, 330, {cx: 794, cy: 830, f: 930}), lokal(cam), land);
	const aB = useSpring(2, 13, 150);
	const bB = useSpring(10, 13, 150);
	const zustand = [1, 0, 3, 2].map((o) => ({alt: 0, neu: frame < atTrib ? 1 : interpolate(frame, [atTrib + o * 7, atTrib + 4 + o * 7, atTrib + 16 + o * 7], [1, 0.35, 1], clamp)}));
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 600} ohneArena licht={0.9} />
			<Modellraum t={frame + 200} opacity={1 - land} />
			{land < 1 ? <ArenaSvg id="A" cam={camA} t={frame} rang3={1} licht={0.95} opacity={Math.min(1, aB * 1.5) * (1 - land)} /> : null}
			<ArenaSvg id="B" cam={camB} t={frame} zustand={zustand} opacity={Math.min(1, bB * 1.5)} />
			<Blende top={0.86} von={40} bis={64} />
			<SceneTag text="ZWEI MODELLE" color={FARBE.neubau} icon="route" />
			<VariantenKarte x={278} farbe={FARBE.aufstockung} kopf="A" titel={VARIANTEN.a.titel} satz={VARIANTEN.a.satz} on={aB * (1 - land)} dashed />
			<VariantenKarte x={724} farbe={FARBE.neubau} kopf="B" titel={VARIANTEN.b.titel} satz={VARIANTEN.b.satz} on={bB * (1 - land)} />
			<Zeile text="HELLMANNS IDEE" size={62} top={380} on={useSpring(4, 13, 170) * (1 - ease(frame, atSelb, 8))} />
			<Zeile text="NEUBAU" size={118} top={372} color={FARBE.neubau} side="#1D3E78" on={ease(frame, atSelb + 9, 14)} depth={14} full />
			<Zeile text="AM SELBEN STANDORT" size={64} top={510} on={ease(frame, atSelb + 16, 14)} />
			<In at={atSelb + 30} dy={16} style={{left: 0, right: 0, top: 606, display: 'flex', justifyContent: 'center'}}>
				<Pill text={VARIANTEN.favorit} color={FARBE.neubau} icon="megaphone" size={27} />
			</In>
			<PlanHinweis />
			<Sfx name="whoosh.short" at={atSelb + 16} volume={0.6} />
			<Sfx name="impact.subtle" at={atSelb + 30} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 6 · Tribüne für Tribüne */

export const BauphaseScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 6);
	const at30 = wordFrame(cues, '30.000', e1.from + 60) - 4;
	const cam = arenaCam(interpolate(frame, [0, durationInFrames + 8], [-21, 16], clamp), interpolate(frame, [0, durationInFrames], [345, 322], clamp), interpolate(frame, [0, durationInFrames], [262, 300], clamp), {cy: 950, ty: 14});
	const phase = interpolate(frame, [4, durationInFrames - 6], [0, 2.1], clamp);
	const z = useSpring(at30, 11, 150);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 700} arena={{zustand: bauphase(phase)}} />
			<Blende top={0.86} von={40} bis={65} />
			<SceneTag text="BAUEN + SPIELEN?" color={FARBE.neubau} icon="route" />
			<Zeile text="TRIBÜNE FÜR TRIBÜNE" size={62} top={380} on={useSpring(2, 13, 170) * (1 - ease(frame, at30 - 4, 8))} />
			<Zeile text={BAUPHASE.titel} size={92} top={376} color={YELLOW} on={z} depth={13} full />
			<Zeile text={BAUPHASE.zusatz} size={42} top={486} on={ease(frame, at30 + 6, 14)} depth={6} />
			<In at={at30 + 12} dy={14} style={{left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', gap: 14}}>
				<Pill text={BAUPHASE.quelle} color="#FFFFFF" icon="megaphone" size={24} />
				<Pill text={BAUPHASE.offen} color={FARBE.offen} icon="info" size={24} dashed />
			</In>
			<div style={{position: 'absolute', left: 64, width: 866, top: 1160, display: 'flex', justifyContent: 'center', gap: 14, opacity: ease(frame, 10)}}>
				<Pill text="BESTAND IN BETRIEB" color={FARBE.warm} size={23} />
				<Pill text="NEU (SCHEMATISCH)" color={FARBE.neubau} size={23} />
			</div>
			<PlanHinweis />
			<Sfx name="paper.move" at={16} volume={0.7} />
			<Sfx name="map.marker" at={Math.round(durationInFrames * 0.47)} volume={0.62} />
			<Sfx name="number.reveal" at={at30 + 2} volume={1} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 7–9 · Karte: Stadion – Römer – Anbindung */

const ll = (k: keyof typeof ORTE): [number, number] => laborXY(ORTE[k][0], ORTE[k][1]);
const [SX, SY] = ll('stadion');
const [RX, RY] = ll('roemer');
const KARTE_STADION: PlaneCamera = {x: SX + 6, y: SY - 6, zoom: 5.2, tilt: 54, rotate: -8};
const KARTE_BEIDE: PlaneCamera = {x: (SX + RX) / 2 - 4, y: (SY + RY) / 2 + 4, zoom: 2.75, tilt: 46, rotate: -10};
const KARTE_ROEMER: PlaneCamera = {x: RX, y: RY + 6, zoom: 4.6, tilt: 54, rotate: -6};
const pp = (c: PlaneCamera, x: number, y: number, z = 0) => projectPlanePoint(c, LABOR_ANCHOR, LABOR_PERSPECTIVE, x, y, z);

const MiniArena: React.FC<{w: number; t: number; neu?: number}> = ({w, t, neu = 0}) => (
	<div style={{width: w, height: w * 0.62, position: 'relative', overflow: 'visible'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', scale: String(w / 560), translate: `${-260 * (w / 560)}px ${-790 * (w / 560)}px`}}>
			<ArenaSvg id="mini" cam={orbitCam(-28, 520, 330, {cy: 960, f: 1000})} t={t} zustand={neu ? NEUBAU : BESTAND} />
		</div>
	</div>
);

const Ort: React.FC<{text: string; sub?: string; farbe: string; on: number; size?: number}> = ({text, sub, farbe, on, size = 28}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, on * 1.6), scale: String(0.8 + 0.2 * on), padding: '7px 16px 9px', borderRadius: 14, background: 'rgba(7,11,32,0.94)', border: `3px solid ${farbe}`, boxShadow: '0 12px 30px rgba(0,0,0,0.6)'}}>
		<T size={size}>{text}</T>
		{sub ? <T size={size * 0.86} color={farbe}>{sub}</T> : null}
	</div>
);

export const StadtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 6);
	const atWem = wordFrame(cues, 'Waldstadion', f1.from + 26) - 4;
	const atStadt = wordFrame(cues, 'Stadt', f1.from + 50) - 6;
	const cam = interpolateCamera(frame, [{frame: 0, cam: KARTE_STADION}, {frame: Math.max(26, atWem), cam: KARTE_BEIDE}, {frame: durationInFrames + 10, cam: {...KARTE_BEIDE, zoom: 2.9, rotate: -7}}], EASE_IN_OUT);
	const s = pp(cam, SX, SY);
	const r = pp(cam, RX, RY);
	const linie = ease(frame, atStadt - 6, 16);
	const stadt = useSpring(atStadt, 12, 160);
	const verein = useSpring(10, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte
				camera={cam}
				lights={0.9}
				markers={[
					{key: 'arena', x: SX, y: SY, node: <div style={{translate: '0 60px'}}><MiniArena w={330} t={frame} /></div>},
					{key: 'roemer', x: RX, y: RY, node: <div style={{opacity: Math.min(1, ease(frame, 14, 14)), filter: `drop-shadow(0 0 26px ${withAlpha(FARBE.stadt, 0.5)})`}}><RoemerFacade width={250} lit={1} /></div>},
				]}
			/>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={`M${r.x} ${r.y + 14} C ${r.x - 190} ${mix(r.y, s.y, 0.35)}, ${s.x + 160} ${mix(r.y, s.y, 0.6)}, ${s.x + 40} ${s.y - 120}`} fill="none" stroke={FARBE.stadt} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - linie} style={{filter: `drop-shadow(0 0 12px ${FARBE.stadt})`}} />
			</svg>
			<Blende top={0.85} von={30} bis={67} />
			<SceneTag text="WEM GEHÖRT ES?" color={FARBE.stadt} icon="gavel" />
			<Zeile text="STADION DER STADT" size={70} top={378} on={stadt} color="#FFFFFF" />
			<div style={{position: 'absolute', left: r.x, top: r.y - 306, translate: '-50% 0'}}>
				<Ort text={ROLLEN.stadt.name} sub={ROLLEN.stadt.rolle} farbe={FARBE.stadt} on={stadt} size={29} />
			</div>
			<div style={{position: 'absolute', left: Math.max(250, s.x), top: Math.min(1196, s.y + 66), translate: '-50% 0'}}>
				<Ort text={ROLLEN.verein.name} sub={ROLLEN.verein.rolle} farbe="#FFFFFF" on={verein} size={29} />
			</div>
			<div style={{position: 'absolute', left: 716, top: s.y + 6, opacity: 0.85 * ease(frame, 20)}}>
				<T size={24} body w={800} color="#8FD8B0" ls={3}>STADTWALD</T>
			</div>
			<Sfx name="map.zoom" at={20} volume={0.64} />
			<Sfx name="map.location" at={atStadt + 2} volume={0.9} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 8 · Studie und Gespräch */

export const StudieScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f2 = cue(cues, 'f2', 6);
	const f3 = cue(cues, 'f3', 200);
	const atStudie = wordFrame(cues, 'Machbarkeitsstudie', f2.from + 60) - 6;
	const at17 = wordFrame(cues, '17.', f2.from + 102) - 5;
	const atNicht = wordFrame(cues, 'nicht', f2.from + 176) - 6;
	const atGes = wordFrame(cues, 'Gespräch', f3.from + 34) - 6;
	const atVer = wordFrame(cues, 'verschoben', f3.from + 46) - 2;
	const cam = interpolateCamera(frame, [{frame: 0, cam: {...KARTE_BEIDE, zoom: 2.9, rotate: -7}}, {frame: 36, cam: KARTE_ROEMER}, {frame: durationInFrames + 10, cam: {...KARTE_ROEMER, zoom: 5, rotate: 0}}], EASE_IN_OUT);
	const doc = useSpring(8, 12, 130);
	const nenn = interpolate(frame, [atStudie, atStudie + 6, atStudie + 16], [1, 1.09, 1], clamp);
	// Dokument schwebt Richtung Römer, bleibt aber vor der gestrichelten Ablage stehen (lag dort noch nicht vor)
	const weg = interpolate(frame, [atStudie + 8, atNicht], [0, 0.5], {...clamp, easing: EASE_IN_OUT});
	const schweb = Math.sin(frame / 18) * 6;
	const linie = ease(frame, at17 - 4, 20);
	const p2 = ease(frame, f3.from - 4, 14);
	const punkt = (i: number, on: number) => {
		const p = GESPRAECH.punkte[i];
		return (
			<div style={{width: 416, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 26}px`}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
					<div style={{width: 30, height: 30, borderRadius: i === 0 ? 15 : 6, background: i === 0 ? FARBE.stadt : '#FFFFFF', boxShadow: `0 0 18px ${i === 0 ? FARBE.stadt : '#FFFFFF'}`, rotate: i === 0 ? '0deg' : '45deg'}} />
					<T size={40} color={i === 0 ? FARBE.stadt : '#FFFFFF'}>{p.datum}</T>
				</div>
				<Karte farbe={i === 0 ? FARBE.stadt : '#FFFFFF'} style={{marginTop: 12, padding: '10px 16px 12px'}}>
					<T size={25} ls={0.5}>{p.kopf}</T>
					<T size={27} body w={700} color={withAlpha('#FFFFFF', 0.9)} style={{whiteSpace: 'normal', lineHeight: 1.18}}>{p.text}</T>
				</Karte>
			</div>
		);
	};
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte camera={cam} lights={0.7} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 34% at 50% 38%, rgba(5,10,30,0.25) 0%, rgba(5,10,30,0.82) 100%)'}} />
			<SceneTag text="STUDIE + GESPRÄCH" color={FARBE.stadt} icon="doc" />
			{/* Römer (Symbol für die Stadt) mit leerer Ablage */}
			<div style={{position: 'absolute', left: 516, top: 420, opacity: ease(frame, 2, 14), translate: `0 ${(1 - ease(frame, 2, 14)) * 30}px`, filter: `drop-shadow(0 0 30px ${withAlpha(FARBE.stadt, 0.45)})`}}>
				<RoemerFacade width={400} lit={1} />
			</div>
			<div style={{position: 'absolute', left: 512, width: 418, top: 754, display: 'flex', justifyContent: 'center', opacity: ease(frame, 10)}}>
				<Pill text="STADIONGESELLSCHAFT DER STADT" color={FARBE.stadt} size={20} />
			</div>
			<div style={{position: 'absolute', left: 84, top: 474, opacity: ease(frame, 16, 10) * 0.9}}>
				<div style={{position: 'absolute', left: mix(0, 214, 1), top: 0, width: 200, height: 262, borderRadius: 14, border: `4px dashed ${FARBE.offen}`, background: 'rgba(8,12,32,0.35)'}} />
			</div>
			<div style={{position: 'absolute', left: mix(116, 288, weg), top: 474 + schweb, opacity: Math.min(1, doc * 1.6), perspective: 1100, scale: String(nenn)}}>
				<div style={{width: 208, height: 272, borderRadius: 12, transform: `rotateY(${mix(-46, -20, doc) + Math.sin(frame / 26) * 5}deg) rotateX(6deg)`, background: 'linear-gradient(150deg, #FFFFFF 0%, #DCE5FA 100%)', boxShadow: '-3px 3px 0 #B9C6E8, -6px 6px 0 #9FAFD8, -9px 9px 0 #8697C6, 0 30px 60px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16}}>
					<P2Icon name="doc" size={92} color="#2B4FA0" stroke={2.4} />
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: '#16204A', textAlign: 'center', lineHeight: 1.1}}>
						MACHBARKEITS-
						<br />
						STUDIE
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: mix(116, 288, weg) - 116, width: 440, top: 768, display: 'flex', justifyContent: 'center', opacity: ease(frame, 14) * (1 - ease(frame, atNicht - 4, 8))}}>
				<Pill text="STUDIE DER EINTRACHT" color="#FFFFFF" size={21} />
			</div>
			<div style={{position: 'absolute', left: 64, width: 440, top: 768, display: 'flex', justifyContent: 'flex-start'}}>
				<In at={atNicht} dy={10} style={{position: 'relative'}}>
					<Pill text="NOCH NICHT VORGELEGT" color={FARBE.offen} icon="info" size={24} dashed />
				</In>
			</div>
			{/* Zeitachse */}
			<div style={{position: 'absolute', left: 78, top: 889, width: 838, height: 5, borderRadius: 3, background: `linear-gradient(90deg, ${FARBE.stadt}, #FFFFFF)`, scale: `${linie * (0.55 + 0.45 * p2)} 1`, transformOrigin: '0 50%', opacity: 0.8}} />
			<div style={{position: 'absolute', left: 64, top: 876, display: 'flex', gap: 34}}>
				{punkt(0, ease(frame, at17, 14))}
				{punkt(1, p2)}
			</div>
			<In at={atVer} dy={14} style={{left: 64, width: 866, top: 1176, display: 'flex', justifyContent: 'center'}}>
				<Pill text={GESPRAECH.offen} color={FARBE.offen} icon="clock" size={26} dashed />
			</In>
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(4,7,22,0) 66%, rgba(4,7,22,0.8) 84%)'}} />
			<Sfx name="paper.move" at={atStudie + 2} volume={0.74} />
			<Sfx name="data.click" at={at17 + 2} volume={0.9} />
			<Sfx name="stamp.factcheck" at={atGes + 4} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 9 · Verkehr und Finanzierung */

const VK: PlaneCamera = {x: SX + 26, y: SY - 58, zoom: 3.5, tilt: 46, rotate: -8};

export const VerkehrScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f4 = cue(cues, 'f4', 6);
	const g1 = cue(cues, 'g1', 110);
	const atV = wordFrame(cues, 'Verkehrsprobleme', f4.from + 34) - 4;
	const atGross = wordFrame(cues, 'Großteil', g1.from + 28) - 4;
	const atKost = wordFrame(cues, 'kosten', g1.from + 72) - 6;
	const atZahlt = wordFrame(cues, 'zahlt', g1.from + 114) - 8;
	const atOffen = wordFrame(cues, 'offen', g1.from + 132) - 2;
	const cam = interpolateCamera(frame, [{frame: 0, cam: {...KARTE_ROEMER, zoom: 5, rotate: 0}}, {frame: 34, cam: VK}, {frame: g1.from + 10, cam: {...VK, zoom: 3.7, rotate: -4}}, {frame: durationInFrames + 10, cam: {...KARTE_STADION, zoom: 5.6}}], EASE_IN_OUT);
	const board = ease(frame, g1.from - 2, 12);
	const strecke = (keys: (keyof typeof ORTE)[], weiter?: [number, number]) => {
		const pts = keys.map((k) => ll(k));
		if (weiter) pts.push(weiter);
		return pts.map(([x, y]) => pp(cam, x, y, 3));
	};
	const [BX, BY] = ll('bahnhofStadion');
	const sbahn = strecke(['hbf', 'niederrad', 'bahnhofStadion'], [BX - 34, BY + 22]);
	const tram = strecke(['hbf', 'tram']);
	const d = (q: {x: number; y: number}[]) => q.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
	const on = ease(frame, Math.min(atV - 10, 22), 24);
	const lauf = (q: {x: number; y: number}[], u: number) => {
		const n = q.length - 1;
		const s = (((u % 1) + 1) % 1) * n;
		const i = Math.min(n - 1, Math.floor(s));
		return {x: mix(q[i].x, q[i + 1].x, s - i), y: mix(q[i].y, q[i + 1].y, s - i)};
	};
	const karteO = 1 - 0.75 * board;
	const punkte = [atV + 4, atKost, atZahlt];
	const halte = [
		{p: sbahn[0], t: 'Hauptbahnhof', dx: 24, dy: -14},
		{p: sbahn[1], t: 'Niederrad', dx: -150, dy: -12},
		{p: sbahn[2], t: 'Bahnhof Stadion', dx: -226, dy: -14},
		{p: tram[1], t: 'Tram-Halt Stadion', dx: 24, dy: -14},
	];
	return (
		<AbsoluteFill style={{backgroundColor: '#050A1E', overflow: 'hidden'}}>
			<LaborKarte camera={cam} lights={0.85} markers={[{key: 'arena', x: SX, y: SY, node: <div style={{translate: '0 66px'}}><MiniArena w={360} t={frame} /></div>}]} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: karteO}}>
				{[
					{q: sbahn, c: '#7FE0A8', w: 11},
					{q: tram, c: '#FFB45E', w: 9},
				].map((l, k) => (
					<g key={k}>
						<path d={d(l.q)} fill="none" stroke="rgba(4,8,22,0.85)" strokeWidth={l.w + 8} strokeLinecap="round" strokeLinejoin="round" opacity={on} />
						<path d={d(l.q)} fill="none" stroke={l.c} strokeWidth={l.w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} />
						{on > 0.9
							? [0, 0.5].map((o) => {
									const p = lauf(l.q, frame / 74 + o + k * 0.2);
									return <circle key={o} cx={p.x} cy={p.y} r={9} fill="#FFFFFF" stroke={l.c} strokeWidth={4} />;
								})
							: null}
					</g>
				))}
				{halte.map((h) => (
					<g key={h.t} opacity={on}>
						<circle cx={h.p.x} cy={h.p.y} r={11} fill="#0A1030" stroke="#FFFFFF" strokeWidth={5} />
						<text x={h.p.x + h.dx} y={h.p.y + h.dy} fontFamily={FONTS.heading} fontWeight={800} fontSize={25} fill="#FFFFFF" stroke="#050A1E" strokeWidth={7} paintOrder="stroke">{h.t}</text>
					</g>
				))}
			</svg>
			<Blende top={0.88} von={36 + 8 * board} bis={64} />
			<SceneTag text={board > 0.5 ? 'WER ZAHLT?' : 'FRANKFURTER SÜDEN'} color={board > 0.5 ? YELLOW : FARBE.stadt} icon={board > 0.5 ? 'gavel' : 'route'} />
			<Zeile text="STADT: ZUERST VERKEHR" size={62} top={378} on={useSpring(6, 13, 160) * (1 - board)} />
			<div style={{position: 'absolute', left: 0, width: 1080, top: 466, display: 'flex', justifyContent: 'center', gap: 14, opacity: on * (1 - board)}}>
				<Pill text={ANBINDUNG.sbahn} color="#7FE0A8" size={25} />
				<Pill text={ANBINDUNG.tram} color="#FFB45E" size={25} />
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 1216, display: 'flex', justifyContent: 'center', opacity: on * (1 - board)}}>
				<T size={22} body w={800} color={withAlpha('#FFFFFF', 0.85)} style={{padding: '5px 14px', borderRadius: 9, background: 'rgba(6,12,28,0.85)'}}>BESTEHENDE ANBINDUNG · VERLAUF SCHEMATISCH</T>
			</div>
			{board > 0.01 ? (
				<>
					<In at={atGross} dy={16} style={{left: 0, right: 0, top: 372, display: 'flex', justifyContent: 'center'}}>
						<Pill text={LOEWENANTEIL} color="#FFFFFF" icon="megaphone" size={32} />
					</In>
					<div style={{position: 'absolute', left: 120, width: 840, top: 470, display: 'flex', flexDirection: 'column', gap: 18, perspective: 1400}}>
						{OFFENE_PUNKTE.map((p, i) => {
							const o = i === 0 ? board : ease(frame, punkte[i], 12);
							const puls = frame >= atOffen ? 1 + 0.025 * Math.sin((frame - atOffen) / 3) * Math.max(0, 1 - (frame - atOffen) / 24) : 1;
							return (
								<div key={p.titel} style={{opacity: Math.min(1, o * 1.6), transform: `translateY(${(1 - o) * 40}px) rotateX(${(1 - o) * 40}deg)`, scale: String(puls)}}>
									<Karte farbe={i === 0 ? FARBE.stadt : FARBE.offen} dashed={i > 0} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '16px 24px'}}>
										<P2Icon name={i === 0 ? 'route' : i === 1 ? 'info' : 'users'} size={56} color={i === 0 ? FARBE.stadt : YELLOW} stroke={2.6} />
										<div style={{flex: 1}}>
											<T size={39}>{p.titel}</T>
										</div>
										<T size={28} color={i === 0 ? FARBE.stadt : YELLOW}>{p.status}</T>
									</Karte>
								</div>
							);
						})}
					</div>
				</>
			) : null}
			<Sfx name="map.zoom" at={20} volume={0.6} />
			<Sfx name="data.click" at={atKost + 2} volume={0.45} />
			<Sfx name="data.click" at={atZahlt + 2} volume={0.54} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 10 · Fazit */

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g2 = cue(cues, 'g2', 4);
	const atBau = wordFrame(cues, 'Baubeschluss', g2.from + 6) - 4;
	const u = interpolate(frame, [0, durationInFrames + 10], [0, 1], clamp);
	const cam = arenaCam(mix(-12, -5, u), mix(1040, 1120, u), mix(150, 215, u), {f: 2450, cy: 1010, ty: 40});
	const k = useSpring(atBau, 12, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WaldDefs />
			<WaldWelt cam={cam} t={frame + 1200} arena={{kontur: 1}} />
			<Blende top={0.84} von={40} bis={62} />
			<SceneTag text="STAND 22.12.2026" color={YELLOW} icon="clock" />
			<Zeile text={SCHLUSS.zahl} size={186} top={360} color={YELLOW} on={useSpring(0, 12, 170)} depth={17} glow={0.4} full />
			<Zeile text={SCHLUSS.ziel} size={46} top={560} on={ease(frame, 4, 10)} depth={6} />
			<div style={{position: 'absolute', left: 64, width: 866, top: 1104, display: 'flex', justifyContent: 'center', opacity: Math.min(1, k * 1.6), scale: String(0.86 + 0.14 * k)}}>
				<Karte farbe="#FFFFFF" style={{textAlign: 'center', padding: '10px 32px 12px'}}>
					<T size={56}>{SCHLUSS.kern[0]}</T>
					<T size={56} color={YELLOW}>{SCHLUSS.kern[1]}</T>
				</Karte>
			</div>
			<Sfx name="impact.subtle" at={atBau + 7} volume={0.74} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 11 · Kommentarfrage */

export const FrageScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const q1 = cue(cues, 'q1', 4);
	const atErw = wordFrame(cues, 'erweitern', q1.from + 34) - 4;
	const atNeu = wordFrame(cues, 'neu', q1.from + 62) - 4;
	const atKom = wordFrame(cues, 'Kommentare', q1.from + 104) - 8;
	const a = useSpring(0, 13, 150);
	const e = useSpring(atErw, 11, 170);
	const n = useSpring(atNeu, 11, 170);
	const dreh = interpolate(frame, [0, durationInFrames], [-40, -10], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Modellraum t={frame + 400} />
			<ArenaSvg id="qa" cam={orbitCam(dreh, 560, 340, {cx: 286, cy: 850 - 14 * e, f: 915 + 36 * e})} t={frame} rang3={1} opacity={Math.min(1, a * 1.5)} />
			<ArenaSvg id="qb" cam={orbitCam(dreh, 560, 340, {cx: 794, cy: 850 - 14 * n, f: 915 + 36 * n})} t={frame} zustand={NEUBAU} opacity={Math.min(1, a * 1.5)} />
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(4,7,22,0.7) 0%, rgba(4,7,22,0) 34%, rgba(4,7,22,0) 64%, rgba(4,7,22,0.75) 84%)'}} />
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text="WAS WÜRDET" size={84} top={380} on={a} />
			<Zeile text="IHR MACHEN?" size={96} top={470} color={YELLOW} on={a} depth={12} />
			{[
				{x: 286, on: e, t: VARIANTEN.a.kurz, c: FARBE.aufstockung},
				{x: 794, on: n, t: VARIANTEN.b.kurz, c: FARBE.neubau},
			].map((v) => (
				<div key={v.t} style={{position: 'absolute', left: v.x - 240, width: 480, top: 1010, display: 'flex', justifyContent: 'center', opacity: 0.35 + 0.65 * Math.min(1, v.on), scale: String(0.9 + 0.1 * v.on)}}>
					<Pill text={v.t} color={v.c} size={42} solid={v.on > 0.5} />
				</div>
			))}
			<In at={atKom} dy={14} style={{left: 0, right: 0, top: 1126, display: 'flex', justifyContent: 'center'}}>
				<Pill text="SCHREIBT'S IN DIE KOMMENTARE" color="#FFFFFF" icon="chat" size={29} />
			</In>
			<PlanHinweis top={1226} />
			<Sfx name="notify.soft" at={atKom + 2} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro */

const O_START: WorldCam = {...MAIN_CAMS.weit, x: 930, y: 60, cy: 1180};

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atNach = Math.max(2, wordFrame(cues, 'Nachrichten', c.from + 10) - 8);
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: O_START}, {frame: durationInFrames, cam: {...O_START, x: 1050, y: 95}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 900} markt={0} nebel={0.7} />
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
