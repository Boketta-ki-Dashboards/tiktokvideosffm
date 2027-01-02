import React from 'react';
import {FrankfurtWorld, projectPoint, type WorldCam} from '../../../world';
import {Raum3D} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/Raum3D';
import {kinoCam, kinoLicht, kinoObjekte, maleFilm, schnittUmriss, STEIN_K, zuWelt} from './kino';

const W = 1080;
const H = 1920;
const AUSSEN = schnittUmriss(STEIN_K);
/** Bildpunkte des Schnittumrisses; `u` 0–1 öffnet ihn von der Mitte zu beiden Seiten. */
const umriss = (cam: WorldCam, u: number) => {
	const p = AUSSEN.map((q) => projectPoint(cam, zuWelt([q[0] * u, q[1], q[2]]), 0.3));
	return p.some((q) => !q) ? null : (p as {x: number; y: number}[]);
};
/** Ist das ganze Bild innerhalb der Öffnung? Dann wird die Stadt nicht mehr gerechnet. */
const bedeckt = (p: {x: number; y: number}[]) => {
	const drin = (x: number, y: number) => {
		let r = false;
		for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i].y > y !== p[j].y > y && x < ((p[j].x - p[i].x) * (y - p[i].y)) / (p[j].y - p[i].y) + p[i].x) r = !r;
		return r;
	};
	return [[0, 0], [W, 0], [W, H], [0, H], [W / 2, 0], [W / 2, H]].every(([x, y]) => drin(x, y));
};

/**
 * Alte Brücke in Frankfurt World 2.0 mit schematischem Schnitt durch den nördlichen Brückenpfeiler: Der Kinoraum wird mit derselben Kamera als eigener
 * 3D-Raum gerechnet und im projizierten Umriss gezeigt (richtige Parallaxe). `linie` zeichnet die Schnittkontur, `auf` öffnet die Steinfläche.
 */
export const Bruecke: React.FC<{cam: WorldCam; t: number; linie?: number; auf: number; licht?: number; innenlicht?: number}> = ({cam, t, linie = 0, auf, licht = 0.35, innenlicht = 1}) => {
	const lokal = kinoCam(cam);
	const p = lokal.z < -0.25 ? umriss(cam, Math.max(0.02, auf)) : null;
	const voll = umriss(cam, 1);
	const innen = lokal.z >= -0.25 || (auf >= 0.999 && p !== null && bedeckt(p));
	const pfad = voll ? `M${voll.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}Z` : '';
	return (
		<>
			{innen ? null : <FrankfurtWorld camera={cam} t={t} licht={['blueHour', 'night', licht]} jahreszeit="winter" baeume={false} />}
			{auf > 0.005 || innen ? (
				<div style={{position: 'absolute', inset: 0, clipPath: innen || !p ? undefined : `polygon(${p.map((q) => `${q.x.toFixed(1)}px ${q.y.toFixed(1)}px`).join(',')})`}}>
					<Raum3D cam={lokal} t={t} licht={kinoLicht(innenlicht)} objekte={kinoObjekte(t, innen ? 0 : 1)} leinwand={maleFilm(t)} />
				</div>
			) : null}
			{!innen && voll && linie > 0.005 ? (
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<path d={pfad} pathLength={1} fill="none" stroke="#FFB45A" strokeOpacity={0.35} strokeWidth={16} strokeDasharray={`${linie} 2`} strokeLinejoin="round" />
					<path d={pfad} pathLength={1} fill="none" stroke="#FFEFC8" strokeWidth={5} strokeDasharray={`${linie} 2`} strokeLinejoin="round" />
				</svg>
			) : null}
		</>
	);
};
