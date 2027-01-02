import React from 'react';
import {projectWorld, type WorldCam, worldPolygon} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {flussMitte, type Obj} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {withAlpha} from '../../../lib/color';
import {klemm, shade, type V3} from './Welt3D';

/**
 * Räumliche Jahreszahl 2027 als leuchtendes Objekt auf dem Main (für `MainWelt.zusatz`, inkl. Spiegelung) mit Lichtspur und zwei
 * Wegmarken davor. Reine Illustration – 2027 ist das angekündigte Jahr, kein Veranstaltungsdatum.
 */
export const ZAHL = {x: 250, h: 66, b: 37, luecke: 7, tiefe: 15, y0: 3} as const;
const D = 11.5; // Strichstärke
const B = ZAHL.b;
const H = ZAHL.h;
type P2 = [number, number];
/** Umrisse in Ziffernkoordinaten (u nach rechts, v nach oben), gegen den Uhrzeigersinn. */
const ZIFFER: Record<string, {aussen: P2[]; innen?: P2[]}> = {
	'2': {aussen: [[0, 0], [B, 0], [B, D], [D, D], [D, (H - D) / 2], [B, (H - D) / 2], [B, H], [0, H], [0, H - D], [B - D, H - D], [B - D, (H + D) / 2], [0, (H + D) / 2]]},
	'0': {aussen: [[0, 0], [B, 0], [B, H], [0, H]], innen: [[D, D], [D, H - D], [B - D, H - D], [B - D, D]]},
	'7': {aussen: [[B * 0.22, 0], [B * 0.22 + D * 1.12, 0], [B, H - D], [B, H], [0, H], [0, H - D], [B - D * 1.25, H - D]]},
};
/** Gerade Lichtspur über dem Wasser (liegt überall innerhalb der Ufer). */
const spurZ = (x: number) => flussMitte(ZAHL.x) + ((flussMitte(905) - flussMitte(ZAHL.x)) * (x - ZAHL.x)) / (905 - ZAHL.x);
const JAHR = ['2', '0', '2', '7'] as const;
const BREITE = 4 * B + 3 * ZAHL.luecke;

/** Vorderseite blickt nach Osten (+x), die Kamera kommt von Osten. Rechts im Bild = Norden (+z). */
const punkt = (i: number, u: number, v: number, t: number, on: number): V3 => {
	const mitte = flussMitte(ZAHL.x);
	return [ZAHL.x - t * ZAHL.tiefe, ZAHL.y0 + v - (1 - on) * (H + 16), mitte - BREITE / 2 + i * (B + ZAHL.luecke) + u];
};

