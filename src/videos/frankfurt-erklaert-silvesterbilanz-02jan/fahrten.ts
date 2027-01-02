import {type CameraPath, cameraPath, withDrift} from '../../world/camera/engine.ts';
import {museumsuferTracking, signatureOutro} from '../../world/camera/presets.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';
import {BUEHNE, buehnePunkt} from '../frankfurt-erklaert-silvester-kraefte-27dez/visuals/welt.ts';
import {ORT} from './visuals/arten.ts';

/** Kamerafahrten #48 in EPISODEN-Frames (Camera Engine 2.0); der Abschluss ist eine kurze signatureOutro. */
export type SzeneZeit = {id: string; from: number; durationInFrames: number};
const blick = (pos: V3, ziel: V3, f: number, cy = 1000): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy});

export const pfade = (szenen: SzeneZeit[]) => {
	const s = (id: string) => {
		const x = szenen.find((q) => q.id === id);
		if (!x) throw new Error(`fahrten.ts: Szene „${id}“ fehlt`);
		return x;
	};
	const ende = (id: string) => s(id).from + s(id).durationInFrames;
	const einfach = (id: string, keys: [number, WorldCam][]) => cameraPath(keys.map(([u, cam]) => ({frame: Math.round(s(id).from + s(id).durationInFrames * u), cam})), {start: 'fahrt', ende: 'fahrt'});

	// eine Fahrt über Titel und Auftakt
	const titel = cameraPath(
		[
			{frame: s('einstieg').from, cam: blick(buehnePunkt(-0.5, 3.5, -20.6), buehnePunkt(0, 3.2, 0), 1230, 950)},
			{frame: s('auftakt').from + 14, cam: blick(buehnePunkt(0.3, 3.5, -19.8), buehnePunkt(0.05, 3.5, 0), 1230, 950)},
			{frame: ende('auftakt'), cam: blick(buehnePunkt(1.5, 3.9, -18.9), buehnePunkt(0, 3.9, 0), 1230, 930)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	// ruhig und frontal: beide Säulen mit derselben Nullbasis
	const vergleich = einfach('vergleich', [
		[0, blick([-1.6, 8.0, -35.5], [0, 5.1, -11.5], 1000, 950)],
		[0.5, blick([0, 8.2, -34.6], [0, 5.15, -11.5], 1000, 950)],
		[1, blick([1.3, 8.3, -34.0], [0, 5.2, -11.5], 1000, 950)],
	]);
	const arten = einfach('arten', [
		[0, blick([ORT.braende - 1.2, 3.5, -8.6], [ORT.braende + 0.1, 3.25, 5], 1000, 940)],
		[0.5, blick([ORT.braende + 0.5, 3.5, -8.2], [ORT.braende + 0.1, 3.25, 5], 1000, 940)],
		[0.64, blick([ORT.rettung - 0.7, 3.5, -8.4], [ORT.rettung - 0.1, 3.25, 5], 1000, 940)],
		[0.74, blick([ORT.rettung + 0.5, 3.5, -8.4], [ORT.rettung + 0.3, 3.25, 5], 1000, 940)],
		[0.88, blick([ORT.hilfe - 0.5, 3.5, -8.4], [ORT.hilfe - 0.2, 3.25, 5], 1000, 940)],
		[1, blick([ORT.hilfe + 0.5, 3.5, -8.2], [ORT.hilfe + 0.1, 3.25, 5], 1000, 940)],
	]);
	const buehne = einfach('kraefte', [
		[0, blick([-7.6, 3.0, -9.0], [-6.9, 2.0, 4], 1000, 990)],
		[0.5, blick([0, 3.2, -9.4], [0.2, 1.9, 4], 1000, 990)],
		[1, blick([7.2, 3.0, -9.0], [7.0, 2.0, 4], 1000, 990)],
	]);
	const polizei = museumsuferTracking({from: s('polizei').from, dauer: s('polizei').durationInFrames, anfahren: 0, ausrollen: 0, strecke: [0.1, 0.5], zoom: 1.45, bildmitte: -40});
	const medien = einfach('medien', [
		[0, blick([-2.4, 3.3, -8.9], [-0.2, 2.75, 2], 1000, 885)],
		[0.5, blick([0.2, 3.1, -8.4], [0, 2.75, 2], 1000, 885)],
		[1, blick([1.9, 2.9, -8.0], [0.1, 2.75, 2], 1000, 885)],
	]);
	const r0 = s('outro').from;
	const ruf = withDrift(signatureOutro({from: r0, dauer: ende('outro') - r0, anfahren: 0, ausrollen: 0.35}), {x: 0.8, y: 0.4, yaw: 0.06});
	return {titel, vergleich, arten, buehne, polizei, medien, ruf} satisfies Record<string, CameraPath>;
};

/** Prüfpunkte für `checkCamera` (Punkte im Bild der jeweiligen Fahrt). */
export const PRUEFPUNKTE = {
	titel: [[BUEHNE.x, 46, BUEHNE.z], [-560, 160, 336], [-713, 140, 474]] as V3[],
	vergleich: [[0, 0, 0], [-3.2, 4, -12.5], [3.2, 8, -12.5]] as V3[],
	arten: [[0, 3, 40], [-14, 5, 40], [14, 5, 40]] as V3[],
	buehne: [[0, 1.6, 20], [-10, 6, 60], [10, 6, 60]] as V3[],
	polizei: [[-560, 160, 336], [-713, 140, 474]] as V3[],
	medien: [[0, 3, 3], [-6, 3, 20], [6, 3, 20]] as V3[],
	ruf: [[-560, 160, 336], [-713, 140, 474], [-2108, 150, 471]] as V3[],
};
