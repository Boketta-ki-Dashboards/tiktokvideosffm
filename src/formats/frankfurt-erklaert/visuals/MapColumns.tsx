import React from 'react';
import {useCurrentFrame} from 'remotion';
import {type PlaneCamera, projectPlanePoint} from '../../../components/map/TiltedPlane';
import {withAlpha} from '../../../lib/color';

/**
 * 3D-Säulen auf einer geneigten Karte (ab #33, wiederverwendbar mit `TiltedPlane`/`GermanyPlane`): echte Quader mit Höhe, deren Ecken
 * per `projectPlanePoint` (gleiche Matrix wie die CSS-Ebene) auf den Bildschirm projiziert und als SVG-Polygone darübergelegt werden –
 * so bleiben Kanten scharf und nichts wird am Ebenenrand abgeschnitten (wie bei Ortsmarken, siehe CLAUDE.md „Motion-Graphics-Qualität“).
 *
 * Bildsprache (immer zusätzlich mit Text, nie nur Farbe):
 * - `kind: 'solid'` – gemeldeter Wert (massiv, Lichtkante oben).
 * - `kind: 'glass'` – Erwartung/Anmeldung (gläserne Hülle, gestrichelte Kanten), umschließt die massive Säule derselben Stadt.
 * - `kind: 'open'` – keine belegte Zahl: gestrichelter Bodenring, keine Säule (nie 0, nie geschätzt).
 * - Gleiche Skala für alle Säulen einer Szene (`max` → `height` Ebenen-px), Basis 0; keine Summe, keine Rangliste.
 */
export type MapColumn = {
	key: string;
	/** Ebenenkoordinaten (px) der Säulenmitte */
	x: number;
	y: number;
	kind: 'solid' | 'glass' | 'open';
	/** Wert auf der gemeinsamen Skala (bei `open` ignoriert) */
	value?: number;
	color: string;
	/** halbe Kantenlänge in Ebenen-px */
	half?: number;
	/** Wachstum 0–1 (Animation) */
	grow?: number;
	/** Sichtbarkeit 0–1 */
	on?: number;
	/** Hervorhebung 0–1 (heller, Leuchten) */
	focus?: number;
};

type V = {x: number; y: number; z: number};

const shade = (hex: string, k: number) => {
	const n = parseInt(hex.replace('#', ''), 16);
	const r = Math.min(255, Math.round(((n >> 16) & 255) * k));
	const g = Math.min(255, Math.round(((n >> 8) & 255) * k));
	const b = Math.min(255, Math.round((n & 255) * k));
	return `rgb(${r},${g},${b})`;
};

/** Bildschirmhöhe einer Säule (für Beschriftungen über der Säule). */
export const columnTop = (camera: PlaneCamera, anchor: [number, number], perspective: number, c: Pick<MapColumn, 'x' | 'y' | 'value' | 'grow'>, max: number, height: number) => {
	const h = c.value === undefined ? 0 : (Math.max(0, c.value) / max) * height * (c.grow ?? 1);
	return projectPlanePoint(camera, anchor, perspective, c.x, c.y, h);
};

/** Säulenhöhe in Ebenen-px (gleiche Skala, Basis 0) – auch für Tests. */
export const columnHeight = (value: number, max: number, height: number) => (max > 0 ? (Math.max(0, value) / max) * height : 0);

export const MapColumns: React.FC<{camera: PlaneCamera; anchor: [number, number]; perspective?: number; columns: MapColumn[]; max: number; height: number}> = ({camera, anchor, perspective = 1400, columns, max, height}) => {
	const frame = useCurrentFrame();
	const P = (x: number, y: number, z: number): V => projectPlanePoint(camera, anchor, perspective, x, y, z);
	const pts = (vs: V[]) => vs.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(' ');
	const items = columns
		.filter((c) => (c.on ?? 1) > 0.01)
		.map((c) => ({c, depth: P(c.x, c.y, 0).z}))
		.sort((a, b) => a.depth - b.depth);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
			{items.map(({c}) => {
				const on = c.on ?? 1;
				const s = c.half ?? 9;
				const focus = c.focus ?? 0;
				if (c.kind === 'open') {
					const ring = new Array(28).fill(0).map((_, i) => {
						const a = (i / 28) * Math.PI * 2;
						return P(c.x + Math.cos(a) * s * 1.8, c.y + Math.sin(a) * s * 1.8, 0);
					});
					return (
						<g key={c.key} opacity={on}>
							<polygon points={pts(ring)} fill={withAlpha(c.color, 0.12 + 0.1 * focus)} stroke={c.color} strokeWidth={2.5} strokeDasharray="7 6" strokeDashoffset={-frame * 0.5} />
						</g>
					);
				}
				const h = columnHeight(c.value ?? 0, max, height) * (c.grow ?? 1);
				const b = [P(c.x - s, c.y - s, 0), P(c.x + s, c.y - s, 0), P(c.x + s, c.y + s, 0), P(c.x - s, c.y + s, 0)];
				const t = [P(c.x - s, c.y - s, h), P(c.x + s, c.y - s, h), P(c.x + s, c.y + s, h), P(c.x - s, c.y + s, h)];
				const faces = [
					{q: [b[0], b[1], t[1], t[0]], k: 0.55},
					{q: [b[1], b[2], t[2], t[1]], k: 0.78},
					{q: [b[2], b[3], t[3], t[2]], k: 0.95},
					{q: [b[3], b[0], t[0], t[3]], k: 0.7},
				]
					.map((f) => ({...f, d: f.q.reduce((acc, v) => acc + v.z, 0) / 4}))
					.sort((a1, a2) => a1.d - a2.d);
				const glass = c.kind === 'glass';
				const topK = 1.2 + 0.25 * focus;
				return (
					<g key={c.key} opacity={on}>
						{/* Schatten am Boden */}
						<polygon points={pts([P(c.x - s * 1.3, c.y - s * 0.6, 0), P(c.x + s * 1.6, c.y - s * 0.6, 0), P(c.x + s * 1.9, c.y + s * 1.9, 0), P(c.x - s * 1.1, c.y + s * 1.6, 0)])} fill="rgba(0,0,0,0.32)" />
						{faces.map((f, i) => (
							<polygon
								key={i}
								points={pts(f.q)}
								fill={glass ? withAlpha(c.color, 0.07 + 0.05 * f.k) : shade(c.color, f.k * (0.9 + 0.2 * focus))}
								stroke={glass ? withAlpha(c.color, 0.85) : withAlpha('#FFFFFF', 0.18)}
								strokeWidth={glass ? 2 : 1}
								strokeDasharray={glass ? '6 5' : undefined}
								strokeLinejoin="round"
							/>
						))}
						<polygon points={pts(t)} fill={glass ? withAlpha(c.color, 0.16) : shade(c.color, topK)} stroke={glass ? c.color : withAlpha('#FFFFFF', 0.75)} strokeWidth={glass ? 2.5 : 2} strokeDasharray={glass ? '6 5' : undefined} strokeLinejoin="round" />
						{!glass && focus > 0 ? <polygon points={pts(t)} fill="none" stroke={withAlpha(c.color, 0.6 * focus)} strokeWidth={10} strokeLinejoin="round" style={{filter: 'blur(4px)'}} /> : null}
					</g>
				);
			})}
		</svg>
	);
};
