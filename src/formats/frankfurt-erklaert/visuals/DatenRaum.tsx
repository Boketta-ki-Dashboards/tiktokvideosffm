import React from 'react';
import {random} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from './Waldstadion';

/**
 * Daten-Raum – räumliche Informationsarchitektur als echte Perspektiv-Welt in SVG (ab #32, wiederverwendbar).
 * Gleiche Kamera wie `Waldstadion`/`ZeilWelt`/`Klinikwelt` (`WorldCam`, `projectWorld`, `interpolateWorldCam`).
 *
 * Welt in abstrakten Einheiten: x nach rechts, y nach oben, z vom Betrachter weg. Bausteine liefern Zeichenobjekte mit Tiefe
 * (`WeltObjekt`), die gemeinsam nach Tiefe sortiert werden (Maler-Algorithmus) – so stehen Plattformen, Säulen, Figuren,
 * Landesplatten und Lichtsäulen korrekt voreinander.
 * - `DatenRaumHintergrund`: Nachthimmel-Verlauf, Boden mit Fluchtraster (Linien blenden mit der Entfernung aus), Horizontdunst.
 * - `plattform`: sechseckige Bühne mit Lichtkante, die aus dem Boden aufsteigt (`rise`).
 * - `prisma`: Säule – `solid` (gemessener Wert), `ghost` (Erwartung: gläsern, gestrichelte Kanten), `offen` (unbekannt: schraffiert,
 *   oben ausblendend, NIE als 0).
 * - `figurenRaster`: Personensymbole als Billboards (hohl = erwartet, gefüllt = gezählt) – stets mit Legende „1 Figur = …“.
 * - `landesPlatte`: extrudierter Umriss aus Geo-Koordinaten (z. B. Hessen aus Natural Earth) mit Lichtkante.
 * - `lichtSaeule`: weicher Lichtkegel als Akzent.
 * Alles symbolisch; keine Menschenmengen, keine echten Personen, keine Einsatzkarten.
 */

export type V3 = [number, number, number];
export type WeltObjekt = {depth: number; node: React.ReactNode};

const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
	return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

const NEAR = 6;

/** Strecke a–b als Bildschirmstrecke [x1, y1, x2, y2], an der Nahebene geschnitten (oder null). */
export const weltLinie = (c: WorldCam, a: V3, b: V3): [number, number, number, number] | null => {
	let qa = worldToCam(c, a);
	let qb = worldToCam(c, b);
	if (qa[2] < NEAR && qb[2] < NEAR) return null;
	const cut = (p: V3, q: V3): V3 => {
		const t = (NEAR - p[2]) / (q[2] - p[2]);
		return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, NEAR];
	};
	if (qa[2] < NEAR) qa = cut(qa, qb);
	if (qb[2] < NEAR) qb = cut(qb, qa);
	const f = c.f ?? 1000;
	const sx = (q: V3) => (c.cx ?? 540) + (f * q[0]) / q[2];
	const sy = (q: V3) => (c.cy ?? 960) - (f * q[1]) / q[2];
	return [sx(qa), sy(qa), sx(qb), sy(qb)];
};

/** Sortiert und zeichnet Weltobjekte (hinten zuerst). */
export const WeltObjekte: React.FC<{objs: WeltObjekt[]; width?: number; height?: number}> = ({objs, width = 1080, height = 1920}) => (
	<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
		{[...objs].sort((a, b) => b.depth - a.depth).map((o) => o.node)}
	</svg>
);

/* ------------------------------------------------------------------ Hintergrund */

export type DatenRaumProps = {
	camera: WorldCam;
	t?: number;
	/** Rasterweite in Welteinheiten. */
	grid?: number;
	/** 0–1 Sichtbarkeit des Rasters. */
	raster?: number;
	/** Grundton des Himmels/Bodens (Episode kann ihn leicht tönen). */
	tone?: 'navy' | 'petrol';
	width?: number;
	height?: number;
};

