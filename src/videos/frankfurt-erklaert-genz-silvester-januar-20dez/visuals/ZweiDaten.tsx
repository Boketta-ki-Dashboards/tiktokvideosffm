import React from 'react';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';

/**
 * Bausteine #39 „ZWEI DATEN, DREI QUELLEN“ – Nachrichten-Faktencheck im Raum (eigene Gestaltung, keine echten Webseiten, keine Logos):
 * - `DatumBlatt`: frei stehendes 3D-Kalenderblatt mit Blockdicke (gestapelte Ebenen), Ringbindung, großer Tageszahl und Absender-Label.
 *   Bewusst KEIN Einladungs-Look, kein Countdown, nichts durchgestrichen.
 * - `DokEbene`: halbtransparente Dokumentebene mit Kopfzeile (Absender-Typ + Kennzeichnung), perspektivisch im Raum.
 * - `WebFenster`: neutrale Nachbildung eines Browserfensters ohne Adresse, Logo, Zähler oder Links.
 * - `Schema`: allgemeine Angabe der Website „Gruppen vor Ort organisieren selbst“ – generische Knoten, keine Zuordnung einer bestimmten Gruppe.
 * Farbe ist nie das einzige Unterscheidungsmerkmal: jede Ebene trägt Text-Label und Symbol.
 */

const INK = '#081024';

export const DatumBlatt: React.FC<{
	tag: string;
	monat: string;
	jahr: string;
	color: string;
	w: number;
	label?: string;
	icon?: P2IconName;
	rotY?: number;
	rotX?: number;
	on?: number;
	glow?: number;
	open?: number;
	/** kleine Blätter (z. B. Faktencheck-PNG): Ringbindung proportional, damit sie Monat/Jahr nicht verdeckt */
	ringeKlein?: boolean;
	style?: React.CSSProperties;
}> = ({tag, monat, jahr, color, w, label, icon = 'doc', rotY = 0, rotX = 6, on = 1, glow = 0.5, open = 0, ringeKlein = false, style}) => {
	const h = w * 0.98;
	const band = h * 0.24;
	const depth = 9;
	const o = Math.max(0, Math.min(1, on));
	return (
		<div style={{width: w, height: h + (label ? 64 : 0), perspective: 1500, opacity: Math.min(1, o * 1.4), ...style}}>
			<div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${(1 - o) * -260}px) scale(${0.7 + 0.3 * o})`}}>
				{/* Blockdicke: gestapelte Blätter */}
				{new Array(depth).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', inset: 0, borderRadius: w * 0.09, transform: `translateZ(${-(i + 1) * 2.4}px)`, background: i % 3 === 0 ? '#C9CFDD' : '#E9ECF3', border: '1px solid rgba(0,0,0,0.15)'}} />
				))}
				<div style={{position: 'absolute', inset: 0, borderRadius: w * 0.09, overflow: 'hidden', background: 'linear-gradient(165deg, #FFFFFF 0%, #EEF1F8 55%, #DDE2EE 100%)', boxShadow: `0 30px 60px rgba(0,0,0,0.55), 0 0 ${60 * glow}px ${withAlpha(color, 0.45 * glow)}`}}>
					<div style={{height: band, background: `linear-gradient(180deg, ${color}, ${withAlpha(color, 0.82)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: w * 0.04}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: band * 0.46, letterSpacing: band * 0.04, color: INK}}>{monat}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: band * 0.4, color: withAlpha(INK, 0.75)}}>{jahr}</span>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: band, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: h * 0.56, lineHeight: 1, letterSpacing: -h * 0.01, color: INK, textShadow: `0 ${h * 0.012}px 0 ${withAlpha(color, 0.9)}`}}>{tag}</span>
					</div>
					{/* sanfter Glanz */}
					<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0) 60%)', opacity: 0.6}} />
				</div>
				{/* Ringbindung */}
				{[0.3, 0.7].map((x) => (
					<div key={x} style={{position: 'absolute', ...(ringeKlein ? {left: w * x - w * 0.035, top: -w * 0.085, width: w * 0.07, height: w * 0.12, borderRadius: w * 0.035} : {left: w * x - 7, top: -14, width: 14, height: 32, borderRadius: 7}), background: 'linear-gradient(90deg, #8A93A8, #F1F3F8 50%, #8A93A8)', transform: 'translateZ(2px)', boxShadow: '0 3px 6px rgba(0,0,0,0.4)'}} />
				))}
				{/* Blatt klappt nach oben weg (Öffnen) */}
				{open > 0 ? (
					<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, borderRadius: w * 0.09, transformOrigin: '50% 0%', transform: `translateZ(3px) rotateX(${open * 115}deg)`, background: 'linear-gradient(165deg, #FFFFFF, #E3E7F0)', backfaceVisibility: 'hidden', opacity: 1 - open * 0.3, boxShadow: '0 10px 20px rgba(0,0,0,0.3)'}} />
				) : null}
			</div>
			{label ? (
				<div style={{marginTop: 22, display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px', borderRadius: 12, background: 'rgba(6,10,28,0.92)', border: `2.5px solid ${color}`, boxShadow: '0 10px 24px rgba(0,0,0,0.5)'}}>
						<P2Icon name={icon} size={22} color={color} stroke={2.6} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: Math.max(17, w * 0.068), letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap'}}>{label}</span>
					</div>
				</div>
			) : null}
		</div>
	);
};

