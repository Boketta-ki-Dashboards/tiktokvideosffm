import {type CameraPath, cameraPath, withDrift} from '../../world/camera/engine.ts';
import {signatureOutro, skylinePanorama} from '../../world/camera/presets.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';
import {BUEHNE, buehnePunkt, ZAHL555, zahlPunkt} from './visuals/welt.ts';

/**
 * Alle Kamerafahrten #46 in EPISODEN-Frames (Camera Engine 2.0):
 *  - `titel`, `bilanz`, `offen`, `ruf` (Frankfurt World 2.0): Fahrzeugbühne über dem Main · 555 vor dem Bankenviertel · Morgenpanorama · signatureOutro (frage + outro)
 *  - `saeulen`, `karte`: Innenstadtmodell (vergleich · zweiter Teil von service)
 *  - `buehne`, `kalender`, `arten`, `bogen`, `nacht`, `morgen`, `kai`: lokale 3D-Räume
 */
export type SzeneZeit = {id: string; from: number; durationInFrames: number};
const blick = (pos: V3, ziel: V3, f: number, cy = 1000): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy});
/** Bild 0–KARTE_AB der Szene service zeigt die Straße, danach die Karte. */
export const KARTE_AB = 62;

export const pfade = (szenen: SzeneZeit[]) => {
	const s = (id: string) => {
		const x = szenen.find((q) => q.id === id);
		if (!x) throw new Error(`fahrten.ts: Szene „${id}“ fehlt`);
		return x;
	};
	const ende = (id: string) => s(id).from + s(id).durationInFrames;
	const zw = (a: number, b: number, u: number) => Math.round(a + (b - a) * u);
	const einfach = (id: string, keys: [number, WorldCam][], start: 'fahrt' | 'ruhe' = 'fahrt') => cameraPath(keys.map(([u, cam]) => ({frame: zw(s(id).from, ende(id), u), cam})), {start, ende: 'fahrt'});

	const titel = einfach('einstieg', [
		[0, blick(buehnePunkt(-0.5, 3.5, -20.6), buehnePunkt(0, 3.2, 0), 1230, 950)],
		[1, blick(buehnePunkt(0.6, 3.1, -18.2), buehnePunkt(0.1, 3.0, 0), 1230, 950)],
	]);
	const saeulen = einfach('vergleich', [
		[0, blick([-6.5, 7.0, -33], [-0.3, 5.4, -11], 1040, 930)],
		[0.42, blick([1.5, 9.4, -34.5], [0, 5.5, -11.5], 1080, 930)],
		[0.75, blick([4.6, 10.6, -34.5], [0.1, 5.5, -11.5], 1080, 930)],
		[1, blick([6.2, 11.2, -34.2], [0.1, 5.5, -11.5], 1080, 930)],
	]);
	const buehne = einfach('kraefte', [
		[0, blick([-7.4, 2.9, -8.6], [-7.6, 2.0, 4], 1020, 960)],
		[0.12, blick([-5.6, 2.8, -8.0], [-5.6, 1.9, 4], 1020, 960)],
		[0.32, blick([-0.7, 2.4, -5.6], [-0.4, 1.55, 4], 1020, 960)],
		[0.52, blick([0.9, 2.35, -5.4], [0.8, 1.55, 4], 1020, 960)],
		[0.74, blick([6.6, 2.6, -7.8], [7.0, 1.9, 4], 1020, 960)],
		[1, blick([8.4, 2.9, -8.8], [7.9, 2.0, 4], 1020, 960)],
	]);
	const kalender = einfach('rueckblick', [
		[0, blick([2.6, 4.9, -7.6], [0, 3.55, 3], 1050, 945)],
		[0.5, blick([0.6, 4.1, -7.1], [0, 3.35, 3], 1050, 945)],
		[1, blick([-1.7, 3.6, -6.2], [0, 3.3, 3], 1050, 945)],
	]);
	const bilanz = einfach('bilanz', [
		[0, blick([-20, 92, -520], [-318, 66, -60], 1420, 840)],
		[0.45, blick([-86, 80, -474], zahlPunkt(0, 36, 0), 1660, 830)],
		[0.8, blick([-116, 71, -430], zahlPunkt(0, 38, 0), 1700, 825)],
		[1, blick([-124, 68, -414], zahlPunkt(0, 38, 0), 1700, 825)],
	]);
	const arten = einfach('arten', [
		[0, blick([-8.8, 3.0, -7.4], [-7.0, 2.9, 5], 1000, 975)],
		[0.17, blick([-7.2, 3.0, -7.6], [-6.9, 2.84, 5], 1000, 975)],
		[0.33, blick([-0.4, 2.9, -8.0], [0.6, 2.8, 5], 1000, 975)],
		[0.54, blick([2.4, 2.8, -7.8], [1.6, 2.8, 5], 1000, 975)],
		[0.72, blick([9.0, 2.5, -5.4], [10.0, 2.1, 5], 1000, 975)],
		[1, blick([11.2, 2.3, -5.0], [10.7, 2.0, 5], 1000, 975)],
	]);
	const bogen = einfach('stunden', [
		[0, blick([-4.8, 6.4, -11.5], [0, 5.1, 7], 1060, 960)],
		[0.5, blick([-1.6, 5.6, -10.2], [0, 5.1, 7], 1060, 960)],
		[1, blick([1.6, 5.1, -9.2], [0, 5.1, 7], 1060, 960)],
	]);
	const n0 = s('service').from;
	const nacht = cameraPath(
		[
			{frame: n0, cam: blick([1.5, 2.9, -9.5], [0, 2.2, 10], 980, 960)},
			{frame: n0 + KARTE_AB + 10, cam: blick([0.5, 2.3, -7.4], [0, 1.9, 10], 980, 960)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const karte = cameraPath(
		[
			{frame: n0 + KARTE_AB, cam: blick([2.2, 27, -21], [0.6, 0.4, 6.2], 1050, 930)},
			{frame: n0 + 128, cam: blick([-0.8, 25.5, -28], [-1.6, 0.4, 0.6], 1040, 930)},
			{frame: ende('service'), cam: blick([-4.8, 27, -39], [-4.5, 0.4, -6.4], 1030, 930)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const morgen = einfach('morgen', [
		[0, blick([1.6, 3.7, -9.6], [-0.2, 3.1, 14], 980, 915)],
		[0.45, blick([2.2, 2.7, -6.6], [-0.1, 2.9, 14], 980, 915)],
		[0.8, blick([2.5, 2.1, -5.2], [-0.2, 2.8, 14], 980, 915)],
		[1, blick([2.6, 1.9, -4.7], [-0.3, 2.7, 14], 980, 915)],
	]);
	const kai = einfach('mitnehmen', [
		[0, blick([-1.8, 1.75, -2.9], [0.0, 1.2, 2.2], 1000, 890)],
		[1, blick([1.4, 1.6, -2.5], [0.12, 1.16, 2.2], 1000, 890)],
	]);
	const offen = skylinePanorama({from: s('offen').from, dauer: s('offen').durationInFrames, anfahren: 0.02, ausrollen: 0, strecke: [0, 0.5]});
	const r0 = s('frage').from;
	const ruf = withDrift(signatureOutro({from: r0, dauer: ende('outro') - r0, anfahren: 0.02, ausrollen: 0.3}), {x: 0.8, y: 0.4, yaw: 0.06});
	return {titel, saeulen, buehne, kalender, bilanz, arten, bogen, nacht, karte, morgen, kai, offen, ruf} satisfies Record<string, CameraPath>;
};

/** Prüfpunkte für `checkCamera` (Punkte im Bild der jeweiligen Fahrt). */
export const PRUEFPUNKTE = {
	titel: [[BUEHNE.x, 4, BUEHNE.z], [-560, 160, 336], [-713, 140, 474]] as V3[],
	saeulen: [[0, 0, 0], [-3.35, 4, -12.5], [3.35, 8, -12.5]] as V3[],
	buehne: [[0, 1.6, 4], [-10, 6, 60], [10, 6, 60]] as V3[],
	kalender: [[0, 3.3, 3], [-6, 3, 20], [6, 3, 20]] as V3[],
	bilanz: [[ZAHL555.x, 40, ZAHL555.z], [-560, 160, 336], [-713, 140, 474]] as V3[],
	arten: [[0, 3, 40], [-14, 5, 40], [14, 5, 40]] as V3[],
	bogen: [[0, 5, 7], [-4, 5, 7], [4, 5, 7]] as V3[],
	nacht: [[0, 1.5, 18], [-6, 4, 24], [6, 4, 24]] as V3[],
	karte: [[0, 0, 0], [-10, 0, 8], [10, 0, 8]] as V3[],
	morgen: [[0, 5, 17], [-6, 4, 24], [6, 4, 24]] as V3[],
	kai: [[0, 1.2, 2], [-6, 5, 30], [6, 5, 30]] as V3[],
	offen: [[-560, 160, 336], [-713, 140, 474]] as V3[],
	ruf: [[-560, 160, 336], [-713, 140, 474], [-2108, 150, 471]] as V3[],
};