export const DatenRaumHintergrund: React.FC<DatenRaumProps> = ({camera: c, t = 0, grid = 20, raster = 1, tone = 'navy', width = 1080, height = 1920}) => {
	const f = c.f ?? 1000;
	const horizon = (c.cy ?? 960) - f * Math.tan((c.pitch * Math.PI) / 180);
	const lines: React.ReactNode[] = [];
	const R = 1400;
	const gx = Math.round(c.x / grid) * grid;
	const gz = Math.round(c.z / grid) * grid;
	const line = (a: V3, b: V3, key: string) => {
		const seg = weltLinie(c, a, b);
		if (!seg) return;
		const mid: V3 = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
		const d = Math.max(0, worldToCam(c, mid)[2]);
		const o = Math.max(0, Math.min(1, 1 - d / R)) ** 1.4;
		if (o < 0.02) return;
		lines.push(<line key={key} x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={withAlpha(tone === 'petrol' ? '#7FE0D0' : '#8FB0FF', 0.2 * o * raster)} strokeWidth={1.2} />);
	};
	for (let i = -40; i <= 40; i++) {
		line([gx + i * grid, 0, gz - 200], [gx + i * grid, 0, gz + R], `gx${i}`);
	}
	for (let j = -10; j <= 70; j++) {
		line([gx - 800, 0, gz + j * grid], [gx + 800, 0, gz + j * grid], `gz${j}`);
	}
	const sky = tone === 'petrol' ? ['#050B18', '#0B1E33', '#133149'] : ['#060818', '#0D1434', '#1B2659'];
	return (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="dr-sky" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={sky[0]} />
					<stop offset="0.7" stopColor={sky[1]} />
					<stop offset="1" stopColor={sky[2]} />
				</linearGradient>
				<linearGradient id="dr-floor" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={tone === 'petrol' ? '#0D2333' : '#121B44'} />
					<stop offset="1" stopColor="#04060F" />
				</linearGradient>
				<linearGradient id="dr-haze" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0" stopColor={withAlpha('#7F95E8', 0)} />
					<stop offset="0.5" stopColor={withAlpha('#7F95E8', 0.22)} />
					<stop offset="1" stopColor={withAlpha('#7F95E8', 0)} />
				</linearGradient>
			</defs>
			<rect x={0} y={0} width={width} height={Math.max(0, Math.min(height, horizon))} fill="url(#dr-sky)" />
			<rect x={0} y={Math.max(0, horizon)} width={width} height={Math.max(0, height - horizon)} fill="url(#dr-floor)" />
			{/* schwache „Sterne“ = Datenpunkte am Himmel, ruhig flimmernd */}
			{new Array(70).fill(0).map((_, i) => {
				const x = random(`drs-x${i}`) * width;
				const y = random(`drs-y${i}`) * Math.max(0, horizon - 40);
				return <circle key={`s${i}`} cx={x} cy={y} r={0.8 + random(`drs-r${i}`) * 1.3} fill={withAlpha('#C9D6FF', 0.15 + 0.25 * Math.abs(Math.sin(t / 40 + i)))} />;
			})}
			{lines}
			<rect x={0} y={horizon - 90} width={width} height={180} fill="url(#dr-haze)" />
		</svg>
	);
};

/* ------------------------------------------------------------------ Plattform */

