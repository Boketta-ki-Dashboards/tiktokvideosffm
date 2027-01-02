import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import statesData from '../../../data/maps/deutschland-bundeslaender.json';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {type BehoerdenEbene, BehoerdenEbenen, StatusChip} from '../../../formats/frankfurt-erklaert/visuals/BehoerdenEbenen';
import {DatenRaumHintergrund, type GeoOrigin, geoToWelt, landesPlatte, lichtSaeule, WeltObjekte} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {type BuehnePhase, ERWARTET_FARBE, ErwartungBilanzBuehne, RaumText, StatusPlakette} from '../../../formats/frankfurt-erklaert/visuals/ErwartungBilanz';
import {anzeigeWert, BILANZ_STATUS_FARBE, istOffen, type Messwert, OFFEN_TEXT, URHEBER_LABEL} from '../../../formats/frankfurt-erklaert/visuals/erwartung-bilanz';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {TagesKalender3D, type KalenderBlatt} from '../../../formats/frankfurt-erklaert/visuals/TagesKalender3D';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {TramSide} from '../../frankfurt-erklaert-20nov-oepnv/visuals/Transit';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {BILANZ_COVER_CAM, BILANZ_COVER_LAYOUT} from '../cover-layout';
import {AUFLAGEN, DATEN, ERGEBNIS, ERWARTUNG_SUMME, KENNZAHL_LABEL, LFV, NAHVERKEHR, OFFENE_FRAGEN, ONLINE, POLIZEI_VORAB, POSTEN, VERLAUF_POSTEN, VERSAMMLUNGEN, ZEITBEZUG} from '../data/bilanz';

/** Fassung 'heute' (Veröffentlichung am Versammlungstag) bzw. 'danach' (Bilanz-Fassung). */
const HEUTE = ZEITBEZUG === 'heute';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;
/** Episodenfarben: Blaugrau = Erwartung, Mint = tatsächliche Bilanz, Violett = behördliche Einschätzung, Amber = offen, Gold = Weihnachtslicht. Kein Alarmrot. */
const Z = {
	blue: '#9EC2F0',
	erw: ERWARTET_FARBE,
	violet: BILANZ_STATUS_FARBE['BEHÖRDLICHE EINSCHÄTZUNG'],
	mint: BILANZ_STATUS_FARBE['TATSÄCHLICHE BILANZ'],
	amber: BILANZ_STATUS_FARBE['NOCH OFFEN'],
	gold: '#FFC86A',
	panel: 'rgba(8,12,32,0.93)',
} as const;
const STEEL_SIDE = '#26386A';
const GOLD_SIDE = '#6E5410';

/* ------------------------------------------------------------------ Bausteine */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const Illu: React.FC<{text?: string; top: number; left?: number; opacity?: number}> = ({text = 'ILLUSTRATION · STILISIERT', top, left = LAYOUT.left, opacity = 1}) => (
	<div style={{position: 'absolute', left, top, opacity, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>{text}</div>
);

/** Behörden-Ebenen sind redaktionelle Grafik – keine nachgebauten amtlichen Dokumente, keine Logos (Auftrag). */
const SYMBOL_TEXT = 'SYMBOLISCHE DARSTELLUNG · KEINE AMTLICHEN DOKUMENTE';

const Panel: React.FC<{children: React.ReactNode; color?: string; style?: React.CSSProperties; dashed?: boolean}> = ({children, color = Z.blue, style, dashed}) => (
	<div style={{padding: '12px 18px', borderRadius: 20, background: Z.panel, border: `2.5px ${dashed ? 'dashed' : 'solid'} ${withAlpha(color, 0.75)}`, boxShadow: '0 18px 44px rgba(0,0,0,0.5)', ...style}}>{children}</div>
);

const Shade: React.FC<{top?: number; bottom?: number; mid?: number}> = ({top = 0.8, bottom = 0.86, mid = 0.2}) => (
	<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${top}) 0%, rgba(4,8,24,${mid + 0.2}) 22%, rgba(4,8,24,${mid}) 45%, rgba(4,8,24,${mid + 0.15}) 64%, rgba(4,8,24,${bottom}) 100%)`}} />
);

/** Messwert als Zeile (Wert + Urheber + Status) – offen = „NOCH NICHT VERÖFFENTLICHT“ (nie 0). */
const MesswertZeile: React.FC<{label: string; werte: Messwert[]; size?: number}> = ({label, werte, size = 30}) => (
	<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1.4, color: COLORS.textMuted}}>{label}</span>
		{(werte.length ? werte : [{art: 'offen'} as Messwert]).map((w, i) =>
			w.art === 'offen' ? (
				<span key={i} style={{alignSelf: 'flex-start', padding: '4px 12px', borderRadius: 10, border: `2px dashed ${Z.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.7, color: Z.amber}}>
					{OFFEN_TEXT}
				</span>
			) : (
				<div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, color: COLORS.text}}>{anzeigeWert(w)}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size * 0.62, color: Z.mint}}>{URHEBER_LABEL[w.urheber]}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: size * 0.58, color: COLORS.textMuted}}>{w.status === 'VORLÄUFIGER STAND' ? 'vorläufig' : ''}</span>
				</div>
			),
		)}
	</div>
);

/* ------------------------------------------------------------------ Kalender */

