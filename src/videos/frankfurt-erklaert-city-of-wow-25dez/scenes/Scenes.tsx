import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {WeltSzene} from '../../../formats/frankfurt-erklaert/welt';
import {clamp, EASE_IN_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FrankfurtWorld, lookAt, projectPoint, useEpisodeFrame, useSceneStart, type V3, worldPoint, type WorldCam} from '../../../world';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {ease, T, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, FRAGE, OUTRO, STAND} from '../content';
import {WOW_COVER_LAYOUT as L} from '../cover-layout';
import {AUSSTELLUNG, BESUCH, BESUCHER, DAUER, FARBE, FRUEHER, GESCHLOSSEN, HINWEIS, LAUFZEIT, monatsRaster, STATIONEN, TECHNIK, THEMEN} from '../data/fakten';
import {WORT} from '../plan';
import {ACHTHUNDERT, GEBAEUDE, GUTLEUT, nullUmriss} from '../visuals/achthundert';
import {flughafenLicht, flughafenObjekte} from '../visuals/flughafen';
import {bogenPunkt, halleLicht, halleObjekte, hallenZahl, LEINWAND, MASS_Z, RING} from '../visuals/halle';
import {maleProjektion} from '../visuals/leinwand';
import {fassadenLicht, fassadenObjekte, mittelalterLicht, mittelalterObjekte} from '../visuals/mittelalter';
import {Raum3D} from '../visuals/Raum3D';
import {stadionLicht, stadionObjekte} from '../visuals/stadion';
import {technoLicht, technoObjekte} from '../visuals/techno';
import {PFADE} from '../zeit';

/**
 * #44 „FRANKFURT – 800 JAHRE IN EINER WELT“ (Frankfurt World 2.0 + Camera Engine 2.0 + lokale 3D-Räume). Alle Fahrten in Episodenzeit (`PFADE`).
 * Ausstellungsraum, Projektion, Epochen und Club sind eigene Illustrationen – keine Nachbildung der echten Show; unsere Bildfolge ist nicht ihr Ablauf.
 */

const NEWS = 'news' as const;
const NACHT = '#040818';
const sanft = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], {...clamp, easing: EASE_IN_OUT});

/** Pflichtkennzeichnung (≥ 22 px) über dem Untertitel-Band. */
export const Hinweis: React.FC<{text: string; top?: number; opacity?: number}> = ({text, top = 1222, opacity = 1}) => (
	<div style={{position: 'absolute', left: 64, width: 866, top, display: 'flex', justifyContent: 'center', opacity}}>
		<div style={{padding: '5px 14px', borderRadius: 10, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.45)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 0.6, color: withAlpha('#FFFFFF', 0.94), whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);
const Mitte: React.FC<{top: number; children: React.ReactNode; opacity?: number; gap?: number; dy?: number}> = ({top, children, opacity = 1, gap = 14, dy = 0}) => (
	<div style={{position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, opacity, translate: `0 ${dy}px`}}>{children}</div>
);
const Plakette: React.FC<{text: string; farbe: string; size?: number}> = ({text, farbe, size = 40}) => (
	<div style={{padding: `${size * 0.26}px ${size * 0.6}px ${size * 0.3}px`, borderRadius: size * 0.42, background: farbe, boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 34px ${withAlpha(farbe, 0.28)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.3, color: '#0B1236', whiteSpace: 'nowrap'}}>{text}</div>
);
/** Lesbarkeit: Verlauf oben (Titel) und unten (Untertitel, Quelle). */
const Verlauf: React.FC<{oben?: number; unten?: number; farbe?: string; hoehe?: number}> = ({oben = 0.6, unten = 0.62, farbe = '4,8,24', hoehe = 860}) => (
	<>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: hoehe, background: `linear-gradient(rgba(${farbe},${oben}) 0%, rgba(${farbe},${oben * 0.86}) 56%, rgba(${farbe},0) 100%)`}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 1120, bottom: 0, background: `linear-gradient(rgba(4,8,24,0) 0%, rgba(4,8,24,${unten * 0.8}) 26%, rgba(4,8,24,${unten}) 60%, rgba(4,8,24,${unten * 0.9}) 100%)`}} />
	</>
);

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {x: 0, y: 3.5, z: -3.6, ...lookAt([0, 3.5, -3.6], [0, 4.0, 20]), f: 985, cy: 1000};

