import React from 'react';
import {interpolate} from 'remotion';
import {clamp, EASE_IN_OUT, EASE_OUT} from '../../../lib/animation';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon} from '../../../videos/frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {LEGAL_STATUS, type LegalStatus} from './legal-tracks';

/**
 * Räumliche Meilenstein-Chronik (ab #30, wiederverwendbar): Kalenderblöcke mit extrudierter Tiefe auf einer leuchtenden Schiene,
 * Kamera fährt per `focus` (Index, auch Zwischenwerte) seitlich an die Karten heran. Abstände sind GLEICH = Reihenfolge, nicht
 * Zeitdauer → im Bild immer „MEILENSTEINE – NICHT MASSSTABSGETREU“ (macht die Komponente selbst).
 *
 * Karten unterscheiden Ereignis · Veröffentlichung · Bericht (`kind`, eigenes Symbol + Beschriftung) und tragen einen Status
 * (`LegalStatus`, Text + Farbe). `flip` 0–1 blättert das Deckblatt weg (Kalenderblättern) und zeigt das Datum.
 * Keine amtlichen Stempel, keine Unterschriften, keine Originaldokumente.
 */

export type ChronikKind = 'ereignis' | 'veroeffentlichung' | 'bericht';
export type ChronikItem = {tag: number; monat: string; jahr?: string; titel: string; sub: string; kind: ChronikKind; status: LegalStatus; klein?: boolean; symbol?: 'reise' | 'presse' | 'zeitung' | 'stadt'};
export type ChronikGap = {from: number; to: number; label: string; on: number};

export const CHRONIK_KIND_LABEL: Record<ChronikKind, string> = {ereignis: 'EREIGNIS', veroeffentlichung: 'VERÖFFENTLICHUNG', bericht: 'BERICHT'};

/** Abstand der Karten (px bei Zoom 1) – für Layout-Tests. */
export const CHRONIK_SPACING = 380;
export const CHRONIK_CARD = {w: 300, h: 330} as const;

