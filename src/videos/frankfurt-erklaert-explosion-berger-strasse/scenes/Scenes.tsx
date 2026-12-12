import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {FrankfurtSkyline} from '../../../components/backgrounds/FrankfurtSkyline';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {interpolateCamera, type PlaneBillboard, type PlaneCamera} from '../../../components/map/TiltedPlane';
import {TopTag} from '../../../formats/frankfurt-erklaert/Branding';
import {ACCENT, FORMAT, LAYOUT} from '../../../formats/frankfurt-erklaert/theme';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {CaseTimeline, PersonGlyph} from '../../frankfurt-erklaert-acht-polizisten-anklage/visuals/Revier';
import {CityPin, GermanyPlane} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/visuals/GermanyPlane';
import {P2Icon, type P2IconName, Stars, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {COVER, OUTRO, STAND} from '../content';
import {EXPLOSION_COVER_LAYOUT} from '../cover-layout';
import {BESTAETIGT, EREIGNIS, HILFE, IMK, type Kategorie, KATEGORIE_LABEL, MASSNAHMEN, NOVEMBER, OFFEN, RISIKEN, SEPTEMBER, STATISTIK, TIMELINE, VAAS} from '../data/fakten';
import {CityTag, DE_ORTE, deXY, HessenHamburgOverlay, LG, RheinMainPlane, RM_CENTER, Type3D, YouthSilhouette} from '../visuals/Lage';
import {LokalFront, NordendStreet, nordendTargetPoint} from '../visuals/Nordend';

const RED = ACCENT.brand;
const YELLOW = COLORS.signal;
const NEWS = 'news' as const;

/** Kategorien (Auftrag): eigene, neutrale Farben – keine Schuld-Ampel. */
export const KAT_COLOR: Record<Kategorie, string> = {
	ereignis: '#FF9A6B',
	ansatz: '#7FD6FF',
	historisch: '#B794F6',
	massnahme: '#3DDC84',
	vorschlag: '#9FB4FF',
	offen: '#FFB547',
};
const KAT_ICON: Record<Kategorie, P2IconName> = {ereignis: 'alert', ansatz: 'info', historisch: 'clock', massnahme: 'shield', vorschlag: 'megaphone', offen: 'info'};

/* ------------------------------------------------------------------ Bausteine (Stil wie #15–#24) */

const In: React.FC<{at: number; children: React.ReactNode; dx?: number; dy?: number; style?: React.CSSProperties; out?: number}> = ({at, children, dx = 0, dy = 30, style, out = 1}) => {
	const s = useSpring(at, 13, 180);
	const frame = useCurrentFrame();
	if (frame < at - 1) return null;
	return <div style={{position: 'absolute', opacity: Math.min(1, s * 1.7) * out, translate: `${(1 - s) * dx}px ${(1 - s) * dy}px`, scale: String(0.92 + 0.08 * s), ...style}}>{children}</div>;
};

const SceneTag: React.FC<{text: string; color: string; icon: P2IconName}> = ({text, color, icon}) => <TopTag text={text} color={color} icon={<P2Icon name={icon} size={30} color={ACCENT.ink} stroke={2.6} />} />;

const QMark: React.FC<{size?: number; color?: string}> = ({size = 30, color = KAT_COLOR.offen}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size * 0.66, color, lineHeight: 1, flexShrink: 0}}>?</div>
);

const Check: React.FC<{size?: number; color?: string}> = ({size = 30, color = LG.green}) => (
	<div style={{width: size, height: size, borderRadius: size / 2, background: withAlpha(color, 0.18), border: `2.5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
		<P2Icon name="check" size={size * 0.72} color={color} stroke={3.2} />
	</div>
);

export const KatChip: React.FC<{kind: Kategorie; text?: string; size?: number}> = ({kind, text, size = 20}) => {
	const c = KAT_COLOR[kind];
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 7, padding: `${size * 0.22}px ${size * 0.55}px`, borderRadius: size * 0.5, background: 'rgba(8,10,28,0.92)', boxShadow: `inset 0 0 0 100px ${withAlpha(c, 0.12)}`, border: `2px solid ${withAlpha(c, 0.75)}`}}>
			{kind === 'offen' ? <QMark size={size * 1.05} /> : <P2Icon name={KAT_ICON[kind]} size={size * 1.05} color={c} stroke={2.6} />}
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{text ?? KATEGORIE_LABEL[kind]}</span>
		</div>
	);
};

/** Räumliche Zahl: gestapelte Schatten als Extrusion, weiche Lichtkante, Schlagschatten. */
const Extruded: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number}> = ({text, size, color, side = '#6B4E00', depth = 10, glow = 0.35}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: -size * 0.035, color, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.7), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`}}>
			{text}
		</span>
	);
};

/** Zähler: läuft vom Erscheinen (`from`) bis zum gesprochenen Wert (`to`) – kein stehendes „0“. */
const count = (frame: number, value: number, from: number, to: number) => Math.round(interpolate(frame, [from, Math.max(from + 6, to)], [Math.min(value, 1), value], {...clamp, easing: EASE_OUT}));

const NightBg: React.FC<{seed: string}> = ({seed}) => (
	<>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 60% at 50% 28%, #262C72 0%, #141848 52%, #070A20 100%)'}} />
		<Stars seed={seed} n={44} height={620} />
	</>
);

