import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from '../../../components/audio/Sfx';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {FORMAT} from '../../../formats/frankfurt-erklaert/theme';
import {WeltSzene} from '../../../formats/frankfurt-erklaert/welt';
import {clamp, springIn} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {lookAt, projectPoint, useEpisodeFrame, type V2, type V3, worldPoint, type WorldCam} from '../../../world';
import {hash} from '../../../world/math.ts';
import {cue, type SceneProps, wordFrame} from '../../frankfurt-2026-10-31/cues';
import {In, Pill, Raum, RED, SceneTag, YELLOW, Z} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, useSpring} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {ease, Zeile} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {Raum3D} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/Raum3D';
import {COVER, FRAGE, OUTRO, STAND} from '../content';
import {FONDS_COVER_LAYOUT as L, FONDS_THUMB_LAYOUT as T} from '../cover-layout';
import {AUSBLICK, FARBE, FONDS, GELD, GEPLANT, HINWEIS, UMGESETZT, ZAHLEN} from '../data/fakten';
import {WORT} from '../plan';
import {Bruecke} from '../visuals/Bruecke';
import {hauptwacheLicht, hauptwacheObjekte} from '../visuals/hauptwache';
import {ladenLicht, ladenObjekte} from '../visuals/laden';
import {entwurf, karte, lichtsaeule, modul, MODUL_FARBE} from '../visuals/module';
import {parkLicht, parkObjekte} from '../visuals/park';
import {platzLicht, platzObjekte} from '../visuals/platz';
import {netz, type RaumObjekt, setze} from '../visuals/raum';
import {Stadt3D} from '../visuals/Stadt3D';
import {M, modellLicht, ORT, wallBand} from '../visuals/stadtmodell';
import {werkstattLicht, werkstattObjekte} from '../visuals/werkstatt';
import {PFADE} from '../zeit';
import {Hinweis, Marke, Mitte, Ort, Plakette, sanft, Thema, Verlauf} from './Teile';

/**
 * #45 „FRANKFURTS MITTE GEHÖRT ALLEN“ (Frankfurt World 2.0 + Camera Engine 2.0 + lokale 3D-Räume). Alle Fahrten in Episodenzeit (`PFADE`).
 * Umgesetzte Projekte sind farbige, vollständige Szenen; geplante erscheinen nur als gestrichelte Entwürfe. Alle Räume sind eigene Illustrationen.
 */

const NEWS = 'news' as const;
const NACHT = '#040818';
const Buehne: React.FC<{children: React.ReactNode; grund?: string}> = ({children, grund = NACHT}) => <AbsoluteFill style={{backgroundColor: grund, overflow: 'hidden'}}>{children}</AbsoluteFill>;

/* ------------------------------------------------------------------ Titelbild */

const COVER_CAM: WorldCam = {x: 462, y: 9.6, z: 141.5, ...lookAt([462, 9.6, 141.5], [405.3, 6.0, 147.2]), f: 2620, cy: 927};

