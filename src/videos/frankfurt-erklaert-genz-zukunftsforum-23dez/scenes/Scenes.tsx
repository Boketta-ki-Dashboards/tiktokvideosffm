import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {ZEIL_CAMS, ZeilWelt} from '../../../formats/frankfurt-erklaert/visuals/ZeilWelt';
import {clamp, EASE_IN_OUT, EASE_OUT, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Blende, ease, Karte, T, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, OUTRO, STAND} from '../content';
import {FORUM_COVER_LAYOUT} from '../cover-layout';
import {ANLIEGEN, AUSBLICK, BETEILIGTE, EREIGNIS, FARBE, FESTGEHALTEN, HINWEIS, OFFEN, OFFEN_HINWEIS, STATUS, THEMEN, ZEITACHSE} from '../data/fakten';
import {bahn, fahrt, FAHRT, ForumDefs, ForumWelt, RundeFrei, type RundeProps, SAAL_CAMS, verlauf} from '../visuals/ForumWelt';
import {STATIONEN, THEMEN_CAMS, THEMEN_PUNKT, ThemenWelt} from '../visuals/ThemenWelt';
import {figur, mix, type Obj, TOENE, type Werkbank, werkbank} from '../visuals/Welt3D';
import {MARKEN, zahl2027, ZahlDefs, ZAHL_CAMS} from '../visuals/Zahl2027';

/**
 * #42 „Gen Z trifft Frankfurter Politik“ – VON DER STRASSE ZUM GESPRÄCH.
 * Eine Kamera, eine Welt, eine Lichtspur: Skyline → Zeil → Hauptwache → Zwischenebene → Dialograum → Themenwelten → Dokument → 2027 → Skyline.
 * Jugendvertretungen warm, Politik kühl (keine Parteifarben), offen = grau gestrichelt. Figuren neutral und gesichtslos, Sitzordnung
 * schematisch, kein Originaldokument, keine echten Zitate im Bild. GEFORDERT ≠ FESTGEHALTEN ≠ ANGEKÜNDIGT ≠ beschlossen.
 */

const NEWS = 'news' as const;
const NACHT = COLORS.night;
const L = FORUM_COVER_LAYOUT;

