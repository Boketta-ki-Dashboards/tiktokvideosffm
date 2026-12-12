import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ACCENT} from '../../../formats/frankfurt-erklaert/theme';
import {clamp, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {AKTUELL, KATEGORIE_LABEL, VERGLEICH} from '../data/fakten';

/**
 * Bildbausteine #28 „Frankfurts Jugend 2002 vs. 2026“: stilisierte Schulwelt mit Tablet-Befragung (ohne echte Fragen), drei Erklärungswelten
 * (Freizeit/digital · Akzeptanz · Gesundheit/Fitness – nur MÖGLICHE Erklärungen, keine Kausalpfeile), Medienkacheln (nie addiert) und der
 * Generationenvergleich (Tabelle 2002 vs. 2025/26 + aktueller Block + Methodenhinweis; derselbe Frame wird als Infografik-PNG exportiert).
 * Keine realen Personen, keine Konsumszenen, keine Produkte/Marken.
 */

export const WARM = '#FFB347';
export const COOL = '#5FC8FF';
export const MINT = '#3DDC97';

/* ------------------------------------------------------------------ Schulwelt */

/** Stilisiertes Schulgebäude (2,5D, kein reales Gebäude): Flachbau mit Fensterbändern, Eingang, Uhr, Schulhof. */
export const SchoolBuilding: React.FC<{width?: number; lit?: number}> = ({width = 900, lit = 0.6}) => {
	const frame = useCurrentFrame();
	const h = width * 0.5;
	const rows = 3;
	const cols = 14;
	return (
		<svg width={width} height={h} viewBox="0 0 900 450" style={{overflow: 'visible'}}>
			{/* Schulhof */}
			<polygon points="0,420 900,420 840,360 60,360" fill="#1A2550" />
			{new Array(6).fill(true).map((_, i) => (
				<line key={i} x1={120 + i * 130} y1={362} x2={90 + i * 140} y2={420} stroke={withAlpha('#FFFFFF', 0.08)} strokeWidth={3} />
			))}
			{/* Seitenflügel (Tiefe) */}
			<polygon points="760,120 840,90 840,330 760,362" fill="#24306A" />
			{/* Hauptbau */}
			<rect x={80} y={120} width={680} height={242} fill="#2E3C80" />
			<rect x={70} y={108} width={700} height={16} fill="#3F4FA0" />
			<polygon points="70,108 150,80 850,80 770,108" fill="#46569F" />
			{new Array(rows).fill(true).map((_, r) =>
				new Array(cols).fill(true).map((__, c) => {
					const on = ((r * 7 + c * 13) % 10) / 10 < lit;
					const flick = (r + c) % 9 === 0 ? 0.6 + 0.4 * Math.sin(frame / 9 + c) : 1;
					return <rect key={`${r}-${c}`} x={100 + c * 47} y={138 + r * 70} width={34} height={40} rx={3} fill={on ? withAlpha('#FFE7A8', 0.85 * flick) : '#1B2556'} stroke="#55629F" strokeWidth={2} />;
				}),
			)}
			{/* Eingang + Uhr */}
			<rect x={380} y={290} width={80} height={72} fill="#161E45" stroke="#6372B8" strokeWidth={3} />
			<rect x={350} y={276} width={140} height={14} fill="#55629F" />
			<circle cx={420} cy={58} r={22} fill="#F4F6FF" stroke="#6372B8" strokeWidth={4} />
			<line x1={420} y1={58} x2={420} y2={44} stroke="#1B2556" strokeWidth={3} strokeLinecap="round" />
			<line x1={420} y1={58} x2={430 + 4 * Math.sin(frame / 30)} y2={62} stroke="#1B2556" strokeWidth={3} strokeLinecap="round" />
			{/* Bäume */}
			{[30, 860].map((x) => (
				<g key={x}>
					<rect x={x - 5} y={330} width={10} height={60} fill="#2A2040" />
					<circle cx={x} cy={318} r={36} fill="#1E5A4E" />
				</g>
			))}
		</svg>
	);
};

/** Tablet mit generischem Fragebogen (Platzhalterbalken + Auswahlkreise, keine echten Fragen) – Befragung „auf Tablets im Unterricht“. */
export const SurveyTablet: React.FC<{width?: number; progress?: number}> = ({width = 300, progress = 1}) => {
	const h = width * 0.72;
	return (
		<svg width={width} height={h} viewBox="0 0 300 216" style={{overflow: 'visible'}}>
			<rect x={2} y={2} width={296} height={212} rx={22} fill="#0E1433" stroke="#C9D3F5" strokeWidth={4} />
			<rect x={18} y={18} width={264} height={180} rx={10} fill="#F4F6FF" />
			<rect x={34} y={32} width={150} height={12} rx={6} fill="#9AA6D6" />
			{[0, 1, 2, 3].map((i) => {
				const on = progress * 4 > i + 0.5;
				return (
					<g key={i}>
						<circle cx={46} cy={70 + i * 30} r={9} fill={on && i === 1 ? '#3B5BDB' : 'none'} stroke="#3B5BDB" strokeWidth={3} />
						<rect x={64} y={64 + i * 30} width={130 - i * 14} height={11} rx={5} fill="#C3CBEA" />
					</g>
				);
			})}
			<rect x={34} y={186} width={232} height={6} rx={3} fill="#DDE2F5" />
			<rect x={34} y={186} width={232 * progress} height={6} rx={3} fill="#3B5BDB" />
		</svg>
	);
};

/** Kleines Schul-Piktogramm (für „16 Schulen“). */
export const SchoolIcon: React.FC<{size?: number; color?: string; on?: number}> = ({size = 56, color = COOL, on = 1}) => (
	<svg width={size} height={size} viewBox="0 0 60 60">
		<polygon points="6,26 30,10 54,26" fill={withAlpha(color, 0.25 + 0.6 * on)} />
		<rect x={10} y={26} width={40} height={28} fill={withAlpha(color, 0.18 + 0.55 * on)} stroke={color} strokeWidth={2.5} />
		<rect x={26} y={38} width={8} height={16} fill={withAlpha('#0B1029', 0.8)} />
		<rect x={15} y={31} width={7} height={6} fill={withAlpha('#FFE7A8', on)} />
		<rect x={38} y={31} width={7} height={6} fill={withAlpha('#FFE7A8', on)} />
	</svg>
);

/* ------------------------------------------------------------------ Erklärungswelten */

const Figure: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#C9D3F5'}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle cx={0} cy={-58} r={13} fill={color} />
		<path d="M -18 0 C -18 -30 -10 -42 0 -42 C 10 -42 18 -30 18 0 Z" fill={color} />
	</g>
);

