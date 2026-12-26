import {type CameraPath, cameraPath, withDrift} from '../../world/camera/engine.ts';
import {signatureOutro} from '../../world/camera/presets.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';

/**
 * Alle Kamerafahrten #45 in EPISODEN-Frames (Camera Engine 2.0). Zusammenhängende Szenen teilen sich EINEN Pfad:
 *  - `hook` (Frankfurt World): Alte Brücke von Osten, dahinter die Skyline (einstieg)
 *  - `sechs`, `modell`, `spaeter`: Innenstadtmodell (sechs · fonds + ideen + geld · ausblick + offen)
 *  - `platz`, `haupt`, `park`, `laden`, `tisch`: lokale Schauplätze
 *  - `main` (Frankfurt World → Kinoraum): knapp über dem Main durch die Schnittfläche bis vor die Leinwand (bruecke + kino)
 *  - `ruf` (Frankfurt World): signatureOutro (frage + outro)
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
	const einfach = (id: string, keys: [number, WorldCam][], start: 'fahrt' | 'ruhe' = 'fahrt') => cameraPath(keys.map(([u, cam]) => ({frame: zw(s(id).from, ende(id), u), cam})), {start, ende: 'fahrt'});

	const hook = einfach('einstieg', [
		[0, blick([452, 8.8, 139.6], [405.3, 6.2, 147], 2260, 905)],
		[0.45, blick([445, 8.4, 140.8], [405.3, 5.9, 147.1], 2040, 905)],
		[1, blick([429, 6.9, 143.8], [404, 5.1, 147.3], 1540, 915)],
	]);
	const sechs = einfach('sechs', [
		[0, blick([11.8, 3.6, -15.8], [8.8, 2.4, -7.4], 980, 1010)],
		[0.45, blick([10.5, 11.5, -26], [3.4, 1.2, -1], 1010, 1010)],
		[1, blick([5.6, 16.5, -28], [0.9, 0.6, 3.6], 1060, 1000)],
	]);
	const platz = einfach('platz', [
		[0, blick([0.7, 3.3, -5.4], [0, 2.7, 12], 980, 915)],
		[0.5, blick([0.2, 2.9, -2.6], [-0.1, 2.3, 12], 970, 915)],
		[1, blick([-0.5, 2.5, -0.6], [-0.1, 2.0, 12], 960, 915)],
	]);

	const c0 = s('fonds').from;
	const i0 = s('ideen').from;
	const g0 = s('geld').from;
	const g1 = ende('geld');
	const modell = cameraPath(
		[
			{frame: c0, cam: blick([-15, 12.5, -27], [-4, 0.6, 1], 1000, 1010)},
			{frame: zw(c0, i0, 0.5), cam: blick([-4.5, 27.5, -30.5], [0, 0.4, 3.2], 1040, 1010)},
			{frame: i0 - 6, cam: blick([1.4, 18.5, -28.5], [0, 5.2, 0], 1010, 1010)},
			{frame: i0 + 42, cam: blick([1.1, 14.8, -24.4], [0, 8.1, -8], 1040, 1010)},
			{frame: g0 - 24, cam: blick([-0.9, 14.4, -24.0], [0, 7.7, -8], 1040, 1010)},
			{frame: g1, cam: blick([-1.4, 12.6, -23.6], [0, 5.9, -5], 1020, 1010)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const haupt = einfach('hiphop', [
		[0, blick([-1.9, 2.4, -4.6], [0.7, 3.4, 14], 900, 865)],
		[1, blick([2.6, 1.75, -0.9], [1.4, 2.5, 14], 900, 865)],
	]);
	const park = einfach('saft', [
		[0, blick([-1.5, 3.0, -4.0], [0.1, 2.3, 8], 960, 900)],
		[0.3, blick([-0.6, 2.6, -1.0], [0.2, 2.0, 7], 960, 900)],
		[0.62, blick([0.35, 2.05, 2.5], [0.6, 1.66, 6.2], 960, 900)],
		[1, blick([0.72, 1.98, 3.0], [0.66, 1.6, 6.2], 960, 900)],
	]);

	const b0 = s('bruecke').from;
	const k0 = s('kino').from;
	const k1 = ende('kino');
	const main = cameraPath(
		[
			{frame: b0, cam: blick([556, 3.4, 52], [398, 9.5, 118], 1180, 1010)},
			{frame: zw(b0, k0, 0.3), cam: blick([493, 5.0, 88], [402, 8.0, 138], 1160, 1010)},
			{frame: zw(b0, k0, 0.58), cam: blick([447, 7.6, 129], [404, 5.6, 146.6], 1110, 1010)},
			// Bis zur Schnittfläche (x 405,3) über der Stadtebene (5,6 m) bleiben – darunter sähe die Kamera die Straße von unten
			{frame: zw(b0, k0, 0.8), cam: blick([426, 6.7, 143.6], [398, 4.9, 147.5], 1030, 1010)},
			{frame: k0 + 6, cam: blick([406.4, 6.02, 147.4], [392, 4.3, 147.5], 930, 1010)},
			{frame: zw(k0, k1, 0.55), cam: blick([402.2, 3.6, 147.35], [392, 3.95, 147.5], 900, 1010)},
			{frame: k1, cam: blick([398.4, 3.35, 147.45], [392, 4.0, 147.5], 900, 1000)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);

	const laden = einfach('laden', [
		[0, blick([-2.9, 2.5, -8.6], [-0.4, 2.9, 2], 960, 930)],
		[1, blick([1.9, 2.45, -6.9], [0.3, 2.7, 2.6], 960, 930)],
	]);
	const tisch = einfach('werkstatt', [
		[0, blick([2.0, 6.6, -4.3], [0.1, 0.5, 2.2], 960, 930)],
		[0.45, blick([0.9, 5.2, -4.4], [0, 0.8, 2.3], 960, 930)],
		[1, blick([-1.0, 3.7, -4.2], [0, 1.25, 2.5], 960, 930)],
	]);
	const spaeter = cameraPath(
		[
			{frame: s('ausblick').from, cam: blick([-9, 9.5, -21.5], [-1.6, 2.0, 0.5], 980, 1010)},
			{frame: s('offen').from, cam: blick([-2.5, 14.5, -27], [0, 1.4, 1.5], 1010, 1010)},
			{frame: ende('offen'), cam: blick([4, 22.5, -32], [0.2, 0.4, 4], 1050, 1010)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const r0 = s('frage').from;
	const ruf = withDrift(signatureOutro({from: r0, dauer: ende('outro') - r0, anfahren: 0.02, ausrollen: 0.3}), {x: 0.8, y: 0.4, yaw: 0.06});
	return {hook, sechs, platz, modell, haupt, park, main, laden, tisch, spaeter, ruf} satisfies Record<string, CameraPath>;
};

/** Prüfpunkte für `checkCamera` (Punkte im Bild der jeweiligen Fahrt). */
export const PRUEFPUNKTE = {
	hook: [[405.3, 4, 147.5], [396, 8, 104], [-560, 160, 336], [-713, 140, 474]] as V3[],
	sechs: [[0, 0, 0], [9.1, 2, -8], [-6.8, 2, 2.2], [0.7, 2, 16.7]] as V3[],
	platz: [[0, 2, 12], [-7, 4, 20], [7, 4, 20]] as V3[],
	modell: [[0, 0, 0], [0, 8, -8], [-10, 0, 8], [10, 0, 8]] as V3[],
	haupt: [[0, 4, 15], [-8, 5, 15], [8, 5, 15]] as V3[],
	park: [[0.55, 1.4, 6.2], [-6, 5, 14], [6, 5, 16]] as V3[],
	main: [[393, 4, 147.5], [393.2, 5.6, 144.7], [393.2, 2.5, 150.2]] as V3[],
	laden: [[0, 2.6, 3.7], [-4, 3, 6], [4, 3, 6]] as V3[],
	tisch: [[0, 0.5, 2.2], [-3, 0, 5], [3, 0, 5]] as V3[],
	spaeter: [[0, 0, 0], [-10, 0, 8], [10, 0, 8]] as V3[],
	ruf: [[-560, 160, 336], [-713, 140, 474], [-2108, 150, 471]] as V3[],
};
