import React from 'react';
import {random} from 'remotion';
import {projectWorld, STADIUM, type WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FARBE} from '../data/fakten';

/**
 * #38 „Was geht am Wochenende in Frankfurt?“ – folgenspezifische Illustrationen (alle stilisiert, im Bild als ILLUSTRATION gekennzeichnet):
 * Wochenend-Kalenderfenster, warmes Konzertlicht im Stadion (Bühne, Lichtkegel, Lichtpunkte – keine Personen, keine Besucherzahl),
 * Uhr 16 → 18 Uhr, Tribünenschnitt Ober-/Unterrang, 3D-Ticket mit Kombiticket-Rückseite, Industriefassade, Clubhalle mit zwei Bühnen,
 * Freikarte und Radiowellen. Keine Logos, keine echten Künstler, keine Originalaufnahmen.
 */

type V3 = [number, number, number];
const F = FARBE;

/* ------------------------------------------------------------------ Kalenderfenster SA/SO */

export type WeekendMotiv = 'stadion' | 'buehne';

export const MiniWeekend: React.FC<{kind: WeekendMotiv; t: number}> = ({kind, t}) => {
	const glow = 0.6 + 0.4 * Math.sin(t / 9);
	if (kind === 'stadion') {
		return (
			<svg viewBox="0 0 240 140" width="100%" height="100%">
				<defs>
					<radialGradient id="mw-st" cx="0.5" cy="0.45" r="0.6">
						<stop offset="0" stopColor={F.goldHell} stopOpacity={0.55 * glow} />
						<stop offset="1" stopColor={F.bordeaux} stopOpacity={0} />
					</radialGradient>
				</defs>
				<rect width={240} height={140} fill="url(#mw-st)" />
				{/* Lichtkegel */}
				{[-1, 1].map((s) => (
					<path key={s} d={`M${120 + s * 70} 8 L${120 + s * 18} 92 L${120 + s * 52} 96 Z`} fill={F.goldHell} opacity={0.16 + 0.1 * glow} />
				))}
				{/* Schüssel */}
				<ellipse cx={120} cy={92} rx={104} ry={36} fill="#3A1E2E" />
				<ellipse cx={120} cy={86} rx={96} ry={30} fill="#5B2A3C" />
				<ellipse cx={120} cy={88} rx={64} ry={18} fill="#1F5A3E" />
				<ellipse cx={120} cy={70} rx={110} ry={30} fill="none" stroke={withAlpha('#FFFFFF', 0.75)} strokeWidth={5} />
				{/* Bühne + Lichterpunkte */}
				<rect x={100} y={78} width={40} height={10} rx={2} fill={F.gold} />
				{new Array(26).fill(0).map((_, i) => (
					<circle key={i} cx={40 + random(`mws-x${i}`) * 160} cy={84 + random(`mws-y${i}`) * 18} r={1.6} fill={F.goldHell} opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 7 + i))} />
				))}
				<path d="M0 132 H240 V140 H0 Z" fill="#132056" />
			</svg>
		);
	}
	return (
		<svg viewBox="0 0 240 140" width="100%" height="100%">
			<rect width={240} height={140} fill="#0B0A2A" />
			{/* Lichtkegel Cyan/Violett */}
			<path d={`M60 0 L${70 + 18 * Math.sin(t / 14)} 96 L${110 + 18 * Math.sin(t / 14)} 96 Z`} fill={F.cyan} opacity={0.22 + 0.12 * glow} />
			<path d={`M180 0 L${130 - 18 * Math.sin(t / 16)} 96 L${170 - 18 * Math.sin(t / 16)} 96 Z`} fill={F.violett} opacity={0.26 + 0.12 * glow} />
			{/* Bühne mit Boxen */}
			<rect x={36} y={92} width={168} height={14} fill="#241A55" />
			<rect x={36} y={88} width={168} height={5} fill={F.cyan} opacity={0.9} />
			<rect x={44} y={62} width={18} height={28} rx={2} fill="#1A1440" stroke={withAlpha(F.violett, 0.8)} strokeWidth={1.4} />
			<rect x={178} y={62} width={18} height={28} rx={2} fill="#1A1440" stroke={withAlpha(F.violett, 0.8)} strokeWidth={1.4} />
			<path d="M120 62 V88 M112 88 H128" stroke="#FFFFFF" strokeWidth={2} />
			<circle cx={120} cy={60} r={3.5} fill="#FFFFFF" />
			{/* Publikum als Silhouetten */}
			{new Array(13).fill(0).map((_, i) => (
				<circle key={i} cx={14 + i * 17.5} cy={124 + (i % 2) * 4} r={8} fill="#05051A" />
			))}
			<path d="M0 128 H240 V140 H0 Z" fill="#05051A" />
		</svg>
	);
};

export const WEEKEND_KARTE = {w: 330, h: 440} as const;

