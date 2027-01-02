import React from 'react';
import {interpolate} from 'remotion';
import {clamp} from '../../../lib/animation';
import {projectWorld, type WorldCam, worldPolygon} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {FARBE} from '../data/fakten';

/**
 * #41 – räumlicher Tribünenschnitt: ein aus der Arena „herausgelöster“ Abschnitt als echtes 3D-Profil (Extrusion entlang z).
 * Bestand = massive, helle Schnittfläche mit Unterrang, Umlauf, Oberrang, Treppen, Stützen und Dach. Der diskutierte dritte Rang
 * (`rang` 0–1) schwebt als goldenes, gestricheltes Modell darüber, das Dach hebt sich schematisch mit. Sichtlinien ohne Meterangaben.
 * Schematisch – keine Statik, kein amtlicher Schnitt, keine Grenzwerte.
 */

type V3 = [number, number, number];
type V2 = [number, number];

export const SCHNITT_TIEFE = 44;
const D = SCHNITT_TIEFE;

/** Kamera mit Blickziel. */
export const lookCam = (p: V3, ziel: V3, o: {f?: number; cx?: number; cy?: number} = {}): WorldCam => {
	const dx = ziel[0] - p[0];
	const dz = ziel[2] - p[2];
	const h = Math.hypot(dx, dz);
	return {x: p[0], y: p[1], z: p[2], yaw: (Math.atan2(dx, dz) * 180) / Math.PI, pitch: (Math.atan2(p[1] - ziel[1], h) * 180) / Math.PI, f: o.f ?? 1000, cx: o.cx ?? 540, cy: o.cy ?? 960};
};

/** Stufenprofil von (x0, y0) nach (x1, y1) mit n Reihen (Trittfläche + Setzstufe). */
const stufen = (x0: number, y0: number, x1: number, y1: number, n: number): V2[] => {
	const out: V2[] = [[x0, y0]];
	for (let i = 0; i < n; i++) {
		const xa = x0 + ((x1 - x0) * i) / n;
		const xb = x0 + ((x1 - x0) * (i + 1)) / n;
		const yb = y0 + ((y1 - y0) * (i + 1)) / n;
		out.push([xa, yb], [xb, yb]);
	}
	return out;
};

