import React, {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {type LichtPunkt, type RenderAuftrag, WeltRenderer} from './gl/renderer.ts';
import {type LandmarkId, nichtIm} from './landmarks.ts';
import {leben, weihnachtsmarkt} from './leben.ts';
import {type Jahreszeit, LICHT, type Licht, type LichtId, mischeLicht, standardJahreszeit} from './lighting.ts';
import {projectPoint, type V3, type WorldCam} from './math.ts';
import {MeshBuilder, type MeshData} from './mesh.ts';
import {QUALITAET, type WorldQuality} from './quality.ts';
import {baueWelt} from './welt.ts';

/**
 * FRANKFURT WORLD 2.0 – die gemeinsame, geografisch richtige Frankfurt-Welt für alle neuen FrankfurtRedNews-Folgen (Standard ab 24.12.2026).
 *
 *   <FrankfurtWorld camera={cam} t={frame} />                       // klassischer Nacht-Look
 *   <FrankfurtWorld camera={cam} t={frame} licht="goldenHour" />
 *   <FrankfurtWorld camera={cam} t={frame} licht={['day', 'night', u]} />  // weicher Tageszeitwechsel
 *   <FrankfurtWorld camera={cam} t={frame} jahr={2002} />           // historische Skyline
 *
 * Kamera: `WorldCam` wie bisher (Meter/Grad/Pixel) – Fahrten mit `cameraPath`/`flight` bzw. den Presets aus `camera/presets.ts`.
 * Beschriftungen und Karten NIE in die Welt zeichnen, sondern als 2D-Ebene darüber (`worldPoint(cam, 'commerzbank')`).
 * Die Welt enthält keine Logos, keine Texte und keine Personen; im Bild „ILLUSTRATION“ kennzeichnen.
 */

let ladung: Promise<WeltRenderer> | null = null;
let fertig: WeltRenderer | null = null;

const lade = (): Promise<WeltRenderer> => {
	if (!ladung) {
		ladung = (async () => {
			const res = await fetch(staticFile('world/frankfurt-stadt.bin'));
			if (!res.ok || !res.body) throw new Error(`Frankfurt World 2.0: Stadtdatei nicht ladbar (HTTP ${res.status})`);
			const roh = await res.arrayBuffer();
			// Manche Server liefern .bin bereits entpackt – am gzip-Kennzeichen erkennen
			const kopf = new Uint8Array(roh, 0, 2);
			const buf = kopf[0] === 0x1f && kopf[1] === 0x8b ? await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : roh;
			fertig = new WeltRenderer(baueWelt(buf));
			return fertig;
		})();
	}
	return ladung;
};

/** Zusätzliches Modell in Weltkoordinaten (z. B. 3D-Zahl am Main): wird richtig verdeckt und gespiegelt. `bau` muss stabil sein (Modulebene/useCallback). */
export type ZusatzModell = {id: string; bau: (b: MeshBuilder) => void; spiegelt?: boolean; matrix?: Float32Array};

export type FrankfurtWorldProps = {
	camera: WorldCam;
	/** Zeit in Frames für Wasser, Schiffe, Verkehr, Signallichter. */
	t?: number;
	/** Beleuchtung: Name, eigene Variante oder [von, nach, 0–1]. Standard `night`. */
	licht?: LichtId | Licht | readonly [LichtId, LichtId, number];
	/** Bäume und Wiesen; Standard passend zur Lichtvariante. */
	jahreszeit?: Jahreszeit;
	/** Skyline eines früheren Jahres (nur Gebäude, die damals standen). */
	jahr?: number;
	ausblenden?: readonly LandmarkId[];
	zusatz?: readonly ZusatzModell[];
	lichter?: readonly LichtPunkt[];
	/** Bäume zeichnen (Standard: ja). `false` nur, wenn kahle Kronen dicht vor der Kamera das Motiv verdecken. */
	baeume?: boolean;
	/** 0–1 Schiffe bzw. Verkehrslichter. */
	boote?: number;
	verkehr?: number;
	/** Saisonales, standardmäßig AUS. */
	weihnachtsmarkt?: boolean;
	/** 0–1 Spiegelungen und Lichtschein. */
	reflexe?: number;
	bloom?: number;
	qualitaet?: WorldQuality;
	width?: number;
	height?: number;
	style?: React.CSSProperties;
};

const KEIN: readonly ZusatzModell[] = [];

/**
 * Reine Tonspur-Renders (`scripts/audio/audio-qa.mjs` setzt REMOTION_NUR_TON=1) brauchen kein Bild: ohne den Schalter würde für jede der drei
 * Tonspuren jedes Stadtbild gerechnet (> 20 min). Im Video-, Standbild- und Studio-Betrieb ist die Variable nie gesetzt.
 */
const nurTon = () => typeof process !== 'undefined' && process.env?.REMOTION_NUR_TON === '1';

export const FrankfurtWorld: React.FC<FrankfurtWorldProps> = (props) => (nurTon() ? null : <WeltBild {...props} />);

const WeltBild: React.FC<FrankfurtWorldProps> = ({camera, t = 0, licht = 'night', jahreszeit, jahr, ausblenden, zusatz = KEIN, lichter, baeume = true, boote = 1, verkehr = 0.7, weihnachtsmarkt: markt = false, reflexe = 1, bloom = 1, qualitaet = 'final', width = 1080, height = 1920, style}) => {
	const ref = useRef<HTMLCanvasElement>(null);
	const [renderer, setRenderer] = useState<WeltRenderer | null>(fertig);
	const [handle] = useState(() => (fertig ? null : delayRender('Frankfurt World 2.0 wird aufgebaut', {timeoutInMilliseconds: 90000})));
	useEffect(() => {
		if (renderer) return;
		let aktiv = true;
		lade().then(
			(r) => aktiv && setRenderer(r),
			(e: unknown) => cancelRender(e instanceof Error ? e : new Error(String(e))),
		);
		return () => {
			aktiv = false;
			if (handle !== null) continueRender(handle);
		};
	}, [renderer, handle]);
	const modelle = useMemo(
		() =>
			zusatz.map((z) => {
				const b = new MeshBuilder();
				z.bau(b);
				return {id: `zusatz-${z.id}`, mesh: b.data() as MeshData, spiegelt: z.spiegelt};
			}),
		[zusatz],
	);
	const markt3d = useMemo(() => (markt ? weihnachtsmarkt() : null), [markt]);
	const zeichne = useCallback(() => {
		const c = ref.current;
		if (!renderer || !c) return;
		const l: Licht = typeof licht === 'string' ? LICHT[licht] : Array.isArray(licht) ? mischeLicht(LICHT[licht[0] as LichtId], LICHT[licht[1] as LichtId], licht[2] as number) : (licht as Licht);
		const lid: LichtId = Array.isArray(licht) ? ((licht[2] as number) < 0.5 ? licht[0] : licht[1]) : l.id;
		const q = QUALITAET[qualitaet];
		const lebendig = leben({t, cam: camera, boote, verkehr});
		const auftrag: RenderAuftrag = {
			cam: camera,
			t,
			licht: l,
			jahreszeit: jahreszeit ?? standardJahreszeit(Array.isArray(licht) ? licht[0] : lid),
			w: Math.round(width * q.massstab),
			h: Math.round(height * q.massstab),
			ausgeblendet: new Set<string>([...(ausblenden ?? []), ...(jahr ? nichtIm(jahr) : [])]),
			zusatz: [...modelle.map((m, i) => ({...m, matrix: zusatz[i].matrix})), ...(markt3d ? [{id: 'weihnachtsmarkt', mesh: markt3d.mesh, spiegelt: false}] : [])],
			dynamisch: lebendig.dynamisch,
			lichter: [...lebendig.lichter, ...(markt3d?.punkte ?? []), ...(lichter ?? [])],
			baeume: baeume ? 1 : 0,
			reflexe: q.spiegelung ? reflexe : 0,
			bloom,
			msaa: q.msaa,
		};
		if (q.massstab !== 1) auftrag.cam = {...camera, f: (camera.f ?? 1000) * q.massstab, cx: (camera.cx ?? 540) * q.massstab, cy: (camera.cy ?? 960) * q.massstab};
		renderer.render(auftrag);
		if (c.width !== auftrag.w) c.width = auftrag.w;
		if (c.height !== auftrag.h) c.height = auftrag.h;
		const g = c.getContext('2d');
		if (!g) throw new Error('Frankfurt World 2.0: 2D-Kontext fehlt');
		g.drawImage(renderer.canvas, 0, 0);
	}, [renderer, camera, t, licht, jahreszeit, jahr, ausblenden, zusatz, modelle, markt3d, lichter, baeume, boote, verkehr, reflexe, bloom, qualitaet, width, height]);
	useLayoutEffect(() => {
		if (!renderer) return;
		try {
			zeichne();
		} catch (e) {
			cancelRender(e instanceof Error ? e : new Error(String(e)));
		}
		if (handle !== null) continueRender(handle);
	});
	return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', left: 0, top: 0, width, height, ...style}} />;
};

/** Bildpunkt einer Landmarke oder eines Weltpunkts für 2D-Beschriftungen über der Welt. */
export const worldPoint = (cam: WorldCam, p: V3) => projectPoint(cam, p);
