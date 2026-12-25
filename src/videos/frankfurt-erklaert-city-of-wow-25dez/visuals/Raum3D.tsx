import React, {useLayoutEffect, useRef} from 'react';
import {cancelRender} from 'remotion';
import type {RaumBild} from './raum';
import {RaumRenderer} from './raum';

/** Ein gemeinsamer Renderer je Browser-Tab; jede Szene kopiert ihr Bild in die eigene 2D-Fläche (Überblendungen zeigen zwei Räume). */
let renderer: RaumRenderer | null = null;
/** Reine Tonspur-Renders (Audio-QA) brauchen kein Bild – gleiche Variable wie Frankfurt World 2.0. */
const nurTon = () => typeof process !== 'undefined' && process.env?.REMOTION_NUR_TON === '1';

export const Raum3D: React.FC<Omit<RaumBild, 'w' | 'h'> & {opacity?: number}> = (p) => (nurTon() ? null : <RaumFlaeche {...p} />);

const RaumFlaeche: React.FC<Omit<RaumBild, 'w' | 'h'> & {opacity?: number}> = ({opacity = 1, ...bild}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	useLayoutEffect(() => {
		const c = ref.current;
		if (!c) return;
		try {
			renderer ??= new RaumRenderer();
			renderer.render({...bild, w: 1080, h: 1920});
			(c.getContext('2d') as CanvasRenderingContext2D).drawImage(renderer.canvas, 0, 0);
		} catch (e) {
			cancelRender(e instanceof Error ? e : new Error(String(e)));
		}
	});
	return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity}} />;
};