export const PROFIL = {
	unter: {x0: 46, y0: 3, x1: 80, y1: 18, n: 15},
	ober: {x0: 78, y0: 25, x1: 112, y1: 46, n: 17},
	dritter: {x0: 104, y0: 57, x1: 134, y1: 80, n: 15},
	fassade: 120,
} as const;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const TribuenenModell: React.FC<{cam: WorldCam; t: number; rang: number; sicht?: number; licht?: number}> = ({cam, t, rang, sicht = 0, licht = 1}) => {
	const pl = (pts: V3[]) => worldPolygon(cam, pts);
	const poly = (key: string, pts: V3[], fill: string, extra: React.SVGProps<SVGPolygonElement> = {}) => {
		const p = pl(pts);
		return p ? <polygon key={key} points={p.d} fill={fill} strokeLinejoin="round" {...extra} /> : null;
	};
	const path = (pts: V3[]) => pts.map((p) => projectWorld(cam, p)).filter((q) => q !== null).map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('');
	const S = projectWorld(cam, [90, 30, D / 2])?.scale ?? 6;
	const lw = (m: number, min = 0.6, max = 5) => Math.max(min, Math.min(max, m * S));
	const U = PROFIL.unter;
	const O = PROFIL.ober;
	const R = PROFIL.dritter;
	const FX = PROFIL.fassade;
	const front = (pts: V2[], z = 0): V3[] => pts.map(([x, y]) => [x, y, z] as V3);

	/** Reihen eines Rangs von hinten nach vorn: Trittfläche, Sitzlehne, Setzstufe. */
	const rang3d = (key: string, p: {x0: number; y0: number; x1: number; y1: number; n: number}, farbe: {tritt: string; stufe: string; sitz: string}, dy = 0, geist = 0) => {
		const els: React.ReactNode[] = [];
		const dx = (p.x1 - p.x0) / p.n;
		const dh = (p.y1 - p.y0) / p.n;
		for (let i = p.n - 1; i >= 0; i--) {
			const xa = p.x0 + dx * i;
			const xb = xa + dx;
			const y0 = p.y0 + dh * i + dy;
			const y1 = y0 + dh;
			const st = geist ? {stroke: withAlpha(FARBE.aufstockung, 0.85 * geist), strokeWidth: lw(0.12, 0.8, 2), strokeDasharray: '9 7'} : {stroke: 'rgba(20,24,52,0.4)', strokeWidth: lw(0.05, 0.4, 1)};
			els.push(poly(`${key}t${i}`, [[xa, y1, 0], [xb, y1, 0], [xb, y1, D], [xa, y1, D]], farbe.tritt, st));
			els.push(poly(`${key}s${i}`, [[xa, y0, 0], [xa, y0, D], [xa, y1, D], [xa, y1, 0]], farbe.stufe, st));
			// Sitzreihe mit Aufgang in der Mitte
			const sx = xa + dx * 0.62;
			for (const [k, [za, zb]] of ([[1.5, D * 0.44], [D * 0.56, D - 1.5]] as V2[]).entries()) {
				els.push(poly(`${key}l${i}-${k}`, [[sx, y1, za], [sx, y1, zb], [sx, y1 + dh * 0.62, zb], [sx, y1 + dh * 0.62, za]], farbe.sitz, geist ? {opacity: 0.7 * geist} : {}));
			}
			if (!geist && i % 2 === 0) {
				const n = 9;
				const pts = new Array(n).fill(0).map((_, k) => projectWorld(cam, [sx, y1 + dh * 0.9, 2 + ((D - 4) * (k + 0.5)) / n]));
				els.push(<path key={`${key}p${i}`} d={pts.map((q, k) => (q && k !== 4 ? `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h0.01` : '')).join('')} stroke="#FFE9C2" strokeWidth={lw(0.42, 1, 5)} strokeLinecap="round" opacity={licht * (0.45 + 0.35 * Math.sin(t / 11 + i))} />);
			}
		}
		return els;
	};

	/* Schnittflächen (vordere Ebene z = 0) */
	const unterProfil: V2[] = [...stufen(U.x0, U.y0, U.x1, U.y1, U.n), [U.x1 + 4, U.y1], [U.x1 + 4, 0], [U.x0 - 2, 0], [U.x0 - 2, U.y0]];
	const oberProfil: V2[] = [...stufen(O.x0, O.y0, O.x1, O.y1, O.n), [FX, O.y1], [FX, O.y1 - 3], [O.x1, O.y1 - 3.4], [O.x0 + 4, O.y0 - 1.6], [O.x0, O.y0 - 1.6]];
	const drittProfil: V2[] = [...stufen(R.x0, R.y0, R.x1, R.y1, R.n), [R.x1 + 4, R.y1], [R.x1 + 4, R.y1 - 3], [R.x1, R.y1 - 3.4], [R.x0 + 4, R.y0 - 1.6], [R.x0, R.y0 - 1.6]];
	const dDy = (1 - rang) * 26;
	const dachDy = 33 * rang;
	const dach = {vorn: 60, hinten: 128, y0: 52 + dachDy, y1: 57 + dachDy};
	const beton = '#E3E8F5';
	const dunkel = '#262C4E';
	const deck = (y: number) => poly(`deck${y}`, front([[U.x1 + 4, y], [FX, y], [FX, y - 1.6], [U.x1 + 4, y - 1.6]]), beton);
	const treppe = (x: number, y0: number, y1: number, key: string) => {
		const n = 7;
		let d = '';
		for (let i = 0; i < n; i++) {
			const a = projectWorld(cam, [x + i * 1.6, y0 + ((y1 - y0) * i) / n, 0]);
			const b = projectWorld(cam, [x + i * 1.6, y0 + ((y1 - y0) * (i + 1)) / n, 0]);
			const c = projectWorld(cam, [x + (i + 1) * 1.6, y0 + ((y1 - y0) * (i + 1)) / n, 0]);
			if (a && b && c) d += `${i ? 'L' : 'M'}${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
		}
		return <path key={key} d={d} fill="none" stroke="#FFD9A0" strokeWidth={lw(0.4, 1.4, 4)} strokeLinejoin="round" />;
	};
	const ziel: V3 = [6, 1.4, 6];
	const auge = {o: [O.x1 - 1, O.y1 + 1.6, 6] as V3, r: [R.x1 - 1, R.y1 + 1.6 + dDy, 6] as V3};
	const sl = (from: V3, color: string, on: number, key: string) => {
		const a = projectWorld(cam, from);
		const b = projectWorld(cam, ziel);
		if (!a || !b || on <= 0.01) return null;
		const x = mix(a.x, b.x, on);
		const y = mix(a.y, b.y, on);
		return (
			<g key={key}>
				<path d={`M${a.x} ${a.y}L${x} ${y}`} stroke={color} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-t * 0.8} />
				<circle cx={a.x} cy={a.y} r={9} fill={color} />
			</g>
		);
	};
	const zp = projectWorld(cam, ziel);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				<linearGradient id="w41-feld" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#2C7049" />
					<stop offset="1" stopColor="#3F9464" />
				</linearGradient>
			</defs>
			{/* Bodenplatte */}
			{poly('boden', [[-14, 0, -8], [142, 0, -8], [142, 0, D + 8], [-14, 0, D + 8]], '#1A2142', {stroke: withAlpha('#9FB4FF', 0.4), strokeWidth: 2})}
			{poly('bodenv', [[-14, 0, -8], [142, 0, -8], [142, -5, -8], [-14, -5, -8]], '#0E1430', {stroke: withAlpha('#9FB4FF', 0.35), strokeWidth: 1.5})}
			{new Array(6).fill(0).map((_, i) => poly(`f${i}`, [[-10 + i * 8.4, 0.4, 0], [-10 + (i + 1) * 8.4, 0.4, 0], [-10 + (i + 1) * 8.4, 0.4, D], [-10 + i * 8.4, 0.4, D]], i % 2 ? '#347F55' : '#3C8E60'))}
			<path d={path([[34, 0.6, 0], [34, 0.6, D]])} stroke="rgba(255,255,255,0.85)" strokeWidth={lw(0.3, 1.5, 4)} fill="none" />
			{/* Rückseite: Fassade */}
			{poly('fas', [[FX, 0, 0], [FX, 0, D], [FX, O.y1, D], [FX, O.y1, 0]], '#8D98C2')}
			{poly('umlauf', [[O.x1, O.y1, 0], [FX, O.y1, 0], [FX, O.y1, D], [O.x1, O.y1, D]], '#AEB7D8')}
			{/* Oberrang */}
			{rang3d('o', O, {tritt: '#8791BC', stufe: '#6A74A4', sitz: '#C9D2EE'})}
			{/* Brüstung Oberrang + Umlauf dahinter */}
			{poly('bruest', [[O.x0, O.y0 - 1.6, 0], [O.x0, O.y0 - 1.6, D], [O.x0, O.y0 + 1.6, D], [O.x0, O.y0 + 1.6, 0]], '#F4F6FD')}
			{poly('loge', [[U.x1 + 4, U.y1, 0], [U.x1 + 4, U.y1, D], [U.x1 + 4, O.y0 - 1.6, D], [U.x1 + 4, O.y0 - 1.6, 0]], withAlpha('#FFD9A0', 0.55 + 0.3 * licht))}
			{/* Unterrang */}
			{rang3d('u', U, {tritt: '#949EC8', stufe: '#7680AF', sitz: '#D5DCF3'})}
			{poly('bande', [[U.x0 - 2, 0, 0], [U.x0 - 2, 0, D], [U.x0 - 2, U.y0, D], [U.x0 - 2, U.y0, 0]], '#F4F6FD')}
			{/* Schnittflächen vorn */}
			{poly('innen', front([[U.x1 + 4, 0], [FX, 0], [FX, O.y1 - 3], [O.x1, O.y1 - 3.4], [O.x0 + 4, O.y0 - 1.6], [U.x1 + 4, O.y0 - 1.6]]), dunkel)}
			{deck(13)}
			{deck(26)}
			{treppe(90, 0, 11.4, 'tr1')}
			{treppe(101, 13, 24.4, 'tr2')}
			{[92, 106, FX - 2].map((x) => poly(`st${x}`, front([[x, 0], [x + 2, 0], [x + 2, x > 100 ? O.y1 - 3.2 : 32], [x, x > 100 ? O.y1 - 3.2 : 32]]), withAlpha(beton, 0.9)))}
			{poly('us', front(unterProfil), beton, {stroke: '#FFFFFF', strokeWidth: 1.4})}
			{poly('os', front(oberProfil), beton, {stroke: '#FFFFFF', strokeWidth: 1.4})}
			{/* dritter Rang: goldenes, gestricheltes Modell */}
			{rang > 0.01 ? (
				<g opacity={Math.min(1, rang * 1.5)}>
					{rang3d('r', R, {tritt: withAlpha(FARBE.aufstockung, 0.2), stufe: withAlpha(FARBE.aufstockung, 0.13), sitz: withAlpha('#FFE6AE', 0.5)}, dDy, 1)}
					{poly('rs', front(drittProfil.map(([x, y]) => [x, y + dDy] as V2)), withAlpha(FARBE.aufstockung, 0.42), {stroke: '#FFE3A6', strokeWidth: 3, strokeDasharray: '12 8'})}
					{[108, 122, 136].map((x) => (
						<path key={x} d={path([[x, O.y1, 0], [x, mix(R.y0, R.y1, clampN((x - R.x0) / (R.x1 - R.x0))) - 3 + dDy, 0]])} stroke={FARBE.aufstockung} strokeWidth={3} strokeDasharray="8 8" />
					))}
				</g>
			) : null}
			{/* Dach (Fachwerk, Membran) */}
			<g opacity={1 - 0.35 * rang}>
				{poly('dm', [[dach.vorn, dach.y0, 0], [dach.hinten, dach.y1, 0], [dach.hinten, dach.y1, D], [dach.vorn, dach.y0, D]], withAlpha('#F1F4FC', 0.36), {stroke: 'rgba(255,255,255,0.75)', strokeWidth: 1.6})}
				{new Array(7).fill(0).map((_, i) => {
					const z = (D * i) / 6;
					return <path key={`dr${i}`} d={path([[dach.vorn, dach.y0, z], [dach.hinten, dach.y1, z]])} stroke={withAlpha('#FFFFFF', i === 0 ? 0.95 : 0.4)} strokeWidth={i === 0 ? 5 : 1.6} />;
				})}
				<path d={new Array(9).fill(0).map((_, i) => `${i ? 'L' : 'M'}${(() => {
					const x = mix(dach.vorn, dach.hinten, i / 8);
					const q = projectWorld(cam, [x, mix(dach.y0, dach.y1, i / 8) + (i % 2 ? 4.4 : 0), 0]);
					return q ? `${q.x.toFixed(1)} ${q.y.toFixed(1)}` : '0 0';
				})()}`).join('')} fill="none" stroke="#DDE4F7" strokeWidth={3} strokeLinejoin="round" />
				<path d={path([[FX, O.y1, 0], [dach.hinten - 4, dach.y1, 0]])} stroke={rang > 0.05 ? FARBE.aufstockung : '#FFFFFF'} strokeWidth={5} strokeDasharray={rang > 0.05 ? '10 8' : undefined} />
				<path d={path([[dach.vorn + 0.5, dach.y0 - 0.8, 0], [dach.vorn + 0.5, dach.y0 - 0.8, D]])} stroke={withAlpha('#FFF3CF', 0.6 + 0.4 * licht)} strokeWidth={8} strokeLinecap="round" />
			</g>
			{/* Sichtlinien (schematisch, ohne Maß) */}
			{sl(auge.o, '#FFFFFF', interpolate(sicht, [0, 0.5], [0, 1], clamp), 'so')}
			{sl(auge.r, FARBE.aufstockung, interpolate(sicht, [0.35, 1], [0, 1], clamp), 'sr')}
			{zp && sicht > 0.3 ? <circle cx={zp.x} cy={zp.y} r={10} fill="#FFFFFF" stroke="#1A2142" strokeWidth={4} /> : null}
		</svg>
	);
};

const clampN = (v: number) => Math.max(0, Math.min(1, v));
