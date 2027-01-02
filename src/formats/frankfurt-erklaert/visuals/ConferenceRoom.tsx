import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {withAlpha} from '../../../lib/color';
import {useSvgId} from '../../../lib/svg';

/**
 * Wiederverwendbare Konferenz-/Workshop-Welt (Format B, ab #26 „Bundesweite Konferenz“, FrankfurtRedNews): ein Saal in echter Zentralperspektive
 * (reines SVG, 2,5D) mit Rückwand (Fensterband mit Nachtsilhouette + Projektionsfläche mit abstraktem Netzwerk), Parkett, Deckenleuchten,
 * vier Workshop-Inseln (runde Tische, Stühle, Flipcharts) und abstrakten, gesichtslosen Sitzfiguren.
 * Immer als SYMBOLISCHE DARSTELLUNG kennzeichnen: keine echte Veranstaltung, kein echter Raum, keine Teilnehmerzahl (Zahl der Figuren ist Deko).
 * Kamera: `cam.z` fährt in den Saal (Dolly), `cam.x` schwenkt seitlich, `cam.y` = Augenhöhe. `focus` hebt eine Insel hervor (Lichtkreis, Lampe heller).
 * Beschriftungen gehören NICHT in das SVG, sondern als 2D-Ebene darüber – Position per `conferencePoint`.
 */

export type ConferenceCam = {x: number; z: number; y?: number};
export const CONF_ROOM = {w: 12, h: 8, d: 32, f: 1000, horizon: 760, eye: 4.2} as const;
/** Workshop-Inseln (Bodenkoordinaten x/z in m), Reihenfolge = Reihenfolge der Themenkarten in der Szene. */
export const CONF_STATIONS = [
	{x: -5.4, z: 12.5},
	{x: 5.4, z: 12.5},
	{x: -4.6, z: 21},
	{x: 4.6, z: 21},
] as const;

export const conferenceProject = (cam: ConferenceCam) => (x: number, y: number, z: number): [number, number] => {
	const dz = Math.max(0.35, z - cam.z);
	const eye = cam.y ?? CONF_ROOM.eye;
	return [540 + (CONF_ROOM.f * (x - cam.x)) / dz, CONF_ROOM.horizon - (CONF_ROOM.f * (y - eye)) / dz];
};

/** Bildschirmpunkt über einer Insel (für 2D-Beschriftungen über dem Saal). */
export const conferencePoint = (cam: ConferenceCam, i: number, y = 3.6): [number, number] => {
	const s = CONF_STATIONS[Math.max(0, Math.min(CONF_STATIONS.length - 1, i))];
	return conferenceProject(cam)(s.x, y, s.z);
};

const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';

export type ConferenceRoomProps = {
	cam: ConferenceCam;
	/** Hervorgehobene Insel (Index in CONF_STATIONS, −1 = keine). */
	focus?: number;
	/** Farben der vier Inseln (Flipchart, Lichtkreis). */
	colors?: readonly string[];
	/** 0…1: wie stark die Inseln „belegt“ sind (abstrakte Figuren; Deko, keine Zahl). */
	people?: number;
	/** 0…1: Raumlicht (Deckenleuchten, Projektion). */
	light?: number;
	seed?: string;
};

const DEFAULT_COLORS = ['#7FD6FF', '#FFC857', '#B794F6', '#3DDC97'];

/** Mindestabstand (Saal-Einheiten) zwischen Kamera und Figur/Stuhl/Insel. */
const NEAR_CULL = 2.2;

