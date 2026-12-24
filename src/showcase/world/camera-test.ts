import {type CameraKey, cameraPath} from '../../world/camera/engine.ts';
import {type FullCam, normalizeCam, projectPoint, type V3, type WorldCam} from '../../world/math.ts';

/** Daten des Kameratests (auch von tests/camera-engine.test.ts geprüft). Schlüsselbilder nach dem Muster der Folgen #32–#42. */
export const TEIL_1 = 240;
export const TEIL_2 = 210;

const KEYS: CameraKey[] = [
	{frame: 0, cam: {x: 760, y: 46, z: -40, pitch: 1.5, yaw: -75, f: 1620, cy: 1120}},
	{frame: 60, cam: {x: 560, y: 40, z: 0, pitch: 0.5, yaw: -75, f: 1600, cy: 1170}},
	{frame: 120, cam: {x: 360, y: 44, z: 26, pitch: 1, yaw: -74, f: 1560, cy: 1060}},
	{frame: 180, cam: {x: 170, y: 60, z: 20, pitch: 2.5, yaw: -71, f: 1500, cy: 1100}},
	{frame: 236, cam: {x: 20, y: 84, z: -10, pitch: 4, yaw: -66, f: 1440, cy: 1020}},
];
export const KAMERATEST = {keys: KEYS, path: cameraPath(KEYS)};

/** Teil 2: dieselbe Fahrt, aufgeteilt auf zwei Szenen mit 12 Frames Überblendung. */
const A: WorldCam = {x: 560, y: 40, z: 0, pitch: 0.5, yaw: -75, f: 1600, cy: 1090};
const M: WorldCam = {x: 330, y: 46, z: 28, pitch: 1.2, yaw: -73.5, f: 1540, cy: 1080};
const E: WorldCam = {x: 80, y: 74, z: 8, pitch: 3.4, yaw: -68, f: 1460, cy: 1060};
export const UEBERGABE = {schnitt: 100, blende: 12, ende: 200};

type Bild = {cams: {cam: WorldCam; o: number}[]};
/** Bisheriges Muster: jede Szene mit eigener Uhr, `durationInFrames + 8` als Endwert, eigenes Easing. */
export const legacyUebergabe =
	(ip: (frame: number, keys: {frame: number; cam: WorldCam}[]) => WorldCam) =>
	(f: number): Bild => {
		const {schnitt, blende, ende} = UEBERGABE;
		const dA = schnitt + blende;
		const a = ip(f, [{frame: 0, cam: A}, {frame: dA + 8, cam: M}]);
		const b = ip(f - schnitt, [{frame: 0, cam: M}, {frame: ende - schnitt, cam: E}]);
		if (f < schnitt) return {cams: [{cam: a, o: 1}]};
		if (f < dA) return {cams: [{cam: a, o: 1}, {cam: b, o: (f - schnitt) / blende}]};
		return {cams: [{cam: b, o: 1}]};
	};
/** Neues Muster: EIN Pfad in Episodenzeit – beide Szenen lesen dieselbe Kamera, die Überblendung ist deckungsgleich. */
export const uebergabePfad = cameraPath([{frame: 0, cam: A}, {frame: 102, cam: M}, {frame: 200, cam: E}]);
export const neueUebergabe =
	() =>
	(f: number): Bild => {
		const cam = uebergabePfad.at(f);
		const {schnitt, blende} = UEBERGABE;
		return {cams: f >= schnitt && f < schnitt + blende ? [{cam, o: 1}, {cam, o: (f - schnitt) / blende}] : [{cam, o: 1}]};
	};

const PUNKTE: V3[] = [[-560, 200, 336], [-652, 150, 374], [-713, 150, 474], [-592, 100, 140], [-300, 20, 60], [196, 60, 268], [-100, 30, 90]];
/** Bildgeschwindigkeit (Median projizierter Gebäudepunkte) je Frame in px. */
export const bildTempo = (at: (f: number) => WorldCam, n: number): number[] => {
	const out = [0];
	let vor: FullCam = normalizeCam(at(0));
	for (let i = 1; i < n; i++) {
		const c = normalizeCam(at(i));
		const d: number[] = [];
		for (const p of PUNKTE) {
			const a = projectPoint(vor, p);
			const b = projectPoint(c, p);
			if (a && b) d.push(Math.hypot(b.x - a.x, b.y - a.y));
		}
		d.sort((x, y) => x - y);
		out.push(d[d.length >> 1] ?? 0);
		vor = c;
	}
	return out;
};
