import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {WeltSzene} from '../../../formats/frankfurt-erklaert/welt';
import {clamp, springIn} from '../../../lib/animation';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FrankfurtWorld, useEpisodeFrame} from '../../../world';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {Raum3D} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/Raum3D';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Hinweis, Marke, Mitte, Ort, Plakette, sanft, Verlauf} from '../../frankfurt-erklaert-innenstadtfonds-26dez/scenes/Teile';
import {Stadt3D} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/Stadt3D';
import {modellLicht} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/stadtmodell';
import {buehneLicht, buehneObjekte} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/buehne';
import {kalenderBlaetter, kalenderLicht, maleKalender, useSchrift} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/kalender';
import {ease, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, OUTRO, STAND, THUMB} from '../content';
import {BILANZ_COVER_LAYOUT as T} from '../cover-layout';
import {ARTEN, DATUM, EINSAETZE, FARBE, HINWEIS, KRAEFTE, POLIZEI} from '../data/fakten';
import {artenLicht, artenObjekte} from '../visuals/arten';
import {medienObjekte} from '../visuals/medien';
import {SAEULE, vergleichObjekte} from '../visuals/vergleich';
import {titelModelle} from '../visuals/welt';
import {PFADE} from '../zeit';

/** #48 Silvesterbilanz in 30 Sekunden: alle Fahrten in Episodenzeit (`PFADE`), Zahlen aus `data/fakten.ts`. Einsätze, Kräfte und Polizeikräfte nie vermischen. */
const NEWS = 'news' as const;
const Buehne: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{backgroundColor: '#040818', overflow: 'hidden'}}>{children}</AbsoluteFill>;
/** Überschrift weicht der nächsten ohne Überlappung. */
const Block: React.FC<{an: number; aus?: number; children: React.ReactNode}> = ({an, aus = 1e6, children}) => {
	const f = useCurrentFrame();
	const o = Math.min(ease(f, an, 6), 1 - ease(f, aus - 5, 5));
	return o <= 0.01 ? null : <div style={{position: 'absolute', inset: 0, opacity: o, translate: `0 ${(1 - o) * (f < aus - 5 ? 24 : -16)}px`}}>{children}</div>;
};
/** Ruhige goldene Lichtpunkte am Himmel (kein Knall, kein Feuerwerk über der Zahl). */
const FUNKEN = [[118, 236, 8], [212, 318, 5], [742, 228, 7], [862, 322, 5], [958, 214, 8], [480, 262, 4], [330, 206, 5], [612, 330, 4]];
const Funken: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
	<>
		{FUNKEN.map(([x, y, r], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#FFE3A6', opacity: o * (0.55 + 0.25 * Math.sin(t * 0.09 + i * 1.7)), boxShadow: `0 0 ${r * 4}px ${r * 1.4}px rgba(255,196,107,0.45)`}} />
		))}
	</>
);

/* ------------------------------------------------------------------ Titel (Videoanfang und PNG: gleicher Stil, gleiche Bühne, ohne Rahmen) */

