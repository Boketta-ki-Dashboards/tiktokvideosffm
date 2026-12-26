import {ziel} from '../landmarks.ts';
import type {V3} from '../math.ts';
import {type CameraPath, flight, type FlightPoint, orbit} from './engine.ts';

/**
 * CameraPresets – dauerhafte Bibliothek der FrankfurtRedNews-Kamerafahrten. Alle Fahrten sind parametrisiert und enthalten keine Texte:
 *
 *   const fahrt = useMemo(() => signatureFlyIn({from: 0, dauer: 240}), []);
 *   <FrankfurtWorld camera={fahrt.at(frame)} t={frame} />
 *
 * Gemeinsame Optionen: `from`/`dauer` (Frames), `strecke` [Start, Ende] als Teilstück 0–1 der Bahn (Geschwindigkeit = Strecke/Dauer),
 * `ziel` (anderer Blickpunkt), `zoom` (Faktor auf die Brennweite), `bildmitte` (cy-Verschiebung in px: positiv = Welt tiefer, mehr Platz oben
 * für Überschriften), `anfahren`/`ausrollen` (0 = Szene beginnt/endet in voller Fahrt, z. B. an einem Schnitt).
 */
export type PresetOptions = {
	from: number;
	dauer: number;
	ziel?: V3;
	zoom?: number;
	bildmitte?: number;
	/** Ausschnitt der Bahn, 0–1. */
	strecke?: [number, number];
	anfahren?: number;
	ausrollen?: number;
};

const T = ziel;
const SKYLINE: V3 = [-660, 122, 330];

const bahn = (punkte: FlightPoint[], o: PresetOptions, std: {anfahren?: number; ausrollen?: number} = {}): CameraPath => {
	const zoom = o.zoom ?? 1;
	const dy = o.bildmitte ?? 0;
	const P = punkte.map((p) => ({...p, ziel: o.ziel ?? p.ziel, f: (p.f ?? 1200) * zoom, cy: (p.cy ?? 1060) + dy}));
	const anfahren = o.anfahren ?? std.anfahren ?? 0.18;
	const ausrollen = o.ausrollen ?? std.ausrollen ?? 0.24;
	if (!o.strecke) return flight(P, {from: o.from, dauer: o.dauer, anfahren, ausrollen});
	// Teilstück: gleiche Bahn, eigener weicher Fortschritt innerhalb des Teilstücks
	const [a, b] = o.strecke;
	const voll = flight(P, {from: 0, dauer: 1, anfahren: 0, ausrollen: 0});
	const lauf = flight([{pos: [a * 1000, 0, 0]}, {pos: [b * 1000, 0, 0]}], {from: o.from, dauer: o.dauer, anfahren, ausrollen});
	return {from: o.from, to: o.from + o.dauer, schnitte: [], at: (frame) => voll.at(lauf.at(frame).x / 1000)};
};

/** 01 · Flug entlang des Mains auf die Skyline zu, langsam zunehmende Tiefe (Standard-Einstieg). */
export const signatureFlyIn = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [1010, 58, -78], ziel: SKYLINE, f: 1960, cy: 1090},
			{pos: [780, 46, -40], ziel: SKYLINE, f: 1920, cy: 1090},
			{pos: [560, 38, 4], ziel: SKYLINE, f: 1840, cy: 1085},
			{pos: [330, 36, 34], ziel: [-660, 124, 330], f: 1730, cy: 1080},
			{pos: [130, 40, 26], ziel: [-650, 128, 330], f: 1600, cy: 1075},
		],
		o,
	);

/** 02 · Die Skyline taucht hinter der Alten Brücke auf: tief am Wasser, dann weich nach oben. */
export const skylineReveal = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [520, 4.2, 26], ziel: [-600, 58, 320], f: 1240, cy: 1000},
			{pos: [500, 5.6, 27], ziel: [-600, 70, 320], f: 1240, cy: 1010},
			{pos: [468, 17, 28], ziel: [-620, 100, 325], f: 1260, cy: 1040},
			{pos: [430, 34, 28], ziel: SKYLINE, f: 1300, cy: 1070},
			{pos: [388, 44, 26], ziel: SKYLINE, f: 1320, cy: 1080},
		],
		o,
		{anfahren: 0.22, ausrollen: 0.3},
	);

/** 03 · Gezielter Anflug auf das Bankenviertel vom Main her. */
export const bankenviertelApproach = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-120, 48, -110], ziel: [-650, 116, 330], f: 1120, cy: 1080},
			{pos: [-240, 72, -40], ziel: [-650, 124, 330], f: 1060, cy: 1070},
			{pos: [-350, 104, 40], ziel: [-650, 132, 335], f: 1000, cy: 1060},
			{pos: [-430, 134, 110], ziel: [-640, 140, 345], f: 940, cy: 1050},
		],
		o,
	);

