import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {STAND} from '../content';
import {DFF, GELAEUT, KALENDER, MARKT, TIPPS, UEBERSICHT, WINTERLICHTER} from '../data/fakten';
import {MiniMotiv, W} from '../visuals/Winter';

/**
 * Kalenderübersicht als ein Bild (Export FrankfurtRedNews_Winterkalender_17Dez2026_KALENDERUEBERSICHT.png) – gleiche Daten wie das Video.
 * Der Adventskalender erhält sein eigenes Enddatum (24.12.), getrennt vom Marktende (22.12.).
 */
export const WinterInfografik: React.FC = () => {
	const zeile = (a: string, b: string, color: string = COLORS.text) => (
		<div style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: COLORS.textMuted, width: 150, flexShrink: 0}}>{a}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.25, color}}>{b}</span>
		</div>
	);
	const blatt = (i: number, icon: P2IconName, inhalt: React.ReactNode, quelle: string) => {
		const k = TIPPS[i];
		return (
			<div key={k.id} style={{display: 'flex', gap: 18, padding: '16px 18px', borderRadius: 24, background: 'rgba(8,12,32,0.92)', border: `3px solid ${k.farbe}`, boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 24px ${withAlpha(k.farbe, 0.16)}`}}>
				<div style={{width: 168, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
					<div style={{width: 168, borderRadius: 16, overflow: 'hidden', background: '#0A1030', border: `2px solid ${withAlpha(k.farbe, 0.6)}`}}>
						<div style={{height: 34, background: k.farbe, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, letterSpacing: 2, color: '#0A0E24'}}>DEZEMBER</div>
						<div style={{padding: '6px 0 4px', textAlign: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text}}>{k.datum}</div>
						<div style={{width: 168, height: 100}}>
							<MiniMotiv kind={k.id} t={i * 20} color={k.farbe} />
						</div>
					</div>
				</div>
				<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 6}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<P2Icon name={icon} size={30} color={k.farbe} stroke={2.8} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: k.farbe}}>{k.titel.toUpperCase()}</span>
					</div>
					{inhalt}
					<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>Quelle: {quelle}</span>
				</div>
			</div>
		);
	};
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={{...MAIN_CAMS.weit, y: 110, pitch: 4}} t={0} markt={1} nebel={0.6} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.8) 0%, rgba(4,6,20,0.9) 100%)'}} />
			<div style={{position: 'absolute', left: 64, right: 64, top: 70, bottom: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={64} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: W.gold}}>{UEBERSICHT.titel}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 28, color: W.eis}}>4 TIPPS BIS JAHRESENDE</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{STAND}</span>
					</div>
				</div>
				{blatt(
					0,
					'pin',
					<>
						{zeile('MARKT', `${MARKT.name}: ${MARKT.zeitraum} (bis ${MARKT.wochentag.charAt(0) + MARKT.wochentag.slice(1).toLowerCase()}, 22.12.) · Mo–Sa 10–21, So 11–21 Uhr`)}
						{zeile('EXTRA', `Adventskalender am Historischen Museum (Mainseite): Türchen stündlich ${KALENDER.zeiten[0]}–${KALENDER.zeiten[KALENDER.zeiten.length - 1]} Uhr, ${KALENDER.laufzeit}`, W.goldHell)}
					</>,
					`${MARKT.quelle}; ${KALENDER.quelle}`,
				)}
				{blatt(
					1,
					'clock',
					<>
						{zeile('WANN', `${GELAEUT.tag.charAt(0) + GELAEUT.tag.slice(1).toLowerCase()}, 24.12., ${GELAEUT.von}–${GELAEUT.bis} Uhr`)}
						{zeile('WAS', `${GELAEUT.glocken} Glocken aus ${GELAEUT.kirchen} Innenstadtkirchen · Auftakt ${GELAEUT.auftakt.glocke} (${GELAEUT.auftakt.kirche}), Abschluss ${GELAEUT.finale.glocke} (${GELAEUT.finale.kirche})`)}
						{zeile('HÖRORTE', `zum Beispiel ${GELAEUT.hoerorte[0]} oder ${GELAEUT.hoerorte[1]}`)}
					</>,
					`${GELAEUT.quelleProgramm}; ${GELAEUT.quelleStadt}`,
				)}
				{blatt(
					2,
					'info',
					<>
						{zeile('WANN', `${DFF.feiertage} (25./26.12.), ${DFF.zeit.replace(' UHR', ' Uhr')}`)}
						{zeile('WAS', `Ausstellungen im DFF – ${DFF.lang}, ${DFF.ort} · ${DFF.geschlossen}`)}
					</>,
					DFF.quelle,
				)}
				{blatt(
					3,
					'check',
					<>
						{zeile('TIPP', `27.–30.12. (unser Besuchsvorschlag) · ${WINTERLICHTER.saisonKurz}`)}
						{zeile('ZEITEN', `Lichter 17–21 Uhr · Einlass ab 16 Uhr, letzter Einlass 20 Uhr · ${WINTERLICHTER.tickets}`)}
						{zeile('ZU', '24. & 31.12. geschlossen', W.goldHell)}
					</>,
					WINTERLICHTER.quelle,
				)}
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>Angaben der Veranstalter · ohne Gewähr · keine Preise</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