export const ConferenceRoom: React.FC<ConferenceRoomProps> = ({cam, focus = -1, colors = DEFAULT_COLORS, people = 0.6, light = 1, seed = 'conf'}) => {
	const frame = useCurrentFrame();
	const id = useSvgId('conf');
	const P = conferenceProject(cam);
	const {w: W, h: H, d: D} = CONF_ROOM;
	const near = cam.z + 1.1;
	const sWall = CONF_ROOM.f / (D - cam.z);

	// Rückwand-Silhouette (Fensterband): deterministische Hochhäuser in Wandkoordinaten
	const towers = React.useMemo(
		() =>
			new Array(26).fill(0).map((_, i) => {
				const x = -11.6 + i * 0.9 + random(`${seed}-tx-${i}`) * 0.3;
				const hgt = 0.8 + random(`${seed}-th-${i}`) * (i % 7 === 3 ? 4.2 : 2.4);
				return {x, w: 0.55 + random(`${seed}-tw-${i}`) * 0.45, h: hgt, lit: random(`${seed}-tl-${i}`)};
			}),
		[seed],
	);

	// Stühle + Figuren je Insel (6 Plätze; belegt per Zufall, deterministisch)
	const seats = React.useMemo(
		() =>
			CONF_STATIONS.map((st, si) =>
				new Array(6).fill(0).map((_, k) => {
					const a = (k / 6) * Math.PI * 2 + 0.35 + si * 0.2;
					return {x: st.x + Math.cos(a) * 2.05, z: st.z + Math.sin(a) * 1.55, a, r: random(`${seed}-p-${si}-${k}`), tone: random(`${seed}-c-${si}-${k}`)};
				}),
			),
		[seed],
	);

	const wall = (x0: number, x1: number, y0: number, y1: number, z: number) =>
		poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]);

	// Elemente pro Insel – von hinten nach vorn zeichnen
	const order = CONF_STATIONS.map((s, i) => ({s, i})).sort((a, b) => b.s.z - a.s.z);
	const flick = 0.92 + 0.08 * Math.sin(frame / 9);

	const figure = (x: number, z: number, tone: number) => {
		// Nahbereich ausblenden: zu nah an der Kamera würden Figuren übergroß angeschnitten
		if (z - cam.z < NEAR_CULL) return null;
		const [hx, hy] = P(x, 1.95, z);
		const [bx, by] = P(x, 0.95, z);
		const sc = CONF_ROOM.f / Math.max(0.35, z - cam.z);
		const sw = 0.46 * sc;
		const col = tone > 0.5 ? '#2C3780' : '#33295F';
		return (
			<g>
				<path d={`M${bx - sw},${by} C${bx - sw},${hy + 0.55 * sc} ${bx - sw * 0.55},${hy + 0.36 * sc} ${bx},${hy + 0.34 * sc} C${bx + sw * 0.55},${hy + 0.36 * sc} ${bx + sw},${hy + 0.55 * sc} ${bx + sw},${by} Z`} fill={col} stroke={withAlpha('#9FB4FF', 0.55)} strokeWidth={Math.max(1, sc * 0.03)} />
				<circle cx={hx} cy={hy} r={0.24 * sc} fill={col} stroke={withAlpha('#9FB4FF', 0.55)} strokeWidth={Math.max(1, sc * 0.03)} />
			</g>
		);
	};

	const chair = (x: number, z: number) => {
		if (z - cam.z < NEAR_CULL) return null;
		const sc = CONF_ROOM.f / Math.max(0.35, z - cam.z);
		const [sx, sy] = P(x, 0.78, z);
		const [, fy] = P(x, 0, z);
		return (
			<g>
				<line x1={sx} x2={sx} y1={sy} y2={fy} stroke="#1A2050" strokeWidth={Math.max(1, sc * 0.07)} />
				<rect x={sx - 0.32 * sc} y={sy - 0.08 * sc} width={0.64 * sc} height={0.16 * sc} rx={0.06 * sc} fill="#232B66" stroke={withAlpha('#9FB4FF', 0.3)} strokeWidth={1} />
				<rect x={sx - 0.3 * sc} y={sy - 0.85 * sc} width={0.6 * sc} height={0.7 * sc} rx={0.1 * sc} fill="#1C2358" stroke={withAlpha('#9FB4FF', 0.28)} strokeWidth={1} />
			</g>
		);
	};

	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1B2160" />
					<stop offset="1" stopColor="#121646" />
				</linearGradient>
				<linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#2A2350" />
					<stop offset="1" stopColor="#3A2C55" />
				</linearGradient>
				<linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#0B0E33" />
					<stop offset="1" stopColor="#26306E" />
				</linearGradient>
				<radialGradient id={`${id}-pool`}>
					<stop offset="0" stopColor="#FFE2A8" stopOpacity={0.45} />
					<stop offset="1" stopColor="#FFE2A8" stopOpacity={0} />
				</radialGradient>
				<radialGradient id={`${id}-screen`}>
					<stop offset="0" stopColor="#7FD6FF" stopOpacity={0.35} />
					<stop offset="1" stopColor="#7FD6FF" stopOpacity={0} />
				</radialGradient>
			</defs>
			{/* Decke, Wände, Boden */}
			<path d={poly([P(-W, H, near), P(W, H, near), P(W, H, D), P(-W, H, D)])} fill="#0D1033" />
			<path d={poly([P(-W, 0, near), P(-W, 0, D), P(-W, H, D), P(-W, H, near)])} fill="#141A4C" />
			<path d={poly([P(W, 0, near), P(W, 0, D), P(W, H, D), P(W, H, near)])} fill="#141A4C" />
			<path d={wall(-W, W, 0, H, D)} fill={`url(#${id}-wall)`} />
			<path d={poly([P(-W, 0, near), P(W, 0, near), P(W, 0, D), P(-W, 0, D)])} fill={`url(#${id}-floor)`} />
			{/* Parkett */}
			<g stroke={withAlpha('#FFFFFF', 0.05)} strokeWidth={1.5}>
				{new Array(13).fill(0).map((_, i) => {
					const x = -W + i * 2;
					const [ax, ay] = P(x, 0, near);
					const [bx, by] = P(x, 0, D);
					return <line key={`pl${i}`} x1={ax} y1={ay} x2={bx} y2={by} />;
				})}
				{new Array(16).fill(0).map((_, i) => {
					const z = 2 + i * 2;
					if (z <= near) return null;
					const [ax, ay] = P(-W, 0, z);
					const [bx, by] = P(W, 0, z);
					return <line key={`pz${i}`} x1={ax} y1={ay} x2={bx} y2={by} />;
				})}
			</g>
			{/* Deckenpaneele */}
			{[8, 14, 20, 26].map((z) =>
				z > near ? <path key={`cp${z}`} d={poly([P(-3, H - 0.01, z), P(3, H - 0.01, z), P(3, H - 0.01, z + 1.2), P(-3, H - 0.01, z + 1.2)])} fill={withAlpha('#FFE9C2', 0.18 * light * flick)} /> : null,
			)}
			{/* Seitenwände: Pinnwände mit abstrakten Zetteln */}
			{[-1, 1].map((side) =>
				[6, 15, 24].map((z, k) => {
					if (z < near) return null;
					const x = side * (W - 0.02);
					return (
						<g key={`pin${side}${z}`}>
							<path d={poly([P(x, 2.2, z), P(x, 2.2, z + 3.2), P(x, 5.4, z + 3.2), P(x, 5.4, z)])} fill="#20286A" stroke={withAlpha('#9FB4FF', 0.25)} strokeWidth={1.5} />
							{[0, 1, 2].map((j) => {
								const zz = z + 0.4 + j * 0.95;
								const yy = 3.1 + ((j + k) % 2) * 1.1;
								return <path key={j} d={poly([P(x, yy, zz), P(x, yy, zz + 0.7), P(x, yy + 0.8, zz + 0.7), P(x, yy + 0.8, zz)])} fill={withAlpha(colors[(j + k) % colors.length], 0.55)} />;
							})}
						</g>
					);
				}),
			)}
			{/* Fensterband links/rechts mit Nachtsilhouette */}
			{[
				[-11.4, -4.4],
				[4.4, 11.4],
			].map(([x0, x1], wi) => (
				<g key={`win${wi}`}>
					<path d={wall(x0, x1, 2.0, 6.9, D - 0.01)} fill={`url(#${id}-sky)`} stroke="#3A4A9A" strokeWidth={3} />
					{towers
						.filter((t) => t.x > x0 && t.x + t.w < x1)
						.map((t, i) => {
							const [ax, ay] = P(t.x, 2.0 + t.h, D - 0.02);
							const hpx = t.h * sWall;
							return (
								<g key={i}>
									<rect x={ax} y={ay} width={t.w * sWall} height={hpx} fill="#0A0D2A" />
									{t.lit > 0.35 ? <rect x={ax + t.w * sWall * 0.3} y={ay + hpx * 0.2} width={t.w * sWall * 0.18} height={hpx * 0.5} fill={withAlpha('#FFD98A', 0.35 + 0.15 * Math.sin(frame / 15 + i))} /> : null}
								</g>
							);
						})}
					{[0.25, 0.5, 0.75].map((t) => {
						const x = x0 + (x1 - x0) * t;
						const [ax, ay] = P(x, 2.0, D - 0.02);
						const [, by] = P(x, 6.9, D - 0.02);
						return <line key={t} x1={ax} x2={ax} y1={ay} y2={by} stroke="#3A4A9A" strokeWidth={3} />;
					})}
				</g>
			))}
			{/* Projektionsfläche mit abstraktem Netzwerk („Austausch“) */}
			{(() => {
				const [sx0, sy0] = P(-3.4, 6.5, D - 0.03);
				const [sx1, sy1] = P(3.4, 2.4, D - 0.03);
				const wpx = sx1 - sx0;
				const hpx = sy1 - sy0;
				const nodes = [
					[0.2, 0.35],
					[0.42, 0.22],
					[0.62, 0.4],
					[0.8, 0.25],
					[0.32, 0.68],
					[0.55, 0.72],
					[0.78, 0.66],
				];
				const links = [
					[0, 1],
					[1, 2],
					[2, 3],
					[0, 4],
					[4, 5],
					[5, 2],
					[5, 6],
					[6, 3],
					[1, 5],
				];
				return (
					<g>
						<ellipse cx={(sx0 + sx1) / 2} cy={(sy0 + sy1) / 2} rx={wpx * 0.9} ry={hpx * 1.1} fill={`url(#${id}-screen)`} opacity={light} />
						<rect x={sx0} y={sy0} width={wpx} height={hpx} rx={6} fill="#E8EEFF" opacity={0.12 + 0.1 * light} stroke={withAlpha('#BFD3FF', 0.6)} strokeWidth={3} />
						{links.map(([a, b], i) => (
							<line key={i} x1={sx0 + nodes[a][0] * wpx} y1={sy0 + nodes[a][1] * hpx} x2={sx0 + nodes[b][0] * wpx} y2={sy0 + nodes[b][1] * hpx} stroke={withAlpha('#BFE9FF', 0.55)} strokeWidth={2.5} strokeDasharray="8 6" strokeDashoffset={-frame * 0.8} />
						))}
						{nodes.map(([nx, ny], i) => (
							<circle key={i} cx={sx0 + nx * wpx} cy={sy0 + ny * hpx} r={Math.max(4, wpx * 0.025) * (0.9 + 0.15 * Math.sin(frame / 8 + i))} fill={colors[i % colors.length]} />
						))}
					</g>
				);
			})()}
			{/* Inseln */}
			{order.map(({s, i}) => {
				const col = colors[i % colors.length];
				const isF = i === focus;
				if (s.z - cam.z < NEAR_CULL + 0.8) return null;
				const sc = CONF_ROOM.f / Math.max(0.35, s.z - cam.z);
				const [cx, cy] = P(s.x, 1.0, s.z);
				const [, cyBack] = P(s.x, 1.0, s.z + 1.25);
				const [, cyFront] = P(s.x, 1.0, s.z - 1.25);
				const rx = 1.6 * sc;
				const ry = Math.max(4, (cyFront - cyBack) / 2);
				const [fx, fy] = P(s.x, 0, s.z);
				const [, fyB] = P(s.x, 0, s.z + 2.6);
				const [, fyF] = P(s.x, 0, s.z - 2.6);
				const back = seats[i].filter((p) => p.z > s.z);
				const front = seats[i].filter((p) => p.z <= s.z);
				const fcX = s.x + (s.x < 0 ? -2.9 : 2.9);
				const [ex, ey] = P(fcX, 2.9, s.z + 1.6);
				const [, eyB] = P(fcX, 0, s.z + 1.6);
				const esc = CONF_ROOM.f / Math.max(0.35, s.z + 1.6 - cam.z);
				const [lx, ly] = P(s.x, 6.7, s.z);
				const [, lyTop] = P(s.x, H, s.z);
				const lampOn = (isF ? 1 : 0.55) * light;
				return (
					<g key={i}>
						{/* Lichtkegel + Bodenkreis */}
						<path d={`M${lx - 0.25 * sc},${ly} L${cx - rx * 1.1},${cy} L${cx + rx * 1.1},${cy} L${lx + 0.25 * sc},${ly} Z`} fill={withAlpha('#FFE2A8', 0.07 * lampOn)} />
						<ellipse cx={fx} cy={fy} rx={2.8 * sc} ry={Math.max(4, (fyF - fyB) / 2)} fill={`url(#${id}-pool)`} opacity={lampOn} />
						{isF ? <ellipse cx={fx} cy={fy} rx={2.7 * sc} ry={Math.max(4, (fyF - fyB) / 2)} fill="none" stroke={col} strokeWidth={Math.max(2, sc * 0.06)} opacity={0.6 + 0.4 * Math.sin(frame / 6)} /> : null}
						{/* Flipchart */}
						<line x1={ex - 0.45 * esc} y1={ey + 0.2 * esc} x2={ex - 0.6 * esc} y2={eyB} stroke="#5A6AB8" strokeWidth={Math.max(1.5, esc * 0.05)} />
						<line x1={ex + 0.45 * esc} y1={ey + 0.2 * esc} x2={ex + 0.6 * esc} y2={eyB} stroke="#5A6AB8" strokeWidth={Math.max(1.5, esc * 0.05)} />
						<rect x={ex - 0.62 * esc} y={ey - 0.9 * esc} width={1.24 * esc} height={1.55 * esc} rx={0.05 * esc} fill="#EEF2FF" opacity={0.92} stroke={isF ? col : withAlpha('#9FB4FF', 0.4)} strokeWidth={isF ? Math.max(2, esc * 0.05) : 1.5} />
						{[0.25, 0.45, 0.65].map((t, k) => (
							<rect key={k} x={ex - 0.48 * esc} y={ey - 0.9 * esc + t * 1.55 * esc} width={(0.96 - k * 0.22) * esc} height={0.09 * esc} rx={0.04 * esc} fill={withAlpha(col, 0.85)} />
						))}
						{/* Stühle hinter dem Tisch */}
						{back
							.sort((a, b) => b.z - a.z)
							.map((p, k) => (
								<g key={`b${k}`}>
									{chair(p.x, p.z)}
									{p.r < people ? figure(p.x, p.z, p.tone) : null}
								</g>
							))}
						{/* Tisch */}
						<line x1={cx} x2={cx} y1={cy} y2={fy} stroke="#1A2050" strokeWidth={Math.max(2, sc * 0.12)} />
						<ellipse cx={cx} cy={cy + Math.max(3, sc * 0.06)} rx={rx} ry={ry} fill="#1A2050" />
						<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3A4690" stroke={isF ? col : withAlpha('#9FB4FF', 0.45)} strokeWidth={isF ? Math.max(2, sc * 0.05) : 1.5} />
						{[-0.6, 0.15, 0.7].map((dx, k) => {
							const [px, py] = P(s.x + dx, 1.01, s.z + (k - 1) * 0.35);
							return <rect key={k} x={px - 0.22 * sc} y={py - 0.08 * sc} width={0.44 * sc} height={0.16 * sc} rx={0.03 * sc} fill={k === 1 ? withAlpha(col, 0.8) : '#E9EEFF'} opacity={0.85} />;
						})}
						{/* Stühle vor dem Tisch */}
						{front
							.sort((a, b) => b.z - a.z)
							.map((p, k) => (
								<g key={`f${k}`}>
									{chair(p.x, p.z)}
									{p.r < people ? figure(p.x, p.z, p.tone) : null}
								</g>
							))}
						{/* Pendelleuchte */}
						<line x1={lx} x2={lx} y1={lyTop} y2={ly} stroke="#3A4690" strokeWidth={Math.max(1, sc * 0.03)} />
						<path d={`M${lx - 0.42 * sc},${ly + 0.18 * sc} L${lx - 0.2 * sc},${ly - 0.05 * sc} L${lx + 0.2 * sc},${ly - 0.05 * sc} L${lx + 0.42 * sc},${ly + 0.18 * sc} Z`} fill="#2C3780" />
						<ellipse cx={lx} cy={ly + 0.2 * sc} rx={0.34 * sc} ry={0.07 * sc} fill={withAlpha('#FFE9C2', 0.5 + 0.5 * lampOn * flick)} />
					</g>
				);
			})}
		</svg>
	);
};