/** Pflichtkennzeichnung (≥ 22 px) über dem Untertitel-Band. */
export const Hinweis: React.FC<{text: string; top?: number; opacity?: number}> = ({text, top = 1214, opacity = 1}) => (
	<div style={{position: 'absolute', left: 64, width: 866, top, display: 'flex', justifyContent: 'center', opacity}}>
		<div style={{padding: '5px 14px', borderRadius: 10, background: 'rgba(6,12,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.45)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 0.6, color: withAlpha('#FFFFFF', 0.92), whiteSpace: 'nowrap'}}>{text}</div>
	</div>
);

/** Zentrierte Pillenzeile über die volle Breite. */
const Mitte: React.FC<{top: number; children: React.ReactNode; opacity?: number; gap?: number}> = ({top, children, opacity = 1, gap = 14}) => (
	<div style={{position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, opacity}}>{children}</div>
);

/** Sprechblase mit räumlicher Kante (Mittelpunkt cx/cy). `spitze` −1 links, 1 rechts, 0 ohne. */
const Blase: React.FC<{cx: number; cy: number; w: number; h: number; farbe: string; hell?: string; spitze?: number; opacity?: number; punkte?: number; t?: number; children?: React.ReactNode}> = ({cx, cy, w, h, farbe, hell = '#FFFFFF', spitze = -1, opacity = 1, punkte = 0, t = 0, children}) => {
	const r = Math.min(w, h) * 0.3;
	const x = cx - w / 2;
	const y = cy - h / 2;
	const sx = cx + spitze * w * 0.22;
	const d = `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} ${spitze ? `H${sx + w * 0.1} L${sx + spitze * w * 0.08} ${y + h + h * 0.24} L${sx - w * 0.08} ${y + h}` : ''} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
	const tief = Math.max(3, h * 0.07);
	return (
		<g opacity={opacity}>
			<path d={d} transform={`translate(${tief * 0.5} ${tief})`} fill={withAlpha(farbe, 1)} style={{filter: 'brightness(0.5)'}} />
			<path d={d} fill={farbe} stroke={withAlpha(hell, 0.9)} strokeWidth={Math.max(2, h * 0.018)} />
			<path d={`M${x + r} ${y + h * 0.1} H${x + w - r}`} stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={Math.max(2, h * 0.04)} strokeLinecap="round" />
			{new Array(punkte).fill(0).map((_, i) => (
				<circle key={i} cx={cx + (i - (punkte - 1) / 2) * w * 0.2} cy={cy + Math.sin(t / 6 - i * 0.9) * h * 0.05} r={h * 0.075} fill="#101840" />
			))}
			{children}
		</g>
	);
};

const Svg: React.FC<{children: React.ReactNode; opacity?: number}> = ({children, opacity = 1}) => (
	<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, opacity}}>
		{children}
	</svg>
);

/* ------------------------------------------------------------------ Titelbild */

const COVER_MAIN: WorldCam = {...MAIN_CAMS.ost, cy: 1010};
const COVER_PLATZ: WorldCam = {...ZEIL_CAMS.plaza, x: 1, y: 17, z: 352, pitch: 3, yaw: -3, f: 860, cy: 905};
/** Titelbild: engerer Tisch mit fünf neutralen Figuren und Standmikrofon – Jugend links (warm), Politik rechts (kühl). */
const TISCH_CAM: WorldCam = {x: 0, y: -2.5, z: 432.2, pitch: 9, yaw: 0, f: 1130, cy: 985};
const TISCH: RundeProps = {plaetze: [{id: 'a', w: -41, ton: 'jugend'}, {id: 'b', w: -27, ton: 'jugend'}, {id: 'c', w: -13, ton: 'jugend'}, {id: 'd', w: 17, ton: 'politik'}, {id: 'e', w: 33, ton: 'politik'}], winkel: 47, held: 1.15, ringe: 0};

export const ForumCover: React.FC<{thumbnail?: boolean; morph?: number; meta?: number; stage?: boolean}> = ({thumbnail = false, morph = 0, meta = 1, stage = true}) => {
	const frame = useCurrentFrame();
	const m = Math.min(1, Math.max(0, morph));
	const text = 1 - Math.min(1, m * 1.6);
	const bob = Math.sin(frame / 26) * 3;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<ForumDefs />
			{stage ? thumbnail ? <ZeilWelt camera={COVER_PLATZ} t={40} glow={0.7} /> : <MainWelt camera={COVER_MAIN} t={frame + 20} markt={0} nebel={0.4} /> : null}
			<AbsoluteFill style={{opacity: text, background: 'linear-gradient(rgba(4,7,22,0.72) 0%, rgba(4,7,22,0.6) 18%, rgba(4,7,22,0.74) 26%, rgba(4,7,22,0.5) 38%, rgba(4,7,22,0.02) 43%, rgba(4,7,22,0) 54%, rgba(4,7,22,0.35) 60%, rgba(4,7,22,0.86) 70%, rgba(4,7,22,0.95) 100%)'}} />
			{/* Gesprächstisch: warme Seite Jugend, kühle Seite Politik, Mikrofon in der Mitte */}
			<div style={{position: 'absolute', inset: 0, opacity: 1 - m, transformOrigin: '540px 1000px', scale: String(1 - 0.75 * m), translate: `0 ${-120 * m}px`}}>
				<RundeFrei cam={{...TISCH_CAM, x: Math.sin(frame / 60) * 0.25}} t={frame} rp={TISCH} boden={0.7} />
			</div>
			<div style={{opacity: text, translate: `0 ${(1 - text) * -34}px`}}>
				<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0) 58%, rgba(4,7,22,0.55) 63%, rgba(4,7,22,0.8) 72%, rgba(4,7,22,0.9) 100%)'}} />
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
					<div key={z.t} style={{position: 'absolute', left: L.sideMin - 60, right: L.sideMin - 60, top: z.top + bob, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={13} glow={0.35} />
					</div>
				))}
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
					<span style={{padding: '5px 24px', borderRadius: 14, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, letterSpacing: 1, color: '#0B1236', boxShadow: '0 12px 30px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{COVER.frage}</span>
				</div>
				<div style={{position: 'absolute', left: L.sideMin - 40, right: L.sideMin - 40, top: L.hinweisTop, height: L.hinweisBottom - L.hinweisTop, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px solid ${FARBE.momem}`}}>
						<P2Icon name="pin" size={28} color={FARBE.momem} stroke={3} />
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
							<P2Icon name="clock" size={26} color="#FFFFFF" />
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
						</div>
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 1 · Skyline → Innenstadt → Zeil: vom Schild zur Sprechblase */

/** Fahrtabschnitte: Einstieg 0…U1, Hauptwache U1…9 (gleiche Geschwindigkeit am Schnitt). */
const U1 = 4.05;
const V1 = 0.017;

/** Neutrale Personen mit leeren Schildern auf der Zeil (Illustration, kein nachgestelltes Ereignis, keine Forderungen). */
const LEUTE = new Array(30).fill(0).map((_, i) => ({x: (random(`w42x${i}`) - 0.5) * 15, z: -62 + i * 5.4 + random(`w42z${i}`) * 4, blick: (random(`w42b${i}`) - 0.5) * 50, ton: (i % 3 === 0 ? 'jugend' : 'publikum') as 'jugend' | 'publikum', schild: i % 4 === 1}));
const strassenLeute = (t: number) => (w: Werkbank): (Obj | null)[] => {
	const o: (Obj | null)[] = [];
	for (const [i, p] of LEUTE.entries()) {
		const geh = p.z + (t * 0.035) % 6;
		o.push(figur(w, `sl${i}`, p.x, 0.05, geh, p.blick, TOENE[p.ton], {pose: 'steh', t, seed: i, arme: p.schild ? 'hoch' : 'schoss'}));
		if (p.schild) {
			const m = w.P([p.x + 0.3, 2.9, geh]);
			if (m && m.scale > 4)
				o.push({
					depth: m.depth - 0.2,
					node: (
						<g key={`sp${i}`}>
							{w.linie(`st${i}`, [p.x + 0.3, 1.7, geh], [p.x + 0.3, 2.6, geh], '#D9C7A6', 0.025, {min: 1})?.node}
							{w.poly(`sb${i}`, [[p.x - 0.35, 2.55, geh], [p.x + 0.95, 2.55, geh], [p.x + 0.95, 3.4, geh], [p.x - 0.35, 3.4, geh]], ['#F4F6FF', '#FFE08A', '#BFE4FF'][i % 3], {stroke: 'rgba(20,26,60,0.6)', sw: 1})?.node}
						</g>
					),
				});
		}
	}
	return o;
};

export const EinstiegScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const a1 = cue(cues, 'a1', 33);
	const a2 = cue(cues, 'a2', 178);
	const start = a1.from - 6;
	const atJ = wordFrame(cues, 'Jugendliche', a1.from + 70) - 2;
	const atP = wordFrame(cues, 'Politikerinnen', a1.from + 95) - 3;
	const atWas = a2.from - 2;
	const ende = durationInFrames - 8;
	const u = verlauf(frame - start, ende - start, 0, U1, 0.02, V1);
	const cam = fahrt(u);
	const wechsel = interpolate(frame, [start + 2, start + 17], [0, 1], clamp);
	const mainCam = interpolateWorldCam(frame, [{frame: 0, cam: COVER_MAIN}, {frame: start, cam: {...COVER_MAIN, x: 742}}, {frame: start + 18, cam: {...COVER_MAIN, x: 600, y: 60, pitch: 3}}], EASE_IN_OUT);
	const morph = interpolate(frame, [start, start + 13], [0, 1], clamp);
	const meta = interpolate(frame, [start - 8, start], [1, 0], clamp);
	const weg = ease(frame, atWas - 6, 8);
	const s1 = useSpring(start + 14, 13, 160);
	const s2 = useSpring(atP, 12, 160);
	const w1 = useSpring(atWas, 12, 170);
	const w2 = useSpring(atWas + 7, 11, 160);
	// Schild → Sprechblase, fliegt voraus Richtung Hauptwache
	const flug = interpolate(frame, [atJ, atWas + 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const bp = projectWorld(cam, [mix(1.4, 0, flug), mix(4, 27, flug), mix(18, 452, flug)]);
	const bg = interpolate(frame, [atJ, atJ + 10, atWas + 10], [26, 96, 236], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			{frame > start ? <ForumWelt cam={cam} t={frame} auf={interpolate(frame, [ende - 40, ende + 8], [0, 0.5], clamp)} licht={0.7} spur={interpolate(frame, [start, ende], [0.1, 0.52], clamp)} oben={u < 3.6 ? strassenLeute(frame) : undefined} /> : null}
			{wechsel < 1 ? (
				<AbsoluteFill style={{opacity: 1 - wechsel, scale: String(1 + 0.18 * wechsel)}}>
					<MainWelt camera={mainCam} t={frame + 20} markt={0} nebel={0.4} />
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{opacity: interpolate(frame, [start, start + 12], [0, 1], clamp)}}>
				<Blende top={0.74} von={41} bis={66} />
			</AbsoluteFill>
			{frame < start + 15 ? <ForumCover stage={false} morph={morph} meta={meta} /> : null}
			{bp && frame >= atJ ? (
				<Svg opacity={interpolate(frame, [atJ, atJ + 5], [0, 1], clamp)}>
					<circle cx={bp.x} cy={bp.y} r={bg * 1.1} fill="url(#fw-kopf)" opacity={0.35} />
					<Blase cx={bp.x} cy={bp.y} w={bg} h={bg * mix(0.62, 0.7, flug)} farbe="#F4F6FF" hell="#FFFFFF" spitze={-interpolate(frame, [atJ + 6, atJ + 16], [0, 1], clamp)} punkte={frame > atJ + 14 ? 3 : 0} t={frame} />
				</Svg>
			) : null}
			{frame > start + 8 ? <SceneTag text="GEN Z + POLITIK" color={YELLOW} icon="chat" /> : null}
			<div style={{opacity: 1 - weg}}>
				<Zeile text="VON DER STRASSE" size={82} top={372} on={s1} />
				<Zeile text="ZUM GESPRÄCH" size={104} top={468} color={YELLOW} on={s2} depth={12} />
			</div>
			<Zeile text="WAS KAM" size={104} top={372} on={w1} />
			<Zeile text="DABEI RAUS?" size={128} top={486} color={YELLOW} on={w2} depth={14} glow={0.4} />
			<Hinweis text={HINWEIS.stadt} opacity={interpolate(frame, [start + 16, start + 26], [0, 1], clamp)} />
			<Sfx name="whoosh.short" at={start + 14} volume={0.75} />
			<Sfx name="notify.soft" at={atJ + 4} volume={0.5} />
			<Sfx name="reveal.accent" at={atWas + 9} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 2 · Hauptwache → Zwischenebene → MOMEM */

export const HauptwacheScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const b1 = cue(cues, 'b1', 4);
	const atDez = wordFrame(cues, 'Dezernentin', b1.from + 50) - 3;
	const atMom = wordFrame(cues, 'MOMEM', b1.from + 118) - 3;
	// Hauptwache steht kurz im Bild, dann sinkt die Kamera in die Öffnung und erreicht das Portal zum Wort „MOMEM“
	const u = bahn(frame, [[0, U1], [atDez - 4, 5.05], [atDez + 34, 6.4], [atMom - 2, 7.95], [durationInFrames - 2, FAHRT.length - 1]], V1, 0.004);
	const cam = fahrt(u);
	const p = projectWorld(cam, [0, 15.5, 451]);
	const nameWeg = 1 - ease(frame, atMom - 8, 8);
	const datum = useSpring(b1.from - 2, 13, 170);
	const m = useSpring(atMom, 11, 150);
	const labelOn = ease(frame, 4, 10) * interpolate(cam.y, [3, 9], [0, 1], clamp) * (1 - ease(frame, atDez - 9, 7));
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			<ForumWelt cam={cam} t={frame + 200} auf={interpolate(frame, [0, 26], [0.5, 1], {...clamp, easing: EASE_OUT})} licht={interpolate(frame, [0, 50], [0.7, 1], clamp)} spur={interpolate(frame, [0, durationInFrames - 30], [0.52, 1], clamp)} spurVon={interpolate(frame, [40, durationInFrames - 6], [0, 0.96], clamp)} />
			<Blende top={0.7} von={36} bis={68} />
			{p && labelOn > 0.01 ? (
				<div style={{position: 'absolute', left: p.x, top: p.y - 58, translate: '-50% 0', opacity: labelOn}}>
					<Pill text="HAUPTWACHE" color={FARBE.gold} icon="pin" size={26} />
				</div>
			) : null}
			<SceneTag text="ZUKUNFTSFORUM" color={FARBE.momem} icon="pin" />
			<div style={{opacity: nameWeg}}>
				<Zeile text={EREIGNIS.datum} size={78} top={372} color={YELLOW} on={datum} />
				<In at={atDez} dy={22} style={{left: 0, width: 1080, top: 480, display: 'flex', justifyContent: 'center'}}>
					<Karte farbe={FARBE.politik} style={{textAlign: 'center', padding: '14px 30px 16px'}}>
						<T size={48}>{BETEILIGTE.zapf.name}</T>
						<T size={26} body w={700} color="#DCEBFF" style={{marginTop: 4}}>{BETEILIGTE.zapf.lang}</T>
						<T size={24} color={FARBE.politik} style={{marginTop: 4}}>LUD EIN · STADT FRANKFURT</T>
					</Karte>
				</In>
			</div>
			<Zeile text={EREIGNIS.ort} size={176} top={362} on={m} depth={18} glow={0.5} side="#4B3A9E" />
			<In at={atMom + 6} dy={16} style={{left: 0, width: 1080, top: 566, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<T size={36} color="#E4DCFF" ls={1} style={{textShadow: '0 4px 16px #000'}}>{EREIGNIS.ortLang}</T>
				<Pill text={EREIGNIS.lage} color={FARBE.momem} icon="pin" size={27} />
			</In>
			<Hinweis text={HINWEIS.ebene} />
			<Sfx name="map.marker" at={b1.from} volume={0.8} />
			<Sfx name="map.zoom" at={Math.round(durationInFrames * 0.4)} volume={0.62} />
			<Sfx name="impact.subtle" at={atMom + 3} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 3 · Wer saß am Tisch? */

const NameKarte: React.FC<{p: {name: string; rolle: string; lang: string}; farbe: string}> = ({p, farbe}) => (
	<Karte farbe={farbe} style={{width: 800, padding: '13px 26px 15px', display: 'flex', alignItems: 'center', gap: 20}}>
		<div style={{width: 12, flexShrink: 0, alignSelf: 'stretch', borderRadius: 6, background: farbe}} />
		<div>
			<T size={46}>{p.name}</T>
			<T size={29} body w={800} color={farbe} style={{marginTop: 3}}>
				{p.rolle}
				{p.lang ? <span style={{color: withAlpha('#FFFFFF', 0.86), fontWeight: 700}}> · {p.lang}</span> : null}
			</T>
		</div>
	</Karte>
);

export const RundeScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 4);
	/** Karte schon mit der gesprochenen Funktion („Hessens Sozialstaatssekretärin“), damit der Name lange genug lesbar ist (≈ 2 s). */
	const atH = wordFrame(cues, 'Hessens', c1.from + 27) - 3;
	/** Jugendseite beginnt mit dem Stadtschüler:innenrat, danach Mubarik Sabir (Reihenfolge des Sprechertexts). */
	const atS = wordFrame(cues, 'Stadtschüler:innenrat', c1.from + 120) - 4;
	const atR = wordFrame(cues, 'Gen', cue(cues, 'c2', c1.from + 150).from) - 2;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: SAAL_CAMS.ankunft},
			{frame: 30, cam: SAAL_CAMS.runde},
			{frame: Math.max(44, atH + 8), cam: SAAL_CAMS.politik},
			{frame: atS - 8, cam: {...SAAL_CAMS.politik, x: -0.9, yaw: 25}},
			{frame: atS + 26, cam: SAAL_CAMS.jugend},
			{frame: durationInFrames + 8, cam: {...SAAL_CAMS.jugend, x: 1.4, yaw: -32}},
		],
		EASE_IN_OUT,
	);
	const pol = 1 - ease(frame, atS - 9, 9);
	const jug = ease(frame, atS - 4, 10);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			<ForumWelt cam={cam} t={frame + 420} spur={1} spurVon={interpolate(frame, [0, 16], [0.96, 1], clamp)} runde={{hell: {jugend: mix(0.45, 1, frame < 30 ? 1 - ease(frame, 16, 14) : jug), politik: mix(0.45, 1, Math.max(pol, 0))}}} />
			<Blende top={0.62} von={40} bis={68} />
			<SceneTag text="WER SASS AM TISCH?" color={frame < atS - 4 ? FARBE.politik : FARBE.jugend} icon="users" />
			{pol > 0.01 ? (
				<div style={{opacity: pol}}>
					<Mitte top={372} opacity={ease(frame, 5, 10)}>
						<Pill text="POLITIK" color={FARBE.politik} icon="gavel" size={32} solid />
					</Mitte>
					<In at={5} dy={24} style={{left: 0, width: 1080, top: 452, display: 'flex', justifyContent: 'center'}}>
						<NameKarte p={{...BETEILIGTE.zapf, lang: 'Dezernentin'}} farbe={FARBE.politik} />
					</In>
					<In at={atH} dy={24} style={{left: 0, width: 1080, top: 594, display: 'flex', justifyContent: 'center'}}>
						<NameKarte p={BETEILIGTE.hechler} farbe={FARBE.politik} />
					</In>
				</div>
			) : null}
			{frame > atS - 6 ? (
				<>
					<Mitte top={372} opacity={jug}>
						<Pill text="JUGENDVERTRETUNGEN" color={FARBE.jugend} icon="megaphone" size={32} solid />
					</Mitte>
					<In at={atS} dy={24} style={{left: 0, width: 1080, top: 452, display: 'flex', justifyContent: 'center'}}>
						<NameKarte p={BETEILIGTE.stefanov} farbe={FARBE.jugend} />
					</In>
					<In at={atR} dy={24} style={{left: 0, width: 1080, top: 594, display: 'flex', justifyContent: 'center'}}>
						<NameKarte p={BETEILIGTE.sabir} farbe={FARBE.jugend} />
					</In>
					<In at={atR + 34} dy={18} style={{left: 0, width: 1080, top: 742, display: 'flex', justifyContent: 'center', gap: 12}}>
						{['ver.di Jugend', 'mehr als wählen', 'Liebigschule'].map((x) => (
							<Pill key={x} text={x} color={withAlpha('#FFFFFF', 0.8)} size={25} />
						))}
					</In>
				</>
			) : null}
			<Hinweis text={HINWEIS.raum} />
			<Sfx name="number.reveal" at={atH + 2} volume={0.85} />
			<Sfx name="number.reveal" at={atS + 2} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 4 · Sprechblase → Smartphone: Flut an Nachrichten */

const MELDUNGEN: {text: string | null; icon: P2IconName; x: number; y: number; z: number; r: number}[] = new Array(18).fill(0).map((_, i) => {
	const a = i * 2.4;
	const namen = ['NACHRICHTEN', 'KRISEN', 'ZUKUNFT', 'SOCIAL MEDIA'];
	return {text: i % 4 === 0 || i === 5 ? namen[Math.floor(i / 4) % 4] : null, icon: (['line', 'alert', 'chat', 'info'] as const)[i % 4], x: Math.cos(a) * (140 + (i % 5) * 36), y: Math.max(-225, Math.sin(a) * (170 + (i % 4) * 46)), z: -160 + ((i * 73) % 420), r: (random(`w42m${i}`) - 0.5) * 22};
});

const Meldung: React.FC<{text: string | null; icon: P2IconName; hell?: number}> = ({text, icon, hell = 1}) => (
	<div style={{width: 320, height: 92, borderRadius: 24, background: 'linear-gradient(120deg, #243061 0%, #1A2350 100%)', border: `2px solid ${withAlpha('#9FB4FF', 0.65)}`, boxShadow: '0 18px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 16, padding: '0 18px', boxSizing: 'border-box', opacity: hell}}>
		<div style={{width: 52, height: 52, borderRadius: 16, background: withAlpha('#9FB4FF', 0.24), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<P2Icon name={icon} size={32} color="#DCE6FF" stroke={2.8} />
		</div>
		{text ? (
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{text}</span>
		) : (
			<div style={{display: 'flex', flexDirection: 'column', gap: 11}}>
				<div style={{width: 176, height: 12, borderRadius: 6, background: withAlpha('#DCE6FF', 0.62)}} />
				<div style={{width: 118, height: 12, borderRadius: 6, background: withAlpha('#DCE6FF', 0.34)}} />
			</div>
		)}
	</div>
);

export const FlutScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 4);
	const atFlut = wordFrame(cues, 'schlechten', d1.from + 80) - 4;
	const atRuhe = wordFrame(cues, 'belasten', d1.from + 145) - 16;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...SAAL_CAMS.jugend, x: 1.4, yaw: -32}}, {frame: 34, cam: SAAL_CAMS.publikum}, {frame: durationInFrames + 8, cam: {...SAAL_CAMS.publikum, z: 431.6, x: 2.3}}], EASE_IN_OUT);
	const auf = interpolate(frame, [4, 30], [0, 1], {...clamp, easing: EASE_OUT});
	const ruhe = interpolate(frame, [atRuhe, atRuhe + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const kopf = useSpring(6, 13, 160);
	const flut = useSpring(atFlut, 12, 160);
	const sorge = useSpring(atRuhe + 5, 12, 150);
	const phoneY = mix(1010, 900, auf) + 18 * (1 - ruhe);
	const drift = Math.sin(frame / 40) * 5;
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			<ForumWelt cam={cam} t={frame + 650} spur={0} licht={mix(1, 0.65, auf)} />
			<AbsoluteFill style={{opacity: auf, background: `radial-gradient(ellipse 72% 40% at 50% 46%, rgba(10,16,50,0.5) 0%, rgba(5,8,28,0.9) 100%)`}} />
			<AbsoluteFill style={{perspective: 1300, perspectiveOrigin: '540px 880px'}}>
				<div style={{position: 'absolute', left: 540, top: phoneY, transformStyle: 'preserve-3d', transform: `scale(${mix(0.16, 0.94, auf)}) rotateY(${mix(-50, -16, auf) + drift + 16 * ruhe}deg) rotateX(${mix(20, 6, auf) - 4 * ruhe}deg)`}}>
					{/* Gerät (neutral, keine App-Oberfläche) */}
					{[16, 10, 4].map((d) => (
						<div key={d} style={{position: 'absolute', left: -178, top: -330, width: 356, height: 660, borderRadius: 58, background: '#0A0F2A', border: '3px solid #2F3B76', transform: `translateZ(${-d}px)`}} />
					))}
					<div style={{position: 'absolute', left: -178, top: -330, width: 356, height: 660, borderRadius: 58, background: ruhe > 0.5 ? 'linear-gradient(#15506A, #123A5E 55%, #0D2648)' : 'linear-gradient(#1B2658, #131B44 60%, #0D1333)', border: '7px solid #8E9CD8', boxShadow: `0 40px 90px rgba(0,0,0,0.6), 0 0 ${60 + 40 * Math.sin(frame / 9)}px ${withAlpha(ruhe > 0.5 ? FARBE.ruhe : '#7F93FF', 0.35)}`, overflow: 'hidden', boxSizing: 'border-box'}}>
						<div style={{position: 'absolute', left: 118, top: 14, width: 106, height: 24, borderRadius: 12, background: '#050817'}} />
						{new Array(9).fill(0).map((_, i) => (
							<div key={i} style={{position: 'absolute', left: 24, right: 24, top: 62 + ((i * 92 - (frame * mix(5.5, 0.4, ruhe)) % 92) + 0), height: 74, borderRadius: 18, background: withAlpha('#DCE6FF', 0.07 + 0.05 * (i % 3)), opacity: 1 - ruhe}}>
								<div style={{position: 'absolute', left: 18, top: 20, width: 150 + (i % 3) * 30, height: 11, borderRadius: 6, background: withAlpha('#DCE6FF', 0.36)}} />
								<div style={{position: 'absolute', left: 18, top: 42, width: 96 + (i % 2) * 40, height: 11, borderRadius: 6, background: withAlpha('#DCE6FF', 0.2)}} />
							</div>
						))}
						{ruhe > 0.02 ? (
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ruhe}}>
								{[250, 180, 112].map((d, i) => (
									<div key={d} style={{position: 'absolute', width: d + Math.sin(frame / 15 - i) * 12, height: d + Math.sin(frame / 15 - i) * 12, borderRadius: d, background: withAlpha(FARBE.ruhe, 0.14 + 0.1 * i)}} />
								))}
								<P2Icon name="chat" size={74} color="#EFFFFB" stroke={2.4} />
							</div>
						) : null}
					</div>
					{/* Meldungen in gestaffelter Tiefe */}
					{MELDUNGEN.map((m, i) => {
						const at = 24 + i * Math.max(3.2, (atRuhe - 44) / 19);
						const on = interpolate(frame, [at, at + 11], [0, 1], {...clamp, easing: EASE_OUT}) * (1 - interpolate(frame, [atRuhe + (i % 6), atRuhe + 12 + (i % 6)], [0, 1], clamp));
						if (on <= 0.01) return null;
						return (
							<div key={i} style={{position: 'absolute', left: -160, top: -46, opacity: Math.min(1, on * 1.4), transform: `translate3d(${m.x * mix(0.2, 1, on)}px, ${m.y * mix(0.2, 1, on) - (frame - at) * 0.35}px, ${mix(-200, m.z + 60, on)}px) rotateZ(${m.r * 0.35}deg) rotateY(${m.r}deg)`}}>
								<Meldung text={m.text} icon={m.icon} />
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
			<Blende top={0.6} von={33} bis={70} />
			<SceneTag text="WAS BELASTET SIE?" color={ruhe > 0.5 ? FARBE.ruhe : FARBE.offen} icon="chat" />
			<div style={{opacity: 1 - ruhe}}>
				<div style={{opacity: 1 - ease(frame, atFlut - 6, 7)}}>
					<Mitte top={384} opacity={Math.min(1, kopf)}>
						<Pill text={ANLIEGEN.sorgen.wer} color={FARBE.jugend} icon="school" size={30} />
					</Mitte>
				</div>
				<Zeile text="FLUT SCHLECHTER" size={74} top={368} on={flut} />
				<Zeile text="NACHRICHTEN" size={104} top={450} on={flut} color="#C9D6FF" side="#46559C" depth={12} />
			</div>
			<Zeile text={ANLIEGEN.sorgen.kopf} size={92} top={368} on={sorge} color="#DFFFF8" side="#1E7468" depth={12} />
			<Zeile text={ANLIEGEN.sorgen.unter} size={48} top={478} on={sorge} />
			<Hinweis text={HINWEIS.stadt} />
			<Sfx name="notify.soft" at={26} volume={0.55} />
			<Sfx name="notify.soft" at={Math.round((atFlut + atRuhe) / 2)} volume={0.45} />
			<Sfx name="impact.subtle" at={atRuhe + 8} volume={0.48} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 5 · Schulpsychologie ≠ Psychotherapie */

export const HilfeScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 4);
	const e2 = cue(cues, 'e2', 72);
	const atPsy = wordFrame(cues, 'Schulpsychologen', e1.from + 38) - 3;
	const atGeld = wordFrame(cues, 'Geld', e2.from + 28) - 3;
	const atTher = wordFrame(cues, 'Psychotherapie', e2.from + 40) - 3;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: THEMEN_CAMS.front},
			{frame: 24, cam: THEMEN_CAMS.schnitt},
			{frame: Math.max(40, e2.from - 24), cam: THEMEN_CAMS.beratung},
			{frame: e2.from + 11, cam: THEMEN_CAMS.therapie},
			{frame: durationInFrames + 8, cam: {...THEMEN_CAMS.therapie, z: -6.4, x: THEMEN_CAMS.therapie.x - 0.5}},
		],
		EASE_IN_OUT,
	);
	const a = 1 - ease(frame, e2.from - 11, 9);
	const s0 = useSpring(e1.from, 13, 160);
	const s1 = useSpring(atPsy, 11, 160);
	const g0 = useSpring(e2.from - 1, 13, 160);
	const g1 = useSpring(atGeld, 12, 160);
	const g2 = useSpring(atTher, 11, 160);
	const kart = interpolate(frame, [0, 13], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ThemenWelt cam={cam} t={frame + 40} auf={interpolate(frame, [5, 30], [0, 1], {...clamp, easing: EASE_IN_OUT})} hell={interpolate(frame, [20, atPsy + 4], [0, 1], clamp) * mix(0.4, 1, a)} therapieOn={ease(frame, e2.from - 14, 18)} />
			{kart < 1 ? (
				<div style={{position: 'absolute', left: 540, top: 1000, width: mix(320, 640, kart), height: mix(92, 500, kart), translate: '-50% -50%', borderRadius: mix(24, 6, kart), background: '#4653A6', border: '3px solid #C9D4F6', boxSizing: 'border-box', opacity: 1 - interpolate(kart, [0.55, 1], [0, 1], clamp)}} />
			) : null}
			<Blende top={0.66} von={37} bis={70} />
			<SceneTag text="WAS FORDERN SIE?" color={a > 0.5 ? YELLOW : FARBE.ruhe} icon="megaphone" />
			{a > 0.01 ? (
				<div style={{opacity: a}}>
					<Mitte top={372} opacity={Math.min(1, s0)}>
						<Pill text={ANLIEGEN.schule.wer} color={FARBE.jugend} icon="school" size={30} />
					</Mitte>
					<Zeile text={ANLIEGEN.schule.kopf} size={70} top={444} on={s1} />
					<Zeile text={ANLIEGEN.schule.kopf2} size={84} top={518} on={s1} color={YELLOW} depth={11} />
					<In at={atPsy + 12} dy={14} style={{left: 0, width: 1080, top: 636, display: 'flex', justifyContent: 'center'}}>
						<Pill text={ANLIEGEN.schule.status} color={FARBE.offen} size={28} dashed icon="megaphone" />
					</In>
				</div>
			) : (
				<>
					<Mitte top={372} opacity={Math.min(1, g0)}>
						<Pill text={ANLIEGEN.therapie.wer} color={FARBE.jugend} icon="megaphone" size={30} />
					</Mitte>
					<Zeile text={ANLIEGEN.therapie.kopf} size={70} top={444} on={g1} />
					<Zeile text={ANLIEGEN.therapie.kopf2} size={96} top={518} on={g2} color="#A6F3E2" side="#1E7468" depth={12} />
					<In at={atTher + 12} dy={14} style={{left: 0, width: 1080, top: 648, display: 'flex', justifyContent: 'center', gap: 14}}>
						<Pill text={ANLIEGEN.therapie.zusatz} color={FARBE.ruhe} size={26} />
						<Pill text={ANLIEGEN.therapie.status} color={FARBE.offen} size={26} dashed />
					</In>
				</>
			)}
			<Hinweis text={HINWEIS.modell} />
			<Sfx name="whoosh.short" at={20} volume={0.5} />
			<Sfx name="map.marker" at={atPsy + 2} volume={0.85} />
			<Sfx name="map.marker" at={atTher + 2} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 6 · Mitreden · mitgestalten · mitentscheiden */

export const MitspracheScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 4);
	const atMit = wordFrame(cues, 'Mitsprache', f1.from + 70) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...THEMEN_CAMS.therapie, z: -6.4, x: THEMEN_CAMS.therapie.x - 0.5}}, {frame: 30, cam: THEMEN_CAMS.stationen}, {frame: durationInFrames + 8, cam: {...THEMEN_CAMS.stationen, z: -10.8}}], EASE_IN_OUT);
	const on = [useSpring(12, 14, 120), useSpring(Math.min(atMit - 22, 44), 14, 120), useSpring(Math.min(atMit - 8, 60), 14, 120)];
	const kopf = useSpring(6, 13, 160);
	const w = werkbank(cam);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ThemenWelt cam={cam} t={frame + 220} auf={1} hell={0.4} therapieOn={1 - ease(frame, 14, 14)} stationenOn={on} />
			<Blende top={0.6} von={34} bis={72} />
			<SceneTag text="MITSPRACHE" color={FARBE.jugend} icon="megaphone" />
			<Zeile text={ANLIEGEN.mitsprache.kopf} size={68} top={376} on={kopf} />
			{STATIONEN.map((s, i) => {
				const p = w.P(THEMEN_PUNKT.station(i));
				if (!p || on[i] < 0.3) return null;
				return (
					<div key={s.text} style={{position: 'absolute', left: Math.max(170, Math.min(912, p.x)), top: p.y - 128, translate: '-50% 0', opacity: Math.min(1, (on[i] - 0.3) * 2), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
						<P2Icon name={(['chat', 'plus', 'gavel'] as const)[i]} size={46} color={i === 0 ? YELLOW : FARBE.offen} stroke={2.8} />
						<Pill text={s.text} color={i === 0 ? YELLOW : FARBE.offen} size={24} dashed={i > 0} solid={i === 0} />
					</div>
				);
			})}
			<In at={atMit} dy={26} style={{left: 0, width: 1080, top: 478, display: 'flex', justifyContent: 'center'}}>
				<Karte farbe={FARBE.jugend} style={{textAlign: 'center', padding: '14px 30px 16px'}}>
					<T size={42}>{ANLIEGEN.mitsprache.kritik}</T>
					<T size={28} body w={700} color={FARBE.jugend} style={{marginTop: 5}}>{ANLIEGEN.mitsprache.wer}</T>
				</Karte>
			</In>
			<Hinweis text={HINWEIS.stadt} />
			<Sfx name="impact.subtle" at={16} volume={0.5} />
			<Sfx name="number.reveal" at={atMit + 2} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 7 · Unterschiedliche Meinungen → Austausch → Grenze */

export const DialogScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const g1 = cue(cues, 'g1', 4);
	const g2 = cue(cues, 'g2', 118);
	const g3 = cue(cues, 'g3', 178);
	const atAus = wordFrame(cues, 'Austausch', g1.from + 48) - 4;
	const atAnd = wordFrame(cues, 'Andersdenkenden', g1.from + 88) - 4;
	const atMe = wordFrame(cues, 'menschenfeindlichen', g3.from + 34) - 3;
	const atWi = wordFrame(cues, 'widersprechen', g3.from + 82) - 6;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...SAAL_CAMS.dialog, z: 430.8, x: -1.2, yaw: 7}}, {frame: g2.from, cam: SAAL_CAMS.dialog}, {frame: durationInFrames + 8, cam: {...SAAL_CAMS.dialog, x: 0.8, yaw: -4, z: 431.8}}], EASE_IN_OUT);
	const p1 = 1 - ease(frame, g2.from - 7, 8);
	const p2 = ease(frame, g2.from - 3, 8) * (1 - ease(frame, g3.from - 6, 7));
	const p3 = ease(frame, g3.from - 2, 8);
	const kopf = useSpring(5, 13, 160);
	const links = useSpring(atAus - 12, 13, 130);
	const rechts = useSpring(atAus - 4, 13, 130);
	const zus = interpolate(frame, [atAnd, atAnd + 24], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const ja = useSpring(g2.from + 4, 11, 160);
	const gr = useSpring(g3.from + 2, 12, 160);
	const cy = 838;
	const lx = mix(286, 446, zus);
	const rx = mix(794, 634, zus);
	const schweb = Math.sin(frame / 18) * 6;
	const ring = interpolate(frame, [g3.from + 4, g3.from + 30], [0, 1], {...clamp, easing: EASE_OUT});
	const U = 2 * Math.PI * 300;
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			<ForumWelt cam={cam} t={frame + 900} spur={0} runde={{hell: {jugend: mix(1, 0.5, Math.max(p2, p3)), politik: mix(0.7, 1, Math.max(p2, p3))}}} />
			<Blende top={0.62} von={33} bis={70} />
			<Svg>
				<g style={{mixBlendMode: 'normal'}}>
					{links > 0.02 ? <Blase cx={lx} cy={cy + schweb} w={330 * links} h={208 * links} farbe={withAlpha('#E9E3FF', 0.95)} spitze={-1} punkte={zus < 0.5 ? 3 : 0} t={frame} /> : null}
					{rechts > 0.02 ? <Blase cx={rx} cy={cy - schweb} w={330 * rechts} h={208 * rechts} farbe={withAlpha('#D8F1EE', zus > 0.2 ? 0.84 : 0.95)} spitze={1} punkte={zus < 0.5 ? 3 : 0} t={frame + 12} /> : null}
				</g>
				{ring > 0.01 ? (
					<g>
						<ellipse cx={540} cy={cy + 8} rx={418} ry={186} fill="none" stroke={withAlpha('#FFB347', 0.2)} strokeWidth={26} strokeDasharray={`${ring * U * 1.12} ${U * 2}`} />
						<ellipse cx={540} cy={cy + 8} rx={418} ry={186} fill="none" stroke="#FFC25C" strokeWidth={7} strokeDasharray={`${ring * U * 1.12} ${U * 2}`} strokeLinecap="round" />
					</g>
				) : null}
			</Svg>
			<Mitte top={cy - 34} opacity={interpolate(zus, [0.55, 1], [0, 1], clamp)}>
				<Raum text={ANLIEGEN.austausch.mitte} size={62} color="#141C4A" side="#FFFFFF" depth={3} glow={0} />
			</Mitte>
			<SceneTag text={p1 > 0.5 ? 'AUSTAUSCH' : 'REAKTION DER POLITIK'} color={p1 > 0.5 ? FARBE.jugend : FARBE.politik} icon="chat" />
			{p1 > 0.01 ? (
				<div style={{opacity: p1}}>
					<Mitte top={372} opacity={Math.min(1, kopf)}>
						<Pill text={ANLIEGEN.austausch.wer} color={FARBE.jugend} icon="users" size={30} />
					</Mitte>
					<Zeile text={ANLIEGEN.austausch.kopf} size={74} top={444} on={links} />
					<Zeile text={ANLIEGEN.austausch.kopf2} size={92} top={524} on={rechts} color={YELLOW} depth={11} />
				</div>
			) : null}
			{p2 > 0.01 ? (
				<div style={{opacity: p2}}>
					<Mitte top={372}>
						<Pill text={ANLIEGEN.position.wer} color={FARBE.politik} icon="gavel" size={30} />
					</Mitte>
					<Zeile text={ANLIEGEN.position.dafuer} size={132} top={452} on={ja} color="#BFE4FF" side="#28588C" depth={14} />
				</div>
			) : null}
			{p3 > 0.01 ? (
				<div style={{opacity: p3}}>
					<Mitte top={372}>
						<Pill text={`POSITION: ${ANLIEGEN.position.wer}`} color={FARBE.politik} icon="gavel" size={27} />
					</Mitte>
					<Zeile text={ANLIEGEN.position.kopf} size={76} top={440} on={gr} color="#FFD98F" side="#8A5A16" depth={11} />
					<Zeile text={ANLIEGEN.position.grenze[0]} size={46} top={540} on={ease(frame, g3.from + 14, 10)} />
					<Zeile text={ANLIEGEN.position.grenze[1]} size={46} top={594} on={ease(frame, atMe, 10)} />
				</div>
			) : null}
			<Hinweis text={HINWEIS.raum} />
			<Sfx name="whoosh.short" at={atAnd + 14} volume={0.55} />
			<Sfx name="number.reveal" at={g2.from + 7} volume={0.8} />
			<Sfx name="headline.accent" at={Math.min(atWi, g3.from + 8)} volume={0.55} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 8 · Schriftlich festgehalten */

const DokumentBlatt: React.FC<{zeilen: readonly number[]; w?: number}> = ({zeilen, w = 640}) => (
	<div style={{position: 'relative', width: w, padding: '30px 38px 34px', boxSizing: 'border-box', borderRadius: 16, background: 'linear-gradient(150deg, #FFFFFF 0%, #EEF1FC 60%, #DDE3F6 100%)', boxShadow: '-3px 4px 0 #C3CCE8, -6px 8px 0 #A9B4DA, -9px 12px 0 #8F9CCB, 0 44px 90px rgba(0,0,0,0.6)'}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 14, paddingBottom: 14, borderBottom: '4px solid #1B2660'}}>
			<P2Icon name="doc" size={42} color="#1B2660" stroke={2.8} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, color: '#1B2660', whiteSpace: 'nowrap'}}>{FESTGEHALTEN.titel}</span>
		</div>
		{FESTGEHALTEN.punkte.map((p, i) => {
			const on = Math.min(1, Math.max(0, zeilen[i] ?? 0));
			return (
				<div key={p} style={{display: 'flex', alignItems: 'center', gap: 18, height: 72, borderBottom: '2px solid rgba(27,38,96,0.18)'}}>
					<div style={{width: 48, height: 48, borderRadius: 14, background: ['#D9F3EE', '#FFE9C2', '#FFE0A8', '#E5DEFF'][i], display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(0.4 + 0.6 * on), opacity: on}}>
						<P2Icon name={(['chat', 'school', 'megaphone', 'users'] as const)[i]} size={30} color="#1B2660" stroke={2.8} />
					</div>
					<div style={{overflow: 'hidden', width: `${on * 100}%`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 37, color: '#141C4A', whiteSpace: 'nowrap'}}>{p}</span>
					</div>
				</div>
			);
		})}
	</div>
);

