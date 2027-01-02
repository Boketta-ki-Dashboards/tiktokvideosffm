import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {clamp} from '../../lib/animation';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FrankfurtWorld} from '../../world/FrankfurtWorld';
import {BLENDE, type Geplant, showcasePlan} from './plan.ts';

ensureFontsLoaded();

const Szene: React.FC<{s: Geplant; erste: boolean; abs: number}> = ({s, erste, abs}) => {
	const f = abs - s.from;
	return (
		<AbsoluteFill style={{opacity: erste ? 1 : interpolate(f, [0, BLENDE], [0, 1], clamp)}}>
			<FrankfurtWorld camera={s.path.at(abs)} t={abs} licht={s.licht(f)} jahreszeit={s.jahreszeit} />
		</AbsoluteFill>
	);
};

const Kennung: React.FC<{titel: string; licht: string; o: number}> = ({titel, licht, o}) => (
	<div style={{position: 'absolute', left: 64, bottom: 250, opacity: o, fontFamily: 'Montserrat', color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.65)'}}>
		<div style={{fontWeight: 800, fontSize: 34}}>{titel}</div>
		<div style={{fontWeight: 600, fontSize: 24, opacity: 0.8, marginTop: 4, fontFamily: 'Inter'}}>{licht}</div>
	</div>
);

/** FRANKFURT WORLD 2.0 – CINEMATIC SHOWCASE (interne Qualitätskontrolle, nicht veröffentlichen; ohne Ton). */
export const FrankfurtWorldShowcase: React.FC = () => {
	const abs = useCurrentFrame();
	const {szenen, dauer} = useMemo(() => showcasePlan(), []);
	return (
		<AbsoluteFill style={{backgroundColor: '#040818'}}>
			{szenen.map((s, i) => (
				<Sequence key={s.id} from={s.from} durationInFrames={s.dauer} name={`${s.titel} (${s.lichtName})`}>
					<Szene s={s} erste={i === 0} abs={abs} />
				</Sequence>
			))}
			{szenen.map((s, i) => {
				const f = abs - s.from;
				const vorher = i > 0 && szenen[i - 1].titel === s.titel;
				const nachher = i < szenen.length - 1 && szenen[i + 1].titel === s.titel;
				if (f < 0 || f >= s.dauer) return null;
				const o = (vorher ? interpolate(f, [BLENDE - 1, BLENDE], [0, 1], clamp) : interpolate(f, [BLENDE, BLENDE + 12], [0, 1], clamp)) * (nachher ? interpolate(f, [s.dauer - 1, s.dauer], [1, 0], clamp) : interpolate(f, [s.dauer - BLENDE - 10, s.dauer - BLENDE], [1, 0], clamp));
				return o > 0 ? <Kennung key={s.id} titel={s.titel} licht={s.lichtName} o={o * 0.92} /> : null;
			})}
			<AbsoluteFill style={{backgroundColor: '#040818', opacity: interpolate(abs, [dauer - 20, dauer - 2], [0, 1], clamp)}} />
		</AbsoluteFill>
	);
};