/** „Dokumentenwelt“: helleres Blau mit Raster und langsam treibenden Blättern (abstrakt, ohne Text). */
const DocWorld: React.FC<{seed: string; tint?: string}> = ({seed, tint = '#1E2766'}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse 110% 70% at 50% 40%, ${tint} 0%, #151B4C 55%, #0B0F2E 100%)`, overflow: 'hidden'}}>
			<AbsoluteFill style={{backgroundImage: `linear-gradient(${withAlpha('#9FB4FF', 0.06)} 2px, transparent 2px), linear-gradient(90deg, ${withAlpha('#9FB4FF', 0.06)} 2px, transparent 2px)`, backgroundSize: '72px 72px', translate: `0 ${(frame * 0.6) % 72}px`}} />
			{new Array(9).fill(0).map((_, i) => {
				const x = random(`${seed}x${i}`) * 1080;
				const y = random(`${seed}y${i}`) * 1900;
				const r = (random(`${seed}r${i}`) - 0.5) * 30;
				const dy = -frame * (0.3 + random(`${seed}s${i}`) * 0.5);
				return (
					<div key={i} style={{position: 'absolute', left: x - 70, top: ((y + dy) % 1950 + 1950) % 1950 - 60, width: 140, height: 180, borderRadius: 8, background: withAlpha('#DCE3FF', 0.05), border: `1px solid ${withAlpha('#DCE3FF', 0.1)}`, rotate: `${r}deg`}}>
						{[0.2, 0.34, 0.48, 0.62].map((t) => (
							<div key={t} style={{position: 'absolute', left: 16, top: 180 * t, width: 100 - t * 60, height: 6, borderRadius: 3, background: withAlpha('#DCE3FF', 0.08)}} />
						))}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const SmallNote: React.FC<{text: string; top: number; color?: string}> = ({text, top, color = withAlpha('#FFFFFF', 0.7)}) => (
	<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color, textShadow: '0 2px 8px rgba(0,0,0,0.9)'}}>{text}</div>
);

const Illu: React.FC<{text?: string; top: number; left?: number}> = ({text = 'ILLUSTRATION', top, left = LAYOUT.left}) => (
	<div style={{position: 'absolute', left, top, padding: '4px 10px', borderRadius: 8, background: 'rgba(8,10,28,0.8)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.8), whiteSpace: 'nowrap'}}>{text}</div>
);

/** Panel mit Glas-Optik. */
const Panel: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({color, children, style}) => (
	<div style={{borderRadius: 22, background: 'linear-gradient(165deg, rgba(26,32,84,0.96) 0%, rgba(12,16,46,0.96) 100%)', border: `3px solid ${withAlpha(color, 0.8)}`, boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 26px ${withAlpha(color, 0.18)}, inset 0 1px 0 rgba(255,255,255,0.14)`, ...style}}>{children}</div>
);

/* ------------------------------------------------------------------ Titelbild (= erste Szene) */

/**
 * Titelbild (Video-Frame 0 und PNG, nach COVER_ZONE): Serientitel, Kicker „BERGER STRASSE · FRANKFURT-NORDEND“, Schlagzeile „SCHON WIEDER /
 * EINE EXPLOSION!“, abstrahierte Gastronomie-Front (ILLUSTRATION) vor der nächtlichen Skyline, Plakette „GEWALT AUF BESTELLUNG?“, Logo + Account;
 * im PNG zusätzlich die Themenzeile. Keine Explosion, kein Feuer, kein Tatort-Nachbau. `morph` blendet die Texte aus und hebt die Skyline an.
 */
export const ExplosionCover: React.FC<{morph?: number; thumbnail?: boolean; meta?: number}> = ({morph = 0, thumbnail = false, meta = 1}) => {
	const frame = useCurrentFrame();
	const L = EXPLOSION_COVER_LAYOUT;
	const m = EASE_IN_OUT(Math.min(1, Math.max(0, morph)));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="ex-cover" />
			<div style={{position: 'absolute', left: -150, top: 230 - 60 * m, scale: String(1 + 0.12 * m), opacity: 0.85}}>
				<FrankfurtSkyline width={1380} litRatio={0.5} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 1040, height: 900, background: 'linear-gradient(rgba(6,8,24,0) 0%, #0A0C24 22%, #070A1E 100%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,${0.45 * text}) 0%, rgba(6,8,24,${0.15 * text}) 14%, rgba(6,8,24,${0.72 * text}) 25%, rgba(6,8,24,${0.78 * text}) 44%, rgba(6,8,24,${0.3 * text}) 54%, rgba(6,8,24,${0.55 * text}) 64%, rgba(6,8,24,${0.85 * text}) 100%)`}} />
			<div style={{opacity: text, translate: `0 ${(1 - text) * -30}px`}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 50, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
						FRANKFURT
						<br />
						ERKLÄRT
					</div>
					<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 20, right: L.sideMin - 20, top: L.kickerTop, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.kickerSize, lineHeight: 1.2, letterSpacing: 1, color: LG.frankfurt, whiteSpace: 'nowrap', textShadow: '0 8px 26px rgba(0,0,0,0.9)'}}>{COVER.kicker}</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.heroTop + bob, height: L.heroBottom - L.heroTop, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: L.bigSize, lineHeight: 1.04, letterSpacing: -1, textShadow: '0 20px 50px rgba(0,0,0,0.85)'}}>
					<span style={{color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.big[0]}</span>
					<span style={{color: YELLOW, whiteSpace: 'nowrap'}}>{COVER.big[1]}</span>
				</div>
				<div style={{position: 'absolute', left: (1080 - L.frontWidth) / 2, top: L.frontTop, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.6))'}}>
					<LokalFront width={L.frontWidth} pane={1} sockel={1} />
					<div style={{position: 'absolute', right: -8, top: -14, padding: '3px 9px', borderRadius: 7, background: 'rgba(8,10,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, letterSpacing: 1.1, color: withAlpha('#FFFFFF', 0.8)}}>ILLUSTRATION</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.tagTop, height: L.tagBottom - L.tagTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 30, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.amber}`}}>
						<P2Icon name="alert" size={30} color={LG.amber} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 0.5, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.tag}</span>
					</div>
				</div>
				<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: meta}}>
					<BrandLogo size={52} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt(NEWS)}</span>
				</div>
				{thumbnail ? (
					<div style={{position: 'absolute', left: L.sideMin - 30, right: L.sideMin - 30, top: L.thumbTop, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${YELLOW}`}}>
							<P2Icon name="doc" size={30} color={YELLOW} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 1: Einstieg – Skyline → Nordend-Straße */

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 40);
	const morphAt = e1.from - 4;
	const morph = interpolate(frame, [morphAt, morphAt + 14], [0, 1], clamp);
	const meta = interpolate(frame, [e1.from - 10, e1.from], [1, 0], clamp);
	const after = frame >= morphAt + 10;
	const atExpl = Math.max(morphAt + 8, wordFrame(cues, 'Explosion', e1.from + 14) - 4);
	const atBerger = Math.max(atExpl + 8, wordFrame(cues, 'Berger', e1.from + 30) - 4);
	const atNachts = Math.max(atBerger + 8, wordFrame(cues, 'Nachts', atBerger + 20) - 4);
	const atLokal = Math.max(atNachts + 6, wordFrame(cues, 'Lokal', atNachts + 16) - 4);
	const atNordend = Math.max(atLokal + 4, wordFrame(cues, 'Nordend', atLokal + 12) - 4);
	// Skyline → Straße: Straße blendet ab „Berger“ ein, Kamera fährt in die Straße und schwenkt zum symbolischen Lokal
	const street = interpolate(frame, [atBerger - 4, atBerger + 12], [0, 1], {...clamp, easing: EASE_OUT});
	const dolly = interpolate(frame, [atBerger - 4, atLokal + 4, durationInFrames + 8], [0, 15, 18], {...clamp, easing: EASE_IN_OUT});
	const pan = interpolate(frame, [atNachts, atLokal + 8], [0, 1.6], {...clamp, easing: EASE_IN_OUT});
	const focus = interpolate(frame, [atLokal, atLokal + 10], [0, 1], clamp);
	const [tx, ty] = nordendTargetPoint(dolly, pan, 4.6);
	return (
		<AbsoluteFill>
			{after ? (
				<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
					<NightBg seed="ex-e" />
					<div style={{position: 'absolute', left: -150, top: 170 - 40 * street, scale: String(1.12 + 0.1 * street), opacity: 0.85 * (1 - 0.65 * street), translate: `${-30 * interpolate(frame, [0, durationInFrames], [0, 1], clamp)}px 0`}}>
						<FrankfurtSkyline width={1380} litRatio={0.5} />
					</div>
					<AbsoluteFill style={{opacity: street}}>
						<NordendStreet dolly={dolly} pan={pan} focus={focus} />
					</AbsoluteFill>
					<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.82) 0%, rgba(6,8,24,0.3) 30%, rgba(6,8,24,0.05) 46%, rgba(6,8,24,0.1) 62%, rgba(6,8,24,0.82) 100%)'}} />
				</AbsoluteFill>
			) : null}
			{frame < morphAt + 16 ? (
				<AbsoluteFill style={{opacity: after ? interpolate(frame, [morphAt + 10, morphAt + 16], [1, 0], clamp) : 1}}>
					<ExplosionCover morph={morph} meta={meta} />
				</AbsoluteFill>
			) : null}
			{after ? (
				<>
					<SceneTag text="BERGER STRASSE · NORDEND" color={LG.frankfurt} icon="pin" />
					<In at={atExpl} dy={26} style={{left: 0, width: 1080, top: 372, display: 'flex', justifyContent: 'center'}}>
						<Type3D lines={['ERNEUTE', 'EXPLOSION']} size={96} color={YELLOW} side="#6B4E00" depth={12} rx={8} ry={-6} />
					</In>
					<In at={atNachts} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 590, display: 'flex', justifyContent: 'center'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${withAlpha('#FFFFFF', 0.35)}`}}>
							<P2Icon name="clock" size={32} color={LG.frankfurt} />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>{`${EREIGNIS.date} · ${EREIGNIS.zeit.toUpperCase()}`}</span>
						</div>
					</In>
					{focus > 0 ? (
						<div style={{position: 'absolute', left: Math.min(900, Math.max(180, tx)), top: ty, translate: '-50% -100%', opacity: focus, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
							<div style={{padding: '6px 16px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap', boxShadow: `0 0 22px ${withAlpha(LG.amber, 0.4)}`}}>EIN LOKAL</div>
							<div style={{width: 3, height: 50, background: `linear-gradient(${LG.amber}, ${withAlpha(LG.amber, 0.1)})`}} />
						</div>
					) : null}
					<In at={atNordend} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1180, display: 'flex', justifyContent: 'center', gap: 12}}>
						<KatChip kind="ereignis" size={22} />
					</In>
					<Illu text="ILLUSTRATION · SYMBOLISCHE STRASSE" top={1240} left={LAYOUT.left + 250} />
					<Sfx name="whoosh" at={morphAt + 2} volume={0.35} />
					<Sfx name="softImpact" at={atExpl} volume={0.3} />
					<Sfx name="whoosh" at={atBerger} volume={0.3} />
					<Sfx name="tick" at={atNachts} volume={0.4} />
					<Sfx name="blip" at={atLokal} volume={0.4} />
				</>
			) : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 2: Lokal-Front + Status */

export const LokalScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e2 = cue(cues, 'e2', 0);
	const atVerl = Math.max(2, wordFrame(cues, 'Verletzten', e2.from + 14) - 4);
	const atScheibe = Math.max(atVerl + 6, wordFrame(cues, 'Scheibe', e2.from + 30) - 4);
	const atSockel = Math.max(atScheibe + 6, wordFrame(cues, 'Mauersockel', e2.from + 44) - 4);
	const atFest = Math.max(atSockel + 6, wordFrame(cues, 'Festnahme', e2.from + 70) - 4);
	const pane = interpolate(frame, [atScheibe, atScheibe + 8], [0, 1], clamp);
	const sockel = interpolate(frame, [atSockel, atSockel + 8], [0, 1], clamp);
	const zoom = interpolate(frame, [0, durationInFrames], [1, 1.05], clamp);
	const STATUS: {t: string; at: number; icon: 'check' | 'q' | 'doc'}[] = [
		{t: EREIGNIS.status[0], at: atVerl, icon: 'check'},
		{t: EREIGNIS.status[1], at: atFest, icon: 'doc'},
		{t: EREIGNIS.status[2], at: atFest + 6, icon: 'q'},
	];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{filter: 'blur(5px)', opacity: 0.55}}>
				<NordendStreet dolly={18 + frame / 40} pan={1.6} focus={0} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.85) 0%, rgba(6,8,24,0.45) 30%, rgba(6,8,24,0.4) 60%, rgba(6,8,24,0.88) 100%)'}} />
			<SceneTag text="LAUT POLIZEI · 03.12.2026" color={KAT_COLOR.ereignis} icon="doc" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text, letterSpacing: 0.5}}>ERNEUTE EXPLOSION</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: LG.frankfurt}}>FRANKFURT-NORDEND</span>
			</div>
			<div style={{position: 'absolute', left: (1080 - 600) / 2, top: 446, scale: String(zoom), filter: 'drop-shadow(0 24px 50px rgba(0,0,0,0.6))'}}>
				<LokalFront width={600} pane={pane} sockel={sockel} />
				<Illu text="ILLUSTRATION · KEIN NACHBAU DES LOKALS" top={-16} left={290} />
				{pane > 0 ? (
					<div style={{position: 'absolute', left: 22, top: 221, opacity: pane, translate: `0 ${(1 - pane) * 12}px`, padding: '6px 14px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>
						{EREIGNIS.schaeden[0].toUpperCase()}
					</div>
				) : null}
				{sockel > 0 ? (
					<div style={{position: 'absolute', right: 0, top: 456, opacity: sockel, translate: `0 ${(1 - sockel) * 12}px`, padding: '6px 14px', borderRadius: 12, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.amber}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>
						{EREIGNIS.schaeden[1].toUpperCase()}
					</div>
				) : null}
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 990, display: 'flex', flexDirection: 'column', gap: 12}}>
				{STATUS.map((s) => (
					<In key={s.t} at={s.at} dx={-30} dy={0} style={{position: 'relative'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '8px 18px', borderRadius: 16, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${withAlpha(s.icon === 'check' ? LG.green : s.icon === 'q' ? KAT_COLOR.offen : LG.frankfurt, 0.75)}`}}>
							{s.icon === 'check' ? <Check size={34} /> : s.icon === 'q' ? <QMark size={34} /> : <P2Icon name="doc" size={34} color={LG.frankfurt} />}
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, whiteSpace: 'nowrap'}}>{s.t.toUpperCase()}</span>
						</div>
					</In>
				))}
			</div>
			<SmallNote text={`Ermittlungen: ${EREIGNIS.ermittler}`} top={1222} />
			<Sfx name="pop" at={atVerl} volume={0.4} />
			<Sfx name="click" at={atScheibe} volume={0.45} />
			<Sfx name="click" at={atSockel} volume={0.45} />
			<Sfx name="pop" at={atFest} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 3: Vorgeschichte September */

const RM_ANCHOR: [number, number] = [540, 930];
const RM_CAM_A: PlaneCamera = {x: (RM_CENTER.frankfurt[0] + RM_CENTER.offenbach[0]) / 2, y: 520, zoom: 1.05, tilt: 50, rotate: -8};
const RM_CAM_B: PlaneCamera = {x: (RM_CENTER.frankfurt[0] + RM_CENTER.offenbach[0]) / 2 - 20, y: 540, zoom: 1.18, tilt: 54, rotate: -12};

const CalendarCard: React.FC<{width: number; marked: readonly number[]; on: (d: number) => number; focus?: number}> = ({width, marked, on, focus = -1}) => {
	const frame = useCurrentFrame();
	// September 2026 beginnt an einem Dienstag (Mo = 0 → Offset 1)
	const offset = 1;
	const cell = (width - 36) / 7;
	return (
		<Panel color={KAT_COLOR.historisch} style={{width, padding: '14px 18px 16px', boxSizing: 'border-box'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8}}>
				<P2Icon name="clock" size={30} color={KAT_COLOR.historisch} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1.5, color: COLORS.text}}>{SEPTEMBER.monat}</span>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`, rowGap: 3}}>
				{['M', 'D', 'M', 'D', 'F', 'S', 'S'].map((d, i) => (
					<span key={`h${i}`} style={{textAlign: 'center', fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, color: COLORS.textMuted}}>{d}</span>
				))}
				{new Array(offset).fill(0).map((_, i) => (
					<span key={`o${i}`} />
				))}
				{new Array(30).fill(0).map((_, i) => {
					const d = i + 1;
					const isM = marked.includes(d);
					const o = isM ? on(d) : 0;
					const f = d === focus ? 0.5 + 0.5 * Math.sin(frame / 5) : 0;
					return (
						<div key={d} style={{height: cell * 0.62, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
							{isM ? <div style={{position: 'absolute', width: cell * 0.66, height: cell * 0.58, borderRadius: 10, background: withAlpha(KAT_COLOR.historisch, 0.35 * o), border: `2.5px solid ${withAlpha(KAT_COLOR.historisch, o)}`, scale: String(0.6 + 0.4 * o), boxShadow: `0 0 ${10 + 14 * f}px ${withAlpha(KAT_COLOR.historisch, 0.6 * o)}`}} /> : null}
							<span style={{position: 'relative', fontFamily: FONTS.heading, fontWeight: isM && o > 0.5 ? 900 : 700, fontSize: 19, color: isM && o > 0.5 ? '#FFFFFF' : withAlpha('#FFFFFF', 0.55)}}>{d}</span>
						</div>
					);
				})}
			</div>
		</Panel>
	);
};

const FileIcon: React.FC<{size: number; color: string; on: number; i: number}> = ({size, color, on, i}) => (
	<div style={{width: size, height: size * 1.25, opacity: on, scale: String(0.5 + 0.5 * on), translate: `0 ${(1 - on) * 20}px`, rotate: `${(i - 2) * 3}deg`}}>
		<svg width={size} height={size * 1.25} viewBox="0 0 40 50">
			<path d="M4 2 H28 L36 10 V48 H4 Z" fill="#232C6A" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
			<path d="M28 2 V10 H36" fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
			{[18, 25, 32, 39].map((y) => (
				<line key={y} x1={10} x2={y === 39 ? 22 : 30} y1={y} y2={y} stroke={withAlpha('#FFFFFF', 0.45)} strokeWidth={2.4} strokeLinecap="round" />
			))}
		</svg>
	</div>
);

export const SeptemberScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const s1 = cue(cues, 's1', 0);
	const s2 = cue(cues, 's2', 60);
	const s3 = cue(cues, 's3', 140);
	const atSept = Math.max(2, wordFrame(cues, 'September', s1.from + 20) - 6);
	const atFuenf = Math.max(atSept + 6, wordFrame(cues, 'fünf', s2.from + 20) - 4);
	const atRhein = Math.max(atFuenf + 6, wordFrame(cues, 'Rhein', s2.from + 46) - 4);
	const atJug = Math.max(atRhein + 6, wordFrame(cues, 'Jugendliche', s3.from + 6) - 4);
	const atFest = Math.max(atJug + 6, wordFrame(cues, 'festgenommen', s3.from + 30) - 4);
	const cam = interpolateCamera(frame, [{frame: 0, cam: RM_CAM_A}, {frame: durationInFrames, cam: RM_CAM_B}], EASE_IN_OUT);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const cityOn = on(atRhein - 8);
	const billboards: PlaneBillboard[] = [
		{key: 'ff', x: RM_CENTER.frankfurt[0] - 60, y: RM_CENTER.frankfurt[1] - 60, z: 6, node: <CityTag name="FRANKFURT" color={LG.frankfurt} on={on(Math.min(atRhein - 8, 8))} />},
		{key: 'of', x: RM_CENTER.offenbach[0] + 20, y: RM_CENTER.offenbach[1] + 10, z: 6, node: <CityTag name="OFFENBACH" color={LG.offenbach} on={cityOn} />},
	];
	const fileOn = (i: number) => on(atFuenf + i * 3);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 50%, #232A6E 0%, #111444 52%, #060920 100%)'}} />
			<Stars seed="ex-sep" n={30} height={420} />
			<RheinMainPlane camera={cam} anchor={RM_ANCHOR} ff={1} of={0.35 + 0.65 * cityOn} river={1} billboards={billboards} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.85) 0%, rgba(6,8,24,0.4) 30%, rgba(6,8,24,0.05) 48%, rgba(6,8,24,0.1) 62%, rgba(6,8,24,0.85) 100%)'}} />
			<SceneTag text="VORGESCHICHTE · SEPTEMBER" color={KAT_COLOR.historisch} icon="clock" />
			<In at={2} dy={24} style={{left: LAYOUT.left, top: 370}}>
				<CalendarCard width={420} marked={SEPTEMBER.tage} on={(d) => (d === 17 ? on(atSept) : on(atFuenf + (d === 13 ? 0 : 4)))} focus={17} />
			</In>
			<In at={Math.max(4, atSept - 2)} dy={24} style={{left: LAYOUT.left + 440, top: 370, width: LAYOUT.width - 440}}>
				<Panel color={KAT_COLOR.historisch} style={{padding: '14px 18px', boxSizing: 'border-box', height: 336, display: 'flex', flexDirection: 'column'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
						<Extruded text={String(count(frame, SEPTEMBER.faelle, Math.max(4, atSept - 2), atFuenf + 4))} size={118} color={YELLOW} depth={10} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.08, color: COLORS.text}}>
							DAMALS
							<br />
							UNTERSUCHTE
							<br />
							FÄLLE
						</span>
					</div>
					<div style={{display: 'flex', gap: 10, marginTop: 14, justifyContent: 'center'}}>
						{new Array(SEPTEMBER.faelle).fill(0).map((_, i) => (
							<FileIcon key={i} size={50} color={KAT_COLOR.historisch} on={fileOn(i)} i={i} />
						))}
					</div>
					<span style={{marginTop: 'auto', fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted, lineHeight: 1.2}}>laut Innenministerium (18.09.) · Rhein-Main-Gebiet</span>
				</Panel>
			</In>
			<In at={atSept + 4} dy={14} style={{left: LAYOUT.left, top: 724, width: 420}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderRadius: 14, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${withAlpha(KAT_COLOR.historisch, 0.8)}`}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: KAT_COLOR.historisch, whiteSpace: 'nowrap'}}>17.09.</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 22, color: COLORS.text, whiteSpace: 'nowrap'}}>DASSELBE LOKAL</span>
				</div>
			</In>
			<In at={atJug} dy={26} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1096}}>
				<Panel color={KAT_COLOR.historisch} style={{padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 18}}>
					<div style={{display: 'flex', gap: 6}}>
						{[0, 1].map((i) => (
							<div key={i} style={{opacity: on(atJug + i * 4), scale: String(0.6 + 0.4 * on(atJug + i * 4))}}>
								<PersonGlyph size={56} color={KAT_COLOR.historisch} />
							</div>
						))}
					</div>
					<div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: COLORS.text}}>
							<span style={{color: YELLOW}}>{SEPTEMBER.festgenommen}</span> {SEPTEMBER.festgenommenLabel}
						</span>
						<div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: on(atFest)}}>
							<KatChip kind="historisch" text="STAND SEPTEMBER 2026" size={18} />
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>Tatverdacht ≠ Schuld</span>
						</div>
					</div>
				</Panel>
			</In>
			<SmallNote text="Keine Tatorte, keine Routen · Karte: © OpenStreetMap-Mitwirkende" top={1222} />
			<Sfx name="paper" at={2} volume={0.35} />
			<Sfx name="tick" at={atSept} volume={0.45} />
			<Sfx name="softImpact" at={atFuenf} volume={0.3} />
			<Sfx name="blip" at={atRhein} volume={0.4} />
			<Sfx name="pop" at={atJug} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: November – Zeitleiste + zwei Personensymbole */

export const NovemberScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const n1 = cue(cues, 'n1', 0);
	const n2 = cue(cues, 'n2', 70);
	const atNov = Math.max(2, wordFrame(cues, 'November', n1.from + 4) - 6);
	const atVerh = Math.max(atNov + 6, wordFrame(cues, 'verhinderte', n1.from + 14) - 4);
	const atZwei = Math.max(atVerh + 8, n2.from - 2);
	const at17 = Math.max(atZwei + 4, wordFrame(cues, '17', n2.from + 20) - 4);
	const at20 = Math.max(at17 + 4, wordFrame(cues, '20', n2.from + 28) - 4);
	const atHaft = Math.max(at20 + 4, wordFrame(cues, 'U-Haft', n2.from + 50) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const tl = TIMELINE.map((t) => ({date: t.date, title: t.title, sub: t.sub, color: KAT_COLOR[t.kind]}));
	const tlOn = (i: number) => (i === 0 ? on(2) : i === 1 ? on(atNov) : i === 2 ? on(atHaft) : on(atNov + 4) * 0.55 + 0.45 * on(atHaft));
	const draw = interpolate(frame, [0, atNov + 6, atHaft + 10], [0.2, 0.55, 1], {...clamp, easing: EASE_OUT});
	const stamp = springIn({frame, fps: 30, delay: atVerh, damping: 12, stiffness: 220});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DocWorld seed="ex-nov" tint="#251F66" />
			<SceneTag text="NOVEMBER · DASSELBE LOKAL" color={KAT_COLOR.historisch} icon="clock" />
			<div style={{position: 'absolute', left: 64, top: 384}}>
				<CaseTimeline width={900} items={tl} draw={draw} on={tlOn} focus={frame < atHaft ? 1 : 2} />
			</div>
			<In at={atVerh} dy={0} style={{left: LAYOUT.left, width: LAYOUT.width, top: 688, display: 'flex', justifyContent: 'center'}}>
				<div style={{rotate: `${-4 + 4 * (1 - stamp)}deg`, scale: String(1.25 - 0.25 * stamp), padding: '10px 26px', borderRadius: 14, border: `5px solid ${KAT_COLOR.historisch}`, background: withAlpha(KAT_COLOR.historisch, 0.14), fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, letterSpacing: 1.5, color: '#FFFFFF', whiteSpace: 'nowrap'}}>TAT LAUT POLIZEI VERHINDERT</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 800, display: 'flex', justifyContent: 'center', gap: 70}}>
				{NOVEMBER.alter.map((a, i) => {
					const at = i === 0 ? at17 : at20;
					const o = on(atZwei + i * 3);
					const hi = on(at);
					return (
						<div key={a} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: o, translate: `0 ${(1 - o) * 30}px`}}>
							<div style={{width: 170, height: 170, borderRadius: 85, background: withAlpha(KAT_COLOR.historisch, 0.12), border: `3px solid ${withAlpha(KAT_COLOR.historisch, 0.6 + 0.4 * hi)}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', boxShadow: `0 0 ${20 * hi}px ${withAlpha(KAT_COLOR.historisch, 0.5)}`}}>
								<PersonGlyph size={120} color={withAlpha('#C9B8FF', 0.9)} />
							</div>
							<div style={{display: 'flex', alignItems: 'baseline', gap: 8, opacity: 0.4 + 0.6 * hi}}>
								<Extruded text={String(a)} size={78} color={YELLOW} depth={8} />
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>JAHRE</span>
							</div>
						</div>
					);
				})}
			</div>
			<In at={atHaft} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1112}}>
				<Panel color={KAT_COLOR.historisch} style={{padding: '12px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, textAlign: 'center'}}>{NOVEMBER.meldestand.toUpperCase()}</span>
					<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
						<KatChip kind="historisch" text="NOVEMBER-FALL · NICHT DIE HEUTIGE TAT" size={17} />
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>Tatverdacht ≠ Schuld</span>
					</div>
				</Panel>
			</In>
			<SmallNote text="Symbolische Personen – keine echten Personen, keine Gesichter" top={1222} />
			<Sfx name="tick" at={atNov} volume={0.45} />
			<Sfx name="stamp" at={atVerh} volume={0.45} />
			<Sfx name="pop" at={at17} volume={0.4} />
			<Sfx name="pop" at={at20} volume={0.4} />
			<Sfx name="paper" at={atHaft} volume={0.35} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Violence as a Service */

const ShadowClient: React.FC<{size: number}> = ({size}) => (
	<div style={{position: 'relative', width: size, height: size * 1.15}}>
		<div style={{position: 'absolute', inset: 0, filter: 'blur(3px)', opacity: 0.85}}>
			<PersonGlyph size={size} color="#2A2F5E" />
		</div>
		<div style={{position: 'absolute', left: '50%', top: '18%', translate: '-50% 0'}}>
			<QMark size={size * 0.36} color="#C9D4FF" />
		</div>
	</div>
);

export const VaasScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const v1 = cue(cues, 'v1', 0);
	const v2 = cue(cues, 'v2', 90);
	const atViol = Math.max(2, wordFrame(cues, 'Violence', v1.from + 30) - 6);
	const atGewalt = Math.max(atViol + 10, wordFrame(cues, 'Gewalt', v1.from + 60) - 4);
	const atKrim = Math.max(atGewalt + 8, wordFrame(cues, 'Kriminelle', v2.from + 2) - 4);
	const atJunge = Math.max(atKrim + 8, wordFrame(cues, 'junge', v2.from + 40) - 4);
	const flip = interpolate(frame, [atGewalt - 2, atGewalt + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const up = interpolate(frame, [atKrim - 6, atKrim + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const sway = Math.sin(frame / 30) * 6;
	const arrow = interpolate(frame, [atKrim + 8, atJunge], [0, 1], {...clamp, easing: EASE_OUT});
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DocWorld seed="ex-vaas" tint="#2A1D5E" />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 34%, rgba(255,90,110,0.14) 0%, rgba(0,0,0,0) 70%)'}} />
			<SceneTag text="ERMITTLUNGSANSATZ" color={KAT_COLOR.ansatz} icon="info" />
			<In at={2} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 372, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<KatChip kind="ansatz" size={22} />
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted}}>{`laut ${VAAS.quelleAnsatz}: Ermittler ordnen die Tat derzeit zu`}</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: 0, width: 1080, top: 590 - 150 * up, display: 'flex', justifyContent: 'center', scale: String(1 - 0.2 * up)}}>
				<div style={{position: 'relative', height: 250, width: 1000}}>
					<div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: on(Math.min(atViol, 14)) * (1 - flip), translate: `0 ${-40 * flip}px`, scale: String(0.86 + 0.14 * on(Math.min(atViol, 14)))}}>
						<Type3D lines={[...VAAS.begriff]} size={104} color="#FFFFFF" side="#6A1F33" depth={14} rx={10 - 18 * flip} ry={-8 + sway * 0.4} />
					</div>
					<div style={{position: 'absolute', inset: 0, top: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: flip, translate: `0 ${40 * (1 - flip)}px`}}>
						<Type3D lines={['GEWALT ALS', 'DIENSTLEISTUNG']} size={88} color={YELLOW} side="#6B4E00" depth={12} rx={4} ry={sway * 0.4} />
					</div>
				</div>
			</div>
			{up > 0 ? (
				<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 720, height: 520, opacity: up}}>
					<div style={{position: 'absolute', left: 0, top: 30, width: 360, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: on(atKrim)}}>
						<ShadowClient size={150} />
						<Panel color="#C9D4FF" style={{padding: '10px 16px', textAlign: 'center'}}>
							<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, lineHeight: 1.05}}>{VAAS.auftraggeber}</div>
							<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{VAAS.auftraggeberSub}</div>
						</Panel>
					</div>
					<svg width={240} height={120} style={{position: 'absolute', left: 313, top: 110, overflow: 'visible'}}>
						<path d="M10 60 L210 60" stroke={withAlpha('#FFFFFF', 0.25)} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
						<path d="M10 60 L210 60" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeDasharray="14 10" opacity={arrow > 0 ? 1 : 0} style={{clipPath: `inset(0 ${(1 - arrow) * 100}% 0 0)`}} />
						{arrow > 0.95 ? <path d="M196 46 L214 60 L196 74" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
						<text x={110} y={42} textAnchor="middle" fill={withAlpha('#FFFFFF', 0.8 * arrow)} style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, letterSpacing: 1.5}}>AUFTRAG</text>
					</svg>
					<div style={{position: 'absolute', right: 0, top: 30, width: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: on(atJunge - 6)}}>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: 172}}>
							{[0.8, 1, 0.85].map((s, i) => (
								<div key={i} style={{opacity: on(atJunge - 6 + i * 3)}}>
									<YouthSilhouette height={172 * s} color="#33407E" rim={withAlpha('#FF9A6B', 0.8)} />
								</div>
							))}
						</div>
						<Panel color="#FF9A6B" style={{padding: '10px 16px', textAlign: 'center'}}>
							<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, lineHeight: 1.05}}>{VAAS.angeworben}</div>
							<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>{VAAS.angeworbenSub}</div>
						</Panel>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted, opacity: on(atJunge)}}>{`Einordnung: ${VAAS.quelleEinordnung} · keine Wege, keine Beträge`}</div>
				</div>
			) : null}
			<SmallNote text="SYMBOLISCHE DARSTELLUNG – keine echten Personen" top={1222} />
			<Sfx name="whoosh" at={atViol} volume={0.35} />
			<Sfx name="typewriter" at={atGewalt} volume={0.3} />
			<Sfx name="pop" at={atKrim} volume={0.4} />
			<Sfx name="pop" at={atJunge} volume={0.4} />
			<Sfx name="softImpact" at={Math.min(durationInFrames - 10, atGewalt + 4)} volume={0.2} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: Risiken + Hilfe */

