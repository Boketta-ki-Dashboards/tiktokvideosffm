import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';

/**
 * #35 – eigene, stilisierte Naturwelt zum Motto „Flüsse und Vögel“: Flusslandschaft in der Abenddämmerung (Mitternachtsblau → Gold)
 * mit Parallaxe-Schichten, glitzerndem Fluss, Schilf und eigenen Bienenfresser-Figuren (Merops apiaster: kastanienbraune Kappe,
 * gelbe Kehle, schwarze Augenbinde, türkisfarbene Unterseite, verlängerte mittlere Schwanzfedern).
 * Alles ILLUSTRATION – kein Nachbau und keine Veränderung des offiziellen Gestaltungsentwurfs (der erscheint nur als unveränderte
 * Bildtafel, siehe `EntwurfTafel`).
 */

export const NATUR_FARBEN = {
	himmelOben: '#070C2A',
	himmelMitte: '#1B2466',
	himmelUnten: '#5A4C8E',
	horizont: '#F2B866',
	gold: '#FFC86A',
	huegelFern: '#2A2F6E',
	huegelMitte: '#1A1E4E',
	ufer: '#0E1236',
	wasser: '#1D3A7A',
} as const;

/* ------------------------------------------------------------------ Bienenfresser */

/**
 * Sitzender Bienenfresser, Blick nach links, Fußpunkt (Ast) bei (0, 0), Höhe ≈ 120 + Schwanz.
 * `kopf` dreht den Kopf leicht (−1…1), `atmen` 0…1 hebt die Brust, `spiegeln` blickt nach rechts.
 */
export const Bienenfresser: React.FC<{x: number; y: number; scale?: number; spiegeln?: boolean; kopf?: number; atmen?: number; id: string}> = ({x, y, scale = 1, spiegeln = false, kopf = 0, atmen = 0, id}) => {
	const sx = spiegeln ? -scale : scale;
	const k = kopf * 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${sx} ${scale})`}>
			<defs>
				<linearGradient id={`bf-bauch-${id}`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#3FD0DF" />
					<stop offset="1" stopColor="#1E8FB0" />
				</linearGradient>
				<linearGradient id={`bf-ruecken-${id}`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#B4521E" />
					<stop offset="0.5" stopColor="#E3A33A" />
					<stop offset="1" stopColor="#5FA86E" />
				</linearGradient>
				<linearGradient id={`bf-fluegel-${id}`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#C46A24" />
					<stop offset="0.38" stopColor="#3E9C78" />
					<stop offset="1" stopColor="#2A6FA0" />
				</linearGradient>
			</defs>
			{/* Schatten auf dem Ast */}
			<ellipse cx={8} cy={2} rx={26} ry={5} fill="rgba(0,0,0,0.35)" />
			{/* Schwanz mit verlängerten mittleren Federn */}
			<path d="M6,-30 L28,-24 L50,64 L49,98 L44,66 L34,70 Z" fill="#2E7D6A" stroke="#174A40" strokeWidth={1.2} strokeLinejoin="round" />
			<path d="M24,-20 L46,62" stroke="#5FBF9A" strokeWidth={1.2} opacity={0.6} />
			{/* Körper / Brust türkis */}
			<path d={`M-32,${-60 - atmen * 2} C-40,-30 -22,-4 6,-6 C24,-8 30,-30 22,-52 C10,-72 -20,${-80 - atmen * 2} -32,${-60 - atmen * 2} Z`} fill={`url(#bf-bauch-${id})`} stroke="#14607A" strokeWidth={1.2} />
			{/* Rücken / Mantel golden-kastanienbraun */}
			<path d="M-14,-80 C8,-86 28,-70 30,-48 C22,-60 6,-70 -14,-72 Z" fill={`url(#bf-ruecken-${id})`} />
			{/* Flügel grünblau mit rotbrauner Schulter */}
			<path d="M-10,-72 C14,-76 34,-56 36,-30 C38,-14 32,-2 24,4 C22,-18 10,-44 -10,-72 Z" fill={`url(#bf-fluegel-${id})`} stroke="#1D4F66" strokeWidth={1.2} strokeLinejoin="round" />
			<path d="M4,-58 C16,-52 26,-38 30,-20" stroke={withAlpha('#FFFFFF', 0.25)} strokeWidth={1.4} fill="none" />
			{/* Füße */}
			<path d="M-6,-6 L-8,2 M4,-6 L4,2" stroke="#3B3B46" strokeWidth={3} strokeLinecap="round" />
			{/* Kopf */}
			<g transform={`rotate(${k} -24 -84)`}>
				<circle cx={-24} cy={-86} r={21} fill="#F2C43A" />
				{/* Kappe kastanienbraun */}
				<path d="M-45,-90 C-42,-110 -8,-112 -3,-90 C-12,-96 -32,-98 -45,-90 Z" fill="#8E3416" />
				<path d="M-44,-92 C-30,-104 -14,-104 -4,-92 L-4,-86 C-16,-94 -32,-94 -44,-86 Z" fill="#A9461C" />
				{/* helle Stirn */}
				<path d="M-46,-90 C-44,-95 -40,-97 -36,-97 L-38,-90 Z" fill="#E9F3D8" />
				{/* schwarze Augenbinde */}
				<path d="M-48,-86 C-36,-90 -18,-90 -4,-84 L-6,-79 C-20,-84 -36,-83 -47,-80 Z" fill="#111" />
				{/* Kehle gelb mit schwarzem Band */}
				<path d="M-44,-78 C-38,-68 -22,-62 -8,-68 C-14,-74 -30,-76 -44,-78 Z" fill="#FFD84A" />
				<path d="M-40,-68 C-30,-62 -18,-62 -8,-68" stroke="#111" strokeWidth={2.4} fill="none" />
				{/* Auge */}
				<circle cx={-30} cy={-85} r={3.6} fill="#B0202A" />
				<circle cx={-31} cy={-86.2} r={1.1} fill="#FFFFFF" />
				{/* Schnabel lang, leicht gebogen */}
				<path d="M-46,-87 Q-70,-84 -88,-75 Q-70,-80 -46,-81 Z" fill="#141414" />
			</g>
		</g>
	);
};

