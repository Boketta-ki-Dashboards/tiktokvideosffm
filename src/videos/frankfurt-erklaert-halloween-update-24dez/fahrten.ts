import {type CameraKey, type CameraPath, cameraPath, withDrift} from '../../world/camera/engine.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';

/**
 * Alle Kamerafahrten #43 in EPISODEN-Frames (Camera Engine 2.0). Zusammenhängende Szenen teilen sich EINEN Pfad:
 *  - `anflug`: Main → Innenstadt → Zeil (Szenen einstieg + chronik)
 *  - `akten`: Karte → Schweiz → Vorwürfe → zwei Ebenen (karte + vorwurf + recht) – Aktenwelt
 *  - `laden`: Ladenzeile auf der Zeil (fonds)
 *  - `werk`: Reparaturmodell → Unterlagen → Kalender → Infoverteiler (schaden + unterlagen + frist + verteiler) – Werkstatt
 *  - `ruf`: Zeil → über die Dächer → Skyline (frage + outro)
 */
export type SzeneZeit = {id: string; from: number; durationInFrames: number};

const blick = (pos: V3, ziel: V3, f: number, cy = 1060): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy});

export const pfade = (szenen: SzeneZeit[]) => {
	const s = (id: string) => {
		const x = szenen.find((q) => q.id === id);
		if (!x) throw new Error(`fahrten.ts: Szene „${id}“ fehlt`);
		return x;
	};
	const ende = (id: string) => s(id).from + s(id).durationInFrames;
	const zwischen = (a: number, b: number, u: number) => Math.round(a + (b - a) * u);

	/* Main → Zeil */
	const a1 = s('chronik').from;
	const a2 = ende('chronik');
	const anflug = cameraPath(
		[
			{frame: 0, cam: blick([835, 62, -48], [-560, 118, 330], 1520, 1090)},
			{frame: zwischen(0, a1, 0.36), cam: blick([628, 68, 52], [-560, 112, 372], 1440, 1080)},
			{frame: zwischen(0, a1, 0.62), cam: blick([500, 74, 330], [-500, 84, 480], 1290, 1070)},
			{frame: zwischen(0, a1, 0.84), cam: blick([428, 62, 586], [-300, 52, 604], 1130, 1060)},
			{frame: zwischen(a1, a2, 0.08), cam: blick([322, 36, 712], [-190, 27, 650], 980, 1050)},
			{frame: zwischen(a1, a2, 0.5), cam: blick([222, 18.5, 713], [-200, 23, 640], 890, 1045)},
			{frame: a2, cam: blick([142, 14.2, 704], [-210, 21, 632], 860, 1040)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	/* Ladenzeile */
	const l0 = s('fonds').from;
	const l1 = ende('fonds');
	const laden = cameraPath(
		[
			{frame: l0, cam: blick([56, 9.6, 690.6], [22, 9.6, 700.4], 800, 1090)},
			{frame: zwischen(l0, l1, 0.5), cam: blick([46.5, 8.5, 691.4], [23, 9.1, 702.2], 830, 1096)},
			{frame: l1, cam: blick([38.5, 7.8, 692.4], [21.5, 8.9, 703.4], 860, 1100)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	/* Zeil → Skyline */
	const r0 = s('frage').from;
	const r1 = ende('outro');
	const ruf = withDrift(
		cameraPath(
			[
				{frame: r0, cam: blick([128, 17, 701], [-200, 26, 636], 860, 1040)},
				{frame: zwischen(r0, r1, 0.24), cam: blick([226, 62, 682], [-330, 70, 566], 930, 1040)},
				{frame: zwischen(r0, r1, 0.5), cam: blick([420, 84, 520], [-520, 96, 420], 1120, 1050)},
				{frame: zwischen(r0, r1, 0.76), cam: blick([600, 98, 250], [-600, 112, 350], 1330, 1060)},
				{frame: r1, cam: blick([716, 100, 40], [-620, 116, 330], 1500, 1070)},
			],
			{start: 'fahrt', ende: 'ruhe'},
		),
		{x: 0.5, y: 0.3, yaw: 0.05},
	);

	/* Aktenwelt (eigene Modellwelt, Meter auf dem Tisch) */
	const k0 = s('karte').from;
	const v0 = s('vorwurf').from;
	const e0 = s('recht').from;
	const e1 = ende('recht');
	const akten = cameraPath(
		[
			{frame: k0, cam: {x: -0.4, y: 4.6, z: -4.4, pitch: 46, yaw: 0, f: 1050, cy: 940}},
			{frame: zwischen(k0, v0, 0.3), cam: {x: 0, y: 8.4, z: -9.9, pitch: 45, yaw: 0, f: 1050, cy: 920}},
			{frame: zwischen(k0, v0, 0.55), cam: {x: -0.5, y: 7.2, z: -9.6, pitch: 45, yaw: 0, f: 1050, cy: 930}},
			{frame: v0 - 14, cam: {x: -0.8, y: 6.2, z: -8.9, pitch: 45, yaw: 0, f: 1050, cy: 950}},
			{frame: v0 + 32, cam: {x: 13.6, y: 6, z: -8.6, pitch: 32, yaw: 2, f: 1040, cy: 900}},
			{frame: e0 - 9, cam: {x: 14.4, y: 5.6, z: -8, pitch: 31, yaw: 0, f: 1040, cy: 900}},
			{frame: e0 + 23, cam: {x: 27.3, y: 8.6, z: -10.8, pitch: 36, yaw: 0, f: 1040, cy: 930}},
			{frame: e1, cam: {x: 27.9, y: 8.2, z: -10.2, pitch: 36, yaw: 0, f: 1040, cy: 930}},
		] satisfies CameraKey[],
		{start: 'fahrt', ende: 'fahrt'},
	);

	/* Werkstatt (Reparaturmodell und Schreibtisch) */
	const w0 = s('schaden').from;
	const u0 = s('unterlagen').from;
	const f0 = s('frist').from;
	const i1 = ende('verteiler');
	const werk = cameraPath(
		[
			{frame: w0, cam: {x: -0.4, y: 2.3, z: -7.4, pitch: 5, yaw: 3, f: 1180, cy: 900}},
			{frame: zwischen(w0, u0, 0.5), cam: {x: 1.5, y: 2.6, z: -7.7, pitch: 7, yaw: -9, f: 1120, cy: 890}},
			{frame: zwischen(w0, u0, 0.86), cam: {x: 2.6, y: 2.9, z: -7.6, pitch: 9, yaw: -10, f: 1100, cy: 890}},
			{frame: u0 + 26, cam: {x: 11.7, y: 5.7, z: -4.2, pitch: 50, yaw: 2, f: 1130, cy: 1050}},
			{frame: f0 - 10, cam: {x: 12, y: 5.5, z: -3.7, pitch: 52, yaw: 0, f: 1140, cy: 1050}},
			{frame: f0 + 40, cam: {x: 12.1, y: 6.5, z: -3.4, pitch: 57, yaw: 0, f: 1100, cy: 990}},
			{frame: i1, cam: {x: 12.9, y: 6.1, z: -3.2, pitch: 57, yaw: 2, f: 1100, cy: 960}},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	return {anflug, laden, ruf, akten, werk} satisfies Record<string, CameraPath>;
};

/** Prüfpunkte für `checkCamera` (Weltpunkte im Bild der jeweiligen Fahrt). */
export const PRUEFPUNKTE: Record<'stadt' | 'akten' | 'werk', V3[]> = {
	stadt: [[-560, 160, 336], [-713, 140, 474], [-660, 120, 330], [-668, 100, 281], [200, 60, 270], [-38, 20, 685], [-189, 30, 559], [-245, 14, 604], [30, 8, 700], [60, 8, 712], [0, 20, 690], [-115, 90, 800]],
	akten: [[0, 0, 0], [0, 0, 2], [-1, 0, -3], [14, 0, 0], [14, 1, 1], [27, 0, 1], [29, 0, 1], [20, 0, 3], [7, 0, 2]],
	werk: [[0, 1.5, 0], [1, 2, 0], [-1, 1, 0], [11, 0.8, 0], [13, 0.8, 0], [12, 0.8, 1], [6, 0.5, 1]],
};
