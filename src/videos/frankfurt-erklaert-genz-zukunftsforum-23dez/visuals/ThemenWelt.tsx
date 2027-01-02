import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import type {WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {klemm, mix, type Obj, pflanze, sessel, shade, sockel3, sortiert, stuhl, type V3, type Werkbank, werkbank} from './Welt3D';

/**
 * #42 – Erklärwelt neben dem Gesprächsraum: ein neutrales, aufgeschnittenes Schulmodell mit Beratungsraum (Anliegen 1: Schulpsychologie),
 * daneben ein ruhiger Gesprächsplatz mit zwei Sesseln (Anliegen 2: Psychotherapie), dahinter drei Stationen der Beteiligung.
 * Kein echtes Schulgebäude, keine Behandlungsszene, keine Personen. Meter; die Kamera fährt in einer Welt von links nach rechts.
 */
const NAVY = '#26306A';
export const SCHULE = {b: 12, t: 5.2, e: 3.1, raum: {x0: 2.1, x1: 5.8, y0: 3.1}} as const;
export const THERAPIE = {x: 15.5, z: 2.4} as const;
export const STATIONEN = [
	{x: 29.2, z: 2.6, r: 1.85, h: 0.8, text: 'MITREDEN'},
	{x: 33.6, z: 4.2, r: 1.85, h: 2.5, text: 'MITGESTALTEN'},
	{x: 38, z: 5.8, r: 1.85, h: 4.2, text: 'MITENTSCHEIDEN'},
] as const;

/** Punkte für 2D-Beschriftungen. */
export const THEMEN_PUNKT = {
	beratung: [3.95, 6.6, 0] as V3,
	therapie: [THERAPIE.x, 3.1, THERAPIE.z] as V3,
	station: (i: number): V3 => [STATIONEN[i].x, STATIONEN[i].h + 0.2, STATIONEN[i].z],
};

const fenster = (w: Werkbank, k: string, x0: number, x1: number, y0: number, y1: number, z: number, an: number, warm: string): Obj | null => w.poly(k, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], an > 0.5 ? withAlpha(warm, 0.85) : '#141B44', {stroke: 'rgba(160,184,255,0.45)', sw: 1.4});