/** Titel im Videoeinstieg (Stand des gerenderten Videos, Lauf #216). */
const TitelText: React.FC<{an?: number; meta?: number}> = ({an = 1, meta = 1}) => (
	<div style={{opacity: an, translate: `0 ${(1 - an) * -36}px`}}>
		<div style={{position: 'absolute', left: L.rahmenSide, right: L.rahmenSide, top: L.rahmenTop, height: L.rahmenBottom - L.rahmenTop, borderRadius: 34, border: `4px solid ${withAlpha(YELLOW, 0.9)}`, background: 'linear-gradient(rgba(5,9,28,0.7), rgba(5,9,28,0.42))', boxShadow: `0 22px 60px rgba(0,0,0,0.5), inset 0 0 40px ${withAlpha(YELLOW, 0.07)}`}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: L.brandTop, height: L.brandBottom - L.brandTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 0.98, color: COLORS.text, textAlign: 'right', textShadow: '0 6px 24px rgba(0,0,0,0.8)'}}>
				FRANKFURT
				<br />
				ERKLÄRT
			</div>
			<div style={{padding: '8px 15px', borderRadius: 10, background: RED, boxShadow: '0 10px 26px rgba(255,59,78,0.4)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 3, color: '#FFFFFF'}}>{FORMAT.sub}</div>
		</div>
		{[
			{t: COVER.zeilen[0], top: L.line1Top, bottom: L.line1Bottom, size: L.line1Size, color: YELLOW, side: Z.goldSeite},
			{t: COVER.zeilen[1], top: L.line2Top, bottom: L.line2Bottom, size: L.line2Size, color: '#FFFFFF', side: Z.stahlSeite},
		].map((z) => (
			<div key={z.t} style={{position: 'absolute', left: 36, right: 36, top: z.top, height: z.bottom - z.top, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<Raum text={z.t} size={z.size} color={z.color} side={z.side} depth={12} glow={0.35} />
			</div>
		))}
		<div style={{position: 'absolute', left: 0, right: 0, top: L.subTop, height: L.subBottom - L.subTop, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
			<Plakette text={COVER.sub} farbe={FARBE.cyan} size={42} />
		</div>
		<div style={{position: 'absolute', left: L.sideMin, right: L.sideMin, top: L.metaTop, height: L.metaBottom - L.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, opacity: meta}}>
			<BrandLogo size={42} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
		</div>
	</div>
);

/** Titelgrafik des PNG im klassischen Stil (bis #43): ohne Rahmen, Schrift direkt auf dem abgedunkelten Motiv. */
const TitelKlassisch: React.FC = () => (
	<>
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
			<span style={{padding: '5px 24px', borderRadius: 14, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 42, letterSpacing: 1, color: '#0B1236', boxShadow: '0 12px 30px rgba(0,0,0,0.55)', whiteSpace: 'nowrap'}}>{COVER.sub}</span>
		</div>
		<div style={{position: 'absolute', left: 56, right: 56, top: T.hinweisTop, height: T.hinweisBottom - T.hinweisTop, display: 'flex', justifyContent: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderRadius: 27, background: 'rgba(6,12,28,0.94)', border: `3px solid ${FARBE.gold}`}}>
				<P2Icon name="pin" size={28} color={FARBE.gold} stroke={3} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.hinweis}</span>
			</div>
		</div>
		<div style={{position: 'absolute', left: T.sideMin, right: T.sideMin, top: T.metaTop, height: T.metaBottom - T.metaTop, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
			<BrandLogo size={38} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.text, textShadow: '0 2px 10px #000'}}>{handleWithAt(NEWS)}</span>
		</div>
		<div style={{position: 'absolute', left: 36, right: 36, top: T.thumbTop, display: 'flex', justifyContent: 'center'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 16, background: 'rgba(6,12,28,0.92)', border: '2.5px solid #FFFFFF'}}>
				<P2Icon name="clock" size={26} color="#FFFFFF" />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text, whiteSpace: 'nowrap'}}>{COVER.thumb}</span>
			</div>
		</div>
	</>
);

/** PNG-Titelbild: Schnitt durch den Brückenpfeiler mit beleuchtetem Kinoraum vor der Skyline, klassischer Stil ohne Rahmen. */
export const FondsCover: React.FC = () => (
	<Buehne>
		<Bruecke cam={COVER_CAM} t={64} auf={1} linie={1} licht={0.25} innenlicht={1.15} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.72) 0%, rgba(4,7,22,0.62) 16%, rgba(4,7,22,0.76) 26%, rgba(4,7,22,0.6) 40%, rgba(4,7,22,0.12) 44.5%, rgba(4,7,22,0) 50%, rgba(4,7,22,0) 59%, rgba(4,7,22,0.62) 65%, rgba(4,7,22,0.9) 78%, rgba(4,7,22,0.95) 100%)'}} />
		<TitelKlassisch />
	</Buehne>
);

/* ------------------------------------------------------------------ 1 · Ein Kino in der Brücke */

