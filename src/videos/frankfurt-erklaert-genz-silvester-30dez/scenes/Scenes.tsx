import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {WeltSzene} from '../../../formats/frankfurt-erklaert/welt';
import {zahl3d} from '../../../formats/frankfurt-erklaert/visuals/ziffern3d';
import {clamp, springIn} from '../../../lib/animation';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FrankfurtWorld, useEpisodeFrame} from '../../../world';
import type {ZusatzModell} from '../../../world/FrankfurtWorld';
import {MAT} from '../../../world/mesh';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {LineBadge, TramSide} from '../../frankfurt-erklaert-20nov-oepnv/visuals/Transit';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Hinweis, Mitte, Plakette} from '../../frankfurt-erklaert-innenstadtfonds-26dez/scenes/Teile';
import {setze} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum';
import {ZAHL555} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/welt';
import {ease, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, FRAGE, OUTRO, STAND} from '../content';
import {SILV_COVER_LAYOUT as T} from '../cover-layout';
import {PFADE} from '../zeit';

const NEWS = 'news' as const;
const FARBE = {gold: '#FFC46B', eis: '#C9DDFF', gruen: '#7FE0A0', grau: '#AEB8D0'};

/** Räumliche „200“ über dem Main (Ziffern aus #46). */
const Z200: readonly ZusatzModell[] = [
	{id: 'z200', matrix: setze(ZAHL555.x, ZAHL555.y, ZAHL555.z, ZAHL555.dreh, 1), spiegelt: true, bau: (b) => zahl3d(b, '200', ZAHL555.h, 9, {front: {farbe: '#FFD23E', mat: MAT.licht, extra: 0.3}, seite: {farbe: '#B97A12', mat: MAT.metall, flut: 0.8, ohneKante: true}, kante: {farbe: '#FFE9A8', mat: MAT.licht, extra: 0.8}})},
];
const FUNKEN = [[118, 236, 8], [212, 318, 5], [742, 228, 7], [862, 322, 5], [958, 214, 8], [480, 262, 4]];
const Funken: React.FC<{t: number}> = ({t}) => (
	<>
		{FUNKEN.map(([x, y, r], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#FFE3A6', opacity: 0.55 + 0.25 * Math.sin(t * 0.09 + i * 1.7), boxShadow: `0 0 ${r * 4}px ${r * 1.4}px rgba(255,196,107,0.45)`}} />
		))}
	</>
);