/** 3D-Kalenderfenster: Tag + Datum oben, Mini-Motiv, Titel, Ort, Uhrzeit; optional Plakette (z. B. „EINTRITT FREI“). */
export const WochenendKarte: React.FC<{
	tag: string;
	datum: string;
	titel: string;
	ort: string;
	zeit: string;
	motiv: WeekendMotiv;
	color: string;
	t: number;
	rotX?: number;
	rotY?: number;
	lit?: number;
	badge?: string;
	badgeOn?: number;
	check?: number;
}> = ({tag, datum, titel, ort, zeit, motiv, color, t, rotX = 8, rotY = 0, lit = 0, badge, badgeOn = 0, check = 0}) => {
	const {w, h} = WEEKEND_KARTE;
	return (
		<div style={{width: w, height: h, perspective: 1300}}>
			<div
				style={{
					position: 'relative',
					width: w,
					height: h,
					transformStyle: 'preserve-3d',
					rotate: `x ${rotX}deg`,
					transform: `rotateY(${rotY}deg)`,
					borderRadius: 26,
					background: 'linear-gradient(180deg, #FFFDF6 0%, #F1EBDD 100%)',
					boxShadow: `0 30px 60px rgba(0,0,0,0.55), 0 0 ${30 + 50 * lit}px ${withAlpha(color, 0.25 + 0.5 * lit)}`,
					border: `4px solid ${withAlpha(color, 0.55 + 0.45 * lit)}`,
					overflow: 'hidden',
				}}
			>
				<div style={{height: 112, paddingTop: 6, background: `linear-gradient(135deg, ${color} 0%, ${withAlpha(color, 0.75)} 100%)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: '#140A22'}}>{tag}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: '#140A22'}}>{datum}</span>
				</div>
				{[0.12, 0.88].map((x) => (
					<div key={x} style={{position: 'absolute', top: -10, left: `${x * 100}%`, width: 16, height: 30, marginLeft: -8, borderRadius: 8, background: 'linear-gradient(#C9CEDC, #6B7388)', boxShadow: '0 3px 6px rgba(0,0,0,0.4)'}} />
				))}
				<div style={{margin: '12px 16px 0', height: 140, borderRadius: 16, overflow: 'hidden', background: '#0B0F2E'}}>
					<MiniWeekend kind={motiv} t={t} />
				</div>
				<div style={{padding: '12px 18px 0', display: 'flex', flexDirection: 'column', gap: 4}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.04, color: '#140A22'}}>{titel}</span>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, color: '#4A4560'}}>{ort}</span>
					<span style={{marginTop: 4, alignSelf: 'flex-start', padding: '3px 12px', borderRadius: 10, background: '#140A22', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color}}>{zeit}</span>
				</div>
				{check > 0 ? (
					<div style={{position: 'absolute', right: 16, top: 132, width: 48, height: 48, borderRadius: 24, background: '#3DDC84', border: '3px solid #FFFFFF', opacity: check, scale: String(0.5 + 0.5 * check), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(0,0,0,0.4)'}}>
						<svg width={28} height={28} viewBox="0 0 24 24">
							<path d="M4 12.5 L10 18 L20 6" fill="none" stroke="#FFFFFF" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</div>
				) : null}
			</div>
			{badge && badgeOn > 0 ? (
				<div
					style={{
						position: 'absolute',
						left: '50%',
						top: h - 6,
						translate: '-50% 0',
						opacity: Math.min(1, badgeOn * 1.6),
						scale: String(0.4 + 0.6 * badgeOn),
						rotate: `${-6 + 4 * (1 - badgeOn)}deg`,
						padding: '10px 20px',
						borderRadius: 16,
						background: `linear-gradient(135deg, ${F.cyan}, ${F.violett})`,
						border: '3px solid #FFFFFF',
						boxShadow: `0 14px 30px rgba(0,0,0,0.5), 0 0 30px ${withAlpha(F.cyan, 0.6)}`,
						fontFamily: FONTS.heading,
						fontWeight: 900,
						fontSize: 30,
						letterSpacing: 1.5,
						color: '#07061C',
						whiteSpace: 'nowrap',
					}}
				>
					{badge}
				</div>
			) : null}
		</div>
	);
};

/* ------------------------------------------------------------------ Konzertlicht im Stadion (Overlay über Waldstadion interior) */

const proj = (c: WorldCam, p: V3) => projectWorld(c, p);
const polyD = (c: WorldCam, pts: V3[]) => {
	const q = pts.map((p) => proj(c, p));
	if (q.some((p) => !p)) return null;
	return q.map((p) => `${p!.x.toFixed(1)},${p!.y.toFixed(1)}`).join(' ');
};

/** Bühne an der Gegengeraden (Welt: Spielfeldrand z ≈ +30), Lichtkegel, Lichterpunkte auf den Rängen, optional 500 Musiker-Punkte. */
export const StadionKonzert: React.FC<{cam: WorldCam; t: number; warm?: number; musiker?: number; musikerOn?: number}> = ({cam, t, warm = 1, musiker = 0, musikerOn = 0}) => {
	const S = STADIUM;
	const stage = {x0: -24, x1: 24, z0: 24, z1: 36, deck: 3, top: 18};
	const deck = polyD(cam, [[stage.x0, stage.deck, stage.z0], [stage.x1, stage.deck, stage.z0], [stage.x1, stage.deck, stage.z1], [stage.x0, stage.deck, stage.z1]]);
	const front = polyD(cam, [[stage.x0, 0, stage.z0], [stage.x1, 0, stage.z0], [stage.x1, stage.deck, stage.z0], [stage.x0, stage.deck, stage.z0]]);
	const wall = polyD(cam, [[stage.x0, stage.deck, stage.z1], [stage.x1, stage.deck, stage.z1], [stage.x1, stage.top, stage.z1], [stage.x0, stage.top, stage.z1]]);
	const screen = polyD(cam, [[-14, 6, stage.z1 - 0.3], [14, 6, stage.z1 - 0.3], [14, 15, stage.z1 - 0.3], [-14, 15, stage.z1 - 0.3]]);
	const truss = polyD(cam, [[stage.x0 - 2, stage.top, stage.z0 - 1], [stage.x1 + 2, stage.top, stage.z0 - 1], [stage.x1 + 2, stage.top + 1.4, stage.z0 - 1], [stage.x0 - 2, stage.top + 1.4, stage.z0 - 1]]);
	// Lichtkegel vom Bühnendach auf das Feld
	const cones = [-18, -9, 0, 9, 18].map((x, i) => {
		const sway = Math.sin(t / 22 + i * 1.7) * 7;
		const top = proj(cam, [x, stage.top, stage.z0 - 1]);
		const l = proj(cam, [x + sway - 6, 0.2, 6]);
		const r = proj(cam, [x + sway + 6, 0.2, 6]);
		if (!top || !l || !r) return null;
		return {d: `M${top.x} ${top.y} L${l.x} ${l.y} L${r.x} ${r.y} Z`, c: i % 2 ? F.bordeaux : F.goldHell, o: 0.1 + 0.06 * Math.sin(t / 10 + i)};
	});
	// Lichterpunkte auf den Rängen (warmes Funkeln, keine Personen/Besucherzahl)
	const dots: {x: number; y: number; r: number; o: number}[] = [];
	for (let i = 0; i < 520; i++) {
		const th = random(`sk-th${i}`) * Math.PI * 2;
		const u = random(`sk-u${i}`);
		const a = S.bowlIn.a + (S.bowlOut.a - S.bowlIn.a) * u;
		const b = S.bowlIn.b + (S.bowlOut.b - S.bowlIn.b) * u;
		const y = S.bowlIn.y + (S.bowlOut.y - S.bowlIn.y) * u;
		const p = proj(cam, [a * Math.cos(th), y + 0.8, b * Math.sin(th)]);
		if (!p || p.depth < 30) continue;
		dots.push({x: p.x, y: p.y, r: Math.max(0.8, Math.min(3.2, p.scale * 0.45)), o: 0.25 + 0.75 * Math.abs(Math.sin(t / 9 + i * 0.7))});
	}
	// 500 Musiker-Punkte vor der Bühne (symbolisch: 1 Punkt = 1 Musiker), erscheinen reihenweise
	const band: {x: number; y: number; r: number; o: number}[] = [];
	if (musiker > 0) {
		const cols = 25;
		const rows = Math.ceil(musiker / cols);
		for (let i = 0; i < musiker; i++) {
			const row = Math.floor(i / cols);
			const col = i % cols;
			const on = Math.max(0, Math.min(1, musikerOn * rows - row));
			if (on <= 0) continue;
			const p = proj(cam, [-30 + col * 2.5 + (row % 2) * 1.2, 0.6, 22 - row * 1.25]);
			if (!p) continue;
			band.push({x: p.x, y: p.y, r: Math.max(1.8, Math.min(4.2, p.scale * 0.6)), o: on});
		}
	}
	const glow = proj(cam, [0, 10, stage.z1]);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<radialGradient id="sk-glow" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor={F.goldHell} stopOpacity={0.55 * warm} />
					<stop offset="0.5" stopColor={F.bordeaux} stopOpacity={0.22 * warm} />
					<stop offset="1" stopColor={F.bordeaux} stopOpacity={0} />
				</radialGradient>
				<linearGradient id="sk-screen" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor={F.gold} />
					<stop offset="0.55" stopColor={F.bordeaux} />
					<stop offset="1" stopColor="#4A1530" />
				</linearGradient>
			</defs>
			{glow ? <ellipse cx={glow.x} cy={glow.y} rx={glow.scale * 90} ry={glow.scale * 50} fill="url(#sk-glow)" /> : null}
			{dots.map((d, i) => (
				<circle key={i} cx={d.x} cy={d.y} r={d.r} fill={i % 5 ? F.goldHell : '#FFFFFF'} opacity={d.o * 0.85 * warm} />
			))}
			{cones.map((k, i) => (k ? <path key={i} d={k.d} fill={k.c} opacity={k.o * warm} /> : null))}
			{wall ? <polygon points={wall} fill="#1A0E1E" stroke={withAlpha(F.gold, 0.6)} strokeWidth={1.5} /> : null}
			{screen ? <polygon points={screen} fill="url(#sk-screen)" opacity={0.85 + 0.15 * Math.sin(t / 12)} /> : null}
			{front ? <polygon points={front} fill="#2A1424" /> : null}
			{deck ? <polygon points={deck} fill={F.gold} opacity={0.9} /> : null}
			{truss ? <polygon points={truss} fill="#C9B07A" /> : null}
			{band.map((d, i) => (
				<circle key={`b${i}`} cx={d.x} cy={d.y} r={d.r} fill={F.goldHell} opacity={d.o} />
			))}
		</svg>
	);
};

/* ------------------------------------------------------------------ Uhr 16 → 18 Uhr */

/** Analoguhr: Zeiger zeigt `time` (Stunden, z. B. 16.5), goldener Bogen von `from` bis `arcTo`; Marken für Einlass/Beginn. */
export const ZeitUhr: React.FC<{size: number; time: number; from: number; arcTo: number; marks: {h: number; label: string; on: number}[]; color: string}> = ({size, time, from, arcTo, marks, color}) => {
	const r = size / 2;
	const R = r - 14;
	const ang = (h: number) => ((h % 12) / 12) * Math.PI * 2;
	const pt = (h: number, rr: number) => ({x: r + rr * Math.sin(ang(h)), y: r - rr * Math.cos(ang(h))});
	const a0 = pt(from, R * 0.84);
	const a1 = pt(arcTo, R * 0.84);
	const large = ((arcTo - from) % 12) / 12 > 0.5 ? 1 : 0;
	const hour = pt(time, R * 0.5);
	const minute = {x: r + R * 0.74 * Math.sin((time % 1) * Math.PI * 2), y: r - R * 0.74 * Math.cos((time % 1) * Math.PI * 2)};
	return (
		<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{overflow: 'visible'}}>
			<defs>
				<radialGradient id="wz-face" cx="0.5" cy="0.4" r="0.7">
					<stop offset="0" stopColor="#3A1A2E" />
					<stop offset="1" stopColor="#120716" />
				</radialGradient>
			</defs>
			<circle cx={r} cy={r} r={R + 10} fill="#0A0412" stroke={withAlpha(color, 0.85)} strokeWidth={5} />
			<circle cx={r} cy={r} r={R} fill="url(#wz-face)" />
			{new Array(12).fill(0).map((_, i) => {
				const p0 = pt(i, R * 0.9);
				const p1 = pt(i, R * (i % 3 === 0 ? 0.76 : 0.82));
				return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={withAlpha('#FFFFFF', 0.7)} strokeWidth={i % 3 === 0 ? 5 : 2.5} strokeLinecap="round" />;
			})}
			{arcTo > from ? <path d={`M${a0.x} ${a0.y} A ${R * 0.84} ${R * 0.84} 0 ${large} 1 ${a1.x} ${a1.y}`} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" opacity={0.95} /> : null}
			{marks.map((m) => {
				const p = pt(m.h, R * 0.84);
				return <circle key={m.label} cx={p.x} cy={p.y} r={14 * m.on} fill="#FFFFFF" stroke={color} strokeWidth={5} />;
			})}
			<line x1={r} y1={r} x2={hour.x} y2={hour.y} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
			<line x1={r} y1={r} x2={minute.x} y2={minute.y} stroke={F.goldHell} strokeWidth={6} strokeLinecap="round" />
			<circle cx={r} cy={r} r={12} fill={color} stroke="#FFFFFF" strokeWidth={3} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Tribünenschnitt Ober-/Unterrang */

/** Seitlicher Schnitt einer Stadiontribüne (stilisiert): Spielfeld links, Unterrang, Umlauf, Oberrang, Dach. `hiOber`/`hiUnter` 0–1. */
export const TribuenenSchnitt: React.FC<{w: number; hiOber: number; hiUnter: number; t: number}> = ({w, hiOber, hiUnter, t}) => {
	const h = w * 0.62;
	const s = w / 900;
	const rows = (x0: number, y0: number, x1: number, y1: number, n: number, color: string, hi: number, key: string) =>
		new Array(n).fill(0).map((_, i) => {
			const k = i / (n - 1);
			const x = x0 + (x1 - x0) * k;
			const y = y0 + (y1 - y0) * k;
			return (
				<g key={`${key}${i}`}>
					<rect x={x * s} y={(y - 10) * s} width={30 * s} height={10 * s} rx={2 * s} fill={hi > 0.05 ? color : '#3A3550'} opacity={0.55 + 0.45 * hi} />
					{hi > 0.05 ? <circle cx={(x + 15) * s} cy={(y - 16) * s} r={2.6 * s} fill={F.goldHell} opacity={hi * (0.4 + 0.6 * Math.abs(Math.sin(t / 8 + i)))} /> : null}
				</g>
			);
		});
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
			<defs>
				<linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1A0C24" />
					<stop offset="1" stopColor="#3A1630" />
				</linearGradient>
			</defs>
			<rect width={w} height={h} rx={22 * s} fill="url(#ts-sky)" />
			{/* Spielfeld */}
			<path d={`M0 ${500 * s} H${300 * s} V${558 * s} H0 Z`} fill="#1F5A3E" />
			{/* Unterrang */}
			<path d={`M${300 * s} ${500 * s} L${560 * s} ${360 * s} L${560 * s} ${558 * s} L${300 * s} ${558 * s} Z`} fill={hiUnter > 0.05 ? withAlpha(F.bordeaux, 0.6) : '#2A2540'} />
			{rows(310, 492, 530, 372, 9, F.bordeaux, hiUnter, 'u')}
			{/* Umlauf */}
			<rect x={560 * s} y={330 * s} width={60 * s} height={228 * s} fill="#1E1A30" />
			{/* Oberrang */}
			<path d={`M${560 * s} ${330 * s} L${860 * s} ${150 * s} L${860 * s} ${558 * s} L${620 * s} ${558 * s} L${620 * s} ${330 * s} Z`} fill={hiOber > 0.05 ? withAlpha(F.gold, 0.45) : '#2A2540'} />
			{rows(590, 322, 830, 178, 10, F.gold, hiOber, 'o')}
			{/* Dach */}
			<path d={`M${880 * s} ${90 * s} L${420 * s} ${150 * s} L${426 * s} ${166 * s} L${880 * s} ${112 * s} Z`} fill="#E8ECF6" opacity={0.9} />
			{/* Beschriftungen */}
			<text x={735 * s} y={500 * s} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={36 * s} fill={hiOber > 0.05 ? '#140A22' : withAlpha('#FFFFFF', 0.6)}>
				OBERRANG
			</text>
			<text x={470 * s} y={520 * s} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={32 * s} fill={withAlpha('#FFFFFF', 0.65 + 0.35 * hiUnter)}>
				UNTERRANG
			</text>
			<text x={150 * s} y={540 * s} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={24 * s} fill={withAlpha('#FFFFFF', 0.7)}>
				INNENRAUM
			</text>
		</svg>
	);
};

/* ------------------------------------------------------------------ 3D-Ticket (Vorderseite Veranstaltung, Rückseite Kombiticket) */

export const TICKET = {w: 720, h: 300} as const;

const TicketFace: React.FC<{children: React.ReactNode; bg: string; border: string; back?: boolean}> = ({children, bg, border, back}) => (
	<div
		style={{
			position: 'absolute',
			inset: 0,
			borderRadius: 26,
			background: bg,
			border: `4px solid ${border}`,
			backfaceVisibility: 'hidden',
			transform: back ? 'rotateY(180deg)' : undefined,
			boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
			overflow: 'hidden',
		}}
	>
		{/* Abreißkante */}
		<div style={{position: 'absolute', left: TICKET.w * 0.7, top: 0, bottom: 0, borderLeft: `4px dashed ${withAlpha('#000000', 0.25)}`}} />
		{children}
	</div>
);

/** Symbolisches Ticket (kein echtes Ticketdesign). `flip` 0–1 dreht auf die Kombiticket-Rückseite, `aktiv` 0–1 schaltet den Schalter um. */
export const TicketKombi: React.FC<{flip: number; aktiv: number; rotX?: number; t: number}> = ({flip, aktiv, rotX = 10, t}) => {
	const shine = 0.5 + 0.5 * Math.sin(t / 14);
	return (
		<div style={{width: TICKET.w, height: TICKET.h, perspective: 1600}}>
			<div style={{position: 'relative', width: TICKET.w, height: TICKET.h, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${flip * 180}deg)`}}>
				<TicketFace bg={`linear-gradient(120deg, ${F.creme} 0%, #F6E2B8 ${60 + 10 * shine}%, ${F.gold} 100%)`} border={F.gold}>
					<div style={{position: 'absolute', left: 32, top: 26, display: 'flex', flexDirection: 'column', gap: 6}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: F.bordeaux}}>SAMSTAG · 19.12.2026</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1, color: '#2A0A18'}}>HR3</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, lineHeight: 1, color: '#2A0A18'}}>WEIHNACHTSSINGEN</span>
						<span style={{marginTop: 10, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: '#5A3A40'}}>Deutsche Bank Park · Einlass 16 Uhr</span>
					</div>
					<div style={{position: 'absolute', left: TICKET.w * 0.7 + 18, right: 18, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 6}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: F.bordeaux}}>BEGINN</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, color: '#2A0A18'}}>18:00</span>
					</div>
				</TicketFace>
				<TicketFace back bg="linear-gradient(120deg, #0E1B4A 0%, #13306E 70%, #1B4A9A 100%)" border={F.cyan}>
					<div style={{position: 'absolute', left: 32, top: 28, display: 'flex', flexDirection: 'column', gap: 8}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: F.cyan}}>IM TICKET I. D. R. ENTHALTEN</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, lineHeight: 1, color: '#FFFFFF'}}>RMV-KOMBITICKET</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: withAlpha('#FFFFFF', 0.85)}}>Bus & Bahn zur Veranstaltung</span>
						<div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 16}}>
							<div style={{width: 96, height: 50, borderRadius: 25, background: aktiv > 0.5 ? '#3DDC84' : '#4A5478', position: 'relative', boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.4)'}}>
								<div style={{position: 'absolute', top: 5, left: 5 + aktiv * 46, width: 40, height: 40, borderRadius: 20, background: '#FFFFFF', boxShadow: '0 3px 8px rgba(0,0,0,0.4)'}} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: aktiv > 0.5 ? '#3DDC84' : '#FFFFFF'}}>{aktiv > 0.5 ? 'AKTIVIERT' : 'VOR DER FAHRT AKTIVIEREN'}</span>
						</div>
					</div>
					<div style={{position: 'absolute', left: TICKET.w * 0.7 + 18, right: 18, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 10}}>
						<svg width={110} height={110} viewBox="0 0 48 48">
							<rect x={9} y={6} width={30} height={30} rx={6} fill="none" stroke="#FFFFFF" strokeWidth={2.6} />
							<rect x={13} y={10} width={22} height={11} rx={2} fill={withAlpha(F.cyan, 0.5)} />
							<circle cx={16} cy={29} r={2.4} fill="#FFFFFF" />
							<circle cx={32} cy={29} r={2.4} fill="#FFFFFF" />
							<path d="M14 36 L10 43 M34 36 L38 43" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" />
						</svg>
					</div>
				</TicketFace>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Industriefassade (Milchsackgelände, stilisiert) */

