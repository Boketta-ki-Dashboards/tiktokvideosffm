import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {WeltSzene} from '../../../formats/frankfurt-erklaert/welt';
import {clamp, springIn} from '../../../lib/animation';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FrankfurtWorld, useEpisodeFrame, worldPoint, type WorldCam} from '../../../world';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {Raum3D} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/Raum3D';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Hinweis, Marke, Mitte, Ort, Plakette, sanft, Verlauf} from '../../frankfurt-erklaert-innenstadtfonds-26dez/scenes/Teile';
import {Stadt3D} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/Stadt3D';
import {M, modellLicht} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/stadtmodell';
import {ease, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {COVER, FRAGE, OUTRO, STAND} from '../content';
import {SILV_COVER_LAYOUT as T} from '../cover-layout';
import {BILANZ, FARBE, HINWEIS, KRAEFTE, REGEL} from '../data/fakten';
import {KARTE_AB} from '../fahrten';
import {WORT} from '../plan';
import {artenLicht, artenObjekte, GRUPPE} from '../visuals/arten';
import {bogenLicht, bogenObjekte, bogenPunkt} from '../visuals/bogen';
import {buehneLicht, buehneObjekte} from '../visuals/buehne';
import {kaiLicht, kaiObjekte} from '../visuals/kai';
import {kalenderBlaetter, kalenderLicht, kalenderObjekte, maleKalender, useSchrift} from '../visuals/kalender';
import {kartenObjekte} from '../visuals/karte';
import {SAEULE, saeulenObjekte} from '../visuals/saeulen';
import {morgenLicht, morgenObjekte, nachtLicht, nachtObjekte} from '../visuals/strasse';
import {bilanzModelle, bogenOrt, TITEL_MODELLE} from '../visuals/welt';
import {PFADE} from '../zeit';

/**
 * #46 „FRANKFURT IN DER SILVESTERNACHT – DIE STADT HINTER DEN FEIERN“ (Frankfurt World 2.0 + Camera Engine 2.0 + lokale 3D-Räume). Alle Fahrten in
 * Episodenzeit (`PFADE`). Planung 2026/27 und Rückblick 2025/26 sind durch Farbe, Datum und Kennzeichnung getrennt; keine Einsatzorte, keine Taktik.
 */
const NEWS = 'news' as const;
const Buehne: React.FC<{children: React.ReactNode; grund?: string}> = ({children, grund = '#040818'}) => <AbsoluteFill style={{backgroundColor: grund, overflow: 'hidden'}}>{children}</AbsoluteFill>;
/** Überschrift weicht der nächsten (weiches Aus- und Einblenden ohne Überlappung). */
const Block: React.FC<{an: number; aus?: number; children: React.ReactNode}> = ({an, aus = 1e6, children}) => {
	const f = useCurrentFrame();
	const o = Math.min(ease(f, an, 7), 1 - ease(f, aus - 6, 6));
	return o <= 0.01 ? null : <div style={{position: 'absolute', inset: 0, opacity: o, translate: `0 ${(1 - o) * (f < aus - 6 ? 26 : -18)}px`}}>{children}</div>;
};

/* ------------------------------------------------------------------ Titel (Videoanfang = Titelbild, klassischer Stil ohne Rahmen) */

const TITEL_CAM: WorldCam = PFADE.titel.at(10);
const TitelText: React.FC<{thumbnail?: boolean}> = ({thumbnail = false}) => (
	<>
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.62) 0%, rgba(4,7,22,0.55) 16%, rgba(4,7,22,0.66) 28%, rgba(4,7,22,0.46) 39%, rgba(4,7,22,0.08) 46%, rgba(4,7,22,0) 52%, rgba(4,7,22,0) 59%, rgba(4,7,22,0.62) 65%, rgba(4,7,22,0.88) 78%, rgba(4,7,22,0.94) 100%)'}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: T.brandTop, height: T.brandBottom - T.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
				FRANKFURT
				<br />
				ERKLÄRT
			</div>
			<div style={{padding: '9px 16px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
		</div>
		{[
			{t: COVER.zeilen[0], top: T.line1Top, bottom: T.line1Bottom, size: T.line1Size, color: YELLOW, side: Z.goldSeite, d: 15},
			{t: COVER.zeilen[1], top: T.line2Top, bottom: T.line2Bottom, size: T.line2Size, color: '#FFFFFF', side: Z.stahlSeite, d: 12},
		].map((z) => (
			<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={z.d} glow={0.35} />
			</div>
		))}
		<div style={{position: 'absolute', left: 56, right: 56, top: T.subTop, height: T.subBottom - T.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
			<span style={{padding: '5px 28px', borderRadius: 14, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, letterSpacing: 1, color: '#0B1236', boxShadow: '0 12px 30px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{COVER.sub}</span>
		</div>
		<div style={{position: 'absolute', left: 56, right: 56, top: T.hinweisTop, height: T.hinweisBottom - T.hinweisTop, display: 'flex', justifyContent: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px solid ${FARBE.gold}`}}>
				<P2Icon name="users" size={28} color={FARBE.gold} stroke={3} />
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
/** Wenige goldene Lichtpunkte über der Skyline (ruhig, kein Feuerwerk über einer Verbotszone). */
const FUNKEN = [[118, 236, 8], [212, 318, 5], [342, 196, 6], [742, 228, 7], [862, 322, 5], [958, 214, 8], [620, 158, 5], [480, 262, 4]];
const Funken: React.FC<{t: number}> = ({t}) => (
	<>
		{FUNKEN.map(([x, y, r], i) => (
			<div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#FFE3A6', opacity: 0.55 + 0.25 * Math.sin(t * 0.09 + i * 1.7), boxShadow: `0 0 ${r * 4}px ${r * 1.4}px rgba(255,196,107,0.45)`}} />
		))}
	</>
);
/** PNG-Titelbild. */
export const SilvesterCover: React.FC = () => (
	<Buehne>
		<FrankfurtWorld camera={TITEL_CAM} t={10} licht="night" jahreszeit="winter" zusatz={TITEL_MODELLE} />
		<Funken t={10} />
		<TitelText thumbnail />
	</Buehne>
);
export const EinstiegScene: React.FC<SceneProps> = () => {
	const ep = useEpisodeFrame();
	return (
		<Buehne>
			<FrankfurtWorld camera={PFADE.titel.at(ep)} t={ep} licht="night" jahreszeit="winter" zusatz={TITEL_MODELLE} />
			<Funken t={ep} />
			<TitelText />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 1 · 490 statt 230 */

export const VergleichScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const a1 = cue(cues, 'a1', 6);
	const at230 = wordFrame(cues, '230', a1.from + 30) - 6;
	const atSilv = wordFrame(cues, 'Silvester', a1.from + 100);
	const atD = wordFrame(cues, 'doppelt', a1.from + 198) - 8;
	const c = sanft(frame, 0, 26);
	const a = sanft(frame, at230 - 6, at230 + 16);
	const u = sanft(frame, atD, atD + 26);
	const cam = PFADE.saeulen.at(ep);
	const s1 = useSpring(2, 13, 170);
	const s2 = useSpring(at230, 13, 170);
	return (
		<Buehne>
			<Stadt3D cam={cam} t={ep} licht={modellLicht(0.05)} objekte={saeulenObjekte(a, c, u, ep)} />
			<Verlauf oben={0.62} unten={0.6} hoehe={760} />
			<SceneTag text="PLANUNG 2026/27" color={FARBE.gold} icon="users" />
			<Block an={0} aus={atD}>
				<Zeile text={`${KRAEFTE.silvester}`} size={128} top={366} on={s1} color={YELLOW} side={Z.goldSeite} depth={15} />
				<Zeile text={`STATT ${KRAEFTE.normal}`} size={96} top={502} on={s2} color={FARBE.eis} />
			</Block>
			<Block an={atD}>
				<Zeile text="MEHR ALS" size={84} top={372} on={1} />
				<Zeile text="DOPPELT SO VIELE" size={92} top={464} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={atSilv} aus={atD}>
				<div style={{position: 'absolute', left: 90, top: 742}}>
					<Plakette text={`${KRAEFTE.mehr} KRÄFTE MEHR`} farbe={FARBE.gold} size={34} />
				</div>
			</Block>
			<Marke cam={cam} p={[SAEULE.normal, 1.5, SAEULE.z - 1.9]} on={ease(frame, at230 + 8, 9)}>
				<Ort text="NORMALE NACHT" farbe={FARBE.blau} size={26} />
			</Marke>
			<Marke cam={cam} p={[SAEULE.silvester, 1.5, SAEULE.z - 1.9]} on={ease(frame, 16, 9)}>
				<Ort text="SILVESTER · GEPLANT" farbe={FARBE.gold} size={26} />
			</Marke>
			<Hinweis text={HINWEIS.saeulen} />
			<Sfx name="impact.statistic" at={24} volume={0.9} />
			<Sfx name="compare.accent" at={atD + 10} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 2 · Wer dahintersteckt */

export const KraefteScene: React.FC<SceneProps> = ({cues}) => {
	const ep = useEpisodeFrame();
	const b1 = cue(cues, 'b1', 7);
	const at180 = wordFrame(cues, WORT.ehrenamt, b1.from + 28) - 5;
	const at120 = wordFrame(cues, WORT.rettung, b1.from + 127) - 8;
	return (
		<Buehne>
			<Raum3D cam={PFADE.buehne.at(ep)} t={ep} licht={buehneLicht(ep)} objekte={buehneObjekte(ep)} />
			<Verlauf oben={0.6} unten={0.55} hoehe={820} />
			<SceneTag text="PLANUNG 2026/27" color={FARBE.gold} icon="users" />
			<Block an={0} aus={at180 - 1}>
				<Zeile text="WER STECKT" size={96} top={378} on={1} />
				<Zeile text="DAHINTER?" size={110} top={482} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={at180} aus={at120 - 1}>
				<Zeile text={`${KRAEFTE.ehrenamt}`} size={150} top={364} on={1} color={YELLOW} side={Z.goldSeite} depth={16} />
				<Zeile text="EHRENAMTLICHE" size={86} top={526} on={1} />
				<Mitte top={640}>
					<Pill text="FREIWILLIGE FEUERWEHR" color={FARBE.rot} size={34} />
				</Mitte>
			</Block>
			<Block an={at120}>
				<Zeile text={`${KRAEFTE.rettungsdienst}`} size={150} top={364} on={1} color={FARBE.cyan} depth={16} />
				<Zeile text="RETTUNGSDIENST" size={82} top={528} on={1} />
				<Mitte top={640}>
					<Pill text={`NORMALE NACHT: ${KRAEFTE.rettungsdienstNormal}`} color="#FFFFFF" size={34} />
				</Mitte>
			</Block>
			<Hinweis text={HINWEIS.buehne} />
			<Sfx name="impact.subtle" at={at180 + 4} volume={0.85} />
			<Sfx name="number.reveal" at={at120 + 4} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 3 · Kalender zurück */

export const RueckblickScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c2 = cue(cues, 'c2', 40);
	const u = 12 * sanft(frame, c2.from - 4, c2.from + 44);
	const r = Math.min(1, u / 12);
	const [liegt, faellt] = kalenderBlaetter(u);
	const schrift = useSchrift();
	return (
		<Buehne>
			<Raum3D cam={PFADE.kalender.at(ep)} t={ep} licht={kalenderLicht(r)} objekte={kalenderObjekte(u)} leinwand={maleKalender(liegt, faellt, schrift)} />
			<Verlauf oben={0.62} unten={0.5} hoehe={740} />
			<SceneTag text={u < 6 ? 'WARUM SO VIELE?' : 'RÜCKBLICK 2025/26'} color={u < 6 ? FARBE.gold : FARBE.blau} icon="clock" />
			<Block an={0} aus={c2.from + 2}>
				<Zeile text="WARUM DIESER" size={92} top={376} on={1} />
				<Zeile text="AUFWAND?" size={112} top={474} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={c2.from + 3}>
				<Zeile text="ZURÜCK ZUM" size={92} top={376} on={1} />
				<Zeile text="LETZTEN SILVESTER" size={80} top={480} on={1} color={FARBE.eis} />
			</Block>
			<Hinweis text={HINWEIS.kalender} />
			<Sfx name="page.turn" at={c2.from} volume={0.9} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 4 · 555 Einsätze */

export const BilanzScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d1 = cue(cues, 'd1', 7);
	const atElf = wordFrame(cues, 'elf', d1.from + 89) - 6;
	const atZahl = wordFrame(cues, WORT.einsaetze, d1.from + 127) - 10;
	const cam = PFADE.bilanz.at(ep);
	const u = sanft(frame, 12, atElf + 10);
	const z = sanft(frame, atZahl, atZahl + 12);
	const modelle = bilanzModelle(u, z);
	const marke = (h: number, text: string, on: number) => {
		const p = worldPoint(cam, bogenOrt(h));
		if (!p || on < 0.01) return null;
		return (
			<div style={{position: 'absolute', left: Math.max(200, Math.min(796, p.x)), top: p.y + 26, translate: '-50% 0', opacity: on}}>
				<Ort text={text} farbe={FARBE.gold} size={27} />
			</div>
		);
	};
	return (
		<Buehne>
			<FrankfurtWorld camera={cam} t={ep} licht="night" jahreszeit="winter" zusatz={modelle} />
			<Verlauf oben={0.6} unten={0.62} hoehe={640} />
			<SceneTag text="RÜCKBLICK 2025/26" color={FARBE.blau} icon="clock" />
			<Block an={0} aus={atElf - 1}>
				<Zeile text="DIE LETZTE" size={92} top={374} on={1} />
				<Zeile text="SILVESTERNACHT" size={92} top={472} on={1} color={FARBE.eis} />
			</Block>
			<Block an={atElf}>
				<Zeile text={`IN ${BILANZ.stunden} STUNDEN`} size={104} top={384} on={1} color={FARBE.eis} />
			</Block>
			{marke(19, '31.12. · 19 UHR', ease(frame, 14, 8))}
			{marke(30, '01.01. · 6 UHR', ease(frame, atElf + 2, 8))}
			<Mitte top={1086} opacity={Math.min(1, z * 1.4)} dy={(1 - z) * 24}>
				<Plakette text="EINSÄTZE INSGESAMT" farbe={YELLOW} size={50} />
			</Mitte>
			<Hinweis text={HINWEIS.bilanz} />
			<Sfx name="impact.statistic" at={atZahl + 9} volume={1} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 5 · Brände, Rettungsdienst, kleine Brände */

export const ArtenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d2 = cue(cues, 'd2', 7);
	const d2b = cue(cues, 'd2b', 160);
	const at166 = wordFrame(cues, WORT.braende, d2.from + 21) - 8;
	const at269 = wordFrame(cues, '269', d2.from + 66) - 8;
	const atP = wordFrame(cues, 'Papierkörbe', d2b.from + 23) - 4;
	const atM = wordFrame(cues, 'Müllbehälter', d2b.from + 51) - 4;
	const atH = wordFrame(cues, 'Hecken', d2b.from + 82) - 6;
	const cam = PFADE.arten.at(ep);
	const k = sanft(frame, d2b.from - 4, d2b.from + 20);
	return (
		<Buehne>
			<Raum3D cam={cam} t={ep} licht={artenLicht(k, ep)} objekte={artenObjekte(sanft(frame, at166 - 4, at166 + 10) * (1 - sanft(frame, at269 - 12, at269 - 2)), sanft(frame, at269 - 6, at269 + 10) * (1 - sanft(frame, d2b.from - 6, d2b.from + 4)), k, ep)} />
			<Verlauf oben={0.34} unten={0.55} hoehe={760} />
			<SceneTag text="DARUNTER" color={FARBE.blau} icon="info" />
			<Block an={at166 + 2} aus={at269 - 4}>
				<Zeile text="BRÄNDE" size={112} top={742} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={at269 + 2} aus={d2b.from - 2}>
				<Zeile text="RETTUNGSDIENST-" size={78} top={742} on={1} color={FARBE.eis} />
				<Zeile text="EINSÄTZE" size={78} top={824} on={1} color={FARBE.eis} />
			</Block>
			<Block an={d2b.from}>
				<Zeile text="OFT KLEINE" size={92} top={378} on={1} />
				<Zeile text="BRÄNDE" size={118} top={476} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			{[
				{t: 'PAPIERKÖRBE', x: GRUPPE.klein - 2.4, y: 2.05, z: 4, at: atP},
				{t: 'MÜLLBEHÄLTER', x: GRUPPE.klein + 0.1, y: 2.75, z: 4.6, at: atM},
				{t: 'HECKEN', x: GRUPPE.klein + 3.0, y: 2.05, z: 4.7, at: atH},
			].map((m) => (
				<Marke key={m.t} cam={cam} p={[m.x, m.y, m.z]} on={ease(frame, m.at, 7)} oben={600}>
					<Ort text={m.t} farbe={FARBE.orange} size={27} />
				</Marke>
			))}
			<Hinweis text={HINWEIS.bilanz} />
			<Sfx name="impact.subtle" at={at166 + 8} volume={0.85} />
			<Sfx name="impact.subtle" at={at269 + 8} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 6 · Zwei Stunden */

export const StundenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d3 = cue(cues, 'd3', 8);
	const atMit = wordFrame(cues, 'Mitternacht', d3.from + 19) - 6;
	const at135 = wordFrame(cues, WORT.brandeinsaetze, d3.from + 66) - 8;
	const cam = PFADE.bogen.at(ep);
	const ab = sanft(frame, atMit, atMit + 22);
	const z = sanft(frame, at135, at135 + 12);
	return (
		<Buehne>
			<Raum3D cam={cam} t={ep} licht={bogenLicht(ab)} objekte={bogenObjekte(sanft(frame, 0, 18), ab, z)} />
			<Verlauf oben={0.6} unten={0.5} hoehe={680} />
			<SceneTag text="RÜCKBLICK 2025/26" color={FARBE.blau} icon="clock" />
			<Block an={0}>
				<Zeile text="0 BIS 2 UHR" size={122} top={384} on={1} color={FARBE.orange} side={Z.goldSeite} depth={15} />
			</Block>
			{[
				{h: 19, t: '19 UHR'},
				{h: 24, t: '0 UHR'},
				{h: 26, t: '2 UHR'},
				{h: 30, t: '6 UHR'},
			].map((m) => (
				<Marke key={m.h} cam={cam} p={bogenPunkt(m.h, 5.55, -0.2)} on={m.h === 24 || m.h === 26 ? ab : ease(frame, 6, 9)} dy={20} oben={540}>
					<Ort text={m.t} farbe={m.h === 24 || m.h === 26 ? FARBE.orange : FARBE.blau} size={27} />
				</Marke>
			))}
			<Mitte top={1040} opacity={Math.min(1, z * 1.4)} dy={(1 - z) * 20}>
				<Plakette text="BRANDEINSÄTZE" farbe={YELLOW} size={48} />
			</Mitte>
			<Mitte top={1130} opacity={ease(frame, at135 + 14, 8)}>
				<Pill text={`TEIL DER ${BILANZ.braende} BRÄNDE`} color="#FFFFFF" size={29} />
			</Mitte>
			<Hinweis text={HINWEIS.bogen} />
			<Sfx name="number.reveal" at={at135 + 8} volume={0.9} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 7 · Rettungswege und Verbotszonen */

export const ServiceScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const e1 = cue(cues, 'e1', 8);
	const atZeil = wordFrame(cues, 'Zeil', e1.from + 112) - 10;
	const atMain = wordFrame(cues, 'Main', e1.from + 188) - 46;
	const ueber = ease(frame, KARTE_AB, 9);
	const cam = PFADE.karte.at(ep);
	const zeil = sanft(frame, atZeil, atZeil + 18);
	const main = sanft(frame, atMain, atMain + 30);
	const z = interpolate(frame, [0, KARTE_AB + 10], [15, 3], clamp);
	return (
		<Buehne>
			{ueber < 1 ? (
				<>
					<Raum3D cam={PFADE.nacht.at(ep)} t={ep} licht={nachtLicht(z, ep)} objekte={nachtObjekte(sanft(frame, 2, 26), z, ep)} />
					<Verlauf oben={0.62} unten={0.55} />
					<Zeile text="RETTUNGSWEGE" size={96} top={376} on={1} />
					<Zeile text="FREIHALTEN" size={112} top={478} on={1} color={FARBE.gruen} />
					<Hinweis text={HINWEIS.strasse} />
				</>
			) : null}
			{ueber > 0 ? (
				<AbsoluteFill style={{opacity: ueber}}>
					<Stadt3D cam={cam} t={ep} licht={modellLicht(0.12)} objekte={kartenObjekte(zeil, main, ep)} />
					<Verlauf oben={0.62} unten={0.6} />
					<Zeile text={REGEL.kopf} size={78} top={374} on={1} color={FARBE.rot} />
					<Mitte top={474}>
						<Plakette text={REGEL.zonen} farbe="#FFFFFF" size={36} />
					</Mitte>
					<Mitte top={562} opacity={ease(frame, atZeil - 6, 8)}>
						<Pill text={REGEL.zeit} color={FARBE.gold} icon="clock" size={31} />
					</Mitte>
					<Mitte top={634} opacity={ease(frame, atMain - 4, 8)}>
						<Pill text={REGEL.was} color="#FFFFFF" size={27} />
					</Mitte>
					<Marke cam={cam} p={M(-245, 604, 1.4)} on={ease(frame, atZeil + 2, 8)} oben={700}>
						<Ort text="HAUPTWACHE" farbe={FARBE.rot} size={24} />
					</Marke>
					<Marke cam={cam} p={M(320, 725, 1.4)} on={ease(frame, atZeil + 12, 8)} oben={700}>
						<Ort text="KONSTABLERWACHE" farbe={FARBE.rot} size={24} />
					</Marke>
					<Marke cam={cam} p={M(-751, -350, 0.6)} on={ease(frame, atMain + 6, 8)} dy={-10} oben={700}>
						<Ort text="HOLBEINSTEG" farbe={FARBE.rot} size={24} />
					</Marke>
					<Marke cam={cam} p={M(392, 112, 0.6)} on={ease(frame, atMain + 18, 8)} dy={-10} oben={700}>
						<Ort text="ALTE BRÜCKE" farbe={FARBE.rot} size={24} />
					</Marke>
					<Hinweis text={HINWEIS.karte} />
				</AbsoluteFill>
			) : null}
			<SceneTag text="GUT ZU WISSEN" color={FARBE.gruen} icon="check" />
			<Sfx name="map.region" at={atZeil + 6} volume={0.85} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 8 · Neujahrsmorgen */

export const MorgenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f1 = cue(cues, 'f1', 9);
	const f2 = cue(cues, 'f2', 80);
	const at44 = wordFrame(cues, WORT.tonnen, f2.from + 78) - 8;
	const atInnen = wordFrame(cues, 'Innenstadt', f2.from + 158) - 24;
	const z = interpolate(frame, [0, 262], [17, 3.1], clamp);
	const an = sanft(frame, at44 - 2, at44 + 12);
	return (
		<Buehne grund="#3A3348">
			<Raum3D cam={PFADE.morgen.at(ep)} t={ep} licht={morgenLicht(z, an)} objekte={morgenObjekte(z, an, ep)} />
			<Verlauf oben={0.5} unten={0.62} farbe="30,20,40" hoehe={820} />
			<SceneTag text="NEUJAHR 2026" color={FARBE.gold} icon="clock" />
			<Block an={f1.from - 6} aus={f2.from + 6}>
				<Zeile text="NACH DER PARTY" size={88} top={378} on={1} />
				<Zeile text="GEHT’S WEITER" size={96} top={474} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Block an={f2.from + 7} aus={at44 - 2}>
				<Zeile text="AUFRÄUMEN" size={112} top={378} on={1} color={YELLOW} side={Z.goldSeite} />
				<Mitte top={516}>
					<Pill text="IN GANZ FRANKFURT" color="#FFFFFF" size={34} />
				</Mitte>
			</Block>
			<Block an={at44 + 2}>
				<Zeile text="TONNEN MÜLL" size={100} top={650} on={1} color={YELLOW} side={Z.goldSeite} />
			</Block>
			<Mitte top={776} opacity={ease(frame, atInnen, 8)} dy={(1 - ease(frame, atInnen, 8)) * 16}>
				<Pill text="≈ 44.000 KG · VOR ALLEM INNENSTADT" color="#FFFFFF" size={30} />
			</Mitte>
			<Hinweis text={HINWEIS.morgen} />
			<Sfx name="whoosh.soft" at={f1.from + 6} volume={0.7} />
			<Sfx name="impact.statistic" at={at44 + 9} volume={0.95} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 9 · Mitnehmen */

export const MitnehmenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const g1 = cue(cues, 'g1', 7);
	const a = interpolate(frame, [2, g1.from + 24], [0.12, 1], clamp);
	const c = interpolate(frame, [g1.from + 24, g1.from + 62], [0, 1], clamp);
	return (
		<Buehne grund="#3A3348">
			<Raum3D cam={PFADE.kai.at(ep)} t={ep} licht={kaiLicht()} objekte={kaiObjekte(a, c)} />
			<Verlauf oben={0.52} unten={0.6} farbe="30,20,40" hoehe={760} />
			<SceneTag text="EUER BEITRAG" color={FARBE.gruen} icon="check" />
			<Zeile text="MÜLL WIEDER" size={100} top={374} on={1} />
			<Zeile text="MITNEHMEN" size={116} top={478} on={1} color={FARBE.gruen} />
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="paper.move" at={g1.from + 22} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 10–12 · Offene Bilanz, Kommentarfrage, Outro (Morgen über Frankfurt) */

export const OffenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const g2 = cue(cues, 'g2', 7);
	const atV = wordFrame(cues, 'verläuft', g2.from + 48) - 10;
	return (
		<WeltSzene fahrt={PFADE.offen} licht="sunrise" jahreszeit="winter" lesbarkeit={0.62} titelbereich={0.55}>
			<SceneTag text="SILVESTER 2026/27" color={FARBE.gold} icon="clock" />
			<Zeile text="DIE BILANZ" size={104} top={376} on={ease(frame, 2, 9)} />
			<Zeile text="FOLGT 2027" size={112} top={486} on={ease(frame, 6, 9)} color={YELLOW} side={Z.goldSeite} />
			<Mitte top={626} opacity={ease(frame, atV, 8)} dy={(1 - ease(frame, atV, 8)) * 16}>
				<Plakette text="VERLAUF: NOCH OFFEN" farbe="#FFFFFF" size={38} />
			</Mitte>
			<Hinweis text={HINWEIS.welt} />
		</WeltSzene>
	);
};

export const FrageScene: React.FC<SceneProps> = ({cues}) => {
	const q1 = cue(cues, 'q1', 9);
	const atK = wordFrame(cues, 'Kommentare', q1.from + 64) - 20;
	const s1 = useSpring(2, 13, 160);
	const s2 = useSpring(7, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.ruf} licht="sunrise" jahreszeit="winter" lesbarkeit={0.62} titelbereich={0.55}>
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text={FRAGE.zeilen[0]} size={94} top={378} on={s1} />
			<Zeile text={FRAGE.zeilen[1]} size={118} top={478} on={s2} color={YELLOW} side={Z.goldSeite} depth={15} />
			<In at={atK} dy={18} style={{left: 0, width: 1080, top: 634, display: 'flex', justifyContent: 'center'}}>
				<Plakette text="AB IN DIE KOMMENTARE" farbe={YELLOW} size={40} />
			</In>
			<Hinweis text={HINWEIS.welt} />
			<Sfx name="notify.soft" at={atK + 4} volume={0.55} />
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
		<WeltSzene fahrt={PFADE.ruf} licht="sunrise" jahreszeit="winter" lesbarkeit={0.66}>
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
