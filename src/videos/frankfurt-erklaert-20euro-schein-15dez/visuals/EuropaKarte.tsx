import React from 'react';
import {geoBounds, geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {FeatureCollection, Geometry} from 'geojson';
import type {Topology} from 'topojson-specification';
import world50m from 'world-atlas/countries-50m.json';
import {random} from 'remotion';
import {type PlaneBillboard, type PlaneCamera, TiltedPlane} from '../../../components/map/TiltedPlane';

/**
 * #35 – Europakarte als 2,5D-Ebene (Natural Earth 50m über world-atlas, gemeinfrei): alle Länder als extrudierte Landmasse mit
 * leuchtenden Küsten, Meer mit Raster, „Stadtlichter“; Orte als 2D-Billboards. Keine politische Markierung (kein Euroraum eingefärbt –
 * das Video nennt dazu keine Zahl), nur die drei Orte der Institutionen.
 */
export const EU_PLANE = {width: 1400, height: 1500} as const;

type Geo = {laender: string[]; project: (ll: [number, number]) => [number, number]};
let cache: Geo | null = null;

/** Ausschnitt lon −12…34, lat 34…62 (Mercator), einmalig projiziert. */
export const europaGeo = (): Geo => {
	if (cache) return cache;
	const topology = world50m as unknown as Topology;
	const all = feature(topology, topology.objects.countries) as unknown as FeatureCollection<Geometry>;
	const rahmen = {
		type: 'Feature',
		properties: {},
		geometry: {type: 'MultiPoint', coordinates: [[-12, 34], [34, 34], [34, 62], [-12, 62]]},
	} as const;
	const projection = geoMercator().fitExtent(
		[
			[0, 0],
			[EU_PLANE.width, EU_PLANE.height],
		],
		rahmen as unknown as Parameters<ReturnType<typeof geoMercator>['fitExtent']>[1],
	);
	projection.clipExtent([
		[-900, -900],
		[EU_PLANE.width + 900, EU_PLANE.height + 900],
	]);
	const path = geoPath(projection);
	// nur Länder, deren Ausdehnung den erweiterten Ausschnitt berührt (Rechenzeit, keine Weltkarte)
	const laender = all.features
		.filter((f) => {
			const [[w, s2], [e, n]] = geoBounds(f);
			return (e > -30 || w > e) && w < 50 && n > 25 && s2 < 75;
		})
		.map((f) => path(f) ?? '')
		.filter((d) => d.length > 0);
	cache = {laender, project: (ll) => projection(ll) as [number, number]};
	return cache;
};

export const EuropaKarte: React.FC<{camera: PlaneCamera; t: number; anchor?: [number, number]; markers?: PlaneBillboard[]; overlay?: React.ReactNode; extrude?: number}> = ({camera, t, anchor = [540, 900], markers = [], overlay, extrude = 6}) => {
	const geo = europaGeo();
	const {width, height} = EU_PLANE;
	const lichter = React.useMemo(
		() =>
			new Array(160).fill(0).map((_, i) => ({
				x: 300 + random(`eu-l-x-${i}`) * 900,
				y: 380 + random(`eu-l-y-${i}`) * 820,
				r: 1.2 + random(`eu-l-r-${i}`) * 2.2,
				p: random(`eu-l-p-${i}`) * 6,
			})),
		[],
	);
	const svg = (children: React.ReactNode) => (
		<svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{overflow: 'visible'}}>
			{children}
		</svg>
	);
	const land = geo.laender.join(' ');
	const layers = [
		{
			key: 'meer',
			z: -extrude * 4 - 6,
			node: svg(
				<>
					<rect x={-2400} y={-2400} width={width + 4800} height={height + 4800} fill="#060A24" />
					<g opacity={0.22}>
						{new Array(50).fill(0).map((_, i) => (
							<line key={`h${i}`} x1={-2400} x2={width + 2400} y1={i * 70 - 300} y2={i * 70 - 300} stroke="#2A3A7A" strokeWidth={1} />
						))}
						{new Array(50).fill(0).map((_, i) => (
							<line key={`v${i}`} y1={-2400} y2={height + 2400} x1={i * 70 - 300} x2={i * 70 - 300} stroke="#2A3A7A" strokeWidth={1} />
						))}
					</g>
				</>,
			),
		},
		...new Array(extrude).fill(0).map((_, k) => ({
			key: `land-${k}`,
			z: -(extrude - k) * 4,
			node: svg(<path d={land} fill={k === 0 ? '#0C1232' : `rgb(${20 + k * 3}, ${28 + k * 4}, ${70 + k * 6})`} stroke="#33468E" strokeWidth={1.2} strokeLinejoin="round" />),
		})),
		{
			key: 'oben',
			z: 0,
			node: svg(
				<>
					<defs>
						<linearGradient id="eu-top" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#4660B4" />
							<stop offset="0.6" stopColor="#33489A" />
							<stop offset="1" stopColor="#25367A" />
						</linearGradient>
						<clipPath id="eu-clip">
							<path d={land} />
						</clipPath>
					</defs>
					<path d={land} fill="url(#eu-top)" stroke="#9DB6FF" strokeWidth={1.8} strokeOpacity={0.85} strokeLinejoin="round" />
					<g clipPath="url(#eu-clip)">
						{lichter.map((l, i) => (
							<circle key={i} cx={l.x} cy={l.y} r={l.r} fill="#FFD9A0" opacity={0.22 + 0.2 * Math.sin(t / 14 + l.p)} />
						))}
					</g>
					{overlay}
				</>,
			),
		},
	];
	return <TiltedPlane width={width} height={height} camera={camera} anchor={anchor} perspective={1500} layers={layers} billboards={markers} mask="radial-gradient(ellipse 62% 58% at 50% 50%, #000 70%, transparent 100%)" />;
};