const schule = (w: Werkbank, t: number, auf: number, hell: number): React.ReactNode[] => {
	const {b, t: T, e: E, raum} = SCHULE;
	const out: React.ReactNode[] = [];
	const obj: (Obj | null)[] = [];
	const add = (o: Obj | null) => {
		if (o) out.push(o.node);
	};
	const X = b / 2;
	add(w.scheibe('sg', 0, 2.4, 0.01, 10.5, 'rgba(120,150,255,0.10)', {stroke: withAlpha('#7FD4FF', 0.45), sw: 2, rz: 6.6}));
	// Räume von hinten nach vorn: Rückwände, Seiten, Decken
	const spalten = [-X, -2.1, 2.1, X];
	for (let g = 0; g < 3; g++) {
		const y0 = g * E;
		const y1 = y0 + E - 0.18;
		for (let s = 0; s < 3; s++) {
			const x0 = spalten[s] + 0.08;
			const x1 = spalten[s + 1] - 0.08;
			const ziel = g === 1 && s === 2;
			const grund = ziel ? '#7A5A34' : s === 1 ? '#2C3470' : '#303A7C';
			const k = ziel ? 1 + 0.5 * hell : 1 - 0.35 * hell;
			add(w.poly(`rw${g}${s}`, [[x0, y0, T], [x1, y0, T], [x1, y1, T], [x0, y1, T]], shade(grund, 1.15 * k)));
			add(w.poly(`rl${g}${s}`, [[x0, y0, 0], [x0, y0, T], [x0, y1, T], [x0, y1, 0]], shade(grund, 0.78 * k)));
			add(w.poly(`rr${g}${s}`, [[x1, y0, 0], [x1, y0, T], [x1, y1, T], [x1, y1, 0]], shade(grund, 0.92 * k)));
			add(w.poly(`rb${g}${s}`, [[x0, y0 + 0.01, 0], [x1, y0 + 0.01, 0], [x1, y0 + 0.01, T], [x0, y0 + 0.01, T]], shade(ziel ? '#A9793F' : '#3C478F', 1.05 * k)));
			add(w.poly(`rd${g}${s}`, [[x0, y1, 0], [x1, y1, 0], [x1, y1, T], [x0, y1, T]], shade(grund, 0.55 * k)));
			if (!ziel && s !== 1) for (let f = 0; f < 3; f++) add(fenster(w, `rf${g}${s}${f}`, mix(x0, x1, 0.1 + f * 0.3), mix(x0, x1, 0.32 + f * 0.3), y0 + 1.1, y0 + 2.3, T - 0.02, random(`w42f${g}${s}${f}`), '#BFD6FF'));
			add(w.poly(`re${g}${s}`, [[mix(x0, x1, 0.3), y1 - 0.02, 1], [mix(x0, x1, 0.7), y1 - 0.02, 1], [mix(x0, x1, 0.7), y1 - 0.02, 1.35], [mix(x0, x1, 0.3), y1 - 0.02, 1.35]], withAlpha(ziel ? '#FFE9C2' : '#CFE0FF', ziel ? 0.95 : 0.4 * k)));
			// Einrichtung
			if (s === 0 || (s === 2 && !ziel)) {
				add(w.poly(`tf${g}${s}`, [[mix(x0, x1, 0.2), y0 + 1, T - 0.04], [mix(x0, x1, 0.8), y0 + 1, T - 0.04], [mix(x0, x1, 0.8), y0 + 1.02, T - 0.04], [mix(x0, x1, 0.2), y0 + 1.02, T - 0.04]], '#8FA4E8'));
				for (let r = 0; r < 2; r++)
					for (let c = 0; c < 3; c++) {
						const x = mix(x0, x1, 0.2 + c * 0.3);
						const z = 1 + r * 1.7;
						obj.push(w.box(`pt${g}${s}${r}${c}`, {x, z, bx: 0.8, bz: 0.5, y0: y0 + 0.66, y1: y0 + 0.72}, shade2(0.9 * k), {}));
						obj.push(w.linie(`pl${g}${s}${r}${c}`, [x, y0, z], [x, y0 + 0.66, z], '#1A2150', 0.03));
						obj.push(stuhl(w, `ps${g}${s}${r}${c}`, x, y0, z - 0.55, 0));
					}
			}
			if (s === 1 && g < 2) for (let i = 0; i < 10; i++) obj.push(w.box(`st${g}${i}`, {x: mix(x0 + 0.5, x1 - 0.5, i / 9), z: 3.4, bx: 0.36, bz: 1.5, y0, y1: y0 + ((i + 1) / 10) * E}, '#5562AE', {opacity: 1}));
		}
	}
	// Beratungsraum: zwei Stühle, kleiner Tisch, Pflanze, Bild
	const by = raum.y0;
	obj.push(sessel(w, 'b1', 3.05, by, 2.1, 62, '#D98A3E', '#FFE9C2'));
	obj.push(sessel(w, 'b2', 4.85, by, 2.1, -62, '#D98A3E', '#FFE9C2'));
	obj.push(w.box('bt', {x: 3.95, z: 2.7, bx: 0.7, bz: 0.55, y0: by + 0.4, y1: by + 0.46}, '#F1D9B4'));
	obj.push(w.linie('bl', [3.95, by, 2.7], [3.95, by + 0.4, 2.7], '#8A6A48', 0.035));
	obj.push(pflanze(w, 'bp', 5.35, by, 3.9, 1.5));
	add(w.poly('bb', [[3.2, by + 1.35, T - 0.05], [4.7, by + 1.35, T - 0.05], [4.7, by + 2.2, T - 0.05], [3.2, by + 2.2, T - 0.05]], '#F4DDB8', {stroke: '#FFF3DC', sw: 2}));
	add(w.poly('bb2', [[3.4, by + 1.5, T - 0.06], [3.95, by + 2, T - 0.06], [4.5, by + 1.5, T - 0.06]], '#7FBFA0'));
	out.push(...sortiert(obj));
	// Geschossdecken, Trennwände, Dach (Schnittkanten hell)
	for (let g = 0; g <= 3; g++) add(w.poly(`gd${g}`, [[-X - 0.1, g * E - 0.18, -0.02], [X + 0.1, g * E - 0.18, -0.02], [X + 0.1, g * E, -0.02], [-X - 0.1, g * E, -0.02]], g ? '#C9D4F6' : '#6F7CC0', {stroke: '#FFFFFF', sw: 1}));
	for (const x of spalten) add(w.poly(`gw${x}`, [[x - 0.09, 0, -0.03], [x + 0.09, 0, -0.03], [x + 0.09, 3 * E, -0.03], [x - 0.09, 3 * E, -0.03]], '#C9D4F6'));
	const da = w.box('dach', {x: 0, z: T / 2, bx: b + 0.8, bz: T + 0.8, y0: 3 * E, y1: 3 * E + 0.28}, '#7480C4', {top: '#97A3E2'});
	if (da) out.push(da.node);
	if (w.cam.x > X) add(w.poly('sw', [[X + 0.1, 0, 0], [X + 0.1, 0, T], [X + 0.1, 3 * E, T], [X + 0.1, 3 * E, 0]], shade(NAVY, 1.5), {stroke: '#9FB4FF', sw: 1}));
	if (w.cam.x < -X) add(w.poly('sv', [[-X - 0.1, 0, 0], [-X - 0.1, 0, T], [-X - 0.1, 3 * E, T], [-X - 0.1, 3 * E, 0]], shade(NAVY, 1.2), {stroke: '#9FB4FF', sw: 1}));
	// Beratungsraum hervorheben
	if (hell > 0.02) add(w.poly('hr', [[raum.x0, by, -0.06], [X, by, -0.06], [X, by + E - 0.18, -0.06], [raum.x0, by + E - 0.18, -0.06]], withAlpha('#FFD23F', 0.05 * hell), {stroke: withAlpha('#FFD23F', 0.95 * hell), sw: 6}));
	// Fassade: zwei Hälften schieben sich zur Seite (das Modell öffnet sich)
	if (auf < 0.995) {
		for (const s of [-1, 1]) {
			const d = s * auf * 7.5;
			const a = klemm(1.15 - auf * 1.2);
			if (a <= 0.01) continue;
			const xa = s < 0 ? -X - 0.1 : 0;
			const xb = s < 0 ? 0 : X + 0.1;
			const f: React.ReactNode[] = [];
			const h = w.poly(`fa${s}`, [[xa + d, 0, -0.12], [xb + d, 0, -0.12], [xb + d, 3 * E, -0.12], [xa + d, 3 * E, -0.12]], '#4653A6', {stroke: '#C9D4F6', sw: 2});
			if (h) f.push(h.node);
			for (let g = 0; g < 3; g++)
				for (let c = 0; c < 4; c++) {
					const x = xa + 0.55 + c * 1.42 + d;
					if (g === 0 && ((s < 0 && c === 3) || (s > 0 && c === 0))) continue;
					const q = fenster(w, `ff${s}${g}${c}`, x, x + 0.95, g * E + 0.9, g * E + 2.4, -0.15, random(`w42g${s}${g}${c}`) + 0.15, '#FFE2A8');
					if (q) f.push(q.node);
				}
			const tuer = w.poly(`tu${s}`, [[(s < 0 ? -1.1 : 0) + d, 0, -0.16], [(s < 0 ? 0 : 1.1) + d, 0, -0.16], [(s < 0 ? 0 : 1.1) + d, 2.4, -0.16], [(s < 0 ? -1.1 : 0) + d, 2.4, -0.16]], '#FFE2A8', {stroke: '#FFFFFF', sw: 2});
			if (tuer) f.push(tuer.node);
			out.push(<g key={`fg${s}`} opacity={a}>{f}</g>);
		}
	}
	void t;
	return out;
};
const shade2 = (k: number) => {
	const v = (n: number) => Math.round(Math.min(255, n * k)).toString(16).padStart(2, '0');
	return `#${v(196)}${v(160)}${v(118)}`;
};

