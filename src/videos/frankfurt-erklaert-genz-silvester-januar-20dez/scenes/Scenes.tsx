import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {DatenRaumHintergrund} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {CityPin, germanyGeo, GermanyPlane} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {In, Panel, Pill, RED, Raum, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {COVER, OUTRO, STAND} from '../content';
import {JANUAR_COVER_LAYOUT} from '../cover-layout';
import {ABSENDER_FARBE as F, BEHOERDE, BUND, DATUM, EBENEN, LOKAL, SCHLUSS, WEBSITE} from '../data/fakten';
import {DatumBlatt, DokEbene, Feld, Lichtstaub, Schema, WebFenster} from '../visuals/ZweiDaten';

/**
 * #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“ – Sonderkonzept ZWEI DATEN, DREI QUELLEN.
 * Anthrazit/Nachtblau, Bernstein = lokaler Aufruf, Eisblau = Bundesinitiative, Grau = öffentlich nicht bestätigt – Farbe immer mit Text-Label.
 * Dokumente sind schematische Nachbildungen (keine Webseiten-Screenshots, keine Logos, keine Links/Zähler). Keine Demo-, Menschenmengen- oder
 * Polizeibilder; kein Haken „findet statt“, kein X über Frankfurt, nichts durchgestrichen.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const GRAU = F.behoerde;
const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});

/** Kennzeichnung wie `Illu`, aber im Fluss (für zentrierte Container). */
const Kennung: React.FC<{text: string}> = ({text}) => (
	<div style={{padding: '5px 12px', borderRadius: 8, background: 'rgba(6,12,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.84), whiteSpace: 'nowrap'}}>{text}</div>
);

const Welt: React.FC<{cam: WorldCam; t: number; lights?: number}> = ({cam, t, lights = 1}) => <MainWelt camera={cam} t={t} markt={0} lights={lights} nebel={0.7} />;

/** Raum-Hintergrund mit sanfter Kamerafahrt und Lichtstaub. */
const Raumbuehne: React.FC<{t: number; frame: number; drift?: number; yaw?: number; color?: string}> = ({t, frame, drift = 0, yaw = 0, color = '#9EC2F0'}) => (
	<>
		<DatenRaumHintergrund camera={{x: -40 + 80 * t + drift, y: 100, z: -540, pitch: 8, yaw: yaw - 3 + 6 * t, f: 1000, cy: 1180}} t={frame} />
		<Lichtstaub t={frame} n={22} color={color} opacity={0.7} />
	</>
);

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {...MAIN_CAMS.ost, cy: 1210};
const L = JANUAR_COVER_LAYOUT;
/** Mittelpunkte der beiden Titelbild-Blätter (x) – im Video wandern die Blätter von hier in die Einstiegsszene. */
const SHEET_X = [370, 710] as const;

export const JanCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; sheets?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, sheets = true}) => {
	const frame = useCurrentFrame();
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={COVER_CAM} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.62 * text}) 0%, rgba(4,8,24,${0.45 * text}) 18%, rgba(4,8,24,${0.3 * text}) 30%, rgba(4,8,24,${0.74 * text}) 44%, rgba(4,8,24,${0.7 * text}) 58%, rgba(4,8,24,${0.15 * text}) 66%, rgba(4,8,24,${0.78 * text}) 80%, rgba(4,8,24,${0.9 * text}) 100%)`}} />
			{stage ? <Lichtstaub t={frame} n={18} opacity={0.6 * text} /> : null}
			{sheets ? <CoverSheets bob={bob} /> : null}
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
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: Z.gold, side: Z.goldSeite},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={11} glow={0.3} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, letterSpacing: 1.5, color: COLORS.text, textShadow: '0 4px 18px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.hinweisTop, height: L.hinweisBottom - L.hinweisTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', borderRadius: 28, background: 'rgba(6,12,28,0.94)', border: `3px solid ${F.bund}`}}>
						<P2Icon name="info" size={28} color={F.bund} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${F.bund}`}}>
							<P2Icon name="info" size={26} color={F.bund} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/** Die beiden Blätter des Titelbilds (eigene Komponente, damit die Einstiegsszene sie bruchlos weiterbewegen kann). */
