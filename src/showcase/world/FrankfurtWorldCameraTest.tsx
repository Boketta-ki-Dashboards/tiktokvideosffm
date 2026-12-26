import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {interpolateWorldCam} from '../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {EASE_IN_OUT} from '../../lib/animation';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FrankfurtWorld} from '../../world/FrankfurtWorld';
import {bildTempo, KAMERATEST, legacyUebergabe, neueUebergabe, TEIL_1, TEIL_2} from './camera-test.ts';

ensureFontsLoaded();

const W = 1080;
const H = 748;

const Kurve: React.FC<{tempo: number[]; frame: number; farbe: string; max: number}> = ({tempo, frame, farbe, max}) => {
	const h = 132;
	const x = (i: number) => 40 + ((W - 80) * i) / (tempo.length - 1);
	const y = (v: number) => h - 14 - (h - 28) * Math.min(1, v / max);
	const d = tempo.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
	return (
		<svg width={W} height={h} style={{display: 'block', backgroundColor: '#0A1130'}}>
			<path d={d} fill="none" stroke={farbe} strokeWidth={3.5} strokeLinejoin="round" />
			<line x1={x(frame)} x2={x(frame)} y1={6} y2={h - 6} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
			<circle cx={x(frame)} cy={y(tempo[frame] ?? 0)} r={8} fill={farbe} stroke="#fff" strokeWidth={2.5} />
			<text x={W - 40} y={26} fill="#C8D4FF" fontFamily="Inter" fontWeight={600} fontSize={20} textAnchor="end">
				{`${(tempo[frame] ?? 0).toFixed(1)} px/Frame`}
			</text>
		</svg>
	);
};

const Marke: React.FC<{text: string; farbe: string}> = ({text, farbe}) => <div style={{position: 'absolute', left: 32, top: 24, padding: '9px 20px', borderRadius: 24, backgroundColor: 'rgba(6,10,30,0.82)', border: `3px solid ${farbe}`, color: '#fff', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 28}}>{text}</div>;

/**
 * Kameratest: dieselben Schlüsselbilder oben mit der alten `interpolateWorldCam`, unten mit der Camera Engine 2.0; Kurve = Bildgeschwindigkeit.
 * Teil 1: eine Fahrt mit fünf Schlüsselbildern · Teil 2: Übergabe derselben Fahrt an die nächste Szene mit 12 Frames Überblendung.
 */
export const FrankfurtWorldCameraTest: React.FC = () => {
	const frame = useCurrentFrame();
	const teil2 = frame >= TEIL_1;
	const f = teil2 ? frame - TEIL_1 : frame;
	const alt1 = useMemo(() => bildTempo((i) => interpolateWorldCam(i, KAMERATEST.keys, EASE_IN_OUT), TEIL_1), []);
	const neu1 = useMemo(() => bildTempo((i) => KAMERATEST.path.at(i), TEIL_1), []);
	const alt = useMemo(() => legacyUebergabe((i, k) => interpolateWorldCam(i, k, EASE_IN_OUT)), []);
	const neu = useMemo(() => neueUebergabe(), []);
	const altT = useMemo(() => bildTempo((i) => alt(i).cams[alt(i).cams.length - 1].cam, TEIL_2), [alt]);
	const neuT = useMemo(() => bildTempo((i) => neu(i).cams[0].cam, TEIL_2), [neu]);
	const zeige = (cams: {cam: Parameters<typeof FrankfurtWorld>[0]['camera']; o: number}[]) => (
		<div style={{position: 'relative', width: W, height: H, overflow: 'hidden'}}>
			{cams.map((c, i) => (
				<FrankfurtWorld key={i} camera={{...c.cam, cy: (c.cam.cy ?? 960) - 586}} t={frame} width={W} height={H} style={{opacity: c.o}} />
			))}
		</div>
	);
	const max = teil2 ? 26 : 40;
	return (
		<AbsoluteFill style={{backgroundColor: '#060A1E'}}>
			<div style={{height: 160, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#fff', fontFamily: 'Montserrat'}}>
				<div style={{fontWeight: 900, fontSize: 42}}>{teil2 ? 'Übergabe an die nächste Szene' : 'Fahrt über fünf Schlüsselbilder'}</div>
				<div style={{fontWeight: 600, fontSize: 25, opacity: 0.75, marginTop: 6, fontFamily: 'Inter'}}>{teil2 ? 'gleiche Fahrt, zwei Szenen, 12 Frames Überblendung' : 'identische Kamerapositionen, gleiche Dauer'}</div>
			</div>
			<div style={{position: 'relative'}}>
				{zeige(teil2 ? alt(f).cams : [{cam: interpolateWorldCam(f, KAMERATEST.keys, EASE_IN_OUT), o: 1}])}
				<Marke text="BISHER" farbe="#FF5B5B" />
				<Kurve tempo={teil2 ? altT : alt1} frame={f} farbe="#FF6B6B" max={max} />
			</div>
			<div style={{position: 'relative'}}>
				{zeige(teil2 ? neu(f).cams : [{cam: KAMERATEST.path.at(f), o: 1}])}
				<Marke text="CAMERA ENGINE 2.0" farbe="#5BE0A0" />
				<Kurve tempo={teil2 ? neuT : neu1} frame={f} farbe="#5BE0A0" max={max} />
			</div>
		</AbsoluteFill>
	);
};