const therapie = (w: Werkbank, t: number, on: number): React.ReactNode[] => {
	const {x, z} = THERAPIE;
	const o: (Obj | null)[] = [];
	const so = sockel3(w, 'tp', x, z, 3.6, 0, 0.24, '#1E6F72', '#2A8E8C');
	const out: React.ReactNode[] = [];
	if (so) out.push(so.node);
	const tep = w.scheibe('tt', x, z, 0.26, 2.5, '#8FD9C8', {opacity: 0.32});
	if (tep) out.push(tep.node);
	// Geschwungene Rückwand
	for (let i = 0; i < 16; i++) {
		const a = ((-62 + i * 7.75) * Math.PI) / 180;
		const b = ((-62 + (i + 1) * 7.75) * Math.PI) / 180;
		const q = w.poly(`tw${i}`, [[x + Math.sin(a) * 3.5, 0.24, z + Math.cos(a) * 3.5], [x + Math.sin(b) * 3.5, 0.24, z + Math.cos(b) * 3.5], [x + Math.sin(b) * 3.5, 2.9, z + Math.cos(b) * 3.5], [x + Math.sin(a) * 3.5, 2.9, z + Math.cos(a) * 3.5]], shade('#1F6E78', 0.8 + 0.05 * (i % 2) + 0.018 * i), {stroke: 'rgba(180,255,240,0.18)', sw: 1});
		if (q) out.push(q.node);
	}
	o.push(sessel(w, 's1', x - 1.15, 0.24, z + 0.3, 66, '#59C2AE'));
	o.push(sessel(w, 's2', x + 1.15, 0.24, z + 0.3, -66, '#59C2AE'));
	o.push(w.box('tb', {x, z: z + 0.9, bx: 0.75, bz: 0.6, y0: 0.66, y1: 0.72}, '#F1E3CC'));
	o.push(w.linie('tb1', [x, 0.24, z + 0.9], [x, 0.66, z + 0.9], '#8A6A48', 0.04));
	o.push(pflanze(w, 'pf', x - 2.5, 0.24, z + 1.4, 1.7));
	o.push(w.linie('la', [x + 2.35, 0.24, z + 1.5], [x + 2.35, 2.2, z + 1.5], '#D9C9A8', 0.03, {min: 2}));
	const lk = w.P([x + 2.35, 2.3, z + 1.5]);
	if (lk) o.push({depth: lk.depth, node: <g key="lk"><circle cx={lk.x} cy={lk.y} r={1.5 * lk.scale} fill="url(#tw-lampe)" opacity={0.8 + 0.06 * Math.sin(t / 20)} /><path d={`M${lk.x - 0.2 * lk.scale} ${lk.y - 0.18 * lk.scale} h${0.4 * lk.scale} l${0.14 * lk.scale} ${0.36 * lk.scale} h${-0.68 * lk.scale} Z`} fill="#FFE9C2" /></g>});
	out.push(...sortiert(o));
	return [<g key="therapie" opacity={on}>{out}</g>];
};

