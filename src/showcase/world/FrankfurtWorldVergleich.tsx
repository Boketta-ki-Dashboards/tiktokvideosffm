import React from 'react';
import {AbsoluteFill} from 'remotion';
import {MainWelt} from '../../formats/frankfurt-erklaert/visuals/MainWelt';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FrankfurtWorld} from '../../world/FrankfurtWorld';
import {type LandmarkId, LANDMARKEN, spitze} from '../../world/landmarks.ts';
import {LICHT, LICHT_IDS, type LichtId, type Jahreszeit} from '../../world/lighting.ts';
import {projectPoint, type WorldCam} from '../../world/math.ts';

ensureFontsLoaded();

/**
 * Vergleichs- und Übersichtsbilder zur Frankfurt World 2.0 (Stills, nicht zur Veröffentlichung).
 * `Zelle` rendert einen Ausschnitt der Welt; die Kamera wird für ein 1080 × 1920-Bild angegeben und auf die Zellgröße umgerechnet.
 */
const zellKamera = (cam: WorldCam, w: number, h: number, zoom = 1): WorldCam => {
	const k = Math.max(w / 1080, h / 1920) * zoom;
	return {...cam, f: (cam.f ?? 1000) * k, cx: w / 2 + ((cam.cx ?? 540) - 540) * k, cy: h / 2 + ((cam.cy ?? 960) - 960) * k};
};
const Beschriftung: React.FC<{text: string; farbe?: string; klein?: boolean}> = ({text, farbe = 'rgba(8,14,44,0.86)', klein}) => (
	<div style={{position: 'absolute', left: 14, bottom: 14, padding: klein ? '5px 13px' : '7px 18px', borderRadius: 20, backgroundColor: farbe, color: '#fff', fontFamily: 'Montserrat', fontWeight: 800, fontSize: klein ? 21 : 26}}>{text}</div>
);
const Zelle: React.FC<{w: number; h: number; cam: WorldCam; zoom?: number; alt?: boolean; licht?: LichtId; jahreszeit?: Jahreszeit; text?: string; farbe?: string; t?: number}> = ({w, h, cam, zoom, alt, licht, jahreszeit, text, farbe, t = 120}) => {
	const c = zellKamera(cam, w, h, zoom);
	return (
		<div style={{position: 'relative', width: w, height: h, overflow: 'hidden', backgroundColor: '#040818'}}>
			{alt ? <MainWelt camera={c} t={t} markt={0} width={w} height={h} /> : <FrankfurtWorld camera={c} t={t} width={w} height={h} licht={licht} jahreszeit={jahreszeit} />}
			{text ? <Beschriftung text={text} farbe={farbe} klein={w < 520} /> : null}
		</div>
	);
};
const Kopf: React.FC<{titel: string; unter: string; h: number}> = ({titel, unter, h}) => (
	<div style={{height: h, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 40, color: '#fff', fontFamily: 'Montserrat'}}>
		<div style={{fontWeight: 900, fontSize: 46}}>{titel}</div>
		<div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 25, opacity: 0.75, marginTop: 6}}>{unter}</div>
	</div>
);

/* ------------------------------------------------------------------ Vorher / Nachher */