const TitelText: React.FC<{thumbnail?: boolean; an?: number}> = ({thumbnail = false, an = 1}) => (
	<div style={{opacity: an, translate: `0 ${(1 - an) * -36}px`}}>
		<div style={{position: 'absolute', left: L.rahmenSide, right: L.rahmenSide, top: L.rahmenTop, height: L.rahmenBottom - L.rahmenTop, borderRadius: 34, border: `4px solid ${withAlpha(YELLOW, 0.9)}`, background: 'linear-gradient(rgba(5,9,28,0.72), rgba(5,9,28,0.5))', boxShadow: `0 22px 60px rgba(0,0,0,0.5), inset 0 0 40px ${withAlpha(YELLOW, 0.07)}`}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
				FRANKFURT
				<br />
				ERKLÄRT
			</div>
			<div style={{padding: '8px 15px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
		</div>
		{[
			{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: YELLOW, side: Z.goldSeite},
			{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: '#FFFFFF', side: Z.stahlSeite},
		].map((z) => (
			<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={12} glow={0.35} />
			</div>
		))}
		<div style={{position: 'absolute', left: 0, right: 0, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
			<Plakette text={COVER.frage} farbe={FARBE.cyan} size={50} />
		</div>
		<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
			<BrandLogo size={42} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
		</div>
		{thumbnail ? (
			<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: '2.5px solid #FFFFFF'}}>
					<P2Icon name="clock" size={26} color="#FFFFFF" />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
				</div>
			</div>
		) : null}
	</div>
);

/** PNG-Titelbild: Projektionshalle, links Fachwerkstadt, rechts Skyline, dazwischen die 3D-Zahl 800. Im Video steht dieselbe Zahl über dem Main. */
export const WowCover: React.FC<{thumbnail?: boolean}> = () => (
	<AbsoluteFill style={{overflow: 'hidden', backgroundColor: NACHT}}>
		<Raum3D cam={COVER_CAM} t={60} licht={{...halleLicht(1, 0.6), spiegel: 0.8}} objekte={[...halleObjekte({auf: 1, an: 1, archiv: false}, 60), {mesh: hallenZahl()}]} leinwand={maleProjektion({linien: 1, stadt: 1, epochen: 0, alt: 0, geteilt: 1}, 60)} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.55) 0%, rgba(4,7,22,0.3) 30%, rgba(4,7,22,0) 48%, rgba(4,7,22,0) 62%, rgba(4,7,22,0.5) 74%, rgba(4,7,22,0.82) 100%)'}} />
		<TitelText thumbnail />
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ 1 · Die 800 über dem Main, Flug durch die letzte Null */

const UMRISS = nullUmriss();
/** CSS-Polygon der Null-Öffnung im Bild (null = Kamera ist durch). */
const oeffnung = (cam: WorldCam): string | null => {
	const p = UMRISS.map((q) => projectPoint(cam, q, 0.8));
	if (p.some((q) => !q)) return null;
	return `polygon(${p.map((q) => `${(q as {x: number}).x.toFixed(1)}px ${(q as {y: number}).y.toFixed(1)}px`).join(',')})`;
};
const ArchivBild: React.FC<{ep: number; auf?: number}> = ({ep, auf = 0}) => <Raum3D cam={PFADE.lager.at(ep)} t={ep} licht={halleLicht(0, 0)} objekte={halleObjekte({auf, an: 0}, ep)} />;

export const EinstiegScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const a1 = cue(cues, 'a1', 33);
	const atBank = wordFrame(cues, 'Bankarchiv', a1.from + 56) - 8;
	const at800 = wordFrame(cues, WORT.jahre, a1.from + 84) - 8;
	const titel = 1 - ease(frame, a1.from + 8, 14);
	const cam = PFADE.anflug.at(ep);
	const durch = PFADE.archivAb;
	const blickfeld = ep >= durch ? oeffnung(cam) : null;
	const s1 = useSpring(a1.from + 18, 13, 150);
	const weg = 1 - ease(frame, durch - 10, 12);
	const s2 = useSpring(at800, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.anflug} licht={['blueHour', 'night', sanft(ep, 0, 150)]} jahreszeit="winter" zusatz={[ACHTHUNDERT]} titelbereich={0.55 * weg} lesbarkeit={0.5}>
			{ep >= durch ? (
				<div style={{position: 'absolute', inset: 0, opacity: sanft(ep, durch, durch + 10), clipPath: blickfeld ?? undefined}}>
					<ArchivBild ep={ep} />
				</div>
			) : null}
			{titel > 0.01 ? <TitelText an={titel} /> : null}
			{frame > a1.from + 10 ? <SceneTag text="WUSSTEST DU?" color={FARBE.gold} icon="info" /> : null}
			{frame > a1.from + 14 && weg > 0.01 ? (
				<div style={{opacity: weg, translate: `0 ${(1 - weg) * -30}px`}}>
					<Zeile text={frame < at800 - 2 ? 'STADTREISE' : '800 JAHRE'} size={112} top={376} on={frame < at800 - 2 ? s1 : s2} color={YELLOW} side={Z.goldSeite} />
					<Zeile text={frame < at800 - 2 ? 'IM BANKARCHIV?' : 'STADTGESCHICHTE'} size={86} top={496} on={frame < at800 - 2 ? ease(frame, atBank, 9) : s2} />
				</div>
			) : null}
			<Hinweis text={HINWEIS.welt} opacity={ease(frame, a1.from + 10) * weg} />
			<Sfx name="reveal.accent" at={at800 + 3} volume={0.8} />
			<Sfx name="whoosh.soft" at={durch - useSceneStart() + 16} volume={0.66} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 2 · Archiv */

export const ArchivScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const b1 = cue(cues, 'b1', 4);
	const atBank = wordFrame(cues, 'Dresdner', b1.from + 104) - 12;
	const eins = 1 - ease(frame, atBank - 6, 9);
	const s1 = useSpring(3, 13, 160);
	const s2 = useSpring(atBank, 12, 150);
	const atAdr = Math.min(wordFrame(cues, 'Gutleutstraße', b1.from + 36) - 8, 40);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ArchivBild ep={ep} />
			<Verlauf oben={0.62} />
			<SceneTag text="DER ORT" color={FARBE.cyan} icon="pin" />
			{eins > 0.01 ? (
				<div style={{opacity: eins, translate: `0 ${(1 - eins) * -26}px`}}>
					<Zeile text={AUSSTELLUNG.viertel} size={92} top={380} on={s1} color={FARBE.cyan} />
					<In at={atAdr} dy={20} style={{left: 0, width: 1080, top: 494, display: 'flex', justifyContent: 'center'}}>
						<Pill text={AUSSTELLUNG.adresse} color="#FFFFFF" icon="pin" size={42} />
					</In>
				</div>
			) : null}
			{frame > atBank - 2 ? (
				<>
					<Zeile text={FRUEHER.kopf} size={78} top={380} on={s2} color={FARBE.gold} side={Z.goldSeite} />
					<In at={atBank + 8} dy={20} style={{left: 0, width: 1080, top: 486, display: 'flex', justifyContent: 'center'}}>
						<Pill text={FRUEHER.wer} color="#FFFFFF" icon="doc" size={42} />
					</In>
				</>
			) : null}
			<Hinweis text={HINWEIS.archiv} />
			<Sfx name="paper.move" at={atBank + 3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 3 · Tore öffnen sich, die Halle erwacht */

export const HalleScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const b2 = cue(cues, 'b2', 4);
	const atName = wordFrame(cues, 'City', b2.from + 58) - 16;
	const auf = sanft(frame, 1, 40);
	const an = sanft(frame, 16, 66);
	const s1 = useSpring(atName, 12, 140);
	const s2 = useSpring(atName + 7, 11, 140);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raum3D cam={PFADE.lager.at(ep)} t={ep} licht={halleLicht(an, 0)} objekte={halleObjekte({auf, an}, ep)} leinwand={maleProjektion({linien: sanft(frame, 6, 44), stadt: sanft(frame, 30, 78), epochen: 0, alt: 0}, ep)} />
			<Verlauf oben={0.42} unten={0.5} />
			<SceneTag text="HEUTE" color={FARBE.cyan} icon="flare" />
			{frame > atName - 1 ? (
				<>
					<Zeile text={AUSSTELLUNG.zeilen[0]} size={84} top={384} on={s1} />
					<Zeile text={AUSSTELLUNG.zeilen[1]} size={122} top={482} on={s2} color={YELLOW} side={Z.goldSeite} depth={15} glow={0.5} />
				</>
			) : null}
			<Hinweis text={HINWEIS.halle} />
			<Sfx name="whoosh.cinematic" at={18} volume={0.7} />
			<Sfx name="reveal.accent" at={atName + 8} volume={0.9} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 4 · 270 Grad verständlich, danach die Stationen */

const Marke: React.FC<{cam: WorldCam; p: V3; children: React.ReactNode; on?: number; dx?: number; dy?: number}> = ({cam, p, children, on = 1, dx = 0, dy = 0}) => {
	const q = projectPoint(cam, p);
	if (!q || on <= 0.01) return null;
	const f = interpolate(q.y + dy, [1150, 1210], [1, 0], clamp) * interpolate(q.x + dx, [10, 90, 990, 1070], [0, 1, 1, 0], clamp);
	return f <= 0.01 ? null : <div style={{position: 'absolute', left: q.x + dx, top: q.y + dy, translate: '-50% -50%', opacity: on * f}}>{children}</div>;
};

export const GradScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c1 = cue(cues, 'c1', 6);
	const c2 = cue(cues, 'c2', 226);
	const atFl = wordFrame(cues, WORT.flaeche, c1.from + 6) - 4;
	const atM = wordFrame(cues, 'Meter', c1.from + 120) - 16;
	const atG = wordFrame(cues, WORT.grad, c1.from + 180) - 8;
	const cam = PFADE.lager.at(ep);
	const bogen = interpolate(frame, [atM + 24, atG + 14], [0, 1], {...clamp, easing: EASE_IN_OUT}) * (1 - sanft(frame, c2.from + 4, c2.from + 26));
	const masse = sanft(frame, atM, atM + 26) * (1 - sanft(frame, c2.from - 4, c2.from + 16));
	const flaeche = ease(frame, atFl, 12) * (1 - ease(frame, atM - 8, 8));
	const s1 = useSpring(atFl, 12, 150);
	const s2 = useSpring(atM, 12, 150);
	const s3 = useSpring(atG, 11, 140);
	const s4 = useSpring(c2.from + 2, 12, 150);
	const phase = frame < atM - 2 ? 0 : frame < atG - 2 ? 1 : frame < c2.from ? 2 : 3;
	const alt = sanft(frame, c2.to - 34, c2.to + 4);
	const epo = sanft(frame, 14, 70);
	const x = LEINWAND.x - 0.45;
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raum3D cam={cam} t={ep} licht={halleLicht(1, epo)} objekte={halleObjekte({auf: 1, an: 1, archiv: false, bogen, masse, stationen: 1}, ep)} leinwand={maleProjektion({linien: 1, stadt: 1, epochen: epo, alt}, ep)} />
			<Verlauf oben={0.5} unten={0.45} />
			<SceneTag text={phase < 3 ? 'SO GROSS IST DAS' : 'ZUM MITMACHEN'} color={phase < 3 ? FARBE.cyan : FARBE.gold} icon={phase < 3 ? 'line' : 'users'} />
			{phase === 0 ? <Zeile text={TECHNIK.flaeche} size={150} top={372} on={s1} color={YELLOW} side={Z.goldSeite} depth={16} /> : null}
			{phase === 1 ? <Zeile text={TECHNIK.hoehe} size={104} top={384} on={s2} color={YELLOW} side={Z.goldSeite} /> : null}
			{phase === 2 ? <Zeile text={TECHNIK.winkel} size={96} top={386} on={s3} color={YELLOW} side={Z.goldSeite} /> : null}
			{phase === 3 ? <Zeile text={STATIONEN.kopf} size={70} top={384} on={s4} color={FARBE.gold} side={Z.goldSeite} /> : null}
			<Mitte top={phase === 0 ? 546 : phase === 3 ? 480 : 506} opacity={phase === 0 ? flaeche : ease(frame, phase === 3 ? c2.from + 10 : 0, 10)}>
				{phase === 0 ? <Pill text={`${TECHNIK.flaecheSub} · ${TECHNIK.wer}`} color="#FFFFFF" size={31} /> : null}
				{phase === 1 ? <Pill text={`${TECHNIK.flaeche} SHOW`} color={FARBE.cyan} size={31} /> : null}
				{phase === 2 ? (
					<>
						<Pill text={`${TECHNIK.flaeche} SHOW`} color={FARBE.cyan} size={29} />
						<Pill text="10 M HOCH" color={FARBE.cyan} size={29} />
					</>
				) : null}
				{phase === 3 ? <Pill text={STATIONEN.sub} color="#FFFFFF" size={34} /> : null}
			</Mitte>
			{([90, 180, 270] as const).map((g) => (
				<Marke key={g} cam={cam} p={bogenPunkt(g, 8.9, 0.3)} dx={g === 270 ? 42 : 0} dy={g === 270 ? -48 : 0} on={ease(bogen * 270, g - 14, 12) * (bogen > 0.05 ? 1 : 0)}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: g === 270 ? 58 : 40, color: g === 270 ? '#FF8A9C' : '#FFFFFF', textShadow: '0 3px 0 #0A1230, 0 6px 20px #000'}}>{g}°</div>
				</Marke>
			))}
			<Marke cam={cam} p={[x, LEINWAND.y0 + 5, MASS_Z]} on={masse} dx={-66} dy={0}>
				<Plakette text="10 M" farbe={YELLOW} size={30} />
			</Marke>
			<Hinweis text={phase < 3 ? HINWEIS.schema : HINWEIS.halle} />
			<Sfx name="number.reveal" at={atFl + 3} volume={0.85} />
			<Sfx name="impact.subtle" at={atG + 4} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 5–9 · Epochen und Themen */

const Thema: React.FC<{kopf: string; sub: string; at: number; farbe: string; size?: number; seite?: string}> = ({kopf, sub, at, farbe, size = 104, seite}) => {
	const s = useSpring(at, 12, 150);
	return (
		<>
			<Zeile text={kopf} size={size} top={382} on={s} color={farbe} side={seite} depth={13} />
			<In at={at + 7} dy={18} style={{left: 0, width: 1080, top: 382 + size * 1.14, display: 'flex', justifyContent: 'center'}}>
				<Pill text={sub} color="#FFFFFF" size={34} />
			</In>
		</>
	);
};

export const MittelalterScene: React.FC<SceneProps> = ({cues}) => {
	const ep = useEpisodeFrame();
	const d1 = cue(cues, 'd1', 9);
	const at = Math.min(wordFrame(cues, 'mittelalterliche', d1.from + 32) - 14, 40);
	return (
		<AbsoluteFill style={{backgroundColor: '#C99A62', overflow: 'hidden'}}>
			<Raum3D cam={PFADE.gasse.at(ep)} t={ep - PFADE.gasse.from} licht={mittelalterLicht()} objekte={mittelalterObjekte(ep - PFADE.gasse.from)} />
			<Verlauf oben={0.44} unten={0.5} farbe="44,24,14" hoehe={760} />
			<SceneTag text="ZEITREISE" color={FARBE.holz} icon="clock" />
			<Thema {...THEMEN.mittelalter} at={at} farbe={YELLOW} seite={Z.goldSeite} size={98} />
			<Hinweis text={HINWEIS.historisch} />
			<Sfx name="whoosh.soft" at={4} volume={0.8} />
		</AbsoluteFill>
	);
};

export const FinanzenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d2 = cue(cues, 'd2', 9);
	const at = wordFrame(cues, 'modernen', d2.from + 34) - 6;
	const w = PFADE.wechsel;
	const u = interpolate(ep, [PFADE.fassade.from + 5, w + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const stadt = interpolate(ep, [w, w + 11], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			{stadt < 1 ? <Raum3D cam={PFADE.fassade.at(ep)} t={ep} licht={fassadenLicht(u)} objekte={fassadenObjekte(u)} /> : null}
			{stadt > 0 ? (
				<div style={{position: 'absolute', inset: 0, opacity: stadt}}>
					<FrankfurtWorld camera={PFADE.turm.at(ep)} t={ep} licht={['blueHour', 'night', 0.7]} jahreszeit="winter" />
				</div>
			) : null}
			<Verlauf oben={0.6} />
			<SceneTag text="ZEITREISE" color={FARBE.glas} icon="clock" />
			<Thema {...THEMEN.finanzen} at={at} farbe={FARBE.glas} size={92} />
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="whoosh.soft" at={Math.round(w - ep + frame)} volume={0.72} />
		</AbsoluteFill>
	);
};

export const FlughafenScene: React.FC<SceneProps> = () => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const p = PFADE.flug;
	const x = interpolate(ep, [p.from, p.to], [-21, 10]);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raum3D cam={p.at(ep)} t={ep} licht={flughafenLicht(x)} objekte={flughafenObjekte(x, ep)} />
			<Verlauf oben={0.5} unten={0.5} />
			<SceneTag text="AUCH THEMA" color={FARBE.cyan} icon="route" />
			<Thema {...THEMEN.flughafen} at={Math.min(4, frame + 4)} farbe={FARBE.cyan} size={116} />
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="whoosh.short" at={8} volume={0.7} />
		</AbsoluteFill>
	);
};