/** Backstein-Industriehalle mit Sheddach, Schornstein und Neonkanten (Cyan/Violett) – keine Nachbildung, keine Beschriftung am Gebäude. */
export const IndustrieFassade: React.FC<{w: number; t: number; neon: number; tor?: number}> = ({w, t, neon, tor = 0}) => {
	const s = w / 1000;
	const h = 620 * s;
	const flick = 0.85 + 0.15 * Math.sin(t / 3.3) * Math.sin(t / 5.1);
	const n = neon * flick;
	const sheds = new Array(6).fill(0).map((_, i) => 90 + i * 120);
	return (
		<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{overflow: 'visible'}}>
			<defs>
				<pattern id="if-brick" width={36 * s} height={18 * s} patternUnits="userSpaceOnUse">
					<rect width={36 * s} height={18 * s} fill="#6A2E2A" />
					<path d={`M0 ${9 * s} H${36 * s} M${18 * s} 0 V${9 * s} M0 ${9 * s} V${18 * s} M${36 * s} ${9 * s} V${18 * s}`} stroke="#4A1E1C" strokeWidth={1.6 * s} />
				</pattern>
				<filter id="if-neon" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation={6 * s} />
				</filter>
			</defs>
			{/* Schornstein */}
			<rect x={850 * s} y={20 * s} width={54 * s} height={300 * s} fill="url(#if-brick)" />
			<rect x={844 * s} y={14 * s} width={66 * s} height={16 * s} fill="#3A1614" />
			{/* Halle mit Sheddach */}
			<path d={`M60 ${h} V${250 * s} ${sheds.map((x) => `L${(x - 30) * s} ${250 * s} L${(x + 60) * s} ${170 * s} L${(x + 60) * s} ${250 * s}`).join(' ')} L${940 * s} ${250 * s} V${h} Z`} fill="url(#if-brick)" />
			{sheds.map((x) => (
				<path key={x} d={`M${(x + 4) * s} ${246 * s} L${(x + 56) * s} ${200 * s} L${(x + 56) * s} ${246 * s} Z`} fill={F.violett} opacity={0.25 + 0.5 * n} />
			))}
			{/* Fensterreihe */}
			{new Array(7).fill(0).map((_, i) => (
				<g key={i}>
					<rect x={(100 + i * 118) * s} y={300 * s} width={70 * s} height={120 * s} rx={30 * s} fill="#0A0B28" />
					<rect x={(106 + i * 118) * s} y={306 * s} width={58 * s} height={108 * s} rx={26 * s} fill={i % 2 ? F.cyan : F.violett} opacity={0.18 + 0.5 * n * (0.6 + 0.4 * Math.sin(t / 7 + i))} />
				</g>
			))}
			{/* Tor */}
			<rect x={420 * s} y={460 * s} width={160 * s} height={h - 460 * s} fill="#0A0B28" />
			<rect x={420 * s} y={460 * s} width={160 * s} height={h - 460 * s} fill={F.goldHell} opacity={0.15 + 0.55 * tor} />
			{/* Neonkanten */}
			<g filter="url(#if-neon)" opacity={0.9 * n}>
				<path d={`M60 ${250 * s} H${940 * s}`} stroke={F.cyan} strokeWidth={10 * s} />
				<rect x={420 * s} y={460 * s} width={160 * s} height={h - 460 * s} fill="none" stroke={F.violett} strokeWidth={10 * s} />
			</g>
			<path d={`M60 ${250 * s} H${940 * s}`} stroke={withAlpha('#FFFFFF', 0.9 * n)} strokeWidth={3 * s} />
			<rect x={420 * s} y={460 * s} width={160 * s} height={h - 460 * s} fill="none" stroke={withAlpha('#FFFFFF', 0.85 * n)} strokeWidth={3 * s} />
		</svg>
	);
};