const CoverSheets: React.FC<{bob: number; m?: number; frame?: number}> = ({bob, m = 0, frame = 0}) => {
	// m 0 → 1: Titelbild-Lage → Lage in der Einstiegsszene (größer, tiefer, leicht auseinander)
	const w = L.sheetW + (330 - L.sheetW) * m;
	const top = L.sheetsTop + (600 - L.sheetsTop) * m;
	const xs = [SHEET_X[0] + (300 - SHEET_X[0]) * m, SHEET_X[1] + (780 - SHEET_X[1]) * m];
	const sway = Math.sin(frame / 40) * 3 * m;
	return (
		<>
			{[
				{d: DATUM.silvester, c: F.lokal, x: xs[0], ry: 16 + sway, icon: 'doc' as P2IconName},
				{d: DATUM.januar, c: F.bund, x: xs[1], ry: -16 - sway, icon: 'line' as P2IconName},
			].map((s, i) => (
				<div key={s.d.kurz} style={{position: 'absolute', left: s.x - w / 2, top: top + bob * (i === 0 ? 1 : -1)}}>
					<DatumBlatt tag={s.d.tag} monat={s.d.monat} jahr={s.d.jahr} color={s.c} w={w} label={s.d.label} icon={s.icon} rotY={s.ry} rotX={8} glow={0.55} />
				</div>
			))}
		</>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → zwei Daten über dem Main */

const E_END: WorldCam = {...MAIN_CAMS.anflug, y: 96, pitch: 9, cy: 1100};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 100);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const m = interpolate(frame, [morphAt, morphAt + 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const atAbg = wordFrame(cues, 'abgesagt', a1.from + 40) - 4;
	const atEinf = wordFrame(cues, 'einfach', a2.from + 4) - 4;
	const atTerm = wordFrame(cues, 'Termine', a2.from + 30) - 4;
	const atAbs = wordFrame(cues, 'Absender', a2.from + 50) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: COVER_CAM},
			{frame: morphAt, cam: {...COVER_CAM, x: COVER_CAM.x - 60}},
			{frame: morphAt + 40, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 8, cam: E_END},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const frage = useSpring(atAbg - 2, 12, 160);
	const wechsel = interpolate(frame, [atEinf - 2, atEinf + 8], [0, 1], clamp);
	const belegt = useSpring(atEinf, 12, 160);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.55) 24%, rgba(4,8,24,0.35) 44%, rgba(4,8,24,0.3) 62%, rgba(4,8,24,0.86) 100%)'}} />
			<Lichtstaub t={frame} n={22} opacity={0.5 + 0.4 * dim} />
			{frame < morphAt + 14 ? <JanCover morph={morph} meta={meta} stage={false} sheets={false} /> : null}
			<CoverSheets bob={bob * (1 - m)} m={m} frame={frame} />
			{after ? (
				<>
					<SceneTag text="ZWEI DATEN" color={F.bund} icon="clock" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 372, height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
						<div style={{position: 'absolute', opacity: Math.min(1, frage * 1.6) * (1 - wechsel), translate: `0 ${(1 - frage) * 30}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Raum text="SILVESTER-AUFRUF" size={64} color="#FFFFFF" depth={8} glow={0.2} />
							<Raum text="ABGESAGT?" size={86} color={F.lokal} side={Z.goldSeite} depth={10} glow={0.35} />
						</div>
						<div style={{position: 'absolute', opacity: Math.min(1, belegt * 1.6), scale: String(0.85 + 0.15 * belegt), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Raum text="GEN Z IN FRANKFURT" size={60} color="#FFFFFF" depth={8} glow={0.2} />
							<Raum text="WAS IST BELEGT?" size={84} color={F.bund} side={Z.stahlSeite} depth={10} glow={0.35} />
						</div>
					</div>
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1040, display: 'flex', justifyContent: 'center', gap: 14}}>
						<In at={atTerm} dy={20} style={{position: 'relative'}}>
							<Pill text="2 TERMINE" color={COLORS.text} icon="clock" size={28} />
						</In>
						<In at={atAbs} dy={20} style={{position: 'relative'}}>
							<Pill text="2 ABSENDER" color={F.bund} icon="users" size={28} />
						</In>
					</div>
				</>
			) : null}
			<Sfx name="page.turn" at={morphAt + 10} volume={0.7} />
			<Sfx name="headline.accent" at={atEinf} volume={0.75} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: lokaler Termineintrag (Nachbildung) */

export const LokalScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 110);
	const t = frame / Math.max(1, durationInFrames);
	const at31 = wordFrame(cues, '31.', b1.from + 8) - 4;
	const atInfo = wordFrame(cues, 'Info', b1.from + 60) - 6;
	const atAutor = wordFrame(cues, 'Autor', b2.from + 6) - 4;
	const atOrt = wordFrame(cues, 'Ort', b2.from + 60) - 4;
	const atTreff = wordFrame(cues, 'Treffpunkt', b2.from + 90) - 4;
	const atUhr = wordFrame(cues, 'Uhrzeit', b2.from + 110) - 4;
	const doc = interpolate(frame, [0, 18], [0, 1], {...clamp, easing: EASE_OUT});
	const sheet = ease(frame, 2, 16);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame} color={F.lokal} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 46%, ${withAlpha(F.lokal, 0.12)}, rgba(0,0,0,0) 70%)`}} />
			<SceneTag text="LOKALER AUFRUF" color={F.lokal} icon="doc" />
			{/* Mittelgrund: Kalendertag */}
			<div style={{position: 'absolute', left: 742, top: 372 + Math.sin(frame / 30) * 4}}>
				<DatumBlatt tag={DATUM.silvester.tag} monat={DATUM.silvester.monat} jahr={DATUM.silvester.jahr} color={F.lokal} w={186} rotY={-20 + 4 * t} rotX={10} on={sheet} glow={0.4 + 0.4 * ease(frame, at31, 10)} />
			</div>
			<DokEbene color={F.lokal} typ="TERMINEINTRAG" icon="doc" kennung="NACHBILDUNG" w={860} rotY={9 - 6 * t} rotX={4} on={doc} style={{left: LAYOUT.left, top: 560}}>
				<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>„{LOKAL.titel}“</span>
				</div>
				<div style={{marginTop: 2, fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.62), opacity: ease(frame, atInfo, 10)}}>
					{LOKAL.rubrik} · {LOKAL.plattform}
				</div>
				<Feld k="WANN" v={`${LOKAL.datum} · ganztägig`} on={ease(frame, at31, 10)} hi={ease(frame, at31, 10) * (1 - ease(frame, atAutor, 10))} color={F.lokal} />
				<Feld k="AUTOR" v={LOKAL.autor} on={ease(frame, atAutor - 4, 10)} hi={ease(frame, atAutor, 10) * (1 - ease(frame, atOrt, 10))} color={F.lokal} />
				<Feld k="WO" v={LOKAL.ort} on={ease(frame, atOrt - 4, 10)} hi={ease(frame, atOrt, 10) * (1 - ease(frame, atTreff, 10))} color={F.lokal} />
				<Feld k="TREFFPUNKT" v="nicht angegeben" offen on={ease(frame, atTreff - 2, 10)} color={F.lokal} size={26} />
				<Feld k="UHRZEIT" v="nicht angegeben" offen on={ease(frame, atUhr - 2, 10)} color={F.lokal} size={26} />
				<div style={{marginTop: 12, fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, lineHeight: 1.3, color: withAlpha('#FFFFFF', 0.55), opacity: ease(frame, atInfo + 10, 12)}}>{LOKAL.metaHinweis}</div>
			</DokEbene>
			<In at={atAutor + 8} dy={14} style={{left: 0, right: 0, top: 452, display: 'flex', justifyContent: 'flex-start', paddingLeft: LAYOUT.left}}>
				<Pill text="EIGENAUFRUF · KEINE BEHÖRDENANGABE" color={F.lokal} icon="info" size={22} />
			</In>
			<Sfx name="document.reveal" at={4} volume={0.75} />
			<Sfx name="data.click" at={atAutor} volume={0.8} />
			<Sfx name="data.click" at={atTreff} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Beleggrenze */

export const GrenzeScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b3 = cue(cues, 'b3', 0);
	const t = frame / Math.max(1, durationInFrames);
	const atVer = wordFrame(cues, 'veröffentlicht', b3.from + 20) - 4;
	const atNicht = wordFrame(cues, 'nicht', b3.from + 50) - 4;
	const atStatt = wordFrame(cues, 'stattfindet', b3.from + 80) - 4;
	const a = useSpring(Math.max(0, atVer - 4), 12, 160);
	const ne = useSpring(atNicht, 10, 220);
	const b = useSpring(atStatt - 2, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 300} drift={40} color={F.lokal} />
			<SceneTag text="BELEGGRENZE" color={F.lokal} icon="info" />
			{/* das Dokument tritt zurück – bleibt als Bezug sichtbar */}
			<DokEbene color={F.lokal} typ="TERMINEINTRAG" icon="doc" kennung="NACHBILDUNG" w={520} rotY={22} rotX={6} z={-180} on={1} dim={0.5} style={{left: 40, top: 392}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>31.12.2026 · Frankfurt</span>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.6)}}>Autor: {LOKAL.autor}</div>
			</DokEbene>
			<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
				<div style={{opacity: Math.min(1, a * 1.6), translate: `0 ${(1 - a) * 30}px`, display: 'flex', alignItems: 'center', gap: 14}}>
					<P2Icon name="doc" size={64} color={F.lokal} stroke={3} />
					<Raum text="VERÖFFENTLICHT" size={78} color={F.lokal} side={Z.goldSeite} depth={10} glow={0.3} />
				</div>
				<div style={{height: 130, display: 'flex', alignItems: 'center', opacity: Math.min(1, ne * 1.6), scale: String(1.6 - 0.6 * ne)}}>
					<Raum text="≠" size={140} color="#FFFFFF" depth={10} glow={0.3} />
				</div>
				<div style={{opacity: Math.min(1, b * 1.6), translate: `0 ${(1 - b) * 30}px`, display: 'flex', alignItems: 'center', gap: 14}}>
					<P2Icon name="clock" size={64} color="#FFFFFF" stroke={3} />
					<Raum text="FINDET STATT" size={78} color="#FFFFFF" depth={10} glow={0.25} />
				</div>
			</div>
			<In at={atStatt + 12} dy={12} style={{left: 0, right: 0, top: 1146, display: 'flex', justifyContent: 'center'}}>
				<Pill text="EIN EINTRAG IST KEINE BESTÄTIGUNG" color={GRAU} icon="info" size={24} dashed />
			</In>
			<Sfx name="compare.accent" at={atNicht} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Ebene der Bundesinitiative (laut RND) */

