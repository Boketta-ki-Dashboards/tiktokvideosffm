import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {DatenRaumHintergrund} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Panel} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {STAND} from '../content';
import {RUECKBLICK, STATUS, VERBOT, WEBSITE, ZEITACHSE} from '../data/fakten';
import {S} from './Scenes';

/** Statusübersicht als ein Bild (Export FrankfurtRedNews_GenZ_Silvester_Statusuebersicht_16Dez2026.png) – gleiche Daten wie das Video. */
export const SilInfografik: React.FC = () => {
	const kopf = (icon: P2IconName, text: string, color: string) => (
		<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
			<P2Icon name={icon} size={32} color={color} stroke={2.8} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 1.5, color}}>{text}</span>
		</div>
	);
	const zeile = (a: string, b: string, color = COLORS.text) => (
		<div style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.textMuted, width: 132, flexShrink: 0}}>{a}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.25, color}}>{b}</span>
		</div>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={{x: 0, y: 420, z: -900, pitch: 24, yaw: 0, f: 1200, cy: 1000}} t={0} raster={0.55} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.72) 0%, rgba(4,6,20,0.88) 100%)'}} />
			<div style={{position: 'absolute', left: 64, right: 64, top: 80, display: 'flex', flexDirection: 'column', gap: 20}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={64} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, lineHeight: 1.05, color: COLORS.text}}>GEN Z REGELT AN SILVESTER?</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: S.eis}}>DER AKTUELLE STAND · {STAND.toUpperCase()}</span>
					</div>
				</div>
				<Panel color={S.veranstalter}>
					{kopf('chat', 'WAS BISHER VERÖFFENTLICHT WURDE', S.veranstalter)}
					<div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8}}>
						{ZEITACHSE.map((z) => (
							<div key={z.id}>{zeile(z.datum.slice(0, 6), `${z.kanal}: ${z.aussage}`)}</div>
						))}
					</div>
				</Panel>
				<Panel color={S.offen} style={{borderStyle: 'dashed'}}>
					{kopf('info', 'WEITERHIN OFFEN', S.offen)}
					<div style={{marginTop: 8, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, color: COLORS.text}}>{STATUS.offen.join(' · ')}</div>
					<div style={{marginTop: 6, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, lineHeight: 1.25, color: COLORS.textMuted}}>
						Aktionsseite: „{WEBSITE.datum}“ – das ist keine Absage.
					</div>
				</Panel>
				<Panel color={S.behoerde}>
					{kopf('shield', 'BEHÖRDEN', S.behoerde)}
					<div style={{marginTop: 8, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, lineHeight: 1.2, color: COLORS.text}}>{STATUS.behoerde}</div>
					<div style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, lineHeight: 1.25, color: COLORS.textMuted}}>{STATUS.behoerdeSub} · {STATUS.nichtGleich}</div>
				</Panel>
				<Panel color={S.medien}>
					{kopf('users', 'RÜCKBLICK 12.12.', S.medien)}
					<div style={{marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6}}>
						{zeile('ERWARTET', `${RUECKBLICK.erwartet.text} (${RUECKBLICK.erwartet.urheber}, ${RUECKBLICK.erwartet.teile})`)}
						{zeile(RUECKBLICK.fassungA.urheber, RUECKBLICK.fassungA.text)}
						{zeile(RUECKBLICK.fassungB.urheber, RUECKBLICK.fassungB.text)}
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: S.offen}}>{RUECKBLICK.hinweis}</span>
					</div>
				</Panel>
				<Panel color={S.zone}>
					{kopf('flare', `${VERBOT.unabhaengig}: FEUERWERKSVERBOT`, S.zone)}
					<div style={{marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6}}>
						{zeile('WO', `${VERBOT.bereiche[0]}; ${VERBOT.bereiche[1]} (inkl. ${VERBOT.bereiche[2]})`)}
						{zeile('WANN', `${VERBOT.vonDatum} ${VERBOT.von} bis ${VERBOT.bisDatum} ${VERBOT.bis} Uhr (${VERBOT.stunden} Stunden)`)}
						{zeile('WAS', `Kategorie ${VERBOT.kategorie} (${VERBOT.beispiele.join(', ')}) – Verwenden und offenes Bereithalten verboten`)}
						{zeile('SEIT', `Allgemeinverfügung vom ${VERBOT.festgelegt} · maßgeblich: amtliche Karte der Stadt`)}
					</div>
				</Panel>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, color: COLORS.textMuted}}>Quellen: Instagram, Frankfurter Info, t-online, hessenschau, dpa, Stadt Frankfurt</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