/** Kleines, neutrales Symbol je Karte: Reisedokument (ohne Flagge/Wappen), Pressemitteilung, Zeitung, Stadt. */
const Symbol: React.FC<{kind: NonNullable<ChronikItem['symbol']>; color: string; size?: number}> = ({kind, color, size = 64}) => {
	const p = {fill: 'none', stroke: color, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	return (
		<svg width={size} height={size} viewBox="0 0 64 64">
			{kind === 'reise' ? (
				<g {...p}>
					<rect x={14} y={8} width={36} height={48} rx={5} />
					<circle cx={32} cy={28} r={8} />
					<line x1={22} y1={44} x2={42} y2={44} />
					<line x1={26} y1={50} x2={38} y2={50} />
				</g>
			) : kind === 'presse' ? (
				<g {...p}>
					<path d="M16,6 L40,6 L50,16 L50,58 L16,58 Z" />
					<path d="M40,6 L40,16 L50,16" />
					<line x1={22} y1={26} x2={44} y2={26} />
					<line x1={22} y1={34} x2={44} y2={34} />
					<line x1={22} y1={42} x2={38} y2={42} />
				</g>
			) : kind === 'zeitung' ? (
				<g {...p}>
					<rect x={8} y={12} width={42} height={42} rx={3} />
					<path d="M50,22 L56,22 L56,50 A4,4 0 0 1 52,54 L50,54" />
					<rect x={14} y={18} width={30} height={9} />
					<line x1={14} y1={34} x2={28} y2={34} />
					<line x1={14} y1={41} x2={28} y2={41} />
					<line x1={14} y1={48} x2={28} y2={48} />
					<rect x={32} y={33} width={12} height={16} />
				</g>
			) : (
				<g {...p}>
					<path d="M8,56 L8,30 L20,30 L20,56 M20,56 L20,14 L34,14 L34,56 M34,56 L34,24 L46,24 L46,56 M46,56 L46,36 L56,36 L56,56 Z" />
				</g>
			)}
		</svg>
	);
};

const CalendarBlock: React.FC<{item: ChronikItem; flip: number; active: number}> = ({item, flip, active}) => {
	const s = LEGAL_STATUS[item.status];
	const W = CHRONIK_CARD.w;
	const H = CHRONIK_CARD.h;
	const fl = EASE_IN_OUT(Math.max(0, Math.min(1, flip)));
	const accent = s.color;
	return (
		<div style={{position: 'relative', width: W, height: H, transformStyle: 'preserve-3d'}}>
			{/* Tiefe: gestapelte Blätter */}
			{new Array(9).fill(0).map((_, i) => (
				<div key={i} style={{position: 'absolute', inset: 0, borderRadius: 26, background: i === 8 ? '#121A3C' : i % 2 ? '#C3CEDF' : '#D5DEEB', transform: `translateZ(${-(i + 1) * 4}px)`, boxShadow: i === 8 ? '0 40px 70px rgba(0,0,0,0.6)' : undefined}} />
			))}
			{/* Vorderseite mit Datum */}
			<div style={{position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', background: 'linear-gradient(160deg, #F6F9FF 0%, #DCE6F3 100%)', boxShadow: `inset 0 0 0 3px rgba(255,255,255,0.85), 0 0 ${30 * active}px ${withAlpha(accent, 0.5 * active)}`}}>
				<div style={{height: 78, background: `linear-gradient(90deg, #2C3B6E, #3B4D88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 6, color: '#FFFFFF'}}>{item.monat}</span>
					{[0, 1, 2].map((i) => (
						<div key={i} style={{position: 'absolute', top: -16, left: 60 + i * 80, width: 18, height: 36, borderRadius: 9, background: '#0B1530', boxShadow: '0 0 0 4px #C9D6E2'}} />
					))}
				</div>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 2}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 168, lineHeight: 1, letterSpacing: -6, color: '#0B1530', textShadow: '0 3px 0 #B9C6DA, 0 6px 0 #A7B6CE, 0 10px 18px rgba(0,0,0,0.25)'}}>{item.tag}</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: '#3A4D78', marginTop: 4}}>{item.jahr ?? '2026'}</span>
				</div>
			</div>
			{/* Deckblatt, das weggeblättert wird (Kalenderblättern) */}
			{fl < 1 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: H, borderRadius: 26, background: 'linear-gradient(160deg, #E9EFF8 0%, #CBD6E6 100%)', transformOrigin: '50% 0%', transform: `rotateX(${fl * 110}deg) translateZ(2px)`, opacity: fl > 0.85 ? 1 - (fl - 0.85) / 0.15 : 1, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 120, color: withAlpha('#0B1530', 0.18)}}>?</span>
				</div>
			) : null}
		</div>
	);
};

export type Chronik3DProps = {
	items: ChronikItem[];
	/** 0–1 Erscheinen je Karte. */
	on: number[];
	/** 0–1 Kalenderblättern je Karte (Datum sichtbar ab ≈ 0,5). */
	flip: number[];
	/** Kamera: Index der Karte in Bildmitte (Zwischenwerte = Fahrt). */
	focus: number;
	/** Hervorhebung je Karte (0–1). */
	active?: number[];
	gaps?: ChronikGap[];
	/** Oberkante der Karten (px). */
	top?: number;
	/** Bildzeit. */
	t?: number;
	/** 0–1 Zusatz-Zoom (Heranfahren an die fokussierte Karte). */
	zoom?: number;
};

export const Chronik3D: React.FC<Chronik3DProps> = ({items, on, flip, focus, active = [], gaps = [], top = 520, t = 0, zoom = 0}) => {
	const S = CHRONIK_SPACING;
	const W = CHRONIK_CARD.w;
	const offset = 540 - focus * S;
	const yaw = interpolate(focus, [0, items.length - 1], [10, -10], clamp);
	const z = 1 + 0.12 * zoom;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', perspective: 1500, perspectiveOrigin: `540px ${top + 200}px`}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformStyle: 'preserve-3d', transformOrigin: `540px ${top + 200}px`, transform: `scale(${z}) rotateX(8deg) rotateY(${yaw + Math.sin(t / 60) * 1.5}deg)`}}>
				{/* Schiene am Boden */}
				<div style={{position: 'absolute', left: offset - 400, width: (items.length - 1) * S + 800, top: top + CHRONIK_CARD.h + 70, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${withAlpha('#8FB6EA', 0)}, ${withAlpha('#8FB6EA', 0.7)} 15%, ${withAlpha('#8FB6EA', 0.7)} 85%, ${withAlpha('#8FB6EA', 0)})`, boxShadow: `0 0 24px ${withAlpha('#8FB6EA', 0.5)}`}} />
				{items.map((it, i) => {
					const o = Math.max(0, Math.min(1, on[i] ?? 0));
					const x = offset + i * S;
					const sc = it.klein ? 0.62 : 1;
					const a = active[i] ?? 0;
					const st = LEGAL_STATUS[it.status];
					const ft = interpolate(flip[i] ?? 0, [0.4, 0.8], [0, 1], clamp);
					return (
						<div key={i} style={{position: 'absolute', left: x - W / 2, top, width: W, opacity: Math.min(1, o * 1.5) * (it.klein ? 0.75 : 1), transformStyle: 'preserve-3d', transform: `translateY(${(1 - EASE_OUT(o)) * 80 + (it.klein ? CHRONIK_CARD.h * 0.38 : 0)}px) translateZ(${a * 50}px) scale(${sc})`, transformOrigin: '50% 100%'}}>
							<CalendarBlock item={it} flip={flip[i] ?? 0} active={a} />
							{/* Fußpunkt auf der Schiene */}
							<div style={{position: 'absolute', left: W / 2 - 14, top: CHRONIK_CARD.h + 56 - (it.klein ? CHRONIK_CARD.h * 0.38 : 0) / sc, width: 28, height: 28, borderRadius: 14, background: a > 0.3 ? st.color : '#1A2550', border: `4px solid ${st.color}`, boxShadow: `0 0 ${10 + 20 * a}px ${withAlpha(st.color, 0.6)}`}} />
							{/* Beschriftung */}
							<div style={{position: 'absolute', left: -50, right: -50, top: CHRONIK_CARD.h + 102 - (it.klein ? CHRONIK_CARD.h * 0.38 : 0) / sc, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: ft}}>
								<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: withAlpha('#FFFFFF', 0.65)}}>{CHRONIK_KIND_LABEL[it.kind]}</span>
								<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: it.klein ? 34 : 34, lineHeight: 1.08, color: COLORS.text, textAlign: 'center', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{it.titel}</span>
								<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
									{it.symbol ? <Symbol kind={it.symbol} color={st.color} size={40} /> : null}
									<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 24, color: withAlpha('#FFFFFF', 0.85), textAlign: 'center'}}>{it.sub}</span>
								</div>
							</div>
						</div>
					);
				})}
				{gaps.map((g, k) => {
					const x0 = offset + g.from * S;
					const x1 = offset + g.to * S;
					const o = Math.max(0, Math.min(1, g.on));
					return (
						<div key={k} style={{position: 'absolute', left: x0 + 18, width: Math.max(0, (x1 - x0 - 36) * EASE_OUT(o)), top: top + CHRONIK_CARD.h + 70 + 3 - 34, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, o * 2), overflow: 'visible', transform: 'translateZ(30px)'}}>
							<div style={{position: 'absolute', left: 0, right: 0, top: 33, height: 3, background: `repeating-linear-gradient(90deg, ${withAlpha('#E8B65A', 0.9)} 0 10px, transparent 10px 18px)`}} />
							<span style={{position: 'relative', padding: '6px 12px', borderRadius: 14, background: 'rgba(30,20,6,0.96)', border: `2.5px solid ${withAlpha('#E8B65A', 0.9)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: '#E8B65A', whiteSpace: 'nowrap', scale: String(0.7 + 0.3 * EASE_OUT(o))}}>{g.label}</span>
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 64, top: top + CHRONIK_CARD.h + 290, display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px', borderRadius: 8, background: 'rgba(6,12,28,0.82)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.3)}`}}>
				<P2Icon name="clock" size={20} color={withAlpha('#FFFFFF', 0.8)} />
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: withAlpha('#FFFFFF', 0.82), whiteSpace: 'nowrap'}}>MEILENSTEINE – NICHT MASSSTABSGETREU</span>
			</div>
		</div>
	);
};