export const EinstiegScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const a1 = cue(cues, 'a1', 33);
	const atKino = wordFrame(cues, 'Kino', a1.from + 42) - 6;
	const an = ease(frame, a1.from, 9);
	return (
		<Buehne>
			<Bruecke cam={PFADE.hook.at(ep)} t={ep} auf={1} linie={1} licht={0.25 + 0.15 * sanft(ep, 0, 90)} innenlicht={1 + 0.35 * sanft(frame, atKino, atKino + 10)} />
			<Verlauf oben={0.4} unten={0.55} />
			<TitelText meta={1 - an} />
			<Hinweis text={HINWEIS.schnitt} opacity={an} />
			<Mitte top={1152} opacity={ease(frame, a1.from + 12, 9)} dy={(1 - ease(frame, a1.from + 12, 9)) * 18}>
				<Plakette text="POP-UP · SEPTEMBER 2026" farbe={FARBE.gold} size={32} />
			</Mitte>
			<Sfx name="reveal.accent" at={atKino + 4} volume={0.85} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 2 · Sechs Ideen im Stadtmodell */

const ORTE: Record<string, V2> = {kino: [...ORT.bruecke], musik: [...ORT.hauptwache], saft: [...ORT.anlage], kunst: [...ORT.rossmarkt], buch: [...ORT.buecher], lupe: [...ORT.hueter]};
const modulAm = (id: (typeof UMGESETZT)[number]['id'], q: number, s: number, t: number): RaumObjekt[] => {
	if (q <= 0.01) return [];
	const p = M(ORTE[id][0], ORTE[id][1]);
	const y = 1.5 + 1.1 * q + 0.08 * Math.sin(t * 0.07 + p[0]);
	return [
		{mesh: modul(id), matrix: setze(p[0], y, p[2], 0.15 + 0.1 * Math.sin(t * 0.03 + p[2]), s * q)},
		{mesh: lichtsaeule(), matrix: setze(p[0], 0.1, p[2], 0, s * 0.8)},
	];
};
const modulPunkt = (id: string, y = 5.9): V3 => M(ORTE[id][0], ORTE[id][1], y);

export const SechsScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const a2 = cue(cues, 'a2', 8);
	const at6 = wordFrame(cues, 'sechs', a2.from + 40) - 6;
	const cam = PFADE.sechs.at(ep);
	const an = UMGESETZT.map((_, i) => (i === 0 ? 1 : interpolate(frame, [at6 - 8 + i * 9, at6 + 4 + i * 9], [0, 1], clamp)));
	const s = useSpring(at6, 12, 150);
	return (
		<Buehne>
			<Stadt3D cam={cam} t={ep} licht={modellLicht(0.2)} objekte={UMGESETZT.flatMap((u, i) => modulAm(u.id, an[i], 2.2, ep))} />
			<Verlauf oben={0.5} />
			<SceneTag text="NUR EINE VON" color={FARBE.gold} icon="flare" />
			<Zeile text="6 IDEEN" size={150} top={366} on={s} color={YELLOW} side={Z.goldSeite} depth={16} />
			<Mitte top={546} opacity={Math.min(1, s * 1.4)}>
				<Pill text="2026 UMGESETZT · LAUT STADT" color="#FFFFFF" size={35} />
			</Mitte>
			{UMGESETZT.map((u, i) => (
				<Marke key={u.id} cam={cam} p={modulPunkt(u.id, 6.7)} dy={u.id === 'musik' ? -40 : 0} on={i === 0 ? ease(frame, 4, 8) : an[i]}>
					<Ort text={u.kurz} farbe={MODUL_FARBE[u.id]} />
				</Marke>
			))}
			<Hinweis text={HINWEIS.projekte} />
			<Sfx name="whoosh.soft" at={10} volume={0.7} />
			<Sfx name="map.marker" at={at6 + 6} volume={0.8} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 3 · Treffpunkte ohne Kaufzwang */

export const PlatzScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const b1 = cue(cues, 'b1', 8);
	const atWo = Math.min(wordFrame(cues, 'Wo', b1.from + 28) - 8, 40);
	const atTreff = wordFrame(cues, 'treffen', b1.from + 74) - 8;
	const atKauf = wordFrame(cues, 'kaufen', b1.from + 116) - 14;
	const u = interpolate(frame, [atTreff - 4, atKauf + 6], [0, 1], clamp);
	const s1 = useSpring(atWo, 12, 150);
	const s2 = useSpring(atWo + 6, 12, 150);
	const s3 = useSpring(atKauf, 11, 140);
	return (
		<Buehne grund="#2A2140">
			<Raum3D cam={PFADE.platz.at(ep)} t={ep} licht={platzLicht(u)} objekte={platzObjekte(u, ep)} />
			<Verlauf oben={0.5} unten={0.6} />
			<SceneTag text="DIE FRAGE" color={FARBE.cyan} icon="chat" />
			<Zeile text="WO TREFFT" size={104} top={372} on={s1} />
			<Zeile text="IHR EUCH?" size={112} top={480} on={s2} color={YELLOW} side={Z.goldSeite} />
			<Mitte top={632} opacity={Math.min(1, s3 * 1.5)} dy={(1 - s3) * 24}>
				<Plakette text="OHNE KAUFZWANG" farbe={FARBE.cyan} size={50} />
			</Mitte>
			<Hinweis text={HINWEIS.platz} />
			<Sfx name="whoosh.short" at={atTreff + 10} volume={0.6} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 4–6 · Fonds: Gebiet, 58 → 11 → 6, 17.000 € */

/** Kartenraster der 58 Einreichungen (10 Spalten, letzte Reihe 8) und Zielplätze der elf ausgewählten Projekte. */
export const RASTER: V3[] = new Array(ZAHLEN.ideen).fill(0).map((_, i) => {
	const r = Math.floor(i / 10);
	const n = r === 5 ? 8 : 10;
	return [((i % 10) - (n - 1) / 2) * 1.24, 11.7 - r * 1.42, -8 + 0.25 * Math.sin(i * 1.7)];
});
/** Kartennummern der elf ausgewählten Projekte (Anordnung frei gewählt). */
export const GEWAEHLT = [3, 16, 28, 41, 7, 52, 11, 35, 24, 46, 19] as const;
const PLATZ: V3[] = [
	...[-1, 0, 1].map((x) => [x * 4, 11.2, -8] as V3),
	...[-1, 0, 1].map((x) => [x * 4, 8.2, -8] as V3),
	...[-1, 0, 1].map((x) => [x * 3.6, 5.6, -8] as V3),
	...[-0.5, 0.5].map((x) => [x * 3.6, 3.4, -8] as V3),
];
const kreisPlatz = (i: number, t: number): V3 => {
	// Umgesetzte vorn im Halbkreis, offene dahinter; leichtes Pendeln statt Drehung, damit sich nichts verdeckt
	const w = ((i < 6 ? -80 + i * 32 : 112 + (i - 6) * 34) * Math.PI) / 180 + 0.12 * Math.sin(t * 0.03);
	return [Math.sin(w) * 8.2, 4.4 + 0.12 * Math.sin(t * 0.06 + i), -3.8 - Math.cos(w) * 6];
};
const herkunft = (i: number): V3 => M(-560 + 1300 * hash(i * 7 + 3), 120 + 820 * hash(i * 13 + 1), 0.6);
const misch = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const weich = (x: number) => {
	const q = Math.max(0, Math.min(1, x));
	return q * q * (3 - 2 * q);
};
const elf = (i: number, p: V3, fertig: number, t: number): RaumObjekt[] => {
	const o: RaumObjekt[] = [];
	const klein = 1 - fertig;
	if (klein > 0.02) o.push({mesh: karte(GEWAEHLT[i]), matrix: setze(p[0], p[1] + 0.25, p[2], fertig * 2.4, (i < 6 ? 1.35 : 1.35) * klein)});
	if (fertig > 0.02) o.push(i < 6 ? {mesh: modul(UMGESETZT[i].id), matrix: setze(p[0], p[1], p[2], 0.16 * Math.sin(t * 0.05 + i), 1.36 * fertig)} : {mesh: entwurf(GEPLANT[i - 6].id), matrix: setze(p[0], p[1], p[2], 0.14 * Math.sin(t * 0.05 + i), 1.12 * fertig)});
	return o;
};

export const FondsScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const c2 = cue(cues, 'c2', 121);
	const atName = 6;
	const zwei = frame >= c2.from - 2;
	const weg = 1 - ease(frame, c2.from - 12, 9);
	const s1 = useSpring(atName, 12, 150);
	const s2 = useSpring(c2.from, 12, 150);
	const cam = PFADE.modell.at(ep);
	const band = sanft(frame, 2, 62);
	const steigt = (i: number) => weich((frame - c2.from - 4 - i * 1.6) / 40);
	return (
		<Buehne>
			<Stadt3D
				cam={cam}
				t={ep}
				licht={modellLicht(0.3)}
				objekte={[
					...(band > 0.01 ? [{mesh: netz((b) => wallBand(b, band)), fluechtig: true}] : []),
					...new Array(26).fill(0).flatMap((_, i) => {
						const q = steigt(i);
						if (q <= 0.01) return [];
						const p = herkunft(i);
						return [{mesh: karte(i), matrix: setze(p[0], 0.5 + q * (2.4 + 1.6 * hash(i)), p[2], 0.2 * Math.sin(ep * 0.05 + i), 1.25 * q)}];
					}),
				]}
			/>
			<Verlauf oben={0.52} />
			<SceneTag text="SO FUNKTIONIERT'S" color={FARBE.gold} icon="info" />
			{weg > 0.01 ? (
				<div style={{opacity: weg, translate: `0 ${(1 - weg) * -24}px`}}>
					<Zeile text={FONDS.kopf} size={92} top={378} on={s1} color={YELLOW} side={Z.goldSeite} depth={14} />
					<Mitte top={492} opacity={Math.min(1, s1 * 1.4)}>
						<Pill text={FONDS.name} color="#FFFFFF" size={35} />
					</Mitte>
					<Mitte top={574} opacity={ease(frame, atName + 16, 9)}>
						<Plakette text={FONDS.art} farbe={FARBE.gold} size={33} />
					</Mitte>
				</div>
			) : null}
			{zwei ? (
				<>
					<Zeile text="EIGENE IDEEN" size={96} top={372} on={s2} />
					<Zeile text="WAREN GEFRAGT" size={88} top={466} on={s2} color={YELLOW} side={Z.goldSeite} />
					<Mitte top={602} opacity={ease(frame, c2.from + 14, 10)}>
						<Pill text={FONDS.offen} color="#FFFFFF" icon="users" size={33} />
					</Mitte>
				</>
			) : null}
			{([['WALLANLAGEN', [60, 1130], '#5FE08A', 1.2], ['HAUPTWACHE', [-245, 590], FARBE.rosa, 1.6], ['ROSSMARKT', [-336, 420], FARBE.gold, 1.2], ['ALTE BRÜCKE', [396, 130], FARBE.cyan, 2.4]] as [string, V2, string, number][]).map(([t, p, f, y], i) => (
				<Marke key={t} cam={cam} p={M(p[0], p[1], y)} on={interpolate(frame, [30 + i * 8, 40 + i * 8], [0, 1], clamp) * (1 - ease(frame, c2.from + 16, 14))} oben={650}>
					<Ort text={t} farbe={f} size={23} />
				</Marke>
			))}
			<Hinweis text={HINWEIS.modell} />
			<Sfx name="map.region" at={24} volume={0.85} />
		</Buehne>
	);
};

const Zahl: React.FC<{zahl: string; text: string; on: number; farbe?: string; sub?: string; subOn?: number}> = ({zahl, text, on, farbe = YELLOW, sub, subOn = 1}) => (
	<div style={{position: 'absolute', left: 0, width: 1080, top: 368, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, on * 1.6), scale: String(0.84 + 0.16 * on), translate: `0 ${(1 - on) * 26}px`}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
			<Raum text={zahl} size={186} color={farbe} side={Z.goldSeite} depth={18} glow={0.45} />
			<Raum text={text} size={text.length > 11 ? 58 : 66} color="#FFFFFF" side={Z.stahlSeite} depth={9} />
		</div>
		{sub ? (
			<div style={{marginTop: -2, opacity: subOn}}>
				<Pill text={sub} color="#FFFFFF" size={31} />
			</div>
		) : null}
	</div>
);

export const IdeenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d1 = cue(cues, 'd1', 6);
	const d2 = cue(cues, 'd2', 75);
	const at11 = d2.from - 3;
	const at6 = wordFrame(cues, 'sechs', d2.from + 44) - 8;
	const cam = PFADE.modell.at(ep);
	const s58 = useSpring(Math.min(d1.from + 2, 12), 12, 150);
	const s11 = useSpring(at11, 12, 150);
	const s6 = useSpring(at6, 11, 140);
	const phase = frame < at11 ? 0 : frame < at6 ? 1 : 2;
	const wahl = weich((frame - at11) / 26);
	const objekte: RaumObjekt[] = [{mesh: netz((b) => wallBand(b, 1, 0.8)), fluechtig: true}];
	RASTER.forEach((ziel, i) => {
		const k = (GEWAEHLT as readonly number[]).indexOf(i);
		const auf = weich((frame + 6 - (i % 10) * 0.9 - Math.floor(i / 10) * 1.6) / 26);
		const p = misch(herkunft(i), ziel, auf);
		if (k >= 0) {
			const q = misch(p, PLATZ[k], wahl);
			objekte.push(...elf(k, q, weich((frame - at6 + 2 - k * 1.6) / 16), ep));
		} else if (wahl < 0.99) objekte.push({mesh: karte(i), matrix: setze(p[0], p[1] - wahl * 9, p[2] + wahl * 5, wahl * 1.6, 1.05 * (1 - wahl))});
	});
	return (
		<Buehne>
			<Stadt3D cam={cam} t={ep} licht={modellLicht(0.1)} objekte={objekte} />
			<Verlauf oben={0.56} />
			<SceneTag text="VON DER IDEE …" color={FARBE.gold} icon="doc" />
			{phase === 0 ? <Zahl zahl={String(ZAHLEN.ideen)} text="IDEEN EINGEREICHT" on={s58} /> : null}
			{phase === 1 ? <Zahl zahl={String(ZAHLEN.ausgewaehlt)} text="AUSGEWÄHLT" on={s11} /> : null}
			{phase === 2 ? <Zahl zahl={String(ZAHLEN.umgesetzt)} text="UMGESETZT" on={s6} sub={`LAUT STADT · ${ZAHLEN.offen} NOCH OFFEN`} subOn={ease(frame, at6 + 10, 9)} /> : null}
			{phase === 2
				? PLATZ.slice(0, 6).map((p, i) => {
						const q = projectPoint(cam, [p[0] + 1.2, p[1] + 2.1, p[2]]);
						const on = ease(frame, at6 + 12 + i * 3, 8);
						return q ? (
							<div key={i} style={{position: 'absolute', left: q.x, top: q.y, translate: '-50% -50%', opacity: on, scale: String(0.6 + 0.4 * on), width: 42, height: 42, borderRadius: 21, background: '#34C77B', border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<P2Icon name="check" size={26} color="#FFFFFF" stroke={3.6} />
							</div>
						) : null;
					})
				: null}
			<Hinweis text={phase === 2 ? HINWEIS.entwurf : HINWEIS.projekte} />
			<Sfx name="paper.move" at={8} volume={1} />
			<Sfx name="data.click" at={at11 + 6} volume={0.9} />
			<Sfx name="compare.accent" at={at6 + 4} volume={0.75} />
		</Buehne>
	);
};

export const GeldScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const d3 = cue(cues, 'd3', 6);
	const atGeld = Math.min(wordFrame(cues, WORT.geld, d3.from + 50) - 26, 34);
	const atAlle = Math.min(atGeld + 12, 44);
	const u = weich((frame + 2) / 30);
	const s1 = useSpring(atGeld, 11, 130);
	const s2 = useSpring(atAlle, 12, 150);
	const glanz = interpolate(frame, [atGeld + 14, atGeld + 54], [0, 1], clamp);
	return (
		<Buehne>
			<Stadt3D cam={PFADE.modell.at(ep)} t={ep} licht={modellLicht(0.1)} objekte={[{mesh: netz((b) => wallBand(b, 1, 0.8)), fluechtig: true}, ...PLATZ.flatMap((p, i) => elf(i, misch(p, kreisPlatz(i, ep), u), 1, ep))]} />
			<Verlauf oben={0.58} />
			<SceneTag text="DAS GELD" color={FARBE.gold} icon="info" />
			<div style={{position: 'absolute', left: 0, width: 1080, top: 392, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s1 * 1.6), scale: String(0.82 + 0.18 * s1), translate: `0 ${(1 - s1) * 36}px`}}>
				<Raum text={GELD.betrag} size={178} color={YELLOW} side={Z.goldSeite} depth={20} glow={0.5} shine={glanz} />
			</div>
			<Zeile text={GELD.wofuer} size={68} top={608} on={s2} />
			<In at={atAlle + 14} dy={16} style={{left: 0, width: 1080, top: 706, display: 'flex', justifyContent: 'center'}}>
				<Pill text={GELD.je} color={FARBE.gold} size={33} />
			</In>
			<Hinweis text={HINWEIS.entwurf} />
			<Sfx name="impact.statistic" at={atGeld + 4} volume={0.85} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 7–12 · Die umgesetzten Projekte */

export const HiphopScene: React.FC<SceneProps> = ({cues}) => {
	const ep = useEpisodeFrame();
	const e1 = cue(cues, 'e1', 7);
	const atHip = wordFrame(cues, 'Hip-Hop', e1.from + 42) - 24;
	return (
		<Buehne grund="#120C24">
			<Raum3D cam={PFADE.haupt.at(ep)} t={ep} licht={hauptwacheLicht(ep)} objekte={hauptwacheObjekte(ep)} />
			<Verlauf oben={0.5} unten={0.55} farbe="14,6,34" />
			<SceneTag text="PROJEKT FFJaM" color={FARBE.rosa} icon="megaphone" />
			<Thema kopf="HAUPTWACHE" sub="HIP-HOP FÜR ALLE · 31.10.2026" at={4} farbe="#FF9AC6" size={104} />
			<Hinweis text={HINWEIS.rueckblick} />
			<Sfx name="impact.subtle" at={18} volume={0.8} />
			<Sfx name="impact.subtle" at={Math.max(36, atHip + 18)} volume={0.6} />
		</Buehne>
	);
};

export const SaftScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const f1 = cue(cues, 'f1', 7);
	const atGratis = wordFrame(cues, 'kostenlose', f1.from + 48) - 10;
	const atKinder = wordFrame(cues, 'Kinder', f1.from + 118) - 10;
	const u = interpolate(frame, [atGratis - 24, f1.to - 2], [0, 1], clamp);
	const s2 = useSpring(atGratis, 12, 150);
	return (
		<Buehne grund="#A9B8C4">
			<Raum3D cam={PFADE.park.at(ep)} t={ep} licht={parkLicht()} objekte={parkObjekte(u, ep)} />
			<Verlauf oben={0.66} unten={0.62} farbe="8,22,34" hoehe={840} />
			<SceneTag text="PROJEKT SAFTLADEN" color={FARBE.orange} icon="flare" />
			<Zeile text={frame < atGratis - 1 ? 'SAFTLADEN' : 'KOSTENLOS'} size={118} top={374} on={frame < atGratis - 1 ? Math.min(1, ease(frame, 3, 9)) : s2} color={YELLOW} side={Z.goldSeite} depth={14} />
			<In at={12} dy={18} style={{left: 0, width: 1080, top: 516, display: 'flex', justifyContent: 'center'}}>
				<Pill text="ESCHENHEIMER ANLAGE · 15.10.2026" color="#FFFFFF" icon="pin" size={32} />
			</In>
			<Mitte top={596} opacity={ease(frame, atKinder, 9)} dy={(1 - ease(frame, atKinder, 9)) * 18}>
				<Plakette text="MIT KINDERN + JUGENDLICHEN ENTWICKELT" farbe={FARBE.orange} size={30} />
			</Mitte>
			<Hinweis text={HINWEIS.rueckblick} />
			<Sfx name="notify.soft" at={atGratis + 3} volume={0.7} />
		</Buehne>
	);
};

export const BrueckeScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const g1 = cue(cues, 'g1', 8);
	const atPf = wordFrame(cues, 'Pfeiler', g1.from + 16) - 4;
	const linie = sanft(frame, atPf + 14, atPf + 40);
	const auf = sanft(frame, atPf + 34, atPf + 62);
	const weg = 1 - ease(frame, atPf + 70, 12);
	return (
		<Buehne>
			<Bruecke cam={PFADE.main.at(ep)} t={ep} auf={auf} linie={linie * (1 - ease(frame, atPf + 74, 10))} licht={0.4} innenlicht={0.5 + 0.5 * auf} />
			<Verlauf oben={0.42 * weg} unten={0.55} />
			<SceneTag text="ZURÜCK ZUM KINO" color={FARBE.cyan} icon="pin" />
			{weg > 0.01 ? (
				<div style={{opacity: weg, translate: `0 ${(1 - weg) * -26}px`}}>
					<Thema kopf="ALTE BRÜCKE" sub="NÖRDLICHER BRÜCKENPFEILER" at={5} farbe={FARBE.cyan} size={108} />
				</div>
			) : null}
			<Hinweis text={HINWEIS.schnitt} />
			<Sfx name="whoosh.cinematic" at={atPf + 44} volume={0.75} />
		</Buehne>
	);
};

export const KinoScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const g2 = cue(cues, 'g2', 4);
	const atFilm = wordFrame(cues, 'Kurzfilme', g2.from + 66) - 10;
	const s1 = useSpring(g2.from + 4, 12, 150);
	const s2 = useSpring(g2.from + 9, 11, 140);
	return (
		<Buehne grund="#1A100A">
			<Bruecke cam={PFADE.main.at(ep)} t={ep} auf={1} innenlicht={1} />
			<Verlauf oben={0.56} unten={0.5} farbe="22,10,4" hoehe={800} />
			<SceneTag text="SEPTEMBER 2026" color={FARBE.gold} icon="clock" />
			<Zeile text="KINDERKINO" size={98} top={374} on={s1} />
			<Zeile text="UTOPIA" size={128} top={474} on={s2} color={YELLOW} side={Z.goldSeite} depth={15} glow={0.45} />
			<In at={g2.from + 20} dy={16} style={{left: 0, width: 1080, top: 632, display: 'flex', justifyContent: 'center'}}>
				<Pill text="POP-UP · 18.–20.09.2026" color="#FFFFFF" size={33} />
			</In>
			<Mitte top={718} opacity={ease(frame, atFilm, 9)} dy={(1 - ease(frame, atFilm, 9)) * 16}>
				<Plakette text="KURZFILME IN MEHREREN SPRACHEN" farbe={FARBE.cyan} size={30} />
			</Mitte>
			<Hinweis text={HINWEIS.kino} />
			<Sfx name="reveal.accent" at={g2.from + 12} volume={0.7} />
		</Buehne>
	);
};

