import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {STAND} from '../content';
import {FARBE, QUELLEN, SAMSTAG, SONNTAG} from '../data/fakten';
import {MiniWeekend, type WeekendMotiv} from '../visuals/Weekend';

/**
 * Wochenendübersicht als ein Bild (Export FrankfurtRedNews_Wochenendtipps_19bis20Dez2026_UEBERSICHT.png) – gleiche Daten wie das Video.
 * Preise nur mit Kategorie und „laut Preisliste“; keine Aussage über verfügbare Plätze; Eintritt frei ≠ Platzgarantie.
 */
export const WeekendInfografik: React.FC = () => {
	const F = FARBE;
	const zeile = (a: string, b: string, color: string = COLORS.text) => (
		<div style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: COLORS.textMuted, width: 128, flexShrink: 0}}>{a}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.25, color}}>{b}</span>
		</div>
	);
	const block = (tag: string, datum: string, titel: string, motiv: WeekendMotiv, color: string, icon: P2IconName, inhalt: React.ReactNode, quelle: string) => (
		<div style={{display: 'flex', flexDirection: 'column', gap: 10, padding: '18px 20px', borderRadius: 26, background: 'rgba(8,10,30,0.93)', border: `3px solid ${color}`, boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 26px ${withAlpha(color, 0.18)}`}}>
			<div style={{display: 'flex', gap: 18, alignItems: 'center'}}>
				<div style={{width: 240, flexShrink: 0, borderRadius: 16, overflow: 'hidden', border: `2px solid ${withAlpha(color, 0.7)}`}}>
					<div style={{height: 40, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1, color: '#0A0E24'}}>
						{`${tag} · ${datum}`}
					</div>
					<div style={{width: 240, height: 128, background: '#0B0F2E'}}>
						<MiniWeekend kind={motiv} t={20} />
					</div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<P2Icon name={icon} size={30} color={color} stroke={2.8} />
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 32, lineHeight: 1.05, color}}>{titel}</span>
					</div>
				</div>
			</div>
			{inhalt}
			<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>Quelle: {quelle}</span>
		</div>
	);
	const ober = SAMSTAG.preise[0];
	const unter = SAMSTAG.preise[1];
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={{...MAIN_CAMS.weit, y: 110, pitch: 4}} t={0} markt={0} nebel={0.6} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 30% at 20% 35%, ${withAlpha(F.gold, 0.16)} 0%, transparent 70%), radial-gradient(ellipse 60% 30% at 80% 75%, ${withAlpha(F.violett, 0.2)} 0%, transparent 70%), linear-gradient(rgba(4,6,20,0.8) 0%, rgba(4,6,20,0.9) 100%)`}} />
			<div style={{position: 'absolute', left: 64, right: 64, top: 70, bottom: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={64} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: F.gold}}>FRANKFURT WEEKEND</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: F.cyan}}>19.–20.12.2026 · 2 ABENDTIPPS</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: COLORS.textMuted}}>{STAND}</span>
					</div>
				</div>
				{block(
					SAMSTAG.tag,
					SAMSTAG.datum,
					SAMSTAG.nameGross,
					'stadion',
					F.gold,
					'megaphone',
					<>
						{zeile('WO', `${SAMSTAG.ort}, ${SAMSTAG.adresse}`)}
						{zeile('ZEITEN', `Einlass ${SAMSTAG.einlass} Uhr · Beginn ${SAMSTAG.beginn} Uhr · Ende ${SAMSTAG.ende}`)}
						{zeile('PROGRAMM', `Alec & Sascha von The BossHoss, StreetLIVE family, The Grand Jam (rund ${SAMSTAG.musiker} Musikerinnen und Musiker)`)}
						{zeile('PREISE', `laut Preisliste: ${ober.rang} (${ober.kat}) ${ober.vollzahler} Erwachsene · ${ober.jugend} Jugendliche ${SAMSTAG.jugendAlter} · ${unter.rang} (${unter.kat}) ${unter.vollzahler} · Kinder ${SAMSTAG.kindAlter} ${ober.kind}`, F.goldHell)}
						{zeile('HINWEISE', `${SAMSTAG.verfuegbarkeit} · ${SAMSTAG.kombi} ${SAMSTAG.kombiRegel}, ${SAMSTAG.kombiHinweis.charAt(0).toLowerCase()}${SAMSTAG.kombiHinweis.slice(1)} · ${SAMSTAG.taschen} · ${SAMSTAG.liederbuch}`)}
					</>,
					`${QUELLEN.stadion}; ${QUELLEN.besucher}`,
				)}
				{block(
					SONNTAG.tag,
					SONNTAG.datum,
					SONNTAG.nameLang.toUpperCase(),
					'buehne',
					F.cyan,
					'users',
					<>
						{zeile('WO', `${SONNTAG.ort}, ${SONNTAG.adresse} (${SONNTAG.gelaende})`)}
						{zeile('ZEITEN', `Einlass & Radio ${SONNTAG.einlass} Uhr · Bühnenshow ${SONNTAG.buehne} Uhr · ${SONNTAG.titel}`)}
						{zeile('PROGRAMM', `${SONNTAG.acts.length} Acts auf ${SONNTAG.buehnen} Bühnen: ${SONNTAG.acts.map((a) => a.name).join(', ')}`)}
						{zeile('EINTRITT', `frei – ${SONNTAG.keineGarantie.charAt(0).toLowerCase()}${SONNTAG.keineGarantie.slice(1)}`, F.cyan)}
						{zeile('RADIO', `${SONNTAG.sender} ${SONNTAG.frequenz} · ${SONNTAG.stream} · ${SONNTAG.sendezeit}`)}
						{zeile('ANREISE', `${SONNTAG.bus} · ${SONNTAG.sbahn}`)}
					</>,
					`${QUELLEN.milchsack}; ${QUELLEN.landungsbruecken}; ${QUELLEN.radiox}`,
				)}
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>Angaben der Veranstalter · ohne Gewähr · Verfügbarkeit nicht garantiert</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
