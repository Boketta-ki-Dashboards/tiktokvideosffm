import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {interpolateCamera, type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {DatenRaumHintergrund, lichtSaeule, plattform, type V3, weltLinie, type WeltObjekt, WeltObjekte} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {EntwurfTafel} from '../../../formats/frankfurt-erklaert/visuals/EntwurfTafel';
import {interpolateWorldCam, projectWorld, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {clamp, EASE_IN_OUT, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {AUSWAHL, ENTSCHEIDUNG, GROESSE_FARBE, ORTE, ZEITPLAN, ZWANZIGER} from '../data/fakten';
import {EU_PLANE, europaGeo, EuropaKarte} from '../visuals/EuropaKarte';
import {AstMitVoegeln, BienenfresserFlug, Flusswelt} from '../visuals/Natur';
import {scheinRaster, ZEIT_PUNKTE} from '../geometrie';
import {GemeinsameKennzeichnung} from './Frankfurt';
import {GoldPartikel, Illu, In, Panel, Pill, Raum, SceneTag, Z} from './Kit';

/**
 * #35 – europäischer Teil der Reise „From Frankfurt to Europe“: Tafel dreht sich auf die Vorderseite → eigene Flusswelt mit
 * Bienenfressern (Illustration) und Motto → Auswahlverfahren (zehn Vorschläge symbolisch, fast 10 Mio. Antworten ≠ Abstimmung, Rat der EZB,
 * Entwurf H) → Europakarte (Frankfurt · Brüssel · Luxemburg) → alle sechs Rückseiten im gleichen Maßstab → 3D-Zeitachse bis
 * „voraussichtlich Anfang der 2030er“.
 */

const NACHT = COLORS.night;
const MATCH = {left: 64, top: 610, width: 880} as const;

/* ------------------------------------------------------------------ Szene 3: Vorderseite, Bienenfresser, Motto, Vorne/Hinten */

export const VorderseiteScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const c1 = cue(cues, 'c1', 0);
	const c2 = cue(cues, 'c2', 126);
	const c3 = cue(cues, 'c3', 257);
	const atVorne = Math.max(0, wordFrame(cues, 'Vorne', c1.from) - 2);
	const atBf = wordFrame(cues, 'Bienenfresser', c1.from + 30) - 6;
	const atAst = wordFrame(cues, 'Ast', c1.from + 60) - 4;
	const atZug = wordFrame(cues, 'wärmeliebende', c1.from + 80) - 4;
	const atMotto = wordFrame(cues, 'Motto', c2.from + 6) - 6;
	const atFluss = wordFrame(cues, 'Flüsse', c2.from + 40) - 3;
	const atVoegel = wordFrame(cues, 'Vögel', c2.from + 60) - 3;
	const atStark = wordFrame(cues, 'stark', c2.from + 80) - 4;
	const atNatur = wordFrame(cues, 'Natur', c3.from + 10) - 4;
	const atGeb = wordFrame(cues, 'Gebäude', c3.from + 40) - 4;
	const flip = interpolate(frame, [atVorne, atVorne + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	// Tafel: Abgleich-Position → oben (Bienenfresser) → klein (Motto) → aus (Vorne/Hinten)
	const p1 = interpolate(frame, [atBf, atBf + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const p2 = interpolate(frame, [atMotto, atMotto + 16], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const p3 = interpolate(frame, [c3.from - 8, c3.from + 6], [0, 1], clamp);
	const w = MATCH.width + (640 - MATCH.width) * p1 + (400 - 640) * p2;
	const left = MATCH.left + ((1080 - 640) / 2 - MATCH.left) * p1 + ((1080 - 400) / 2 - (1080 - 640) / 2) * p2;
	const top = MATCH.top + (392 - MATCH.top) * p1 + (372 - 392) * p2;
	const welt = interpolate(frame, [0, 10], [0.25, 1], clamp);
	const kamera = {
		tilt: interpolate(frame, [atMotto, c3.from + 30], [0, 220], {...clamp, easing: EASE_IN_OUT}),
		zoom: interpolate(frame, [0, durationInFrames], [1.0, 1.08], clamp),
		pan: interpolate(frame, [0, durationInFrames], [-20, 30], clamp),
	};
	const voegel = [0, 1, 2].map((i) => interpolate(frame, [atAst - 6 + i * 5, atAst + 8 + i * 5], [0, 1], {...clamp, easing: EASE_OUT}));
	const zug = interpolate(frame, [atZug, atZug + 90], [0, 1], clamp);
	const fliegen = interpolate(frame, [atVoegel, atVoegel + 120], [0, 1], clamp);
	const motto = useSpring(atMotto + 6, 12, 160);
	const motto2 = useSpring(atStark, 12, 160);
	const glanz = interpolate(frame, [atFluss, atFluss + 10, atFluss + 60], [0, 1, 0.6], clamp);
	const mottoUp = interpolate(frame, [c3.from - 6, c3.from + 10], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const ast = interpolate(frame, [c2.from + 40, c2.from + 70], [1, 0], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, opacity: welt}}>
				<Flusswelt t={frame} kamera={kamera} glanz={glanz}>
					{ast > 0.01 ? (
						<g opacity={ast}>
							<AstMitVoegeln t={frame} x0={150} y0={1190} x1={930} y1={1120} scale={1.35} sichtbar={voegel} />
						</g>
					) : null}
					{[0, 1, 2, 3].map((i) => {
						const u = zug * 1.4 - i * 0.12;
						if (u <= 0 || u >= 1.1) return null;
						return <BienenfresserFlug key={`z${i}`} x={1150 - u * 1400} y={760 - i * 46 + Math.sin(u * 6 + i) * 20} scale={0.75 - i * 0.08} schlag={Math.sin(frame / 2.6 + i)} deckkraft={Math.min(1, (1.1 - u) * 4)} />;
					})}
					{[0, 1, 2, 3, 4].map((i) => {
						const u = fliegen * 1.3 - i * 0.1;
						if (u <= 0 || u >= 1.2) return null;
						return <BienenfresserFlug key={`f${i}`} x={-120 + u * 1350} y={1060 - u * 340 - i * 40} scale={1 - i * 0.1} spiegeln schlag={Math.sin(frame / 2.4 + i * 1.7)} deckkraft={Math.min(1, (1.2 - u) * 4)} />;
					})}
				</Flusswelt>
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.75) 0%, rgba(4,8,24,0.2) 20%, rgba(4,8,24,0) 40%, rgba(4,8,24,0.05) 70%, rgba(4,8,24,0.7) 100%)'}} />
			<AbsoluteFill style={{backgroundColor: 'rgba(4,6,20,0.45)', opacity: p3}} />
			<SceneTag text={frame < atMotto ? 'DIE VORDERSEITE' : 'DAS THEMA'} color={Z.gold} icon="doc" />
			{p3 < 1 ? (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - p3}}>
					<EntwurfTafel
						src={ZWANZIGER.hinten}
						backSrc={ZWANZIGER.vorne}
						flip={flip}
						width={w}
						ratio={ZWANZIGER.ratio}
						glow={0.5}
						glowColor={Z.gold}
						labelSize={p1 > 0.5 ? 20 : 22}
						hinweis={flip > 0.5 && p2 < 0.2 ? 'VORDERSEITE · 20 EURO · ENTWURF H' : undefined}
						hinweisColor={Z.goldHell}
						style={{left, top}}
					/>
				</div>
			) : null}
			{/* Bienenfresser-Beschriftung (eigene Illustration) */}
			<In at={atBf + 4} out={ast * interpolate(frame, [atMotto, atMotto + 8], [1, 0], clamp)} dy={24} style={{left: 0, right: 0, top: 836, display: 'flex', justifyContent: 'center'}}>
				<Pill text="DREI BIENENFRESSER" color={Z.gold} size={32} />
			</In>
			<In at={atZug} out={ast * interpolate(frame, [atMotto, atMotto + 8], [1, 0], clamp)} dy={24} style={{left: 0, right: 0, top: 906, display: 'flex', justifyContent: 'center'}}>
				<Pill text="WÄRMELIEBENDE ZUGVÖGEL" color={Z.cyan} size={25} />
			</In>
			{/* Motto */}
			{frame >= atMotto ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 680 - 290 * mottoUp, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, scale: String(1 - 0.3 * mottoUp), transformOrigin: '50% 0%'}}>
					<div style={{opacity: Math.min(1, motto * 1.6), translate: `0 ${(1 - motto) * 40}px`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: Z.blau, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>DAS MOTTO DER SERIE</span>
					</div>
					<div style={{opacity: Math.min(1, motto * 1.6), scale: String(0.8 + 0.2 * motto)}}>
						<Raum text="FLÜSSE UND VÖGEL" size={80} color={Z.gold} side={Z.goldSeite} depth={13} glow={0.45} shine={interpolate(frame, [atFluss, atFluss + 36], [0, 1], clamp)} />
					</div>
					<div style={{opacity: Math.min(1, motto2 * 1.6), translate: `0 ${(1 - motto2) * 30}px`}}>
						<Raum text="STARK DURCH VIELFALT" size={66} color="#FFFFFF" depth={10} glow={0.3} />
					</div>
					<div style={{marginTop: 10, opacity: Math.min(1, motto2 * 1.6) * (1 - mottoUp)}}>
						<Pill text="LAUT EZB · THEMA VON ENTWURF H" color={Z.blau} icon="info" size={21} />
					</div>
				</div>
			) : null}
			{/* Vorne Natur | hinten Institutionen */}
			{p3 > 0.001 ? (
				<>
					{[
						{src: ZWANZIGER.vorne, kopf: 'VORNE', unter: 'NATUR', at: atNatur, left: 64, col: Z.ok},
						{src: ZWANZIGER.hinten, kopf: 'HINTEN', unter: 'INSTITUTIONEN', at: atGeb, left: 510, col: Z.gold},
					].map((s) => (
						<In key={s.kopf} at={s.at} dy={50} style={{left: s.left, top: 640, width: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
							<div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.textMuted}}>{s.kopf}</span>
								<Raum text={s.unter} size={s.unter.length > 8 ? 40 : 52} color={s.col} depth={6} glow={0.3} />
							</div>
							<div style={{position: 'relative', width: 420, height: 420 / ZWANZIGER.ratio}}>
								<EntwurfTafel src={s.src} width={420} ratio={ZWANZIGER.ratio} label={null} glow={0.6} glowColor={s.col} style={{left: 0, top: 0}} />
							</div>
						</In>
					))}
					{frame >= atNatur ? <GemeinsameKennzeichnung top={960} text="GESTALTUNGSENTWURF · QUELLE: EZB" hinweis="AUSGEWÄHLTER ENTWURF – NOCH KEIN FERTIGER SCHEIN" /> : null}
				</>
			) : null}
			{ast > 0.01 && frame >= atBf ? <Illu text="VÖGEL UND FLUSS: ILLUSTRATION" top={1200} opacity={ast} /> : null}
			<Sfx name="page.turn" at={atVorne + 4} />
			<Sfx name="headline.accent" at={atMotto + 8} volume={0.8} />
			<Sfx name="compare.accent" at={atGeb + 4} volume={0.75} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 4: Auswahl – 10 Vorschläge, fast 10 Mio. Antworten, Rat der EZB, Entwurf H */

const AUSWAHL_CAM_A: WorldCam = {x: 0, y: 160, z: -520, pitch: 14, yaw: 0, f: 1100, cy: 960};
const AUSWAHL_CAM_B: WorldCam = {x: 40, y: 220, z: -380, pitch: 22, yaw: 4, f: 1100, cy: 960};

/** Neutrale Karte (symbolisch, kein echter Entwurf). */
const Karte: React.FC<{nr: number; hervor?: number}> = ({nr, hervor = 0}) => (
	<div style={{width: 210, height: 116, borderRadius: 12, background: `linear-gradient(135deg, ${withAlpha('#2B3F86', 0.95)}, ${withAlpha('#141E4A', 0.95)})`, border: `2.5px solid ${withAlpha(Z.gold, 0.45 + 0.55 * hervor)}`, boxShadow: `0 0 ${10 + 30 * hervor}px ${withAlpha(Z.gold, 0.2 + 0.5 * hervor)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
		<div style={{position: 'absolute', inset: 12, borderRadius: 8, border: `1.5px dashed ${withAlpha('#FFFFFF', 0.25)}`}} />
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, color: withAlpha('#FFFFFF', 0.85)}}>{nr}</span>
	</div>
);

export const AuswahlScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const d1 = cue(cues, 'd1', 0);
	const d2 = cue(cues, 'd2', 109);
	const d3 = cue(cues, 'd3', 214);
	const atZehn = wordFrame(cues, 'zehn', d1.from + 20) - 4;
	const atWett = wordFrame(cues, 'EU-weiten', d1.from + 60) - 4;
	const atUmfrage = wordFrame(cues, 'Online-Umfrage', d2.from + 10) - 6;
	const atMio = wordFrame(cues, 'Millionen', d2.from + 50) - 4;
	const atAntw = wordFrame(cues, 'Antworten', d2.from + 70) - 4;
	const atRat = wordFrame(cues, 'Rat', d3.from + 20) - 4;
	const atEntwurf = wordFrame(cues, 'Entwurf', d3.from + 70) - 6;
	const atAtelier = wordFrame(cues, 'Atelier', d3.from + 110) - 4;
	const atReg = wordFrame(cues, 'Regensburg', d3.from + 140) - 4;
	const cam = interpolateWorldCam(frame, [{frame: 0, cam: AUSWAHL_CAM_A}, {frame: durationInFrames, cam: AUSWAHL_CAM_B}], EASE_IN_OUT);
	// Karussell
	const ring = interpolate(frame, [0, 14], [0, 1], {...clamp, easing: EASE_OUT});
	const rot = frame * 0.55 + interpolate(frame, [atZehn - 4, atZehn + 30], [0, 36], {...clamp, easing: EASE_OUT});
	const ringUp = interpolate(frame, [atUmfrage - 6, atUmfrage + 14], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const ringOut = interpolate(frame, [d3.from - 8, d3.from + 6], [1, 0], clamp);
	const zehn = useSpring(atZehn, 12, 170);
	const mio = useSpring(atMio - 4, 12, 150);
	const zaehler = interpolate(frame, [atUmfrage + 4, atMio + 6], [0, 1], {...clamp, easing: EASE_OUT});
	const d2out = interpolate(frame, [d3.from - 8, d3.from + 4], [1, 0], clamp);
	const rat = useSpring(atRat - 6, 13, 160);
	const entwurf = useSpring(atEntwurf, 12, 150);
	const flip = interpolate(frame, [atEntwurf + 4, atEntwurf + 22], [0, 1], {...clamp, easing: EASE_IN_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} raster={0.75} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 45%, rgba(255,200,106,0.10), rgba(0,0,0,0) 70%)'}} />
			<GoldPartikel t={frame} n={30} opacity={0.5} />
			<SceneTag text="DIE AUSWAHL" color={Z.gold} icon="users" />
			{/* 3D-Karussell der zehn Vorschläge (symbolisch) */}
			{ringOut > 0.01 ? (
				<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: ring * ringOut, perspective: 1400, perspectiveOrigin: `540px ${700 - 150 * ringUp}px`}}>
					<div style={{position: 'absolute', left: 540, top: 700 - 170 * ringUp, transformStyle: 'preserve-3d', transform: `scale(${1 - 0.35 * ringUp}) rotateX(-10deg) rotateY(${rot}deg)`}}>
						{new Array(AUSWAHL.vorschlaege).fill(0).map((_, i) => (
							<div key={i} style={{position: 'absolute', left: -105, top: -58, transform: `rotateY(${i * 36}deg) translateZ(390px)`, backfaceVisibility: 'hidden'}}>
								<Karte nr={i + 1} />
							</div>
						))}
					</div>
				</div>
			) : null}
			{/* d1: 10 Vorschläge */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, zehn * 1.6) * interpolate(frame, [atUmfrage - 10, atUmfrage - 2], [1, 0], clamp), translate: `0 ${(1 - zehn) * 40}px`}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
					<Raum text="10" size={170} color={Z.gold} side={Z.goldSeite} depth={14} glow={0.45} />
					<Raum text="VORSCHLÄGE" size={72} color="#FFFFFF" depth={8} glow={0.2} />
				</div>
				<In at={atWett} dy={20} style={{position: 'relative'}}>
					<Pill text={`EU-WEITER WETTBEWERB · VORGESTELLT IM ${AUSWAHL.vorgestellt.toUpperCase()}`} color={Z.blau} icon="users" size={23} />
				</In>
			</div>
			{frame < atUmfrage ? <Illu text="SYMBOLISCH · KEINE ECHTEN ENTWÜRFE" top={1200} /> : null}
			{/* d2: fast 10 Millionen Antworten */}
			{frame >= atUmfrage && d2out > 0.01 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: d2out}}>
					<In at={atUmfrage} dy={20} style={{position: 'relative'}}>
						<Pill text="ONLINE-UMFRAGE" color={Z.cyan} icon="chat" size={28} />
					</In>
					<div style={{display: 'flex', alignItems: 'baseline', gap: 16, opacity: Math.min(1, zaehler * 2) * Math.min(1, mio * 1.6)}}>
						<Raum text="FAST" size={64} color="#FFFFFF" depth={7} />
						<span style={{opacity: Math.min(1, mio * 1.5), scale: String(0.75 + 0.25 * mio), display: 'inline-block'}}>
							<Raum text="10 MIO." size={150} color={Z.gold} side={Z.goldSeite} depth={14} glow={0.5} shine={interpolate(frame, [atMio + 4, atMio + 34], [0, 1], clamp)} />
						</span>
					</div>
					<In at={atAntw} dy={20} style={{position: 'relative'}}>
						<Raum text="ANTWORTEN" size={70} color={Z.cyan} depth={8} glow={0.3} />
					</In>
					<In at={atAntw + 10} dy={20} style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
						<Pill text="KEINE ABSTIMMUNG" color={Z.offen} icon="alert" size={26} />
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>dazu: Befragung von {AUSWAHL.repraesentativ.toLocaleString('de-DE')} Menschen (laut EZB)</span>
					</In>
				</div>
			) : null}
			{/* Antwort-Ströme in den Zähler (symbolisch) */}
			{frame >= atUmfrage && d2out > 0.01 ? (
				<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: d2out * interpolate(frame, [atUmfrage, atUmfrage + 10, atAntw + 30, atAntw + 50], [0, 1, 1, 0.3], clamp)}}>
					{new Array(60).fill(0).map((_, i) => {
						const a = (i / 60) * Math.PI * 2;
						const u = ((frame - atUmfrage) * 0.03 + (i * 0.37) % 1) % 1;
						const r = 620 * (1 - u);
						return <circle key={i} cx={540 + Math.cos(a) * r} cy={860 + Math.sin(a) * r * 0.75} r={2 + 3 * u} fill={i % 3 === 0 ? Z.cyan : Z.goldHell} opacity={0.2 + 0.7 * u} />;
					})}
				</svg>
			) : null}
			{/* d3: Rat der EZB entscheidet → Entwurf H */}
			{frame >= d3.from - 6 ? (
				<>
					<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: Math.min(1, rat * 1.5)}}>
						<ellipse cx={540} cy={790} rx={470 * (0.85 + 0.15 * rat)} ry={150 * (0.85 + 0.15 * rat)} fill="none" stroke={withAlpha(Z.gold, 0.55)} strokeWidth={3} />
						<ellipse cx={540} cy={790} rx={430} ry={128} fill={withAlpha('#1A2660', 0.35)} stroke={withAlpha(Z.blau, 0.25)} strokeWidth={1.5} />
						{new Array(24).fill(0).map((_, i) => {
							const a = (i / 24) * Math.PI * 2 + frame * 0.004;
							const x = 540 + Math.cos(a) * 470;
							const y = 790 + Math.sin(a) * 150;
							const vorn = Math.sin(a) > 0;
							return <circle key={i} cx={x} cy={y} r={vorn ? 11 : 7} fill={vorn ? Z.goldHell : withAlpha(Z.gold, 0.5)} opacity={0.5 + 0.5 * Math.sin(frame / 10 + i)} />;
						})}
					</svg>
					<div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: Math.min(1, rat * 1.6) * interpolate(frame, [atEntwurf - 4, atEntwurf + 6], [1, 0], clamp), scale: String(0.8 + 0.2 * rat)}}>
						<Raum text="RAT DER EZB" size={88} color={Z.gold} side={Z.goldSeite} depth={11} glow={0.4} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: COLORS.text, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>ENTSCHEIDET</span>
					</div>
					<In at={atRat - 6} dy={-20} style={{left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center'}}>
						<Pill text={`RAT DER EZB ENTSCHEIDET · ${ENTSCHEIDUNG.datum}`} color={Z.gold} icon="gavel" size={27} />
					</In>
					<div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', opacity: Math.min(1, entwurf * 1.5), translate: `0 ${(1 - entwurf) * 120}px`, scale: String(0.6 + 0.4 * entwurf)}}>
						<div style={{position: 'relative', width: 600}}>
							<EntwurfTafel src={ZWANZIGER.hinten} backSrc={ZWANZIGER.vorne} flip={flip} width={600} ratio={ZWANZIGER.ratio} glow={0.7} glowColor={Z.gold} labelSize={20} style={{left: 0, top: 0}} />
						</div>
					</div>
					<In at={atEntwurf + 6} dy={30} style={{left: 0, right: 0, top: 892, display: 'flex', justifyContent: 'center'}}>
						<Raum text="ENTWURF H" size={110} color={Z.gold} side={Z.goldSeite} depth={13} glow={0.5} shine={interpolate(frame, [atEntwurf + 12, atEntwurf + 44], [0, 1], clamp)} />
					</In>
					<In at={atAtelier} dy={30} style={{left: 64, width: 866, top: 1030, display: 'flex', justifyContent: 'center'}}>
						<Panel color={Z.blau} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 22px'}}>
							<svg width={54} height={54} viewBox="0 0 54 54">
								<circle cx={18} cy={22} r={14} fill={withAlpha('#5B8CFF', 0.65)} />
								<circle cx={34} cy={20} r={12} fill={withAlpha('#7FE0C0', 0.6)} />
								<circle cx={27} cy={34} r={13} fill={withAlpha('#FFC86A', 0.6)} />
								<path d="M40 44 L50 54" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
							</svg>
							<div style={{display: 'flex', flexDirection: 'column'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{ENTSCHEIDUNG.atelier.toUpperCase()}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: frame >= atReg ? Z.gold : withAlpha(Z.gold, 0.35), whiteSpace: 'nowrap'}}>AUS REGENSBURG</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>Grundlage: analoge Aquarelle (laut Atelier)</span>
							</div>
						</Panel>
					</In>
				</>
			) : null}
			<Sfx name="number.reveal" at={atZehn + 2} />
			<Sfx name="impact.statistic" at={atMio + 2} volume={0.85} />
			<Sfx name="reveal.accent" at={atEntwurf + 8} volume={0.9} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 5: Europakarte → sechs Rückseiten im gleichen Maßstab */

const ANKER: [number, number] = [540, 980];

const ortPx = (id: string) => {
	const o = ORTE.find((x) => x.id === id);
	if (!o) throw new Error(`Ort ${id} fehlt`);
	return europaGeo().project([o.lon, o.lat]);
};

export const EuropaScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 0);
	const e2 = cue(cues, 'e2', 158);
	const atKom = wordFrame(cues, 'EU-Kommission', e1.from + 40) - 4;
	const atBru = wordFrame(cues, 'Brüssel', e1.from + 60) - 4;
	const atGer = wordFrame(cues, 'EU-Gerichtshof', e1.from + 90) - 4;
	const atLux = wordFrame(cues, 'Luxemburg', e1.from + 120) - 4;
	const atGroesse = wordFrame(cues, 'Größe', e2.from + 4) - 6;
	const atBlau = wordFrame(cues, 'blau', e2.from + 90) - 4;
	const atZw = wordFrame(cues, 'Zwanziger', e2.from + 70) - 4;
	const [fx, fy] = ortPx('frankfurt');
	const [bx, by] = ortPx('bruessel');
	const [lx, ly] = ortPx('luxemburg');
	const mitte: [number, number] = [(fx + bx) / 2, (fy + by) / 2 + 10];
	const cam: PlaneCamera = interpolateCamera(
		frame,
		[
			{frame: 0, cam: {x: EU_PLANE.width * 0.48, y: EU_PLANE.height * 0.5, zoom: 0.62, tilt: 42, rotate: 0}},
			{frame: 8, cam: {x: EU_PLANE.width * 0.48, y: EU_PLANE.height * 0.5, zoom: 0.66, tilt: 42, rotate: 0}},
			{frame: atKom, cam: {x: fx, y: fy, zoom: 1.6, tilt: 46, rotate: -4}},
			{frame: atLux + 10, cam: {x: mitte[0], y: mitte[1], zoom: 3.1, tilt: 50, rotate: -8}},
			{frame: durationInFrames, cam: {x: mitte[0], y: mitte[1], zoom: 3.3, tilt: 52, rotate: -10}},
		],
		EASE_IN_OUT,
	);
	const gridOn = interpolate(frame, [atGroesse, atGroesse + 18], [0, 1], {...clamp, easing: EASE_IN_OUT});
	const pin = (id: string, at: number, name: string, inst: string, color: string) => {
		const s = interpolate(frame, [at, at + 10], [0, 1], {...clamp, easing: EASE_OUT});
		return {
			key: id,
			...(() => {
				const [x, y] = ortPx(id);
				return {x, y};
			})(),
			node: (
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s * (1 - gridOn), scale: String(0.7 + 0.3 * s)}}>
					<div style={{padding: '4px 12px', borderRadius: 10, background: 'rgba(8,10,28,0.92)', border: `2.5px solid ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color, whiteSpace: 'nowrap'}}>{name}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>{inst}</span>
					</div>
					<div style={{width: 3, height: 34, background: color}} />
					<div style={{width: 18, height: 18, borderRadius: 9, background: color, boxShadow: `0 0 22px ${color}`}} />
				</div>
			),
		};
	};
	const markers = [pin('frankfurt', 4, 'FRANKFURT', 'EZB · 20 €', Z.gold), pin('bruessel', atBru, 'BRÜSSEL', 'EU-KOMMISSION · 10 €', Z.blau), pin('luxemburg', atLux, 'LUXEMBURG', 'EU-GERICHTSHOF · 50 €', Z.ok)];
	const raster = scheinRaster();
	// Tafeln 10 € und 50 € in Phase 1 (oben links / oben rechts), danach in ihre Rasterplätze
	const p1 = {10: {left: 64, top: 420, w: 400}, 50: {left: 530, top: 420, w: 400}} as const;
	const pinScreen = (x: number, y: number) => projectPlanePoint(cam, ANKER, 1500, x, y, 0);
	const sb = pinScreen(bx, by);
	const sl = pinScreen(lx, ly);
	const tafel10 = interpolate(frame, [atKom, atKom + 14], [0, 1], {...clamp, easing: EASE_OUT});
	const tafel50 = interpolate(frame, [atGer, atGer + 14], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, opacity: 1 - 0.7 * gridOn}}>
				<EuropaKarte camera={cam} t={frame} anchor={ANKER} markers={markers} />
			</div>
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.82) 0%, rgba(4,8,24,0.35) 22%, rgba(4,8,24,0.05) 45%, rgba(4,8,24,0.1) 68%, rgba(4,8,24,0.8) 100%)'}} />
			<SceneTag text={frame < atGroesse ? 'DIE ANDEREN SCHEINE' : 'ALLE SECHS SCHEINE'} color={Z.gold} icon="pin" />
			{/* Leitlinien von den Tafeln zu den Orten */}
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - gridOn}}>
				{tafel10 > 0.01 ? <path d={`M${p1[10].left + p1[10].w / 2},${p1[10].top + 260} L${sb.x},${sb.y - 70}`} stroke={withAlpha(Z.blau, 0.8)} strokeWidth={2.5} strokeDasharray="7 6" opacity={tafel10} /> : null}
				{tafel50 > 0.01 ? <path d={`M${p1[50].left + p1[50].w / 2},${p1[50].top + 268} L${sl.x},${sl.y - 70}`} stroke={withAlpha(Z.ok, 0.8)} strokeWidth={2.5} strokeDasharray="7 6" opacity={tafel50} /> : null}
			</svg>
			{raster.map((r) => {
				const ist = r.wert === 10 || r.wert === 50;
				const start = r.wert === 10 ? p1[10] : r.wert === 50 ? p1[50] : null;
				const auf = ist ? (r.wert === 10 ? tafel10 : tafel50) : interpolate(frame, [atGroesse + 4 + (r.wert === 20 ? 0 : 6), atGroesse + 20], [0, 1], {...clamp, easing: EASE_OUT});
				if (auf <= 0.001) return null;
				const g = gridOn;
				const left = start ? start.left + (r.left - start.left) * g : r.left;
				const top = start ? start.top + (r.top - start.top) * g : r.top;
				const w = start ? start.w + (r.w - start.w) * g : r.w;
				const zw = r.wert === 20;
				const hell = zw ? interpolate(frame, [atZw, atZw + 10], [0, 1], clamp) : 0;
				return (
					<div key={r.wert} style={{position: 'absolute', left, top: top + (1 - auf) * 40, width: w, opacity: Math.min(1, auf * 1.4) * (zw || g > 0.5 || ist ? 1 : g)}}>
						<div style={{position: 'relative', width: w, height: w / r.ratio}}>
							<EntwurfTafel src={r.bild} width={w} ratio={r.ratio} label={null} glow={zw ? 0.4 + 0.6 * hell : 0.15} glowColor={zw ? Z.gold : Z.blau} style={{left: 0, top: 0}} />
						</div>
						<div style={{marginTop: 8, display: 'flex', justifyContent: 'center'}}>
							{g < 0.5 && start ? (
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 3px 10px rgba(0,0,0,0.9)'}}>
									{r.wert} € · {r.wert === 10 ? 'EU-KOMMISSION' : 'EU-GERICHTSHOF'}
								</span>
							) : (
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: zw ? 26 : 22, color: zw ? Z.gold : COLORS.textMuted, whiteSpace: 'nowrap', textShadow: '0 3px 10px rgba(0,0,0,0.9)'}}>
									{r.wert} €{zw && frame >= atBlau ? ` · BLEIBT ${GROESSE_FARBE.zwanzigerFarbe}` : ''}
								</span>
							)}
						</div>
					</div>
				);
			})}
			{frame < atGroesse + 6 && Math.max(tafel10, tafel50) > 0.01 ? <GemeinsameKennzeichnung top={712} /> : null}
			{gridOn > 0.01 ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 392, display: 'flex', justifyContent: 'center', opacity: gridOn}}>
						<Pill text={`${GROESSE_FARBE.text} · ${GROESSE_FARBE.urheber.toUpperCase()}`} color={Z.gold} icon="check" size={22} />
					</div>
					<div style={{opacity: gridOn}}>
						<GemeinsameKennzeichnung top={1196} size={19} />
					</div>
				</>
			) : null}
			{frame < atGroesse ? <Illu text="KARTE: NATURAL EARTH · SCHEMATISCH" top={1200} /> : null}
			<Sfx name="map.zoom" at={atKom} />
			<Sfx name="map.marker" at={atBru + 2} volume={0.8} />
			<Sfx name="compare.accent" at={atGroesse + 14} volume={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Szene 6: 3D-Zeitachse bis „voraussichtlich Anfang der 2030er“ */

/** Kameras (geprüft mit der Projektion: in `Z_CAM_WEIT` liegen alle vier Beschriftungen ohne Überlappung zwischen y 596 und 1057). */
const Z_CAM_START: WorldCam = {x: -280, y: 120, z: -300, pitch: 14, yaw: 12, f: 1150, cy: 1040};
const Z_CAM_ZIEL: WorldCam = {x: 120, y: 150, z: 480, pitch: 12, yaw: 12, f: 1150, cy: 1000};
const Z_CAM_WEIT: WorldCam = {x: -20, y: 380, z: -560, pitch: 28, yaw: 0, f: 1150, cy: 1000};

const STATUS_TEXT: Record<string, {t: string; c: string}> = {
	erledigt: {t: 'ERLEDIGT', c: Z.ok},
	angekuendigt: {t: 'ANGEKÜNDIGT', c: Z.blau},
	prognose: {t: 'VORAUSSICHTLICH', c: Z.gold},
};

export const ZeitplanScene: React.FC<SceneProps> = ({cues, durationInFrames}) => {
	const frame = useCurrentFrame();
	const f1 = cue(cues, 'f1', 0);
	const f2 = cue(cues, 'f2', 163);
	const f3 = cue(cues, 'f3', 270);
	const atGeduld = Math.max(0, wordFrame(cues, 'Geduld', f1.from) - 4);
	const atVor = wordFrame(cues, 'voraussichtlich', f1.from + 70) - 6;
	const at2030 = wordFrame(cues, '2030er-Jahre', f1.from + 120) - 4;
	const atSicher = wordFrame(cues, 'Sicherheitsmerkmale', f2.from + 20) - 4;
	const atAuto = wordFrame(cues, 'Automaten', f2.from + 60) - 4;
	const atSorge = wordFrame(cues, 'Sorge', f3.from + 6) - 6;
	const atWert = wordFrame(cues, 'Wert', f3.from + 70) - 6;
	const cam = interpolateWorldCam(
		frame,
		[
			{frame: 0, cam: Z_CAM_START},
			{frame: Math.max(10, atVor - 10), cam: {...Z_CAM_START, z: -200, x: -230}},
			{frame: at2030 + 6, cam: Z_CAM_ZIEL},
			{frame: f2.from + 10, cam: Z_CAM_WEIT},
			{frame: durationInFrames + 10, cam: {...Z_CAM_WEIT, x: -10, z: -600}},
		],
		EASE_IN_OUT,
	);
	const lit = [
		interpolate(frame, [atGeduld, atGeduld + 12], [0, 1], clamp),
		interpolate(frame, [atSicher, atSicher + 12], [0, 1], clamp),
		interpolate(frame, [atAuto, atAuto + 12], [0, 1], clamp),
		interpolate(frame, [atVor, atVor + 14], [0, 1], clamp),
	];
	const objs: WeltObjekt[] = [];
	ZEIT_PUNKTE.forEach((p, i) => {
		const s = ZEITPLAN.schritte[i];
		const col = STATUS_TEXT[s.status].c;
		const pl = plattform(cam, {key: `p${i}`, x: p.x, z: p.z, r: i === 3 ? 46 : 34, h: 6, rise: 0.25 + 0.75 * lit[i], color: '#1C2A5E', edge: col, glow: lit[i]});
		if (pl) objs.push(pl);
		const ls = lichtSaeule(cam, {key: `l${i}`, x: p.x, z: p.z, r: i === 3 ? 34 : 24, h: i === 3 ? 190 : 110, color: col, o: 0.75 * lit[i]});
		if (ls) objs.push(ls);
	});
	const linien: React.ReactNode[] = [];
	for (let i = 0; i < ZEIT_PUNKTE.length - 1; i++) {
		const a = ZEIT_PUNKTE[i];
		const b = ZEIT_PUNKTE[i + 1];
		const l = weltLinie(cam, [a.x, 0.5, a.z] as V3, [b.x, 0.5, b.z] as V3);
		if (l) linien.push(<line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={i === 0 ? Z.ok : Z.blau} strokeWidth={4} strokeDasharray={i === 0 ? undefined : '14 10'} opacity={0.75} />);
	}
	const ziel = useSpring(at2030 - 4, 12, 150);
	const stempel = useSpring(atWert - 6, 11, 190);
	const keinDatum = useSpring(at2030 + 24, 13, 170);
	const labelAus = interpolate(frame, [atSorge, atSorge + 10], [1, 0.12], clamp);
	const dunkel = interpolate(frame, [atSorge, atSorge + 12], [0, 0.55], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: NACHT, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={cam} t={frame} raster={0.85} />
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{linien}
			</svg>
			<WeltObjekte objs={objs} />
			<GoldPartikel t={frame} n={26} opacity={0.45} />
			{ZEIT_PUNKTE.map((p, i) => {
				const s = ZEITPLAN.schritte[i];
				const st = STATUS_TEXT[s.status];
				const q = projectWorld(cam, [p.x, i === 3 ? 60 : 40, p.z]);
				if (!q || lit[i] <= 0.01) return null;
				const fade = interpolate(q.y, [400, 470], [0, 1], clamp) * interpolate(q.y, [1160, 1250], [1, 0], clamp);
				if (fade <= 0.01) return null;
				const sc = Math.max(0.8, Math.min(1.1, q.scale * 0.9));
				const W = 320;
				// Kasten bleibt in der sicheren Zone (x 64–930); die Leitlinie zeigt auf die Plattform
				const cxBox = Math.max(64 + (W * sc) / 2, Math.min(930 - (W * sc) / 2, q.x));
				return (
					<div key={s.id} style={{position: 'absolute', left: 0, top: 0, opacity: lit[i] * fade * labelAus}}>
						<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
							<line x1={cxBox} y1={q.y - 22} x2={q.x} y2={q.y} stroke={withAlpha(st.c, 0.85)} strokeWidth={2.5} />
						</svg>
						<div style={{position: 'absolute', left: cxBox, top: q.y - 22, translate: '-50% -100%', width: W, scale: String(sc), transformOrigin: '50% 100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '8px 12px', borderRadius: 14, background: 'rgba(8,10,28,0.93)', border: `2.5px ${s.status === 'prognose' ? 'dashed' : 'solid'} ${st.c}`, boxShadow: `0 0 24px ${withAlpha(st.c, 0.25)}`}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, letterSpacing: 1.4, color: st.c, whiteSpace: 'nowrap'}}>
								{s.kurz} · {st.t}
								{s.status === 'erledigt' ? ' ✓' : ''}
							</span>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: COLORS.text, whiteSpace: 'nowrap'}}>{s.titel}</span>
						</div>
					</div>
				);
			})}
			<AbsoluteFill style={{backgroundColor: `rgba(4,6,20,${dunkel})`}} />
			<SceneTag text="DER ZEITPLAN" color={Z.gold} icon="clock" />
			{/* Ziel: voraussichtlich Anfang der 2030er */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, ziel * 1.6) * interpolate(frame, [f2.from - 4, f2.from + 10], [1, 0], clamp), translate: `0 ${(1 - ziel) * 40}px`}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: Z.blau, textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>ERSTE NEUE SCHEINE · VORAUSSICHTLICH</span>
				<Raum text="ANFANG DER 2030ER" size={78} color={Z.gold} side={Z.goldSeite} depth={13} glow={0.5} shine={interpolate(frame, [at2030 + 4, at2030 + 40], [0, 1], clamp)} />
				<div style={{marginTop: 8, opacity: Math.min(1, keinDatum * 1.6)}}>
					<Pill text={ZEITPLAN.keinDatum} color={Z.offen} icon="info" size={23} dashed />
				</div>
			</div>
			{/* f2: Hinweise zu den Zwischenschritten */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: interpolate(frame, [f2.from, f2.from + 10, atSorge, atSorge + 10], [0, 1, 1, 0], clamp)}}>
				<In at={atSicher} dy={20} style={{position: 'relative'}}>
					<Pill text="VORHER: SICHERHEITSMERKMALE ENTWICKELN" color={Z.blau} icon="shield" size={26} />
				</In>
				<In at={atAuto} dy={20} style={{position: 'relative'}}>
					<Pill text="AUTOMATEN ANPASSEN" color={Z.blau} icon="check" size={26} />
				</In>
			</div>
			{/* f3: bisherige Scheine behalten ihren Wert */}
			{frame >= atSorge ? (
				<div style={{position: 'absolute', left: 64, width: 866, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
					<In at={atSorge} dy={24} style={{position: 'relative'}}>
						<Pill text="UND EURE JETZIGEN SCHEINE?" color={Z.cyan} icon="chat" size={28} />
					</In>
					<div style={{opacity: Math.min(1, stempel * 1.5), scale: String(1.4 - 0.4 * stempel), rotate: '-3deg'}}>
						<div style={{padding: '22px 32px', borderRadius: 22, border: `6px solid ${Z.ok}`, background: 'rgba(6,14,26,0.92)', boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 40px ${withAlpha(Z.ok, 0.25)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 1, color: Z.ok, whiteSpace: 'nowrap'}}>BISHERIGE EURO-SCHEINE</span>
							<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
								<P2Icon name="check" size={58} color={Z.ok} stroke={3.6} />
								<Raum text="BEHALTEN IHREN WERT" size={58} color="#FFFFFF" depth={7} glow={0.2} />
							</div>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted, whiteSpace: 'nowrap'}}>und bleiben neben der neuen Serie im Umlauf · laut EZB</span>
						</div>
					</div>
				</div>
			) : null}
			<Illu text="ZEITACHSE SCHEMATISCH · KEIN MASSSTAB IN JAHREN" top={1200} />
			<Sfx name="number.reveal" at={at2030 + 2} />
			<Sfx name="stamp.factcheck" at={atWert - 2} volume={0.85} />
		</AbsoluteFill>
	);
};
