import {
	bankenviertelApproach,
	commerzbankOrbit,
	eisernerStegCrossing,
	eisernerStegPassage,
	ezbFlyIn,
	hochhausReihe,
	mainTowerAscent,
	messeturmApproach,
	museumsuferTracking,
	roemerbergApproach,
	roemerbergDom,
	signatureFlyIn,
	skylinePanorama,
	westendTowerApproach,
} from '../../world/camera/presets.ts';
import type {CameraPath} from '../../world/camera/engine.ts';
import type {Jahreszeit, LichtId} from '../../world/lighting.ts';

/** Ablauf des Showcase-Videos (Frames bei 30 fps). Überblendungen zwischen verschiedenen Orten: `BLENDE` Frames, beide Fahrten laufen dabei weiter. */
export const BLENDE = 12;

type Abschnitt = {
	id: string;
	titel: string;
	licht: (f: number) => LichtId | readonly [LichtId, LichtId, number];
	lichtName: string;
	jahreszeit: Jahreszeit;
	dauer: number;
	fahrt: (o: {from: number; dauer: number; anfahren: number; ausrollen: number}) => CameraPath;
};

const fest = (l: LichtId) => () => l;
const u = (f: number, a: number, b: number) => {
	const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

export const ABSCHNITTE: Abschnitt[] = [
	{id: 'anflug', titel: 'Skyline-Anflug über den Main', licht: fest('night'), lichtName: 'Night', jahreszeit: 'winter', dauer: 246, fahrt: (o) => signatureFlyIn({...o, anfahren: 0.12})},
	{id: 'steg', titel: 'Eiserner Steg', licht: fest('blueHour'), lichtName: 'Blue Hour', jahreszeit: 'winter', dauer: 138, fahrt: (o) => eisernerStegPassage(o)},
	{id: 'stegdeck', titel: 'Eiserner Steg', licht: fest('blueHour'), lichtName: 'Blue Hour', jahreszeit: 'winter', dauer: 112, fahrt: (o) => eisernerStegCrossing(o)},
	{id: 'commerzbank', titel: 'Commerzbank Tower', licht: fest('day'), lichtName: 'Day', jahreszeit: 'sommer', dauer: 150, fahrt: (o) => commerzbankOrbit({...o, winkel: [152, 96]})},
	{id: 'maintower', titel: 'Main Tower', licht: fest('day'), lichtName: 'Day', jahreszeit: 'sommer', dauer: 132, fahrt: (o) => mainTowerAscent(o)},
	{id: 'messeturm', titel: 'Messeturm', licht: fest('goldenHour'), lichtName: 'Golden Hour', jahreszeit: 'herbst', dauer: 234, fahrt: (o) => messeturmApproach(o)},
	{id: 'hochhaeuser', titel: 'Omniturm · FOUR · Main Tower', licht: fest('summer'), lichtName: 'Summer', jahreszeit: 'sommer', dauer: 138, fahrt: (o) => hochhausReihe({...o, strecke: [0, 0.62]})},
	{id: 'westend', titel: 'Westend Tower', licht: fest('blueHour'), lichtName: 'Blue Hour', jahreszeit: 'winter', dauer: 122, fahrt: (o) => westendTowerApproach(o)},
	{id: 'roemer', titel: 'Römerberg', licht: fest('night'), lichtName: 'Night', jahreszeit: 'winter', dauer: 144, fahrt: (o) => roemerbergApproach({...o, ausrollen: 0.3})},
	{id: 'dom', titel: 'Ostzeile und Kaiserdom', licht: fest('goldenHour'), lichtName: 'Golden Hour', jahreszeit: 'herbst', dauer: 126, fahrt: (o) => roemerbergDom(o)},
	{id: 'museumsufer', titel: 'Museumsufer', licht: fest('winter'), lichtName: 'Winter', jahreszeit: 'winter', dauer: 120, fahrt: (o) => museumsuferTracking(o)},
	{id: 'ezb', titel: 'Europäische Zentralbank', licht: fest('sunrise'), lichtName: 'Sunrise', jahreszeit: 'winter', dauer: 150, fahrt: (o) => ezbFlyIn(o)},
	{
		id: 'licht',
		titel: 'Bankenviertel',
		licht: (f) => (f < 118 ? (['day', 'goldenHour', u(f, 22, 96)] as const) : (['goldenHour', 'night', u(f, 134, 216)] as const)),
		lichtName: 'Day → Golden Hour → Night',
		jahreszeit: 'sommer',
		dauer: 252,
		fahrt: (o) => bankenviertelApproach(o),
	},
	{id: 'finale', titel: 'Frankfurt am Main', licht: fest('night'), lichtName: 'Night', jahreszeit: 'winter', dauer: 372, fahrt: (o) => skylinePanorama({...o, ausrollen: 0.34})},
];

export type Geplant = Abschnitt & {from: number; path: CameraPath; kamera: CameraPath};

/** Absolute Zeitachse: Jeder Abschnitt beginnt `BLENDE` Frames vor dem Ende des vorherigen; an Blenden bleibt die Fahrt in Bewegung. */
export const showcasePlan = (): {szenen: Geplant[]; dauer: number} => {
	let t = 0;
	const szenen = ABSCHNITTE.map((a, i) => {
		const from = t;
		const letzte = i === ABSCHNITTE.length - 1;
		const path = a.fahrt({from, dauer: a.dauer, anfahren: i === 0 ? 0.12 : 0, ausrollen: letzte ? 0.34 : 0});
		t += a.dauer - (letzte ? 0 : BLENDE);
		return {...a, from, path, kamera: path};
	});
	return {szenen, dauer: t};
};
export const SHOWCASE_FRAMES = showcasePlan().dauer;