/** Welt 1: veränderte Freizeit – Zuhause, Bildschirmlicht, digitale Nachrichten. */
export const WorldFreizeit: React.FC<{t: number}> = ({t}) => (
	<svg width={260} height={220} viewBox="0 0 260 220">
		<polygon points="30,110 130,40 230,110" fill="#3C4A94" />
		<rect x={46} y={108} width={168} height={100} fill="#2B3778" />
		<rect x={70} y={130} width={52} height={40} rx={4} fill={withAlpha('#7FD6FF', 0.55 + 0.2 * Math.sin(t / 8))} />
		<rect x={140} y={130} width={44} height={78} fill="#1A2252" />
		{[0, 1, 2].map((i) => {
			const a = interpolate(t, [10 + i * 8, 18 + i * 8], [0, 1], clamp);
			return (
				<g key={i} opacity={a} transform={`translate(${170 + i * 18} ${70 - i * 26 - a * 6})`}>
					<rect x={0} y={0} width={54} height={30} rx={12} fill={i === 1 ? COOL : '#E8F4FF'} />
					<polygon points="10,30 18,30 10,40" fill={i === 1 ? COOL : '#E8F4FF'} />
					<circle cx={16} cy={15} r={3.5} fill="#1B2556" />
					<circle cx={27} cy={15} r={3.5} fill="#1B2556" />
					<circle cx={38} cy={15} r={3.5} fill="#1B2556" />
				</g>
			);
		})}
	</svg>
);