export const LadenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const h1 = cue(cues, 'h1', 8);
	const atSch = wordFrame(cues, 'Schaufenster', h1.from + 26) - 10;
	const u = interpolate(frame, [atSch - 4, atSch + 54], [0, 1], clamp);
	const s1 = useSpring(4, 13, 160);
	const s2 = useSpring(atSch + 16, 12, 150);
	return (
		<Buehne>
			<Raum3D cam={PFADE.laden.at(ep)} t={ep} licht={ladenLicht(u)} objekte={ladenObjekte(u, ep)} />
			<Verlauf oben={0.6} unten={0.5} />
			<SceneTag text="PROJEKT LAB106" color={FARBE.gold} icon="pin" />
			<Zeile text="SCHAUFENSTER" size={90} top={374} on={s1} />
			<Zeile text="WIRD KUNST" size={104} top={468} on={s2} color={YELLOW} side={Z.goldSeite} />
			<In at={14} dy={16} style={{left: 0, width: 1080, top: 602, display: 'flex', justifyContent: 'center', gap: 14}}>
				<Pill text="ROSSMARKT 23" color="#FFFFFF" icon="pin" size={32} />
				<Pill text="VORÜBERGEHEND" color={FARBE.gold} size={32} />
			</In>
			<Hinweis text={HINWEIS.rueckblick} />
			<Sfx name="data.click" at={atSch} volume={1} />
		</Buehne>
	);
};