const RISK_ICON: P2IconName[] = ['alert', 'gavel', 'route'];

export const PraeventionScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const v3 = cue(cues, 'v3', 0);
	const v4 = cue(cues, 'v4', 70);
	const atVerl = Math.max(2, wordFrame(cues, 'Verletzungen', v3.from + 20) - 6);
	const atStraf = Math.max(atVerl + 6, wordFrame(cues, 'Strafverfahren', v3.from + 34) - 6);
	const atZuk = Math.max(atStraf + 6, wordFrame(cues, 'Zukunft', v3.from + 50) - 6);
	const atHilfe = Math.max(atZuk + 6, wordFrame(cues, 'Hilfe', v4.from) - 4);
	const atVer = Math.max(atHilfe + 4, wordFrame(cues, 'Vertrauenspersonen', v4.from + 14) - 4);
	const atBer = Math.max(atVer + 4, wordFrame(cues, 'Beratungsstellen', v4.from + 30) - 4);
	const atPol = Math.max(atBer + 4, wordFrame(cues, 'Polizei', v4.from + 46) - 4);
	const riskAt = [atVerl, atStraf, atZuk];
	const helpAt = [atVer, atBer, atPol];
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	const rise = interpolate(frame, [0, 20], [30, 0], {...clamp, easing: EASE_OUT});
	const helpUp = on(atHilfe - 4);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DocWorld seed="ex-pr" tint="#1C2A6A" />
			<SceneTag text="RISIKEN FÜR ANGEWORBENE" color="#FF9A6B" icon="alert" />
			<div style={{position: 'absolute', left: 70, top: 400 + rise, opacity: interpolate(frame, [0, 8], [0, 1], clamp)}}>
				<div style={{position: 'absolute', left: 30, top: 470, width: 260, height: 40, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 70%)'}} />
				<YouthSilhouette height={500} color="#2F3B7A" rim="#9FB4FF" />
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
				{riskAt.map((a, i) => {
					const o = on(a);
					const y = 470 + i * 152;
					return <path key={i} d={`M290 ${560 + i * 40} C 360 ${560 + i * 40}, 380 ${y + 40}, 440 ${y + 40}`} fill="none" stroke={withAlpha('#FF9A6B', 0.6)} strokeWidth={3} strokeDasharray="8 7" pathLength={1} opacity={o} />;
				})}
			</svg>
			<div style={{position: 'absolute', left: 440, width: 1080 - 440 - 150 + 60, top: 430 - 40 * helpUp, display: 'flex', flexDirection: 'column', gap: 18}}>
				{RISIKEN.map((r, i) => (
					<In key={r} at={riskAt[i]} dx={30} dy={0} style={{position: 'relative'}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.92)', border: `3px solid ${withAlpha('#FF9A6B', 0.8)}`, boxShadow: '0 16px 40px rgba(0,0,0,0.5)'}}>
							<div style={{width: 58, height: 58, borderRadius: 16, background: withAlpha('#FF9A6B', 0.16), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
								<P2Icon name={RISK_ICON[i]} size={38} color="#FF9A6B" stroke={2.6} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, lineHeight: 1.08, color: COLORS.text}}>{r}</span>
						</div>
					</In>
				))}
			</div>
			<In at={atHilfe} dy={40} style={{left: LAYOUT.left, width: LAYOUT.width, top: 960}}>
				<Panel color={LG.green} style={{padding: '14px 18px 16px'}}>
					<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, color: COLORS.text, letterSpacing: 0.5}}>HILFE HOLEN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>allgemeiner Hinweis</span>
					</div>
					<div style={{display: 'flex', gap: 12}}>
						{HILFE.map((h, i) => {
							const o = on(helpAt[i]);
							return (
								<div key={h.title} style={{flex: 1, padding: '12px 10px', borderRadius: 16, background: withAlpha(LG.green, 0.1 + 0.08 * o), border: `2px solid ${withAlpha(LG.green, 0.35 + 0.55 * o)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: 0.35 + 0.65 * o, scale: String(0.94 + 0.06 * o)}}>
									<P2Icon name={(['users', 'chat', 'shield'] as const)[i]} size={42} color={LG.green} stroke={2.6} />
									<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: i === 2 ? 30 : 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{i === 2 ? 'POLIZEI 110' : h.title.toUpperCase()}</span>
									<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{h.sub}</span>
								</div>
							);
						})}
					</div>
				</Panel>
			</In>
			<SmallNote text="Symbolische Figur – keine reale Person" top={1222} />
			{riskAt.map((a, i) => (
				<Sfx key={i} name="pop" at={a} volume={0.38} />
			))}
			<Sfx name="click" at={atHilfe} volume={0.45} />
			<Sfx name="click" at={atPol} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 7: Statistik-Dashboard 117 · 31 · 65 */

const StatCard: React.FC<{value: number; label: string; color: string; size: number; at: number; to: number; width: number; tilt?: number; note?: string}> = ({value, label, color, size, at, to, width, tilt = 0, note}) => {
	const frame = useCurrentFrame();
	const s = useSpring(at, 14, 170);
	if (frame < at - 1) return null;
	return (
		<div style={{width, opacity: Math.min(1, s * 1.6), transform: `perspective(1600px) rotateX(${(1 - s) * 40 + 6}deg) rotateY(${tilt}deg)`, transformOrigin: '50% 100%'}}>
			<Panel color={color} style={{padding: '16px 20px 14px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6}}>
				<Extruded text={String(count(frame, value, at, to))} size={size} color={color === LG.amber ? YELLOW : '#FFFFFF'} side={color === LG.amber ? '#6B4E00' : '#2A3570'} depth={10} glow={0.25} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.1, color: COLORS.text}}>{label}</span>
				{note ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 18, color: COLORS.textMuted}}>{note}</span> : null}
			</Panel>
		</div>
	);
};

export const StatistikScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const m1 = cue(cues, 'm1', 0);
	const m2 = cue(cues, 'm2', 100);
	const at117 = wordFrame(cues, '117', m1.from + 60);
	const atSach = Math.max(4, wordFrame(cues, 'Sachverhalte', at117 + 10) - 4);
	const atStand = Math.max(atSach + 6, wordFrame(cues, 'Stand', m2.from) - 4);
	const at31 = wordFrame(cues, '31', m2.from + 24);
	const at65 = wordFrame(cues, '65', m2.from + 50);
	const atPr = Math.max(at65 + 4, wordFrame(cues, 'Prüfung', at65 + 14) - 2);
	const on = (a: number) => interpolate(frame, [a, a + 9], [0, 1], clamp);
	// 117-Karte steht zuerst groß in der Bildmitte und rückt mit „Stand Anfang Oktober“ nach oben (kein leerer unterer Bildteil)
	const lift = interpolate(frame, [atStand - 8, atStand + 8], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DocWorld seed="ex-st" tint="#1E2A70" />
			<SceneTag text="HESSEN · STATISTIK" color={LG.amber} icon="doc" />
			<In at={0} dy={20} style={{left: LAYOUT.left, width: LAYOUT.width, top: 372}}>
				<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text, letterSpacing: 0.5}}>{STATISTIK.titel}</span>
					<P2Icon name="doc" size={40} color={LG.amber} />
				</div>
				<div style={{height: 4, borderRadius: 2, marginTop: 8, background: `linear-gradient(90deg, ${LG.amber}, ${withAlpha(LG.amber, 0)})`, width: `${100 * interpolate(frame, [0, 24], [0.1, 1], clamp)}%`}} />
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 470 + 190 * (1 - lift)}}>
				<StatCard value={STATISTIK.sachverhalte} label={STATISTIK.sachverhalteLabel.toUpperCase()} color={LG.amber} size={150} at={Math.max(2, Math.min(atSach - 16, 8))} to={at117 + 4} width={LAYOUT.width} note="Bekannt gewordene Fälle, Erfassung seit 2024" />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 790, display: 'flex', justifyContent: 'space-between'}}>
				<StatCard value={STATISTIK.bestaetigt} label={STATISTIK.bestaetigtLabel.toUpperCase()} color={LG.frankfurt} size={120} at={Math.max(atStand, at31 - 14)} to={at31 + 4} width={420} tilt={4} />
				<StatCard value={STATISTIK.pruefung} label={STATISTIK.pruefungLabel.toUpperCase()} color="#B794F6" size={120} at={Math.max(atStand + 4, at65 - 14)} to={at65 + 4} width={420} tilt={-4} />
			</div>
			<In at={atPr} dy={16} style={{left: LAYOUT.left, width: LAYOUT.width, top: 1104}}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center'}}>
					<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
						<KatChip kind="ereignis" text={STATISTIK.meldestand.toUpperCase()} size={19} />
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>{STATISTIK.quelle}</span>
					</div>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>{`Werte nicht addieren · ${STATISTIK.rest}`}</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1218, textAlign: 'center', opacity: on(atPr + 10), fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.8)}}>{STATISTIK.bund}</div>
			<Sfx name="softImpact" at={at117} volume={0.3} />
			<Sfx name="tick" at={at31} volume={0.4} />
			<Sfx name="tick" at={at65} volume={0.4} />
			<Sfx name="paper" at={atPr} volume={0.3} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 8: Innenministerkonferenz Hamburg */

const DE_ANCHOR: [number, number] = [540, 668];
const [FX, FY] = deXY(DE_ORTE.frankfurt);
const [HX, HY] = deXY(DE_ORTE.hamburg);
const DE_CAM_HESSEN: PlaneCamera = {x: FX, y: FY - 40, zoom: 0.9, tilt: 46, rotate: -4};
const DE_CAM_WIDE: PlaneCamera = {x: (FX + HX) / 2 + 10, y: (FY + HY) / 2, zoom: 0.5, tilt: 44, rotate: -2};

const MeasureRow: React.FC<{title: string; sub: string; color: string; on: number; icon: P2IconName}> = ({title, sub, color, on, icon}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', borderRadius: 14, background: withAlpha(color, 0.1), border: `2px solid ${withAlpha(color, 0.6)}`, opacity: on, translate: `0 ${(1 - on) * 14}px`}}>
		<P2Icon name={icon} size={30} color={color} stroke={2.6} />
		<div style={{display: 'flex', flexDirection: 'column'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.text, lineHeight: 1.08}}>{title}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 16, color: COLORS.textMuted, lineHeight: 1.15}}>{sub}</span>
		</div>
	</div>
);

export const ImkScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const m3 = cue(cues, 'm3', 0);
	const atImk = Math.max(2, wordFrame(cues, 'Innenministerkonferenz', m3.from + 4) - 6);
	const atHam = Math.max(atImk + 6, wordFrame(cues, 'Hamburg', m3.from + 30) - 4);
	const atFord = Math.max(atHam + 4, wordFrame(cues, 'fordert', m3.from + 40) - 4);
	const atStrat = Math.max(atFord + 4, wordFrame(cues, 'Strategie', m3.from + 66) - 4);
	const atErg = Math.max(atStrat + 4, wordFrame(cues, 'Ergebnisse', m3.from + 84) - 4);
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const cam = interpolateCamera(frame, [{frame: 0, cam: DE_CAM_HESSEN}, {frame: atHam + 10, cam: DE_CAM_WIDE}, {frame: durationInFrames + 10, cam: {...DE_CAM_WIDE, zoom: DE_CAM_WIDE.zoom * 1.04}}], EASE_IN_OUT);
	const markers: PlaneBillboard[] = [
		{key: 'he', x: FX, y: FY, z: 6, node: <CityPin name="HESSEN" color={LG.amber} on={on(0)} size={0.9} stem={50} />},
		{key: 'hh', x: HX, y: HY, z: 6, node: <CityPin name="HAMBURG" sub="IMK" color={LG.frankfurt} on={on(atHam)} size={0.9} stem={34} />},
	];
	const stamp = springIn({frame, fps: 30, delay: atErg, damping: 12, stiffness: 220});
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 110% 60% at 50% 40%, #252A70 0%, #111444 52%, #060920 100%)'}} />
			<Stars seed="ex-imk" n={30} height={400} />
			<GermanyPlane camera={cam} anchor={DE_ANCHOR} markers={markers} glow={1} stateBorders={0.3} overlay={<HessenHamburgOverlay hessen={on(0)} arc={interpolate(frame, [atHam - 6, atHam + 14], [0, 1], {...clamp, easing: EASE_OUT})} hamburg={on(atHam)} />} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.75) 0%, rgba(6,8,24,0.15) 22%, rgba(6,8,24,0.1) 40%, rgba(6,8,24,0.6) 52%, rgba(6,8,24,0.72) 100%)'}} />
			<SceneTag text="INNENMINISTERKONFERENZ" color={LG.frankfurt} icon="users" />
			<In at={atImk} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 370, display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '8px 18px', borderRadius: 16, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.frankfurt}`, textAlign: 'center'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: COLORS.text, whiteSpace: 'nowrap'}}>{`${IMK.nr}. ${IMK.titel} · ${IMK.ort}`}</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: LG.frankfurt}}>{IMK.datum}</div>
				</div>
			</In>
			<In at={atFord} dy={18} style={{left: LAYOUT.left, width: LAYOUT.width, top: 846, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 16, background: 'rgba(8,10,28,0.94)', border: `3px solid ${LG.amber}`}}>
					<P2Icon name="megaphone" size={32} color={LG.amber} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{IMK.forderung.toUpperCase()}</span>
				</div>
			</In>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 906, display: 'flex', gap: 12}}>
				<In at={8} dy={20} style={{position: 'relative', width: 390}}>
					<Panel color={KAT_COLOR.massnahme} style={{padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6}}>
						<KatChip kind="massnahme" text="BESTEHT BEREITS" size={18} />
						{MASSNAHMEN.map((m, i) => (
							<MeasureRow key={m.title} title={m.title} sub={m.sub} color={KAT_COLOR.massnahme} on={on(12 + i * 5)} icon="shield" />
						))}
					</Panel>
				</In>
				<In at={atStrat - 2} dy={20} style={{position: 'relative', width: 464}}>
					<Panel color={KAT_COLOR.vorschlag} style={{padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6}}>
						<KatChip kind="vorschlag" text="VORSCHLAG HESSENS" size={18} />
						{IMK.vorschlaege.map((v, i) => (
							<MeasureRow key={v.title} title={v.title} sub={v.sub} color={KAT_COLOR.vorschlag} on={on(atStrat + i * 4)} icon={(['chat', 'route', 'users'] as const)[i]} />
						))}
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 16, color: COLORS.textMuted, opacity: on(atStrat + 12), lineHeight: 1.15}}>{IMK.empfehlungen}</span>
					</Panel>
				</In>
			</div>
			{frame >= atErg - 1 ? (
				<div style={{position: 'absolute', left: 540, translate: '-50% 0', top: 1210, rotate: `${-5 + 5 * (1 - stamp)}deg`, scale: String(1.3 - 0.3 * stamp), opacity: Math.min(1, stamp * 1.6), padding: '6px 16px', borderRadius: 12, border: `4px solid ${KAT_COLOR.offen}`, background: 'rgba(8,10,28,0.92)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 1.2, color: KAT_COLOR.offen, whiteSpace: 'nowrap'}}>{IMK.beschluss.toUpperCase()}</div>
			) : null}
			<Sfx name="whoosh" at={atImk} volume={0.3} />
			<Sfx name="blip" at={atHam} volume={0.4} />
			<Sfx name="pop" at={atFord} volume={0.4} />
			<Sfx name="click" at={atStrat} volume={0.4} />
			<Sfx name="stamp" at={atErg} volume={0.4} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 9: Bestätigt / Noch offen */

export const OffenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o1 = cue(cues, 'o1', 0);
	const atDies = Math.max(8, wordFrame(cues, 'dieselben', o1.from + 30) - 6);
	const atAuf = Math.max(atDies + 4, wordFrame(cues, 'Auftraggeber', o1.from + 40) - 6);
	const atErm = Math.max(atAuf + 4, wordFrame(cues, 'Ermittlungen', o1.from + 70) - 6);
	const okAt = [2, 6, 10];
	const openAt = [atDies, atAuf, atErm];
	const on = (a: number) => interpolate(frame, [a, a + 8], [0, 1], clamp);
	const drift = interpolate(frame, [0, durationInFrames], [0, -40], clamp);
	const Col: React.FC<{title: string; color: string; items: readonly string[]; at: number[]; kind: 'ok' | 'q'}> = ({title, color, items, at, kind}) => (
		<Panel color={color} style={{flex: 1, padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 12}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
				{kind === 'ok' ? <Check size={36} /> : <QMark size={36} />}
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color, letterSpacing: 1}}>{title}</span>
			</div>
			{items.map((t, i) => (
				<div key={t} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 14, background: withAlpha(color, 0.1), border: `2px solid ${withAlpha(color, 0.5)}`, opacity: on(at[i]), translate: `${(1 - on(at[i])) * (kind === 'ok' ? -20 : 20)}px 0`}}>
					{kind === 'ok' ? <P2Icon name="check" size={26} color={color} stroke={3} /> : <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color}}>?</span>}
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.text, lineHeight: 1.1}}>{t}</span>
				</div>
			))}
		</Panel>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="ex-off" />
			<div style={{position: 'absolute', left: -150 + drift, top: 300, opacity: 0.7}}>
				<FrankfurtSkyline width={1400} litRatio={0.5} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.35) 26%, rgba(6,8,24,0.55) 50%, rgba(6,8,24,0.9) 100%)'}} />
			<SceneTag text="STAND 03.12.2026" color={YELLOW} icon="info" />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 640, display: 'flex', gap: 14}}>
				<Col title="BESTÄTIGT" color={LG.green} items={BESTAETIGT} at={okAt} kind="ok" />
				<Col title="NOCH OFFEN" color={KAT_COLOR.offen} items={OFFEN} at={openAt} kind="q" />
			</div>
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 1104, display: 'flex', justifyContent: 'center', opacity: on(atErm + 6)}}>
				<KatChip kind="offen" text="ZUSAMMENHANG MUSS ERMITTELT WERDEN" size={20} />
			</div>
			<SmallNote text={`Unschuldsvermutung gilt · ${STAND.label}`} top={1170} />
			{okAt.map((a, i) => (
				<Sfx key={`ok${i}`} name="click" at={a} volume={0.3} />
			))}
			{openAt.map((a, i) => (
				<Sfx key={`q${i}`} name="pop" at={a} volume={0.35} />
			))}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Outro: Kommentarfrage + Abo-Aufruf */