/* ------------------------------------------------------------------ Clubhalle mit zwei Bühnen */

/** Industriehalle von innen (Perspektive): Stahlträger, Backsteinwände, links/rechts je eine Bühne mit Lichtkegeln, Silhouetten im Vordergrund. */
export const ClubHalle: React.FC<{t: number; b1: number; b2: number; push?: number}> = ({t, b1, b2, push = 0}) => {
	const vx = 540;
	const stage = (side: -1 | 1, on: number, color: string, label: string) => {
		const cx = vx + side * 250;
		const sway = Math.sin(t / 15 + side) * 40;
		return (
			<g opacity={0.35 + 0.65 * on}>
				{/* Lichtkegel */}
				{[-1, 0, 1].map((k) => (
					<path key={k} d={`M${cx + k * 60} 470 L${cx + k * 90 + sway - 70} 1120 L${cx + k * 90 + sway + 70} 1120 Z`} fill={k === 0 ? '#FFFFFF' : color} opacity={(k === 0 ? 0.07 : 0.16) * on} />
				))}
				{/* Bühne */}
				<path d={`M${cx - 190} 960 L${cx + 190} 960 L${cx + 210} 1000 L${cx - 210} 1000 Z`} fill="#1A1440" />
				<rect x={cx - 190} y={954} width={380} height={8} fill={color} opacity={0.6 + 0.4 * on} />
				<rect x={cx - 170} y={700} width={340} height={254} fill="#0D0A26" stroke={withAlpha(color, 0.8)} strokeWidth={4} />
				{/* Boxen, Mikro, Schlagzeug (ohne Personen) */}
				<rect x={cx - 160} y={860} width={50} height={94} rx={6} fill="#141032" stroke={withAlpha(color, 0.6)} strokeWidth={2} />
				<rect x={cx + 110} y={860} width={50} height={94} rx={6} fill="#141032" stroke={withAlpha(color, 0.6)} strokeWidth={2} />
				<circle cx={cx - 135} cy={890} r={14} fill="none" stroke={withAlpha(color, 0.7)} strokeWidth={3} />
				<circle cx={cx + 135} cy={890} r={14} fill="none" stroke={withAlpha(color, 0.7)} strokeWidth={3} />
				<path d={`M${cx} 870 V954 M${cx - 16} 954 H${cx + 16}`} stroke="#FFFFFF" strokeWidth={4} />
				<circle cx={cx} cy={866} r={7} fill="#FFFFFF" />
				<ellipse cx={cx - 50} cy={930} rx={30} ry={12} fill="none" stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={3} />
				<ellipse cx={cx + 50} cy={926} rx={24} ry={10} fill="none" stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={3} />
				{/* Lichtreihe */}
				{new Array(6).fill(0).map((_, i) => (
					<circle key={i} cx={cx - 150 + i * 60} cy={716} r={9} fill={i % 2 ? color : '#FFFFFF'} opacity={on * (0.5 + 0.5 * Math.abs(Math.sin(t / 5 + i + side)))} />
				))}
				<text x={cx} y={760} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={40} letterSpacing={3} fill={color} opacity={0.4 + 0.6 * on}>
					{label}
				</text>
			</g>
		);
	};
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, scale: String(1 + 0.06 * push), transformOrigin: '50% 45%'}}>
			<defs>
				<pattern id="ch-brick" width={44} height={22} patternUnits="userSpaceOnUse">
					<rect width={44} height={22} fill="#3A1A2A" />
					<path d="M0 11 H44 M22 0 V11 M0 11 V22 M44 11 V22" stroke="#24101C" strokeWidth={2} />
				</pattern>
				<radialGradient id="ch-haze" cx="0.5" cy="0.5" r="0.6">
					<stop offset="0" stopColor={F.violett} stopOpacity={0.35} />
					<stop offset="1" stopColor="#05051A" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect width={1080} height={1920} fill="#07061C" />
			{/* Wände in Perspektive */}
			<path d={`M0 200 L${vx - 380} 560 L${vx - 380} 1000 L0 1300 Z`} fill="url(#ch-brick)" opacity={0.85} />
			<path d={`M1080 200 L${vx + 380} 560 L${vx + 380} 1000 L1080 1300 Z`} fill="url(#ch-brick)" opacity={0.85} />
			<rect x={vx - 380} y={560} width={760} height={440} fill="#120C2C" />
			{/* Stahlträger */}
			{[0, 1, 2, 3, 4].map((i) => {
				const k = i / 4;
				const y = 200 + (560 - 200) * k;
				const xl = 0 + (vx - 380) * k;
				const xr = 1080 - (1080 - vx - 380) * k;
				return <path key={i} d={`M${xl} ${y} L${xr} ${y} M${xl} ${y} L${(xl + xr) / 2} ${y - 60 * (1 - k)} L${xr} ${y}`} stroke={withAlpha('#9AA6CC', 0.5 - 0.3 * k)} strokeWidth={10 - 6 * k} fill="none" />;
			})}
			{/* Boden */}
			<path d={`M0 1300 L${vx - 380} 1000 L${vx + 380} 1000 L1080 1300 L1080 1920 L0 1920 Z`} fill="#0B0920" />
			<rect width={1080} height={1920} fill="url(#ch-haze)" opacity={0.6 + 0.4 * Math.max(b1, b2)} />
			{stage(-1, b1, F.cyan, 'BÜHNE 1')}
			{stage(1, b2, F.violett, 'BÜHNE 2')}
			{/* Silhouetten im Vordergrund (anonym, stilisiert) */}
			{new Array(16).fill(0).map((_, i) => {
				const x = -20 + i * 72 + (i % 3) * 8;
				const y = 1150 + (i % 2) * 26 + Math.sin(t / 8 + i) * 4;
				return (
					<g key={i} fill="#030312">
						<circle cx={x} cy={y} r={30} />
						<rect x={x - 46} y={y + 24} width={92} height={160} rx={40} />
					</g>
				);
			})}
		</svg>
	);
};