/** Gleiche Kamera in beiden Welten. Wo ein Bauwerk in der alten Welt an der falschen Stelle stand, blickt `alt` auf dessen damalige Position (gleiche Entfernung). */
const PAARE: {text: string; neu: WorldCam; alt?: WorldCam; licht?: LichtId}[] = [
	{text: 'Skyline', neu: {x: 760, y: 34, z: -40, pitch: 1.2, yaw: -75, f: 2050, cy: 1080}},
	{text: 'Mainufer', neu: {x: 160, y: 24, z: -10, pitch: 2, yaw: -66, f: 1250, cy: 1000}},
	{text: 'Eiserner Steg', neu: {x: 78, y: 14, z: -40, pitch: 0, yaw: -72, f: 900, cy: 1000}, alt: {x: 78, y: 10, z: -22, pitch: 0, yaw: -72, f: 900, cy: 1000}},
	{text: 'Commerzbank Tower', neu: {x: -330, y: 150, z: 170, pitch: -1, yaw: -54, f: 1050, cy: 1000}, alt: {x: -350, y: 150, z: -26, pitch: -1, yaw: -54, f: 1050, cy: 1000}},
	{text: 'Messeturm', neu: {x: -1900, y: 150, z: 600, pitch: -2, yaw: -122, f: 1050, cy: 1000}, alt: {x: -1932, y: 150, z: 506, pitch: -2, yaw: -122, f: 1050, cy: 1000}},
	{text: 'Altstadt und Dom', neu: {x: 60, y: 52, z: 96, pitch: 4, yaw: 38, f: 1000, cy: 1000}, alt: {x: 60, y: 52, z: 34, pitch: 4, yaw: 38, f: 1000, cy: 1000}},
];
const BA = {w: 1072, h: 760, spalt: 16, kopf: 130};
export const VORHER_NACHHER_SIZE = {width: 2 * (2 * BA.w + 8) + BA.spalt * 3, height: BA.kopf + 3 * (BA.h + BA.spalt)};
export const WorldBeforeAfter: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#050A22'}}>
		<Kopf titel="FRANKFURT WORLD 2.0 – vorher und nachher" unter="jeweils links die bisherige MainWelt, rechts die neue Welt, gleiche Kamera, klassischer Nacht-Look" h={BA.kopf} />
		<div style={{display: 'flex', flexWrap: 'wrap', gap: BA.spalt, paddingLeft: BA.spalt}}>
			{PAARE.map((p) => (
				<div key={p.text} style={{display: 'flex', gap: 8}}>
					<Zelle w={BA.w} h={BA.h} cam={p.alt ?? p.neu} zoom={0.92} alt text={`${p.text} · vorher`} farbe="rgba(150,34,40,0.9)" />
					<Zelle w={BA.w} h={BA.h} cam={p.neu} zoom={0.92} text={`${p.text} · nachher`} farbe="rgba(18,110,74,0.92)" />
				</div>
			))}
		</div>
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ Skyline-Panorama mit Namen */