export const WerkstattScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const i1 = cue(cues, 'i1', 8);
	const atStadt = wordFrame(cues, 'Stadterkundung', i1.from + 66) - 12;
	const zwei = frame >= atStadt - 2;
	return (
		<Buehne grund="#1B1216">
			<Raum3D cam={PFADE.tisch.at(ep)} t={ep} licht={werkstattLicht(sanft(frame, atStadt, atStadt + 24))} objekte={werkstattObjekte(interpolate(frame, [2, 40], [0, 1], clamp), interpolate(frame, [12, atStadt - 2], [0, 1], clamp), interpolate(frame, [atStadt - 4, atStadt + 34], [0, 1], clamp), ep)} />
			<Verlauf oben={0.62} unten={0.55} farbe="20,10,14" />
			<SceneTag text="AUCH UMGESETZT" color={FARBE.violett} icon="check" />
			{zwei ? <Thema kopf="DIE HÜTER DER MITTE" sub="STADTERKUNDUNG FÜR KINDER" at={atStadt} farbe={FARBE.gruen} size={74} /> : <Thema kopf="STADTBÜCHER" sub="MOBILE WERKSTATT" at={4} farbe={FARBE.violett} size={104} />}
			<Hinweis text={HINWEIS.rueckblick} />
			<Sfx name="page.turn" at={24} volume={0.9} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 13–14 · 2027 und die offene Frage */

const ENTWURF_ORT: V2[] = [[-130, 240], [330, 480], [640, 880], [-20, 900], [-640, 720]];
const spaeterObjekte = (t: number, an: number): RaumObjekt[] => [
	{mesh: netz((b) => wallBand(b, 1, 0.8)), fluechtig: true},
	...UMGESETZT.flatMap((u) => modulAm(u.id, 1, 1.55, t)),
	...GEPLANT.map((g, i) => {
		const p = M(ENTWURF_ORT[i][0], ENTWURF_ORT[i][1]);
		const q = weich(an * 2 - i * 0.22);
		return {mesh: entwurf(g.id), matrix: setze(p[0], 2.2 + 0.1 * Math.sin(t * 0.06 + i * 2), p[2], 0.2 * Math.sin(t * 0.03 + i), 2.5 * Math.max(0.001, q))};
	}),
];

export const AusblickScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const k1 = cue(cues, 'k1', 8);
	const atW = Math.min(wordFrame(cues, WORT.wann, k1.from + 48) - 16, 60);
	const cam = PFADE.spaeter.at(ep);
	const s1 = useSpring(4, 13, 160);
	const s2 = useSpring(atW, 12, 150);
	return (
		<Buehne>
			<Stadt3D cam={cam} t={ep} licht={modellLicht(0.1)} objekte={spaeterObjekte(ep, interpolate(frame, [2, 46], [0, 1], clamp))} />
			<Verlauf oben={0.56} />
			<SceneTag text="WAS KOMMT 2027?" color={FARBE.entwurf} icon="clock" />
			<Zeile text="WEITERE" size={96} top={372} on={s1} />
			<Zeile text="PROJEKTE" size={112} top={472} on={s1} color={FARBE.entwurf} />
			<Mitte top={612} opacity={Math.min(1, s2 * 1.5)} dy={(1 - s2) * 22}>
				<Plakette text={AUSBLICK.wann} farbe={FARBE.entwurf} size={40} />
			</Mitte>
			{[0, 1].map((i) => (
				<Marke key={i} cam={cam} p={M(ENTWURF_ORT[i][0], ENTWURF_ORT[i][1], 6.9)} on={ease(frame, 34 + i * 10, 9)} oben={690}>
					<Ort text={GEPLANT[i].name} farbe={FARBE.entwurf} size={24} />
				</Marke>
			))}
			<Hinweis text={HINWEIS.entwurf} />
			<Sfx name="map.marker" at={26} volume={0.7} />
		</Buehne>
	);
};