const stationen = (w: Werkbank, t: number, on: readonly number[]): React.ReactNode[] => {
	const o: (Obj | null)[] = [];
	for (const [i, s] of STATIONEN.entries()) {
		const a = klemm(on[i] ?? 0);
		if (a <= 0.01) continue;
		const h = s.h * a;
		if (i === 0) {
			const q = sockel3(w, `sa${i}`, s.x, s.z, s.r, 0, h, '#C98A2C', '#FFC857');
			if (q) o.push({...q, node: <g key={`sg${i}`}>{w.scheibe(`gl${i}`, s.x, s.z, 0.02, s.r * 1.5, withAlpha('#FFD23F', 0.16 + 0.05 * Math.sin(t / 14)))?.node}{q.node}</g>});
		} else {
			const p = w.P([s.x, h / 2, s.z]);
			if (!p) continue;
			const kante = withAlpha('#C9D4F6', 0.95);
			const rand = [-1, 1].map((k) => w.linie(`sk${i}${k}`, [s.x + k * s.r, 0, s.z], [s.x + k * s.r, h, s.z], kante, 0.01, {min: 3.5, dash: '14 11', cap: 'butt'})?.node);
			o.push({
				depth: p.depth,
				node: (
					<g key={`sg${i}`}>
						{w.scheibe(`su${i}`, s.x, s.z, 0.02, s.r, 'rgba(140,165,255,0.10)', {stroke: withAlpha('#C9D4F6', 0.5), sw: 2.5, dash: '12 10'})?.node}
						{rand}
						{w.scheibe(`so${i}`, s.x, s.z, h, s.r, 'rgba(140,165,255,0.16)', {stroke: kante, sw: 4, dash: '14 11'})?.node}
					</g>
				),
			});
		}
		if (i > 0) {
			const v = STATIONEN[i - 1];
			o.push(w.linie(`sv${i}`, [v.x + v.r, v.h * klemm(on[i - 1]), v.z + 0.3], [s.x - s.r, h, s.z - 0.2], withAlpha('#C9D4F6', 0.75 * a), 0.012, {min: 4, dash: '3 14'}));
		}
	}
	return sortiert(o);
};

