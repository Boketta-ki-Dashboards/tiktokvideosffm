import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';

/**
 * #37 Winterkalender – folgenspezifische, stilisierte Illustrationen (alle im Bild als ILLUSTRATION gekennzeichnet):
 * Schnee, räumliche Kalenderblätter mit Mini-Motiven, mainseitige Museumsfassade mit symbolischer Projektion (NICHT die Originalprojektion),
 * Uhr 17:00–17:30, Kirchenpanorama Paulskirche → Kaiserdom mit Schallringen (kein Originalton, keine Schallausbreitungsdaten),
 * Filmmuseum am Museumsufer (Villa + Kubus, Filmstreifen, Projektorlicht – keine Filmausschnitte), Lichterweg im Palmengarten (keine reale Installation).
 */

export const W = {
	nacht: '#050920',
	navy: '#0B1540',
	eis: '#9EC2F0',
	cyan: '#7FE0FF',
	gold: '#FFC86A',
	goldHell: '#FFE3A6',
	goldSeite: '#6E5410',
	bordeaux: '#B0304E',
	violett: '#A98BFF',
	tanne: '#1F5A46',
	gruen: '#7FE0C0',
	sandstein: '#B8574A',
	weiss: '#F4F7FF',
} as const;

const rnd = (i: number, k: number) => {
	const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
	return x - Math.floor(x);
};

/* ------------------------------------------------------------------ Schnee (stilistisch, kein Wetterbericht) */

export const Schnee: React.FC<{t: number; n?: number; opacity?: number; seed?: number}> = ({t, n = 70, opacity = 1, seed = 0}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{new Array(n).fill(0).map((_, i) => {
			const k = i + seed * 131;
			const near = rnd(k, 1);
			const speed = 0.7 + near * 1.8;
			const y = (rnd(k, 2) * 2100 + t * speed) % 2100 - 90;
			const x = rnd(k, 3) * 1080 + Math.sin(t / (36 + near * 20) + rnd(k, 4) * 6) * (10 + near * 18);
			const r = 1.1 + near * 3.2;
			return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={(0.18 + 0.45 * near) * opacity} />;
		})}
	</svg>
);

/* ------------------------------------------------------------------ Mini-Motive für Kalenderblätter */

export type Motiv = 'markt' | 'gelaeut' | 'dff' | 'winterlichter';