/** Klassischer Titel ohne Rahmen (Videoanfang = PNG). */
const TitelText: React.FC<{thumbnail?: boolean}> = ({thumbnail = false}) => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.62) 0%, rgba(4,7,22,0.55) 16%, rgba(4,7,22,0.66) 28%, rgba(4,7,22,0.4) 39%, rgba(4,7,22,0) 46%, rgba(4,7,22,0) 58%, rgba(4,7,22,0.6) 65%, rgba(4,7,22,0.88) 78%, rgba(4,7,22,0.94) 100%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: T.brandTop, height: T.brandBottom - T.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
				FRANKFURT
				<br />
				ERKLÄRT
			</div>
			<div style={{padding: '9px 16px', borderRadius: 10, background: RED, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>IN 30 SEKUNDEN</div>
		</div>
		{[
			{t: COVER.zeilen[0], top: T.line1Top, bottom: T.line1Bottom, size: T.line1Size, color: '#FFFFFF', side: Z.stahlSeite, d: 14},
			{t: COVER.zeilen[1], top: T.line2Top, bottom: T.line2Bottom, size: T.line2Size + 14, color: YELLOW, side: Z.goldSeite, d: 15},
		].map((z) => (
			<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={z.d} glow={0.35} />
			</div>
		))}
		<div style={{position: 'absolute', left: 56, right: 56, top: T.subTop, height: T.subBottom - T.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
			<span style={{padding: '5px 28px', borderRadius: 14, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: '#0B1236', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.55)'}}>{COVER.sub}</span>
		</div>
		<div style={{position: 'absolute', left: 56, right: 56, top: T.hinweisTop, height: T.hinweisBottom - T.hinweisTop, display: 'flex', justifyContent: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px solid ${FARBE.gold}`}}>
				<P2Icon name="info" size={28} color={FARBE.gold} stroke={3} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
			</div>
		</div>
		<div style={{position: 'absolute', left: T.sideMin, right: T.sideMin, top: T.metaTop, height: T.metaBottom - T.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
			<BrandLogo size={38} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
		</div>
		{thumbnail ? (
			<div style={{position: 'absolute', left: 36, right: 36, top: T.thumbTop, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: '2.5px solid #FFFFFF'}}>
					<P2Icon name="clock" size={26} color="#FFFFFF" />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
				</div>
			</div>
		) : null}
	</>
);
export const SilvesterCover: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#040818'}}>
		<FrankfurtWorld camera={PFADE.zahl.at(10)} t={10} licht="night" jahreszeit="winter" zusatz={Z200} />
		<Funken t={10} />
		<TitelText thumbnail />
	</AbsoluteFill>
);
export const EinstiegScene: React.FC<SceneProps> = () => {
	const ep = useEpisodeFrame();
	return (
		<WeltSzene fahrt={PFADE.zahl} licht="night" jahreszeit="winter" zusatz={Z200} lesbarkeit={0}>
			<Funken t={ep} />
			<TitelText />
		</WeltSzene>
	);
};

export const ZahlScene: React.FC<SceneProps> = () => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	return (
		<WeltSzene fahrt={PFADE.zahl} licht="night" jahreszeit="winter" zusatz={Z200} lesbarkeit={0.7} titelbereich={0.6}>
			<Funken t={ep} />
			<SceneTag text="OFFIZIELLES UPDATE" color={FARBE.gold} icon="info" />
			<Zeile text="GEN Z DEMO" size={96} top={378} on={ease(frame, 2, 8)} />
			<Zeile text="AN SILVESTER" size={96} top={478} on={ease(frame, 6, 8)} color={YELLOW} side={Z.goldSeite} />
			<Mitte top={1116} opacity={ease(frame, 14, 8)}>
				<Plakette text="ANGEMELDET" farbe="#FFFFFF" size={48} />
			</Mitte>
			<Mitte top={1204} opacity={ease(frame, 24, 8)}>
				<Pill text="31.12.2026" color={FARBE.gold} icon="clock" size={32} />
			</Mitte>
			<Sfx name="reveal.accent" at={4} volume={0.8} />
		</WeltSzene>
	);
};

/** Ruhige Welt hinter Infografiken (eine Fahrt in Episodenzeit). */
const Mittelteil: React.FC<{children: React.ReactNode}> = ({children}) => (
	<WeltSzene fahrt={PFADE.mitte} licht="night" jahreszeit="winter" lesbarkeit={0.8} titelbereich={0.7}>
		<AbsoluteFill style={{background: 'rgba(4,8,24,0.42)'}} />
		{children}
	</WeltSzene>
);

const Blatt: React.FC<{kopf: string; datum: string; sub: string; farbe: string; top: number; on: number; kippe?: number}> = ({kopf, datum, sub, farbe, top, on, kippe = 0}) => (
	<div style={{position: 'absolute', left: 190, width: 700, top, opacity: Math.min(1, on * 1.5), translate: `${(1 - on) * 180}px 0`, perspective: 1200}}>
		<div style={{transform: `rotateY(${kippe}deg)`, borderRadius: 30, overflow: 'hidden', background: '#F4F0E8', boxShadow: '0 30px 60px rgba(0,0,0,0.6), 14px 14px 0 rgba(0,0,0,0.35)', textAlign: 'center'}}>
			<div style={{background: farbe, padding: '14px 0', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 2, color: '#FFFFFF'}}>{kopf}</div>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 96, color: '#141B33', paddingTop: 6}}>{datum}</div>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: farbe, paddingBottom: 18}}>{sub}</div>
		</div>
	</div>
);

export const PolizeiScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a2 = cue(cues, 'a2', 8);
	const atV = wordFrame(cues, 'Anmeldung', a2.from + 45) - 10;
	const s1 = useSpring(2, 14, 160);
	const s2 = useSpring(atV, 13, 160);
	return (
		<Mittelteil>
			<SceneTag text="LAUT POLIZEI" color={FARBE.eis} icon="info" />
			<Zeile text="200" size={190} top={356} on={1} color={YELLOW} side={Z.goldSeite} depth={16} />
			<Blatt kopf="POLIZEIMELDUNG" datum="29.12." sub="2026 · VERÖFFENTLICHT" farbe="#1F3E73" top={620} on={s1} kippe={7} />
			<Blatt kopf="VERSAMMLUNG ANGEZEIGT" datum="31.12." sub="2026 · MIT 200 TEILNEHMENDEN" farbe="#C81E2B" top={930} on={s2} kippe={-7} />
			<Sfx name="document.reveal" at={atV + 2} volume={0.8} />
		</Mittelteil>
	);
};

export const OffenScene: React.FC<SceneProps> = () => {
	const frame = useCurrentFrame();
	const s = useSpring(14, 12, 170);
	return (
		<Mittelteil>
			<SceneTag text="WICHTIG" color={FARBE.gold} icon="info" />
			<Zeile text="200" size={170} top={372} on={1} color={YELLOW} side={Z.goldSeite} depth={15} />
			<Mitte top={580}>
				<Plakette text="ANGEMELDET" farbe="#FFFFFF" size={52} />
			</Mitte>
			<div style={{position: 'absolute', left: 0, width: 1080, top: 690, textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 130, color: RED, scale: String(s), textShadow: '0 8px 30px #000'}}>≠</div>
			<div style={{opacity: ease(frame, 18, 8)}}>
				<Zeile text="200" size={170} top={850} on={1} color={FARBE.grau} />
				<Mitte top={1050}>
					<Plakette text="TATSÄCHLICH VOR ORT" farbe={FARBE.grau} size={42} />
				</Mitte>
			</div>
			<Mitte top={1170} opacity={ease(frame, 30, 8)}>
				<Plakette text="TEILNAHME NOCH OFFEN" farbe={YELLOW} size={44} />
			</Mitte>
			<Sfx name="compare.accent" at={16} volume={0.8} />
		</Mittelteil>
	);
};

export const InitiativeScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a5 = cue(cues, 'a5', 130);
	const s1 = useSpring(2, 14, 160);
	const s2 = useSpring(16, 13, 160);
	const s3 = useSpring(a5.from + 4, 13, 150);
	const weg = ease(frame, a5.from - 2, 10);
	return (
		<Mittelteil>
			<SceneTag text="ZWEI ABSENDER" color={FARBE.eis} icon="users" />
			<div style={{opacity: 1 - weg, translate: `${-weg * 220}px 0`}}>
				<Blatt kopf="FRANKFURT" datum="31.12." sub="VERSAMMLUNG ANGEZEIGT" farbe="#C81E2B" top={372} on={s1} kippe={8} />
				<Blatt kopf="BUNDESINITIATIVE" datum="NEIN" sub="SIE DISTANZIERT SICH" farbe="#1F3E73" top={720} on={s2} kippe={-8} />
				<Mitte top={1070} opacity={ease(frame, 34, 8)}>
					<Pill text="Grund: Sicherheitsbedenken (laut Initiative)" color="#FFFFFF" size={32} />
				</Mitte>
			</div>
			{weg > 0.3 ? (
				<>
					<Zeile text="NÄCHSTER" size={92} top={374} on={s3} />
					<Zeile text="PROTESTTAG" size={92} top={470} on={s3} color={FARBE.eis} />
					<Blatt kopf="JANUAR 2027" datum="16." sub="SAMSTAG" farbe="#1F3E73" top={620} on={s3} />
					<Mitte top={990} opacity={ease(frame, a5.from + 14, 8)}>
						<Plakette text="BUNDESWEIT ANGEKÜNDIGT" farbe={FARBE.eis} size={42} />
					</Mitte>
				</>
			) : null}
			<Sfx name="page.turn" at={a5.from} volume={0.9} />
		</Mittelteil>
	);
};

export const VgfScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const a6 = cue(cues, 'a6', 8);
	const a7 = cue(cues, 'a7', 130);
	const l1 = wordFrame(cues, '11', a6.from + 70) - 6;
	const l2 = wordFrame(cues, '12', a6.from + 90) - 6;
	const l3 = wordFrame(cues, '14', a6.from + 108) - 6;
	const atU = wordFrame(cues, 'U4', a7.from + 40) - 8;
	const atP = wordFrame(cues, 'Prüft', a7.from + 60) - 6;
	const fahr = interpolate(frame, [0, 200], [-260, 190], clamp);
	return (
		<Mittelteil>
			<SceneTag text="VGF · SILVESTER" color={FARBE.gruen} icon="info" />
			<Zeile text="TRAM 11 · 12 · 14" size={74} top={378} on={1} />
			<Mitte top={478} opacity={ease(frame, a6.from + 20, 8)}>
				<Plakette text="EINSCHRÄNKUNGEN MÖGLICH" farbe={FARBE.gold} size={40} />
			</Mitte>
			<div style={{position: 'absolute', left: 190 + fahr, top: 590}}>
				<TramSide width={640} line="11" />
			</div>
			<div style={{position: 'absolute', left: 0, width: 1080, top: 830, display: 'flex', justifyContent: 'center', gap: 34}}>
				{[['11', l1], ['12', l2], ['14', l3]].map(([n, at]) => (
					<div key={n as string} style={{opacity: ease(frame, at as number, 6), scale: String(0.6 + 0.4 * ease(frame, at as number, 8))}}>
						<LineBadge line={n as string} kind="tram" size={130} />
					</div>
				))}
			</div>
			<Mitte top={986} opacity={ease(frame, l3 + 8, 8)}>
				<Pill text="ca. 16–20 Uhr nicht über die Altstadtstrecke" color="#FFFFFF" size={30} />
			</Mitte>
			<div style={{position: 'absolute', left: 0, width: 1080, top: 1062, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: ease(frame, atU, 8)}}>
				<LineBadge line="U4" kind="ubahn" size={96} />
				<Plakette text="ALS ALTERNATIVE" farbe="#FFFFFF" size={38} />
			</div>
			<Mitte top={1190} opacity={ease(frame, atP, 8)}>
				<Plakette text="VOR DER FAHRT PRÜFEN" farbe={YELLOW} size={38} />
			</Mitte>
			<Sfx name="data.click" at={l1} volume={1} />
		</Mittelteil>
	);
};

export const FrageScene: React.FC<SceneProps> = ({cues}) => {
	const q1 = cue(cues, 'q1', 9);
	const atK = wordFrame(cues, 'Kommentare', q1.from + 50) - 20;
	const s1 = useSpring(2, 13, 160);
	const s2 = useSpring(7, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.ruf} licht="night" jahreszeit="winter" lesbarkeit={0.62} titelbereich={0.55}>
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text={FRAGE.zeilen[0]} size={94} top={378} on={s1} />
			<Zeile text={FRAGE.zeilen[1]} size={96} top={478} on={s2} color={YELLOW} side={Z.goldSeite} depth={15} />
			<In at={atK} dy={18} style={{left: 0, width: 1080, top: 634, display: 'flex', justifyContent: 'center'}}>
				<Plakette text="AB IN DIE KOMMENTARE" farbe={YELLOW} size={40} />
			</In>
			<Hinweis text="ILLUSTRATION" />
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
		<WeltSzene fahrt={PFADE.ruf} licht="night" jahreszeit="winter" lesbarkeit={0.66}>
			<AbsoluteFill style={{opacity: ease(frame, 0, 12), background: 'linear-gradient(rgba(12,10,34,0.66) 0%, rgba(12,10,34,0.5) 26%, rgba(12,10,34,0.5) 48%, rgba(12,10,34,0.2) 60%, rgba(8,8,26,0.7) 100%)'}} />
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
