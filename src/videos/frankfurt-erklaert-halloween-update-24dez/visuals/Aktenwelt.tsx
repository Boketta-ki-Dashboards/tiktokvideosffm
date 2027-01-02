import React from 'react';
import {random} from 'remotion';
import type {FeatureCollection, MultiPolygon, Polygon} from 'geojson';
import {feature} from 'topojson-client';
import type {Topology} from 'topojson-specification';
import world50m from 'world-atlas/countries-50m.json';
import {withAlpha} from '../../../lib/color';
import type {FullCam} from '../../../world';
import {mix, type Obj, shade, type V3, werkbank} from '../../frankfurt-erklaert-genz-zukunftsforum-23dez/visuals/Welt3D';
import {FARBE} from '../data/fakten';

/**
 * Aktenwelt #43 – eine zusammenhängende Modellwelt für die behördliche Aufarbeitung: Länderkarte (Natural Earth, gemeinfrei, geografisch richtig)
 * → symbolische Akte → zwei getrennte Rechtsebenen. Eine Kamera, eine Leuchtspur am vorderen Rand. Keine Reiseroute, keine Flaggen,
 * keine Namen, keine Aktenzeichen, keine Behördenzeichen.
 */
const S = 1.15;
export const geo = (lon: number, lat: number, y = 0): V3 => [(lon - 10.2) * 0.643 * S, y, (lat - 49.3) * S];
export const FRANKFURT = geo(8.68, 50.11);
export const SCHWEIZ_MITTE = geo(8.23, 46.75);

type Land = {id: string; ringe: [number, number][][]};
let laenderCache: Land[] | null = null;
const laender = (): Land[] => {
	if (laenderCache) return laenderCache;
	const topo = world50m as unknown as Topology;
	const all = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Polygon | MultiPolygon, {name: string}>;
	laenderCache = all.features.flatMap((f) => {
		if (!f.geometry) return [];
		const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
		const ringe = polys
			.map((p) => p[0] as [number, number][])
			.filter((r) => r.some(([x, y]) => x > -3 && x < 22 && y > 42.5 && y < 57.5))
			.map((r) => (r.length > 700 ? r.filter((_, i) => i % 2 === 0) : r).map(([x, y]) => [Math.max(-9, Math.min(28, x)), Math.max(39, Math.min(60, y))] as [number, number]))
			.filter((r) => r.length > 8);
		return ringe.length ? [{id: f.properties.name, ringe}] : [];
	});
	return laenderCache;
};

const AKTE_X = 14;
const RECHT_X = 27.6;
/** Beschriftungspunkte für die 2D-Ebene. */
export const AKTEN_PUNKT = {
	frankfurt: [FRANKFURT[0], 0.95, FRANKFURT[2]] as V3,
	schweiz: [SCHWEIZ_MITTE[0], 0.7, SCHWEIZ_MITTE[2]] as V3,
	ebeneA: [RECHT_X, 0.6, 4.4] as V3,
	ebeneB: [RECHT_X, 0.6, -0.7] as V3,
};

export const AktenDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<linearGradient id="h43boden" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#070C22" />
				<stop offset="0.42" stopColor="#0E1840" />
				<stop offset="1" stopColor="#060A1E" />
			</linearGradient>
			<linearGradient id="h43papier" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#F7F9FF" />
				<stop offset="1" stopColor="#C9D3EC" />
			</linearGradient>
			<radialGradient id="h43schein">
				<stop offset="0" stopColor="#9CC8FF" stopOpacity="0.5" />
				<stop offset="1" stopColor="#9CC8FF" stopOpacity="0" />
			</radialGradient>
		</defs>
	</svg>
);