export const OutroScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atQ = Math.max(2, c.from - 2);
	const atNach = wordFrame(cues, 'Nachrichten', atQ + 60) - 6;
	const q = springIn({frame, fps, delay: atQ, damping: 13, stiffness: 180});
	const cta = springIn({frame, fps, delay: atNach, damping: 13, stiffness: 180});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	const dim = interpolate(frame, [atNach - 4, atNach + 10], [0.3, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<NightBg seed="ex-o" />
			<div style={{position: 'absolute', left: -120, top: 240, opacity: 0.55}}>
				<FrankfurtSkyline width={1320} litRatio={0.45} />
			</div>
			<AbsoluteFill style={{background: `linear-gradient(rgba(6,8,24,0.8) 0%, rgba(6,8,24,0.3) 24%, rgba(6,8,24,${0.25 + 0.25 * dim}) 45%, rgba(6,8,24,${0.3 + 0.3 * dim}) 75%, rgba(6,8,24,0.85) 100%)`}} />
			<div style={{position: 'absolute', left: LAYOUT.left, width: LAYOUT.width, top: 390, opacity: Math.min(1, q * 1.6) * (1 - 0.15 * dim), translate: `0 ${(1 - q) * 40}px`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderRadius: 26, background: 'rgba(8,10,28,0.94)', border: `3px solid ${YELLOW}`, boxShadow: '0 20px 50px rgba(0,0,0,0.55)'}}>
					<P2Icon name="chat" size={52} color={YELLOW} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, lineHeight: 1.1, color: COLORS.text}}>
						{OUTRO.question[0]}
						<br />
						{OUTRO.question[1]}
					</span>
				</div>
				<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{OUTRO.comment}</span>
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 740, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, cta * 2), translate: `0 ${(1 - cta) * 50}px`}}>
				<div style={{position: 'relative'}}>
					<BrandLogo size={200} ring={6 + Math.sin(frame / 4) * 3} />
					<div style={{position: 'absolute', left: '50%', bottom: -26, translate: '-50% 0', scale: String(press), width: 64, height: 64, borderRadius: 32, background: followed ? LG.green : RED, border: '4px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={followed ? 'check' : 'plus'} size={36} color="#FFFFFF" stroke={3.4} />
					</div>
				</div>
				<span style={{marginTop: 12, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: COLORS.text}}>{handleWithAt(NEWS)}</span>
				<div style={{padding: '12px 30px 14px', borderRadius: 20, background: RED, boxShadow: '0 20px 50px rgba(255,59,78,0.35)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFFFFF', scale: String(followed ? 1 + 0.035 * Math.sin((frame - atName) / 5) : 1)}}>FOLGEN</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: YELLOW}}>{OUTRO.line}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>{STAND.label}</span>
			</div>
			<Sfx name="pop" at={atQ} volume={0.5} />
			<Sfx name="pop" at={atNach} volume={0.5} />
			<Sfx name="click" at={atName + 2} volume={0.6} />
			<Sfx name="softImpact" at={Math.min(durationInFrames - 20, atName + 8)} volume={0.3} />
		</AbsoluteFill>
	);
};