export const StadionScene: React.FC<SceneProps> = () => {
	const ep = useEpisodeFrame();
	const p = PFADE.arena;
	const licht = interpolate(ep, [p.from + 4, p.from + 42], [0.06, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raum3D cam={p.at(ep)} t={ep} licht={stadionLicht(licht)} objekte={stadionObjekte(licht)} />
			<Verlauf oben={0.42} unten={0.5} />
			<SceneTag text="AUCH THEMA" color={FARBE.rot} icon="flare" />
			<Thema {...THEMEN.eintracht} at={4} farbe="#FF6B80" size={118} />
			<Hinweis text={HINWEIS.stadion} />
			<Sfx name="impact.subtle" at={14} volume={0.42} />
		</AbsoluteFill>
	);
};

export const TechnoScene: React.FC<SceneProps> = () => {
	const ep = useEpisodeFrame();
	const p = PFADE.club;
	const auf = interpolate(ep, [p.from, p.from + 20], [0.35, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: '#05030F', overflow: 'hidden'}}>
			<Raum3D cam={p.at(ep)} t={ep} licht={technoLicht(ep, auf)} objekte={technoObjekte(ep, auf)} />
			<Verlauf oben={0.34} unten={0.42} farbe="8,4,22" />
			<SceneTag text="AUCH THEMA" color={FARBE.rosa} icon="megaphone" />
			<Thema {...THEMEN.techno} at={4} farbe="#FF8FD6" size={102} />
			<Hinweis text={HINWEIS.techno} />
			<Sfx name="reveal.accent" at={12} volume={0.54} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 10–12 · Halle: Zeitring, Besucherzahl, Kalender */

const HallenBild: React.FC<{ep: number; ring?: number; drittel?: number; hell?: number}> = ({ep, ring = 0, drittel = 0, hell = 0.55}) => (
	<Raum3D cam={PFADE.zeit.at(ep)} t={ep} licht={halleLicht(0.45 + 0.55 * hell, 1)} objekte={halleObjekte({auf: 1, an: 0.7, archiv: false, ring, drittel}, ep)} leinwand={maleProjektion({linien: 1, stadt: 1, epochen: 1, alt: 0, hell}, ep)} />
);

export const DauerScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f1 = cue(cues, 'f1', 9);
	const f2 = cue(cues, 'f2', 112);
	const atStd = wordFrame(cues, 'Stunde', f1.from + 74) - 46;
	const atShow = wordFrame(cues, 'Hauptshow', f2.from + 14) - 6;
	const ring = sanft(frame, 2, 40);
	const dr = sanft(frame, atShow, atShow + 24);
	const cam = PFADE.zeit.at(ep);
	const m = projectPoint(cam, [0, RING.y, RING.z]) as {x: number; y: number};
	const s1 = useSpring(Math.min(atStd, 30), 12, 150);
	const s2 = useSpring(atShow, 12, 150);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<HallenBild ep={ep} ring={ring} drittel={dr} />
			<Verlauf oben={0.4} unten={0.5} />
			<SceneTag text="WIE LANGE?" color={FARBE.gold} icon="clock" />
			<Zeile text="CA. 60 MINUTEN" size={92} top={382} on={useSpring(3, 13, 160)} color={FARBE.cyan} />
			<Mitte top={492} opacity={Math.min(1, s1 * 1.5)}>
				<Pill text={DAUER.gesamtSub} color="#FFFFFF" size={36} />
			</Mitte>
			<div style={{position: 'absolute', left: m.x, top: m.y, translate: '-50% -50%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, s1 * 1.5), scale: String(0.86 + 0.14 * s1)}}>
				<T size={88} color={dr > 0.3 ? '#FFB45A' : '#FFFFFF'} style={{lineHeight: 1}}>{dr > 0.3 ? DAUER.show : DAUER.gesamt}</T>
				<T size={29} color={dr > 0.3 ? '#FFB45A' : FARBE.cyan} style={{marginTop: 2}}>{dr > 0.3 ? 'MIN. SHOW' : 'MINUTEN'}</T>
			</div>
			<Mitte top={1134} opacity={Math.min(1, s2 * 1.5)} dy={(1 - s2) * 22}>
				<Plakette text={`${DAUER.showText} ${DAUER.showSub}`} farbe={FARBE.gold} size={40} />
			</Mitte>
			<Hinweis text={HINWEIS.halle} />
			<Sfx name="graph.rise" at={24} volume={0.64} />
			<Sfx name="data.click" at={atShow + 14} volume={0.9} />
		</AbsoluteFill>
	);
};

export const BesucherScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f3 = cue(cues, 'f3', 6);
	const at = Math.min(wordFrame(cues, WORT.menschen, f3.from + 6) - 3, 22);
	const s = useSpring(at, 11, 130);
	const ring = 1 - sanft(frame, 0, 18);
	const glanz = interpolate(frame, [at + 16, at + 60], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<HallenBild ep={ep} ring={ring} drittel={ring > 0.98 ? 1 : 0} hell={0.55 + 0.35 * sanft(frame, 4, 30)} />
			<Verlauf oben={0.46} unten={0.5} />
			<SceneTag text="SCHON DAGEWESEN" color={FARBE.cyan} icon="users" />
			<div style={{position: 'absolute', left: 0, width: 1080, top: 420, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s * 1.6), scale: String(0.82 + 0.18 * s), translate: `0 ${(1 - s) * 40}px`}}>
				<Raum text={BESUCHER.zahl} size={208} color={YELLOW} side={Z.goldSeite} depth={22} glow={0.5} shine={glanz} />
			</div>
			<Mitte top={672} opacity={Math.min(1, s * 1.5)}>
				<Raum text={BESUCHER.kopf} size={92} color="#FFFFFF" depth={11} />
			</Mitte>
			<In at={at + 12} dy={18} style={{left: 0, width: 1080, top: 800, display: 'flex', justifyContent: 'center'}}>
				<Pill text={BESUCHER.stand} color="#FFFFFF" icon="doc" size={33} />
			</In>
			<Hinweis text={HINWEIS.halle} />
			<Sfx name="impact.statistic" at={at + 4} volume={0.8} />
		</AbsoluteFill>
	);
};

