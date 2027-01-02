import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {Chronik3D, type ChronikItem} from '../../../formats/frankfurt-erklaert/visuals/Chronik3D';
import {DatenRaumHintergrund, plattform, prisma, lichtSaeule, type WeltObjekt, WeltObjekte} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {SQUARES} from '../../frankfurt-erklaert-silvester-2026/data/silvester.ts';
import {ALL_ZONES, BRIDGE_MID, CAM_EAST, CAM_OVERVIEW, CAM_WEST, CAM_ZEIL, F2Glyph, LegendChip, NightClock, ZONE_COLOR, ZoneMap, type ZoneLabel, type ZoneState} from '../../frankfurt-erklaert-silvester-2026/visuals/Silvester';
import {Illu, In, Panel, Pill, RED, Raum, SceneTag, Shade, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {COVER, OUTRO, STAND} from '../content';
import {SILVESTER_COVER_LAYOUT} from '../cover-layout';
import {INSTAGRAM, RUECKBLICK, SCHLUSS, STATUS, VERBOT, WEBSITE, ZEITACHSE} from '../data/fakten';

/**
 * #36 „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“ – Sonderkonzept „Frankfurt – Countdown ins Ungewisse“.
 * Ruhige Nacht-Farbwelt (Mitternachtsblau · Eisblau · Bernstein für OFFEN), kein roter Alarm-Look, kein Countdown zur Demo –
 * die einzige Uhr zeigt die amtliche Verbotszeit. Plattformen/Accounts nur als neutrale Wortmarken und Nachbildungen ohne Bilder,
 * Kommentare oder Mobilisierungstexte. Feuerwerksverbot ausdrücklich als „DAVON UNABHÄNGIG“ (festgelegt am 29.09.2026).
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
export const S = {
	eis: '#9EC2F0',
	cyan: '#7FE0FF',
	veranstalter: '#9FD9B4',
	medien: '#7FD8E6',
	offen: '#FFB547',
	behoerde: '#C3B9EE',
	gold: '#FFC86A',
	zone: ZONE_COLOR.neu,
	zeil: ZONE_COLOR.bisher,
} as const;

const ease = (frame: number, a: number, len = 10) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EASE_OUT});

/** Schwebende, sehr dezente Fragezeichen – „ins Ungewisse“ (deterministisch, kein Zufall pro Frame). */
const FrageNebel: React.FC<{t: number; opacity?: number; n?: number; top?: number; bottom?: number}> = ({t, opacity = 1, n = 18, top = 380, bottom = 1240}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{new Array(n).fill(0).map((_, i) => {
			const r = (k: number) => {
				const x = Math.sin((i + 1) * 91.17 + k * 47.3) * 43758.5453;
				return x - Math.floor(x);
			};
			const span = bottom - top;
			const y = bottom - ((r(1) * span + t * (0.35 + r(2) * 0.6)) % span);
			const x = 60 + r(3) * 960 + Math.sin(t / 40 + r(4) * 6) * 18;
			const a = (0.08 + 0.16 * r(5)) * (0.6 + 0.4 * Math.sin(t / 22 + r(6) * 6));
			return (
				<text key={i} x={x} y={y} fontFamily={FONTS.heading} fontWeight={900} fontSize={34 + r(7) * 60} fill={S.eis} opacity={a * opacity} textAnchor="middle">
					?
				</text>
			);
		})}
	</svg>
);

const Welt: React.FC<{cam: WorldCam; t: number; lights?: number}> = ({cam, t, lights = 1}) => <MainWelt camera={cam} t={t} markt={0} lights={lights} nebel={0.7} />;

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {...MAIN_CAMS.ost, cy: 1210};

/** Titelbild: winterliche Main-Welt bei Nacht, 3D-Datum „31.12.2026“, Frage statt Behauptung, Hinweis auf fehlende Angaben. */
export const SilCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number; stage?: boolean}> = ({morph = 0, thumbnail = false, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const L = SILVESTER_COVER_LAYOUT;
	const text = 1 - Math.min(1, Math.max(0, morph) * 3);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			{stage ? <Welt cam={COVER_CAM} t={frame} /> : null}
			<AbsoluteFill style={{background: `linear-gradient(rgba(4,8,24,${0.62 * text}) 0%, rgba(4,8,24,${0.5 * text}) 18%, rgba(4,8,24,${0.78 * text}) 30%, rgba(4,8,24,${0.7 * text}) 48%, rgba(4,8,24,${0.2 * text}) 58%, rgba(4,8,24,${0.15 * text}) 66%, rgba(4,8,24,${0.78 * text}) 80%, rgba(4,8,24,${0.9 * text}) 100%)`}} />
			{stage ? <FrageNebel t={frame} n={14} opacity={0.8 * text} top={420} bottom={1250} /> : null}
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.dateTop + bob, height: L.dateBottom - L.dateTop, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<Raum text={COVER.datum} size={L.dateSize} color={S.gold} side={Z.goldSeite} depth={14} glow={0.45} />
				</div>
				{[
					{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: '#FFFFFF'},
					{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: S.eis},
				].map((z) => (
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={Z.stahlSeite} depth={11} glow={0.3} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, letterSpacing: 2, color: COLORS.text, textShadow: '0 4px 18px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>{COVER.unterzeile}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.hinweisTop, height: L.hinweisBottom - L.hinweisTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', borderRadius: 28, background: 'rgba(6,12,28,0.94)', border: `3px dashed ${S.offen}`}}>
						<P2Icon name="info" size={28} color={S.offen} stroke={3} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 23, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
					<BrandLogo size={38} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: `2.5px solid ${S.eis}`}}>
							<P2Icon name="info" size={26} color={S.eis} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Titelbild → „31.12.“ über dem Main → Frage */

const E_END: WorldCam = {...MAIN_CAMS.anflug, y: 90, pitch: 8, cy: 1100};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 80);
	const morphAt = a1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const meta = interpolate(frame, [morphAt - 10, morphAt], [1, 0], clamp);
	const atSil = wordFrame(cues, 'Silvester', a1.from + 20) - 3;
	const atBei = wordFrame(cues, 'Beiträge', a2.from + 8) - 4;
	const at31 = wordFrame(cues, '31.', a2.from + 30) - 4;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: COVER_CAM},
			{frame: morphAt, cam: {...COVER_CAM, x: COVER_CAM.x - 60}},
			{frame: atSil + 14, cam: MAIN_CAMS.flug},
			{frame: durationInFrames + 8, cam: E_END},
		],
		EASE_IN_OUT,
	);
	const after = frame >= morphAt + 4;
	const dim = interpolate(frame, [morphAt, morphAt + 12], [0, 1], clamp);
	const date = useSpring(morphAt + 2, 12, 150);
	const q = useSpring(atSil - 2, 11, 160);
	const shine = interpolate(frame, [at31, at31 + 30], [0, 1], clamp);
	const chips = [
		{t: '07.12. · TERMINEINTRAG', c: S.veranstalter},
		{t: '13.12. · t-online', c: S.medien},
		{t: '14.12. · INSTAGRAM', c: S.veranstalter},
		{t: '15.12. · INSTAGRAM', c: S.veranstalter},
	];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame} />
			<AbsoluteFill style={{opacity: dim, background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.5) 26%, rgba(4,8,24,0.15) 48%, rgba(4,8,24,0.25) 66%, rgba(4,8,24,0.86) 100%)'}} />
			{frame < morphAt + 14 ? <SilCover morph={morph} meta={meta} stage={false} /> : null}
			{after ? (
				<>
					<FrageNebel t={frame} n={22} opacity={dim} />
					<SceneTag text="DIE FRAGE" color={S.eis} icon="info" />
					<div style={{position: 'absolute', left: 0, right: 0, top: 410, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<div style={{opacity: Math.min(1, date * 1.6), scale: String(0.6 + 0.4 * date), translate: `0 ${(1 - date) * 60}px`}}>
							<Raum text="31.12." size={220} color={S.gold} side={Z.goldSeite} depth={16} glow={0.5} shine={shine} />
						</div>
						<div style={{marginTop: 6, opacity: Math.min(1, q * 1.6), translate: `0 ${(1 - q) * 30}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<Raum text="GEN Z REGELT" size={70} color="#FFFFFF" depth={8} glow={0.2} />
							<Raum text="AN SILVESTER?" size={78} color={S.eis} depth={9} glow={0.25} />
						</div>
					</div>
					<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 900, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12}}>
						{chips.map((c, i) => (
							<In key={c.t} at={atBei + i * 5} dy={24} style={{position: 'relative'}}>
								<Pill text={c.t} color={c.c} icon={i === 1 ? 'doc' : 'chat'} size={24} />
							</In>
						))}
					</div>
					<In at={at31 + 6} dy={16} style={{left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center'}}>
						<Pill text="WAS IST WIRKLICH BEKANNT?" color={S.offen} icon="info" size={30} dashed />
					</In>
					<Illu top={1200} />
				</>
			) : null}
			<Sfx name="whoosh.short" at={morphAt + 6} volume={0.6} />
			<Sfx name="news" variant="notify" at={atBei + 2} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: räumliche Nachrichten-Zeitachse */

const KANAL_ICON: Record<string, P2IconName> = {eintrag: 'doc', medien: 'doc', instagram: 'chat', website: 'line'};
const STATUS_FARBE: Record<string, string> = {VERANSTALTERANGABE: S.veranstalter, MEDIENBERICHT: S.medien, 'STAND HEUTE': S.offen};

const CHRONIK: ChronikItem[] = ZEITACHSE.map((z) => ({
	tag: z.tag,
	monat: z.monat,
	titel: z.titel,
	sub: z.kanal,
	kind: z.art === 'medien' ? 'bericht' : 'veroeffentlichung',
	status: z.art === 'medien' ? 'bericht' : z.art === 'website' ? 'offen' : 'angekuendigt',
	symbol: z.art === 'medien' ? 'zeitung' : z.art === 'website' ? 'stadt' : 'presse',
	klein: z.id === 'website',
}));

const ZA_CAM = (t: number): WorldCam => ({x: -40 + t * 80, y: 120, z: -620, pitch: 10, yaw: 0, f: 1000, cy: 1100});

export const ZeitachseScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 0);
	const b2 = cue(cues, 'b2', 90);
	const b3 = cue(cues, 'b3', 160);
	const b4 = cue(cues, 'b4', 250);
	const at7 = wordFrame(cues, '7.', b1.from + 10) - 4;
	const at13 = wordFrame(cues, '13.', b2.from + 4) - 4;
	const at14 = wordFrame(cues, '14.', b3.from + 4) - 4;
	const atPhase = wordFrame(cues, 'Phase', b3.from + 50) - 4;
	const at15 = wordFrame(cues, '15.', b4.from + 4) - 4;
	const starts = [Math.max(0, b1.from - 6), b2.from - 6, b3.from - 6, b4.from - 6];
	const flips = [at7, at13, at14, at15];
	const keys = [0, starts[1], starts[1] + 12, starts[2], starts[2] + 12, starts[3], starts[3] + 12, durationInFrames - 24, durationInFrames];
	const vals = [0, 0, 1, 1, 2, 2, 3, 3, 3.35];
	const fokus = interpolate(frame, keys, vals, {...clamp, easing: EASE_IN_OUT});
	// Kamera zeigt immer das Kartenpaar (vorherige + neue Karte) mittig → keine angeschnittenen Beschriftungen
	const kamera = interpolate(frame, keys, [0, 0, 0.5, 0.5, 1.5, 1.5, 2.5, 2.5, 2.9], {...clamp, easing: EASE_IN_OUT});
	const on = CHRONIK.map((_, i) => (i < 4 ? ease(frame, i === 0 ? 0 : starts[i] - 10, 14) : ease(frame, durationInFrames - 30, 14) * 0.7));
	const flip = CHRONIK.map((_, i) => (i < 4 ? interpolate(frame, [flips[i] - 6, flips[i] + 10], [0, 1], clamp) : 0));
	const active = CHRONIK.map((_, i) => Math.max(0, 1 - Math.abs(fokus - i) * 1.4));
	const idx = Math.min(3, Math.max(0, Math.round(fokus)));
	const z = ZEITACHSE[idx];
	const farbe = STATUS_FARBE[z.status];
	const panelKey = idx;
	const panelOn = ease(frame, [0, starts[1] + 8, starts[2] + 8, starts[3] + 8][idx], 10);
	const markiert = ease(frame, wordFrame(cues, 'Instagram-Account', b3.from + 30) + 10, 10) * (idx === 2 ? 1 : 0);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={ZA_CAM(fokus / 3)} t={frame} />
			<FrageNebel t={frame + 200} n={10} opacity={0.6} />
			{/* leicht verkleinert, damit auch die Nachbarkarten samt Beschriftung vollständig im Bild bleiben */}
			<AbsoluteFill style={{scale: '0.86', transformOrigin: '540px 760px'}}>
				<Chronik3D items={CHRONIK} on={on} flip={flip} focus={kamera} active={active} top={566} t={frame} zoom={0} />
			</AbsoluteFill>
			<SceneTag text="NACHRICHTEN-ZEITACHSE" color={S.eis} icon="clock" />
			<div key={panelKey} style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 372, opacity: panelOn, translate: `0 ${(1 - panelOn) * 16}px`}}>
				<Panel color={farbe} style={{padding: '12px 18px'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<div style={{padding: '3px 12px', borderRadius: 10, background: farbe, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, letterSpacing: 1, color: ACCENT.ink, whiteSpace: 'nowrap'}}>{z.status}</div>
						<P2Icon name={KANAL_ICON[z.art]} size={26} color={farbe} stroke={2.6} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{`${z.wochentag}, ${z.datum}`}</span>
					</div>
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 800, fontSize: 27, lineHeight: 1.22, color: COLORS.text}}>{z.aussage}</div>
				</Panel>
			</div>
			<In at={at14 + 40} dy={10} out={idx === 2 ? 1 : 0} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center', opacity: markiert}}>
				<Pill text="FRANKFURTER ACCOUNT MARKIERT" color={S.veranstalter} icon="pin" size={22} />
			</In>
			<In at={at15 + 20} dy={10} style={{left: 0, right: 0, top: 1196, display: 'flex', justifyContent: 'center'}}>
				<Pill text="ORT · UHRZEIT · ROUTE: NICHT GENANNT" color={S.offen} icon="info" size={22} dashed />
			</In>
			<Sfx name="page.turn" at={at7} volume={0.8} />
			<Sfx name="headline.accent" at={atPhase} volume={0.7} />
			<Sfx name="page.turn" at={at15} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Veranstalterangaben ⇄ Aktionsseite „Datum folgt“ */

const Glas: React.FC<{color: string; children: React.ReactNode; rotY: number; on: number; style?: React.CSSProperties}> = ({color, children, rotY, on, style}) => (
	<div style={{position: 'absolute', opacity: Math.min(1, on * 1.5), transform: `perspective(1400px) rotateY(${rotY}deg) translateZ(${(1 - on) * -120}px)`, ...style}}>
		<div style={{position: 'relative', borderRadius: 26, padding: '16px 22px 18px', background: `linear-gradient(150deg, ${withAlpha(color, 0.16)} 0%, rgba(10,16,44,0.9) 40%, rgba(6,10,30,0.94) 100%)`, border: `2.5px solid ${withAlpha(color, 0.8)}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 40px ${withAlpha(color, 0.15)}, inset 0 1px 0 rgba(255,255,255,0.25)`}}>
			{children}
		</div>
	</div>
);

export const WebsiteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 70);
	const atSeite = wordFrame(cues, 'Aktionsseite', c1.from + 10) - 6;
	const atDatum = wordFrame(cues, 'Datum', c1.from + 40) - 3;
	const atAbsage = wordFrame(cues, 'Absage', c2.from + 10) - 4;
	const t = frame / Math.max(1, durationInFrames);
	const a = ease(frame, 0, 14);
	const b = ease(frame, atSeite, 14);
	const typed = Math.round(interpolate(frame, [atDatum, atDatum + 14], [0, WEBSITE.datum.length], clamp));
	const stamp = useSpring(atAbsage, 10, 220);
	const rows = [
		{d: '07.12.', k: 'Termineintrag', v: '31.12.'},
		{d: '14.12.', k: 'Instagram bundesweit', v: '„Phase 3“'},
		{d: '15.12.', k: 'Instagram Frankfurt', v: '31.12.'},
	];
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={{x: -30 + 60 * t, y: 90, z: -520, pitch: 8, yaw: -3 + 6 * t, f: 1000, cy: 1150}} t={frame} />
			<FrageNebel t={frame + 400} n={12} opacity={0.6} />
			<SceneTag text="ZWEI STÄNDE" color={S.offen} icon="line" />
			<Glas color={S.veranstalter} rotY={10 - 4 * t} on={a} style={{left: LAYOUT.left, width: 780, top: 380}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<P2Icon name="chat" size={30} color={S.veranstalter} stroke={2.6} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 1, color: S.veranstalter}}>VERANSTALTERANGABEN</span>
				</div>
				{rows.map((r, i) => (
					<div key={r.d} style={{marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 12, opacity: ease(frame, 4 + i * 4, 10)}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: COLORS.textMuted, width: 92}}>{r.d}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.text, flex: 1}}>{r.k}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: S.gold}}>{r.v}</span>
					</div>
				))}
				<div style={{marginTop: 8, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.6)}}>{INSTAGRAM.hinweis}</div>
			</Glas>
			<Glas color={S.offen} rotY={-10 + 4 * t} on={b} style={{left: 1080 - LAYOUT.left - 150 - 800, width: 800, top: 720}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10}}>
					{['#FF6B6B', '#FFC86A', '#7FE0C0'].map((c) => (
						<div key={c} style={{width: 14, height: 14, borderRadius: 7, background: withAlpha(c, 0.7)}} />
					))}
					<div style={{marginLeft: 10, flex: 1, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', paddingLeft: 12}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.6)}}>ZENTRALE AKTIONSSEITE · ABRUF {WEBSITE.abruf}</span>
					</div>
				</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: COLORS.textMuted}}>{WEBSITE.kopf}</div>
				<div style={{height: 92, display: 'flex', alignItems: 'center'}}>
					{typed > 0 ? <Raum text={`„${WEBSITE.datum.slice(0, typed)}${typed < WEBSITE.datum.length ? '' : '“'}`} size={80} color="#FFFFFF" depth={7} glow={0.2} /> : null}
					{typed < WEBSITE.datum.length && frame >= atDatum ? <div style={{width: 5, height: 70, marginLeft: 4, background: S.offen, opacity: Math.round(frame / 8) % 2}} /> : null}
				</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>{WEBSITE.staedte} · kein Frankfurter Silvester-Eintrag</div>
				<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.55)}}>{WEBSITE.hinweis}</div>
			</Glas>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stamp * 1.6), scale: String(1.5 - 0.5 * stamp), rotate: `${-4 * stamp}deg`}}>
				<div style={{padding: '8px 26px', borderRadius: 16, border: `5px solid ${S.offen}`, background: 'rgba(30,20,6,0.92)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, letterSpacing: 2, color: S.offen, boxShadow: '0 16px 40px rgba(0,0,0,0.55)'}}>„DATUM FOLGT“ ≠ ABSAGE</div>
			</div>
			<Sfx name="whoosh.short" at={atSeite} volume={0.5} />
			<Sfx name="keyboard.typing" at={atDatum} volume={0.6} />
			<Sfx name="stamp.factcheck" at={atAbsage} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Rückblick 12.12. – Erwartung ⇄ Medienangaben */

const RB_A: WorldCam = {x: -60, y: 150, z: -470, pitch: 12, yaw: 4, f: 1000, cy: 1090};
const RB_B: WorldCam = {x: 40, y: 120, z: -400, pitch: 9, yaw: -3, f: 1000, cy: 1090};

export const RueckblickScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const atOrd = wordFrame(cues, 'Ordnungsamt', d1.from + 20) - 4;
	const at800 = wordFrame(cues, '800', atOrd + 14) - 4;
	const atMed = wordFrame(cues, 'Medienberichten', at800 + 14) - 4;
	const atDeut = wordFrame(cues, 'deutlich', atMed + 14) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: RB_A}, {frame: durationInFrames + 6, cam: RB_B}], EASE_IN_OUT);
	const grow = interpolate(frame, [0, Math.max(1, atOrd - 6), at800 + 6], [0.12, 0.3, 1], {...clamp, easing: EASE_OUT});
	const objs: WeltObjekt[] = [];
	const p = plattform(cam, {key: 'rb', x: 0, z: 0, r: 70, h: 6, rise: ease(frame, 0, 14), color: '#1A2858', edge: S.eis, glow: 0.8});
	if (p) objs.push(p);
	const pr = prisma(cam, {key: 'erw', x: 0, z: 0, w: 64, h: 230 * grow, stil: 'ghost', color: '#B9C4E8', t: frame});
	if (pr) objs.push(pr);
	const ls = lichtSaeule(cam, {key: 'ls', x: 0, z: 0, r: 60, h: 300, color: S.eis, o: 0.35 * ease(frame, atOrd, 14)});
	if (ls) objs.push(ls);
	const top = projectWorld(cam, [0, 230 * grow + 10, 0]);
	const med = ease(frame, atMed, 12);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} />
			<WeltObjekte objs={objs} />
			<SceneTag text="RÜCKBLICK · SA 12.12." color={S.eis} icon="clock" />
			{/* sofort sichtbar: Datum + Erwartung (kein leerer Szenenanfang) */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: ease(frame, 0, 8) * (1 - ease(frame, at800 - 10, 8)), translate: `0 ${(1 - ease(frame, 0, 10)) * -14}px`}}>
				<Raum text="SAMSTAG, 12.12." size={78} color="#DCE3FF" depth={8} glow={0.2} />
				<span style={{opacity: ease(frame, 6, 10), padding: '4px 14px', borderRadius: 12, border: '2px dashed #B9C4E8', background: 'rgba(8,12,34,0.9)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: '#DCE3FF', whiteSpace: 'nowrap'}}>ERWARTET: {RUECKBLICK.erwartet.teile.toUpperCase()}</span>
			</div>
			{top ? (
				<div style={{position: 'absolute', left: top.x, top: Math.max(380, top.y), translate: '-50% -100%', opacity: ease(frame, at800 - 4, 10)}}>
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
						<Raum text="RUND 800" size={92} color="#DCE3FF" depth={9} glow={0.2} />
						<span style={{padding: '3px 12px', borderRadius: 10, border: `2px dashed #B9C4E8`, background: 'rgba(8,12,34,0.9)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: '#DCE3FF', whiteSpace: 'nowrap'}}>ERWARTET · LAUT ORDNUNGSAMT · KEINE ZÄHLUNG</span>
					</div>
				</div>
			) : null}
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 880, display: 'flex', gap: 14, opacity: med, translate: `0 ${(1 - med) * 24}px`}}>
				{[RUECKBLICK.fassungA, RUECKBLICK.fassungB].map((f) => (
					<Panel key={f.urheber} color={S.medien} style={{flex: 1, padding: '12px 16px'}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: S.medien}}>LAUT {f.urheber.toUpperCase()}</div>
						<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.22, color: COLORS.text}}>{f.text}</div>
					</Panel>
				))}
			</div>
			<In at={atMed + 14} dy={10} style={{left: 0, right: 0, top: 1112, display: 'flex', justifyContent: 'center'}}>
				<Pill text={RUECKBLICK.hinweis} color={S.offen} icon="info" size={22} dashed />
			</In>
			<In at={atDeut} dy={-12} style={{left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center'}}>
				<Pill text="DEUTLICH WENIGER ALS ERWARTET" color={S.eis} icon="users" size={28} solid />
			</In>
			<Sfx name="graph.rise" at={at800 - 4} volume={0.7} />
			<Sfx name="compare.accent" at={atDeut} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Status – genannt · offen · Behörden */

const OffenKachel: React.FC<{label: string; on: number; t: number}> = ({label, on, t}) => (
	<div style={{width: 262, height: 196, opacity: Math.min(1, on * 1.6), transform: `perspective(900px) rotateX(${(1 - on) * 70}deg) translateY(${(1 - on) * 30}px)`, transformOrigin: '50% 100%'}}>
		<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 22, border: `3px dashed ${S.offen}`, background: 'linear-gradient(160deg, rgba(60,40,8,0.55), rgba(10,10,30,0.92))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 96, lineHeight: 1, color: S.offen, opacity: 0.75 + 0.25 * Math.sin(t / 10), textShadow: `0 0 30px ${withAlpha(S.offen, 0.5)}`}}>?</span>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 1, color: COLORS.text}}>{label}</span>
		</div>
	</div>
);

export const StatusScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 90);
	const atT = wordFrame(cues, 'Treffpunkt', e1.from + 14) - 4;
	const atU = wordFrame(cues, 'Uhrzeit', atT + 10) - 4;
	const atR = wordFrame(cues, 'Route', atU + 10) - 4;
	const atBest = wordFrame(cues, 'Bestätigung', e2.from + 6) - 6;
	const atHeisst = wordFrame(cues, 'heißt', e2.from + 50) - 4;
	const t = frame / Math.max(1, durationInFrames);
	const genannt = ease(frame, 0, 12);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={{x: 0, y: 110 - 20 * t, z: -520 + 60 * t, pitch: 9, yaw: 0, f: 1000, cy: 1160}} t={frame} />
			<SceneTag text="STAND FÜR SILVESTER" color={S.offen} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 376, opacity: genannt, translate: `0 ${(1 - genannt) * 16}px`}}>
				<Panel color={S.veranstalter} style={{padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 12}}>
					<P2Icon name="check" size={32} color={S.veranstalter} stroke={3} />
					<div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 1, color: S.veranstalter}}>ÖFFENTLICH GENANNT</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 25, color: COLORS.text}}>Datum 31.12. · laut Veranstalterangaben</div>
					</div>
				</Panel>
			</div>
			<In at={atT - 8} dy={0} style={{left: LAYOUT.left, width: LAYOUT.width, top: 506}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: S.offen, textAlign: 'center'}}>WEITERHIN OFFEN</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 546, display: 'flex', justifyContent: 'space-between'}}>
				<OffenKachel label={STATUS.offen[0]} on={ease(frame, atT, 12)} t={frame} />
				<OffenKachel label={STATUS.offen[1]} on={ease(frame, atU, 12)} t={frame + 7} />
				<OffenKachel label={STATUS.offen[2]} on={ease(frame, atR, 12)} t={frame + 14} />
			</div>
			<In at={atBest} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 786}}>
				<Panel color={S.behoerde} style={{padding: '12px 18px'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
						<P2Icon name="shield" size={34} color={S.behoerde} stroke={2.6} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.15, color: COLORS.text}}>{STATUS.behoerde}</span>
					</div>
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, lineHeight: 1.25, color: COLORS.textMuted}}>{STATUS.behoerdeSub}</div>
				</Panel>
			</In>
			<In at={atHeisst} dy={16} style={{left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '8px 22px', borderRadius: 16, border: `4px solid ${S.behoerde}`, background: 'rgba(14,12,40,0.94)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: S.behoerde, boxShadow: '0 16px 40px rgba(0,0,0,0.55)'}}>{STATUS.nichtGleich}</div>
			</In>
			<In at={atHeisst + 16} dy={8} style={{left: 0, right: 0, top: 1100, display: 'flex', justifyContent: 'center'}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: withAlpha('#FFFFFF', 0.72)}}>{STAND}</span>
			</In>
			<Sfx name="data.click" at={atT} volume={0.6} />
			<Sfx name="document.reveal" at={atBest} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: DAVON UNABHÄNGIG – Feuerwerksverbot, Zonenkarte */

export const VerbotScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 80);
	const atVerbot = wordFrame(cues, 'Feuerwerksverbot', f1.from + 14) - 4;
	const atSep = wordFrame(cues, 'September', f1.from + 50) - 4;
	const atZeil = Math.max(f2.from, wordFrame(cues, 'Zeil', f2.from + 4) - 4);
	const atHw = Math.max(atZeil + 4, wordFrame(cues, 'Haupt-', atZeil + 8) - 4);
	const atKw = Math.max(atHw + 4, wordFrame(cues, 'Konstablerwache', atHw + 10) - 4);
	const atMain = Math.max(atKw + 6, wordFrame(cues, 'Mainufern', atKw + 20) - 4);
	const atHolb = Math.max(atMain + 6, wordFrame(cues, 'Holbeinsteg', atMain + 14) - 4);
	const atAlt = Math.max(atHolb + 8, wordFrame(cues, 'Alten', atHolb + 18) - 4);
	const head = interpolate(frame, [atZeil - 14, atZeil + 2], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const mapOn = interpolate(frame, [atVerbot - 6, atVerbot + 14], [0.25, 1], clamp);
	const cam: PlaneCamera = interpolateCamera(
		frame,
		[
			{frame: 0, cam: {...CAM_OVERVIEW, zoom: 0.86, rotate: -20}},
			{frame: atZeil - 6, cam: {...CAM_OVERVIEW, zoom: 0.94, rotate: -14}},
			{frame: atZeil + 8, cam: CAM_ZEIL},
			{frame: atMain, cam: {...CAM_ZEIL, zoom: 1.0, rotate: -10}},
			{frame: atHolb + 6, cam: CAM_WEST},
			{frame: atAlt + 6, cam: CAM_EAST},
			{frame: durationInFrames, cam: {...CAM_OVERVIEW, zoom: 0.96, rotate: -12}},
		],
		EASE_IN_OUT,
	);
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const draw = interpolate(frame, [atMain, atAlt + 6], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const zones: ZoneState = {
		zeil: {on: on(atZeil)},
		nordufer: {on: on(atMain), draw},
		suedufer: {on: on(atMain), draw},
		holbeinsteg: {on: on(atHolb)},
		untermainbruecke: {on: on(atHolb + 8)},
		eisernersteg: {on: on(atMain + 10)},
		altebruecke: {on: on(atAlt)},
	};
	const zeilPhase = interpolate(frame, [atMain, atMain + 10], [1, 0], clamp);
	const labels: ZoneLabel[] = [
		{key: 'zeil', at: [50.11472, 8.6826], text: 'ZEIL', color: S.zeil, on: on(atZeil) * zeilPhase, lift: 54, size: 24, dx: 26},
		{key: 'hw', at: SQUARES[0].at, text: 'HAUPTWACHE', color: S.zeil, on: on(atHw) * zeilPhase, lift: 40, dx: -50},
		{key: 'kw', at: SQUARES[1].at, text: 'KONSTABLERWACHE', color: S.zeil, on: on(atKw) * zeilPhase, lift: 70, dx: 60},
		{key: 'holb', at: BRIDGE_MID.holbeinsteg, text: 'HOLBEINSTEG', color: S.zone, on: on(atHolb), lift: 30},
		{key: 'alt', at: BRIDGE_MID.altebruecke, text: 'ALTE BRÜCKE', color: S.zone, on: on(atAlt), lift: 30},
	];
	const big = useSpring(atVerbot - 6, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<div style={{opacity: mapOn}}>
				<ZoneMap camera={cam} anchor={[540, 900]} zones={zones} squares={on(atHw)} labels={labels} />
			</div>
			<Shade top={0.88} mid={0.05 + 0.5 * (1 - head)} bottom={0.8} />
			<SceneTag text={VERBOT.unabhaengig} color={S.zone} icon="flare" />
			{/* Kopf: „DAVON UNABHÄNGIG“ → Feuerwerksverbot → festgelegt im September; danach klein als Zeile */}
			<div style={{position: 'absolute', left: 0, right: 0, top: interpolate(head, [0, 1], [500, 372]), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, scale: String(1 - 0.42 * head), transformOrigin: '50% 0%'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: ease(frame, 0, 10)}}>
					<div style={{width: 120 * ease(frame, 0, 14), height: 3, background: withAlpha('#FFFFFF', 0.6)}} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, letterSpacing: 5, color: COLORS.textMuted}}>{VERBOT.unabhaengig}</span>
					<div style={{width: 120 * ease(frame, 0, 14), height: 3, background: withAlpha('#FFFFFF', 0.6)}} />
				</div>
				<div style={{opacity: Math.min(1, big * 1.6), scale: String(0.7 + 0.3 * big)}}>
					<Raum text="FEUERWERKSVERBOT" size={92} color="#FFE2C8" side="#6B3A10" depth={11} glow={0.3} />
				</div>
				<In at={atSep} dy={14} style={{position: 'relative'}}>
					<Pill text={`${VERBOT.festgelegtText} · ${VERBOT.festgelegt}`} color={S.eis} icon="doc" size={28} />
				</In>
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 560, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', opacity: head}}>
				<LegendChip kind="bisher" text={VERBOT.legende.bisher} on={on(atZeil)} size={21} />
				<LegendChip kind="neu" text={VERBOT.legende.neu} on={on(atMain)} size={21} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1180, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: head}}>
				<span style={{padding: '3px 12px', borderRadius: 8, background: 'rgba(6,12,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.35)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, letterSpacing: 0.8, color: withAlpha('#FFFFFF', 0.85), whiteSpace: 'nowrap'}}>{VERBOT.karte}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: withAlpha('#FFFFFF', 0.7), textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>Karte: © OpenStreetMap-Mitwirkende</span>
			</div>
			<Sfx name="document.reveal" at={atSep} volume={0.6} />
			<Sfx name="map.zoom" at={atZeil + 4} volume={0.8} />
			<Sfx name="map.region" at={atMain + 2} volume={0.75} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Uhr 20 → 6 Uhr, Kategorie F2 */

const F2_KINDS = ['rakete', 'batterie', 'fontaene', 'knaller'] as const;

export const UhrScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f3 = cue(cues, 'f3', 0);
	const at20 = Math.max(2, wordFrame(cues, '20', f3.from + 4) - 4);
	const at6 = Math.max(at20 + 8, wordFrame(cues, '6', at20 + 12) - 3);
	const atRak = Math.max(at6 + 8, wordFrame(cues, 'Raketen', at6 + 20) - 6);
	const atVerb = Math.max(atRak + 6, wordFrame(cues, 'verboten', atRak + 14) - 4);
	const atOffen = Math.max(atVerb + 8, wordFrame(cues, 'offene', atVerb + 16) - 4);
	const arc = interpolate(frame, [at20, at6 + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const camT = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
	const clock = useSpring(0, 14, 150);
	const hoursOn = interpolate(frame, [at6 + 4, at6 + 14], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<div style={{opacity: 0.85}}>
				<ZoneMap camera={{...CAM_OVERVIEW, zoom: 0.92 + 0.05 * camT, rotate: -10 - 4 * camT}} anchor={[540, 1180]} zones={ALL_ZONES} squares={1} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.86) 0%, rgba(4,6,20,0.45) 22%, rgba(4,6,20,0.6) 40%, rgba(4,6,20,0.45) 70%, rgba(4,6,20,0.86) 100%)'}} />
			<SceneTag text="VERBOTSZEIT" color={YELLOW} icon="clock" />
			<div style={{position: 'absolute', left: LAYOUT.left, top: 384, opacity: Math.min(1, clock * 1.5), scale: String(0.8 + 0.2 * clock), transform: `perspective(1200px) rotateY(${14 - 10 * camT}deg) rotateX(${6 - 4 * camT}deg)`}}>
				<NightClock size={330} arc={arc} />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left + 360, width: 506, top: 396, display: 'flex', flexDirection: 'column', gap: 12}}>
				{[
					{t: VERBOT.von, d: VERBOT.vonDatum, at: at20},
					{t: VERBOT.bis, d: VERBOT.bisDatum, at: at6},
				].map((r, i) => {
					const lit = interpolate(frame, [r.at, r.at + 8], [0, 1], clamp);
					const base = interpolate(frame, [i * 3, i * 3 + 8], [0, 1], clamp);
					return (
						<div key={r.t} style={{display: 'flex', alignItems: 'baseline', gap: 12, opacity: base * (0.45 + 0.55 * lit), translate: `${(1 - base) * 30}px 0`}}>
							<Raum text={r.t} size={84} color={lit > 0.5 ? COLORS.text : '#9FA8D8'} side="#2C3470" depth={7} glow={0.1 + 0.2 * lit} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{r.d}</span>
						</div>
					);
				})}
				<div style={{opacity: hoursOn, scale: String(0.8 + 0.2 * hoursOn), transformOrigin: '0% 50%'}}>
					<Pill text={`= ${VERBOT.stunden} STUNDEN`} color={S.zone} icon="clock" size={30} solid />
				</div>
			</div>
			<In at={atRak} dy={24} style={{left: LAYOUT.left, width: LAYOUT.width, top: 780}}>
				<div style={{padding: '14px 20px 16px', borderRadius: 24, background: 'linear-gradient(165deg, rgba(26,33,86,0.96), rgba(10,13,40,0.96))', border: `3px solid ${withAlpha(S.zone, 0.7)}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
						<div style={{padding: '2px 14px 4px', borderRadius: 12, background: S.zone, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: ACCENT.ink}}>{VERBOT.kategorie}</div>
						<div style={{display: 'flex', flexDirection: 'column'}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>KATEGORIE {VERBOT.kategorie}</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>Silvesterfeuerwerk · laut Stadt</span>
						</div>
					</div>
					<div style={{marginTop: 14, display: 'flex', justifyContent: 'space-between'}}>
						{F2_KINDS.map((k, i) => {
							const s = interpolate(frame, [atRak + i * 3, atRak + i * 3 + 8], [0, 1], {...clamp, easing: EASE_OUT});
							return (
								<div key={k} style={{width: 196, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: s, translate: `0 ${(1 - s) * 16}px`}}>
									<F2Glyph kind={k} size={78} color="#FFD9B8" />
									<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: COLORS.text}}>{VERBOT.beispiele[i]}</span>
								</div>
							);
						})}
					</div>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1104, display: 'flex', justifyContent: 'center', gap: 16}}>
				{VERBOT.verboten.map((b, i) => (
					<In key={b} at={i === 0 ? atVerb : atOffen} dy={18} style={{position: 'relative'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.95)', border: `3px solid ${S.zone}`, boxShadow: '0 14px 32px rgba(0,0,0,0.5)'}}>
							<svg width={32} height={32} viewBox="0 0 32 32">
								<circle cx={16} cy={16} r={13} fill="none" stroke={S.zone} strokeWidth={3} />
								<line x1={7} y1={25} x2={25} y2={7} stroke={S.zone} strokeWidth={3} strokeLinecap="round" />
							</svg>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{b}</span>
						</div>
					</In>
				))}
			</div>
			<Sfx name="counter.tick" at={at20} volume={0.7} />
			<Sfx name="number.reveal" at={at6 + 6} volume={0.7} />
			<Sfx name="stamp.factcheck" at={atVerb} volume={0.7} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Abschluss über dem Main → Kommentarfrage */

const F_START: WorldCam = {...MAIN_CAMS.weit, y: 110, pitch: 4};
const F_END: WorldCam = {...MAIN_CAMS.weit, x: 900, y: 80, pitch: 3};

export const FazitScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 0);
	const atOffen = wordFrame(cues, 'offen', g1.from + 30) - 6;
	const atBew = wordFrame(cues, 'bewertet', g1.from + 50) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: F_START}, {frame: durationInFrames + 10, cam: F_END}], EASE_IN_OUT);
	const q = useSpring(atBew, 12, 160);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<Welt cam={cam} t={frame + 600} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.86) 0%, rgba(4,8,24,0.55) 26%, rgba(4,8,24,0.25) 46%, rgba(4,8,24,0.3) 66%, rgba(4,8,24,0.85) 100%)'}} />
			<FrageNebel t={frame + 900} n={14} opacity={0.7} />
			<SceneTag text="DER STAND" color={S.eis} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, display: 'flex', flexDirection: 'column', gap: 12}}>
				<In at={0} dy={20} style={{position: 'relative'}}>
					<Panel color={S.offen} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderStyle: 'dashed'}}>
						<P2Icon name="info" size={34} color={S.offen} stroke={2.8} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.15, color: COLORS.text}}>{SCHLUSS.zeile1}</span>
					</Panel>
				</In>
				<In at={Math.max(6, atOffen - 6)} dy={20} style={{position: 'relative'}}>
					<Panel color={S.veranstalter} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px'}}>
						<P2Icon name="check" size={34} color={S.veranstalter} stroke={2.8} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, lineHeight: 1.15, color: COLORS.text}}>{SCHLUSS.zeile2}</span>
					</Panel>
				</In>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, q * 1.6), translate: `0 ${(1 - q) * 40}px`, scale: String(0.88 + 0.12 * q)}}>
				<Raum text="WIE BEWERTET IHR" size={76} color="#FFFFFF" depth={9} glow={0.25} />
				<Raum text="DIE INFOLAGE?" size={92} color={S.gold} side={Z.goldSeite} depth={12} glow={0.4} />
				<div style={{marginTop: 14}}>
					<Pill text="EURE MEINUNG IN DIE KOMMENTARE" color={S.eis} icon="chat" size={26} />
				</div>
			</div>
			<Illu top={1200} />
			<Sfx name="reveal.accent" at={atBew + 2} volume={0.7} />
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