/** Fliegender Bienenfresser (Silhouette mit Farbe), Flügelschlag über `schlag` (−1…1), Blick nach links. */
export const BienenfresserFlug: React.FC<{x: number; y: number; scale?: number; schlag: number; spiegeln?: boolean; deckkraft?: number}> = ({x, y, scale = 1, schlag, spiegeln = false, deckkraft = 1}) => {
	const sx = spiegeln ? -scale : scale;
	const up = -28 * schlag;
	return (
		<g transform={`translate(${x} ${y}) scale(${sx} ${scale})`} opacity={deckkraft}>
			<path d={`M-6,-2 C6,-14 26,${-20 + up} 46,${-34 + up * 1.4} C32,${-14 + up * 0.6} 18,-2 8,2 Z`} fill="#2F8A7A" />
			<path d="M-30,0 C-20,-7 8,-8 24,-2 C10,4 -16,5 -30,0 Z" fill="#2BB5C9" />
			<path d="M20,-2 L58,0 L74,2 L56,3 L20,3 Z" fill="#2E7D6A" />
			<circle cx={-28} cy={-2} r={6.5} fill="#E3A33A" />
			<path d="M-34,-1 L-50,1 L-34,2 Z" fill="#141414" />
			<path d={`M-8,0 C4,10 22,${14 - up * 0.5} 40,${22 - up} C26,${8 - up * 0.4} 12,4 6,1 Z`} fill="#3E9C78" opacity={0.8} />
		</g>
	);
};

/* ------------------------------------------------------------------ Flusswelt */

export type NaturKamera = {
	/** senkrechte Kamerafahrt (px, positiv = Blick weiter nach unten auf den Fluss). */
	tilt: number;
	/** Zoom um die Bildmitte. */
	zoom: number;
	/** seitliche Fahrt (px). */
	pan: number;
};

const huegel = (seed: string, y: number, amp: number, steps: number, w: number) => {
	let d = `M-200,${y + 300} L-200,${y}`;
	for (let i = 0; i <= steps; i++) {
		const x = -200 + (i / steps) * (w + 400);
		const h = y - amp * (0.45 + 0.55 * random(`${seed}-${i}`)) * Math.sin((i / steps) * Math.PI * 1.6 + random(`${seed}-p`) * 3) ** 2;
		d += ` L${x.toFixed(1)},${h.toFixed(1)}`;
	}
	return `${d} L${w + 200},${y + 300} Z`;
};

