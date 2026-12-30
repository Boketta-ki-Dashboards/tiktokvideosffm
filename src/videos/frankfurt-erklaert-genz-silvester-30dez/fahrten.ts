import {cameraPath, type CameraPath, withDrift} from '../../world/camera/engine.ts';
import {signatureOutro, skylinePanorama} from '../../world/camera/presets.ts';
import {lookAt, type V3, type WorldCam} from '../../world/math.ts';
import {ZAHL555, zahlPunkt} from '../frankfurt-erklaert-silvester-kraefte-27dez/visuals/welt.ts';

export type SzeneZeit = {id: string; from: number; durationInFrames: number};
const blick = (pos: V3, ziel: V3, f: number, cy: number): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy});

/** Drei Fahrten in Episodenzeit: Zahl 200 über dem Main · Skyline-Panorama (Polizei bis VGF) · Abschluss. */
export const pfade = (szenen: SzeneZeit[]) => {
	const s = (id: string) => {
		const x = szenen.find((q) => q.id === id);
		if (!x) throw new Error(`fahrten.ts: Szene „${id}“ fehlt`);
		return x;
	};
	const ende = (id: string) => s(id).from + s(id).durationInFrames;
	const zahl = cameraPath(
		[
			{frame: s('einstieg').from, cam: blick([-128, 70, -424], zahlPunkt(0, 36, 0), 1640, 1010)},
			{frame: s('zahl').from + 30, cam: blick([-118, 68, -404], zahlPunkt(0, 36, 0), 1720, 990)},
			{frame: ende('zahl'), cam: blick([-96, 66, -376], zahlPunkt(0, 34, 0), 1780, 960)},
		],
		{start: 'fahrt', ende: 'fahrt'},
	);
	const von = s('polizei').from;
	const mitte = skylinePanorama({from: von, dauer: ende('vgf') - von, anfahren: 0.02, ausrollen: 0.02, strecke: [0, 0.7]});
	const r0 = s('frage').from;
	const ruf = withDrift(signatureOutro({from: r0, dauer: ende('outro') - r0, anfahren: 0.02, ausrollen: 0.3}), {x: 0.8, y: 0.4, yaw: 0.06});
	return {zahl, mitte, ruf} satisfies Record<string, CameraPath>;
};
export const PRUEFPUNKTE = {
	zahl: [[ZAHL555.x, 40, ZAHL555.z], [-560, 160, 336]] as V3[],
	mitte: [[-560, 160, 336], [-713, 140, 474]] as V3[],
	ruf: [[-560, 160, 336], [-713, 140, 474], [-2108, 150, 471]] as V3[],
};