export const SKYLINE_SIZE = {width: 3840, height: 1700};
const PANO: WorldCam = {x: 300, y: 92, z: -560, pitch: 0.5, yaw: -57, f: 3000, cx: 1980, cy: 1010};
/** Der Main Tower fehlt bewusst: Er steht aus dieser Richtung hinter dem Commerzbank Tower. */
const NAMEN: LandmarkId[] = ['commerzbank', 'messeturm', 'westendstrasse1', 'omniturm', 'four', 'trianon', 'taunusturm', 'opernturm', 'silberturm', 'tower185', 'eurotower', 'japancenter', 'skyper', 'gallileo', 'grandtower', 'one', 'marienturm', 'deutschebank', 'nextower', 'winx', 'dom'];
export const WorldSkyline: React.FC = () => {
	const marken = NAMEN.map((id) => {
		const l = LANDMARKEN.find((q) => q.id === id) as (typeof LANDMARKEN)[number];
		const p = projectPoint(PANO, spitze(id));
		return p ? {id, name: l.name.replace(/ \(.*/, '').replace('Kaiserdom St. Bartholomäus', 'Kaiserdom').replace('Deutsche-Bank-Hochhäuser', 'Deutsche Bank'), x: p.x, y: p.y} : null;
	})
		.filter((m): m is NonNullable<typeof m> => m !== null && m.x > 40 && m.x < SKYLINE_SIZE.width - 40)
		.sort((a, b) => a.x - b.x);
	const ebene: number[] = [];
	const platz = marken.map((m) => {
		const breite = m.name.length * 14 + 40;
		let e = 0;
		while (ebene[e] !== undefined && ebene[e] > m.x - breite / 2) e++;
		ebene[e] = m.x + breite / 2;
		return e;
	});
	return (
		<AbsoluteFill style={{backgroundColor: '#050A22'}}>
			<FrankfurtWorld camera={PANO} t={120} width={SKYLINE_SIZE.width} height={SKYLINE_SIZE.height} />
			<svg width={SKYLINE_SIZE.width} height={SKYLINE_SIZE.height} style={{position: 'absolute'}}>
				{marken.map((m, i) => {
					const y = 330 - platz[i] * 50;
					return (
						<g key={m.id}>
							<line x1={m.x} x2={m.x} y1={y + 12} y2={m.y} stroke="#BFD4FF" strokeOpacity={0.45} strokeWidth={1.6} />
							<text x={m.x} y={y} textAnchor="middle" fill="#fff" fontFamily="Montserrat" fontWeight={700} fontSize={25} stroke="#060B26" strokeWidth={6} paintOrder="stroke">
								{m.name}
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ Mainufer */

const UFER: {text: string; cam: WorldCam; licht: LichtId; jahreszeit?: Jahreszeit}[] = [
	{text: 'Eiserner Steg und Mainkai', cam: {x: 96, y: 17, z: -44, pitch: 1, yaw: -66, f: 860, cy: 1000}, licht: 'night'},
	{text: 'Nizza und Untermainkai', cam: {x: -250, y: 20, z: -190, pitch: 1, yaw: -40, f: 900, cy: 1000}, licht: 'goldenHour', jahreszeit: 'herbst'},
	{text: 'Alte Brücke und Maininsel', cam: {x: 600, y: 34, z: 20, pitch: 5, yaw: -92, f: 950, cy: 1000}, licht: 'day'},
	{text: 'Holbeinsteg und Museumsufer', cam: {x: -560, y: 24, z: -270, pitch: 2, yaw: -133, f: 900, cy: 1000}, licht: 'blueHour'},
	{text: 'Untermainbrücke', cam: {x: -300, y: 13, z: -70, pitch: 0, yaw: -128, f: 900, cy: 1000}, licht: 'night'},
	{text: 'Flößerbrücke und Weseler Werft', cam: {x: 740, y: 26, z: -96, pitch: 1, yaw: 74, f: 820, cy: 1000}, licht: 'sunrise'},
	{text: 'Kaimauer, Tiefkai und Platanen', cam: {x: -168, y: 8, z: -36, pitch: 0, yaw: -38, f: 760, cy: 1000}, licht: 'day'},
	{text: 'Deutschherrnbrücke und EZB', cam: {x: 1120, y: 26, z: -120, pitch: 0, yaw: 82, f: 900, cy: 1000}, licht: 'night'},
];
const UF = {w: 940, h: 1000, spalt: 14, kopf: 130};
export const UFER_SIZE = {width: 4 * UF.w + 5 * UF.spalt, height: UF.kopf + 2 * (UF.h + UF.spalt)};
export const WorldMainufer: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#050A22'}}>
		<Kopf titel="Main, Ufer und Brücken" unter="Flusslauf, Kaimauern, Straßen und Grünflächen nach amtlichem Kataster; Brücken individuell modelliert" h={UF.kopf} />
		<div style={{display: 'flex', flexWrap: 'wrap', gap: UF.spalt, paddingLeft: UF.spalt}}>
			{UFER.map((u) => (
				<Zelle key={u.text} w={UF.w} h={UF.h} cam={u.cam} text={u.text} licht={u.licht} jahreszeit={u.jahreszeit} />
			))}
		</div>
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ Wahrzeichen */

/** Porträtkamera: Abstand r, Himmelsrichtung w (Standort relativ zum Bauwerk, 0 = Norden, 90 = Osten), Höhe y, Zielhöhe zy. */
const portrait = (id: LandmarkId, r: number, w: number, y: number, zy: number, f = 1000): WorldCam => {
	const l = LANDMARKEN.find((q) => q.id === id) as (typeof LANDMARKEN)[number];
	const a = (w * Math.PI) / 180;
	const x = l.x + Math.sin(a) * r;
	const z = l.z + Math.cos(a) * r;
	return {x, y, z, yaw: w + 180, pitch: (Math.atan2(y - zy, r) * 180) / Math.PI, f, cy: 960};
};
const WAHR: {id: LandmarkId; text: string; cam: WorldCam; licht?: LichtId}[] = [
	{id: 'commerzbank', text: 'Commerzbank Tower', cam: portrait('commerzbank', 330, 140, 150, 158), licht: 'day'},
	{id: 'messeturm', text: 'Messeturm', cam: portrait('messeturm', 330, 60, 150, 138), licht: 'day'},
	{id: 'maintower', text: 'Main Tower', cam: portrait('maintower', 240, 300, 120, 130), licht: 'day'},
	{id: 'westendstrasse1', text: 'Westend Tower', cam: portrait('westendstrasse1', 250, 118, 165, 132), licht: 'day'},
	{id: 'omniturm', text: 'Omniturm', cam: portrait('omniturm', 158, 87, 122, 113, 640), licht: 'day'},
	{id: 'ezb', text: 'EZB und Großmarkthalle', cam: portrait('ezb', 330, 215, 80, 92), licht: 'day'},
	{id: 'deutschebank', text: 'Deutsche Bank', cam: portrait('deutschebank', 230, 100, 110, 88), licht: 'day'},
	{id: 'four', text: 'FOUR Frankfurt', cam: portrait('four', 340, 40, 150, 118), licht: 'day'},
	{id: 'trianon', text: 'Trianon', cam: portrait('trianon', 215, 150, 128, 124), licht: 'day'},
	{id: 'japancenter', text: 'Japan Center / Taunusturm', cam: portrait('japancenter', 220, 262, 100, 84), licht: 'day'},
	{id: 'opernturm', text: 'Opernturm', cam: portrait('opernturm', 260, 60, 110, 94), licht: 'day'},
	{id: 'tower185', text: 'Tower 185', cam: portrait('tower185', 290, 130, 140, 112), licht: 'day'},
	{id: 'one', text: 'ONE', cam: portrait('one', 280, 70, 130, 108), licht: 'day'},
	{id: 'grandtower', text: 'Grand Tower', cam: portrait('grandtower', 260, 110, 120, 100), licht: 'day'},
	{id: 'silberturm', text: 'Silberturm / Skyper', cam: portrait('silberturm', 270, 60, 130, 96), licht: 'day'},
	{id: 'europaturm', text: 'Europaturm', cam: portrait('europaturm', 420, 170, 120, 178), licht: 'day'},
	{id: 'roemer', text: 'Römer', cam: portrait('roemer', 52, 118, 15, 20, 900), licht: 'night'},
	{id: 'dom', text: 'Kaiserdom', cam: portrait('dom', 150, 215, 62, 52), licht: 'goldenHour'},
	{id: 'alteOper', text: 'Alte Oper', cam: portrait('alteOper', 120, 190, 26, 22), licht: 'blueHour'},
	{id: 'paulskirche', text: 'Paulskirche', cam: portrait('paulskirche', 90, 215, 48, 26), licht: 'day'},
	{id: 'hauptbahnhof', text: 'Hauptbahnhof', cam: portrait('hauptbahnhof', 210, 62, 74, 14), licht: 'goldenHour'},
	{id: 'myzeil', text: 'MyZeil', cam: portrait('myzeil', 45, 99, 14, 18, 700), licht: 'night'},
	{id: 'eisernerSteg', text: 'Eiserner Steg', cam: portrait('eisernerSteg', 64, 116, 16, 13, 820), licht: 'day'},
	{id: 'westhafentower', text: 'Westhafen Tower', cam: portrait('westhafentower', 210, 100, 60, 62), licht: 'day'},
];
const WZ = {w: 620, h: 860, spalt: 12, kopf: 130, cols: 6};
export const WAHR_SIZE = {width: WZ.cols * (WZ.w + WZ.spalt) + WZ.spalt, height: WZ.kopf + Math.ceil(WAHR.length / WZ.cols) * (WZ.h + WZ.spalt)};
export const WorldLandmarks: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#050A22'}}>
		<Kopf titel="Wahrzeichen" unter="Grundrisse und Höhen nach amtlichem LoD2-Modell, Fassaden und Details nach Fotos selbst modelliert" h={WZ.kopf} />
		<div style={{display: 'flex', flexWrap: 'wrap', gap: WZ.spalt, paddingLeft: WZ.spalt}}>
			{WAHR.map((u) => (
				<Zelle key={u.id} w={WZ.w} h={WZ.h} cam={u.cam} zoom={1.12} text={u.text} licht={u.licht} jahreszeit="sommer" />
			))}
		</div>
	</AbsoluteFill>
);

/* ------------------------------------------------------------------ Licht */

const LICHTKAMERA: WorldCam = {x: 250, y: 44, z: 30, pitch: 1.5, yaw: -70, f: 1420, cy: 1040};
const LI = {w: 780, h: 1180, spalt: 14, kopf: 130};
export const LICHT_SIZE = {width: 4 * (LI.w + LI.spalt) + LI.spalt, height: LI.kopf + 2 * (LI.h + LI.spalt)};
export const WorldLighting: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#050A22'}}>
		<Kopf titel="Licht- und Atmosphärensystem" unter="dieselbe Kamera in sieben Varianten; Jahreszeit der Bäume getrennt steuerbar" h={LI.kopf} />
		<div style={{display: 'flex', flexWrap: 'wrap', gap: LI.spalt, paddingLeft: LI.spalt}}>
			{LICHT_IDS.map((l) => (
				<Zelle key={l} w={LI.w} h={LI.h} cam={LICHTKAMERA} zoom={1.05} licht={l} text={LICHT[l].name.split(' – ')[0]} />
			))}
			<Zelle w={LI.w} h={LI.h} cam={LICHTKAMERA} zoom={1.05} licht="goldenHour" jahreszeit="herbst" text="Golden Hour + Herbst" />
		</div>
	</AbsoluteFill>
);