export const plattform = (c: WorldCam, o: {key: string; x: number; z: number; r: number; h?: number; rise?: number; color?: string; edge?: string; glow?: number}): WeltObjekt | null => {
	const {x, z, r, h = 4, rise = 1, color = '#1C2A5E', edge = '#9EC2F0', glow = 1} = o;
	if (rise <= 0.001) return null;
	const y1 = -h + h * rise + 0.02;
	const y0 = y1 - h;
	const ring: V3[] = new Array(6).fill(0).map((_, i) => [x + r * Math.cos((i / 6) * Math.PI * 2 + Math.PI / 6), 0, z + r * Math.sin((i / 6) * Math.PI * 2 + Math.PI / 6)]);
	const camP: V3 = [c.x, c.y, c.z];
	const polys: React.ReactNode[] = [];
	ring.forEach((a, i) => {
		const b = ring[(i + 1) % 6];
		const nx = (a[0] + b[0]) / 2 - x;
		const nz = (a[2] + b[2]) / 2 - z;
		if (nx * (camP[0] - (a[0] + b[0]) / 2) + nz * (camP[2] - (a[2] + b[2]) / 2) <= 0) return;
		const p = worldPolygon(c, [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]]);
		if (p) polys.push(<polygon key={`s${i}`} points={p.d} fill={shade(color, 0.7 + 0.25 * Math.max(0, nx / r))} stroke={withAlpha(edge, 0.35)} strokeWidth={1} />);
	});
	const top = worldPolygon(c, ring.map((p) => [p[0], y1, p[2]] as V3));
	const inner = worldPolygon(c, ring.map((p) => [x + (p[0] - x) * 0.82, y1 + 0.01, z + (p[2] - z) * 0.82] as V3));
	const depth = worldToCam(c, [x, y1, z])[2];
	return {
		depth: depth + r * 0.4,
		node: (
			<g key={o.key}>
				{polys}
				{top ? <polygon points={top.d} fill={shade(color, 1.25)} stroke={withAlpha(edge, 0.55 + 0.4 * glow)} strokeWidth={3} strokeLinejoin="round" /> : null}
				{top ? <polygon points={top.d} fill="none" stroke={withAlpha(edge, 0.18 * glow)} strokeWidth={16} strokeLinejoin="round" /> : null}
				{inner ? <polygon points={inner.d} fill={withAlpha(edge, 0.06)} stroke={withAlpha(edge, 0.25)} strokeWidth={1.5} strokeDasharray="6 6" /> : null}
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Säule */

export type PrismaStil = 'solid' | 'ghost' | 'offen';

export const prisma = (c: WorldCam, o: {key: string; x: number; z: number; w: number; d?: number; h: number; y0?: number; stil: PrismaStil; color: string; t?: number}): WeltObjekt | null => {
	const {x, z, w, d = w, y0 = 0, stil, color, t = 0} = o;
	const h = Math.max(0, o.h);
	if (h < 0.05 && stil !== 'offen') return null;
	const hh = stil === 'offen' ? Math.max(h, 1) : h;
	const y1 = y0 + hh;
	const foot: V3[] = [
		[x - w / 2, y0, z - d / 2],
		[x + w / 2, y0, z - d / 2],
		[x + w / 2, y0, z + d / 2],
		[x - w / 2, y0, z + d / 2],
	];
	const camP: V3 = [c.x, c.y, c.z];
	const faces: {pts: V3[]; k: number; depth: number}[] = [];
	foot.forEach((a, i) => {
		const b = foot[(i + 1) % 4];
		const mx = (a[0] + b[0]) / 2;
		const mz = (a[2] + b[2]) / 2;
		const nx = mx - x;
		const nz = mz - z;
		if (nx * (camP[0] - mx) + nz * (camP[2] - mz) <= 0) return;
		const pts: V3[] = [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]];
		faces.push({pts, k: 0.62 + 0.38 * Math.max(0, -nz / (Math.hypot(nx, nz) || 1)) + 0.12 * Math.max(0, nx / (Math.hypot(nx, nz) || 1)), depth: worldToCam(c, [mx, (y0 + y1) / 2, mz])[2]});
	});
	const topPts = foot.map((p) => [p[0], y1, p[2]] as V3);
	const center = worldToCam(c, [x, (y0 + y1) / 2, z])[2];
	const id = `pr-${o.key}`;
	const nodes: React.ReactNode[] = [];
	faces.sort((a, b) => b.depth - a.depth).forEach((fc, i) => {
		const p = worldPolygon(c, fc.pts);
		if (!p) return;
		if (stil === 'solid') nodes.push(<polygon key={`f${i}`} points={p.d} fill={shade(color, fc.k * 0.95)} stroke={withAlpha('#FFFFFF', 0.25)} strokeWidth={1.2} />);
		else if (stil === 'ghost') nodes.push(<polygon key={`f${i}`} points={p.d} fill={withAlpha(color, 0.1 + 0.06 * fc.k)} stroke={withAlpha(color, 0.9)} strokeWidth={2.2} strokeDasharray="10 7" strokeLinejoin="round" />);
		else nodes.push(<polygon key={`f${i}`} points={p.d} fill={`url(#${id}-hatch)`} stroke={withAlpha(color, 0.75)} strokeWidth={2} strokeDasharray="5 8" mask={`url(#${id}-fade)`} />);
	});
	const top = worldPolygon(c, topPts);
	if (top && stil === 'solid') {
		nodes.push(<polygon key="top" points={top.d} fill={shade(color, 1.35)} stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={1.6} />);
		nodes.push(<polygon key="topglow" points={top.d} fill="none" stroke={withAlpha(color, 0.35 + 0.15 * Math.sin(t / 9))} strokeWidth={12} />);
	}
	if (top && stil === 'ghost') nodes.push(<polygon key="top" points={top.d} fill={withAlpha(color, 0.22)} stroke={color} strokeWidth={2.6} strokeDasharray="10 7" />);
	// Bildraum-Box für Schraffur/Maske der offenen Säule
	const pb = projectWorld(c, [x, y0, z]);
	const pt = projectWorld(c, [x, y1, z]);
	return {
		depth: center,
		node: (
			<g key={o.key}>
				{stil === 'offen' && pb && pt ? (
					<defs>
						<pattern id={`${id}-hatch`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
							<rect width={14} height={14} fill={withAlpha(color, 0.06)} />
							<line x1={0} y1={0} x2={0} y2={14} stroke={withAlpha(color, 0.45)} strokeWidth={3} />
						</pattern>
						<linearGradient id={`${id}-grad`} x1="0" x2="0" y1={pt.y} y2={pb.y} gradientUnits="userSpaceOnUse">
							<stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
							<stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0.8} />
							<stop offset="1" stopColor="#FFFFFF" stopOpacity={1} />
						</linearGradient>
						<mask id={`${id}-fade`} maskUnits="userSpaceOnUse" x={0} y={0} width={4000} height={4000}>
							<rect x={0} y={0} width={4000} height={4000} fill={`url(#${id}-grad)`} />
						</mask>
					</defs>
				) : null}
				{nodes}
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Figuren */

/** Neutrales Personensymbol (Kopf + Körper), Fußpunkt (0, 0), Höhe 1. */
const FIG = 'M0,-0.86 a0.13,0.13 0 1,0 0.0001,0 Z M-0.2,0 L-0.2,-0.42 Q-0.2,-0.66 0,-0.66 Q0.2,-0.66 0.2,-0.42 L0.2,0 Z';

export const figurenRaster = (
	c: WorldCam,
	o: {key: string; x: number; z: number; y?: number; n: number; spalten: number; abstand: number; groesse: number; hohl: boolean; color: string; on?: number; seed?: string},
): WeltObjekt[] => {
	const {x, z, y = 0, n, spalten, abstand, groesse, hohl, color, on = 1, seed = o.key} = o;
	const reihen = Math.ceil(n / spalten);
	const out: WeltObjekt[] = [];
	const shown = Math.round(n * Math.max(0, Math.min(1, on)));
	for (let i = 0; i < shown; i++) {
		const col = i % spalten;
		const row = Math.floor(i / spalten);
		const wx = x + (col - (spalten - 1) / 2) * abstand + (random(`${seed}-jx${i}`) - 0.5) * abstand * 0.12;
		const wz = z + (row - (reihen - 1) / 2) * abstand * 0.95;
		const p = projectWorld(c, [wx, y, wz]);
		if (!p) continue;
		const s = groesse * p.scale;
		if (s < 1.5) continue;
		const pop = Math.min(1, (n * on - i) * 1.5);
		out.push({
			depth: p.depth,
			node: (
				<path
					key={`${o.key}-${i}`}
					d={FIG}
					transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${(s * (0.7 + 0.3 * pop)).toFixed(2)})`}
					fill={hohl ? withAlpha(color, 0.1) : color}
					stroke={hohl ? color : withAlpha('#FFFFFF', 0.5)}
					strokeWidth={hohl ? 0.06 : 0.03}
					strokeDasharray={hohl ? '0.09 0.06' : undefined}
					opacity={pop}
				/>
			),
		});
	}
	return out;
};

/* ------------------------------------------------------------------ Lichtsäule */

export const lichtSaeule = (c: WorldCam, o: {key: string; x: number; z: number; r: number; h: number; color: string; o?: number}): WeltObjekt | null => {
	const b = projectWorld(c, [o.x, 0, o.z]);
	const t = projectWorld(c, [o.x, o.h, o.z]);
	if (!b || !t) return null;
	const rb = o.r * b.scale;
	const rt = o.r * 0.35 * t.scale;
	const id = `ls-${o.key}`;
	return {
		depth: b.depth + o.r * 2,
		node: (
			<g key={o.key} opacity={o.o ?? 1}>
				<defs>
					<linearGradient id={id} x1="0" x2="0" y1={t.y} y2={b.y} gradientUnits="userSpaceOnUse">
						<stop offset="0" stopColor={o.color} stopOpacity={0} />
						<stop offset="1" stopColor={o.color} stopOpacity={0.28} />
					</linearGradient>
				</defs>
				<polygon points={`${b.x - rb},${b.y} ${b.x + rb},${b.y} ${t.x + rt},${t.y} ${t.x - rt},${t.y}`} fill={`url(#${id})`} />
				<ellipse cx={b.x} cy={b.y} rx={rb} ry={rb * 0.22} fill={withAlpha(o.color, 0.22)} />
			</g>
		),
	};
};

/* ------------------------------------------------------------------ Landesplatte aus Geo-Koordinaten */

export type GeoOrigin = {lon: number; lat: number; k: number; x?: number; z?: number};

/** Geo → Welt (gleichabstandsnah, für Landesgröße ausreichend): x = Ost, z = Nord (vom Betrachter weg). `k` = Einheiten pro km. */
export const geoToWelt = (o: GeoOrigin, lon: number, lat: number): [number, number] => [
	(o.x ?? 0) + (lon - o.lon) * 111.32 * Math.cos((o.lat * Math.PI) / 180) * o.k,
	(o.z ?? 0) + (lat - o.lat) * 110.57 * o.k,
];

export const landesPlatte = (
	c: WorldCam,
	o: {key: string; ring: [number, number][]; origin: GeoOrigin; h: number; rise?: number; top: string; side: string; edge: string; glow?: number},
): WeltObjekt | null => {
	const rise = o.rise ?? 1;
	if (rise <= 0.001) return null;
	const y1 = o.h * rise;
	const pts = o.ring.map(([lon, lat]) => geoToWelt(o.origin, lon, lat));
	const camP: V3 = [c.x, c.y, c.z];
	let area = 0;
	for (let i = 0; i < pts.length; i++) area += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
	const sgn = area > 0 ? -1 : 1;
	const walls: {d: string; depth: number; k: number}[] = [];
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i];
		const b = pts[(i + 1) % pts.length];
		const nx = sgn * (b[1] - a[1]);
		const nz = sgn * -(b[0] - a[0]);
		const mx = (a[0] + b[0]) / 2;
		const mz = (a[1] + b[1]) / 2;
		if (nx * (camP[0] - mx) + nz * (camP[2] - mz) <= 0) continue;
		const p = worldPolygon(c, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]);
		if (p) walls.push({...p, k: 0.65 + 0.35 * Math.max(0, -nz / (Math.hypot(nx, nz) || 1))});
	}
	const top = worldPolygon(c, pts.map(([x, z]) => [x, y1, z] as V3));
	const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
	const cz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
	return {
		depth: worldToCam(c, [cx, y1, cz])[2] + 400,
		node: (
			<g key={o.key}>
				{walls
					.sort((a, b) => b.depth - a.depth)
					.map((w, i) => (
						<polygon key={i} points={w.d} fill={shade(o.side, w.k)} stroke={shade(o.side, w.k * 1.1)} strokeWidth={0.8} />
					))}
				{top ? <polygon points={top.d} fill={o.top} stroke={o.edge} strokeWidth={3.5} strokeLinejoin="round" /> : null}
				{top ? <polygon points={top.d} fill="none" stroke={withAlpha(o.edge, 0.22 * (o.glow ?? 1))} strokeWidth={18} strokeLinejoin="round" /> : null}
			</g>
		),
	};
};
