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
import {FrankfurtWorld, lookAt, projectPoint, useEpisodeFrame, type V3, worldPoint, type WorldCam} from '../../../world';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Blende, ease, Karte, T, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, OUTRO, STAND} from '../content';
import {HALLO_COVER_LAYOUT} from '../cover-layout';
import {CHRONIK, FALL2, FARBE, FOERDERUNG, FONDS, FRIST, HINWEIS, MERKEN, monatsRaster, RECHT, UNTERLAGEN, VERTEILER} from '../data/fakten';
import {AKTEN_PUNKT, AktenDefs, Aktenwelt} from '../visuals/Aktenwelt';
import {LADEN_MODELLE, STATIONEN, STELE_HOEHE, ZEIL_MODELLE} from '../visuals/ladenzeile';
import {WerkDefs, Werkstatt} from '../visuals/Werkstatt';
import {WORT} from '../plan';
import {PFADE} from '../zeit';

/**
 * #43 „Halloween-Update“ – ZEIL: VON DER AUFARBEITUNG ZUM WIEDERAUFBAU (Frankfurt World 2.0 + Camera Engine 2.0).
 * Alle Fahrten laufen in Episodenzeit (`PFADE`), zusammenhängende Szenen lesen denselben Pfad. Tatverdächtiger ≠ Täter, Abschiebung ≠ Strafurteil,
 * 600.000 € = Gesamtfonds, 31.01.2027 = Frist für die Strafanzeige (keine Antragsfrist). Illustrationen gekennzeichnet, keine Personen.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const L = HALLO_COVER_LAYOUT;
const WINTER = {licht: 'night', jahreszeit: 'winter'} as const;

/** Pflichtkennzeichnung (≥ 22 px) über dem Untertitel-Band. */
export const Hinweis: React.FC<{text: string; top?: number; opacity?: number}> = ({text, top = 1222, opacity = 1}) => (
	<div style={{position: 'absolute', left: 64, width: 866, top, display: 'flex', justifyContent: 'center', opacity}}>
		<div style={{padding: '5px 14px', borderRadius: 10, background: 'rgba(6,12,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.45)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 0.6, color: withAlpha('#FFFFFF', 0.92), whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);

const Mitte: React.FC<{top: number; children: React.ReactNode; opacity?: number; gap?: number; dy?: number}> = ({top, children, opacity = 1, gap = 14, dy = 0}) => (
	<div style={{position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, opacity, translate: `0 ${dy}px`}}>{children}</div>
);

/** Massive Plakette (dunkle Schrift auf Farbe) für die eine Kernaussage einer Szene. */
const Plakette: React.FC<{text: string; farbe: string; size?: number; dashed?: boolean}> = ({text, farbe, size = 40, dashed}) => (
	<div style={{padding: `${size * 0.26}px ${size * 0.6}px ${size * 0.3}px`, borderRadius: size * 0.42, background: dashed ? 'rgba(7,11,32,0.94)' : farbe, border: `4px ${dashed ? 'dashed' : 'solid'} ${farbe}`, boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 34px ${withAlpha(farbe, 0.28)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 0.3, color: dashed ? '#FFFFFF' : '#0B1236', whiteSpace: 'nowrap'}}>{text}</div>
);

const Oben: React.FC<{hoehe?: number; k?: number}> = ({hoehe = 900, k = 0.8}) => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: hoehe, background: `linear-gradient(rgba(4,7,22,${k}) 0%, rgba(4,7,22,${k * 0.86}) 58%, rgba(4,7,22,0) 100%)`}} />;

/* ------------------------------------------------------------------ Titelbild */

/** Titelbild-Kamera: Blick über die Zeil nach Westen – Ladenzeile rechts im Vordergrund, Skyline dahinter. */
const COVER_CAM: WorldCam = {x: 54, y: 8.8, z: 695, ...lookAt([54, 8.8, 695], [-250, 38, 677]), f: 1000, cy: 1072};

export const HalloCover: React.FC<{thumbnail?: boolean; weg?: number; meta?: number}> = ({thumbnail = false, weg = 0, meta = 1}) => {
	const frame = useCurrentFrame();
	const text = 1 - Math.min(1, Math.max(0, weg));
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: thumbnail ? NACHT : undefined}}>
			{thumbnail ? <FrankfurtWorld camera={COVER_CAM} t={40} {...WINTER} zusatz={LADEN_MODELLE} /> : null}
			<AbsoluteFill style={{opacity: text, background: thumbnail ? 'linear-gradient(rgba(4,7,22,0.8) 0%, rgba(4,7,22,0.74) 30%, rgba(4,7,22,0.62) 41%, rgba(4,7,22,0.06) 47%, rgba(4,7,22,0) 62%, rgba(4,7,22,0.42) 68%, rgba(4,7,22,0.9) 100%)' : 'linear-gradient(rgba(4,7,22,0.55) 0%, rgba(4,7,22,0.6) 30%, rgba(4,7,22,0.55) 44%, rgba(4,7,22,0.05) 52%, rgba(4,7,22,0.1) 62%, rgba(4,7,22,0.75) 74%, rgba(4,7,22,0.92) 100%)'}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -44}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				{[
					{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: YELLOW, side: Z.goldSeite},
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: '#FFFFFF', side: Z.stahlSeite},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={11} glow={0.35} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 34px 14px', borderRadius: 24, background: `linear-gradient(135deg, #FFE0A0, ${FARBE.hilfe})`, boxShadow: `0 18px 44px rgba(0,0,0,0.6), 0 0 44px ${withAlpha(FARBE.hilfe, 0.35)}`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 76, lineHeight: 1.02, letterSpacing: -1.6, color: '#0B1236', whiteSpace: 'nowrap'}}>{COVER.hilfe}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, letterSpacing: 0.4, color: '#2A2350', whiteSpace: 'nowrap'}}>{COVER.hilfeSub}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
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
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 1 · Main → Innenstadt: zwei Neuigkeiten */

export const EinstiegScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 168);
	const atZwei = wordFrame(cues, 'zweiter', a1.from + 60) - 10;
	const atAb = wordFrame(cues, 'abgeschoben', a1.from + 100) - 8;
	const atFrist = wordFrame(cues, 'Frist', a2.from + 60) - 10;
	const weg = ease(frame, a1.from + 6, 14);
	const eins = 1 - ease(frame, a2.from - 8, 10);
	const s1 = useSpring(a1.from + 14, 13, 150);
	const s2 = useSpring(atZwei - 14, 12, 150);
	const f1 = useSpring(a2.from + 2, 13, 150);
	const f2 = useSpring(a2.from + 12, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.anflug} {...WINTER} zusatz={ZEIL_MODELLE} titelbereich={0.7}>
			<HalloCover weg={weg} />
			{frame > a1.from + 6 ? <SceneTag text={frame < a2.from - 4 ? 'NEUIGKEIT 1' : 'NEUIGKEIT 2'} color={frame < a2.from - 4 ? FARBE.amt : FARBE.hilfe} icon={frame < a2.from - 4 ? 'doc' : 'clock'} /> : null}
			{eins > 0.01 && frame > a1.from + 8 ? (
				<div style={{opacity: eins, translate: `0 ${(1 - eins) * -30}px`}}>
					<Zeile text="ZWEITE" size={100} top={376} on={s1} color={FARBE.amt} />
					<Zeile text="ABSCHIEBUNG" size={114} top={480} on={s2} depth={13} />
					<In at={atAb} dy={20} style={{left: 0, width: 1080, top: 622, display: 'flex', justifyContent: 'center'}}>
						<Pill text={FALL2.datumLang} color={FARBE.amt} icon="clock" size={34} solid />
					</In>
					<In at={atAb + 8} dy={16} style={{left: 0, width: 1080, top: 704, display: 'flex', justifyContent: 'center'}}>
						<Pill text="TATVERDÄCHTIGER · LAUT INNENMINISTERIUM" color={withAlpha('#FFFFFF', 0.8)} size={27} />
					</In>
				</div>
			) : null}
			{frame > a2.from - 2 ? (
				<>
					<Zeile text="WICHTIGE FRIST" size={92} top={376} on={f1} color={YELLOW} />
					<Zeile text="FÜR GESCHÄFTE" size={92} top={474} on={f2} />
					<In at={atFrist} dy={22} style={{left: 0, width: 1080, top: 598, display: 'flex', justifyContent: 'center'}}>
						<Karte farbe={FARBE.hilfe} style={{textAlign: 'center', padding: '14px 34px 18px'}}>
							<T size={58} color={FARBE.hilfe}>{`${FONDS.bis} ${FONDS.betrag}`}</T>
							<T size={27} w={800} style={{marginTop: 4}}>{FONDS.art}</T>
						</Karte>
					</In>
				</>
			) : null}
			<Hinweis text={HINWEIS.welt} opacity={ease(frame, a1.from + 10)} />
			<Sfx name="whoosh.soft" at={a1.from + 12} volume={0.8} />
			<Sfx name="number.reveal" at={atFrist + 3} volume={0.85} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 2 · Zeil mit Zeitleiste */

const StationsKarte: React.FC<{i: number; on: number; cam: WorldCam; hell: boolean; hoch?: number; dx?: number}> = ({i, on, cam, hell, hoch = 0, dx = 0}) => {
	const st = STATIONEN[i];
	const p = worldPoint(cam, [st.x, 5.6 + STELE_HOEHE + 0.4, st.z]);
	if (!p || on <= 0.01) return null;
	const c = CHRONIK[i];
	const s = Math.min(1.06, Math.max(0.74, 46 / p.depth));
	const nah = interpolate(p.depth, [20, 34], [0, 1], clamp);
	const op = on * nah * interpolate(p.y, [430, 520], [0, 1], clamp);
	if (op <= 0.01) return null;
	return (
		<div style={{position: 'absolute', left: Math.max(250, Math.min(800, p.x + dx)), top: p.y - hoch, translate: '-50% -100%', opacity: op, scale: String(s), transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{padding: '16px 28px 20px', borderRadius: 24, background: hell ? 'rgba(9,15,44,0.97)' : 'rgba(9,15,44,0.9)', border: `4px solid ${withAlpha(st.farbe, hell ? 1 : 0.6)}`, boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 40px ${withAlpha(st.farbe, hell ? 0.35 : 0.1)}`, textAlign: 'center'}}>
				<div style={{display: 'inline-block', padding: '5px 18px 7px', borderRadius: 12, background: st.farbe, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, color: '#0B1236'}}>{c.datum}</div>
				<T size={44} style={{marginTop: 10}}>{c.titel}</T>
				<T size={34} color={st.farbe} style={{marginTop: 2}}>{c.sub}</T>
			</div>
			<div style={{width: 5, height: 40, background: `linear-gradient(${st.farbe}, ${withAlpha(st.farbe, 0.15)})`}} />
		</div>
	);
};

export const ChronikScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const b1 = cue(cues, 'b1', 6);
	const atVier = wordFrame(cues, WORT.vier, b1.from + 5) - 6;
	const cam = PFADE.anflug.at(ep);
	/** Rückblick 31.10. zuerst, dann rückt die Karte vom 4.12. in den Mittelpunkt. */
	const erst = 1 - interpolate(frame, [b1.from + 38, b1.from + 56], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<WeltSzene fahrt={PFADE.anflug} {...WINTER} zusatz={ZEIL_MODELLE} titelbereich={0.55}>
			<SceneTag text="WAS BISHER GESCHAH" color={FARBE.amt} icon="line" />
			<StationsKarte i={2} on={ease(frame, atVier + 52, 14)} cam={cam} hell={false} hoch={250} dx={60} />
			<StationsKarte i={1} on={ease(frame, Math.max(0, atVier - 4), 12)} cam={cam} hell hoch={250 * erst} dx={90 * erst} />
			<StationsKarte i={0} on={erst} cam={cam} hell={false} dx={-40} />
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="map.marker" at={atVier + 4} volume={0.9} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 3–5 · Aktenwelt: Karte → Vorwürfe → zwei Ebenen */

const Punkt: React.FC<{cam: WorldCam; p: V3; children: React.ReactNode; on?: number; dy?: number; dx?: number}> = ({cam, p, children, on = 1, dy = -8, dx = 0}) => {
	const q = projectPoint(cam, p);
	if (!q || on <= 0.01) return null;
	const f = interpolate(q.y + dy, [1130, 1210], [1, 0], clamp) * interpolate(q.x, [20, 110, 970, 1060], [0, 1, 1, 0], clamp);
	return f <= 0.01 ? null : <div style={{position: 'absolute', left: q.x + dx, top: q.y + dy, translate: '-50% -100%', opacity: on * f}}>{children}</div>;
};

export const KarteScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c1 = cue(cues, 'c1', 6);
	const c2 = cue(cues, 'c2', 120);
	const atWeit = wordFrame(cues, 'weitere', c1.from + 50) - 8;
	const atCh = wordFrame(cues, 'Schweiz', c1.from + 86) - 8;
	const atAsyl = wordFrame(cues, 'Asylverfahren', c2.from + 70) - 14;
	const cam = PFADE.akten.at(ep);
	const ch = interpolate(frame, [atCh, atCh + 20], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const p1 = 1 - ease(frame, c2.from - 6, 9);
	const kopf = useSpring(3, 13, 160);
	const kopf2 = useSpring(c2.from, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<AktenDefs />
			<Aktenwelt cam={cam} t={ep} schweiz={ch} akte={0} ebenen={[0, 0]} />
			<Blende top={0.62} von={38} bis={68} />
			<SceneTag text="ZWEITE ABSCHIEBUNG" color={FARBE.schweiz} icon="pin" />
			{p1 > 0.01 ? (
				<div style={{opacity: p1}}>
					<Zeile text={FALL2.datumLang} size={78} top={376} on={kopf} color={YELLOW} />
					<In at={atWeit} dy={20} style={{left: 0, width: 1080, top: 474, display: 'flex', justifyContent: 'center'}}>
						<Pill text="ZIELSTAAT" color={FARBE.schweiz} icon="pin" size={34} solid />
					</In>
				</div>
			) : null}
			{frame > c2.from - 2 ? (
				<>
					<Zeile text="ASYLVERFAHREN" size={90} top={376} on={kopf2} color={FARBE.schweiz} />
					<In at={c2.from + 14} dy={18} style={{left: 0, width: 1080, top: 480, display: 'flex', justifyContent: 'center'}}>
						<Karte farbe={FARBE.schweiz} style={{padding: '10px 26px 13px', textAlign: 'center'}}>
							<T size={34}>IN DER SCHWEIZ</T>
							<T size={27} body w={700} color={withAlpha('#FFFFFF', 0.86)} style={{marginTop: 3}}>{FALL2.asylSub}</T>
						</Karte>
					</In>
				</>
			) : null}
			<Punkt cam={cam} p={AKTEN_PUNKT.frankfurt} on={ease(frame, 4, 10) * p1} dy={-10}>
				<Pill text="FRANKFURT" color="#FF7A84" size={27} />
			</Punkt>
			<Punkt cam={cam} p={AKTEN_PUNKT.schweiz} on={ch} dy={6}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, letterSpacing: 1, color: '#FFFFFF', textShadow: '0 3px 0 #0B3346, 0 6px 22px #000'}}>SCHWEIZ</div>
			</Punkt>
			<In at={atAsyl} dy={14} style={{left: 0, width: 1080, top: 1146, display: 'flex', justifyContent: 'center'}}>
				<Pill text={FALL2.mitteilung} color={withAlpha('#FFFFFF', 0.7)} icon="doc" size={25} />
			</In>
			<Hinweis text={HINWEIS.karte} />
			{/* nicht auf Adams lautestes „Am“ (True Peak) */}
			<Sfx name="map.zoom" at={22} volume={0.8} />
			<Sfx name="map.region" at={atCh + 4} />
		</AbsoluteFill>
	);
};

export const VorwurfScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c3 = cue(cues, 'c3', 6);
	const atG = wordFrame(cues, 'gefährliche', c3.from + 48) - 8;
	const k1 = wordFrame(cues, 'Körperverletzung', c3.from + 64);
	const atK = Math.max(k1 + 22, atG + 40);
	const cam = PFADE.akten.at(ep);
	const akte = interpolate(frame, [4, 40], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const kopf = useSpring(8, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<AktenDefs />
			<Aktenwelt cam={cam} t={ep} schweiz={1} akte={akte} ebenen={[0, 0]} />
			<Blende top={0.66} von={42} bis={66} />
			<SceneTag text="DIE VORWÜRFE" color={FARBE.recht} icon="doc" />
			<Zeile text="TATVORWÜRFE" size={106} top={374} on={kopf} />
			<In at={18} dy={18} style={{left: 0, width: 1080, top: 496, display: 'flex', justifyContent: 'center', gap: 14}}>
				<Pill text={FALL2.alter} color={FARBE.recht} size={30} solid />
				<Pill text="LAUT INNENMINISTERIUM" color={FARBE.recht} size={30} />
			</In>
			{FALL2.vorwuerfe.map((v, i) => (
				<In key={v} at={i === 0 ? atG : atK} dy={24} style={{left: 100, width: 880, top: 598 + i * 98, display: 'flex', justifyContent: 'center'}}>
					<Karte farbe={withAlpha(FARBE.recht, 0.95)} style={{width: 800, padding: '15px 20px 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
						<div style={{width: 16, height: 16, borderRadius: 8, background: FARBE.recht}} />
						<T size={38}>{v}</T>
					</Karte>
				</In>
			))}
			<Mitte top={1132} opacity={ease(frame, 14, 12)}>
				<Plakette text={FALL2.vermutung} farbe="#FFFFFF" size={34} />
			</Mitte>
			<Hinweis text={HINWEIS.akte} />
			<Sfx name="document.reveal" at={14} volume={0.85} />
		</AbsoluteFill>
	);
};

export const RechtScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d1 = cue(cues, 'd1', 6);
	const atAb = 5;
	const atKein = Math.min(wordFrame(cues, 'kein', d1.from + 54) - 24, 34);
	const cam = PFADE.akten.at(ep);
	const e1 = interpolate(frame, [0, 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const e2 = interpolate(frame, [6, 28], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const s1 = useSpring(atAb, 13, 160);
	const s2 = useSpring(atKein, 11, 160);
	const farben = [FARBE.amt, FARBE.recht];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<AktenDefs />
			<Aktenwelt cam={cam} t={ep} schweiz={1} akte={1} ebenen={[e1, e2]} />
			<Blende top={0.62} von={36} bis={70} />
			<SceneTag text="WICHTIG DABEI" color="#FFFFFF" icon="info" />
			<Zeile text={RECHT.zeilen[0]} size={112} top={380} on={s1} />
			<Zeile text={RECHT.zeilen[1]} size={104} top={500} on={s2} color={YELLOW} depth={13} glow={0.4} />
			{RECHT.ebenen.map((e, i) => (
				<Punkt key={e.kopf} cam={cam} p={i === 0 ? AKTEN_PUNKT.ebeneA : AKTEN_PUNKT.ebeneB} on={ease(frame, 16 + i * 8, 10)} dy={i === 0 ? 10 : 16}>
					<Karte farbe={farben[i]} style={{textAlign: 'center', padding: '12px 28px 15px'}}>
						<T size={38} color={farben[i]}>{e.kopf}</T>
						<T size={29} body w={700} style={{marginTop: 3}}>{e.text}</T>
					</Karte>
				</Punkt>
			))}
			<Hinweis text={HINWEIS.recht} />
			<Sfx name="compare.accent" at={atKein + 3} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 6 · Ladenzeile und Hilfefonds */

export const FondsScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const e2 = cue(cues, 'e2', 40);
	const e3 = cue(cues, 'e3', 200);
	const atFonds = wordFrame(cues, 'Hilfefonds', e2.from + 30) - 10;
	const atBis = wordFrame(cues, 'bis', e2.from + 98) - 6;
	const atZahl = wordFrame(cues, WORT.betrag, e2.from + 108) - 5;
	const p1 = 1 - ease(frame, atBis - 12, 10);
	const s1 = useSpring(2, 13, 160);
	const s2 = useSpring(8, 12, 160);
	const zahl = useSpring(atZahl, 11, 130);
	const dunkel = ease(frame, atBis - 10, 18);
	const glanz = interpolate(frame, [atZahl + 16, atZahl + 62], [0, 1], clamp);
	return (
		<WeltSzene fahrt={PFADE.laden} {...WINTER} zusatz={LADEN_MODELLE} titelbereich={0.5}>
			<Oben hoehe={940} k={0.42 + 0.4 * dunkel} />
			<SceneTag text="HILFE FÜR GESCHÄFTE" color={FARBE.hilfe} icon="shield" />
			{p1 > 0.01 ? (
				<div style={{opacity: p1, translate: `0 ${(1 - p1) * -24}px`}}>
					<Zeile text={FONDS.kopf[0]} size={104} top={374} on={s1} color={FARBE.hilfe} side={Z.goldSeite} />
					<Zeile text={FONDS.kopf[1]} size={66} top={486} on={s2} />
					<In at={atFonds} dy={20} style={{left: 0, width: 1080, top: 584, display: 'flex', justifyContent: 'center'}}>
						<Pill text="GEMEINSAMER HILFEFONDS" color={FARBE.hilfe} size={36} solid />
					</In>
				</div>
			) : null}
			{frame > atBis - 2 ? (
				<>
					<In at={atBis} dy={16} style={{left: 0, width: 1080, top: 380, display: 'flex', justifyContent: 'center'}}>
						<Raum text={FONDS.bis} size={78} color="#FFFFFF" depth={9} />
					</In>
					<div style={{position: 'absolute', left: 0, width: 1080, top: 468, display: 'flex', justifyContent: 'center', opacity: Math.min(1, zahl * 1.6), scale: String(0.82 + 0.18 * zahl), translate: `0 ${(1 - zahl) * 40}px`}}>
						<Raum text={FONDS.betrag} size={166} color={FARBE.hilfe} side={Z.goldSeite} depth={20} glow={0.5} shine={glanz} />
					</div>
					<In at={atZahl + 12} dy={18} style={{left: 0, width: 1080, top: 664, display: 'flex', justifyContent: 'center'}}>
						<Plakette text={FONDS.art} farbe={FARBE.hilfe} size={36} />
					</In>
					<In at={atZahl + 24} dy={14} style={{left: 0, width: 1080, top: 748, display: 'flex', justifyContent: 'center'}}>
						<Pill text={FONDS.wer} color={withAlpha('#FFFFFF', 0.85)} size={29} />
					</In>
					<In at={e3.from + 4} dy={20} style={{left: 0, width: 1080, top: 1128, display: 'flex', justifyContent: 'center'}}>
						<Plakette text={FONDS.klar} farbe="#FFFFFF" size={40} />
					</In>
				</>
			) : null}
			<Hinweis text={HINWEIS.laden} />
			<Sfx name="impact.statistic" at={atZahl + 4} volume={0.85} />
			<Sfx name="data.click" at={e3.from + 7} volume={0.8} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 7–10 · Werkstatt: Reparatur → Unterlagen → Kalender → Verteiler */

export const SchadenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f1 = cue(cues, 'f1', 6);
	const atAnt = wordFrame(cues, 'anteilige', f1.from + 78) - 12;
	const atSach = wordFrame(cues, 'Sachschäden', f1.from + 110) - 8;
	const atSelbst = wordFrame(cues, 'Selbstbeteiligungen', f1.from + 132) - 8;
	const alt = interpolate(frame, [20, 72], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const neu = interpolate(frame, [62, 104], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const halter = interpolate(frame, [100, 114], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const re = interpolate(frame, [atSelbst - 12, atSelbst + 12], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const s1 = useSpring(5, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WerkDefs />
			<Werkstatt cam={PFADE.werk.at(ep)} t={ep} alt={alt} neu={neu} halter={halter} rechnung={re} gruppen={[0, 0, 0]} />
			<Blende top={0.6} von={38} bis={66} />
			<SceneTag text="WAS WIRD GEFÖRDERT?" color={FARBE.hilfe} icon="info" />
			<Zeile text={FOERDERUNG.kopf} size={88} top={374} on={s1} color={FARBE.hilfe} side={Z.goldSeite} />
			<In at={Math.min(16, atAnt)} dy={18} style={{left: 0, width: 1080, top: 478, display: 'flex', justifyContent: 'center'}}>
				<Pill text={FOERDERUNG.start} color="#FFFFFF" icon="clock" size={32} />
			</In>
			<div style={{position: 'absolute', left: 64, width: 952, top: 566, display: 'flex', justifyContent: 'center', gap: 18}}>
				{FOERDERUNG.arten.map((a, i) => (
					<div key={a} style={{opacity: ease(frame, i === 0 ? atSach : atSelbst, 9), translate: `0 ${(1 - ease(frame, i === 0 ? atSach : atSelbst, 12)) * 22}px`}}>
						<Plakette text={a} farbe={i === 0 ? FARBE.hilfe : FARBE.info} size={36} />
					</div>
				))}
			</div>
			<Mitte top={1148} opacity={ease(frame, atSelbst + 10, 10)}>
				<Pill text={FOERDERUNG.rest} color={FARBE.info} size={27} />
			</Mitte>
			<Hinweis text={FOERDERUNG.beispiel} />
			<Sfx name="data.click" at={104} volume={0.9} />
			<Sfx name="number.reveal" at={atSelbst + 3} volume={0.75} />
		</AbsoluteFill>
	);
};

/** Kamera-Symbol für Schadensfotos (eigene Zeichnung). */
export const FotoIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinejoin="round">
		<path d="M3 8.2 a2 2 0 0 1 2 -2 h2.6 l1.6 -2.4 h5.6 l1.6 2.4 H19 a2 2 0 0 1 2 2 V18 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 Z" />
		<circle cx={12} cy={13} r={3.7} />
	</svg>
);
const LISTE_ICONS: ('foto' | P2IconName)[] = ['foto', 'doc', 'shield'];

export const UnterlagenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const g1 = cue(cues, 'g1', 6);
	const at = [wordFrame(cues, 'Schadensfotos', g1.from + 21) - 10, wordFrame(cues, 'Reparaturbelege', g1.from + 45) - 8, wordFrame(cues, 'Schriftverkehr', g1.from + 80) - 8];
	const gruppen = at.map((a) => interpolate(frame, [a - 4, a + 26], [0, 1], {...clamp, easing: EASE_IN_OUT})) as [number, number, number];
	const s1 = useSpring(4, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WerkDefs />
			<Werkstatt cam={PFADE.werk.at(ep)} t={ep} alt={1} neu={1} halter={1} rechnung={1} gruppen={gruppen} />
			<Blende top={0.7} von={44} bis={66} />
			<SceneTag text="FÜR BETROFFENE BETRIEBE" color={FARBE.info} icon="doc" />
			<Zeile text={UNTERLAGEN.kopf} size={80} top={374} on={s1} color={FARBE.info} side="#1C5E57" />
			<div style={{position: 'absolute', left: 110, width: 860, top: 480, display: 'flex', flexDirection: 'column', gap: 12}}>
				{UNTERLAGEN.liste.map((l, i) => {
					const on = ease(frame, at[i], 9);
					return (
						<div key={l} style={{display: 'flex', alignItems: 'center', gap: 18, height: 74, padding: '0 22px', borderRadius: 20, background: `rgba(7,11,32,${0.72 + 0.2 * on})`, border: `3px solid ${withAlpha(FARBE.info, 0.25 + 0.75 * on)}`, opacity: 0.35 + 0.65 * on, scale: String(0.97 + 0.03 * on), boxSizing: 'border-box'}}>
							{LISTE_ICONS[i] === 'foto' ? <FotoIcon size={40} color={FARBE.info} /> : <P2Icon name={LISTE_ICONS[i] as P2IconName} size={40} color={FARBE.info} stroke={2.6} />}
							<T size={37}>{l}</T>
							<div style={{flex: 1}} />
							<div style={{width: 44, height: 44, borderRadius: 13, border: `3px solid ${FARBE.info}`, background: on > 0.6 ? FARBE.info : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>{on > 0.6 ? <P2Icon name="check" size={32} color="#0B1236" stroke={3.6} /> : null}</div>
						</div>
					);
				})}
			</div>
			<Mitte top={1148} opacity={ease(frame, at[2] + 14, 10)}>
				<Pill text={UNTERLAGEN.zusatz} color="#FFFFFF" size={24} />
			</Mitte>
			<Hinweis text={HINWEIS.unterlagen} />
			<Sfx name="paper.move" at={at[0] + 4} />
			<Sfx name="paper.move" at={at[2] + 4} volume={0.8} />
		</AbsoluteFill>
	);
};

const TAGE = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];

/** Kalenderblatt Januar 2027 (mathematisch aus dem Datum). `ring` 0–1 hebt den Stichtag hervor. */
export const MonatsKalender: React.FC<{ring: number; w?: number}> = ({ring, w = 860}) => {
	const z = (w - 60) / 7;
	const raster = monatsRaster(FRIST.jahr, FRIST.monat);
	return (
		<div style={{width: w, borderRadius: 34, background: 'linear-gradient(#FFFFFF, #E9EEFA)', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
			<div style={{height: 104, background: 'linear-gradient(135deg, #22357E, #14205A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, letterSpacing: 1.5, color: '#FFFFFF'}}>JANUAR 2027</div>
			<div style={{padding: '14px 30px 26px'}}>
				<div style={{display: 'flex'}}>
					{TAGE.map((t, i) => (
						<div key={t} style={{width: z, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: i === 6 ? '#C2394B' : '#5A6796'}}>{t}</div>
					))}
				</div>
				{raster.map((r, ri) => (
					<div key={ri} style={{display: 'flex', height: z * 0.78, alignItems: 'center'}}>
						{r.map((d, i) => {
							const ziel = d === FRIST.tag;
							return (
								<div key={i} style={{width: z, display: 'flex', justifyContent: 'center'}}>
									{d ? (
										<div style={{position: 'relative', width: z * 0.72, height: z * 0.72, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: ziel ? 900 : 800, fontSize: ziel ? 40 + 12 * ring : 40, color: ziel && ring > 0.5 ? '#0B1236' : i === 6 ? '#C2394B' : '#1A2452', opacity: ziel ? 1 : 1 - 0.55 * ring}}>
											{ziel ? <div style={{position: 'absolute', inset: -8 * ring, borderRadius: 22, background: YELLOW, opacity: ring, boxShadow: `0 0 0 5px #0B1236, 0 12px 30px ${withAlpha(YELLOW, 0.8)}`}} /> : null}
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

export const FristScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const h1 = cue(cues, 'h1', 6);
	const h2 = cue(cues, 'h2', 90);
	const h3 = cue(cues, 'h3', 170);
	const at31 = wordFrame(cues, WORT.stichtag, h1.from + 28) - 6;
	const atAnz = wordFrame(cues, 'Strafanzeige', h2.from + 20) - 10;
	const auf = interpolate(frame, [2, 26], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const ring = ease(frame, at31, 12);
	const zoom = interpolate(frame, [at31 + 6, h2.from], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const weg = interpolate(frame, [h2.from - 8, h2.from + 12], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const tag = useSpring(h2.from - 4, 12, 140);
	const kopf = useSpring(4, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WerkDefs />
			<Werkstatt cam={PFADE.werk.at(ep)} t={ep} alt={1} neu={1} halter={1} rechnung={1} gruppen={[1, 1, 1]} />
			<AbsoluteFill style={{background: `rgba(4,7,22,${0.34 + 0.24 * auf + 0.12 * weg})`}} />
			<Blende top={0.5} von={36} bis={70} />
			<SceneTag text="WICHTIGE FRIST" color={YELLOW} icon="clock" />
			{/* Ein Blatt vom Tisch klappt auf und wird zum Kalender */}
			{weg < 0.99 ? (
				<div style={{position: 'absolute', left: 110, top: 486, width: 860, perspective: 1500, opacity: Math.min(1, auf * 2.4) * (1 - weg)}}>
					<div style={{transformOrigin: `${50 + 30 * zoom}% 0%`, transform: `translate(0px, ${(1 - auf) * 330}px) scale(${0.36 + 0.64 * auf + 0.09 * zoom + 0.4 * weg}) rotateX(${(1 - auf) * 58}deg)`}}>
						<MonatsKalender ring={ring} />
					</div>
				</div>
			) : null}
			<Mitte top={374} opacity={Math.min(1, kopf * 1.6)} dy={(1 - kopf) * 20}>
				<Plakette text={FRIST.art} farbe={YELLOW} size={44} />
			</Mitte>
			{frame > h2.from - 6 ? (
				<>
					<div style={{position: 'absolute', left: 0, width: 1080, top: 486, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, tag * 1.6), scale: String(0.8 + 0.2 * tag)}}>
						<T size={34} ls={4} color={withAlpha('#FFFFFF', 0.86)}>{`SPÄTESTENS ${FRIST.wochentag}`}</T>
						<div style={{display: 'flex', alignItems: 'baseline', marginTop: 2}}>
							<Raum text="31." size={250} color={YELLOW} side={Z.goldSeite} depth={22} glow={0.45} />
						</div>
						<div style={{marginTop: 22}}>
							<Raum text="JANUAR 2027" size={96} color="#FFFFFF" depth={11} />
						</div>
					</div>
					<In at={atAnz} dy={20} style={{left: 0, width: 1080, top: 942, display: 'flex', justifyContent: 'center'}}>
						<Karte farbe={YELLOW} style={{textAlign: 'center', padding: '13px 30px 16px'}}>
							<T size={40}>STRAFANZEIGE BEI DER POLIZEI</T>
							<T size={29} body w={800} color={YELLOW} style={{marginTop: 3}}>{FRIST.wozu}</T>
						</Karte>
					</In>
				</>
			) : null}
			<In at={h3.from - 2} dy={20} style={{left: 0, width: 1080, top: 1084, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
				<Plakette text={FRIST.nicht} farbe="#FFFFFF" size={42} />
			</In>
			<In at={h3.from + 14} dy={14} style={{left: 0, width: 1080, top: 1180, display: 'flex', justifyContent: 'center'}}>
				<Pill text={FRIST.offen} color={FARBE.offen} size={28} dashed />
			</In>
			<Sfx name="page.turn" at={8} volume={0.9} />
			<Sfx name="headline.accent" at={at31 + 4} volume={0.8} />
			<Sfx name="data.click" at={h3.from + 2} volume={0.9} />
		</AbsoluteFill>
	);
};

/** Umschlag, aus dem die Infokarte gleitet (kein echtes Postfach, kein Versand). */
const Umschlag: React.FC<{auf: number}> = ({auf}) => (
	<svg width={760} height={420} viewBox="0 0 760 420" style={{position: 'absolute', left: 160, top: 800, overflow: 'visible'}}>
		<path d={`M20 130 L380 ${130 - 118 * auf} L740 130 Z`} fill="#B9C9EE" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
		<rect x={20} y={130} width={720} height={280} rx={18} fill="#8EA6DC" />
	</svg>
);
const UmschlagVorn: React.FC = () => (
	<svg width={760} height={420} viewBox="0 0 760 420" style={{position: 'absolute', left: 160, top: 800, overflow: 'visible'}}>
		<path d="M20 130 L380 300 L740 130 V392 a18 18 0 0 1 -18 18 H38 a18 18 0 0 1 -18 -18 Z" fill="#DDE6FA" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
		<path d="M26 404 L300 252 M734 404 L460 252" stroke="#A9BCE4" strokeWidth={4} />
	</svg>
);

export const VerteilerScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const i1 = cue(cues, 'i1', 84);
	const i2 = cue(cues, 'i2', 190);
	const auf = interpolate(frame, [2, 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const karte = interpolate(frame, [8, 34], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const s1 = useSpring(5, 13, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<WerkDefs />
			<Werkstatt cam={PFADE.werk.at(ep)} t={ep} alt={1} neu={1} halter={1} rechnung={1} gruppen={[1, 1, 1]} />
			<AbsoluteFill style={{background: 'rgba(4,7,22,0.66)'}} />
			<Blende top={0.5} von={36} bis={70} />
			<SceneTag text="WANN GEHT'S LOS?" color={FARBE.info} icon="megaphone" />
			<Zeile text="ANTRAGSSTART" size={98} top={372} on={s1} color={FARBE.info} side="#1C5E57" />
			<In at={10} dy={18} style={{left: 0, width: 1080, top: 486, display: 'flex', justifyContent: 'center'}}>
				<Pill text="GEPLANT: ANFANG 2027 · TAG NOCH OFFEN" color={FARBE.offen} icon="clock" size={31} dashed />
			</In>
			<div style={{opacity: Math.min(1, auf * 2), translate: `0 ${(1 - auf) * 60}px`}}>
				<Umschlag auf={auf} />
				<div style={{position: 'absolute', left: 90, width: 900, top: mix2(930, 596, karte), opacity: Math.min(1, karte * 2)}}>
					<div style={{borderRadius: 28, background: 'linear-gradient(#FFFFFF, #EAF0FC)', border: `5px solid ${FARBE.info}`, boxShadow: '0 30px 70px rgba(0,0,0,0.6)', padding: '20px 22px 24px', textAlign: 'center', height: 330, boxSizing: 'border-box'}}>
						<T size={38} color="#14205A">{VERTEILER.kopf}</T>
						<div style={{marginTop: 16, padding: '15px 0 17px', borderRadius: 16, background: '#14205A', fontFamily: FONTS.body, fontWeight: 800, fontSize: 43.5, letterSpacing: -0.4, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{VERTEILER.mail}</div>
						<T size={32} color="#14205A" style={{marginTop: 18, opacity: ease(frame, Math.max(30, i1.from - 6), 10)}}>{VERTEILER.angaben}</T>
						<T size={26} body w={700} color="#46528A" style={{marginTop: 6, opacity: ease(frame, i1.from + 20, 10)}}>Die Stadt meldet sich, sobald Anträge möglich sind</T>
					</div>
				</div>
				<UmschlagVorn />
			</div>
			<In at={i2.from + 6} dy={20} style={{left: 0, width: 1080, top: 1036, display: 'flex', justifyContent: 'center'}}>
				<Plakette text={VERTEILER.gleichung} farbe={YELLOW} size={42} />
			</In>
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="notify.soft" at={16} volume={0.8} />
			<Sfx name="data.click" at={i2.from + 9} volume={0.9} />
		</AbsoluteFill>
	);
};
const mix2 = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ 11 · Speicherbare Übersicht + Kommentarfrage */

export const FrageScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const q1 = cue(cues, 'q1', 6);
	const atSp = wordFrame(cues, 'Speichert', q1.from + 42) - 8;
	const s1 = useSpring(2, 13, 160);
	return (
		<WeltSzene fahrt={PFADE.ruf} {...WINTER} zusatz={LADEN_MODELLE} titelbereich={0.8}>
			<Oben hoehe={1180} k={0.62} />
			<SceneTag text="ZUM SPEICHERN" color={YELLOW} icon="check" />
			<Zeile text="KANNTET IHR DIE FRIST?" size={67} top={376} on={s1} color={YELLOW} />
			<div style={{position: 'absolute', left: 110, width: 860, top: 474, display: 'flex', flexDirection: 'column', gap: 16}}>
				{MERKEN.map((m, i) => {
					const on = ease(frame, 4 + i * 5, 10);
					return (
						<div key={m.gross} style={{opacity: on, translate: `0 ${(1 - on) * 24}px`, padding: '14px 26px 17px', borderRadius: 24, background: 'rgba(7,11,32,0.93)', borderLeft: `12px solid ${m.farbe}`, boxShadow: '0 16px 38px rgba(0,0,0,0.5)'}}>
							<T size={54} color={m.farbe}>{m.gross}</T>
							<T size={30} body w={700} style={{marginTop: 2}}>{m.klein}</T>
						</div>
					);
				})}
			</div>
			<In at={14} dy={16} style={{left: 0, width: 1080, top: 910, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '14px 24px 16px', borderRadius: 20, background: '#FFFFFF', border: `4px solid ${FARBE.info}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 40, letterSpacing: -0.4, color: '#14205A', boxShadow: '0 18px 44px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{VERTEILER.mail}</div>
			</In>
			<In at={atSp} dy={18} style={{left: 0, width: 1080, top: 1024, display: 'flex', justifyContent: 'center'}}>
				<Plakette text="SPEICHERN + WEITERSCHICKEN" farbe={YELLOW} size={40} />
			</In>
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="notify.soft" at={atSp + 4} volume={0.6} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 12 · Outro: gleiche Fahrt bis zur Skyline */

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
		<WeltSzene fahrt={PFADE.ruf} {...WINTER} zusatz={LADEN_MODELLE} lesbarkeit={0.6}>
			<AbsoluteFill style={{opacity: ease(frame, 0, 12), background: 'linear-gradient(rgba(4,8,24,0.62) 0%, rgba(4,8,24,0.4) 26%, rgba(4,8,24,0.46) 50%, rgba(4,8,24,0.3) 62%, rgba(4,8,24,0.72) 100%)'}} />
			<div style={{position: 'absolute', left: 64, width: 866, top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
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