const TAGE = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];
/** Kalenderblatt eines Monats (aus dem Datum berechnet); `ring` 0–1 hebt `ziel` hervor. */
export const Monatsblatt: React.FC<{jahr: number; monat: number; name: string; ziel: number; ring: number; farbe: string; kopf: string; w?: number}> = ({jahr, monat, name, ziel, ring, farbe, kopf, w = 800}) => {
	const z = (w - 56) / 7;
	return (
		<div style={{width: w, height: 616, borderRadius: 32, background: 'linear-gradient(#FFFFFF, #E9EEFA)', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', overflow: 'hidden', boxSizing: 'border-box'}}>
			<div style={{height: 100, background: kopf, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, letterSpacing: 1.5, color: '#FFFFFF'}}>{name}</div>
			<div style={{padding: '14px 28px 0'}}>
				<div style={{display: 'flex'}}>
					{TAGE.map((t, i) => (
						<div key={t} style={{width: z, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: i === 6 ? '#C2394B' : '#5A6796'}}>{t}</div>
					))}
				</div>
				{monatsRaster(jahr, monat).map((r, ri) => (
					<div key={ri} style={{display: 'flex', height: 87, alignItems: 'center'}}>
						{r.map((d, i) => {
							const an = d === ziel;
							return (
								<div key={i} style={{width: z, display: 'flex', justifyContent: 'center'}}>
									{d ? (
										<div style={{position: 'relative', width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: an ? 900 : 800, fontSize: an ? 38 + 14 * ring : 38, color: an && ring > 0.5 ? '#FFFFFF' : i === 6 ? '#C2394B' : '#1A2452', opacity: an ? 1 : 1 - 0.5 * ring}}>
											{an ? <div style={{position: 'absolute', inset: -7 * ring, borderRadius: 22, background: farbe, opacity: ring, boxShadow: `0 0 0 5px #FFFFFF, 0 0 0 10px ${farbe}, 0 14px 34px ${withAlpha(farbe, 0.7)}`}} /> : null}
											<span style={{position: 'relative'}}>{d}</span>
										</div>
									) : null}
								</div>
							);
						})}
					</div>
				))}
			</div>
		</div>
	);
};

export const KalenderScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const g1 = cue(cues, 'g1', 8);
	const g2 = cue(cues, 'g2', 92);
	const atEnde = wordFrame(cues, 'Jahresende', g1.from + 44) - 8;
	const atDatum = wordFrame(cues, WORT.datum, g2.from + 30) - 4;
	const auf = sanft(frame, 1, 24);
	const blatt = sanft(frame, g2.from - 4, g2.from + 24);
	const phase2 = frame >= g2.from - 2;
	const s1 = useSpring(4, 13, 160);
	const s2 = useSpring(g2.from + 2, 13, 160);
	const s3 = useSpring(atDatum, 11, 140);
	const ringD = ease(frame, atEnde, 11);
	const ringJ = ease(frame, atDatum, 12);
	const neig = 5 * Math.sin(ep * 0.02);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<HallenBild ep={ep} hell={0.62} />
			<AbsoluteFill style={{background: 'rgba(4,8,24,0.34)'}} />
			<Verlauf oben={0.5} unten={0.56} />
			<SceneTag text={phase2 ? 'DIE NEUIGKEIT' : 'EIGENTLICH …'} color={phase2 ? FARBE.rot : FARBE.offen} icon="clock" />
			{!phase2 ? (
				<>
					<Zeile text="SCHLUSS" size={78} top={372} on={s1} />
					<Zeile text={LAUFZEIT.alt} size={78} top={456} on={ease(frame, atEnde - 4, 9)} color={FARBE.offen} />
				</>
			) : (
				<>
					<Zeile text={LAUFZEIT.neuKopf} size={78} top={372} on={s2} />
					<Zeile text={LAUFZEIT.neu} size={92} top={456} on={s3} color={YELLOW} side={Z.goldSeite} depth={14} glow={0.45} />
				</>
			)}
			<div style={{position: 'absolute', left: 140, top: 590, width: 800, height: 616, perspective: 1700, opacity: Math.min(1, auf * 1.8), translate: `0 ${(1 - auf) * 160}px`}}>
				<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${8 + (1 - auf) * 40}deg) rotateY(${neig}deg)`}}>
					{/* Rückwand des Blocks */}
					{[3, 2, 1].map((i) => (
						<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 32, background: '#C9D2E8', transform: `translateZ(${-10 * i}px) translateY(${5 * i}px)`}} />
					))}
					<div style={{position: 'absolute', inset: 0}}>
						<Monatsblatt jahr={LAUFZEIT.jahr} monat={LAUFZEIT.monat} name="JANUAR 2027" ziel={LAUFZEIT.tag} ring={ringJ} farbe="#E3243F" kopf={`linear-gradient(135deg, ${RED}, #A3122B)`} />
					</div>
					{blatt < 0.995 ? (
						<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: `translateZ(2px) rotateX(${blatt * 172}deg)`, opacity: interpolate(blatt, [0.62, 0.95], [1, 0], clamp), backfaceVisibility: 'visible'}}>
							<Monatsblatt jahr={2026} monat={12} name="DEZEMBER 2026" ziel={31} ring={ringD} farbe="#5B6A96" kopf="linear-gradient(135deg, #22357E, #14205A)" />
							<div style={{position: 'absolute', inset: 0, borderRadius: 32, background: '#0A1230', opacity: 0.5 * Math.sin(Math.PI * Math.min(1, blatt))}} />
						</div>
					) : null}
					{[0.14, 0.38, 0.62, 0.86].map((q) => (
						<div key={q} style={{position: 'absolute', left: `${q * 100}%`, top: -22, width: 18, height: 52, marginLeft: -9, borderRadius: 9, background: 'linear-gradient(90deg, #8E99B4, #F2F5FC, #8E99B4)', transform: 'translateZ(8px)', boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}} />
					))}
				</div>
			</div>
			<Hinweis text={HINWEIS.welt} top={1236} />
			<Sfx name="page.turn" at={g2.from + 6} />
			<Sfx name="headline.accent" at={atDatum + 4} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 13–15 · Gutleutviertel → Main → Skyline */