/** Welt 2: Abstinenz akzeptierter – Gruppe von Figuren, eine mit Häkchen-Sprechblase (neutral, keine Getränke/Substanzen). */
export const WorldAkzeptanz: React.FC<{t: number}> = ({t}) => {
	const a = interpolate(t, [8, 18], [0, 1], {...clamp, easing: EASE_OUT});
	return (
		<svg width={260} height={220} viewBox="0 0 260 220">
			<ellipse cx={130} cy={196} rx={110} ry={16} fill={withAlpha('#FFFFFF', 0.08)} />
			<Figure x={60} y={196} s={1} color="#9AA6D6" />
			<Figure x={105} y={190} s={1.1} color="#C9D3F5" />
			<Figure x={155} y={190} s={1.1} color={MINT} />
			<Figure x={200} y={196} s={1} color="#9AA6D6" />
			<g opacity={a} transform={`translate(${155} ${84 - a * 8})`}>
				<circle cx={0} cy={0} r={26} fill={withAlpha(MINT, 0.2)} stroke={MINT} strokeWidth={4} />
				<path d="M -11 1 L -3 9 L 12 -8" fill="none" stroke={MINT} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
			</g>
			{[60, 105, 200].map((x, i) => (
				<circle key={x} cx={x} cy={120 - i * 2} r={5} fill={withAlpha('#FFFFFF', 0.35 * a)} />
			))}
		</svg>
	);
};

/** Welt 3: Gesundheit & Fitness – Laufbahn, laufende Figur (stilisiert), Apfel. */
export const WorldGesundheit: React.FC<{t: number}> = ({t}) => {
	const step = Math.sin(t / 4);
	return (
		<svg width={260} height={220} viewBox="0 0 260 220">
			<path d="M 10 196 Q 130 150 250 196" fill="none" stroke="#C0563F" strokeWidth={26} />
			<path d="M 10 196 Q 130 150 250 196" fill="none" stroke={withAlpha('#FFFFFF', 0.5)} strokeWidth={2} strokeDasharray="10 10" />
			<g transform={`translate(${110 + ((t * 1.2) % 40)} 150)`}>
				<circle cx={0} cy={-62} r={12} fill={MINT} />
				<line x1={0} y1={-48} x2={-4} y2={-16} stroke={MINT} strokeWidth={10} strokeLinecap="round" />
				<line x1={-4} y1={-16} x2={-16 + step * 10} y2={10} stroke={MINT} strokeWidth={9} strokeLinecap="round" />
				<line x1={-4} y1={-16} x2={12 - step * 10} y2={8} stroke={MINT} strokeWidth={9} strokeLinecap="round" />
				<line x1={-1} y1={-40} x2={-18 - step * 8} y2={-24} stroke={MINT} strokeWidth={8} strokeLinecap="round" />
				<line x1={-1} y1={-40} x2={16 + step * 8} y2={-30} stroke={MINT} strokeWidth={8} strokeLinecap="round" />
			</g>
			<g transform="translate(206 74)">
				<circle cx={0} cy={0} r={24} fill="#E0524A" />
				<path d="M 0 -22 Q 4 -36 14 -38" fill="none" stroke="#6B4E2E" strokeWidth={4} strokeLinecap="round" />
				<ellipse cx={10} cy={-30} rx={9} ry={5} fill={MINT} transform="rotate(-25 10 -30)" />
			</g>
		</svg>
	);
};

/* ------------------------------------------------------------------ Medienkacheln */

export const MediaGlyph: React.FC<{kind: 'video' | 'internet' | 'spiele'; size?: number; color?: string}> = ({kind, size = 64, color = COOL}) => (
	<svg width={size} height={size} viewBox="0 0 64 64">
		{kind === 'video' ? (
			<g>
				<rect x={6} y={12} width={52} height={36} rx={6} fill="none" stroke={color} strokeWidth={4} />
				<polygon points="27,21 27,39 42,30" fill={color} />
				<line x1={20} y1={56} x2={44} y2={56} stroke={color} strokeWidth={4} strokeLinecap="round" />
			</g>
		) : kind === 'internet' ? (
			<g fill="none" stroke={color} strokeWidth={4}>
				<circle cx={32} cy={32} r={24} />
				<ellipse cx={32} cy={32} rx={10} ry={24} />
				<line x1={8} y1={32} x2={56} y2={32} />
			</g>
		) : (
			<g>
				<path d="M 14 24 H 50 A 10 10 0 0 1 60 34 V 40 A 8 8 0 0 1 46 44 L 42 38 H 22 L 18 44 A 8 8 0 0 1 4 40 V 34 A 10 10 0 0 1 14 24 Z" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
				<line x1={16} y1={31} x2={16} y2={39} stroke={color} strokeWidth={4} strokeLinecap="round" />
				<line x1={12} y1={35} x2={20} y2={35} stroke={color} strokeWidth={4} strokeLinecap="round" />
				<circle cx={46} cy={32} r={3} fill={color} />
				<circle cx={51} cy={37} r={3} fill={color} />
			</g>
		)}
	</svg>
);