export const zahl2027 = (o: {on: readonly number[]; t: number; glanz?: number; spur?: number; marken?: readonly number[]}) => (c: WorldCam, ym: 1 | -1): Obj[] => {
	const out: Obj[] = [];
	const S = (p: V3): V3 => [p[0], Math.max(0, p[1]) * ym, p[2]];
	const P = (p: V3) => projectWorld(c, S(p));
	const mitte = flussMitte(ZAHL.x);
	const dim = ym === 1 ? 1 : 0.42;
	for (const [i, z] of JAHR.entries()) {
		const on = klemm(o.on[i] ?? 0);
		if (on <= 0.02) continue;
		const f = ZIFFER[z];
		const els: {d: number; n: React.ReactNode}[] = [];
		for (const [ri, ring] of [f.aussen, f.innen ?? []].entries()) {
			for (let k = 0; k < ring.length; k++) {
				const a = ring[k];
				const b = ring[(k + 1) % ring.length];
				// Außennormale einer Kante (gegen den Uhrzeigersinn): (dv, −du)
				const nu = b[1] - a[1];
				const nv = -(b[0] - a[0]);
				const q0 = punkt(i, a[0], a[1], 0, on);
				const camU = c.z - q0[2];
				const camV = c.y * ym - q0[1];
				if (nu * camU + nv * camV <= 0) continue;
				const q = worldPolygon(c, [punkt(i, a[0], a[1], 0, on), punkt(i, b[0], b[1], 0, on), punkt(i, b[0], b[1], 1, on), punkt(i, a[0], a[1], 1, on)].map(S));
				if (!q) continue;
				const hell = nv > Math.abs(nu) ? 0.86 : nv < -Math.abs(nu) ? 0.3 : nu > 0 ? 0.52 : 0.6;
				els.push({d: q.depth, n: <polygon key={`k${ri}${k}`} points={q.d} fill={shade('#E8912C', hell)} opacity={dim} />});
			}
		}
		els.sort((x, y) => y.d - x.d);
		const pfad = [f.aussen, f.innen ?? []]
			.map((r) => {
				const pts = r.map((p) => P(punkt(i, p[0], p[1], 0, on)));
				return pts.length && pts.every(Boolean) ? `M${pts.map((p) => `${(p as {x: number}).x.toFixed(1)} ${(p as {y: number}).y.toFixed(1)}`).join('L')}Z` : '';
			})
			.join('');
		const m = P(punkt(i, B / 2, H / 2, 0, on));
		if (!m || !pfad) continue;
		const top = P(punkt(i, 0, H, 0, on));
		const fuss = P(punkt(i, 0, 0, 0, on));
		const gid = `z27-${i}-${ym}`;
		const gl = ((o.glanz ?? 0) * 6 - i) as number;
		out.push({
			depth: m.depth,
			node: (
				<g key={`z27${i}${ym}`}>
					<defs>
						<linearGradient id={gid} x1="0" x2="0" y1={top?.y ?? 0} y2={fuss?.y ?? 1} gradientUnits="userSpaceOnUse">
							<stop offset="0" stopColor="#FFF4C9" />
							<stop offset="0.4" stopColor="#FFD65A" />
							<stop offset="1" stopColor="#F39A2B" />
						</linearGradient>
					</defs>
					{ym === 1 ? <circle cx={m.x} cy={m.y} r={62 * m.scale} fill="url(#z27-schein)" opacity={0.5 * on} /> : null}
					{els.map((e) => e.n)}
					<path d={pfad} fillRule="evenodd" fill={`url(#${gid})`} stroke="#FFFBE6" strokeWidth={Math.max(1.6, 0.55 * m.scale)} strokeLinejoin="round" opacity={dim} />
					{ym === 1 && gl > 0 && gl < 1.6 ? <path d={pfad} fillRule="evenodd" fill="#FFFFFF" opacity={0.55 * Math.sin((gl / 1.6) * Math.PI)} /> : null}
				</g>
			),
		});
	}
	if (ym === 1) {
		// Lichtspur auf dem Wasser + Wegmarken
		const s = klemm(o.spur ?? 0);
		if (s > 0.01) {
			const n = 26;
			const seg: React.ReactNode[] = [];
			let letzter: {x: number; y: number; s: number} | null = null;
			for (let k = 0; k <= n * s; k++) {
				const x = 900 - (k / n) * (900 - ZAHL.x - 4);
				const p = projectWorld(c, [x, 0.6, spurZ(x)]);
				if (p && letzter) {
					const w = Math.min(11, Math.max(3, 1.5 * p.scale));
					seg.push(<line key={`a${k}`} x1={letzter.x} y1={letzter.y} x2={p.x} y2={p.y} stroke={withAlpha('#FFD98A', 0.25)} strokeWidth={w * 4} />);
					seg.push(<line key={`b${k}`} x1={letzter.x} y1={letzter.y} x2={p.x} y2={p.y} stroke="#FFF3D0" strokeWidth={w} strokeLinecap="round" />);
				}
				letzter = p ? {x: p.x, y: p.y, s: p.scale} : null;
			}
			out.push({depth: 5000, node: <g key="z27spur">{seg}</g>});
		}
	}
	void mitte;
	return out;
};

/** Weltpunkte der Wegmarken 17.12. und 22.12. (über der Lichtspur). */
export const MARKEN: readonly V3[] = [
	[590, 2, spurZ(590)],
	[430, 2, spurZ(430)],
];
export const ZAHL_OBEN: V3 = [ZAHL.x, ZAHL.y0 + H + 8, flussMitte(ZAHL.x)];

export const ZahlDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<radialGradient id="z27-schein">
				<stop offset="0" stopColor="rgba(255,210,110,0.5)" />
				<stop offset="1" stopColor="rgba(255,190,90,0)" />
			</radialGradient>
		</defs>
	</svg>
);

/** Kamera auf der Lichtspur (Versatz `dz`), blickt immer auf die Mitte der Jahreszahl. */
export const zahlCam = (x: number, dz: number, y: number, pitch: number, f: number, cy: number): WorldCam => {
	const z = spurZ(x) + dz;
	return {x, y, z, pitch, yaw: (Math.atan2(ZAHL.x - x, flussMitte(ZAHL.x) - z) * 180) / Math.PI, f, cy};
};
export const ZAHL_CAMS = {
	start: zahlCam(905, 0, 25, 3, 1500, 1050),
	marken: zahlCam(800, -8, 23, 3, 1480, 1050),
	zahl: zahlCam(566, -34, 25, 2, 1420, 1040),
	ende: zahlCam(552, 26, 25, 2, 1420, 1040),
	hinten: zahlCam(640, 12, 44, 4, 1420, 730),
};