export const BundScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 150);
	const t = frame / Math.max(1, durationInFrames);
	const atRnd = wordFrame(cues, 'RedaktionsNetzwerk', c1.from + 50) - 4;
	const atSil = wordFrame(cues, 'Silvester', c1.from + 100) - 4;
	const atNicht = wordFrame(cues, 'nicht', atSil + 10) - 2;
	const atGrund = wordFrame(cues, 'Grund', c2.from + 4) - 4;
	const atSich = wordFrame(cues, 'Sicherheitsbedenken', c2.from + 30) - 4;
	const blau = interpolate(frame, [2, 22], [0, 1], {...clamp, easing: EASE_OUT});
	const kern = useSpring(atSil - 6, 12, 150);
	const vorab = useSpring(6, 12, 150);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 600} drift={-60 * t} yaw={6} color={F.bund} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 62% 50%, ${withAlpha(F.bund, 0.13)}, rgba(0,0,0,0) 70%)`}} />
			<SceneTag text="BUNDESINITIATIVE" color={F.bund} icon="line" />
			{/* lokale Quelle bleibt räumlich sichtbar (links hinten) */}
			<DokEbene color={F.lokal} typ="LOKALER AUFRUF" icon="doc" w={360} rotY={26 + 4 * t} rotX={6} z={-200} on={1} dim={0.45} style={{left: 112 - 12 * blau, top: 392}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>31.12. · Frankfurt</span>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>Frankfurter Info</div>
			</DokEbene>
			<DokEbene color={F.bund} typ="STELLUNGNAHME DER INITIATIVE" icon="line" kennung="LAUT RND" w={790} rotY={-8 + 5 * t} rotX={3} on={blau} style={{left: 1080 - 150 - 790, top: 580}}>
				<div style={{opacity: ease(frame, Math.max(6, atRnd - 4), 10), display: 'flex', alignItems: 'center', gap: 10}}>
					<div style={{padding: '4px 12px', borderRadius: 8, border: '2px solid rgba(255,255,255,0.75)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: COLORS.text}}>RND</div>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.75)}}>{BUND.unterzeile}</span>
				</div>
				<div style={{position: 'relative', marginTop: 14, minHeight: 236}}>
				<div style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, vorab * 1.6) * (1 - Math.min(1, kern * 1.4)), translate: `0 ${(1 - vorab) * 24 - 30 * kern}px`, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8}}>
					<Raum text="BUNDESWEITE" size={64} color="#FFFFFF" depth={8} glow={0.2} />
					<Raum text="INITIATIVE" size={80} color={F.bund} depth={10} glow={0.3} />
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: withAlpha('#FFFFFF', 0.72)}}>„Gen Z regelt“ – Stellungnahme vom 16.12.2026</span>
				</div>
				<div style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, kern * 1.6), translate: `0 ${(1 - kern) * 24}px`, display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
					<Raum text="KEINE EIGENE" size={66} color="#FFFFFF" depth={8} glow={0.2} />
					<Raum text="TEILNAHME AN" size={66} color="#FFFFFF" depth={8} glow={0.2} />
					<Raum text="SILVESTER" size={82} color={F.bund} depth={10} glow={0.35} />
				</div>
				</div>
				<Feld k="GRUND" v={`${BUND.grund} – laut Initiative`} on={ease(frame, atGrund, 10)} hi={ease(frame, atSich, 10)} color={F.bund} size={26} />
			</DokEbene>
			<In at={atSich + 16} dy={12} style={{left: 0, right: 0, top: 1170, display: 'flex', justifyContent: 'center'}}>
				<Pill text="BEGRÜNDUNG DER INITIATIVE – KEINE EIGENE EINSCHÄTZUNG" color={F.bund} icon="info" size={20} />
			</In>
			<Sfx name="whoosh.short" at={8} volume={0.55} />
			<Sfx name="impact.subtle" at={atNicht} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: zwei Absender – Entscheidung ≠ Absage, Website-Angabe */

export const ZustaendigScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c3 = cue(cues, 'c3', 0);
	const c4 = cue(cues, 'c4', 120);
	const t = frame / Math.max(1, durationInFrames);
	const atAbs = wordFrame(cues, 'Absage', c3.from + 40) - 4;
	const atWeb = wordFrame(cues, 'Website', c4.from + 10) - 6;
	const atDemo = wordFrame(cues, 'Demos', c4.from + 30) - 4;
	const atGrp = wordFrame(cues, 'Gruppen', c4.from + 60) - 4;
	const stamp = useSpring(atAbs, 10, 220);
	const up = interpolate(frame, [atWeb - 6, atWeb + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const lines = interpolate(frame, [atDemo, atDemo + 24], [0, 1], clamp);
	const groups = interpolate(frame, [atGrp - 4, atGrp + 20], [0, 1], clamp);
	const kartenTop = 420 - 40 * up;
	const kartenScale = 1 - 0.36 * up;
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 900} drift={30} color={F.bund} />
			<SceneTag text="ZWEI ABSENDER" color={F.bund} icon="users" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: kartenTop, height: 330, scale: String(kartenScale), transformOrigin: '50% 0%'}}>
				<DokEbene color={F.lokal} typ="LOKALER AUFRUF" icon="doc" w={410} rotY={14} rotX={4} on={ease(frame, 0, 12)} style={{left: 0, top: 0}}>
					<Raum text="31.12." size={70} color={F.lokal} side={Z.goldSeite} depth={8} glow={0.3} />
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, lineHeight: 1.25, color: COLORS.text}}>steht weiter online</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>Autor: {LOKAL.autor}</div>
				</DokEbene>
				<DokEbene color={F.bund} typ="BUNDESINITIATIVE" icon="line" w={410} rotY={-14} rotX={4} on={ease(frame, 4, 12)} style={{left: 456, top: 0}}>
					<Raum text="31.12." size={70} color={F.bund} depth={8} glow={0.3} />
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, lineHeight: 1.25, color: COLORS.text}}>macht selbst nicht mit</div>
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>laut RND, 16.12.2026</div>
				</DokEbene>
				{/* Trennlinie zwischen den Absendern */}
				<div style={{position: 'absolute', left: 433 - 2, top: -10, width: 4, height: 290, background: `linear-gradient(${withAlpha('#FFFFFF', 0)}, ${withAlpha('#FFFFFF', 0.6)}, ${withAlpha('#FFFFFF', 0)})`, opacity: ease(frame, 10, 14)}} />
			</div>
			{/* Stempel: Entscheidung ≠ Absage (kein Haken, kein X) */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 800 - 216 * up, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stamp * 1.6) * (1 - 0.15 * up), scale: String((1.45 - 0.45 * stamp) * (1 - 0.22 * up)), rotate: `${-3 * stamp}deg`}}>
				<div style={{padding: '10px 24px', borderRadius: 16, border: `5px solid ${COLORS.text}`, background: 'rgba(8,12,34,0.94)', textAlign: 'center', boxShadow: '0 16px 40px rgba(0,0,0,0.55)'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 1, color: F.bund}}>IHRE ENTSCHEIDUNG</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 1, color: COLORS.text}}>≠ ABSAGE DES FRANKFURTER AUFRUFS</div>
				</div>
			</div>
			{/* Website: allgemeine Angabe + Schema */}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 720 + 40 * (1 - up), opacity: up}}>
				<Panel color={F.bund} style={{padding: '12px 18px'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1.2, color: F.bund}}>WEBSITE DER INITIATIVE · „FRAGEN UND ANTWORTEN“</div>
					<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, lineHeight: 1.25, color: COLORS.text}}>{WEBSITE.faqKurz}</div>
				</Panel>
				<div style={{marginTop: 6, height: 290, display: 'flex', justifyContent: 'center'}}>
					<div style={{scale: '0.86', transformOrigin: '50% 0%'}}>
						<Schema color={F.bund} on={up} lines={lines} groups={groups} t={frame} w={LAYOUT.width} />
					</div>
				</div>
			</div>
			<In at={atGrp + 24} dy={10} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<Kennung text="SCHEMA · ALLGEMEINE ANGABE DER WEBSITE · KEINE BESTIMMTE GRUPPE" />
			</In>
			<Sfx name="stamp.factcheck" at={atAbs} volume={0.75} />
			<Sfx name="map.route" at={atDemo} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Januar – früherer Check ⇄ Website heute */

export const JanuarScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const t = frame / Math.max(1, durationInFrames);
	const atCheck = wordFrame(cues, 'Check', d1.from + 14) - 6;
	const atWeb = wordFrame(cues, 'Bundeswebsite', d1.from + 50) - 8;
	const at16 = wordFrame(cues, '16.', d1.from + 90) - 4;
	const alt = ease(frame, Math.max(0, atCheck - 4), 12);
	const web = interpolate(frame, [atWeb, atWeb + 16], [0, 1], {...clamp, easing: EASE_OUT});
	const datum = useSpring(at16, 12, 150);
	const typed = Math.round(interpolate(frame, [at16 - 2, at16 + 16], [0, WEBSITE.aktionstag.length], clamp));
	const pfeil = ease(frame, atWeb - 4, 14);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 1200} drift={-20} color={F.bund} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 36% at 50% 66%, ${withAlpha(F.bund, 0.16)}, rgba(0,0,0,0) 70%)`}} />
			<SceneTag text="NEU SEIT UNSEREM CHECK" color={F.bund} icon="clock" />
			{/* früherer Stand */}
			<div style={{position: 'absolute', left: LAYOUT.left, top: 392, opacity: Math.max(0.35, alt) * (frame < atCheck - 4 ? 0.85 : 1), translate: `${(1 - alt) * -30}px 0`}}>
				<div style={{padding: '10px 18px', borderRadius: 18, border: `2.5px dashed ${GRAU}`, background: 'rgba(10,14,34,0.9)'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, letterSpacing: 1.2, color: GRAU}}>UNSER CHECK 16.12.</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: withAlpha('#FFFFFF', 0.8)}}>{WEBSITE.frueher}</div>
				</div>
			</div>
			<svg width={1080} height={300} style={{position: 'absolute', left: 0, top: 420, opacity: pfeil}}>
				<path d={`M 400 70 C 560 40, 680 60, ${700 + 120 * pfeil} 150`} fill="none" stroke={F.bund} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 10" strokeDashoffset={-frame * 1.5} />
				<path d="M 806 128 L 826 160 L 790 158" fill="none" stroke={F.bund} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={pfeil} />
			</svg>
			<div style={{position: 'absolute', right: 150 + 10, top: 372}}>
				<DatumBlatt tag={DATUM.januar.tag} monat={DATUM.januar.monat} jahr={DATUM.januar.jahr} color={F.bund} w={200} rotY={-18 + 6 * t} rotX={8} on={ease(frame, 0, 12)} glow={0.3 + 0.6 * datum} />
			</div>
			<WebFenster kopf={`BUNDESWEBSITE · NACHBILDUNG · ABRUF ${WEBSITE.abruf}`} w={LAYOUT.width} color={F.bund} on={web} rotY={-6 + 4 * t} rotX={4} style={{left: LAYOUT.left, top: 690}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: withAlpha('#FFFFFF', 0.7)}}>BUNDESWEITER AKTIONSTAG</div>
				<div style={{height: 96, display: 'flex', alignItems: 'center'}}>
					{typed > 0 ? <Raum text={WEBSITE.aktionstag.slice(0, typed).toUpperCase()} size={54} color={F.bund} depth={8} glow={0.3} /> : null}
					{typed < WEBSITE.aktionstag.length && frame >= at16 - 2 ? <div style={{width: 5, height: 54, marginLeft: 4, background: F.bund, opacity: Math.round(frame / 8) % 2}} /> : null}
				</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: withAlpha('#FFFFFF', 0.6)}}>{WEBSITE.hinweis}</div>
			</WebFenster>
			<In at={at16 + 18} dy={12} style={{left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center'}}>
				<Pill text="ANKÜNDIGUNG DER INITIATIVE" color={F.bund} icon="line" size={24} />
			</In>
			<Sfx name="page.turn" at={atWeb + 4} volume={0.6} />
			<Sfx name="reveal.accent" at={at16} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Deutschlandkarte → Frankfurt am Main */

const MAP_ANCHOR: [number, number] = [540, 960];
const PERSPECTIVE = 1400;
const FFM: [number, number] = [8.6821, 50.1109];
const DE_WEIT: PlaneCamera = {x: 500, y: 690, zoom: 0.62, tilt: 44, rotate: -2};

const MapBg: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 55%, #10204A 0%, #070D24 60%, #04081A 100%)'}} />
);

export const KarteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d2 = cue(cues, 'd2', 0);
	const d3 = cue(cues, 'd3', 70);
	const atFfm = wordFrame(cues, 'Frankfurt', d2.from + 2) - 4;
	const atListe = wordFrame(cues, 'Liste', d2.from + 30) - 4;
	const atWo = wordFrame(cues, 'Wo', d3.from) - 4;
	const atStand = wordFrame(cues, 'Standort', d3.from + 40) - 4;
	const atUhr = wordFrame(cues, 'Uhrzeit', d3.from + 70) - 4;
	const [fx, fy] = germanyGeo().project(FFM);
	const nah: PlaneCamera = {x: fx, y: fy - 30, zoom: 2.15, tilt: 52, rotate: -5};
	const arrive = Math.max(24, atListe + 6);
	const cam = interpolateCamera(
		frame,
		[
			{frame: 0, cam: DE_WEIT},
			{frame: arrive, cam: nah},
			{frame: durationInFrames + 10, cam: {...nah, zoom: 2.35, rotate: -8}},
		],
		EASE_IN_OUT,
	);
	const p = projectPlanePoint(cam, MAP_ANCHOR, PERSPECTIVE, fx, fy);
	const pin = useSpring(atFfm, 12, 170);
	const glow = ease(frame, atFfm, 14);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<MapBg />
			<GermanyPlane camera={cam} anchor={MAP_ANCHOR} markers={[]} glow={1} stateBorders={0.35} overlay={<circle cx={fx} cy={fy} r={26 + 10 * Math.sin(frame / 8)} fill="none" stroke={F.bund} strokeWidth={4} opacity={0.7 * glow} />} />
			<SceneTag text="16. JANUAR · FRANKFURT" color={F.bund} icon="pin" />
			<div style={{position: 'absolute', left: p.x, top: p.y, translate: '-50% -100%'}}>
				<CityPin name="FRANKFURT AM MAIN" sub="auf der Website gelistet" color={F.bund} on={pin} stem={80} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 392, display: 'flex', justifyContent: 'center', gap: 22}}>
				{[
					{t: WEBSITE.standort.toUpperCase(), frage: 'WO?', at: atStand, icon: 'pin' as P2IconName},
					{t: WEBSITE.uhrzeit.toUpperCase(), frage: 'WANN?', at: atUhr, icon: 'clock' as P2IconName},
				].map((k, i) => {
					const on = ease(frame, atWo + i * 5, 12);
					const txt = ease(frame, k.at, 8);
					return (
						<div key={k.t} style={{width: 380, height: 190, opacity: Math.min(1, on * 1.6), transform: `perspective(900px) rotateX(${(1 - on) * 70}deg)`, transformOrigin: '50% 0%', borderRadius: 22, border: `3px dashed ${F.bund}`, background: 'linear-gradient(160deg, rgba(20,40,80,0.7), rgba(8,12,34,0.94))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
								<P2Icon name={k.icon} size={40} color={F.bund} stroke={3} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 84, lineHeight: 1, color: F.bund, opacity: 0.8 + 0.2 * Math.sin(frame / 10)}}>?</span>
							</div>
							<div style={{position: 'relative', marginTop: 6, height: 40, width: '100%', display: 'flex', justifyContent: 'center'}}>
								<span style={{position: 'absolute', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, letterSpacing: 1, color: withAlpha('#FFFFFF', 0.7), opacity: 1 - txt}}>{k.frage}</span>
								<span style={{position: 'absolute', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, letterSpacing: 1, color: COLORS.text, opacity: txt, scale: String(0.9 + 0.1 * txt)}}>{k.t}</span>
							</div>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.6), opacity: txt}}>laut Bundeswebsite</span>
						</div>
					);
				})}
			</div>
			<In at={atListe + 10} dy={10} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<Kennung text={WEBSITE.pinHinweis} />
			</In>
			<Sfx name="map.zoom" at={arrive} volume={0.7} />
			<Sfx name="map.location" at={atFfm} volume={0.7} />
			<Sfx name="data.click" at={atStand} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Behördenstand */