/** 'heute': dasselbe Datum, das Blatt dreht von „HEUTE · AB 14 UHR“ auf „BILANZ: NOCH OFFEN“ · 'danach': 12. → 13. Dezember. */
const BLAETTER: KalenderBlatt[] = HEUTE
	? [
			{tag: '12', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SAMSTAG', zeile: 'HEUTE · AB 14 UHR', akzent: '#3E5BC8'},
			{tag: '12', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SAMSTAG', zeile: 'BILANZ: NOCH OFFEN', akzent: '#D9A23A'},
		]
	: [
			{tag: '12', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SAMSTAG', zeile: 'DEMONSTRATIONEN', akzent: '#3E5BC8'},
			{tag: '13', monat: 'DEZEMBER', jahr: '2026', wochentag: 'SONNTAG', zeile: 'DIE BILANZ', akzent: '#D9A23A'},
		];

/* ------------------------------------------------------------------ Titelbild */

/** Miniatur Erwartung ⇄ Bilanz fürs Titelbild (gleiche Skala; offene Werte gestrichelt mit „?“, nie 0). */
const CoverMini: React.FC<{top: number; height: number}> = ({top, height}) => {
	const frame = useCurrentFrame();
	const max = Math.max(...POSTEN.map((p) => p.erwartet.wert), ...POSTEN.flatMap((p) => p.tatsaechlich.map((w) => (w.art === 'zahl' ? w.wert : w.art === 'spanne' ? w.bis : 0))));
	const H = height - 70;
	const bar = (x: number, v: number | null, ghost: boolean, color: string, key: string) => {
		const h = v === null ? H * 0.5 : (v / max) * H;
		return (
			<rect key={key} x={x} y={top + 20 + H - h} width={34} height={h} rx={5} fill={ghost ? withAlpha(color, 0.14) : v === null ? 'none' : withAlpha(color, 0.85)} stroke={color} strokeWidth={3} strokeDasharray={ghost || v === null ? '8 6' : undefined} strokeDashoffset={-frame * 0.6} />
		);
	};
	const x0 = 590;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			{POSTEN.map((p, i) => {
				const tw = p.tatsaechlich.find((w) => w.art === 'zahl');
				const v = tw && tw.art === 'zahl' ? tw.wert : null;
				const bx = x0 + i * 130;
				return (
					<g key={p.id}>
						{bar(bx, p.erwartet.wert, true, Z.erw, `e${i}`)}
						{bar(bx + 44, v, false, v === null ? Z.amber : Z.mint, `t${i}`)}
						{v === null ? (
							<text x={bx + 61} y={top + 20 + H - H * 0.25 + 12} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={34} fill={Z.amber}>
								?
							</text>
						) : null}
						<text x={bx + 39} y={top + 20 + H + 34} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={20} fill={COLORS.text} stroke="#050817" strokeWidth={5} paintOrder="stroke">
							{`VERS. ${i + 1}`}
						</text>
					</g>
				);
			})}
			<line x1={x0 - 14} y1={top + 20 + H} x2={x0 + 2 * 130 - 8} y2={top + 20 + H} stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={2} />
		</svg>
	);
};

/**
 * Titelbild (Fassung 'heute': „GEN Z HEUTE: WAS ERWARTEN DIE BEHÖRDEN?“) – Main-Skyline am Winterabend (Main-Altstadt-Welt), Datum „12. DEZEMBER · FRANKFURT“,
 * 3D-Kalenderblatt + Miniatur Erwartung ⇄ Bilanz (gleiche Skala), Quellenkarte. Keine Menschenmenge, keine Ausschreitungsbilder.
 */
export const BilanzCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean; cam?: WorldCam}> = ({morph = 0, thumbnail = false, meta = 1, stage = true, cam = BILANZ_COVER_CAM}) => {
	const frame = useCurrentFrame();
	const L = BILANZ_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <MainWelt camera={cam} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.55 * text}) 0%, rgba(4,8,24,${0.4 * text}) 15%, rgba(4,8,24,${0.78 * text}) 24%, rgba(4,8,24,${0.74 * text}) 44%, rgba(4,8,24,${0.42 * text}) 48%, rgba(4,8,24,${0.3 * text}) 58%, rgba(4,8,24,${0.5 * text}) 66%, rgba(4,8,24,${0.35 * text}) 76%, rgba(4,8,24,${0.7 * text}) 92%, rgba(4,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.kickerTop, height: L.kickerBottom - L.kickerTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={`${COVER.kicker}:`} size={L.kickerSize} color={YELLOW} side={GOLD_SIDE} depth={9} glow={0.35} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={COVER.big[0]} size={L.heroSize} color="#FFFFFF" side={STEEL_SIDE} depth={12} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.line3Top + bob, height: L.line3Bottom - L.line3Top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<RaumText text={COVER.big[1]} size={L.line3Size} color={Z.blue} side={STEEL_SIDE} depth={10} glow={0.3} />
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.dateTop, height: L.dateBottom - L.dateTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 32, background: 'rgba(6,12,28,0.94)', border: `3px solid ${Z.blue}`}}>
						<P2Icon name="clock" size={32} color={Z.blue} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.datum}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: 150, top: L.viewTop + 6, width: 560, height: 640, transformOrigin: '0 0', scale: '0.34'}}>
					<TagesKalender3D blaetter={BLAETTER} blatt={0} rotX={10} rotY={18} />
				</div>
				<CoverMini top={L.viewTop} height={L.viewBottom - L.viewTop} />
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.sourceTop + bob * 0.5, height: L.sourceBottom - L.sourceTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 20, background: 'rgba(10,14,34,0.95)', border: `3px solid ${Z.mint}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)'}}>
						<P2Icon name="doc" size={44} color={Z.mint} stroke={2.6} />
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.quelle.top}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: Z.mint, whiteSpace: 'nowrap'}}>{COVER.quelle.sub}</span>
						</div>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${Z.blue}`}}>
							<P2Icon name="info" size={28} color={Z.blue} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → Flug über den Main, Tageskalender (Blatt dreht am Wort „offen“) */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 40);
	const a2 = cue(cues, 'a2', 120);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atKal = morphAt + 8;
	const atErw = Math.max(atKal + 20, wordFrame(cues, HEUTE ? 'erwarten' : 'Erwartungen', a2.from + 30) - 6);
	const atFlip = Math.max(atErw + 10, wordFrame(cues, HEUTE ? 'offen' : 'tatsächlich', a2.from + 70) - 8);
	const cam: WorldCam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: BILANZ_COVER_CAM},
			{frame: morphAt, cam: {...BILANZ_COVER_CAM, x: 790}},
			{frame: morphAt + 70, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 12, cam: MAIN_CAMS.anflug},
		],
		EASE_IN_OUT,
	);
	const kalOn = useSpring(atKal, 14, 150);
	const blatt = interpolate(frame, [atFlip, atFlip + 20], [0, 1], clamp);
	const headOn = useSpring(atErw, 13, 170);
	const after = frame >= morphAt + 6;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const kalRot = interpolate(frame, [atKal, durationInFrames], [-22, -10], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim}}>
				<Shade top={0.78} mid={0.12} bottom={0.8} />
			</AbsoluteFill>
			{frame < morphAt + 14 ? <BilanzCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<SceneTag text={HEUTE ? '1 · HEUTE IN FRANKFURT' : '1 · GESTERN IN FRANKFURT'} color={Z.blue} icon="clock" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: Math.min(1, headOn * 1.6), translate: `0 ${(1 - headOn) * 40}px`}}>
						<RaumText text={HEUTE ? 'WAS ERWARTEN' : 'WAS WURDE AUS DEN'} size={HEUTE ? 70 : 54} color="#FFFFFF" side={STEEL_SIDE} depth={7} />
						<RaumText text={HEUTE ? 'DIE BEHÖRDEN?' : 'ERWARTUNGEN?'} size={HEUTE ? 96 : 104} color={YELLOW} side={GOLD_SIDE} depth={12} glow={0.4} />
					</div>
					<div style={{position: 'absolute', left: 540 - 280, top: 640, width: 560, height: 640, opacity: Math.min(1, kalOn * 1.5), translate: `0 ${(1 - kalOn) * 120}px`, scale: String(0.84)}}>
						<TagesKalender3D blaetter={BLAETTER} blatt={blatt} rotX={14} rotY={kalRot} on={kalOn} />
					</div>
					<Illu top={1270} left={LAYOUT.left} opacity={kalOn} />
				</>
			) : null}
			<Sfx name="whoosh" variant="short" at={morphAt + 6} />
			<Sfx name="news" variant="page" at={atFlip + 4} />
			<Sfx name="news" variant="headline" at={atErw} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Erwartungen (Daten-Raum, zwei Plattformen) */

