import React from 'react';
import {withAlpha} from '../../../lib/color';
import {FONTS} from '../../../theme/tokens';

/**
 * Neutrales 3D-Heft (Fanzine/Magazin) in CSS-3D – wiederverwendbar (ab #27).
 * Vorder- und Rückseite, Seitenkanten (gestapelte Papierlagen), Rücken mit zwei Heftklammern, Öffnen des Umschlags (`open` 0–1),
 * freie Drehung (`rotX`, `rotY`, `rotZ`), weicher Schatten. Gestaltung bewusst NEUTRAL in Schwarz-Weiß: abstrakte Balken statt Schrift,
 * KEIN echtes Cover, kein Originaltitel, keine Originaltexte – immer als „SYMBOLISCHE DARSTELLUNG“ kennzeichnen.
 * Der Name eines echten Hefts steht höchstens als Beschriftung NEBEN dem Modell, nie darauf.
 */

export type Magazine3DProps = {
	width: number;
	rotX?: number;
	rotY?: number;
	rotZ?: number;
	/** 0 = geschlossen, 1 = Umschlag ganz aufgeschlagen. */
	open?: number;
	/** Seitenanzahl-Eindruck: Dicke in px. */
	thickness?: number;
	/** Akzentfarbe für die dezente Lichtkante. */
	accent?: string;
	shadow?: boolean;
	/** Perspektive in px. */
	perspective?: number;
};

const PAPER = '#F3F1EA';
const INK = '#141414';

/** Abstrakte Textzeilen (graue Balken) – keine echte Schrift. */
const Lines: React.FC<{n: number; w: number; gap: number; h: number; color: string; widths?: number[]}> = ({n, w, gap, h, color, widths}) => (
	<div style={{display: 'flex', flexDirection: 'column', gap}}>
		{new Array(n).fill(0).map((_, i) => (
			<div key={i} style={{height: h, width: w * (widths ? widths[i % widths.length] : i % 5 === 4 ? 0.62 : 0.94), borderRadius: h / 2, background: color}} />
		))}
	</div>
);