export const OffenScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const k2 = cue(cues, 'k2', 6);
	const atPr = wordFrame(cues, 'prüft', k2.from + 78) - 12;
	const s1 = useSpring(k2.from, 12, 150);
	const s2 = useSpring(atPr, 11, 140);
	return (
		<Buehne>
			<Stadt3D cam={PFADE.spaeter.at(ep)} t={ep} licht={modellLicht(0.1)} objekte={spaeterObjekte(ep, 1)} />
			<Verlauf oben={0.6} />
			<SceneTag text="DIE OFFENE FRAGE" color={FARBE.gold} icon="chat" />
			<Zeile text="GEHT DER" size={88} top={372} on={s1} />
			<Zeile text="FONDS WEITER?" size={98} top={464} on={s1} color={YELLOW} side={Z.goldSeite} />
			<Mitte top={592} opacity={Math.min(1, s2 * 1.5)} dy={(1 - s2) * 22}>
				<Plakette text={AUSBLICK.offen} farbe={FARBE.gold} size={50} />
			</Mitte>
			<Mitte top={694} opacity={ease(frame, atPr + 10, 9)}>
				<Pill text={AUSBLICK.pruefung} color="#FFFFFF" size={31} />
			</Mitte>
			<Hinweis text={HINWEIS.entwurf} />
			<Sfx name="document.reveal" at={atPr + 3} volume={0.75} />
		</Buehne>
	);
};

