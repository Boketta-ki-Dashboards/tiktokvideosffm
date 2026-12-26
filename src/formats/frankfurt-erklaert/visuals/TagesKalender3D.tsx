import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {FONTS} from '../../../theme/tokens';

/**
 * Tisch-Abreißkalender in CSS-3D (ab #32, wiederverwendbar): Blätter hängen an zwei Ringen, ein Blatt klappt über die obere Kante nach
 * hinten (`blatt` als Fließkomma-Index: 0 = erstes Blatt, 1 = zweites Blatt, dazwischen klappt das Blatt um). Rückseite des Blatts als
 * Papierrückseite, Blattstapel mit Papierkanten, Standfuß, Schatten. Kamera über `rotX`/`rotY`/`scale`.
 * Inhalte nur als Datum/Beschriftung – keine Termine erfinden, Wochentage nur zu belegten Daten.
 */
export type KalenderBlatt = {tag: string; monat: string; jahr: string; wochentag: string; zeile?: string; akzent?: string};

const W = 560;
const H = 640;
const HEAD = 118;

const Face: React.FC<{b: KalenderBlatt}> = ({b}) => {
	const akzent = b.akzent ?? '#E4483E';
	return (
		<div style={{position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', background: 'linear-gradient(170deg, #FFFFFF 0%, #EEF2F8 62%, #DDE4EF 100%)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.9)'}}>
			<div style={{height: HEAD, background: `linear-gradient(180deg, ${akzent} 0%, ${withAlpha(akzent, 0.85)} 100%)`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 14}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, letterSpacing: 6, color: '#FFFFFF'}}>
					{b.monat} {b.jahr}
				</span>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: HEAD, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 250, lineHeight: 0.86, letterSpacing: -10, color: '#0B1430'}}>{b.tag}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, letterSpacing: 5, color: '#28345E'}}>{b.wochentag}</span>
				{b.zeile ? (
					<span style={{marginTop: 10, padding: '8px 18px', borderRadius: 12, background: withAlpha(akzent, 0.12), border: `2px solid ${withAlpha(akzent, 0.55)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: '#1E2850', whiteSpace: 'nowrap'}}>{b.zeile}</span>
				) : null}
			</div>
		</div>
	);
};

const Back: React.FC = () => (
	<div style={{position: 'absolute', inset: 0, borderRadius: 26, background: 'linear-gradient(180deg, #D9DFEA 0%, #C3CBDA 100%)', boxShadow: 'inset 0 0 40px rgba(20,30,60,0.25)'}}>
		{new Array(9).fill(0).map((_, i) => (
			<div key={i} style={{position: 'absolute', left: 60, right: 60, top: 170 + i * 46, height: 2, background: 'rgba(40,52,94,0.12)'}} />
		))}
	</div>
);

export const TagesKalender3D: React.FC<{blaetter: KalenderBlatt[]; blatt: number; rotX?: number; rotY?: number; scale?: number; on?: number}> = ({blaetter, blatt, rotX = 12, rotY = -18, scale = 1, on = 1}) => {
	const idx = Math.max(0, Math.min(blaetter.length - 1, Math.floor(blatt)));
	const frac = Math.max(0, Math.min(1, blatt - idx));
	const next = blaetter[Math.min(blaetter.length - 1, idx + 1)];
	const cur = blaetter[idx];
	const angle = interpolate(frac, [0, 1], [0, -200], {...clamp, easing: EASE_IN_OUT});
	const lift = Math.sin(Math.PI * frac);
	return (
		<div style={{width: W, height: H, position: 'relative', transformStyle: 'preserve-3d', transform: `perspective(1800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale * (0.86 + 0.14 * on)})`, opacity: Math.min(1, on * 1.5)}}>
			{/* Schatten + Standfuß */}
			<div style={{position: 'absolute', left: -40, right: -40, bottom: -70, height: 80, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))', transform: 'translateZ(-60px)'}} />
			<div style={{position: 'absolute', left: 18, right: 18, top: 30, bottom: -26, borderRadius: 26, background: 'linear-gradient(180deg, #1B2550 0%, #0E1430 100%)', transform: 'translateZ(-46px)', boxShadow: '0 30px 70px rgba(0,0,0,0.55)'}} />
			{/* Blattstapel (Papierkanten) */}
			{new Array(10).fill(0).map((_, i) => (
				<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 26, background: i % 2 ? '#E3E8F1' : '#D3DAE6', transform: `translateZ(${-(i + 1) * 3.2}px)`}} />
			))}
			{/* nächstes Blatt liegt darunter */}
			<div style={{position: 'absolute', inset: 0, transform: 'translateZ(0.5px)'}}>
				<Face b={next} />
				<div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `rgba(10,16,40,${0.35 * (1 - frac)})`}} />
			</div>
			{/* umklappendes Blatt (Scharnier oben) */}
			<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0%', transformStyle: 'preserve-3d', transform: `translateZ(${2 + 40 * lift}px) rotateX(${angle}deg)`, opacity: interpolate(angle, [-170, -110], [0, 1], clamp)}}>
				<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
					<Face b={cur} />
					<div style={{position: 'absolute', inset: 0, borderRadius: 26, background: `linear-gradient(180deg, rgba(255,255,255,0) 30%, rgba(10,16,40,${0.4 * lift}) 100%)`}} />
				</div>
				<div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateX(180deg)'}}>
					<Back />
				</div>
			</div>
			{/* Ringe */}
			{[-1, 1].map((k) => (
				<div key={k} style={{position: 'absolute', left: W / 2 + k * 130 - 16, top: -34, width: 32, height: 70, borderRadius: 16, border: '7px solid #C9D2E4', borderBottomColor: '#8F9BB8', transform: 'translateZ(6px)', boxShadow: '0 4px 10px rgba(0,0,0,0.45)'}} />
			))}
		</div>
	);
};