export type ThemenWeltProps = {cam: WorldCam; t: number; auf: number; hell: number; therapieOn: number; stationenOn?: readonly number[]; opacity?: number};

export const ThemenWelt: React.FC<ThemenWeltProps> = ({cam, t, auf, hell, therapieOn, stationenOn = [0, 0, 0], opacity = 1}) => {
	const w = werkbank(cam);
	const linien: React.ReactNode[] = [];
	for (let x = -30; x <= 60; x += 3) {
		const l = w.linie(`gx${x}`, [x, 0, -14], [x, 0, 40], 'rgba(130,165,255,0.13)', 0.012, {min: 1.2});
		if (l) linien.push(l.node);
	}
	for (let z = -12; z <= 40; z += 3) {
		const l = w.linie(`gz${z}`, [-40, 0, z], [70, 0, z], 'rgba(130,165,255,0.13)', 0.012, {min: 1.2});
		if (l) linien.push(l.node);
	}
	return (
		<AbsoluteFill style={{opacity, background: 'linear-gradient(#070B24 0%, #101A4A 34%, #1B2A6A 50%, #131C4C 62%, #080C28 100%)'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="tw-lampe">
						<stop offset="0" stopColor="rgba(255,233,194,0.75)" />
						<stop offset="0.4" stopColor="rgba(255,220,160,0.22)" />
						<stop offset="1" stopColor="rgba(255,220,160,0)" />
					</radialGradient>
				</defs>
				{linien}
				{stationen(w, t, stationenOn)}
				{therapieOn > 0.01 ? therapie(w, t, therapieOn) : null}
				{cam.x < 26 ? schule(w, t, auf, hell) : null}
			</svg>
		</AbsoluteFill>
	);
};

export const THEMEN_CAMS = {
	front: {x: 0, y: 6.2, z: -19, pitch: 4, yaw: 0, f: 1000, cy: 1000} as WorldCam,
	schnitt: {x: 1.2, y: 6.6, z: -14.5, pitch: 6, yaw: 1, f: 1000, cy: 940} as WorldCam,
	beratung: {x: 5.6, y: 6, z: -7.6, pitch: 7, yaw: -9, f: 1000, cy: 950} as WorldCam,
	therapie: {x: THERAPIE.x + 0.4, y: 3.6, z: -7.2, pitch: 12, yaw: -2, f: 1000, cy: 1000} as WorldCam,
	stationen: {x: 33.3, y: 6.2, z: -11.4, pitch: 12, yaw: 0.6, f: 1010, cy: 940} as WorldCam,
};