/* ------------------------------------------------------------------ 15–16 · Kommentarfrage und Outro */

const WELT = {licht: 'night', jahreszeit: 'winter'} as const;
/** Die sechs Orte leuchten noch einmal über der Stadt auf. */
const Lichtpunkte: React.FC<{cam: WorldCam; t: number; an: number}> = ({cam, t, an}) => (
	<>
		{UMGESETZT.map((u, i) => {
			const p = worldPoint(cam, [ORTE[u.id][0], 46, ORTE[u.id][1]]);
			if (!p || p.y < 640 || p.y > 1190 || p.x < 60 || p.x > 1020) return null;
			const w = 0.75 + 0.25 * Math.sin(t * 0.14 + i * 1.3);
			return <div key={u.id} style={{position: 'absolute', left: p.x, top: p.y, translate: '-50% -50%', width: 20, height: 20, borderRadius: 10, background: MODUL_FARBE[u.id], opacity: an, scale: String(w), boxShadow: `0 0 0 4px rgba(255,255,255,0.85), 0 0 34px 10px ${withAlpha(MODUL_FARBE[u.id], 0.7)}`}} />;
		})}
	</>
);

export const FrageScene: React.FC<SceneProps> = ({cues}) => {
	const frame = useCurrentFrame();
	const ep = useEpisodeFrame();
	const q1 = cue(cues, 'q1', 9);
	const atK = wordFrame(cues, 'Kommentare', q1.from + 70) - 20;
	const s1 = useSpring(2, 13, 160);
	const s2 = useSpring(7, 12, 150);
	return (
		<WeltSzene fahrt={PFADE.ruf} {...WELT} lesbarkeit={0.55} titelbereich={0.6}>
			<Lichtpunkte cam={PFADE.ruf.at(ep)} t={ep} an={ease(frame, 6, 12)} />
			<SceneTag text="EURE MEINUNG" color={YELLOW} icon="chat" />
			<Zeile text={FRAGE.zeilen[0]} size={98} top={378} on={s1} />
			<Zeile text={FRAGE.zeilen[1]} size={72} top={486} on={s2} color={YELLOW} side={Z.goldSeite} depth={13} />
			<In at={atK} dy={18} style={{left: 0, width: 1080, top: 604, display: 'flex', justifyContent: 'center'}}>
				<Plakette text="AB IN DIE KOMMENTARE" farbe={YELLOW} size={40} />
			</In>
			<Hinweis text={HINWEIS.welt} top={1112} />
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
		<WeltSzene fahrt={PFADE.ruf} {...WELT} lesbarkeit={0.6}>
			<AbsoluteFill style={{opacity: ease(frame, 0, 12), background: 'linear-gradient(rgba(4,8,24,0.62) 0%, rgba(4,8,24,0.4) 26%, rgba(4,8,24,0.42) 48%, rgba(4,8,24,0.16) 60%, rgba(4,8,24,0.7) 100%)'}} />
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