export const Aktenwelt: React.FC<{cam: FullCam; t: number; /** 0–1 Schweiz hervorgehoben */ schweiz: number; /** 0–1 Akte aufgebaut */ akte: number; /** 0–1 beide Ebenen */ ebenen: [number, number]}> = ({cam, t, schweiz, akte, ebenen}) => {
	const w = werkbank(cam);
	const o: (Obj | null)[] = [];
	const n = (x: Obj | null) => o.push(x);
	// Tischraster und Leuchtspur
	for (let x = -9; x <= 36; x += 1.5) n(w.linie(`rx${x}`, [x, 0, -7], [x, 0, 12], withAlpha('#7FA0E8', 0.13), 0.008, {min: 1}));
	for (let z = -7; z <= 12; z += 1.5) for (let x = -9; x < 36; x += 9) n(w.linie(`rz${z}-${x}`, [x, 0, z], [x + 9, 0, z], withAlpha('#7FA0E8', 0.13), 0.008, {min: 1}));
	const spur: V3[] = [[-7, 0.02, -5.2], [6, 0.02, -5.2], [10.4, 0.02, -4.2], [18, 0.02, -4.2], [22.4, 0.02, -3.2]];
	for (let i = 0; i < spur.length - 1; i++) {
		n(w.linie(`sp${i}b`, spur[i], spur[i + 1], withAlpha('#9CC8FF', 0.2), 0.2));
		n(w.linie(`sp${i}`, spur[i], spur[i + 1], '#BFDcFF', 0.035, {min: 2.5}));
	}
	const nahKarte = cam.x < 11;
	if (nahKarte) {
		const puls = 0.5 + 0.5 * Math.sin(t / 9);
		const liste = laender();
		const land = (l: Land, h: number, seite: string, oben: string, kante: string, sw: number, stufen: number) => {
			l.ringe.forEach((r, i) => {
				const p = (y: number) => r.map(([x, y2]) => geo(x, y2, y));
				for (let k = 0; k < stufen; k++) n(w.poly(`${l.id}${i}s${k}`, p((h * k) / stufen), shade(seite, 0.7 + (0.5 * k) / stufen)));
				n(w.poly(`${l.id}${i}t`, p(h), oben, {stroke: kante, sw}));
			});
		};
		for (const l of liste) if (l.id !== 'Germany' && l.id !== 'Switzerland') land(l, 0.07, '#0F1A40', '#1B2856', withAlpha('#8FB0F0', 0.5), 1.5, 2);
		const de = liste.find((l) => l.id === 'Germany');
		const ch = liste.find((l) => l.id === 'Switzerland');
		if (de) land(de, 0.2, '#1B2C68', '#31478F', withAlpha('#C9DBFF', 0.95), 2.6, 5);
		if (ch) {
			const h = mix(0.08, 0.42, schweiz);
			if (schweiz > 0.02) ch.ringe.forEach((r, i) => [26, 15, 7].forEach((b, k) => n(w.poly(`gl${i}${k}`, r.map(([x, y]) => geo(x, y, 0.09)), 'none', {stroke: withAlpha(FARBE.schweiz, (0.1 + 0.07 * k) * schweiz * (0.75 + 0.25 * puls)), sw: b}))));
			const oben = schweiz > 0.5 ? '#3FA9CF' : '#1F3C6A';
			land(ch, h, '#14506E', oben, withAlpha('#E6FBFF', 0.5 + 0.5 * schweiz), 2 + 1.4 * schweiz, 6);
		}
		// Frankfurt: kleiner Ortsmarker
		const [fx, , fz] = FRANKFURT;
		n(w.scheibe('fr1', fx, fz, 0.22, 0.34 + 0.06 * puls, withAlpha('#FF5A66', 0.28)));
		n(w.scheibe('fr2', fx, fz, 0.23, 0.15, '#FF5A66', {stroke: '#FFFFFF', sw: 2}));
		n(w.linie('fr3', [fx, 0.22, fz], [fx, 0.86, fz], '#FFFFFF', 0.018, {min: 2}));
		n(w.kugel('fr4', [fx, 0.9, fz], 0.085, '#FF5A66', '#FFFFFF'));
	}
	// Symbolische Akte: geneigte Mappe mit Blättern, nur Linien statt Text
	if (cam.x > 2 && cam.x < 26 && akte > 0.01) {
		const nei = (58 * Math.PI) / 180;
		const c = Math.cos(nei);
		const sn = Math.sin(nei);
		const bl = (x: number, v: number, dx: number, hub: number): V3 => [AKTE_X + x + dx, 0.32 + v * sn + hub * c, -0.9 + v * c - hub * sn];
		const platte = (k: string, x0: number, x1: number, v0: number, v1: number, dx: number, hub: number, f: string, opt: {stroke?: string; sw?: number; opacity?: number} = {}) => n(w.poly(k, [bl(x0, v0, dx, hub), bl(x1, v0, dx, hub), bl(x1, v1, dx, hub), bl(x0, v1, dx, hub)], f, opt));
		n(w.scheibe('ak0', AKTE_X, 0.6, 0.02, 4.4, withAlpha('#7FA0E8', 0.1)));
		n(w.scheibe('ak1', AKTE_X, 0.6, 0.03, 3.6, withAlpha('#0A1130', 0.7), {stroke: withAlpha('#9CC8FF', 0.5), sw: 2}));
		const a = akte;
		for (let k = 0; k < 6; k++) platte(`mp${k}`, -2.35, 2.35, -0.1, 4.6 * a, 0, -0.3 + k * 0.03, shade('#3A5596', 0.6 + k * 0.05));
		platte('mpt', -2.35, 2.35, -0.1, 4.6 * a, 0, -0.1, '#4A68B0', {stroke: '#A9C4F5', sw: 2});
		for (let s = 0; s < 3; s++) {
			const auf = Math.max(0, Math.min(1, a * 1.8 - 0.5 - s * 0.16));
			const hub = 0.02 + s * 0.09 + (1 - auf) * 0.9;
			const dx = [-0.12, 0.1, 0][s];
			platte(`bl${s}s`, -2.02, 2.02, 0.12, 4.28 * a, dx + 0.04, hub - 0.05, 'rgba(3,6,20,0.4)');
			platte(`bl${s}`, -2, 2, 0.14, 4.3 * a, dx, hub, s === 2 ? '#EEF3FF' : '#CBD6EF', {stroke: '#FFFFFF', sw: 1.4, opacity: auf});
			if (s === 2 && auf > 0.6) {
				platte('kopf', -1.6, 0.4, 3.75, 4.0, 0, hub + 0.01, '#8FA6D8');
				for (let r = 0; r < 7; r++) platte(`z${r}`, -1.6, -1.6 + 3.2 * (0.62 + 0.36 * random(`h43z${r}`)), 3.2 - r * 0.42, 3.34 - r * 0.42, 0, hub + 0.01, '#B9C6E4');
			}
		}
	}
	// Zwei getrennte Ebenen (Aufenthaltsrecht hinten oben, Strafrecht vorn) – ohne Verbindung
	if (cam.x > 14) {
		const ebene = (k: string, z: number, farbe: string, grund: string, on: number, strich: boolean) => {
			if (on <= 0.01) return;
			const l = 7.4 * on;
			const x0 = RECHT_X - 3.7;
			n(w.box(`${k}s`, {x: x0 + l / 2, z, bx: l, bz: 3, y0: 0.02, y1: 0.34}, '#24346E', {top: grund, stroke: farbe, sw: 2.5}));
			n(w.linie(`${k}l`, [x0 + 0.3, 0.36, z - 0.95], [x0 + Math.max(0.4, l - 0.3), 0.36, z - 0.95], farbe, 0.04, {min: 3, dash: strich ? '16 12' : undefined}));
			for (let i = 0; i < 3; i++) {
				const px = x0 + 1.2 + i * 2.5;
				if (px > x0 + l - 0.6) continue;
				n(w.scheibe(`${k}p${i}`, px, z + 0.62, 0.36, 0.3, withAlpha(farbe, i === 0 ? 0.9 : 0.22), {stroke: farbe, sw: 2, dash: i === 0 ? undefined : '7 6'}));
			}
		};
		ebene('ea', 3.7, FARBE.amt, '#2C4C86', ebenen[0], false);
		ebene('eb', -1.4, FARBE.recht, '#463A86', ebenen[1], true);
	}
	return (
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#050919 0%, #0A1232 38%, #0E1A48 56%, #070C24 100%)'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
				<ellipse cx={540} cy={900} rx={760} ry={520} fill="url(#h43schein)" opacity={0.42} />
				{o.map((x) => x?.node ?? null)}
			</svg>
		</div>
	);
};