/* ------------------------------------------------------------------ Freikarte */

/** Ticket aus der Tiefe: dreht sich, Preis „0,00 €“ wird zu „EINTRITT FREI“ (`frei` 0–1). */
export const FreiTicket: React.FC<{z: number; rotY: number; frei: number; t: number}> = ({z, rotY, frei, t}) => {
	const shine = 0.5 + 0.5 * Math.sin(t / 10);
	return (
		<div style={{width: 760, height: 340, perspective: 1400}}>
			<div
				style={{
					position: 'relative',
					width: 760,
					height: 340,
					transformStyle: 'preserve-3d',
					transform: `translateZ(${z}px) rotateX(10deg) rotateY(${rotY}deg)`,
					borderRadius: 30,
					background: `linear-gradient(120deg, #120C3A 0%, #2B1C66 ${55 + 10 * shine}%, #3D7BFF 100%)`,
					border: `5px solid ${F.cyan}`,
					boxShadow: `0 40px 80px rgba(0,0,0,0.6), 0 0 60px ${withAlpha(F.cyan, 0.35 + 0.3 * frei)}`,
					overflow: 'hidden',
				}}
			>
				<div style={{position: 'absolute', left: 580, top: 0, bottom: 0, borderLeft: `4px dashed ${withAlpha('#FFFFFF', 0.3)}`}} />
				<div style={{position: 'absolute', left: 36, top: 30, display: 'flex', flexDirection: 'column', gap: 4}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: F.cyan}}>SONNTAG · 20.12.2026</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: '#FFFFFF'}}>LANDUNGSBRÜCKEN</span>
				</div>
				<div style={{position: 'absolute', left: 36, top: 120, height: 150, display: 'flex', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 112, lineHeight: 1, color: '#FFFFFF', opacity: 1 - frei, translate: `0 ${-40 * frei}px`, position: 'absolute', whiteSpace: 'nowrap'}}>0,00 €</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 76, lineHeight: 0.98, color: F.cyan, opacity: frei, translate: `0 ${40 * (1 - frei)}px`, position: 'absolute', whiteSpace: 'nowrap', textShadow: `0 0 30px ${withAlpha(F.cyan, 0.6)}`}}>
						EINTRITT
						<br />
						FREI
					</span>
				</div>
				<div style={{position: 'absolute', left: 596, right: 16, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: F.violett}}>BÜHNE</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, color: '#FFFFFF'}}>19:30</span>
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ Radiowellen */

