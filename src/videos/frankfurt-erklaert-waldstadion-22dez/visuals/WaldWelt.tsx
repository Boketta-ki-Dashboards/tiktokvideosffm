import React from 'react';
import {random} from 'remotion';
import {MainWelt, type Obj, suedUfer} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {projectWorld, type WorldCam, worldPolygon, worldToCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {ArenaG, type ArenaProps, orbitCam} from './Arena';

/**
 * #41 – eine zusammenhängende Welt: Skyline und Main aus `MainWelt` (z = Norden), südlich davon Stadtwald und Arena-Modell (`ARENA_POS`).
 * Die Entfernung Innenstadt–Stadion ist verkürzt (real rund 5 km) – schematische Flugwelt, KEINE Karte. Der Stadtwald besteht aus
 * deterministischen Baumgruppen (Laub-/Nadelbäume in mehreren Tönen), keine reale Waldgrenze, keine realen Wege.
 */

type V3 = [number, number, number];
export const ARENA_POS = {x: -640, z: -2050} as const;
const A = ARENA_POS;
const WALD_NORD = -1080;

/** Kamera relativ zur Arena (0° = Blick nach Norden mit Skyline im Hintergrund, 180° = Blick nach Süden). */
export const arenaCam = (deg: number, dist: number, y: number, o: Parameters<typeof orbitCam>[3] = {}): WorldCam => {
	const c = orbitCam(deg, dist, y, o);
	return {...c, x: c.x + A.x, z: c.z + A.z};
};
/** Weltkamera → lokale Kamera des Arena-Modells. */
export const lokal = (c: WorldCam): WorldCam => ({...c, x: c.x - A.x, z: c.z - A.z});
/** Bildpunkt eines Punkts in Arena-Koordinaten. */
export const arenaPunkt = (c: WorldCam, p: V3) => projectWorld(lokal(c), p);

type Baum = {x: number; z: number; r: number; h: number; ton: number; nadel: boolean; seed: number};
const BAEUME: Baum[] = (() => {
	const out: Baum[] = [];
	const push = (x: number, z: number, i: number, big: number) => {
		if (z > WALD_NORD + 20 * Math.sin(x / 90)) return;
		const dx = x - A.x;
		const dz = z - A.z;
		if ((dx / 205) ** 2 + (dz / 182) ** 2 < 1) return;
		out.push({x, z, r: (7 + 6 * random(`w41b-r${i}`)) * big, h: 11 + 9 * random(`w41b-h${i}`), ton: random(`w41b-t${i}`), nadel: random(`w41b-n${i}`) < 0.36, seed: i});
	};
	let i = 0;
	// dichter Ring um das Stadion
	for (let gx = -760; gx <= 760; gx += 25) for (let gz = -760; gz <= 760; gz += 25) {
		i++;
		const d = Math.hypot(gx, gz);
		if (d > 760) continue;
		if (random(`w41b-k${i}`) < 0.1 + 0.25 * (d / 760)) continue;
		push(A.x + gx + (random(`w41b-x${i}`) - 0.5) * 22, A.z + gz + (random(`w41b-z${i}`) - 0.5) * 22, i, 1);
	}
	// weiter Stadtwald
	for (let gx = -2600; gx <= 2400; gx += 62) for (let gz = -2300; gz <= 960; gz += 62) {
		i++;
		if (Math.hypot(gx, gz) < 745) continue;
		push(A.x + gx + (random(`w41b-x${i}`) - 0.5) * 58, A.z + gz + (random(`w41b-z${i}`) - 0.5) * 58, i, 2.5);
	}
	return out;
})();

/** Häuserblöcke zwischen Main und Stadtwald (Sachsenhausen, schematisch – keine realen Grundrisse). */
type Haus = {x: number; z: number; w: number; d: number; h: number; seed: number};
const HAEUSER: Haus[] = (() => {
	const out: Haus[] = [];
	let i = 0;
	for (let x = -1500; x <= 1150; x += 64) for (let z = -1020; z <= -190; z += 58) {
		i++;
		if (random(`w41h-k${i}`) < 0.2 || z > suedUfer(x) - 95) continue;
		out.push({x: x + (random(`w41h-x${i}`) - 0.5) * 18, z: z + (random(`w41h-z${i}`) - 0.5) * 14, w: 26 + 22 * random(`w41h-w${i}`), d: 16 + 16 * random(`w41h-d${i}`), h: 10 + 13 * random(`w41h-h${i}`), seed: i});
	}
	return out;
})();
const haeuser = (c: WorldCam): Obj[] => {
	const out: Obj[] = [];
	for (const h of HAEUSER) {
		const m = projectWorld(c, [h.x, h.h, h.z]);
		if (!m || m.depth < 26 || m.scale < 0.16 || m.x < -260 || m.x > 1340 || m.y < -200 || m.y > 2200) continue;
		const [x0, x1, z0, z1] = [h.x - h.w / 2, h.x + h.w / 2, h.z - h.d / 2, h.z + h.d / 2];
		const f = (pts: V3[], fill: string, key: string) => {
			const p = worldPolygon(c, pts);
			return p ? <polygon key={key} points={p.d} fill={fill} stroke="rgba(150,170,240,0.16)" strokeWidth={0.8} /> : null;
		};
		const wand = (a: V3, b: V3, key: string, k: number) => {
			const n = 3;
			const els: React.ReactNode[] = [f([a, b, [b[0], h.h, b[2]], [a[0], h.h, a[2]]], k > 0.5 ? '#24284C' : '#1C2040', key)];
			if (m.scale > 0.4) for (let r = 0; r < n; r++) {
				const y = (h.h * (r + 0.55)) / n;
				const p = projectWorld(c, [a[0], y, a[2]]);
				const q = projectWorld(c, [b[0], y, b[2]]);
				if (p && q && random(`w41h-f${h.seed}-${key}-${r}`) > 0.25) els.push(<line key={`${key}${r}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#FFD9A0" strokeOpacity={0.35 + 0.5 * random(`w41h-o${h.seed}-${key}-${r}`)} strokeWidth={Math.max(0.8, 1.5 * m.scale)} strokeDasharray={`${Math.max(1, 1.6 * m.scale)} ${Math.max(1.4, 2.6 * m.scale)}`} />);
			}
			return els;
		};
		out.push({
			depth: m.depth,
			node: (
				<g key={`h${h.seed}`}>
					{c.z > z1 ? wand([x0, 0, z1], [x1, 0, z1], 'n', 0.7) : c.z < z0 ? wand([x0, 0, z0], [x1, 0, z0], 's', 0.7) : null}
					{c.x > x1 ? wand([x1, 0, z0], [x1, 0, z1], 'o', 0.4) : c.x < x0 ? wand([x0, 0, z0], [x0, 0, z1], 'w', 0.4) : null}
					{f([[x0, h.h, z0], [x1, h.h, z0], [x1, h.h, z1], [x0, h.h, z1]], '#262A4C', 'd')}
				</g>
			),
		});
	}
	return out;
};

/** Weiche Kamerabahn (Catmull-Rom) durch mehrere Kameras, `u` 0–1. */
export const flugCam = (u: number, cams: WorldCam[]): WorldCam => {
	const n = cams.length - 1;
	const s = Math.max(0, Math.min(1, u)) * n;
	const i = Math.min(n - 1, Math.floor(s));
	const t = s - i;
	const c = (k: number) => cams[Math.max(0, Math.min(n, k))];
	const v = (g: (q: WorldCam) => number) => {
		const [a, b, d, e] = [g(c(i - 1)), g(c(i)), g(c(i + 1)), g(c(i + 2))];
		return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
	};
	return {x: v((q) => q.x), y: v((q) => q.y), z: v((q) => q.z), yaw: v((q) => q.yaw ?? 0), pitch: v((q) => q.pitch), f: v((q) => q.f ?? 1000), cx: v((q) => q.cx ?? 540), cy: v((q) => q.cy ?? 960)};
};

const ton = (t: number, k: number) => `rgb(${Math.round((16 + 20 * t) * k)},${Math.round((52 + 40 * t) * k)},${Math.round((46 + 20 * t) * k)})`;

const wald = (c: WorldCam, licht: number): Obj[] => {
	const out: Obj[] = [];
	const g = (pts: V3[], fill: string) => {
		const p = worldPolygon(c, pts);
		return p ? <polygon points={p.d} fill={fill} /> : null;
	};
	const kante: V3[] = [];
	for (let x = -7000; x <= 7000; x += 200) kante.push([x, 0.3, WALD_NORD + 30 + 26 * Math.sin(x / 170) + 18 * Math.sin(x / 61)]);
	out.push({
		depth: 1e9,
		node: (
			<g key="waldboden">
				{g([...kante, [7000, 0.3, -9000], [-7000, 0.3, -9000]], '#0B211F')}
				{[420, 380, 340, 300, 265].map((r, i) => (
					<React.Fragment key={r}>{g(new Array(48).fill(0).map((_, k) => [A.x + r * Math.cos((k / 48) * Math.PI * 2), 0.32 + i * 0.01, A.z + r * 0.9 * Math.sin((k / 48) * Math.PI * 2)] as V3), withAlpha('#3C8262', 0.035 + 0.05 * licht))}</React.Fragment>
				))}
				{g(new Array(48).fill(0).map((_, k) => [A.x + 212 * Math.cos((k / 48) * Math.PI * 2), 0.4, A.z + 189 * Math.sin((k / 48) * Math.PI * 2)] as V3), '#16302F')}
			</g>
		),
	});
	// ferne Bäume: je Tiefenstufe und Farbton ein gemeinsamer Pfad (gleiches Bild, wenige SVG-Knoten)
	const fern = new Map<string, {depth: number; fill: string; d: string}>();
	for (const b of BAEUME) {
		const p = projectWorld(c, [b.x, 0, b.z]);
		if (!p) continue;
		const r = b.r * p.scale;
		if (r < 0.7 || p.depth < 30) continue;
		const top = projectWorld(c, [b.x, b.h + b.r * 0.5, b.z]);
		if (!top || top.x < -r - 20 || top.x > 1100 + r || top.y > 1940 + r || p.y < -20) continue;
		const nah = Math.hypot(b.x - A.x, b.z - A.z);
		const k = 0.72 + 0.62 * licht * Math.max(0, 1 - (nah - 190) / 330);
		const h = p.y - top.y;
		const cy = top.y + r * 0.35;
		if (r < 6.5) {
			const stufe = Math.round(p.depth / 34);
			const tn = Math.round(b.ton * 4) / 4;
			const hk = Math.round(k * 8) / 8;
			const key = `${stufe}:${tn}:${hk}`;
			const e = fern.get(key) ?? {depth: stufe * 34 - tn, fill: ton(tn, hk), d: ''};
			e.d += `M${(top.x - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${(r * 0.95).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${(r * 0.95).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
			fern.set(key, e);
			continue;
		}
		out.push({
			depth: p.depth,
			node: b.nadel ? (
				<g key={`b${b.seed}`}>
					<ellipse cx={p.x + r * 0.3} cy={p.y} rx={r * 0.9} ry={r * 0.35} fill="rgba(2,8,10,0.5)" />
					<path d={`M${top.x} ${top.y - h * 0.35}L${p.x + r * 0.72} ${p.y - h * 0.12}L${p.x - r * 0.72} ${p.y - h * 0.12}Z`} fill={ton(b.ton * 0.6, k * 0.9)} />
					<path d={`M${top.x} ${top.y - h * 0.35}L${p.x - r * 0.1} ${p.y - h * 0.1}L${p.x - r * 0.72} ${p.y - h * 0.12}Z`} fill={withAlpha('#A9E0C2', 0.13)} />
				</g>
			) : (
				<g key={`b${b.seed}`}>
					<ellipse cx={p.x + r * 0.35} cy={p.y + r * 0.1} rx={r} ry={r * 0.4} fill="rgba(2,8,10,0.5)" />
					<ellipse cx={top.x} cy={cy + h * 0.25} rx={r} ry={r * 0.86} fill={ton(b.ton, k * 0.72)} />
					<ellipse cx={top.x + r * 0.2} cy={cy} rx={r * 0.78} ry={r * 0.66} fill={ton(b.ton, k)} />
					<ellipse cx={top.x - r * 0.28} cy={cy - r * 0.16} rx={r * 0.52} ry={r * 0.42} fill={withAlpha('#A9E0C2', 0.16)} />
				</g>
			),
		});
	}
	for (const [key, e] of fern) out.push({depth: e.depth, node: <path key={`f${key}`} d={e.d} fill={e.fill} stroke="rgba(3,12,14,0.35)" strokeWidth={0.7} />});
	return out;
};

export type WaldWeltProps = {cam: WorldCam; t: number; arena?: Omit<ArenaProps, 'cam' | 't'>; licht?: number; ohneArena?: boolean; lights?: number};

export const WaldWelt: React.FC<WaldWeltProps> = ({cam, t, arena = {}, licht = 1, ohneArena = false, lights = 1}) => (
	<MainWelt
		camera={cam}
		t={t}
		markt={0}
		lights={lights}
		nebel={0.5}
		reflexe={cam.z > -700 ? 1 : 0}
		zusatz={(c, ym) => {
			if (ym < 0) return [];
			const objs = [...wald(c, licht), ...haeuser(c)];
			const q = worldToCam(c, [A.x, 15, A.z]);
			const l = lokal(c);
			const glow = projectWorld(c, [A.x, 40, A.z]);
			if (q[2] > -260 && !ohneArena) {
				objs.push({
					depth: Math.max(q[2], 1),
					node: (
						<g key="arena41">
							{glow ? <ellipse cx={glow.x} cy={glow.y} rx={Math.min(1600, 230 * glow.scale)} ry={Math.min(1000, 130 * glow.scale)} fill="url(#w41-glow)" opacity={licht * 0.8} /> : null}
							<ArenaG cam={l} t={t} licht={licht} {...arena} />
						</g>
					),
				});
			}
			return objs;
		}}
	/>
);

/** Farbverlauf für das Stadionlicht (einmal je Szene einbinden). */
export const WaldDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<radialGradient id="w41-glow">
				<stop offset="0" stopColor="#FFF0C8" stopOpacity={0.5} />
				<stop offset="0.45" stopColor="#FFD9A0" stopOpacity={0.16} />
				<stop offset="1" stopColor="#FFD9A0" stopOpacity={0} />
			</radialGradient>
		</defs>
	</svg>
);

export const WALD_CAMS = {
	/** Titel/Begrüßung: über dem Main auf die Skyline (wie die letzten Folgen). */
	skyline: {x: 760, y: 34, z: -62, pitch: 1.5, yaw: -82, f: 2050, cy: 1210} as WorldCam,
	/** Aufstieg über Sachsenhausen, Schwenk nach Süden */
	schwenk: {x: 330, y: 190, z: -420, pitch: 9, yaw: -122, f: 1250, cy: 1040} as WorldCam,
	/** über dem Waldrand */
	waldrand: {x: -270, y: 235, z: -1230, pitch: 14, yaw: -152, f: 1000, cy: 960} as WorldCam,
	reveal: arenaCam(-155, 440, 205, {cy: 1030, ty: 20}),
	/** Stadion vor der Skyline (Tele) – Titelbild-PNG und Fazit */
	tele: arenaCam(-5, 1120, 178, {f: 2550, cy: 1060, ty: 34}),
};