const STAGE_CAMS = {
	hoch: {x: 0, y: 230, z: -330, pitch: 30, yaw: 0, f: 1000, cy: 760} as WorldCam,
	links: {x: -70, y: 95, z: -170, pitch: 15, yaw: 8, f: 1050, cy: 760} as WorldCam,
	rechts: {x: 80, y: 95, z: -170, pitch: 15, yaw: -8, f: 1050, cy: 760} as WorldCam,
	front: {x: 0, y: 120, z: -270, pitch: 14, yaw: 0, f: 1000, cy: 800} as WorldCam,
	seite: {x: -170, y: 110, z: -230, pitch: 12, yaw: 26, f: 1000, cy: 800} as WorldCam,
	frontNah: {x: 0, y: 100, z: -250, pitch: 10, yaw: 0, f: 1000, cy: 840} as WorldCam,
};

const SummenKarte: React.FC<{on: number}> = ({on}) => (
	<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 30}px`}}>
		<div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
			<RaumText text={String(ERWARTUNG_SUMME.wert)} size={128} color={Z.erw} side="#2A3566" depth={12} glow={0.3} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1.02, color: COLORS.text}}>
				ERWARTETE
				<br />
				TEILNEHMENDE
			</span>
		</div>
		<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
			<StatusChip status="ERWARTUNG" size={20} />
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{ERWARTUNG_SUMME.hinweis}</span>
		</div>
	</div>
);

export const ErwartungScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 70);
	const b3 = cue(cues, 'b3', 200);
	const atZwei = Math.max(2, wordFrame(cues, 'zwei', b1.from + 24) - 6);
	const atF = Math.max(atZwei + 14, wordFrame(cues, 'fünfhundert', b2.from + 24) - 4);
	const atD = Math.max(atF + 20, wordFrame(cues, 'dreihundert', b2.from + 70) - 4);
	const atZ = Math.max(atD + 20, wordFrame(cues, 'achthundert', b3.from + 14) - 4);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: STAGE_CAMS.hoch},
			{frame: atF - 6, cam: STAGE_CAMS.links},
			{frame: atF + 26, cam: STAGE_CAMS.links},
			{frame: atD + 4, cam: STAGE_CAMS.rechts},
			{frame: atD + 26, cam: STAGE_CAMS.rechts},
			{frame: atZ + 8, cam: STAGE_CAMS.front},
			{frame: durationInFrames + 10, cam: {...STAGE_CAMS.front, z: -285, y: 126}},
		],
		EASE_IN_OUT,
	);
	const sp = (at: number, d = 16) => interpolate(frame, [at, at + d], [0, 1], {...clamp, easing: EASE_OUT});
	const phase: BuehnePhase = {
		rise: [sp(atZwei - 2, 18), sp(atZwei + 6, 18)],
		figuren: [sp(atF, 22), sp(atD, 22)],
		saeulen: 0,
		tatsaechlich: [0, 0],
		caption: sp(atZwei + 10),
		erwartetLabel: [sp(atF + 6), sp(atD + 6)],
		fokus: frame < atD - 4 && frame > atF - 8 ? 0 : frame >= atD - 4 && frame < atZ ? 1 : null,
	};
	const sum = useSpring(atZ, 13, 170);
	const amt = useSpring(2, 14, 160);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ErwartungBilanzBuehne posten={POSTEN} camera={cam} phase={phase} t={frame} />
			<Shade top={0.74} mid={0} bottom={0.55} />
			<SceneTag text="2 · DIE ERWARTUNGEN" color={Z.erw} icon="users" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 372, display: 'flex', justifyContent: 'center', opacity: Math.min(1, amt * 1.6) * (1 - sum), translate: `0 ${(1 - amt) * -20}px`}}>
				<Panel color={Z.erw} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px'}}>
					<P2Icon name="doc" size={40} color={Z.erw} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>ORDNUNGSAMT FRANKFURT</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, color: Z.erw, whiteSpace: 'nowrap'}}>2 Versammlungen angemeldet · Mitteilung vom 10.12.</span>
					</div>
				</Panel>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 380}}>
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<SummenKarte on={sum} />
				</div>
			</div>
			<Sfx name="data" variant="rise" at={atZwei} />
			{/* Kennzahlen 500/300 leicht unter der Akzent-Schwelle (Audio-QA: ≤ 16 Akzente je 70 s), 800 bleibt der Akzent */}
			<Sfx name="data" variant="number" at={atF + 4} volume={0.85} />
			<Sfx name="data" variant="number" at={atD + 4} volume={0.85} />
			<Sfx name="impact" variant="statistic" at={atZ + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Behörden-Ebenen (eine Datenquelle für Szene 3 und 5) */

const HESSEN_RING = ((statesData as unknown as {states: {iso: string; rings: [number, number][][]}[]}).states.find((s) => s.iso === 'DE-HE')?.rings[0] ?? []) as [number, number][];
const HESSEN_ORIGIN: GeoOrigin = {lon: 9.0, lat: 50.55, k: 3.2};
const FRANKFURT_LL: [number, number] = [8.6821, 50.1109];
const HESSEN_CAMS = {
	weit: {x: 0, y: 820, z: -1150, pitch: 30, yaw: 0, f: 1000, cy: 1180} as WorldCam,
	nah: {x: -60, y: 520, z: -900, pitch: 26, yaw: 4, f: 1000, cy: 1300} as WorldCam,
	tief: {x: -90, y: 420, z: -860, pitch: 18, yaw: 6, f: 1000, cy: 1420} as WorldCam,
};

const HessenWelt: React.FC<{cam: WorldCam; rise: number; pin: number; t: number}> = ({cam, rise, pin, t}) => {
	const objs = [];
	const slab = landesPlatte(cam, {key: 'he', ring: HESSEN_RING, origin: HESSEN_ORIGIN, h: 18, rise, top: '#1C2E66', side: '#0F1A44', edge: '#9EC2F0', glow: 0.8});
	if (slab) objs.push(slab);
	const [fx, fz] = geoToWelt(HESSEN_ORIGIN, FRANKFURT_LL[0], FRANKFURT_LL[1]);
	const ls = lichtSaeule(cam, {key: 'ffm', x: fx, z: fz, r: 10, h: 160 * pin, color: Z.violet, o: 0.7 * pin});
	if (ls) objs.push(ls);
	const p = projectWorld(cam, [fx, 18 * rise, fz]);
	const p2 = projectWorld(cam, [fx, 18 * rise + 160 * pin, fz]);
	return (
		<>
			<DatenRaumHintergrund camera={cam} t={t} tone="petrol" />
			<WeltObjekte objs={objs} />
			{p && pin > 0.01 ? (
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
					<circle cx={p.x} cy={p.y} r={10 + 4 * Math.sin(t / 8)} fill={withAlpha(Z.violet, 0.35 * pin)} />
					<circle cx={p.x} cy={p.y} r={6} fill="#FFFFFF" opacity={pin} />
				</svg>
			) : null}
			{p2 && pin > 0.01 && p2.y < 1250 ? (
				// Ortsmarke nur oberhalb des Untertitel-Bands (y ≥ 1250 würde sie verdeckt) – weich ausblenden
				<div style={{position: 'absolute', left: p2.x, top: p2.y, translate: '-50% -100%', opacity: pin * interpolate(p2.y, [1160, 1250], [1, 0], clamp), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>FRANKFURT</div>
			) : null}
		</>
	);
};

const LfvZitat: React.FC<{on: number; hi: number}> = ({on, hi}) => (
	<div style={{marginTop: 4, padding: '14px 18px', borderRadius: 18, background: withAlpha(Z.violet, 0.12), border: `2px solid ${withAlpha(Z.violet, 0.6)}`, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 24}px`}}>
		<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, lineHeight: 1.12, color: COLORS.text}}>
			{LFV.zitat[0]} {LFV.zitat[1]}
			<br />
			<span style={{color: YELLOW, textShadow: `0 0 ${18 * hi}px ${withAlpha(YELLOW, 0.5)}`}}>
				{LFV.zitat[2]} {LFV.zitat[3]}
			</span>
		</div>
		<div style={{marginTop: 8, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: Z.violet}}>Mitteilung der Behörde laut hessenschau</div>
	</div>
);