/** Kleine Motivgrafik (viewBox 200 × 120) – stilisiert. */
export const MiniMotiv: React.FC<{kind: Motiv; t: number; color: string}> = ({kind, t, color}) => {
	const glow = 0.6 + 0.4 * Math.sin(t / 9);
	if (kind === 'markt') {
		return (
			<svg viewBox="0 0 200 120" width="100%" height="100%">
				{/* Giebelreihe + Turm (Saalhof-Ufer, stilisiert) */}
				<path d="M18 112 V62 L30 30 L42 62 V112 Z" fill="#2C2A55" />
				{[0, 1, 2, 3].map((i) => (
					<path key={i} d={`M${44 + i * 36} 112 V64 L${62 + i * 36} 40 L${80 + i * 36} 64 V112 Z`} fill={i % 2 ? '#3A2F5E' : '#33305F'} stroke={withAlpha(color, 0.9)} strokeWidth={1.6} />
				))}
				{[0, 1, 2, 3].map((i) => (
					<rect key={`w${i}`} x={54 + i * 36} y={74} width={16} height={18} rx={2} fill={color} opacity={0.35 + 0.5 * glow * (i === 2 ? 1 : 0.5)} />
				))}
				<path d="M120 74 l8 -6 l8 6 v18 h-16 z" fill={color} opacity={glow} />
				<path d="M0 112 H200 V120 H0 Z" fill="#132056" />
				<circle cx={170} cy={22} r={5} fill={COLORS.signal} opacity={glow} />
			</svg>
		);
	}
	if (kind === 'gelaeut') {
		return (
			<svg viewBox="0 0 200 120" width="100%" height="100%">
				{[0, 1, 2].map((i) => (
					<circle key={i} cx={100} cy={52} r={((t / 2 + i * 18) % 54) + 6} fill="none" stroke={color} strokeWidth={2} opacity={0.7 * (1 - ((t / 2 + i * 18) % 54) / 54)} />
				))}
				{/* Paulskirche: Rundbau + Turm */}
				<ellipse cx={58} cy={92} rx={34} ry={10} fill="#8A3E3A" />
				<rect x={24} y={70} width={68} height={22} fill="#B8574A" />
				<ellipse cx={58} cy={70} rx={34} ry={8} fill="#6E2F33" />
				<rect x={84} y={44} width={16} height={48} fill="#A84B44" />
				<path d="M84 44 Q92 30 100 44 Z" fill="#4F6B8A" />
				{/* Domturm */}
				<rect x={134} y={40} width={26} height={72} fill="#B8574A" />
				<path d="M134 40 L147 14 L160 40 Z" fill="#7C3B3B" />
				<circle cx={147} cy={10} r={3} fill={color} />
				<path d="M0 112 H200 V120 H0 Z" fill="#132056" />
			</svg>
		);
	}
	if (kind === 'dff') {
		return (
			<svg viewBox="0 0 200 120" width="100%" height="100%">
				<path d={`M8 18 L80 54 L80 70 L8 40 Z`} fill={color} opacity={0.18 + 0.1 * glow} />
				<rect x={0} y={14} width={22} height={18} rx={4} fill="#2C3670" stroke={color} strokeWidth={1.6} />
				{/* Filmstreifen */}
				<g transform={`translate(${-((t * 1.4) % 34)} 0)`}>
					<rect x={0} y={76} width={240} height={30} fill="#141A3E" stroke={withAlpha(color, 0.8)} strokeWidth={1.4} />
					{new Array(8).fill(0).map((_, i) => (
						<g key={i}>
							<rect x={6 + i * 34} y={79} width={6} height={4} fill={color} opacity={0.7} />
							<rect x={6 + i * 34} y={99} width={6} height={4} fill={color} opacity={0.7} />
							<rect x={15 + i * 34} y={84} width={16} height={14} fill={withAlpha(color, 0.25 + 0.2 * ((i + 1) % 2))} />
						</g>
					))}
				</g>
				{/* Villa + Kubus */}
				<rect x={106} y={34} width={70} height={38} fill="#E8EDF8" />
				<rect x={118} y={20} width={46} height={14} fill="#FFFFFF" />
				{[0, 1, 2].map((i) => (
					<rect key={i} x={114 + i * 20} y={44} width={12} height={18} fill={COLORS.signal} opacity={0.5 + 0.3 * glow} />
				))}
			</svg>
		);
	}
	return (
		<svg viewBox="0 0 200 120" width="100%" height="100%">
			{/* Palmenhaus-Kuppel */}
			<path d="M60 92 Q100 30 140 92 Z" fill={withAlpha(W.cyan, 0.18)} stroke={W.cyan} strokeWidth={1.8} />
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M${72 + i * 18} 92 Q${80 + i * 14} ${58 - (i === 1 || i === 2 ? 8 : 0)} 100 44`} fill="none" stroke={withAlpha(W.cyan, 0.5)} strokeWidth={1} />
			))}
			{/* Lichterbäume */}
			{[20, 170].map((x, j) => (
				<g key={x}>
					<rect x={x - 3} y={60} width={6} height={44} fill="#2A2238" />
					{new Array(7).fill(0).map((_, i) => (
						<circle key={i} cx={x + Math.sin(i * 1.3) * 12} cy={30 + i * 8} r={3} fill={[W.gold, W.cyan, W.violett, W.gruen][(i + j) % 4]} opacity={0.5 + 0.5 * Math.sin(t / 6 + i + j)} />
					))}
				</g>
			))}
			<path d="M0 104 Q100 96 200 104 V120 H0 Z" fill="#0F2A2A" />
			<path d="M80 120 L96 104 L104 104 L120 120 Z" fill={withAlpha(W.gold, 0.5)} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Räumliches Kalenderblatt */

export const KALENDER_KARTE = {w: 216, h: 300} as const;

/**
 * Kalenderblatt als 3D-Objekt (CSS-3D, gestapelte Ebenen = Dicke): Ringbindung, Datumsband, Mini-Motiv, Titel.
 * `open` 0–1 klappt ein Deckblatt nach oben (Kalenderfenster öffnet sich), `lit` 0–1 Leuchtrahmen.
 */
export const KalenderKarte: React.FC<{
	datum: string;
	titel: string;
	ort?: string;
	motiv: Motiv;
	color: string;
	t: number;
	rotX?: number;
	rotY?: number;
	scale?: number;
	open?: number;
	lit?: number;
	stempel?: string;
	stempelOn?: number;
}> = ({datum, titel, ort, motiv, color, t, rotX = 8, rotY = 0, scale = 1, open = 1, lit = 0, stempel, stempelOn = 0}) => {
	const {w, h} = KALENDER_KARTE;
	const dSize = datum.length > 7 ? 38 : 46;
	return (
		<div style={{width: w, height: h, perspective: 900, scale: String(scale)}}>
			<div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`}}>
				{[5, 4, 3, 2, 1].map((d) => (
					<div key={d} style={{position: 'absolute', inset: 0, borderRadius: 18, background: d > 2 ? '#C9D2EC' : '#E3E9F8', transform: `translateZ(${-d * 2.2}px)`}} />
				))}
				<div
					style={{
						position: 'absolute',
						inset: 0,
						borderRadius: 18,
						overflow: 'hidden',
						background: 'linear-gradient(170deg, #FFFFFF 0%, #EEF2FC 60%, #DCE3F5 100%)',
						boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${18 + 30 * lit}px ${withAlpha(color, 0.25 + 0.45 * lit)}`,
						border: `3px solid ${withAlpha(color, 0.35 + 0.65 * lit)}`,
					}}
				>
					<div style={{height: 92, background: `linear-gradient(160deg, ${color}, ${withAlpha(color, 0.78)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 14}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: dSize, letterSpacing: -1, color: '#0A0F2C', whiteSpace: 'nowrap'}}>{datum}</span>
					</div>
					<div style={{position: 'relative', height: 120, margin: '6px 10px 0', borderRadius: 12, overflow: 'hidden', background: 'linear-gradient(#0B1748, #142468)'}}>
						<MiniMotiv kind={motiv} t={t} color={color} />
						{/* Deckblatt des Fensters (klappt nach oben) */}
						{open < 1 ? (
							<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transform: `perspective(400px) rotateX(${open * 100}deg)`, background: `linear-gradient(${withAlpha(color, 0.95)}, ${withAlpha(color, 0.75)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden'}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#0A0F2C'}}>★</span>
							</div>
						) : null}
					</div>
					<div style={{padding: '8px 10px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: titel.length > 18 ? 19 : 22, lineHeight: 1.08, color: '#0A0F2C', textAlign: 'center'}}>{titel}</span>
						{ort ? <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 16, color: '#3A4470', textAlign: 'center', whiteSpace: 'nowrap'}}>{ort}</span> : null}
					</div>
				</div>
				{/* Ringbindung */}
				{[0.3, 0.7].map((p) => (
					<div key={p} style={{position: 'absolute', left: w * p - 9, top: -14, width: 18, height: 34, borderRadius: 9, border: '4px solid #CBD3EA', background: 'transparent', transform: 'translateZ(3px)', boxShadow: '0 2px 6px rgba(0,0,0,0.5)'}} />
				))}
				{/* Lichtkante */}
				<div style={{position: 'absolute', inset: 0, borderRadius: 18, background: `linear-gradient(115deg, transparent 30%, rgba(255,255,255,${0.18 + 0.12 * Math.sin(t / 20)}) 45%, transparent 60%)`, transform: 'translateZ(1px)', pointerEvents: 'none'}} />
				{stempel && stempelOn > 0 ? (
					<div style={{position: 'absolute', left: -14, right: -14, top: 150, display: 'flex', justifyContent: 'center', transform: `translateZ(6px) rotate(-8deg) scale(${1.4 - 0.4 * stempelOn})`, opacity: stempelOn}}>
						<div style={{padding: '6px 10px', borderRadius: 10, border: `4px solid ${W.bordeaux}`, background: 'rgba(255,255,255,0.94)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, lineHeight: 1.05, color: W.bordeaux, textAlign: 'center', whiteSpace: 'nowrap'}}>{stempel}</div>
					</div>
				) : null}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Mainseitige Museumsfassade mit symbolischer Projektion */

/** Fenster-/Türchen-Raster der Projektionsfläche (24 Felder, 6 × 4) – Lage in Fassadenkoordinaten (Breite 900, Höhe 520). */
export const TUER_RASTER = (() => {
	const out: {n: number; x: number; y: number; w: number; h: number}[] = [];
	const order = [7, 15, 2, 21, 11, 18, 4, 23, 13, 9, 1, 17, 20, 6, 14, 24, 3, 10, 22, 16, 8, 19, 12, 5];
	for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) out.push({n: order[r * 6 + c], x: 300 + c * 96, y: 214 + r * 74, w: 70, h: 56});
	return out;
})();

/**
 * Stilisierte mainseitige Fassade (Turm mit Spitzhelm + Giebelhäuser), davor der Main mit Spiegelung.
 * Projektion symbolisch: `lebkuchen` 0–1 Zuckerguss-Konturen, `fenster` 0–1 Fenster → Kalenderfelder, `heute` (Zahl) öffnet sich mit `tuer` 0–1.
 * Ausdrücklich NICHT die tatsächliche Projektion (Inhalte der Türchen werden nicht nachgebildet).
 */
export const MuseumFassade: React.FC<{t: number; lebkuchen: number; fenster: number; heute: number; tuer: number; glanz?: number}> = ({t, lebkuchen, fenster, heute, tuer, glanz = 0}) => {
	const pulse = 0.5 + 0.5 * Math.sin(t / 10);
	const icing = (d: string, key: string) => <path key={key} d={d} fill="none" stroke="#FFF4E6" strokeWidth={5} strokeLinecap="round" strokeDasharray="1 11" opacity={lebkuchen} />;
	const gables = [
		{x: 280, w: 200, top: 120},
		{x: 480, w: 200, top: 96},
		{x: 680, w: 200, top: 120},
	];
	return (
		<svg viewBox="0 0 900 760" width="100%" height="100%" style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id="wk-stein" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#4A3F6E" />
					<stop offset="1" stopColor="#2A2550" />
				</linearGradient>
				<linearGradient id="wk-proj" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFB36B" />
					<stop offset="1" stopColor="#C7643C" />
				</linearGradient>
				<linearGradient id="wk-wasser" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0E2A66" />
					<stop offset="1" stopColor="#050A26" />
				</linearGradient>
			</defs>
			{/* Turm (stilisiert) */}
			<rect x={120} y={150} width={130} height={370} fill="url(#wk-stein)" />
			<path d="M108 150 L185 18 L262 150 Z" fill="#2B2F62" />
			{[118, 238].map((x) => (
				<path key={x} d={`M${x - 10} 150 L${x} 108 L${x + 10} 150 Z`} fill="#2B2F62" />
			))}
			{[0, 1, 2, 3].map((r) => (
				<rect key={r} x={168} y={196 + r * 76} width={34} height={46} rx={14} fill={COLORS.signal} opacity={0.32 + 0.25 * pulse} />
			))}
			{/* Giebelhäuser */}
			{gables.map((g) => (
				<path key={g.x} d={`M${g.x} 520 V${g.top + 80} L${g.x + g.w / 2} ${g.top - 30} L${g.x + g.w} ${g.top + 80} V520 Z`} fill="url(#wk-stein)" stroke="#5A4C86" strokeWidth={2} />
			))}
			{/* Projektionslicht auf der Fassade */}
			<g opacity={Math.max(lebkuchen, fenster) * 0.9}>
				{gables.map((g) => (
					<path key={`p${g.x}`} d={`M${g.x + 6} 516 V${g.top + 82} L${g.x + g.w / 2} ${g.top - 22} L${g.x + g.w - 6} ${g.top + 82} V516 Z`} fill="url(#wk-proj)" opacity={0.55} />
				))}
			</g>
			{/* Zuckerguss-Konturen (Lebkuchenhausstil, symbolisch) */}
			{gables.map((g) => icing(`M${g.x + 8} ${g.top + 80} L${g.x + g.w / 2} ${g.top - 22} L${g.x + g.w - 8} ${g.top + 80}`, `i${g.x}`))}
			{icing('M284 200 Q300 214 316 200 Q332 214 348 200 Q364 214 380 200 Q396 214 412 200 Q428 214 444 200 Q460 214 476 200 Q492 214 508 200 Q524 214 540 200 Q556 214 572 200 Q588 214 604 200 Q620 214 636 200 Q652 214 668 200 Q684 214 700 200 Q716 214 732 200 Q748 214 764 200 Q780 214 796 200 Q812 214 828 200 Q844 214 860 200 Q876 214 876 200', 'girlande')}
			{/* Fenster / Kalenderfelder */}
			{TUER_RASTER.map((f) => {
				const isHeute = f.n === heute;
				const done = f.n < heute;
				const a = fenster;
				const open = isHeute ? tuer : 0;
				return (
					<g key={f.n}>
						{/* Fenster (dunkel) → Kalenderfeld */}
						<rect x={f.x} y={f.y} width={f.w} height={f.h} rx={6} fill={done ? '#FFE3A6' : '#2B2550'} opacity={a > 0 ? 0.35 + 0.5 * a : 0.9} />
						<rect x={f.x} y={f.y} width={f.w} height={f.h} rx={6} fill={isHeute ? '#FFFFFF' : done ? '#FFD07A' : '#FFB36B'} opacity={a * (isHeute ? 0.95 : done ? 0.55 : 0.8)} stroke="#FFF4E6" strokeWidth={a * 2} />
						<text x={f.x + f.w / 2} y={f.y + f.h / 2 + 11} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={30} fill="#5A2410" opacity={a * (1 - open)}>
							{f.n}
						</text>
						{isHeute && open > 0 ? (
							<g>
								<rect x={f.x} y={f.y} width={f.w} height={f.h} rx={6} fill={COLORS.signal} opacity={open} />
								{/* aufklappende Tür (Scharnier links) */}
								<rect x={f.x} y={f.y} width={f.w * (1 - open * 0.82)} height={f.h} rx={4} fill="#FFFFFF" stroke="#FFC86A" strokeWidth={2} />
								<circle cx={f.x + f.w / 2 + 6} cy={f.y + f.h / 2} r={10 * open} fill="#FFFFFF" opacity={open} />
							</g>
						) : null}
					</g>
				);
			})}
			{/* Ufer + Main mit Spiegelung */}
			<rect x={0} y={520} width={900} height={18} fill="#1B1F48" />
			<rect x={0} y={538} width={900} height={222} fill="url(#wk-wasser)" />
			<g opacity={0.35 * Math.max(fenster, 0.3)}>
				{new Array(26).fill(0).map((_, i) => (
					<rect key={i} x={280 + ((i * 37) % 600)} y={552 + i * 7.5} width={30 + ((i * 13) % 50)} height={3} rx={1.5} fill={i % 3 ? '#FFB36B' : '#FFE3A6'} opacity={0.5 + 0.5 * Math.sin(t / 7 + i)} />
				))}
			</g>
			{glanz > 0 ? <rect x={0} y={0} width={900} height={760} fill={`url(#wk-proj)`} opacity={glanz * 0.25} /> : null}
		</svg>
	);
};

/* ------------------------------------------------------------------ Uhr 17:00–17:30 */

/** Zifferblatt um 17 Uhr; der goldene Bogen füllt die halbe Stunde (Minutenzeiger 0 → 30). */
export const GlockenUhr: React.FC<{size: number; arc: number; t: number}> = ({size, arc, t}) => {
	const r = size / 2;
	const R = r - 18;
	const a = arc * Math.PI; // 0 → 180° (30 Minuten)
	const end = {x: r + R * 0.86 * Math.sin(a), y: r - R * 0.86 * Math.cos(a)};
	const large = arc > 0.999 ? 1 : 0;
	const minute = arc * 180;
	return (
		<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{overflow: 'visible'}}>
			<defs>
				<radialGradient id="wk-uhr" cx="0.5" cy="0.4" r="0.7">
					<stop offset="0" stopColor="#1C2A6A" />
					<stop offset="1" stopColor="#070C2C" />
				</radialGradient>
			</defs>
			<circle cx={r} cy={r} r={r - 4} fill="url(#wk-uhr)" stroke={W.gold} strokeWidth={6} />
			<circle cx={r} cy={r} r={r - 14} fill="none" stroke={withAlpha(W.gold, 0.3)} strokeWidth={2} />
			{arc > 0 ? <path d={`M${r} ${r} L${r} ${r - R * 0.86} A${R * 0.86} ${R * 0.86} 0 ${large} 1 ${end.x} ${end.y} Z`} fill={withAlpha(W.gold, 0.32 + 0.08 * Math.sin(t / 6))} stroke={W.gold} strokeWidth={3} /> : null}
			{new Array(12).fill(0).map((_, i) => {
				const ang = (i / 12) * Math.PI * 2;
				const x1 = r + (R - 2) * Math.sin(ang);
				const y1 = r - (R - 2) * Math.cos(ang);
				const x2 = r + (R - 20) * Math.sin(ang);
				const y2 = r - (R - 20) * Math.cos(ang);
				return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.text} strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" />;
			})}
			{/* Stundenzeiger auf 5 (17 Uhr) + halbe Stunde */}
			<line x1={r} y1={r} x2={r + R * 0.5 * Math.sin(((150 + minute / 12) * Math.PI) / 180)} y2={r - R * 0.5 * Math.cos(((150 + minute / 12) * Math.PI) / 180)} stroke={COLORS.text} strokeWidth={10} strokeLinecap="round" />
			<line x1={r} y1={r} x2={r + R * 0.8 * Math.sin((minute * Math.PI) / 180)} y2={r - R * 0.8 * Math.cos((minute * Math.PI) / 180)} stroke={W.goldHell} strokeWidth={6} strokeLinecap="round" />
			<circle cx={r} cy={r} r={10} fill={W.gold} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Glocke */

export const Glocke: React.FC<{size: number; color?: string; swing?: number}> = ({size, color = W.gold, swing = 0}) => (
	<svg width={size} height={size} viewBox="0 0 40 40" style={{overflow: 'visible', rotate: `${swing}deg`, transformOrigin: '50% 10%'}}>
		<path d="M20 4 C12 4 10 12 10 20 C10 26 7 29 5 31 H35 C33 29 30 26 30 20 C30 12 28 4 20 4 Z" fill={color} stroke="#5A3E08" strokeWidth={1.4} />
		<circle cx={20} cy={34} r={3.4} fill={color} stroke="#5A3E08" strokeWidth={1.2} />
		<path d="M14 12 C15 9 17 8 19 8" stroke="#FFFFFF" strokeWidth={1.6} fill="none" opacity={0.7} strokeLinecap="round" />
	</svg>
);

/* ------------------------------------------------------------------ Kirchenpanorama Paulskirche → Kaiserdom */

/** Panoramabreite (px) und Lage der beiden Hauptbauten im Panorama. */
export const PANORAMA = {width: 2300, paul: 420, dom: 1880, horizont: 1180} as const;

const Paulskirche: React.FC<{x: number; base: number; lit: number}> = ({x, base, lit}) => (
	<g transform={`translate(${x} ${base})`}>
		{/* ovaler Rundbau aus rotem Sandstein, Turm an der Westseite (stilisiert) */}
		<ellipse cx={0} cy={0} rx={260} ry={44} fill="#5E2A2E" />
		<rect x={-260} y={-250} width={520} height={250} fill="#B8574A" />
		{new Array(9).fill(0).map((_, i) => (
			<rect key={i} x={-232 + i * 56} y={-210} width={26} height={96} rx={13} fill={COLORS.signal} opacity={0.25 + 0.4 * lit} />
		))}
		{new Array(9).fill(0).map((_, i) => (
			<rect key={`u${i}`} x={-232 + i * 56} y={-90} width={26} height={60} rx={4} fill={COLORS.signal} opacity={0.2 + 0.3 * lit} />
		))}
		<ellipse cx={0} cy={-250} rx={262} ry={40} fill="#3E4E74" />
		<ellipse cx={0} cy={-262} rx={220} ry={30} fill="#56688F" />
		{/* Turm */}
		<rect x={-330} y={-520} width={120} height={520} fill="#A84B44" />
		<rect x={-320} y={-560} width={100} height={40} fill="#9A443F" />
		<circle cx={-270} cy={-440} r={34} fill="#F4E8C8" stroke="#5A2A1E" strokeWidth={4} />
		<line x1={-270} y1={-440} x2={-270} y2={-466} stroke="#3A2010" strokeWidth={4} />
		<line x1={-270} y1={-440} x2={-252} y2={-440} stroke="#3A2010" strokeWidth={4} />
		<path d="M-330 -560 Q-270 -660 -210 -560 Z" fill="#4F6B8A" />
		<rect x={-276} y={-700} width={12} height={60} fill="#4F6B8A" />
		<rect x={-300} y={-380} width={60} height={110} rx={30} fill={COLORS.signal} opacity={0.3 + 0.5 * lit} />
	</g>
);

const Kaiserdom: React.FC<{x: number; base: number; lit: number}> = ({x, base, lit}) => (
	<g transform={`translate(${x} ${base})`}>
		{/* Kirchenschiff */}
		<path d="M-360 0 V-200 L-260 -290 H120 L200 -200 V0 Z" fill="#9E4A44" />
		<path d="M-260 -290 H120 L60 -340 H-200 Z" fill="#6A3236" />
		{new Array(6).fill(0).map((_, i) => (
			<path key={i} d={`M${-320 + i * 80} -40 V-150 Q${-302 + i * 80} -186 ${-284 + i * 80} -150 V-40 Z`} fill={COLORS.signal} opacity={0.22 + 0.35 * lit} />
		))}
		{/* gotischer Westturm mit Kuppelhelm (stilisiert) */}
		<rect x={150} y={-640} width={190} height={640} fill="#B8574A" />
		<rect x={166} y={-820} width={158} height={180} fill="#AD5048" />
		<path d="M166 -820 L245 -900 L324 -820 Z" fill="#8C3F3E" />
		<rect x={190} y={-980} width={110} height={90} fill="#A44C46" />
		<path d="M184 -980 Q245 -1090 306 -980 Z" fill="#7A3A3C" />
		<rect x={238} y={-1170} width={14} height={110} fill="#7A3A3C" />
		<circle cx={245} cy={-1176} r={9} fill={W.gold} />
		{[0, 1, 2].map((i) => (
			<path key={i} d={`M${185 + i * 44} -600 V-450 Q${200 + i * 44} -480 ${215 + i * 44} -450 V-600 Z`} fill={COLORS.signal} opacity={0.2 + 0.45 * lit} />
		))}
		<path d="M200 -780 V-680 Q245 -730 290 -680 V-780 Z" fill={COLORS.signal} opacity={0.25 + 0.55 * lit} />
	</g>
);

/** Silhouetten weiterer Innenstadtkirchen (stilisiert, ungefähre Abfolge) – nur als Hintergrund des Klangereignisses. */
const KIRCHTURM_SILHOUETTEN = [
	{x: 820, h: 560, w: 80},
	{x: 1010, h: 470, w: 70},
	{x: 1180, h: 620, w: 86},
	{x: 1360, h: 500, w: 72},
	{x: 1530, h: 540, w: 76},
] as const;

/**
 * Panorama (2300 px breit) mit Paulskirche links und Kaiserdom rechts; `kamera` 0–1 schwenkt von der Paulskirche zum Dom.
 * Schallringe gehen von `ringe.paul` / `ringe.dom` / `ringe.mitte` (0–1) aus – stilisiert, keine Schallausbreitungsdaten.
 */
export const KirchenPanorama: React.FC<{kamera: number; t: number; ringe: {paul: number; mitte: number; dom: number}; lit?: number}> = ({kamera, t, ringe, lit = 1}) => {
	const {width, paul, dom, horizont} = PANORAMA;
	const camX = interpolate(kamera, [0, 1], [paul - 30, dom + 70]);
	const zoom = interpolate(kamera, [0, 0.5, 1], [0.95, 0.66, 0.78]);
	const ring = (cx: number, cy: number, on: number, key: string, color: string = W.gold) =>
		on > 0
			? [0, 1, 2, 3].map((i) => {
					const p = ((t / 70 + i / 4) % 1) * on;
					return <ellipse key={`${key}${i}`} cx={cx} cy={cy} rx={40 + p * 520} ry={20 + p * 260} fill="none" stroke={color} strokeWidth={6 - 4 * p} opacity={(1 - p) * 0.8 * on} />;
				})
			: null;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="wk-himmel" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#040820" />
					<stop offset="0.55" stopColor="#16205E" />
					<stop offset="1" stopColor="#3A2A6A" />
				</linearGradient>
			</defs>
			<rect width={1080} height={1920} fill="url(#wk-himmel)" />
			{/* Sterne */}
			{new Array(60).fill(0).map((_, i) => (
				<circle key={i} cx={(rnd(i, 7) * 1080 - camX * 0.08 + 2000) % 1080} cy={rnd(i, 8) * 700 + 80} r={0.8 + rnd(i, 9) * 1.8} fill="#FFFFFF" opacity={0.3 + 0.5 * Math.abs(Math.sin(t / 30 + i))} />
			))}
			<g transform={`translate(540 ${horizont}) scale(${zoom}) translate(${-camX} ${-horizont})`}>
				{/* ferne Stadt (Parallaxe) */}
				<g transform={`translate(${camX * 0.35} 0)`}>
					{new Array(26).fill(0).map((_, i) => (
						<rect key={i} x={-200 + i * 110} y={horizont - 120 - rnd(i, 3) * 180} width={70 + rnd(i, 4) * 50} height={300} fill="#141B4C" />
					))}
				</g>
				{KIRCHTURM_SILHOUETTEN.map((k, i) => (
					<g key={i}>
						<rect x={k.x - k.w / 2} y={horizont - k.h} width={k.w} height={k.h} fill="#2A2A5E" />
						<path d={`M${k.x - k.w / 2 - 6} ${horizont - k.h} L${k.x} ${horizont - k.h - 120} L${k.x + k.w / 2 + 6} ${horizont - k.h} Z`} fill="#22224E" />
						{ring(k.x, horizont - k.h + 40, ringe.mitte * (0.6 + 0.4 * rnd(i, 2)), `m${i}`, W.goldHell)}
					</g>
				))}
				{ring(paul - 270, horizont - 430, ringe.paul, 'p')}
				{ring(dom + 245, horizont - 760, ringe.dom, 'd')}
				<Paulskirche x={paul} base={horizont} lit={lit} />
				<Kaiserdom x={dom} base={horizont} lit={lit} />
				{/* Boden / Altstadtdächer */}
				<rect x={-400} y={horizont} width={width + 800} height={800} fill="#0A0F33" />
				{new Array(40).fill(0).map((_, i) => (
					<path key={i} d={`M${-300 + i * 72} ${horizont + 40} l36 -40 l36 40 v120 h-72 Z`} fill={i % 2 ? '#1A1F4E' : '#151A46'} />
				))}
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ Filmmuseum (Villa + Kubus) */

export const Filmmuseum: React.FC<{t: number; licht: number; streifen: number}> = ({t, licht, streifen}) => {
	const glow = 0.6 + 0.4 * Math.sin(t / 8);
	return (
		<svg viewBox="0 0 900 760" width="100%" height="100%" style={{overflow: 'visible'}}>
			<defs>
				<linearGradient id="wk-beam" x1="0" y1="0" x2="1" y2="0.4">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
					<stop offset="1" stopColor="#9EC2F0" stopOpacity={0} />
				</linearGradient>
			</defs>
			{/* Projektorstrahl */}
			<path d={`M40 120 L900 ${40 + 0 * t} L900 420 Z`} fill="url(#wk-beam)" opacity={licht * (0.55 + 0.1 * Math.sin(t / 3))} />
			<g transform="translate(10 92)" opacity={Math.min(1, licht * 1.5)}>
				<rect x={0} y={0} width={70} height={56} rx={10} fill="#1E2864" stroke={W.eis} strokeWidth={3} />
				<circle cx={22} cy={-14} r={22} fill="none" stroke={W.eis} strokeWidth={4} />
				<circle cx={58} cy={-14} r={18} fill="none" stroke={W.eis} strokeWidth={4} />
				<g transform={`rotate(${t * 6} 22 -14)`}>
					<line x1={22} y1={-34} x2={22} y2={6} stroke={W.eis} strokeWidth={2} />
				</g>
				<rect x={70} y={18} width={22} height={20} fill={W.eis} />
			</g>
			{/* Villa (stilisiert) mit modernem Kubus */}
			<g transform="translate(250 230)">
				<rect x={0} y={120} width={520} height={300} fill="#E6EBF7" />
				<path d="M-14 120 H534 L520 100 H0 Z" fill="#C7CFE6" />
				<rect x={60} y={10} width={400} height={92} fill="#FFFFFF" stroke="#C7CFE6" strokeWidth={3} />
				{new Array(10).fill(0).map((_, i) => (
					<rect key={i} x={74 + i * 38} y={28} width={22} height={56} fill={withAlpha(W.eis, 0.35 + 0.35 * glow * ((i % 3) / 2))} />
				))}
				{new Array(6).fill(0).map((_, i) => (
					<g key={i}>
						<rect x={30 + i * 82} y={160} width={40} height={80} rx={20} fill={COLORS.signal} opacity={0.45 + 0.35 * glow} />
						<rect x={30 + i * 82} y={280} width={40} height={80} rx={4} fill={COLORS.signal} opacity={0.35 + 0.3 * glow} />
					</g>
				))}
				<rect x={226} y={330} width={68} height={90} rx={6} fill="#FFE3A6" />
			</g>
			{/* Uferstraße + Main */}
			<rect x={0} y={650} width={900} height={14} fill="#1B1F48" />
			<rect x={0} y={664} width={900} height={96} fill="#0B1E52" />
			{/* Filmstreifen (abstrakte Frames, keine Filmausschnitte) */}
			<g opacity={streifen}>
				{[0, 1].map((row) => {
					const y = row === 0 ? 560 : 600;
					const dir = row === 0 ? -1 : 1;
					const off = ((t * 3 * dir) % 120) - 120;
					return (
						<g key={row} transform={`translate(${off} ${y}) rotate(${row === 0 ? -4 : 3} 450 0)`}>
							<rect x={0} y={0} width={1200} height={64} fill="#10163A" stroke={withAlpha(W.eis, 0.8)} strokeWidth={2} />
							{new Array(20).fill(0).map((_, i) => (
								<g key={i}>
									<rect x={8 + i * 60} y={5} width={10} height={7} rx={2} fill={W.eis} opacity={0.8} />
									<rect x={8 + i * 60} y={52} width={10} height={7} rx={2} fill={W.eis} opacity={0.8} />
									<rect x={24 + i * 60} y={14} width={30} height={36} rx={3} fill={[W.gold, W.eis, W.violett, W.cyan][(i + row) % 4]} opacity={0.22 + 0.18 * Math.sin(t / 6 + i)} />
								</g>
							))}
						</g>
					);
				})}
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ Lichterweg im Palmengarten (Pseudo-3D) */

type GartenObj = {x: number; z: number; kind: 'baum' | 'bogen' | 'kugel' | 'palme'; seed: number};

const GARTEN: GartenObj[] = (() => {
	const out: GartenObj[] = [];
	for (let i = 0; i < 26; i++) {
		const z = 120 + i * 90;
		out.push({x: -260 - rnd(i, 1) * 260, z, kind: i % 5 === 3 ? 'palme' : 'baum', seed: i});
		out.push({x: 260 + rnd(i, 2) * 260, z: z + 45, kind: i % 6 === 1 ? 'palme' : 'baum', seed: i + 50});
		if (i % 4 === 0) out.push({x: 0, z: z + 20, kind: 'bogen', seed: i + 100});
		if (i % 2 === 1) out.push({x: (rnd(i, 3) - 0.5) * 900, z: z + 30, kind: 'kugel', seed: i + 200});
	}
	return out;
})();

const LICHT = [W.gold, W.cyan, W.violett, W.gruen] as const;

/**
 * Winterlicher Gartenweg in Zentralperspektive (Kamera fährt mit `camZ` nach vorn): beleuchtete Bäume, Lichtbögen über dem Weg,
 * Lichtkugeln, Palmenhaus im Hintergrund, Spiegelungen auf dem Weg. Farbwechsel Gold · Cyan · Violett · Grün über `t`.
 * Frei gestaltet – keine reale Winterlichter-Installation.
 */
export const Lichterweg: React.FC<{camZ: number; t: number; horizont?: number}> = ({camZ, t, horizont = 1000}) => {
	const f = 700;
	const camY = 170;
	const P = (x: number, y: number, z: number) => {
		const d = z - camZ;
		if (d < 30) return null;
		const s = f / d;
		return {x: 540 + x * s, y: horizont + (camY - y) * s, s, d};
	};
	const phase = t / 45;
	const farbe = (seed: number) => LICHT[Math.floor((seed + phase) % 4)];
	const objs = GARTEN.filter((o) => o.z - camZ > 30 && o.z - camZ < 2600).sort((a, b) => b.z - a.z);
	const fog = (d: number) => interpolate(d, [200, 2400], [1, 0.18], clamp);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="wk-garten-himmel" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#030716" />
					<stop offset="0.5" stopColor="#0B1A3E" />
					<stop offset="1" stopColor="#123A3E" />
				</linearGradient>
				<linearGradient id="wk-weg" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#3A3456" />
					<stop offset="1" stopColor="#14122A" />
				</linearGradient>
				<radialGradient id="wk-kugel">
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
					<stop offset="0.4" stopColor="#FFFFFF" stopOpacity={0.4} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect width={1080} height={1920} fill="url(#wk-garten-himmel)" />
			{/* Palmenhaus am Horizont (stilisiert) */}
			<g transform={`translate(540 ${horizont + 10}) scale(${1 + camZ / 4000})`} opacity={0.9}>
				<path d="M-300 0 Q-300 -150 -150 -170 Q0 -300 150 -170 Q300 -150 300 0 Z" fill={withAlpha(W.cyan, 0.12)} stroke={withAlpha(W.cyan, 0.8)} strokeWidth={3} />
				{[-200, -100, 0, 100, 200].map((x) => (
					<path key={x} d={`M${x} 0 Q${x * 0.8} -170 0 -235`} fill="none" stroke={withAlpha(W.cyan, 0.45)} strokeWidth={1.6} />
				))}
				<path d="M-300 -60 H300" stroke={withAlpha(W.cyan, 0.35)} strokeWidth={1.4} />
				<ellipse cx={0} cy={-110} rx={190} ry={70} fill={withAlpha(W.gruen, 0.12 + 0.06 * Math.sin(t / 10))} />
			</g>
			{/* Boden */}
			<rect x={0} y={horizont} width={1080} height={1920 - horizont} fill="#0B1F22" />
			{(() => {
				const a = P(-130, 0, camZ + 40);
				const b = P(130, 0, camZ + 40);
				const c = P(70, 0, camZ + 2600);
				const d = P(-70, 0, camZ + 2600);
				if (!a || !b || !c || !d) return null;
				return <path d={`M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} L${d.x} ${d.y} Z`} fill="url(#wk-weg)" />;
			})()}
			{/* Spiegelungen auf dem Weg */}
			{objs
				.filter((o) => o.kind === 'bogen')
				.map((o) => {
					const p = P(0, 0, o.z);
					if (!p) return null;
					return <ellipse key={`r${o.seed}`} cx={p.x} cy={p.y + 6 * p.s} rx={130 * p.s} ry={12 * p.s} fill={farbe(o.seed)} opacity={0.18 * fog(p.d)} />;
				})}
			{objs.map((o) => {
				const p = P(o.x, 0, o.z);
				if (!p) return null;
				const fo = fog(p.d);
				if (o.kind === 'baum') {
					const h = 360 + rnd(o.seed, 5) * 160;
					const top = P(o.x, h, o.z);
					if (!top) return null;
					const n = 16;
					return (
						<g key={o.seed} opacity={fo}>
							<line x1={p.x} y1={p.y} x2={top.x} y2={top.y} stroke="#2A2238" strokeWidth={18 * p.s} strokeLinecap="round" />
							{[-1, 1].map((side) => (
								<line key={side} x1={top.x + (p.x - top.x) * 0.3} y1={top.y + (p.y - top.y) * 0.3} x2={top.x + side * 120 * p.s} y2={top.y - 40 * p.s} stroke="#2A2238" strokeWidth={8 * p.s} strokeLinecap="round" />
							))}
							{new Array(n).fill(0).map((_, i) => {
								const yy = (i / n) * h;
								const xx = Math.sin(i * 1.7 + o.seed) * (28 + (yy / h) * 30);
								const q = P(o.x + xx, yy, o.z);
								if (!q) return null;
								const col = farbe(o.seed + i * 0.25);
								return <circle key={i} cx={q.x} cy={q.y} r={Math.max(1.2, 7 * q.s)} fill={col} opacity={0.55 + 0.45 * Math.sin(t / 5 + i + o.seed)} />;
							})}
							<ellipse cx={top.x} cy={top.y + 30 * p.s} rx={140 * p.s} ry={110 * p.s} fill={farbe(o.seed)} opacity={0.08} />
						</g>
					);
				}
				if (o.kind === 'palme') {
					const h = 420;
					const top = P(o.x, h, o.z);
					if (!top) return null;
					return (
						<g key={o.seed} opacity={fo}>
							<path d={`M${p.x - 9 * p.s} ${p.y} Q${(p.x + top.x) / 2 + 20 * p.s} ${(p.y + top.y) / 2} ${top.x} ${top.y} L${top.x + 6 * p.s} ${top.y} Q${(p.x + top.x) / 2 + 30 * p.s} ${(p.y + top.y) / 2} ${p.x + 9 * p.s} ${p.y} Z`} fill="#3A2A2A" />
							{new Array(7).fill(0).map((_, i) => {
								const ang = -160 + i * 23;
								const r = 150 * p.s;
								const ex = top.x + Math.cos((ang * Math.PI) / 180) * r;
								const ey = top.y + Math.sin((ang * Math.PI) / 180) * r * 0.7 + 30 * p.s;
								return <path key={i} d={`M${top.x} ${top.y} Q${(top.x + ex) / 2} ${Math.min(top.y, ey) - 30 * p.s} ${ex} ${ey}`} fill="none" stroke={farbe(o.seed + 1)} strokeWidth={Math.max(1.5, 7 * p.s)} strokeLinecap="round" opacity={0.8} />;
							})}
						</g>
					);
				}
				if (o.kind === 'bogen') {
					const n = 22;
					return (
						<g key={o.seed} opacity={fo}>
							{new Array(n + 1).fill(0).map((_, i) => {
								const ang = Math.PI * (i / n);
								const q = P(-Math.cos(ang) * 170, Math.sin(ang) * 300, o.z);
								if (!q) return null;
								return <circle key={i} cx={q.x} cy={q.y} r={Math.max(1.5, 9 * q.s)} fill={farbe(o.seed + i / n)} opacity={0.6 + 0.4 * Math.sin(t / 4 + i)} />;
							})}
						</g>
					);
				}
				const y = 120 + 90 * Math.sin(t / 30 + o.seed);
				const q = P(o.x, y, o.z);
				if (!q) return null;
				return <circle key={o.seed} cx={q.x} cy={q.y} r={70 * q.s} fill="url(#wk-kugel)" opacity={0.55 * fo} style={{mixBlendMode: 'screen'}} />;
			})}
			{/* Farbschimmer über allem */}
			<rect width={1080} height={1920} fill={farbe(0.5)} opacity={0.05} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Hilfen */

export const fadeIn = (frame: number, at: number, len = 10) => interpolate(frame, [at, at + len], [0, 1], {...clamp, easing: EASE_OUT});

export const useT = () => useCurrentFrame();