const WELT = {licht: 'night', jahreszeit: 'winter'} as const;

export const BesuchScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const h1 = cue(cues, 'h1', 9);
	const h2 = cue(cues, 'h2', 90);
	const at = [2, Math.min(h1.from + 14, 30), wordFrame(cues, 'warm', h2.from + 18) - 12];
	const cam = PFADE.ruf.at(ep);
	const p = worldPoint(cam, [GEBAEUDE[0], 24, GEBAEUDE[2]]);
	const s = useSpring(3, 13, 160);
	return (
		<WeltSzene fahrt={PFADE.ruf} {...WELT} zusatz={[GUTLEUT]} lesbarkeit={0.6} titelbereich={0.78}>
			<SceneTag text="GUT ZU WISSEN" color={FARBE.gold} icon="info" />
			<Zeile text="BIS 12. JANUAR" size={88} top={378} on={s} color={YELLOW} side={Z.goldSeite} />
			<div style={{position: 'absolute', left: 104, width: 872, top: 496, display: 'flex', flexDirection: 'column', gap: 14}}>
				{BESUCH.map((b, i) => {
					const on = ease(frame, at[i], 10);
					return (
						<div key={b.kopf} style={{opacity: on, translate: `${(1 - on) * -40}px 0`, display: 'flex', alignItems: 'center', gap: 20, padding: '13px 24px 15px', borderRadius: 24, background: 'rgba(7,11,32,0.9)', borderLeft: `12px solid ${b.farbe}`, boxShadow: '0 16px 38px rgba(0,0,0,0.5)'}}>
							<P2Icon name={b.icon as P2IconName} size={52} color={b.farbe} stroke={2.6} />
							<div>
								<T size={43} color={b.farbe}>{b.kopf}</T>
								<T size={30} body w={700} style={{marginTop: 1}}>{b.sub}</T>
							</div>
						</div>
					);
				})}
			</div>
			{p && p.y > 860 && p.y < 1200 && p.x > 150 && p.x < 930 ? (
				<div style={{position: 'absolute', left: p.x, top: p.y - 8, translate: '-50% -100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<Pill text="GUTLEUTVIERTEL" color={FARBE.cyan} icon="pin" size={27} solid />
					<div style={{width: 5, height: 34, background: `linear-gradient(${FARBE.cyan}, ${withAlpha(FARBE.cyan, 0.1)})`}} />
				</div>
			) : null}
			<In at={at[2] + 16} dy={14} style={{left: 0, width: 1080, top: 868, display: 'flex', justifyContent: 'center'}}>
				<Pill text={GESCHLOSSEN} color={FARBE.offen} icon="alert" size={30} />
			</In>
			<Hinweis text={`${HINWEIS.welt} · GEBÄUDE SCHEMATISCH`} />
			<Sfx name="notify.soft" at={at[1] + 4} volume={0.54} />
		</WeltSzene>
	);
};

const Symbol: React.FC<{art: number}> = ({art}) => (
	<svg width={168} height={132} viewBox="0 0 168 132">
		{art === 0 ? (
			<g stroke="#5A301B" strokeWidth={6} strokeLinejoin="round">
				<path d="M34 60 L84 14 L134 60 Z" fill="#B4553C" />
				<rect x={40} y={60} width={88} height={62} fill="#F3DFB8" />
				<path d="M62 60 V122 M106 60 V122 M40 91 H128 M40 122 L62 91 M128 122 L106 91 M62 40 V60 M106 40 V60" fill="none" />
				<rect x={74} y={70} width={20} height={15} fill="#FFC45A" strokeWidth={4} />
			</g>
		) : null}
		{art === 1 ? (
			<g>
				<ellipse cx={84} cy={78} rx={74} ry={38} fill="#B3122C" />
				<ellipse cx={84} cy={76} rx={56} ry={27} fill="#2A303C" />
				<ellipse cx={84} cy={78} rx={42} ry={18} fill="#3FA85A" />
				<path d="M84 60 V96" stroke="#FFFFFF" strokeWidth={2.5} />
				<ellipse cx={84} cy={78} rx={9} ry={5} fill="none" stroke="#FFFFFF" strokeWidth={2.5} />
				{[22, 60, 108, 146].map((x) => (
					<g key={x}>
						<path d={`M${x} 60 V26`} stroke="#AEBBCD" strokeWidth={4} />
						<rect x={x - 10} y={16} width={20} height={11} rx={3} fill="#FFF6E0" />
					</g>
				))}
			</g>
		) : null}
		{art === 2 ? (
			<g>
				{[[16, 54, 24], [44, 26, 22], [70, 44, 20], [94, 14, 24], [122, 38, 26]].map(([x, y, w], i) => (
					<g key={x}>
						<path d={i === 1 ? `M${x} ${y + 14} L${x + w / 2} ${y} L${x + w} ${y + 14} V122 H${x} Z` : `M${x} ${y} H${x + w} V122 H${x} Z`} fill="#3E6FB8" />
						{[0, 1, 2, 3, 4].map((k) => (y + 22 + k * 16 < 116 ? <rect key={k} x={x + 5} y={y + 22 + k * 16} width={w - 10} height={6} fill={(k + i) % 2 ? '#FFD79A' : '#BFE0FF'} /> : null))}
					</g>
				))}
				<path d="M106 14 V0" stroke="#BFE0FF" strokeWidth={4} />
			</g>
		) : null}
	</svg>
);

export const FrageScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const q1 = cue(cues, 'q1', 8);
	const atK = wordFrame(cues, 'Kommentare', q1.from + 78) - 18;
	const s1 = useSpring(2, 13, 160);
	const s2 = useSpring(7, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.ruf} {...WELT} zusatz={[GUTLEUT]} lesbarkeit={0.55} titelbereich={0.6}>
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text={FRAGE.zeilen[0]} size={74} top={380} on={s1} />
			<Zeile text={FRAGE.zeilen[1]} size={104} top={464} on={s2} color={YELLOW} side={Z.goldSeite} depth={14} />
			<div style={{position: 'absolute', left: 90, width: 900, top: 626, display: 'flex', justifyContent: 'center', gap: 22}}>
				{FRAGE.symbole.map((t, i) => {
					const on = ease(frame, 10 + i * 6, 11);
					return (
						<div key={t} style={{opacity: on, translate: `0 ${(1 - on) * 34}px`, width: 262, padding: '18px 0 16px', borderRadius: 26, background: 'rgba(8,13,38,0.88)', border: `3px solid ${withAlpha([FARBE.holz, FARBE.rot, FARBE.glas][i], 0.9)}`, boxShadow: '0 20px 44px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Symbol art={i} />
							<T size={31} color={[FARBE.holz, '#FF8A9C', FARBE.glas][i]} style={{marginTop: 8}}>{t}</T>
						</div>
					);
				})}
			</div>
			<In at={atK} dy={18} style={{left: 0, width: 1080, top: 872, display: 'flex', justifyContent: 'center'}}>
				<Plakette text="AB IN DIE KOMMENTARE" farbe={YELLOW} size={38} />
			</In>
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="notify.soft" at={atK + 4} volume={0.6} />
		</WeltSzene>
	);
};

export const OutroScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atNach = Math.max(2, wordFrame(cues, 'Nachrichten', c.from + 10) - 8);
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	return (
		<WeltSzene fahrt={PFADE.ruf} {...WELT} zusatz={[GUTLEUT]} lesbarkeit={0.6}>
			<AbsoluteFill style={{opacity: ease(frame, 0, 12), background: 'linear-gradient(rgba(4,8,24,0.62) 0%, rgba(4,8,24,0.4) 26%, rgba(4,8,24,0.42) 48%, rgba(4,8,24,0.16) 60%, rgba(4,8,24,0.7) 100%)'}} />
			<div style={{position: 'absolute', left: 64, width: 866, top: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={220} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? '#3DDC84' : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, color: COLORS.text, textShadow: '0 4px 20px rgba(0,0,0,0.8)'}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW, textShadow: '0 2px 12px #000'}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.text, textShadow: '0 2px 12px #000'}}>{STAND}</span>
			</div>
		</WeltSzene>
	);
};