export const BehoerdeScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 110);
	const t = frame / Math.max(1, durationInFrames);
	const atStadt = wordFrame(cues, 'Stadt', e1.from + 30) - 4;
	const atPol = wordFrame(cues, 'Polizei', e1.from + 40) - 4;
	const atTerm = wordFrame(cues, 'Termine', e1.from + 60) - 4;
	const atHeisst = wordFrame(cues, 'heißt', e2.from + 4) - 4;
	const stamp = useSpring(atHeisst + 4, 10, 220);
	const rows = [
		{k: 'STADT', v: BEHOERDE.stadtKurz, at: atStadt, icon: 'school' as P2IconName},
		{k: 'POLIZEI', v: BEHOERDE.polizeiKurz, at: atPol, icon: 'shield' as P2IconName},
	];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Raumbuehne t={t} frame={frame + 1500} drift={20} color={GRAU} />
			<SceneTag text="BEHÖRDENSTAND" color={GRAU} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 392, display: 'flex', justifyContent: 'center', gap: 26}}>
				{[
					{d: DATUM.silvester, c: F.lokal},
					{d: DATUM.januar, c: F.bund},
				].map((s, i) => (
					<div key={s.d.kurz} style={{position: 'relative'}}>
						<DatumBlatt tag={s.d.tag} monat={s.d.monat} jahr={s.d.jahr} color={s.c} w={170} rotY={i === 0 ? 14 : -14} rotX={8} on={ease(frame, i * 4, 12)} glow={0.25} />
						<div style={{position: 'absolute', right: -16, bottom: -12, width: 58, height: 58, borderRadius: 29, background: 'rgba(8,12,34,0.95)', border: `3px dashed ${GRAU}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(frame, atTerm, 10), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: GRAU}}>?</div>
					</div>
				))}
			</div>
			<DokEbene color={GRAU} typ="ÖFFENTLICHER BEHÖRDENSTAND" icon="info" kennung="CHECK 20.12." w={LAYOUT.width} rotX={5} rotY={-4 + 4 * t} on={ease(frame, 2, 14)} dashed style={{left: LAYOUT.left, top: 640}}>
				{rows.map((r) => (
					<div key={r.k} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 8, padding: '10px 14px', borderRadius: 14, background: withAlpha(GRAU, 0.08 + 0.1 * ease(frame, r.at, 10)), border: `1.5px solid ${withAlpha(GRAU, 0.35)}`, opacity: ease(frame, r.at - 6, 10), translate: `${(1 - ease(frame, r.at - 6, 10)) * 30}px 0`}}>
						<P2Icon name={r.icon} size={36} color={GRAU} stroke={2.8} />
						<div style={{flex: 1}}>
							<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text}}>{r.k}</div>
							<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.62)}}>{r.v}</div>
						</div>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 0.5, color: GRAU, textAlign: 'right', whiteSpace: 'nowrap'}}>
							KEINE BESTÄTIGUNG
							<br />
							GEFUNDEN
						</span>
					</div>
				))}
			</DokEbene>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stamp * 1.6), scale: String(1.5 - 0.5 * stamp), rotate: `${-3 * stamp}deg`}}>
				<div style={{padding: '10px 26px', borderRadius: 16, border: `5px solid ${GRAU}`, background: 'rgba(14,16,30,0.94)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, letterSpacing: 1.5, color: COLORS.text, boxShadow: '0 16px 40px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{BEHOERDE.nichtGleich}</div>
			</div>
			<Sfx name="data.click" at={atStadt} volume={0.7} />
			<Sfx name="data.click" at={atPol} volume={0.7} />
			<Sfx name="stamp.factcheck" at={atHeisst + 4} volume={0.75} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Quellencheck über der Skyline → Kommentarfrage */

const F_START: WorldCam = {...MAIN_CAMS.weit, y: 110, pitch: 4};
const F_END: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 150);
	const q1 = cue(cues, 'q1', 230);
	const atSil = wordFrame(cues, 'Silvester', f1.from + 6) - 4;
	const at16 = wordFrame(cues, '16.', f1.from + 70) - 4;
	const atOffen = Math.min(f2.from + 4, wordFrame(cues, 'offen', f2.from + 20) - 4);
	const atUnt = wordFrame(cues, 'Unterschied', q1.from + 20) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	const kern = useSpring(f2.from - 4, 12, 160);
	const weg = interpolate(frame, [q1.from - 6, q1.from + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const frage = useSpring(Math.max(q1.from, atUnt - 10), 12, 160);
	const hi = [ease(frame, atSil, 10) * (1 - ease(frame, at16, 10)), ease(frame, at16, 10) * (1 - ease(frame, atOffen, 10)), ease(frame, atOffen, 10)];
	const blaetter = 1 - interpolate(frame, [f2.from - 6, f2.from + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const sheets = [
		{d: DATUM.silvester, c: F.lokal, at: atSil, x: 300, ry: 14},
		{d: DATUM.januar, c: F.bund, at: at16, x: 780, ry: -14},
	];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.88) 0%, rgba(4,8,24,0.62) 26%, rgba(4,8,24,0.36) 46%, rgba(4,8,24,0.4) 66%, rgba(4,8,24,0.86) 100%)'}} />
			<Lichtstaub t={frame + 900} n={18} opacity={0.6} />
			<SceneTag text="QUELLENCHECK" color={F.bund} icon="check" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 380, opacity: 1 - weg, translate: `0 ${-40 * weg}px`, display: 'flex', flexDirection: 'column', gap: 12}}>
				{EBENEN.map((e, i) => (
					<div key={e.id} style={{opacity: ease(frame, i * 5, 12), transform: `perspective(1400px) rotateX(${(1 - ease(frame, i * 5, 12)) * 50}deg) translateZ(${(i - 1) * -20 + 40 * hi[i]}px)`, transformOrigin: '50% 0%'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '13px 18px', borderRadius: 20, background: `linear-gradient(150deg, ${withAlpha(e.farbe, 0.18 + 0.14 * hi[i])}, rgba(8,12,34,0.92) 45%)`, border: `2.5px ${e.id === 'behoerde' ? 'dashed' : 'solid'} ${withAlpha(e.farbe, 0.6 + 0.4 * hi[i])}`, boxShadow: `0 16px 36px rgba(0,0,0,0.5), 0 0 ${30 * hi[i]}px ${withAlpha(e.farbe, 0.35)}`}}>
							<div style={{width: 52, height: 52, borderRadius: 14, background: e.farbe, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
								<P2Icon name={e.icon as P2IconName} size={32} color="#081024" stroke={2.8} />
							</div>
							<div style={{flex: 1}}>
								<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 1, color: e.farbe}}>{e.titel}</div>
								<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.2, color: COLORS.text}}>{e.satz}</div>
							</div>
						</div>
					</div>
				))}
			</div>
			{/* zwei Daten → zwei Absender */}
			{sheets.map((s, i) => {
				const on = einblenden(frame, s.at);
				return (
					<div key={s.d.kurz} style={{position: 'absolute', left: s.x - 120, top: 790, opacity: Math.min(1, on * 1.6) * blaetter * (1 - weg), translate: `0 ${(1 - on) * 40}px`}}>
						<DatumBlatt tag={s.d.tag} monat={s.d.monat} jahr={s.d.jahr} color={s.c} w={240} label={s.d.label} icon={i === 0 ? 'doc' : 'line'} rotY={s.ry + Math.sin(frame / 40) * 3} rotX={8} glow={0.3 + 0.5 * hi[i]} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, kern * 1.6) * (1 - weg), scale: String(0.85 + 0.15 * kern)}}>
				<Raum text="ANGEKÜNDIGT ≠" size={72} color="#FFFFFF" depth={9} glow={0.25} />
				<Raum text="ÖFFENTLICH BESTÄTIGT" size={66} color={Z.gold} side={Z.goldSeite} depth={9} glow={0.35} />
				<div style={{marginTop: 14}}>
					<Pill text={SCHLUSS.offen} color={GRAU} icon="info" size={26} dashed />
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, frage * 1.6), translate: `0 ${(1 - frage) * 40}px`, scale: String(0.88 + 0.12 * frage)}}>
				<Raum text={SCHLUSS.frage[0]} size={80} color="#FFFFFF" depth={9} glow={0.25} />
				<Raum text={SCHLUSS.frage[1]} size={82} color={Z.gold} side={Z.goldSeite} depth={12} glow={0.4} />
				<div style={{marginTop: 18, display: 'flex', gap: 12}}>
					<Pill text="LOKALER AUFRUF" color={F.lokal} icon="doc" size={24} />
					<Pill text="BUNDESINITIATIVE" color={F.bund} icon="line" size={24} />
				</div>
				<div style={{marginTop: 12}}>
					<Pill text="EURE MEINUNG IN DIE KOMMENTARE" color={F.bund} icon="chat" size={26} />
				</div>
			</div>
			<Sfx name="impact.subtle" at={f2.from - 2} volume={0.5} />
			<Sfx name="reveal.accent" at={Math.max(q1.from, atUnt - 8)} volume={0.7} />
		</AbsoluteFill>
	);
};

/** Kurze Einblendung ohne Hook (für Schleifen). */
const einblenden = (frame: number, at: number) => interpolate(frame, [at - 2, at + 12], [0, 1], {...clamp, easing: EASE_OUT});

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
