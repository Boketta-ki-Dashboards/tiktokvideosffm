import {type CameraPath, cameraPath, withDrift} from '../../world/camera/engine.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';
import {zahlPunkt} from './visuals/achthundert.ts';

/**
 * Alle Kamerafahrten #44 in EPISODEN-Frames (Camera Engine 2.0). Zusammenhängende Szenen teilen sich EINEN Pfad:
 *  - `anflug` (Frankfurt World): über dem Main auf die 800 zu und durch die letzte Null (einstieg)
 *  - `lager`: Regalgang → Tore → Projektionshalle → 270°-Aufsicht → Stationen → Rückwand (archiv + halle + grad)
 *  - `gasse`: Marktgasse bis vor eine Fachwerkfassade (mittelalter) · `fassade` und `turm`: Fachwerk wird Hochhaus, Aufstieg am Main Tower (finanzen)
 *  - `flug`, `arena`, `club`: Flughafen, Stadion, Techno
 *  - `zeit`: Projektionshalle für Zeitring, Besucherzahl, Kalender (dauer + besucher + kalender)
 *  - `ruf` (Frankfurt World): Gutleutviertel → am Main entlang → Skyline (besuch + frage + outro)
 */
export type SzeneZeit = {id: string; from: number; durationInFrames: number};
const blick = (pos: V3, ziel: V3, f: number, cy = 1000): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy});