/** Halbtransparente Dokumentebene im Raum (Kopfzeile mit Absender-Typ, Inhalt frei). */
export const DokEbene: React.FC<{
	color: string;
	typ: string;
	icon: P2IconName;
	kennung?: string;
	w: number;
	rotY?: number;
	rotX?: number;
	z?: number;
	on?: number;
	dashed?: boolean;
	dim?: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
}> = ({color, typ, icon, kennung, w, rotY = 0, rotX = 0, z = 0, on = 1, dashed = false, dim = 0, children, style}) => {
	const o = Math.max(0, Math.min(1, on));
	return (
		<div style={{position: 'absolute', width: w, perspective: 1600, opacity: Math.min(1, o * 1.5) * (1 - dim * 0.55), ...style}}>
			<div style={{position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${z + (1 - o) * -320}px)`, filter: dim > 0 ? `saturate(${1 - dim * 0.6})` : undefined}}>
				{/* Rückplatten (Dicke) */}
				{[3, 2, 1].map((i) => (
					<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 26, transform: `translateZ(${-i * 7}px)`, background: withAlpha(color, 0.05 + 0.03 * i), border: `1.5px solid ${withAlpha(color, 0.22)}`}} />
				))}
				<div style={{position: 'relative', borderRadius: 26, padding: '14px 22px 18px', background: `linear-gradient(150deg, ${withAlpha(color, 0.2)} 0%, rgba(10,16,44,0.9) 38%, rgba(6,10,30,0.95) 100%)`, border: `2.5px ${dashed ? 'dashed' : 'solid'} ${withAlpha(color, 0.85)}`, boxShadow: `0 34px 80px rgba(0,0,0,0.6), 0 0 44px ${withAlpha(color, 0.16)}, inset 0 1px 0 rgba(255,255,255,0.22)`}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 10, marginBottom: 10, borderBottom: `1.5px solid ${withAlpha(color, 0.35)}`}}>
						<div style={{width: 40, height: 40, borderRadius: 12, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<P2Icon name={icon} size={26} color={INK} stroke={2.8} />
						</div>
						<span style={{flex: 1, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 1.2, color}}>{typ}</span>
						{kennung ? <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 16, letterSpacing: 0.8, color: withAlpha('#FFFFFF', 0.55), whiteSpace: 'nowrap'}}>{kennung}</span> : null}
					</div>
					{children}
				</div>
			</div>
		</div>
	);
};

/** Feldzeile eines Dokuments: Schlüssel links, Wert rechts; `offen` = fehlende Angabe (gestrichelt, „?“, Bernstein). */
export const Feld: React.FC<{k: string; v: string; on?: number; hi?: number; offen?: boolean; color?: string; size?: number}> = ({k, v, on = 1, hi = 0, offen = false, color = '#FFFFFF', size = 28}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '8px 12px', marginTop: 6, borderRadius: 14, opacity: on, translate: `${(1 - on) * 30}px 0`, background: hi > 0 ? withAlpha(color, 0.14 * hi) : 'rgba(255,255,255,0.03)', border: offen ? `2px dashed ${withAlpha(color, 0.8)}` : `1.5px solid ${withAlpha(hi > 0 ? color : '#FFFFFF', 0.12 + 0.5 * hi)}`}}>
		<span style={{width: 172, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1.4, color: withAlpha('#FFFFFF', 0.6)}}>{k}</span>
		<span style={{flex: 1, fontFamily: offen ? FONTS.heading : FONTS.body, fontWeight: offen ? 900 : 800, fontSize: size, lineHeight: 1.15, color: offen ? color : COLORS.text}}>{v}</span>
		{offen ? <span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color}}>?</span> : null}
	</div>
);

/** Neutrale Nachbildung eines Browserfensters (keine URL, kein Logo, keine Zähler). */
export const WebFenster: React.FC<{kopf: string; w: number; color: string; on?: number; rotY?: number; rotX?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({kopf, w, color, on = 1, rotY = 0, rotX = 0, children, style}) => {
	const o = Math.max(0, Math.min(1, on));
	return (
		<div style={{position: 'absolute', width: w, perspective: 1600, opacity: Math.min(1, o * 1.5), ...style}}>
			<div style={{transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${(1 - o) * -300}px)`, borderRadius: 24, overflow: 'hidden', border: `2.5px solid ${withAlpha(color, 0.8)}`, background: 'linear-gradient(170deg, rgba(14,22,56,0.97), rgba(6,10,30,0.97))', boxShadow: `0 34px 80px rgba(0,0,0,0.6), 0 0 50px ${withAlpha(color, 0.18)}`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderBottom: `1.5px solid ${withAlpha(color, 0.3)}`}}>
					{['#FF6B6B', '#FFC86A', '#7FE0C0'].map((c) => (
						<div key={c} style={{width: 13, height: 13, borderRadius: 7, background: withAlpha(c, 0.7)}} />
					))}
					<div style={{marginLeft: 8, flex: 1, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', paddingLeft: 12}}>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 16, letterSpacing: 0.4, color: withAlpha('#FFFFFF', 0.62), whiteSpace: 'nowrap'}}>{kopf}</span>
					</div>
				</div>
				<div style={{padding: '16px 22px 18px'}}>{children}</div>
			</div>
		</div>
	);
};

/** Allgemeine Angabe der Website als Schema: Initiative unterstützt – Gruppen vor Ort organisieren selbst (generisch, keine bestimmte Gruppe). */
export const Schema: React.FC<{color: string; on: number; lines: number; groups: number; t: number; w?: number}> = ({color, on, lines, groups, t, w = 860}) => {
	const h = 330;
	const top = {x: w / 2, y: 58};
	const xs = [w * 0.17, w * 0.5, w * 0.83];
	const gy = 250;
	return (
		<div style={{position: 'relative', width: w, height: h, opacity: Math.min(1, on * 1.6)}}>
			<svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				{xs.map((x, i) => {
					const p = Math.max(0, Math.min(1, lines * 3 - i));
					const x2 = top.x + (x - top.x) * p;
					const y2 = top.y + 40 + (gy - 52 - top.y - 40) * p;
					return <line key={i} x1={top.x} y1={top.y + 40} x2={x2} y2={y2} stroke={withAlpha(color, 0.75)} strokeWidth={4} strokeDasharray="10 9" strokeDashoffset={-t * 1.4} strokeLinecap="round" />;
				})}
			</svg>
			<div style={{position: 'absolute', left: top.x, top: top.y, translate: '-50% -50%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 16, background: 'rgba(8,14,40,0.95)', border: `3px solid ${color}`, boxShadow: `0 0 30px ${withAlpha(color, 0.3)}`}}>
				<P2Icon name="line" size={28} color={color} stroke={2.8} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, letterSpacing: 1, color: COLORS.text, whiteSpace: 'nowrap'}}>BUNDESINITIATIVE</span>
			</div>
			<div style={{position: 'absolute', left: top.x + 16, top: top.y + 78, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 19, letterSpacing: 1, color: withAlpha(color, 0.9), opacity: Math.min(1, lines * 2)}}>unterstützt</div>
			{xs.map((x, i) => {
				const g = Math.max(0, Math.min(1, groups * 3 - i));
				return (
					<div key={i} style={{position: 'absolute', left: x, top: gy, translate: '-50% -50%', opacity: g, scale: String(0.8 + 0.2 * g), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
						<svg width={74} height={46} viewBox="0 0 74 46">
							{[0, 1, 2].map((k) => (
								<g key={k} transform={`translate(${8 + k * 22} 0)`} opacity={k === 1 ? 1 : 0.75}>
									<circle cx={8} cy={10} r={8} fill="none" stroke="#FFFFFF" strokeWidth={3} />
									<path d="M-4 44 Q-4 24 8 24 Q20 24 20 44" fill="none" stroke="#FFFFFF" strokeWidth={3} />
								</g>
							))}
						</svg>
						<div style={{padding: '5px 10px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.7)', background: 'rgba(8,12,34,0.92)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 17, letterSpacing: 0.6, color: COLORS.text, whiteSpace: 'nowrap', textAlign: 'center'}}>
							GRUPPE VOR ORT
							<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 15, letterSpacing: 0, color: withAlpha('#FFFFFF', 0.7)}}>organisiert selbst</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Sanfter Lichtstaub (deterministisch) für Tiefe ohne Unruhe. */
export const Lichtstaub: React.FC<{t: number; n?: number; color?: string; opacity?: number; top?: number; bottom?: number}> = ({t, n = 26, color = '#9EC2F0', opacity = 1, top = 300, bottom = 1500}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
		{new Array(n).fill(0).map((_, i) => {
			const r = (k: number) => {
				const x = Math.sin((i + 1) * 78.233 + k * 12.9898) * 43758.5453;
				return x - Math.floor(x);
			};
			const span = bottom - top;
			const y = bottom - ((r(1) * span + t * (0.25 + r(2) * 0.5)) % span);
			const x = 40 + r(3) * 1000 + Math.sin(t / 50 + r(4) * 6) * 14;
			const a = (0.12 + 0.3 * r(5)) * (0.55 + 0.45 * Math.sin(t / 25 + r(6) * 6));
			return <circle key={i} cx={x} cy={y} r={1.4 + r(7) * 2.8} fill={color} opacity={a * opacity} />;
		})}
	</svg>
);
