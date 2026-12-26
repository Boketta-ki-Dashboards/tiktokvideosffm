import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {FARBE, PROJEKT, QUELLEN, SCHLUSS, SCHULEN, STAND, STATUS, UEBERSICHT_SCHRITTE} from '../data/fakten';

/**
 * Projektübersicht als ein Bild (Export FrankfurtRedNews_SchuelerSmartCity_21Dez2026_PROJEKTUEBERSICHT.png) – gleiche Daten wie das Video.
 * „VOM KLASSENZIMMER ZUR STADTENTWICKLUNG“: sechs Schritte mit Status (GEPLANT · OFFEN), Zeitplan, Schulen (3 benannt + Gesamtschule offen),
 * Schluss „MITREDEN ≠ ENTSCHEIDEN“. Kein grüner Haken für eine Umsetzung, keine Logos, keine Schülerinnen/Schüler.
 */
const ICONS: P2IconName[] = ['plus', 'line', 'pin', 'clock', 'users', 'info'];

export const SmartProjektuebersicht: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
		<MainWelt camera={{...MAIN_CAMS.weit, y: 110, pitch: 4}} t={0} markt={0} nebel={0.6} />
		<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 30% at 20% 30%, ${withAlpha(FARBE.daten, 0.14)} 0%, transparent 70%), radial-gradient(ellipse 60% 30% at 80% 70%, ${withAlpha(FARBE.stadt, 0.16)} 0%, transparent 70%), linear-gradient(rgba(4,6,20,0.84) 0%, rgba(4,6,20,0.93) 100%)`}} />
		<div style={{position: 'absolute', left: 64, right: 64, top: 70, bottom: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
				<BrandLogo size={70} />
				<div style={{display: 'flex', flexDirection: 'column'}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1.04, color: COLORS.text}}>VOM KLASSENZIMMER</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 46, lineHeight: 1.04, color: FARBE.daten}}>ZUR STADTENTWICKLUNG</span>
					<span style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.textMuted}}>Smart-City-Vorhaben · Stadt Frankfurt + DigitalSchoolStory · {STAND}</span>
				</div>
			</div>
			{/* Zeitplan */}
			<div style={{display: 'flex', gap: 14}}>
				{[
					{k: 'ANGEKÜNDIGT', v: PROJEKT.angekuendigt, c: FARBE.stadt, s: STATUS.angekuendigt},
					{k: 'START', v: PROJEKT.start, c: FARBE.daten, s: STATUS.geplant},
					{k: 'PROJEKTPARTNER', v: 'nennt Februar 2027', c: YELLOW_C, s: 'LINKEDIN'},
				].map((x) => (
					<div key={x.k} style={{flex: 1, padding: '12px 16px', borderRadius: 20, background: 'rgba(8,10,30,0.93)', border: `3px solid ${x.c}`}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1, color: x.c}}>{x.k}</div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: COLORS.text, whiteSpace: 'nowrap'}}>{x.v}</div>
						<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 17, color: withAlpha('#FFFFFF', 0.6)}}>{x.s}</div>
					</div>
				))}
			</div>
			{/* sechs Schritte */}
			<div style={{display: 'flex', flexDirection: 'column', gap: 10, padding: '18px 20px', borderRadius: 26, background: 'rgba(8,10,30,0.9)', border: `2.5px solid ${withAlpha('#FFFFFF', 0.22)}`}}>
				{UEBERSICHT_SCHRITTE.map((s, i) => {
					const offen = s.status === STATUS.offen;
					return (
						<div key={s.label} style={{display: 'flex', alignItems: 'center', gap: 16}}>
							<div style={{width: 58, height: 58, borderRadius: 16, flexShrink: 0, border: `3px ${offen ? 'dashed' : 'solid'} ${s.farbe}`, background: offen ? 'transparent' : withAlpha(s.farbe, 0.22), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<P2Icon name={ICONS[i]} size={34} color={s.farbe} stroke={2.6} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: withAlpha('#FFFFFF', 0.5), width: 30}}>{i + 1}</span>
							<span style={{flex: 1, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 31, color: offen ? s.farbe : COLORS.text}}>{s.label}</span>
							<span style={{padding: '5px 12px', borderRadius: 12, border: `2.5px ${offen ? 'dashed' : 'solid'} ${s.farbe}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 19, letterSpacing: 1, color: s.farbe}}>{s.status}</span>
						</div>
					);
				})}
			</div>
			{/* Schulen */}
			<div style={{padding: '16px 20px', borderRadius: 24, background: 'rgba(8,10,30,0.93)', border: `3px solid ${YELLOW_C}`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8}}>
					<P2Icon name="school" size={30} color={YELLOW_C} stroke={2.8} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: YELLOW_C}}>4 SCHULEN VORGESEHEN · 3 BENANNT</span>
				</div>
				{SCHULEN.map((s) => (
					<div key={s.id} style={{display: 'flex', gap: 14, alignItems: 'baseline', padding: '3px 0'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 25, color: s.pin === 'keiner' ? FARBE.offen : COLORS.text, width: 330, flexShrink: 0}}>{s.name}</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: s.pin === 'keiner' ? FARBE.offen : withAlpha('#FFFFFF', 0.75)}}>{s.pin === 'keiner' ? s.hinweis : s.pin === 'stammsitz' ? `${s.art} · ${s.hinweis?.toLowerCase()}` : `${s.art} · ${s.viertel}`}</span>
					</div>
				))}
			</div>
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<div style={{padding: '12px 26px', borderRadius: 18, border: '4px solid #FFFFFF', background: 'rgba(8,12,34,0.95)', textAlign: 'center'}}>
					<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: COLORS.text}}>{SCHLUSS.kern}</div>
					<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 23, letterSpacing: 1, color: COLORS.textMuted}}>IDEEN SOLLEN DISKUTIERT WERDEN · {SCHLUSS.offen}</div>
				</div>
			</div>
			<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
				<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 18, color: withAlpha('#FFFFFF', 0.58)}}>Quellen: {QUELLEN.dss} · {QUELLEN.linkedin} · {QUELLEN.stadt} · {QUELLEN.sbo}</span>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>Angekündigtes Vorhaben · keine Ergebnisse, keine Beschlüsse</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
				</div>
			</div>
		</div>
	</AbsoluteFill>
);

const YELLOW_C = FARBE.idee;