/** Flussmitte und -breite in der Perspektive (t = 0 Horizont, 1 vorne unten). */
const fluss = (t: number) => {
	const y = 905 + t * t * 1050;
	const x = 540 + Math.sin(t * 5.2 + 0.6) * (40 + 220 * t);
	const w = 12 + 820 * t * t;
	return {x, y, w};
};

/**
 * Flusslandschaft in der Abenddämmerung als vollflächiges SVG (1080 × 1920) mit Parallaxe: Himmel mit Sternen und Sonnenschein am
 * Horizont, ferne und mittlere Hügel, Uferwiesen, perspektivisch geschwungener Fluss mit goldenem Glitzern, Schilf (wiegt im Wind).
 * `glanz` 0–1 lässt den Fluss aufleuchten (Wort „Flüsse“), `voegel` = Liste fliegender Vögel (Bildschirmkoordinaten).
 */
export const Flusswelt: React.FC<{t: number; kamera: NaturKamera; glanz?: number; daemmerung?: number; children?: React.ReactNode}> = ({t, kamera, glanz = 0, daemmerung = 1, children}) => {
	const W = 1080;
	const sterne = React.useMemo(() => new Array(90).fill(0).map((_, i) => ({x: random(`st-x-${i}`) * W, y: random(`st-y-${i}`) * 640, r: 0.8 + random(`st-r-${i}`) * 1.8, p: random(`st-p-${i}`) * 6})), []);
	const fern = React.useMemo(() => huegel('hf', 880, 120, 26, W), []);
	const mitte = React.useMemo(() => huegel('hm', 940, 150, 18, W), []);
	const schilf = React.useMemo(
		() =>
			new Array(70).fill(0).map((_, i) => {
				const tt = 0.25 + random(`sf-t-${i}`) * 0.75;
				const f = fluss(tt);
				const seite = random(`sf-s-${i}`) > 0.5 ? 1 : -1;
				return {x: f.x + seite * (f.w / 2 + 6 + random(`sf-o-${i}`) * 60 * tt), y: f.y + 4, h: 30 + 120 * tt * (0.6 + random(`sf-h-${i}`) * 0.6), p: random(`sf-p-${i}`) * 6, tt};
			}),
		[],
	);
	const glitzer = React.useMemo(() => new Array(80).fill(0).map((_, i) => ({tt: random(`gl-t-${i}`), o: random(`gl-o-${i}`) - 0.5, p: random(`gl-p-${i}`) * 6})), []);
	// Fluss als Polygon
	const links: string[] = [];
	const rechts: string[] = [];
	for (let i = 0; i <= 40; i++) {
		const f = fluss(i / 40);
		links.push(`${(f.x - f.w / 2).toFixed(1)},${f.y.toFixed(1)}`);
		rechts.unshift(`${(f.x + f.w / 2).toFixed(1)},${f.y.toFixed(1)}`);
	}
	const lage = (faktor: number) => `translate(${(-kamera.pan * faktor).toFixed(1)} ${(-kamera.tilt * faktor).toFixed(1)})`;
	return (
		<svg width={W} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="nw-himmel" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={NATUR_FARBEN.himmelOben} />
					<stop offset="0.28" stopColor={NATUR_FARBEN.himmelMitte} />
					<stop offset="0.43" stopColor={NATUR_FARBEN.himmelUnten} />
					<stop offset="0.49" stopColor={NATUR_FARBEN.horizont} />
					<stop offset="0.52" stopColor="#3A2E66" />
					<stop offset="1" stopColor="#0A0D2C" />
				</linearGradient>
				<radialGradient id="nw-sonne" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#FFE3A6" stopOpacity={0.95} />
					<stop offset="0.25" stopColor={NATUR_FARBEN.gold} stopOpacity={0.55} />
					<stop offset="1" stopColor={NATUR_FARBEN.gold} stopOpacity={0} />
				</radialGradient>
				<linearGradient id="nw-wasser" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#F6C87A" />
					<stop offset="0.12" stopColor="#6C74C2" />
					<stop offset="0.5" stopColor={NATUR_FARBEN.wasser} />
					<stop offset="1" stopColor="#0E1E4A" />
				</linearGradient>
				<linearGradient id="nw-wiese" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor="#262A62" />
					<stop offset="1" stopColor="#0A0C26" />
				</linearGradient>
			</defs>
			<g transform={`translate(540 960) scale(${kamera.zoom}) translate(-540 -960)`}>
				<g transform={lage(0.15)}>
					<rect x={-300} y={-600} width={W + 600} height={3200} fill="url(#nw-himmel)" />
					{sterne.map((s, i) => (
						<circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={(0.35 + 0.3 * Math.sin(t / 18 + s.p)) * daemmerung} />
					))}
					<circle cx={590} cy={880} r={260} fill="url(#nw-sonne)" />
				</g>
				<g transform={lage(0.3)}>
					<path d={fern} fill={NATUR_FARBEN.huegelFern} />
				</g>
				<g transform={lage(0.5)}>
					<path d={mitte} fill={NATUR_FARBEN.huegelMitte} />
				</g>
				<g transform={lage(0.8)}>
					<rect x={-300} y={905} width={W + 600} height={1600} fill="url(#nw-wiese)" />
					<polygon points={[...links, ...rechts].join(' ')} fill="url(#nw-wasser)" />
					<polygon points={[...links, ...rechts].join(' ')} fill={NATUR_FARBEN.gold} opacity={0.18 * glanz} />
					{glitzer.map((g, i) => {
						const f = fluss(g.tt);
						const a = 0.25 + 0.75 * Math.max(0, Math.sin(t / 7 + g.p));
						return <ellipse key={i} cx={f.x + g.o * f.w * 0.8} cy={f.y} rx={2 + 20 * g.tt} ry={0.8 + 2.2 * g.tt} fill="#FFE3A6" opacity={a * (0.35 + 0.55 * glanz) * (0.4 + 0.6 * (1 - g.tt))} />;
					})}
					{schilf.map((s, i) => {
						const wind = Math.sin(t / 22 + s.p) * 6 * s.tt;
						return <path key={i} d={`M${s.x},${s.y} Q${s.x + wind * 0.5},${s.y - s.h * 0.5} ${s.x + wind},${s.y - s.h}`} stroke={i % 3 === 0 ? '#3A4A6A' : '#22305A'} strokeWidth={1 + 2.6 * s.tt} fill="none" strokeLinecap="round" />;
					})}
				</g>
				<g transform={lage(1)}>{children}</g>
			</g>
		</svg>
	);
};