const ebenenDaten = (o: {zitat?: React.ReactNode; polizei?: React.ReactNode}): BehoerdenEbene[] => [
	{id: 'amt', titel: 'ORDNUNGSAMT', unterzeile: 'Versammlungsbehörde Frankfurt', symbol: 'amt', status: 'ERWARTUNG', zeilen: [`2 Versammlungen · ${VERSAMMLUNGEN[0].erwartet.wert} + ${VERSAMMLUNGEN[1].erwartet.wert} erwartet`, 'Auflagen für Versammlung 2']},
	{id: 'lfv', titel: LFV.behoerde, unterzeile: `${LFV.wochentag}, ${LFV.datum} · vor den Demos`, symbol: 'bewertung', status: LFV.status, zeilen: ['Warnung vor möglicher extremistischer Einflussnahme'], inhalt: o.zitat},
	{id: 'polizei', titel: 'POLIZEI FRANKFURT', unterzeile: 'Polizeipräsidium', symbol: 'polizei', status: ERGEBNIS.status === 'NOCH OFFEN' ? 'BESTÄTIGTE PLANUNG' : ERGEBNIS.status, inhalt: o.polizei},
	{id: 'verkehr', titel: 'BUS & BAHN', unterzeile: 'Aktion der Stadt · RMV / traffiQ', symbol: 'bahn', status: 'BESTÄTIGTE PLANUNG', zeilen: [`${NAHVERKEHR.tage.join(' + ')} kostenlos`, NAHVERKEHR.bereich]},
];

/* ------------------------------------------------------------------ Szene 3: Verfassungsschutz */