/** Titelseite: schwarzer Kopfbalken mit abstraktem „Schriftzug“ aus Balken, großes grafisches Motiv, Textblöcke – nur Formen. */
export const MagazineCoverFace: React.FC<{w: number; h: number}> = ({w, h}) => (
	<div style={{position: 'absolute', inset: 0, background: PAPER, overflow: 'hidden', borderRadius: w * 0.012}}>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h * 0.2, background: INK, display: 'flex', alignItems: 'center', gap: w * 0.03, paddingLeft: w * 0.07}}>
			{[0.2, 0.1, 0.26].map((bw, i) => (
				<div key={i} style={{width: w * bw, height: h * 0.075, background: PAPER, borderRadius: w * 0.008}} />
			))}
		</div>
		<div style={{position: 'absolute', left: w * 0.07, top: h * 0.235, width: w * 0.5, height: h * 0.012, background: INK}} />
		<div style={{position: 'absolute', left: w * 0.07, top: h * 0.28, width: w * 0.86, height: h * 0.4, background: `repeating-linear-gradient(135deg, ${INK} 0 ${w * 0.018}px, ${PAPER} ${w * 0.018}px ${w * 0.05}px)`, borderRadius: w * 0.01}}>
			<div style={{position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', width: w * 0.36, height: w * 0.36, borderRadius: '50%', background: PAPER, border: `${w * 0.022}px solid ${INK}`}} />
			<div style={{position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', width: w * 0.14, height: w * 0.14, borderRadius: '50%', background: INK}} />
		</div>
		<div style={{position: 'absolute', left: w * 0.07, top: h * 0.71}}>
			<div style={{width: w * 0.62, height: h * 0.045, background: INK, borderRadius: w * 0.006, marginBottom: h * 0.02}} />
			<Lines n={4} w={w * 0.86} gap={h * 0.014} h={h * 0.014} color="rgba(20,20,20,0.42)" />
		</div>
	</div>
);

const InnerPage: React.FC<{w: number; h: number; side: 'left' | 'right'}> = ({w, h, side}) => (
	<div style={{position: 'absolute', inset: 0, background: PAPER, overflow: 'hidden', padding: `${h * 0.07}px ${w * 0.09}px`, boxSizing: 'border-box', boxShadow: side === 'right' ? 'inset 18px 0 24px -12px rgba(0,0,0,0.35)' : 'inset -18px 0 24px -12px rgba(0,0,0,0.35)'}}>
		<div style={{width: w * 0.55, height: h * 0.035, background: INK, borderRadius: w * 0.006, marginBottom: h * 0.03}} />
		{side === 'right' ? <div style={{width: w * 0.82, height: h * 0.22, marginBottom: h * 0.03, background: 'rgba(20,20,20,0.16)', borderRadius: w * 0.01}} /> : null}
		<div style={{display: 'flex', gap: w * 0.05}}>
			<Lines n={side === 'right' ? 12 : 18} w={w * 0.38} gap={h * 0.012} h={h * 0.011} color="rgba(20,20,20,0.34)" />
			<Lines n={side === 'right' ? 12 : 18} w={w * 0.38} gap={h * 0.012} h={h * 0.011} color="rgba(20,20,20,0.34)" widths={[0.9, 0.96, 0.82, 0.94, 0.58]} />
		</div>
	</div>
);

export const Magazine3D: React.FC<Magazine3DProps> = ({width: w, rotX = 8, rotY = -18, rotZ = 0, open = 0, thickness = 12, accent = '#FFFFFF', shadow = true, perspective = 2200}) => {
	const h = w * 1.414;
	const T = thickness;
	const layers = 5;
	const face: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: w, height: h, backfaceVisibility: 'hidden'};
	const coverAngle = -168 * Math.max(0, Math.min(1, open));
	return (
		<div style={{position: 'relative', width: w, height: h, perspective}}>
			{shadow ? (
				<div style={{position: 'absolute', left: w * 0.06, top: h * 0.86, width: w * (0.95 + 0.6 * open), height: h * 0.24, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))', translate: `${-w * 0.3 * open}px 0`}} />
			) : null}
			<div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`}}>
				{/* Rückseite */}
				<div style={{...face, transform: `translateZ(${-T / 2}px) rotateY(180deg)`, background: INK, borderRadius: w * 0.012, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
					<div style={{position: 'absolute', left: w * 0.12, right: w * 0.12, bottom: h * 0.1}}>
						<Lines n={3} w={w * 0.76} gap={h * 0.016} h={h * 0.012} color="rgba(243,241,234,0.35)" />
					</div>
				</div>
				{/* Papierlagen */}
				{new Array(layers).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', left: 2, top: 2, width: w - 4, height: h - 4, background: i % 2 ? '#E9E6DC' : PAPER, transform: `translateZ(${-T / 2 + ((i + 1) * T) / (layers + 1)}px)`}} />
				))}
				{/* rechte Kante (Papierschnitt) */}
				<div style={{position: 'absolute', left: w - T / 2, top: 0, width: T, height: h, transform: 'rotateY(90deg)', background: `repeating-linear-gradient(90deg, ${PAPER} 0 1.5px, #CFCBBE 1.5px 3px)`}} />
				{/* obere / untere Kante */}
				<div style={{position: 'absolute', left: 0, top: -T / 2, width: w, height: T, transform: 'rotateX(90deg)', background: `repeating-linear-gradient(0deg, ${PAPER} 0 1.5px, #CFCBBE 1.5px 3px)`}} />
				<div style={{position: 'absolute', left: 0, top: h - T / 2, width: w, height: T, transform: 'rotateX(-90deg)', background: `repeating-linear-gradient(0deg, ${PAPER} 0 1.5px, #CFCBBE 1.5px 3px)`}} />
				{/* Rücken mit Heftklammern */}
				<div style={{position: 'absolute', left: -T / 2, top: 0, width: T, height: h, transform: 'rotateY(-90deg)', background: '#2A2A2A', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', alignItems: 'center'}}>
					{[0, 1].map((i) => (
						<div key={i} style={{width: Math.max(2, T * 0.3), height: h * 0.11, borderRadius: 2, background: 'linear-gradient(90deg, #8E96A8, #E8ECF4, #8E96A8)'}} />
					))}
				</div>
				{/* aufgeschlagene Innenseite rechts (sichtbar beim Öffnen) */}
				<div style={{...face, transform: `translateZ(${T / 2 - 1}px)`}}>
					<InnerPage w={w} h={h} side="right" />
					{/* Heftklammern im Falz */}
					{open > 0.05
						? [0.22, 0.78].map((p) => <div key={p} style={{position: 'absolute', left: 0, top: h * p - h * 0.05, width: Math.max(3, w * 0.012), height: h * 0.1, borderRadius: 2, background: 'linear-gradient(90deg, #8E96A8, #F0F3F8, #8E96A8)'}} />)
						: null}
				</div>
				{/* Umschlag (dreht um den Rücken) */}
				<div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformStyle: 'preserve-3d', transformOrigin: '0% 50%', transform: `translateZ(${T / 2}px) rotateY(${coverAngle}deg)`}}>
					<div style={{...face, boxShadow: `0 0 0 1px ${withAlpha(accent, 0.25)}`}}>
						<MagazineCoverFace w={w} h={h} />
					</div>
					<div style={{...face, transform: 'rotateY(180deg)'}}>
						<InnerPage w={w} h={h} side="left" />
					</div>
				</div>
			</div>
		</div>
	);
};

/**
 * Symbolische Stapel gedruckter Exemplare (SVG, schräge Aufsicht). `stacks` Stapel, `fill` 0–1 je Stapel (Höhe wächst),
 * Beschriftung je Stapel optional (z. B. „500“). Nur Darstellung einer Auflage – keine Leser- oder Empfängerzahl.
 */
export const MagazineStacks: React.FC<{stacks: number; fill: (i: number) => number; width: number; label?: (i: number) => string; maxHeight?: number}> = ({stacks, fill, width, label, maxHeight = 220}) => {
	const gap = 14;
	const sw = (width - gap * (stacks - 1)) / stacks;
	const depth = sw * 0.42;
	const H = maxHeight + depth + 60;
	return (
		<svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} style={{overflow: 'visible'}}>
			{new Array(stacks).fill(0).map((_, i) => {
				const f = Math.max(0, Math.min(1, fill(i)));
				const x = i * (sw + gap);
				const base = H - 46;
				const hh = maxHeight * f;
				const topY = base - hh;
				const dx = depth * 0.55;
				const front = sw - dx;
				const lines = Math.max(0, Math.floor(hh / 7));
				return (
					<g key={i} opacity={f > 0 ? 1 : 0.25}>
						<ellipse cx={x + sw / 2} cy={base + 8} rx={sw * 0.62} ry={10} fill="rgba(0,0,0,0.45)" />
						{f > 0 ? (
							<>
								{/* Vorderseite (Papierschnitt) */}
								<rect x={x} y={topY} width={front} height={hh} fill="#E9E6DC" />
								{new Array(lines).fill(0).map((__, k) => (
									<line key={k} x1={x} x2={x + front} y1={topY + 3.5 + k * 7} y2={topY + 3.5 + k * 7} stroke="rgba(120,114,100,0.45)" strokeWidth={1} />
								))}
								{/* Seite */}
								<polygon points={`${x + front},${topY} ${x + sw},${topY - depth * 0.5} ${x + sw},${base - depth * 0.5} ${x + front},${base}`} fill="#BDB8AA" />
								{/* Deckblatt oben (abstrakt, schwarz-weiß) */}
								<polygon points={`${x},${topY} ${x + dx},${topY - depth * 0.5} ${x + sw},${topY - depth * 0.5} ${x + front},${topY}`} fill="#F3F1EA" stroke="#141414" strokeWidth={1.2} />
								<polygon points={`${x + front * 0.12},${topY - 2} ${x + dx * 0.3 + front * 0.12},${topY - depth * 0.15 - 2} ${x + dx * 0.3 + front * 0.75},${topY - depth * 0.15 - 2} ${x + front * 0.75},${topY - 2}`} fill="#141414" />
							</>
						) : (
							<rect x={x} y={base - 6} width={front} height={6} fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="4 4" />
						)}
						{label ? (
							<text x={x + front / 2} y={base + 38} textAnchor="middle" fontFamily={FONTS.heading} fontWeight={900} fontSize={Math.min(26, sw * 0.32)} fill={f >= 1 ? '#FFFFFF' : 'rgba(255,255,255,0.45)'}>
								{label(i)}
							</text>
						) : null}
					</g>
				);
			})}
		</svg>
	);
};