export const DokumentScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const h1 = cue(cues, 'h1', 4);
	const atS = wordFrame(cues, 'schriftlich', h1.from + 26) - 4;
	const atF = wordFrame(cues, 'festgehalten', h1.from + 42) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...SAAL_CAMS.dialog, x: 0.8, yaw: -4, z: 431.8}}, {frame: 24, cam: SAAL_CAMS.drauf}, {frame: durationInFrames + 8, cam: {...SAAL_CAMS.drauf, y: 3.2, z: 434.8}}], EASE_IN_OUT);
	const auf = interpolate(frame, [2, 24], [0, 1], {...clamp, easing: EASE_OUT});
	const zeilen = [0, 1, 2, 3].map((i) => interpolate(frame, [12 + i * 7, 24 + i * 7], [0, 1], clamp));
	const s = useSpring(atS, 12, 170);
	const f = useSpring(atF, 11, 170);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ForumDefs />
			<ForumWelt cam={cam} t={frame + 1200} spur={0} />
			<AbsoluteFill style={{opacity: auf * 0.75, background: 'radial-gradient(ellipse 70% 34% at 50% 50%, rgba(8,12,40,0.25) 0%, rgba(5,8,28,0.85) 100%)'}} />
			{/* Symbole der Themen fliegen aufs Blatt */}
			{(['chat', 'school', 'megaphone', 'users'] as const).map((n, i) => {
				const q = interpolate(frame, [4 + i * 6, 18 + i * 7], [0, 1], {...clamp, easing: EASE_IN_OUT});
				if (q >= 1) return null;
				const x0 = [90, 990, 120, 960][i];
				const y0 = [760, 700, 1130, 1180][i];
				return (
					<div key={n} style={{position: 'absolute', left: mix(x0, 290, q), top: mix(y0, 850 + i * 66, q), translate: '-50% -50%', scale: String(mix(1.5, 0.5, q)), opacity: Math.min(1, frame / 5) * (1 - 0.5 * q), width: 92, height: 92, borderRadius: 26, background: [FARBE.ruhe, YELLOW, FARBE.jugend, FARBE.moderation][i], display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 14px 34px rgba(0,0,0,0.5)'}}>
						<P2Icon name={n} size={56} color="#141C4A" stroke={2.8} />
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 540, top: 912, perspective: 1300}}>
				<div style={{transform: `translate(-50%, -50%) rotateX(${mix(66, 13, auf)}deg) rotateZ(${mix(-9, -1.5, auf)}deg) scale(${mix(0.45, 1, auf)})`, opacity: Math.min(1, auf * 2)}}>
					<DokumentBlatt zeilen={zeilen} />
				</div>
			</div>
			<Blende top={0.6} von={31} bis={74} />
			<SceneTag text="WAS KAM RAUS?" color="#FFFFFF" icon="doc" />
			<Zeile text={FESTGEHALTEN.kopf} size={84} top={368} on={s} />
			<Zeile text={FESTGEHALTEN.kopf2} size={104} top={458} on={f} color={YELLOW} depth={12} />
			<Hinweis text={HINWEIS.dokument} />
			<Sfx name="paper.move" at={8} volume={0.75} />
			<Sfx name="headline.accent" at={atF + 2} volume={0.6} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 9 · 2027 */

export const ZukunftScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const i1 = cue(cues, 'i1', 4);
	const i2 = cue(cues, 'i2', 100);
	const at27 = wordFrame(cues, '2027', i1.from) - 4;
	const atAus = wordFrame(cues, 'Stadt', i1.from + 44) + 2;
	const atThe = wordFrame(cues, 'Themen', i2.from + 40) - 12;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: ZAHL_CAMS.start}, {frame: Math.round(i1.from + 46), cam: ZAHL_CAMS.marken}, {frame: i2.from + 6, cam: ZAHL_CAMS.zahl}, {frame: durationInFrames + 8, cam: ZAHL_CAMS.ende}], EASE_IN_OUT);
	const on = [0, 1, 2, 3].map((k) => interpolate(frame, [at27 - 4 + k * 5, at27 + 18 + k * 5], [0, 1], {...clamp, easing: EASE_OUT}));
	const t1 = useSpring(atAus, 12, 160);
	const t2 = useSpring(atThe, 12, 160);
	const p1 = 1 - ease(frame, i2.from - 4, 8);
	const blatt = interpolate(frame, [0, 11], [1, 0], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ZahlDefs />
			<MainWelt camera={cam} t={frame + 300} markt={0} nebel={0.35} zusatz={zahl2027({on, t: frame, glanz: interpolate(frame, [i2.from, i2.from + 40], [0, 1], clamp), spur: interpolate(frame, [0, 40], [0.15, 1], clamp)})} />
			<Blende top={0.6} von={36} bis={68} />
			{blatt > 0.01 ? <div style={{position: 'absolute', left: 540, top: 1040, width: mix(560, 640, blatt), height: mix(8, 440, blatt), translate: '-50% -50%', borderRadius: 12, background: 'linear-gradient(#FFFFFF, #FFE9B0)', opacity: Math.min(1, blatt * 1.6) * 0.92, boxShadow: '0 0 50px rgba(255,220,140,0.7)'}} /> : null}
			{ZEITACHSE.map((z, k) => {
				const p = projectWorld(cam, MARKEN[k]);
				if (!p || p.depth < 70 || p.y > 1165) return null;
				const o = ease(frame, 2 + k * 7, 8) * interpolate(p.depth, [70, 120], [0, 1], clamp) * interpolate(p.y, [1110, 1160], [1, 0], clamp) * (1 - ease(frame, atAus + 20, 10));
				if (o < 0.01) return null;
				const seite = k === 0 ? -1 : 1;
				return (
					<React.Fragment key={z.datum}>
						<div style={{position: 'absolute', left: p.x - 13, top: p.y - 13, width: 26, height: 26, borderRadius: 13, background: '#FFFFFF', border: `6px solid ${k ? FARBE.politik : FARBE.momem}`, boxSizing: 'border-box', opacity: o}} />
						<div style={{position: 'absolute', left: Math.max(230, Math.min(780, p.x + seite * 190)), top: p.y - 46 - k * 22, translate: '-50% 0', opacity: o}}>
							<Karte farbe={k ? FARBE.politik : FARBE.momem} style={{padding: '9px 18px 11px'}}>
								<T size={34}>{z.datum}</T>
								<T size={25} body w={700} color="#E6ECFF">{z.text}</T>
							</Karte>
						</div>
					</React.Fragment>
				);
			})}
			<SceneTag text="WIE GEHT ES WEITER?" color={YELLOW} icon="clock" />
			{p1 > 0.01 ? (
				<div style={{opacity: p1}}>
					<Zeile text="FORUM SOLL" size={74} top={372} on={t1} />
					<Zeile text="AUSGEBAUT WERDEN" size={84} top={452} on={t1} color={YELLOW} depth={11} />
					<Mitte top={566} opacity={Math.min(1, t1)}>
						<Pill text={AUSBLICK.wer} color={FARBE.politik} icon="info" size={27} />
					</Mitte>
				</div>
			) : (
				<>
					<Zeile text="EIGENE THEMENWAHL" size={78} top={372} on={t2} />
					<Zeile text="MÖGLICH" size={108} top={458} on={t2} color={YELLOW} depth={12} />
					<Mitte top={594} opacity={Math.min(1, t2)}>
						<Pill text={AUSBLICK.themenWer} color={FARBE.jugend} icon="info" size={27} />
					</Mitte>
				</>
			)}
			<Hinweis text={HINWEIS.stadt} />
			<Sfx name="impact.statistic" at={at27 + 14} volume={0.6} />
			<Sfx name="number.reveal" at={atThe + 2} volume={0.85} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 10 · Festgehalten · angekündigt · offen */

export const OffenScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const j1 = cue(cues, 'j1', 4);
	const j2 = cue(cues, 'j2', 78);
	const atOffen = wordFrame(cues, 'offen', j1.from + 56) - 4;
	const atTermin = wordFrame(cues, 'Folgetermin', j2.from + 6) - 3;
	const atStellen = wordFrame(cues, 'Stellen', j2.from + 46) - 4;
	const atBest = wordFrame(cues, 'bestätigt', j2.from + 95) - 10;
	const start = ZAHL_CAMS.ende;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: start}, {frame: 34, cam: ZAHL_CAMS.hinten}, {frame: durationInFrames + 8, cam: {...ZAHL_CAMS.hinten, y: 49}}], EASE_IN_OUT);
	const kopf = useSpring(8, 13, 160);
	const k = [useSpring(10, 13, 150), useSpring(20, 13, 150), useSpring(Math.min(atOffen, 48), 12, 150)];
	const puls = interpolate(frame, [atOffen, atOffen + 7, atOffen + 18], [1, 1.05, 1], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<ZahlDefs />
			<MainWelt camera={cam} t={frame + 480} markt={0} nebel={0.35} zusatz={zahl2027({on: [1, 1, 1, 1], t: frame, spur: 1})} />
			<AbsoluteFill style={{opacity: ease(frame, 4, 20), background: 'linear-gradient(rgba(4,7,22,0.7) 0%, rgba(4,7,22,0.5) 22%, rgba(4,7,22,0.12) 30%, rgba(4,7,22,0.2) 38%, rgba(4,7,22,0.72) 46%, rgba(4,7,22,0.8) 66%, rgba(4,7,22,0.92) 100%)'}} />
			<SceneTag text="DER STAND" color={FARBE.offen} icon="info" />
			<Zeile text="WAS BLEIBT OFFEN?" size={78} top={370} on={kopf} />
			{STATUS.map((s, i) => {
				const farbe = [FARBE.moderation, YELLOW, FARBE.offen][i];
				const v = k[i];
				if (v < 0.02) return null;
				return (
					<div key={s.stufe} style={{position: 'absolute', left: 64, width: 866, top: 806 + i * 122, opacity: Math.min(1, v * 1.6), translate: `0 ${(1 - v) * 36}px`, scale: String(i === 2 ? puls : 1)}}>
						<Karte farbe={farbe} dashed={i === 2} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '13px 24px'}}>
							<P2Icon name={s.icon} size={52} color={farbe} stroke={2.7} />
							<div>
								<T size={25} color={farbe} ls={1.6}>{s.stufe}</T>
								<T size={34} style={{marginTop: 2}}>{s.text}</T>
							</div>
						</Karte>
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 64, width: 866, top: 1176, display: 'flex', justifyContent: 'center', gap: 16}}>
				{OFFEN.map((x, i) => {
					const at = [atTermin, atStellen][i];
					return (
						<div key={x} style={{opacity: ease(frame, at, 8), translate: `0 ${(1 - ease(frame, at, 10)) * 18}px`}}>
							<Pill text={x} color={FARBE.offen} size={27} dashed icon="info" />
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 64, width: 866, top: 1238, display: 'flex', justifyContent: 'center', opacity: ease(frame, atBest, 10)}}>
				<T size={24} body w={800} color="#FFFFFF" ls={0.6} style={{textShadow: '0 2px 10px #000'}}>{OFFEN_HINWEIS}</T>
			</div>
			<Sfx name="data.click" at={12} volume={0.7} />
			<Sfx name="data.click" at={22} volume={0.7} />
			<Sfx name="impact.subtle" at={Math.min(atOffen, 48) + 11} volume={0.56} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 11 · Kommentarfrage */

const O_START: WorldCam = {...MAIN_CAMS.weit, x: 930, y: 60, cy: 1180};

export const FrageScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const q1 = cue(cues, 'q1', 4);
	const atKom = wordFrame(cues, 'Kommentare', q1.from + 110) - 8;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: {...O_START, x: 760, y: 44}}, {frame: durationInFrames + 8, cam: O_START}], EASE_IN_OUT);
	const s1 = useSpring(4, 12, 160);
	const s2 = useSpring(12, 11, 160);
	const licht = interpolate(frame, [atKom + 4, atKom + 30], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<MainWelt camera={cam} t={frame + 700} markt={0} nebel={0.5} />
			<Blende top={0.7} von={42} bis={66} />
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text="WELCHES THEMA" size={92} top={368} on={s1} />
			<Zeile text="FEHLT EUCH?" size={124} top={470} on={s2} color={YELLOW} depth={14} glow={0.4} />
			{THEMEN.map((t, i) => {
				const a = frame / 60 + (i / 4) * Math.PI * 2;
				const on = interpolate(frame, [10 + i * 5, 24 + i * 5], [0, 1], {...clamp, easing: EASE_OUT});
				const x0 = 300 + (i % 2) * 480;
				const y0 = 736 + Math.floor(i / 2) * 266;
				const x = mix(x0 + Math.cos(a) * 9, [420, 640, 520, 700][i], licht);
				const y = mix(y0 + Math.sin(a) * 9, [1020, 1000, 1052, 1040][i], licht);
				const g = mix(1, 0.09, licht) * mix(0.5, 1, on);
				return (
					<React.Fragment key={t.text}>
						<div style={{position: 'absolute', left: x, top: y, translate: '-50% -50%', scale: String(g), opacity: on, width: 164, height: 164, borderRadius: 82, background: `radial-gradient(circle at 34% 28%, #FFFFFF 0%, ${t.farbe} 38%, ${withAlpha(t.farbe, 0.55)} 78%, ${withAlpha(t.farbe, 0.8)} 100%)`, boxShadow: `0 26px 60px rgba(0,0,0,0.5), 0 0 ${50 + 120 * licht}px ${withAlpha(t.farbe, 0.7)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<P2Icon name={t.icon} size={92} color="#141C4A" stroke={2.4} />
						</div>
						<div style={{position: 'absolute', left: x0, top: y0 + 92, translate: '-50% 0', opacity: on * (1 - ease(frame, atKom, 8))}}>
							<Pill text={t.text} color={t.farbe} size={28} />
						</div>
					</React.Fragment>
				);
			})}
			<In at={atKom + 4} dy={18} style={{left: 0, width: 1080, top: 640, display: 'flex', justifyContent: 'center'}}>
				<Pill text="SCHREIBT'S IN DIE KOMMENTARE" color="#FFFFFF" icon="chat" size={34} />
			</In>
			<Sfx name="notify.soft" at={atKom + 6} volume={0.65} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ 12 · Outro */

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