export const pfade = (szenen: SzeneZeit[]) => {
	const s = (id: string) => {
		const x = szenen.find((q) => q.id === id);
		if (!x) throw new Error(`fahrten.ts: Szene „${id}“ fehlt`);
		return x;
	};
	const ende = (id: string) => s(id).from + s(id).durationInFrames;
	const zw = (a: number, b: number, u: number) => Math.round(a + (b - a) * u);

	const e1 = ende('einstieg');
	const anflug = cameraPath(
		[
			{frame: 0, cam: blick(zahlPunkt(6, 26, -330), zahlPunkt(2, 38, 0), 1420, 1046)},
			{frame: zw(0, e1, 0.3), cam: blick(zahlPunkt(9, 27, -262), zahlPunkt(6, 38, 0), 1370, 1036)},
			{frame: zw(0, e1, 0.62), cam: blick(zahlPunkt(24, 31, -166), zahlPunkt(30, 38, 0), 1230, 1010)},
			{frame: zw(0, e1, 0.86), cam: blick(zahlPunkt(48, 36, -72), zahlPunkt(57, 37, 10), 1080, 1000)},
			{frame: e1, cam: blick(zahlPunkt(58, 37, -8), zahlPunkt(58, 37, 60), 1000, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const a0 = e1 - 34;
	const h0 = s('halle').from;
	const g0 = s('grad').from;
	const g1 = ende('grad');
	const lager = cameraPath(
		[
			{frame: a0, cam: blick([0.1, 2.5, -44], [0, 3.4, -8], 1000, 1030)},
			{frame: zw(a0, h0, 0.45), cam: blick([0.15, 2.35, -34], [0, 3.5, 4], 980, 1030)},
			{frame: h0 - 4, cam: blick([0.05, 2.4, -15.5], [0, 4.2, 20], 960, 1040)},
			{frame: h0 + 40, cam: blick([0, 2.8, -4.5], [0, 5.0, 28], 900, 1040)},
			{frame: g0 + 8, cam: blick([0, 4.6, 1.6], [0, 5.0, 28], 880, 1030)},
			{frame: g0 + 62, cam: blick([0, 17.5, -7.5], [0, 2.2, 15.5], 960, 1010)},
			{frame: zw(g0, g1, 0.62), cam: blick([0.6, 18, -7], [0.2, 2.2, 15.8], 990, 1010)},
			{frame: zw(g0, g1, 0.8), cam: blick([1.6, 4.4, 1.8], [0.4, 2.2, 13], 960, 1000)},
			{frame: g1, cam: blick([0.2, 4.2, 11.5], [0, 5.3, 30], 900, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const m0 = s('mittelalter').from;
	const m1 = ende('mittelalter');
	const gasse = cameraPath(
		[
			{frame: m0, cam: blick([0.1, 2.7, -11], [0, 4.6, 30], 900, 1010)},
			{frame: zw(m0, m1, 0.45), cam: blick([0.75, 2.05, -1.4], [0.3, 3.8, 30], 900, 1010)},
			{frame: zw(m0, m1, 0.76), cam: blick([1.3, 1.9, 6.2], [-2.6, 4.2, 20], 890, 1010)},
			{frame: m1, cam: blick([2.0, 1.9, 11.2], [-6.4, 6.9, 14.2], 880, 1010)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const f0 = s('finanzen').from;
	const f1 = ende('finanzen');
	const wechsel = f0 + Math.round((f1 - f0) * 0.52);
	const fassade = cameraPath(
		[
			{frame: f0, cam: blick([1.4, 2.2, -10.5], [0, 5.6, 0], 880, 1010)},
			{frame: zw(f0, wechsel, 0.5), cam: blick([0.6, 5.5, -11.5], [0, 13, 0], 880, 1010)},
			{frame: wechsel + 12, cam: blick([0, 17, -13], [0, 35, 0], 900, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const turm = cameraPath(
		[
			{frame: wechsel - 2, cam: blick([-810, 118, 516], [-713, 150, 472], 830, 1000)},
			{frame: zw(wechsel, f1, 0.5), cam: blick([-818, 176, 522], [-704, 176, 462], 840, 1000)},
			{frame: f1, cam: blick([-836, 236, 536], [-590, 178, 360], 890, 1010)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const p0 = s('flughafen').from;
	const p1 = ende('flughafen');
	const flug = cameraPath(
		[
			{frame: p0, cam: blick([-24, 9.5, -27], [-8, 6.2, 24], 900, 1000)},
			{frame: zw(p0, p1, 0.5), cam: blick([-9, 7.2, -23], [-2, 6, 24], 900, 1000)},
			{frame: p1, cam: blick([4, 3.4, -13], [1, 7.4, 24], 860, 1010)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const s0 = s('stadion').from;
	const s1 = ende('stadion');
	const arena = cameraPath(
		[
			{frame: s0, cam: blick([-10, 31.5, -76], [0, 9, 14], 860, 1000)},
			{frame: zw(s0, s1, 0.5), cam: blick([-5, 27.5, -66], [0, 8.5, 14], 870, 1000)},
			{frame: s1, cam: blick([0, 20, -52], [0, 9.5, 20], 880, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const t0 = s('techno').from;
	const t1 = ende('techno');
	const club = cameraPath(
		[
			{frame: t0, cam: blick([-0.6, 3.6, -10], [0, 4.4, 40], 880, 1000)},
			{frame: t1, cam: blick([0.3, 2.7, 9], [0, 4.2, 44], 920, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const d0 = s('dauer').from;
	const k0 = s('kalender').from;
	const k1 = ende('kalender');
	const zeit = withDrift(
		cameraPath(
			[
				{frame: d0, cam: blick([0, 3.4, -1], [0, 5.6, 28], 900, 1000)},
				{frame: zw(d0, k0, 0.55), cam: blick([0, 3.7, 3], [0, 5.7, 28], 900, 1000)},
				{frame: k0, cam: blick([0, 4.3, 6.5], [0, 5.7, 28], 880, 1000)},
				{frame: k1, cam: blick([0, 4.9, 1.5], [0, 5.5, 28], 860, 1000)},
			],
			{start: 'fahrt', ende: 'fahrt'},
		),
		{x: 0.04, y: 0.03, yaw: 0.05},
	);

	const r0 = s('besuch').from;
	const r1 = ende('outro');
	const ruf = withDrift(
		cameraPath(
			[
				{frame: r0, cam: blick([-3290, 56, -1690], [-2440, 66, -640], 1150, 985)},
				{frame: zw(r0, r1, 0.22), cam: blick([-3130, 86, -1650], [-2200, 94, -400], 1200, 1000)},
				{frame: zw(r0, r1, 0.48), cam: blick([-2720, 132, -1500], [-1200, 122, 150], 1420, 1020)},
				{frame: zw(r0, r1, 0.75), cam: blick([-2270, 164, -1270], [-820, 130, 300], 1600, 1040)},
				{frame: r1, cam: blick([-2000, 168, -1120], [-720, 132, 330], 1640, 1050)},
			],
			{start: 'fahrt', ende: 'ruhe'},
		),
		{x: 0.4, y: 0.3, yaw: 0.04},
	);
	return {anflug, lager, gasse, fassade, turm, flug, arena, club, zeit, ruf, wechsel, archivAb: a0} satisfies Record<string, CameraPath | number>;
};

/** Prüfpunkte für `checkCamera` (Punkte im Bild der jeweiligen Fahrt). */
export const PRUEFPUNKTE = {
	anflug: [zahlPunkt(-58, 37, 0), [-560, 160, 336], [-713, 140, 474], [-2108, 150, 471]] as V3[],
	lager: [[0, 3, 0], [-2, 4, -8], [2, 4, -8], [0, 5, 30], [-9, 5, 18], [9, 5, 18], [0, 0, 17]] as V3[],
	gasse: [[0, 3, 40], [-5.6, 6, 14], [5.6, 6, 14], [-4, 2, 22], [4, 2, 28]] as V3[],
	turm: [[-713, 180, 472], [-560, 168, 336], [-590, 178, 360]] as V3[],
	flug: [[0, 5, 18], [-22, 8, 58], [22, 8, 58], [-38, 50, 104]] as V3[],
	arena: [[0, 0, 0], [-52, 0, 0], [52, 0, 0], [0, 20, 80]] as V3[],
	club: [[0, 3, 46], [-6, 4, 30], [6, 4, 30]] as V3[],
	zeit: [[0, 5.5, 21], [-9, 5, 26], [9, 5, 26], [0, 5, 30]] as V3[],
	ruf: [[-2918, 12, -1324], [-2108, 150, 471], [-560, 160, 336], [-713, 140, 474]] as V3[],
};