export const LfvScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 110);
	const c3 = cue(cues, 'c3', 250);
	const atVS = Math.max(6, wordFrame(cues, 'Verfassungsschutz', c1.from + 30) - 10);
	const atZitat = Math.max(atVS + 20, wordFrame(cues, 'linksextremistischen', c2.from + 40) - 8);
	const atBereich = Math.max(atZitat + 10, wordFrame(cues, 'dreistelligen', c2.from + 80) - 4);
	const atEin = Math.max(atBereich + 10, wordFrame(cues, 'Einschätzung', c3.from + 10) - 4);
	const atTeil = Math.max(atEin + 8, wordFrame(cues, 'Teilnehmerzahl', c3.from + 50) - 6);
	const atStraf = Math.max(atTeil + 8, wordFrame(cues, 'Straftaten', c3.from + 80) - 10);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: HESSEN_CAMS.weit},
			{frame: atVS + 30, cam: HESSEN_CAMS.nah},
			{frame: durationInFrames + 10, cam: HESSEN_CAMS.tief},
		],
		EASE_IN_OUT,
	);
	const rise = interpolate(frame, [0, 20], [0.35, 1], {...clamp, easing: EASE_OUT});
	const pin = interpolate(frame, [atVS - 4, atVS + 16], [0, 1], clamp);
	const fokus = interpolate(frame, [atVS - 10, atVS + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const zitat = interpolate(frame, [atZitat, atZitat + 14], [0, 1], {...clamp, easing: EASE_OUT});
	const hi = interpolate(frame, [atBereich, atBereich + 10], [0, 1], clamp);
	const ebenen = ebenenDaten({zitat: <LfvZitat on={zitat} hi={hi} />});
	const keine: [string, number][] = [
		[LFV.keine[0], atTeil],
		[LFV.keine[1], atStraf],
		[LFV.keine[2], atStraf + 12],
	];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<HessenWelt cam={cam} rise={rise} pin={pin} t={frame} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.8) 0%, rgba(4,8,24,0.2) 20%, rgba(4,8,24,0) 50%, rgba(4,8,24,0.55) 100%)'}} />
			<BehoerdenEbenen ebenen={ebenen} fokus={fokus} rotY={-10} rotX={4} mitteY={0.4} />
			<SceneTag text="3 · VERFASSUNGSSCHUTZ" color={Z.violet} icon="info" />
			<In at={atEin} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1112, display: 'flex', justifyContent: 'center'}}>
				<StatusChip status="BEHÖRDLICHE EINSCHÄTZUNG" size={22} />
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1160, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10}}>
				{keine.map(([txt, at]) => (
					<In key={txt} at={at} dy={16} style={{position: 'relative'}}>
						<Panel color={COLORS.textMuted} style={{padding: '6px 14px', borderRadius: 14}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: COLORS.text, whiteSpace: 'nowrap'}}>≠ {txt}</span>
						</Panel>
					</In>
				))}
			</div>
			<Illu text={SYMBOL_TEXT} top={1066} />
			{/* kein zusätzlicher Marker-Klick 0,2 s nach den Dokumentenebenen (Häufung, Audio-QA) */}
			<Sfx name="paper" variant="move" at={atVS} />
			<Sfx name="news" variant="document" at={atZitat + 2} />
			<Sfx name="data" variant="counter" at={atTeil + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Tatsächlicher Verlauf (Erwartung ⇄ Bilanz) */

export const VerlaufScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', 150);
	const d3 = cue(cues, 'd3', 300);
	const atSaeulen = Math.max(4, d1.from + 6);
	const atT1 = Math.max(atSaeulen + 24, wordFrame(cues, 'tatsächlich', d1.from + 40) - 4);
	const atT2 = Math.max(atT1 + 30, d2.from + 10);
	const atVerlauf = Math.max(atT2 + 30, d3.from + 4);
	const atOnline = Math.max(atT1 + 20, wordFrame(cues, 'Online', d2.from + 4) - 4);
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: STAGE_CAMS.front},
			{frame: atSaeulen + 30, cam: STAGE_CAMS.seite},
			{frame: atT2 + 20, cam: {...STAGE_CAMS.seite, x: -120, yaw: 18}},
			{frame: atVerlauf, cam: STAGE_CAMS.frontNah},
			{frame: durationInFrames + 10, cam: {...STAGE_CAMS.frontNah, z: -262}},
		],
		EASE_IN_OUT,
	);
	const sp = (at: number, d = 18) => interpolate(frame, [at, at + d], [0, 1], {...clamp, easing: EASE_OUT});
	const n = VERLAUF_POSTEN.length;
	const tAt = (i: number) => (i === 0 ? atT1 : atT2);
	const phase: BuehnePhase = {
		rise: VERLAUF_POSTEN.map(() => 1),
		figuren: VERLAUF_POSTEN.map(() => 1),
		saeulen: sp(atSaeulen, 26),
		tatsaechlich: VERLAUF_POSTEN.map((_, i) => sp(tAt(i), 26)),
		caption: 1,
		erwartetLabel: VERLAUF_POSTEN.map(() => 1),
		tatsLabel: VERLAUF_POSTEN.map((_, i) => sp(tAt(i) + 16)),
		diff: sp(atVerlauf + 10),
		skala: sp(atSaeulen + 10),
		fokus: n < 2 ? null : frame < atT2 - 6 ? 0 : frame < atVerlauf ? 1 : null,
	};
	const verlauf = ERGEBNIS.verlauf;
	const head = useSpring(2, 14, 160);
	const head2 = useSpring(atT1 - 6, 14, 160);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<ErwartungBilanzBuehne posten={VERLAUF_POSTEN} camera={cam} phase={phase} t={frame} />
			<Shade top={0.74} mid={0} bottom={0.5} />
			<SceneTag text={HEUTE ? '4 · NOCH OFFEN' : '4 · DER VERLAUF'} color={HEUTE ? Z.amber : Z.mint} icon="users" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 372, display: 'flex', justifyContent: 'center', gap: 14}}>
				<div style={{opacity: Math.min(1, head * 1.6), translate: `0 ${(1 - head) * -16}px`}}>
					<Panel color={Z.erw} style={{padding: '8px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: Z.erw, whiteSpace: 'nowrap'}}>{HEUTE ? 'ERWARTET' : 'VORHER ERWARTET'}</span>
					</Panel>
				</div>
				<div style={{opacity: Math.min(1, head2 * 1.6), translate: `0 ${(1 - head2) * -16}px`}}>
					<Panel color={ERGEBNIS.status === 'NOCH OFFEN' ? Z.amber : Z.mint} dashed={ERGEBNIS.status === 'NOCH OFFEN'} style={{padding: '8px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: ERGEBNIS.status === 'NOCH OFFEN' ? Z.amber : Z.mint, whiteSpace: 'nowrap'}}>TATSÄCHLICH LAUT QUELLE</span>
					</Panel>
				</div>
			</div>
			<In at={atVerlauf} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1150, display: 'flex', justifyContent: 'center'}}>
				{verlauf ? (
					<Panel color={Z.mint} style={{maxWidth: LAYOUT.width, padding: '10px 18px'}}>
						<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
							<StatusChip status={ERGEBNIS.status} size={18} />
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.25, color: COLORS.text}}>{verlauf.text}</span>
						</div>
					</Panel>
				) : (
					<Panel color={Z.amber} dashed style={{padding: '8px 16px'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.amber, whiteSpace: 'nowrap'}}>{HEUTE ? 'ZAHLEN DER POLIZEI' : 'VERLAUF'}: {OFFEN_TEXT}</span>
					</Panel>
				)}
			</In>
			{HEUTE ? (
				<In at={atOnline} dy={24} out={interpolate(frame, [atVerlauf - 6, atVerlauf + 4], [1, 0], clamp)} style={{left: LAYOUT.left, width: LAYOUT.width, top: 440, display: 'flex', justifyContent: 'center'}}>
					<Panel color={Z.erw} style={{padding: '8px 16px'}}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{ONLINE.text}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{ONLINE.bezug} · <span style={{color: Z.amber, fontWeight: 900}}>{ONLINE.hinweis}</span></span>
						</div>
					</Panel>
				</In>
			) : null}
			<Sfx name="whoosh" variant="sweep" at={atSaeulen + 8} />
			<Sfx name="data" variant="compare" at={atT1 + 6} volume={0.8} />
			<Sfx name="data" variant="number" at={HEUTE ? atOnline + 4 : atT2 + 8} volume={0.85} />
			<Sfx name="reveal" variant="accent" at={atVerlauf + 6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Polizeibilanz + Auflagen */

const KennzahlModul: React.FC<{label: string; wert: Messwert; on: number}> = ({label, wert, on}) => (
	<div style={{flex: '1 1 46%', minWidth: 0, padding: '10px 14px', borderRadius: 16, background: 'rgba(8,14,36,0.75)', border: `2px ${istOffen(wert) ? 'dashed' : 'solid'} ${withAlpha(istOffen(wert) ? Z.amber : Z.mint, 0.7)}`, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 18}px`}}>
		<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: istOffen(wert) ? 22 : 46, lineHeight: 1.05, color: istOffen(wert) ? Z.amber : COLORS.text}}>{istOffen(wert) ? OFFEN_TEXT : anzeigeWert(wert)}</div>
		<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, letterSpacing: 1, color: COLORS.textMuted}}>{label}</div>
	</div>
);

const PolizeiInhalt: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const zahlen = ERGEBNIS.polizei;
	if (!zahlen.length)
		return (
			<div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 28, color: '#E6ECFF'}}>{HEUTE ? 'Angekündigt: bis in den späten Abend mit zahlreichen Einsatzkräften vor Ort · keine Zahl genannt' : `Vorab: ${POLIZEI_VORAB.grosseinsatzText}, keine Zahl der Einsatzkräfte genannt`}</span>
				<KennzahlModul label="POLIZEIBILANZ" wert={{art: 'offen'}} on={interpolate(frame, [at, at + 14], [0, 1], clamp)} />
			</div>
		);
	return (
		<div style={{display: 'flex', flexWrap: 'wrap', gap: 10}}>
			{zahlen.slice(0, 6).map((z, i) => (
				<KennzahlModul key={z.id} label={KENNZAHL_LABEL[z.id]} wert={z.wert} on={interpolate(frame, [at + i * 6, at + i * 6 + 14], [0, 1], clamp)} />
			))}
		</div>
	);
};

const AuflagenKarte: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const v2 = VERSAMMLUNGEN[1];
	return (
		<Panel color={Z.blue} style={{padding: '12px 16px', width: LAYOUT.width}}>
			<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: Z.blue, whiteSpace: 'nowrap'}}>
					AUFLAGEN · NUR {v2.label} ({v2.start.replace('START ', '')})
				</span>
			</div>
			<div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8}}>
				{AUFLAGEN.map((a, i) => {
					const on = interpolate(frame, [at + i * 4, at + i * 4 + 10], [0, 1], clamp);
					return (
						<span key={a.id} style={{opacity: on, translate: `0 ${(1 - on) * 10}px`, padding: '5px 12px', borderRadius: 12, background: 'rgba(158,194,240,0.12)', border: `2px solid ${withAlpha(Z.blue, 0.6)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: COLORS.text, whiteSpace: 'nowrap'}}>
							{a.text}
						</span>
					);
				})}
			</div>
			<div style={{marginTop: 8, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.textMuted}}>VERSTÖSSE:</span>
				{istOffen(ERGEBNIS.auflagenVerstoesse) ? (
					<span style={{padding: '3px 10px', borderRadius: 10, border: `2px dashed ${Z.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, color: Z.amber}}>{OFFEN_TEXT}</span>
				) : (
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: COLORS.text}}>{anzeigeWert(ERGEBNIS.auflagenVerstoesse)}</span>
				)}
			</div>
		</Panel>
	);
};

export const PolizeiScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 160);
	const atBilanz = Math.max(10, e1.from + 14);
	const atAuflagen = Math.max(atBilanz + 30, wordFrame(cues, 'Auflagen', e2.from + 10) - 6);
	const fokus = interpolate(frame, [0, 22], [1, 2], {...clamp, easing: EASE_IN_OUT});
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: HESSEN_CAMS.tief}, {frame: durationInFrames + 10, cam: {...HESSEN_CAMS.tief, x: -40, z: -820, yaw: 2}}], EASE_IN_OUT);
	const ebenen = ebenenDaten({polizei: <PolizeiInhalt at={atBilanz} />});
	const shift = interpolate(frame, [atAuflagen - 4, atAuflagen + 14], [0, -120], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<HessenWelt cam={cam} rise={1} pin={1} t={frame + 400} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.3) 20%, rgba(4,8,24,0.1) 50%, rgba(4,8,24,0.65) 100%)'}} />
			<div style={{position: 'absolute', inset: 0, translate: `0 ${shift}px`}}>
				<BehoerdenEbenen ebenen={ebenen} fokus={fokus} rotY={-10} rotX={4} mitteY={0.4} />
				<Illu text={SYMBOL_TEXT} top={1066} />
			</div>
			<SceneTag text={HEUTE ? '5 · POLIZEI & AUFLAGEN' : '5 · POLIZEIBILANZ'} color={HEUTE ? Z.blue : Z.mint} icon="shield" />
			<In at={atAuflagen} dy={40} style={{left: LAYOUT.left, top: 1010}}>
				<AuflagenKarte at={atAuflagen + 6} />
			</In>
			<Sfx name="whoosh" variant="short" at={4} />
			<Sfx name="news" variant="document" at={atBilanz + 2} />
			<Sfx name="data" variant="click" at={atAuflagen + 4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Weihnachtsgeschäft + kostenloser Nahverkehr */

export const StadtScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 90);
	const atVerkehr = Math.max(8, wordFrame(cues, 'Polizei', f1.from + 30) - 6);
	const atBus = Math.max(atVerkehr + 14, wordFrame(cues, 'Bus', f2.from + 4) - 6);
	const atNaechst = Math.max(atBus + 16, wordFrame(cues, 'nächsten', f2.from + 4) - 4);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...MAIN_CAMS.markt, x: 110, y: 22}}, {frame: durationInFrames + 10, cam: MAIN_CAMS.marktNah}], EASE_IN_OUT);
	const tram = useSpring(atBus, 14, 150);
	const tag = (t: string, done: boolean, at: number) => (
		<In at={at} dy={14} style={{position: 'relative'}}>
			<span style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 14, background: done ? withAlpha(Z.mint, 0.16) : withAlpha(Z.gold, 0.16), border: `2.5px solid ${done ? Z.mint : Z.gold}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>
				{t}
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, color: done ? Z.mint : Z.gold}}>{done ? (HEUTE ? 'HEUTE' : 'GESTERN') : 'NÄCHSTER SAMSTAG'}</span>
			</span>
		</In>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 300} />
			<Shade top={0.78} mid={0.05} bottom={0.7} />
			<SceneTag text="6 · WEIHNACHTSGESCHÄFT" color={Z.gold} icon="clock" />
			<In at={2} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 380, display: 'flex', justifyContent: 'center'}}>
				<Panel color={Z.gold} style={{padding: '8px 16px'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>WEIHNACHTSMARKT · WEIHNACHTSGESCHÄFT</span>
				</Panel>
			</In>
			{HEUTE ? (
				<In at={atVerkehr} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 462, display: 'flex', justifyContent: 'center'}}>
					<Panel color={Z.blue} style={{padding: '8px 16px'}}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>GANZTÄGIG ERHEBLICHE VERKEHRSEINSCHRÄNKUNGEN</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 21, color: Z.blue, whiteSpace: 'nowrap'}}>laut Polizei · Rat: öffentliche Verkehrsmittel nutzen</span>
						</div>
					</Panel>
				</In>
			) : null}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: HEUTE ? 578 : 470, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
				<div style={{opacity: Math.min(1, tram * 1.6), translate: `0 ${(1 - tram) * 30}px`}}>
					<Panel color={Z.gold} style={{padding: '14px 18px 10px', overflow: 'hidden', width: 600}}>
						<div style={{translate: `${(1 - tram) * 260}px 0`}}>
							<TramSide width={560} line="11" />
						</div>
						<div style={{height: 5, marginTop: 2, borderRadius: 3, background: `repeating-linear-gradient(90deg, ${withAlpha('#C9D2E4', 0.8)} 0 22px, ${withAlpha('#C9D2E4', 0.25)} 22px 30px)`}} />
					</Panel>
				</div>
				<In at={atBus + 6} dy={16} style={{position: 'relative'}}>
					<RaumText text="BUS & BAHN KOSTENLOS" size={58} color={Z.gold} side={GOLD_SIDE} depth={9} glow={0.35} />
				</In>
				<div style={{display: 'flex', gap: 10}}>
					{tag(NAHVERKEHR.tage[0], true, atBus + 12)}
					{tag(NAHVERKEHR.tage[1], false, atNaechst)}
				</div>
				<In at={atBus + 18} dy={12} style={{position: 'relative'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 26, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>
						{NAHVERKEHR.bereich} · {NAHVERKEHR.ausnahme}
					</span>
				</In>
			</div>
			<Illu top={1270} />
			<Sfx name="foley" variant="train" at={atBus} />
			{HEUTE ? <Sfx name="data" variant="click" at={atVerkehr + 4} /> : null}
			<Sfx name="news" variant="notify" at={atNaechst + 2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Bilanz-Übersicht (Szene 7 + Infografik, gleiche Daten) */

const tatsWerte = (): Messwert[] => [...ERGEBNIS.teilnahme.v1, ...ERGEBNIS.teilnahme.v2];

const UebersichtZeile: React.FC<{titel: string; children: React.ReactNode; on: number; color: string}> = ({titel, children, on, color}) => (
	<div style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 16px', borderRadius: 18, background: 'rgba(8,12,32,0.86)', border: `2px solid ${withAlpha(color, 0.55)}`, opacity: Math.min(1, on * 1.6), translate: `0 ${(1 - on) * 20}px`}}>
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, letterSpacing: 1.4, color}}>{titel}</span>
		{children}
	</div>
);

export const BilanzUebersicht: React.FC<{start?: number; gross?: boolean}> = ({start = 0, gross = false}) => {
	const frame = useCurrentFrame();
	const on = (i: number) => interpolate(frame, [start + i * 5, start + i * 5 + 14], [0, 1], {...clamp, easing: EASE_OUT});
	const T = gross ? 34 : 30;
	const tw = tatsWerte();
	return (
		<div style={{display: 'flex', flexDirection: 'column', gap: gross ? 12 : 9, width: LAYOUT.width}}>
			<UebersichtZeile titel="ANGEMELDET (ORDNUNGSAMT)" on={on(0)} color={Z.blue}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: T, color: COLORS.text}}>2 VERSAMMLUNGEN</span>
			</UebersichtZeile>
			<UebersichtZeile titel="ERWARTET (ORDNUNGSAMT)" on={on(1)} color={Z.erw}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: T, color: COLORS.text}}>
					{VERSAMMLUNGEN[0].erwartet.wert} + {VERSAMMLUNGEN[1].erwartet.wert} = {ERWARTUNG_SUMME.wert}
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: COLORS.textMuted}}> · Erwartung, keine Zählung</span>
				</span>
			</UebersichtZeile>
			<UebersichtZeile titel="TATSÄCHLICH LAUT QUELLE" on={on(2)} color={tw.length ? Z.mint : Z.amber}>
				<div style={{display: 'flex', gap: 18}}>
					{VERSAMMLUNGEN.map((v) => (
						<div key={v.id} style={{flex: 1}}>
							<MesswertZeile label={v.label} werte={ERGEBNIS.teilnahme[v.id]} size={gross ? 32 : 28} />
						</div>
					))}
				</div>
			</UebersichtZeile>
			<UebersichtZeile titel="POLIZEILICHE EINORDNUNG" on={on(3)} color={ERGEBNIS.verlauf ? Z.mint : Z.amber}>
				{ERGEBNIS.verlauf ? (
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.25, color: COLORS.text}}>{ERGEBNIS.verlauf.text}</span>
				) : (
					<span style={{alignSelf: 'flex-start', padding: '4px 12px', borderRadius: 10, border: `2px dashed ${Z.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: Z.amber}}>{OFFEN_TEXT}</span>
				)}
			</UebersichtZeile>
			<UebersichtZeile titel={HEUTE ? 'NOCH OFFEN' : 'WEITERHIN OFFEN'} on={on(4)} color={Z.amber}>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.25, color: COLORS.text}}>{OFFENE_FRAGEN.join(' · ')}</span>
			</UebersichtZeile>
		</div>
	);
};

export const FazitScene: React.FC<SceneProps> = ({durationInFrames}) => {
	const frame = useCurrentFrame();
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...MAIN_CAMS.weit, x: 900, y: 50}}, {frame: durationInFrames + 10, cam: MAIN_CAMS.weit}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 600} />
			<Shade top={0.86} mid={0.45} bottom={0.86} />
			<SceneTag text={HEUTE ? '7 · DER STAND' : '7 · DIE BILANZ'} color={HEUTE ? Z.blue : Z.mint} icon="check" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 380}}>
				<BilanzUebersicht start={0} />
			</div>
			<Sfx name="reveal" variant="accent" at={2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 130) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: MAIN_CAMS.weit}, {frame: durationInFrames, cam: {...MAIN_CAMS.weit, x: 1060, y: 80}}], EASE_IN_OUT);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 900} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.4) 24%, rgba(4,8,24,${0.3 + 0.3 * dim}) 45%, rgba(4,8,24,${0.35 + 0.3 * dim}) 75%, rgba(4,8,24,0.88) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 22px', borderRadius: 26, background: 'rgba(6,12,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={50} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.14, color: COLORS.text}}>
						{OUTRO.question[0]}
						<br />
						{OUTRO.question[1]}
						<br />
						{OUTRO.question[2]}
					</span>
				</div>
				<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{OUTRO.comment}</span>
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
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
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Infografik „Lage am 12. Dezember“ bzw. „Bilanz des 12. Dezember“ (ein Bild, gleiche Daten) */

export const BilanzInfografik: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#080C1F', overflow: 'hidden'}}>
		<MainWelt camera={MAIN_CAMS.weit} t={0} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.92) 0%, rgba(4,8,24,0.72) 30%, rgba(4,8,24,0.55) 50%, rgba(4,8,24,0.8) 70%, rgba(4,8,24,0.95) 100%)'}} />
		<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 150, display: 'flex', flexDirection: 'column', gap: 8}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: Z.blue}}>FRANKFURTREDNEWS · {DATEN.veranstaltungKurz}</span>
			<RaumText text={HEUTE ? 'LAGE AM 12. DEZEMBER' : 'BILANZ DES 12. DEZEMBER'} size={66} color={YELLOW} side={GOLD_SIDE} depth={9} />
			<div style={{display: 'flex', gap: 10, marginTop: 4}}>
				<StatusPlakette status={ERGEBNIS.status} size={18} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
		</div>
		<div style={{position: 'absolute', left: LAYOUT.left, top: 400}}>
			<BilanzUebersicht start={-60} gross />
		</div>
		<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1500, display: 'flex', flexDirection: 'column', gap: 10}}>
			<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, lineHeight: 1.3, color: COLORS.textMuted}}>
				Erwartungen: Ordnungsamt Frankfurt (10.12.) · Einschätzung: Verfassungsschutz Hessen ({LFV.datum}) laut hessenschau · Kategorien der Polizei getrennt, nie addiert · Stadtbild: Illustration
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
				<BrandLogo size={44} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
			</div>
		</div>
	</AbsoluteFill>
);