/** 04 · Kontrollierter Orbit um den Commerzbank Tower (Winkel in Grad: 180 = Blick von Süden, 90 = von Osten). */
export const commerzbankOrbit = (o: PresetOptions & {winkel?: [number, number]; radius?: [number, number]; hoehe?: [number, number]}): CameraPath =>
	orbit({
		mitte: [-560, 0, 336],
		radius: o.radius ?? [300, 235],
		hoehe: o.hoehe ?? [128, 196],
		winkel: o.winkel ?? [158, 74],
		ziel: o.ziel ?? T('commerzbank', 168),
		f: [980 * (o.zoom ?? 1), 1010 * (o.zoom ?? 1)],
		cy: [1000 + (o.bildmitte ?? 0), 1000 + (o.bildmitte ?? 0)],
		from: o.from,
		dauer: o.dauer,
		anfahren: o.anfahren,
		ausrollen: o.ausrollen,
	});

/** 05 · Anflug auf den Messeturm über das Westend. */
export const messeturmApproach = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-1500, 118, 830], ziel: T('messeturm', 140), f: 1240, cy: 1040},
			{pos: [-1660, 132, 744], ziel: T('messeturm', 150), f: 1160, cy: 1030},
			{pos: [-1810, 150, 660], ziel: T('messeturm', 162), f: 1080, cy: 1020},
			{pos: [-1916, 170, 596], ziel: T('messeturm', 176), f: 1000, cy: 1010},
		],
		o,
	);

/** 06 · Senkrechte Fahrt am Main Tower hinauf, oben Blick über die Stadt. */
export const mainTowerAscent = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-806, 26, 512], ziel: [-713, 44, 472], f: 820, cy: 1000},
			{pos: [-808, 84, 514], ziel: [-713, 98, 472], f: 820, cy: 1000},
			{pos: [-812, 150, 518], ziel: [-712, 158, 470], f: 830, cy: 1000},
			{pos: [-822, 212, 526], ziel: [-690, 196, 450], f: 860, cy: 1010},
			{pos: [-838, 254, 540], ziel: [-520, 170, 330], f: 900, cy: 1030},
		],
		o,
		{anfahren: 0.14, ausrollen: 0.3},
	);

/** 07 · Entlang des Mains nach Osten zur EZB. */
export const ezbFlyIn = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [640, 56, -14], ziel: T('ezb', 88), f: 1500, cy: 1080},
			{pos: [860, 58, -56], ziel: T('ezb', 92), f: 1400, cy: 1075},
			{pos: [1070, 52, -104], ziel: T('ezb', 97), f: 1230, cy: 1070},
			{pos: [1240, 50, -146], ziel: T('ezb', 102), f: 1020, cy: 1065},
		],
		o,
	);

/** 08 · Über den Eisernen Steg: auf Augenhöhe durch das Fachwerk von Sachsenhausen zur Altstadt. */
export const eisernerStegCrossing = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [11.6, 10.9, -98], ziel: [-22, 14.5, 70], f: 760, cy: 1010},
			{pos: [3.4, 11.4, -60], ziel: [-26, 16, 100], f: 760, cy: 1010},
			{pos: [-6, 11.8, -19], ziel: [-38, 19, 140], f: 770, cy: 1015},
			{pos: [-15.6, 11.8, 25], ziel: [-46, 26, 200], f: 790, cy: 1020},
		],
		o,
	);

/** 08b · Seitliche Vorbeifahrt am Eisernen Steg über dem Wasser, Skyline dahinter. */
export const eisernerStegPassage = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [196, 21, 40], ziel: [-60, 20, 8], f: 960, cy: 1040},
			{pos: [140, 17, 6], ziel: [-150, 34, 40], f: 980, cy: 1050},
			{pos: [92, 15, -30], ziel: [-300, 62, 110], f: 1000, cy: 1060},
			{pos: [52, 21, -62], ziel: [-460, 92, 200], f: 1020, cy: 1065},
		],
		o,
	);

/** 09 · Vom Main durch das Fahrtor auf den Römerberg. */
export const roemerbergApproach = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [4, 62, -40], ziel: [-26, 22, 240], f: 940, cy: 1050},
			{pos: [-8, 52, 50], ziel: [-28, 20, 246], f: 920, cy: 1050},
			{pos: [-13, 36, 132], ziel: [-30, 19, 252], f: 880, cy: 1045},
			{pos: [-9, 21, 196], ziel: [-32, 18.5, 256], f: 820, cy: 1040},
			{pos: [5, 15, 224], ziel: [-32, 18, 257], f: 780, cy: 1035},
		],
		o,
	);

