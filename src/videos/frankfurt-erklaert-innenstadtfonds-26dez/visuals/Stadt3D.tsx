import React, {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import type {WorldCam} from '../../../world';
import type {MeshData} from '../../../world/mesh.ts';
import {Raum3D} from '../../frankfurt-erklaert-city-of-wow-25dez/visuals/Raum3D';
import type {RaumLicht, RaumObjekt} from './raum';
import {baueStadtmodell} from './stadtmodell';

let modell: MeshData[] | null = null;
let laedt: Promise<MeshData[]> | null = null;
/** Reine Tonspur-Renders (Audio-QA) brauchen kein Bild – gleiche Variable wie Frankfurt World 2.0. */
const nurTon = () => typeof process !== 'undefined' && process.env?.REMOTION_NUR_TON === '1';
const lade = () =>
	(laedt ??= (async () => {
		const res = await fetch(staticFile('world/frankfurt-stadt.bin'));
		if (!res.ok) throw new Error(`Stadtmodell: Stadtdatei nicht ladbar (HTTP ${res.status})`);
		const roh = await res.arrayBuffer();
		const kopf = new Uint8Array(roh, 0, 2);
		const buf = kopf[0] === 0x1f && kopf[1] === 0x8b ? await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : roh;
		return (modell = baueStadtmodell(buf));
	})());

type Props = {cam: WorldCam; t: number; licht: RaumLicht; objekte: RaumObjekt[]; opacity?: number};
/** Innenstadtmodell mit zusätzlichen Objekten (Projektmodule, Karten, Wallanlagen-Band). */
export const Stadt3D: React.FC<Props> = (p) => (nurTon() ? null : <Modell {...p} />);
const Modell: React.FC<Props> = ({objekte, ...rest}) => {
	const [m, setM] = useState(modell);
	const [handle] = useState(() => (modell ? null : delayRender('Innenstadtmodell wird aufgebaut', {timeoutInMilliseconds: 90000})));
	useEffect(() => {
		if (m) return;
		lade().then(setM, (e: unknown) => cancelRender(e instanceof Error ? e : new Error(String(e))));
	}, [m]);
	useEffect(() => {
		if (m && handle !== null) continueRender(handle);
	}, [m, handle]);
	return m ? <Raum3D {...rest} objekte={[...m.map((mesh) => ({mesh})), ...objekte]} /> : null;
};