/** Konzentrische Funkwellen aus einem Punkt (Sendeort), Wellen laufen nach außen; `on` 0–1. */
export const FunkWellen: React.FC<{x: number; y: number; t: number; on: number; color?: string; n?: number; max?: number}> = ({x, y, t, on, color = F.cyan, n = 5, max = 520}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{new Array(n).fill(0).map((_, i) => {
			const k = ((t / 40 + i / n) % 1 + 1) % 1;
			return <ellipse key={i} cx={x} cy={y} rx={30 + k * max} ry={(30 + k * max) * 0.42} fill="none" stroke={i % 2 ? F.violett : color} strokeWidth={6 - 4 * k} opacity={on * (1 - k) * 0.85} />;
		})}
		<circle cx={x} cy={y} r={14 * on} fill="#FFFFFF" />
		<circle cx={x} cy={y} r={30 * on} fill="none" stroke={color} strokeWidth={4} opacity={on} />
	</svg>
);

/** Radio-Empfänger mit Frequenzskala (stilisiert, keine Marke): Zeiger fährt auf `freq` (MHz). */
export const RadioGeraet: React.FC<{w: number; freq: number; t: number; live: number}> = ({w, freq, t, live}) => {
	const s = w / 600;
	const k = (freq - 87.5) / (108 - 87.5);
	return (
		<svg width={w} height={300 * s} viewBox={`0 0 ${w} ${300 * s}`}>
			<rect x={0} y={30 * s} width={w} height={260 * s} rx={40 * s} fill="#141238" stroke={withAlpha(F.cyan, 0.8)} strokeWidth={4 * s} />
			<line x1={420 * s} y1={30 * s} x2={520 * s} y2={-40 * s} stroke="#9AA6CC" strokeWidth={6 * s} strokeLinecap="round" />
			{/* Lautsprecher */}
			<circle cx={110 * s} cy={160 * s} r={80 * s} fill="#0A0928" stroke={withAlpha(F.violett, 0.9)} strokeWidth={4 * s} />
			{[0, 1, 2].map((i) => (
				<circle key={i} cx={110 * s} cy={160 * s} r={(24 + i * 18) * s * (1 + 0.04 * live * Math.sin(t / 2 + i))} fill="none" stroke={withAlpha(F.violett, 0.5)} strokeWidth={2 * s} />
			))}
			{/* Skala */}
			<rect x={220 * s} y={90 * s} width={340 * s} height={80 * s} rx={12 * s} fill="#06061C" />
			{new Array(21).fill(0).map((_, i) => (
				<line key={i} x1={(236 + i * 15.4) * s} y1={(i % 5 === 0 ? 100 : 112) * s} x2={(236 + i * 15.4) * s} y2={130 * s} stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={2 * s} />
			))}
			<line x1={(236 + k * 308) * s} y1={96 * s} x2={(236 + k * 308) * s} y2={164 * s} stroke={F.cyan} strokeWidth={5 * s} />
			<text x={390 * s} y={160 * s} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={26 * s} fill={withAlpha('#FFFFFF', 0.7)}>
				UKW
			</text>
			{/* LIVE-Lampe */}
			<circle cx={250 * s} cy={230 * s} r={14 * s} fill={live > 0.5 ? '#FF3B4E' : '#3A2A40'} opacity={live > 0.5 ? 0.7 + 0.3 * Math.sin(t / 3) : 1} />
			<text x={276 * s} y={240 * s} fontFamily={FONTS.heading} fontWeight={900} fontSize={30 * s} fill={live > 0.5 ? '#FFFFFF' : withAlpha('#FFFFFF', 0.4)}>
				LIVE
			</text>
			<circle cx={500 * s} cy={228 * s} r={28 * s} fill="#0A0928" stroke={withAlpha(F.cyan, 0.7)} strokeWidth={3 * s} />
		</svg>
	);
};

export const WEEKEND_COLORS = {text: COLORS.text, muted: COLORS.textMuted} as const;