/** 09b · Römerberg: Schwenk von den Giebeln über die Ostzeile zum Kaiserdom. */
export const roemerbergDom = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-22, 15, 228], ziel: [28, 17, 246], f: 760, cy: 1035},
			{pos: [-20, 26, 236], ziel: [60, 28, 256], f: 790, cy: 1040},
			{pos: [-6, 44, 240], ziel: [130, 48, 264], f: 850, cy: 1045},
			{pos: [30, 60, 236], ziel: [196, 62, 268], f: 900, cy: 1045},
		],
		o,
	);

/** 10 · Flug durch die Zeil von der Konstablerwache zur Hauptwache. */
export const zeilFlythrough = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [318, 15, 722], ziel: [40, 18, 690], f: 800, cy: 1030},
			{pos: [180, 13.5, 715], ziel: [-60, 17, 662], f: 800, cy: 1030},
			{pos: [60, 13, 695], ziel: [-150, 17, 634], f: 800, cy: 1030},
			{pos: [-60, 13.5, 660], ziel: [-260, 20, 600], f: 820, cy: 1030},
			{pos: [-160, 17, 636], ziel: [-420, 60, 520], f: 860, cy: 1040},
		],
		o,
		{anfahren: 0.15, ausrollen: 0.22},
	);

/** 11 · Seitliche Fahrt entlang des Museumsufers, Skyline über dem Fluss. */
export const museumsuferTracking = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-96, 25, -128], ziel: [-520, 74, 300], f: 960, cy: 1060},
			{pos: [-262, 25, -214], ziel: [-600, 76, 320], f: 960, cy: 1060},
			{pos: [-420, 25.5, -318], ziel: [-690, 78, 330], f: 965, cy: 1060},
			{pos: [-570, 26, -434], ziel: [-790, 80, 330], f: 970, cy: 1060},
		],
		o,
	);

/** 12 · Langsame Rückfahrt zur ganzen Skyline (Standard-Abschluss). */
export const signatureOutro = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [360, 46, 32], ziel: SKYLINE, f: 1620, cy: 1080},
			{pos: [520, 56, 8], ziel: SKYLINE, f: 1680, cy: 1085},
			{pos: [700, 70, -26], ziel: [-680, 118, 330], f: 1760, cy: 1090},
			{pos: [880, 88, -58], ziel: [-700, 112, 330], f: 1820, cy: 1095},
		],
		o,
		{anfahren: 0.25, ausrollen: 0.35},
	);

/** 13 · Panoramabogen über die ganze Stadt (Showcase-Finale, Sonderausgaben). */
export const skylinePanorama = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-330, 62, -250], ziel: [-610, 122, 330], f: 900, cy: 1050},
			{pos: [-50, 80, -205], ziel: [-650, 119, 330], f: 1020, cy: 1050},
			{pos: [260, 98, -165], ziel: [-715, 113, 330], f: 1260, cy: 1045},
			{pos: [580, 112, -138], ziel: [-805, 106, 330], f: 1510, cy: 1040},
			{pos: [890, 122, -120], ziel: [-890, 100, 330], f: 1740, cy: 1035},
		],
		o,
		{anfahren: 0.16, ausrollen: 0.3},
	);

/** 14 · Hochhaus-Reihe: seitliche Fahrt am Bankenviertel entlang (Omniturm, Taunusturm, FOUR). */
export const hochhausReihe = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-470, 118, 640], ziel: [-652, 112, 374], f: 840, cy: 1030},
			{pos: [-590, 126, 690], ziel: [-690, 116, 390], f: 850, cy: 1030},
			{pos: [-740, 138, 716], ziel: [-820, 120, 380], f: 870, cy: 1035},
			{pos: [-900, 150, 760], ziel: [-1240, 136, 330], f: 940, cy: 1040},
		],
		o,
	);

/** 15 · Anflug auf die Krone der Westendstraße 1. */
export const westendTowerApproach = (o: PresetOptions): CameraPath =>
	bahn(
		[
			{pos: [-1060, 160, 60], ziel: T('westendstrasse1', 158), f: 1080, cy: 1030},
			{pos: [-1160, 176, 92], ziel: T('westendstrasse1', 172), f: 1040, cy: 1020},
			{pos: [-1250, 196, 130], ziel: T('westendstrasse1', 186), f: 980, cy: 1010},
			{pos: [-1304, 218, 170], ziel: T('westendstrasse1', 196), f: 920, cy: 1000},
		],
		o,
	);

export const PRESETS = {
	signatureFlyIn,
	skylineReveal,
	bankenviertelApproach,
	commerzbankOrbit,
	messeturmApproach,
	mainTowerAscent,
	ezbFlyIn,
	eisernerStegCrossing,
	eisernerStegPassage,
	roemerbergApproach,
	roemerbergDom,
	zeilFlythrough,
	museumsuferTracking,
	signatureOutro,
	skylinePanorama,
	hochhausReihe,
	westendTowerApproach,
} as const;
export type PresetName = keyof typeof PRESETS;