/** Ast im Vordergrund mit drei sitzenden Bienenfressern (Bildschirmkoordinaten des Asts: von `x0,y0` nach `x1,y1`). */
export const AstMitVoegeln: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; scale?: number; sichtbar?: number[]}> = ({t, x0, y0, x1, y1, scale = 1, sichtbar = [1, 1, 1]}) => {
	const at = (u: number) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 18] as const;
	const plaetze = [0.3, 0.52, 0.74];
	return (
		<g>
			<path d={`M${x0 - 40},${y0 + 10} Q${(x0 + x1) / 2},${(y0 + y1) / 2 - 40} ${x1 + 30},${y1 - 6}`} stroke="#3A2618" strokeWidth={16 * scale} fill="none" strokeLinecap="round" />
			<path d={`M${x0 - 40},${y0 + 6} Q${(x0 + x1) / 2},${(y0 + y1) / 2 - 44} ${x1 + 30},${y1 - 10}`} stroke="#6B4A2E" strokeWidth={5 * scale} fill="none" strokeLinecap="round" opacity={0.7} />
			<path d={`M${x0 + (x1 - x0) * 0.62},${y0 + (y1 - y0) * 0.62 - 26} q40,-50 90,-56`} stroke="#3A2618" strokeWidth={7 * scale} fill="none" strokeLinecap="round" />
			{plaetze.map((u, i) => {
				const [px, py] = at(u);
				const s = sichtbar[i] ?? 1;
				if (s <= 0.01) return null;
				return (
					<g key={i} opacity={Math.min(1, s * 1.5)} transform={`translate(0 ${(1 - s) * -40})`}>
						<Bienenfresser id={`ast-${i}`} x={px} y={py} scale={scale * (i === 1 ? 1.08 : 1)} spiegeln={i === 2} kopf={Math.sin(t / 30 + i * 2)} atmen={0.5 + 0.5 * Math.sin(t / 14 + i)} />
					</g>
				);
			})}
		</g>
	);
};