/* ------------------------------------------------------------------ Generationenvergleich */

const de = (n: number) => n.toLocaleString('de-DE');

/**
 * Generationenvergleich (Abschluss + Infografik-PNG): vier Zeilen 2002 vs. 2025/26 auf gemeinsamer 0–100-%-Skala, darunter getrennt der
 * aktuelle Block (E-Produkte täglich, psychische Probleme – kein 2002-Vergleich) und der Methodenhinweis. `t` = Frame seit Szenenbeginn.
 */
export const GenerationTable: React.FC<{t: number; width?: number}> = ({t, width = 920}) => {
	const barMax = 330;
	const rowH = 118;
	return (
		<div style={{width, display: 'flex', flexDirection: 'column', gap: 14}}>
			<div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 6px'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 1, color: COLORS.text}}>GENERATIONENVERGLEICH</span>
				<div style={{display: 'flex', gap: 16}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: WARM}}>■ 2002</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COOL}}>■ 2025/26</span>
				</div>
			</div>
			<div style={{borderRadius: 24, background: 'rgba(8,10,28,0.9)', border: `2px solid ${withAlpha('#FFFFFF', 0.18)}`, padding: '10px 20px'}}>
				{VERGLEICH.map((row, i) => {
					const a = interpolate(t, [i * 5, i * 5 + 10], [0, 1], {...clamp, easing: EASE_OUT});
					const g = interpolate(t, [i * 5 + 4, i * 5 + 22], [0, 1], {...clamp, easing: EASE_OUT});
					return (
						<div key={row.key} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 16, opacity: a, translate: `${(1 - a) * -30}px 0`, borderBottom: i < VERGLEICH.length - 1 ? `1.5px solid ${withAlpha('#FFFFFF', 0.1)}` : 'none'}}>
							<div style={{width: 300, display: 'flex', flexDirection: 'column', gap: 2}}>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, lineHeight: 1.05, color: row.hoch ? MINT : COLORS.text}}>{row.kurz}</span>
								<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, lineHeight: 1.15, color: withAlpha('#FFFFFF', 0.66)}}>{row.label}</span>
							</div>
							<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 8}}>
								{[
									{v: row.v2002, c: WARM, y: '2002'},
									{v: row.v2026, c: COOL, y: '2025/26'},
								].map((b) => (
									<div key={b.y} style={{display: 'flex', alignItems: 'center', gap: 12}}>
										<div style={{width: barMax, height: 30, borderRadius: 8, background: withAlpha('#FFFFFF', 0.07), overflow: 'hidden'}}>
											<div style={{width: (barMax * b.v * g) / 100, height: '100%', borderRadius: 8, background: `linear-gradient(90deg, ${withAlpha(b.c, 0.75)}, ${b.c})`}} />
										</div>
										<span style={{width: 92, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: b.c, fontVariantNumeric: 'tabular-nums'}}>{`${de(Math.max(1, Math.round(b.v * g)))} %`}</span>
									</div>
								))}
							</div>
						</div>
					);
				})}
			</div>
			<div style={{display: 'flex', gap: 14, opacity: interpolate(t, [24, 34], [0, 1], clamp)}}>
				{AKTUELL.map((x) => (
					<div key={x.key} style={{flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderRadius: 18, background: 'rgba(8,10,28,0.9)', border: `2.5px solid ${withAlpha(x.key === 'psyche' ? ACCENT.law : COOL, 0.8)}`}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, color: x.key === 'psyche' ? ACCENT.law : COOL, whiteSpace: 'nowrap', flexShrink: 0}}>{`${x.wert} %`}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, lineHeight: 1.2, color: withAlpha('#FFFFFF', 0.85)}}>{x.label}</span>
					</div>
				))}
			</div>
			<div style={{alignSelf: 'center', opacity: interpolate(t, [30, 40], [0, 1], clamp), padding: '8px 16px', borderRadius: 12, background: 'rgba(8,10,28,0.85)', border: `1.5px solid ${withAlpha('#FFB547', 0.7)}`, fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: withAlpha('#FFFFFF', 0.85), textAlign: 'center', lineHeight: 1.3}}>
				<span style={{color: '#FFB547', fontWeight: 900}}>{KATEGORIE_LABEL.methode}:</span> verschiedene Jahrgänge, nicht dieselben Personen · Fragen seit 2002 teils angepasst · aktueller Block ohne 2002-Wert
			</div>
		</div>
	);
};