const TitelText: React.FC<{thumbnail?: boolean}> = ({thumbnail = false}) => (
	<>
		<AbsoluteFill style={{background: thumbnail ? 'linear-gradient(rgba(4,7,22,0.62) 0%, rgba(4,7,22,0.55) 16%, rgba(4,7,22,0.62) 28%, rgba(4,7,22,0.34) 36%, rgba(4,7,22,0) 42%, rgba(4,7,22,0) 59%, rgba(4,7,22,0.62) 65%, rgba(4,7,22,0.88) 78%, rgba(4,7,22,0.94) 100%)' : 'linear-gradient(rgba(4,7,22,0.62) 0%, rgba(4,7,22,0.55) 16%, rgba(4,7,22,0.66) 28%, rgba(4,7,22,0.46) 39%, rgba(4,7,22,0.08) 46%, rgba(4,7,22,0) 52%, rgba(4,7,22,0) 59%, rgba(4,7,22,0.62) 65%, rgba(4,7,22,0.88) 78%, rgba(4,7,22,0.94) 100%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: T.brandTop, height: T.brandBottom - T.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
				FRANKFURT
				<br />
				ERKLÄRT
			</div>
			<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>IN 30 SEKUNDEN</div>
		</div>
		{(thumbnail
			? [
					{t: THUMB.zeilen[0], top: T.thumb1Top, h: 112, size: T.thumb1Size, color: '#FFFFFF', side: Z.stahlSeite, d: 13},
					{t: THUMB.zeilen[1], top: T.thumb2Top, h: 118, size: T.thumb2Size, color: YELLOW, side: Z.goldSeite, d: 15},
				]
			: [
					{t: COVER.zeilen[0], top: T.line1Top, h: T.line1Bottom - T.line1Top, size: T.line1Size, color: YELLOW, side: Z.goldSeite, d: 14},
					{t: COVER.zeilen[1], top: T.line2Top, h: T.line2Bottom - T.line2Top, size: T.line2Size, color: '#FFFFFF', side: Z.stahlSeite, d: 13},
				]
		).map((z) => (
			<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top, height: z.h, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={z.d} glow={0.35} />
			</div>
		))}
		{thumbnail ? (
			<Mitte top={T.zahlText}>
				<Plakette text={THUMB.sub} farbe="#FFFFFF" size={42} />
			</Mitte>
		) : (
			<div style={{position: 'absolute', left: 56, right: 56, top: T.subTop, height: T.subBottom - T.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
				<span style={{padding: '5px 28px', borderRadius: 14, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: '#0B1236', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.55)'}}>{COVER.sub}</span>
			</div>
		)}
		<div style={{position: 'absolute', left: 56, right: 56, top: T.hinweisTop, height: T.hinweisBottom - T.hinweisTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14}}>
			{thumbnail ? (
					<span style={{padding: '4px 26px', borderRadius: 14, background: RED, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: '#FFFFFF', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.55)'}}>{THUMB.hinweis}</span>
			) : (
				<div style={{display: 'flex', alignItems: 'center', gap: 10, height: '100%', padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px solid ${FARBE.gold}`}}>
					<P2Icon name="info" size={28} color={FARBE.gold} stroke={3} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
				</div>
			)}
		</div>
		<div style={{position: 'absolute', left: T.sideMin, right: T.sideMin, top: T.metaTop, height: T.metaBottom - T.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
			<BrandLogo size={38} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
		</div>
		{thumbnail ? (
			<div style={{position: 'absolute', left: 36, right: 36, top: T.thumbTop, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: '2.5px solid #FFFFFF'}}>
					<P2Icon name="clock" size={26} color="#FFFFFF" />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{THUMB.stand}</span>
				</div>
			</div>
		) : null}
	</>
);
export const BilanzCover: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#040818'}}>
		<FrankfurtWorld camera={PFADE.titel.at(10)} t={10} licht="night" jahreszeit="winter" zusatz={titelModelle(0.5, 0.93)} />
		<Funken t={10} />
		<TitelText thumbnail />
	</AbsoluteFill>
);
/** Titel und Auftakt teilen Welt und Fahrt; die 484 steigt erst im Auftakt auf. */
export const EinstiegScene: React.FC<SceneProps> = () => {
	const ep = useEpisodeFrame();
	return (
		<WeltSzene fahrt={PFADE.titel} licht="night" jahreszeit="winter" zusatz={titelModelle(0, 0)} lesbarkeit={0}>
			<Funken t={ep} />
			<TitelText />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 1 · 484 */

const Trend: React.FC<{text: string; hoch: boolean; farbe: string; on: number}> = ({text, hoch, farbe, on}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '9px 22px 10px 14px', borderRadius: 22, background: 'rgba(7,11,32,0.92)', border: `3px solid ${farbe}`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', opacity: on, scale: String(0.8 + 0.2 * on)}}>
		<svg width={44} height={44} viewBox="0 0 44 44">
			<circle cx={22} cy={22} r={21} fill={farbe} />
			<path d="M22 34V11M12 21l10-10 10 10" transform={hoch ? undefined : 'rotate(180 22 22)'} fill="none" stroke="#0B1236" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
		{hoch ? null : (
			<svg width={32} height={40} viewBox="0 0 32 40">
				<path d="M16 1c2 8 13 12 13 24a13 13 0 0 1-26 0c0-6 4-9 6-13 2 3 3 5 5 6 1-6-1-11 2-17z" fill="#FF7A2E" />
				<path d="M16 19c1 5 6 6 6 12a6 6 0 0 1-12 0c0-5 5-7 6-12z" fill="#FFE08A" />
			</svg>
		)}
		<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, color: COLORS.text, whiteSpace: 'nowrap'}}>{text}</span>
	</div>
);
export const AuftaktScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const a1 = cue(cues, 'a1', 6);
	const atM = a1.from + 3;
	const atW = wordFrame(cues, 'weniger', a1.from + 28) - 4;
	const atS = wordFrame(cues, 'Silvester', a1.from + 66) - 10;
	const z = springIn({frame, fps: 30, delay: atM, damping: 15, stiffness: 120});
	return (
		<WeltSzene fahrt={PFADE.titel} licht="night" jahreszeit="winter" zusatz={titelModelle(sanft(frame, 0, 34), z)} lesbarkeit={0.6} titelbereich={0.55}>
			<Funken t={ep} />
			<SceneTag text="DIE BILANZ" color={FARBE.gold} icon="info" />
			<Block an={2} aus={atS}>
				<Zeile text="EINSATZREICHE" size={88} top={376} on={1} />
				<Zeile text="NACHT" size={104} top={470} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={atS}>
				<Zeile text="SO LIEF" size={88} top={376} on={1} />
				<Zeile text="SILVESTER" size={108} top={470} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Mitte top={934} opacity={ease(frame, atM + 6, 8)}>
				<Plakette text="EINSÄTZE" farbe="#FFFFFF" size={42} />
			</Mitte>
			<div style={{position: 'absolute', left: 64, width: 866, top: 1186, display: 'flex', justifyContent: 'center', gap: 14}}>
				<Trend text="MEHR EINSÄTZE" hoch farbe={FARBE.gold} on={ease(frame, atM + 12, 8)} />
				<Trend text="WENIGER BRÄNDE" hoch={false} farbe={FARBE.blau} on={ease(frame, atW, 8)} />
			</div>
			<Sfx name="impact.statistic" at={atM + 8} volume={0.9} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 2 · 446 → 484 */

export const VergleichScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const b1 = cue(cues, 'b1', 8);
	const b2 = cue(cues, 'b2', 136);
	const at484 = wordFrame(cues, '484', b1.from + 62) - 10;
	const atP = wordFrame(cues, '8,5', b2.from + 12) - 6;
	const alt = sanft(frame, 4, 30);
	const neu = sanft(frame, 16, at484 + 12);
	const u = sanft(frame, at484 + 10, at484 + 28);
	const cam = PFADE.vergleich.at(ep);
	return (
		<Buehne>
			<Stadt3D cam={cam} t={ep} licht={modellLicht(0.05)} objekte={vergleichObjekte(alt, neu, u)} />
			<Verlauf oben={0.62} unten={0.6} hoehe={740} />
			<SceneTag text="FEUERWEHRBILANZ" color={FARBE.gold} icon="info" />
			<Block an={0} aus={atP}>
				<Zeile text={`${EINSAETZE.neu}`} size={136} top={362} on={1} color={YELLOW} side={Z.goldSeite} depth={15} />
				<Zeile text="EINSÄTZE" size={78} top={504} on={1} />
			</Block>
			<Block an={atP}>
				<Zeile text={`+${EINSAETZE.prozent} %`} size={136} top={362} on={1} color={YELLOW} side={Z.goldSeite} depth={15} />
				<Zeile text="MEHR ALS IM VORJAHR" size={62} top={512} on={1} />
			</Block>
			<Mitte top={606} opacity={ease(frame, at484 + 22, 8)}>
				<Plakette text={`+${EINSAETZE.mehr} EINSÄTZE`} farbe={FARBE.gold} size={38} />
			</Mitte>
			<Marke cam={cam} p={[SAEULE.alt, 1.3, SAEULE.z - 1.9]} on={ease(frame, 14, 8)}>
				<Ort text="2025/26" farbe={FARBE.blau} size={36} />
			</Marke>
			<Marke cam={cam} p={[SAEULE.neu, 1.3, SAEULE.z - 1.9]} on={ease(frame, 20, 8)}>
				<Ort text="2026/27" farbe={FARBE.gold} size={36} />
			</Marke>
			<Hinweis text={HINWEIS.saeulen} />
			<Sfx name="number.reveal" at={at484 + 10} volume={0.9} />
			<Sfx name="compare.accent" at={atP + 4} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 3 · Einsatzarten */

const Art: React.FC<{kopf: string; diff: string; farbe: string; seite?: string; size: number}> = ({kopf, diff, farbe, seite, size}) => (
	<>
		<Zeile text={kopf} size={size} top={384} on={1} color={farbe} side={seite} depth={13} />
		<Mitte top={516}>
			<Plakette text={diff} farbe="#FFFFFF" size={54} />
		</Mitte>
	</>
);
export const ArtenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c1 = cue(cues, 'c1', 8);
	const c2 = cue(cues, 'c2', 115);
	const at160 = wordFrame(cues, '160', c1.from + 82) - 8;
	const atR = c2.from - 2;
	const atH = atR + 35;
	const auf = {
		braende: [sanft(frame, 2, 16), sanft(frame, at160 - 4, at160 + 10)],
		rettung: [sanft(frame, atR - 12, atR), sanft(frame, atR + 2, atR + 14)],
		hilfe: [sanft(frame, atH - 14, atH - 2), sanft(frame, atH, atH + 12)],
	} as const;
	return (
		<Buehne>
			<Raum3D cam={PFADE.arten.at(ep)} t={ep} licht={artenLicht(ep)} objekte={artenObjekte(auf, ep)} />
			<Verlauf oben={0.5} unten={0.55} hoehe={720} />
			<SceneTag text="VORJAHR → JETZT" color={FARBE.blau} icon="info" />
			<Block an={0} aus={atR}>
				<Art kopf="BRÄNDE" diff={`${ARTEN.braende.diff} ZUM VORJAHR`} farbe={FARBE.orange} size={112} />
			</Block>
			<Block an={atR} aus={atH}>
				<Art kopf="RETTUNGSDIENST" diff={ARTEN.rettung.diff} farbe={FARBE.eis} size={92} />
			</Block>
			<Block an={atH}>
				<Art kopf="HILFELEISTUNGEN" diff={ARTEN.hilfe.diff} farbe={FARBE.gruen} size={86} />
			</Block>
			<Hinweis text={HINWEIS.arten} />
			<Sfx name="impact.subtle" at={at160 + 6} volume={0.8} />
			<Sfx name="data.click" at={atR + 10} volume={0.9} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 4 · 490 Kräfte */

export const KraefteScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d1 = cue(cues, 'd1', 8);
	const at490 = wordFrame(cues, '490', d1.from + 24) - 8;
	const atF = wordFrame(cues, 'Feuerwehr', d1.from + 52) - 5;
	const atR = wordFrame(cues, 'Rettungskräfte', d1.from + 78) - 5;
	const s = useSpring(Math.max(2, at490), 13, 170);
	return (
		<Buehne>
			<Raum3D cam={PFADE.buehne.at(ep)} t={ep} licht={buehneLicht(ep)} objekte={buehneObjekte(ep)} />
			<Verlauf oben={0.6} unten={0.55} hoehe={820} />
			<SceneTag text="PERSONAL" color={FARBE.gruen} icon="users" />
			<Zeile text={`${KRAEFTE.gesamt} KRÄFTE`} size={116} top={376} on={s} color={YELLOW} side={Z.goldSeite} depth={15} />
			<Mitte top={528} opacity={ease(frame, atF, 7)}>
				<Pill text={`${KRAEFTE.feuerwehr} FEUERWEHR`} color={FARBE.rot} size={40} />
			</Mitte>
			<Mitte top={612} opacity={ease(frame, atR, 7)}>
				<Pill text={`+ ${KRAEFTE.rettungsdienst} RETTUNGSDIENST`} color={FARBE.cyan} size={40} />
			</Mitte>
			<Hinweis text={HINWEIS.buehne} />
			<Sfx name="impact.subtle" at={at490 + 6} volume={0.85} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 5 · Polizei */

export const PolizeiScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const e1 = cue(cues, 'e1', 8);
	const atA = wordFrame(cues, 'Angriffe', e1.from + 46) - 10;
	const atW = wordFrame(cues, 'weitgehend', e1.from + 72) - 6;
	const karte = (i: number, at: number) => {
		const o = ease(frame, at, 9);
		return {opacity: o, transform: `perspective(1100px) translateX(${(1 - o) * (i % 2 ? 90 : -90)}px) rotateY(${(i % 2 ? -1 : 1) * (7 - 3 * o)}deg)`};
	};
	return (
		<WeltSzene fahrt={PFADE.polizei} licht="night" jahreszeit="winter" lesbarkeit={0.7} titelbereich={0.7}>
			<SceneTag text="LAUT POLIZEI" color={FARBE.blau} icon="shield" />
			<Block an={0} aus={atW}>
				<Zeile text="DIE NACHT LAUT" size={80} top={384} on={1} />
				<Zeile text="POLIZEI" size={112} top={474} on={1} color={FARBE.blau} />
			</Block>
			<Block an={atW}>
				<Zeile text="WEITGEHEND" size={96} top={378} on={1} />
				<Zeile text="FRIEDLICH" size={120} top={478} on={1} color={FARBE.gruen} side="#1F6B45" depth={15} />
			</Block>
			{[
				{text: `ÜBER ${POLIZEI.kraefte.toLocaleString('de-DE')} POLIZEIKRÄFTE`, farbe: FARBE.blau, at: 8, size: 42},
				{text: 'ANGRIFFE MIT FEUERWERK GEMELDET', farbe: FARBE.orange, at: atA, size: 36},
				{text: `${POLIZEI.festnahmen} FESTNAHMEN IM STADTGEBIET`, farbe: FARBE.eis, at: atW + 12, size: 36},
			].map((k, i) => (
				<div key={k.text} style={{position: 'absolute', left: 0, width: 1080, top: 940 + i * 90, display: 'flex', justifyContent: 'center', ...karte(i, k.at)}}>
					<Pill text={k.text} color={k.farbe} size={k.size} />
				</div>
			))}
			<Hinweis text={HINWEIS.polizei} />
			<Sfx name="reveal.accent" at={atW + 2} volume={0.7} />
		</WeltSzene>
	);
};

/* ------------------------------------------------------------------ 6 · Alte Halloween-Videos */

export const MedienScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f1 = cue(cues, 'f1', 8);
	const atH = wordFrame(cues, 'Halloween', f1.from + 86);
	const atA = wordFrame(cues, 'aktuelle', f1.from + 116) - 6;
	const u = 2 * sanft(frame, atH - 34, atH - 4);
	const [liegt, faellt] = kalenderBlaetter(u);
	const schrift = useSchrift();
	return (
		<Buehne>
			<Raum3D cam={PFADE.medien.at(ep)} t={ep} licht={kalenderLicht(Math.min(1, u / 2) * 0.35)} objekte={medienObjekte(u, ep)} leinwand={maleKalender(liegt, faellt, schrift)} />
			<Verlauf oben={0.6} unten={0.55} hoehe={720} />
			<SceneTag text="MEDIEN-CHECK" color={YELLOW} icon="info" />
			<Block an={0} aus={atH - 12}>
				<Zeile text={DATUM.behauptet} size={112} top={376} on={1} />
				<Zeile text="SILVESTER?" size={100} top={494} on={1} color={FARBE.gold} side={Z.goldSeite} />
			</Block>
			<Block an={atH - 11} aus={atA + 1}>
				<Zeile text={DATUM.tatsaechlich} size={112} top={376} on={1} />
				<Zeile text="HALLOWEEN" size={100} top={494} on={1} color={FARBE.orange} />
			</Block>
			<Block an={atA + 2}>
				<Zeile text="ALTE AUFNAHMEN" size={86} top={384} on={1} />
				<Zeile text="FALSCH DATIERT" size={92} top={486} on={1} color={FARBE.orange} />
			</Block>
			<Mitte top={1138} opacity={ease(frame, 10, 8)}>
				<Plakette text="LAUT FRANKFURTER POLIZEI" farbe="#FFFFFF" size={38} />
			</Mitte>
			<Hinweis text={HINWEIS.medien} />
			<Sfx name="notify.soft" at={f1.from + 6} volume={0.8} />
			<Sfx name="page.turn" at={atH - 26} volume={0.9} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ Outro */

export const OutroScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const c = cue(cues, 'cta', 0);
	const atNach = Math.max(2, c.from);
	const cta = springIn({frame, fps, delay: atNach, damping: 14, stiffness: 200});
	const atName = wordFrame(cues, 'FrankfurtRedNews', atNach + 30);
	const press = frame >= atName ? interpolate(frame, [atName, atName + 6, atName + 12], [1, 0.9, 1], clamp) : 1;
	const followed = frame >= atName + 4;
	return (
		<WeltSzene fahrt={PFADE.ruf} licht="night" jahreszeit="winter" lesbarkeit={0.66}>
			<AbsoluteFill style={{opacity: ease(frame, 0, 10), background: 'linear-gradient(rgba(12,10,34,0.66) 0%, rgba(12,10,34,0.5) 26%, rgba(12,10,34,0.5) 48%, rgba(12,10,34,0.2) 60%, rgba(8,8,26,0.7) 100%)'}} />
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
