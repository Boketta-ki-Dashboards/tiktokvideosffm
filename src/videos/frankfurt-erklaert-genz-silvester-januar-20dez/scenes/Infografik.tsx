import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {MAIN_CAMS, MainWelt} from '../../../formats/frankfurt-erklaert/visuals/MainWelt';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {ABSENDER_FARBE as F, BEHOERDE, BUND, DATUM, LOKAL, QUELLEN, SCHLUSS, STAND, WEBSITE} from '../data/fakten';
import {DatumBlatt} from '../visuals/ZweiDaten';

/**
 * Faktencheck als ein Bild (Export FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026_FAKTENCHECK.png) – gleiche Daten wie das Video.
 * Vier Karten: lokaler Eigenaufruf (Bernstein) · Stellungnahme der Bundesinitiative laut RND (Eisblau) · Bundeswebsite 16.01. (Eisblau) ·
 * Behördenstand (Grau, gestrichelt). Keine Haken „findet statt“, kein X, keine Zähler, keine Links.
 */
export const JanuarFaktencheck: React.FC = () => {
	const zeile = (a: string, b: string, color: string = COLORS.text) => (
		<div style={{display: 'flex', gap: 14, alignItems: 'baseline'}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 20, letterSpacing: 0.5, color: COLORS.textMuted, width: 150, flexShrink: 0}}>{a}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, lineHeight: 1.24, color}}>{b}</span>
		</div>
	);
	const karte = (o: {titel: string; sub: string; color: string; icon: P2IconName; links: React.ReactNode; inhalt: React.ReactNode; quelle: string; dashed?: boolean}) => (
		<div style={{display: 'flex', gap: 20, padding: '16px 20px', borderRadius: 24, background: 'rgba(8,10,30,0.93)', border: `3px ${o.dashed ? 'dashed' : 'solid'} ${o.color}`, boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 26px ${withAlpha(o.color, 0.16)}`}}>
			<div style={{width: 150, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{o.links}</div>
			<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 7}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<P2Icon name={o.icon} size={30} color={o.color} stroke={2.8} />
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, lineHeight: 1.05, color: o.color}}>{o.titel}</span>
				</div>
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, letterSpacing: 0.5, color: withAlpha('#FFFFFF', 0.72)}}>{o.sub}</span>
				{o.inhalt}
				<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 18, color: withAlpha('#FFFFFF', 0.58)}}>Quelle: {o.quelle}</span>
			</div>
		</div>
	);
	const symbol = (icon: P2IconName, color: string, text: string) => (
		<div style={{width: 130, height: 130, borderRadius: 26, border: `3px dashed ${color}`, background: withAlpha(color, 0.08), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
			<P2Icon name={icon} size={52} color={color} stroke={2.6} />
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 17, letterSpacing: 1, color}}>{text}</span>
		</div>
	);
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<MainWelt camera={{...MAIN_CAMS.weit, y: 110, pitch: 4}} t={0} markt={0} nebel={0.6} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% 30% at 20% 30%, ${withAlpha(F.lokal, 0.14)} 0%, transparent 70%), radial-gradient(ellipse 60% 30% at 80% 62%, ${withAlpha(F.bund, 0.16)} 0%, transparent 70%), linear-gradient(rgba(4,6,20,0.82) 0%, rgba(4,6,20,0.92) 100%)`}} />
			<div style={{position: 'absolute', left: 64, right: 64, top: 64, bottom: 64, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={70} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, lineHeight: 1.04, color: COLORS.text}}>FRANKFURT: ZWEI AUFRUFE</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, lineHeight: 1.04, color: F.bund}}>IM FAKTENCHECK</span>
						<span style={{marginTop: 4, fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>Gen Z · 31.12.2026 und 16.01.2027 · {STAND}</span>
					</div>
				</div>
				{karte({
					titel: 'LOKALER EIGENAUFRUF',
					sub: `TERMINKALENDER ${LOKAL.plattform.toUpperCase()} · „${LOKAL.titel}“`,
					color: F.lokal,
					icon: 'doc',
					links: <DatumBlatt tag={DATUM.silvester.tag} monat={DATUM.silvester.monat} jahr={DATUM.silvester.jahr} color={F.lokal} w={130} rotY={10} rotX={6} glow={0.3} ringeKlein />,
					inhalt: (
						<>
							{zeile('AUTOR', LOKAL.autor)}
							{zeile('ANGABEN', `${LOKAL.datum}, ganztägig · Ort: „${LOKAL.ort}“`)}
							{zeile('FEHLT', 'Treffpunkt und Uhrzeit', F.lokal)}
							{zeile('EINORDNUNG', 'Eintrag = Eigenangabe des Absenders – keine Bestätigung, dass die Aktion stattfindet')}
						</>
					),
					quelle: `${LOKAL.plattform}, Abruf ${LOKAL.abruf} (Seite: veröffentlicht ${LOKAL.veroeffentlicht}, zuletzt geändert ${LOKAL.geaendert})`,
				})}
				{karte({
					titel: 'BUNDESINITIATIVE ZU SILVESTER',
					sub: BUND.unterzeile.toUpperCase(),
					color: F.bund,
					icon: 'line',
					links: symbol('line', F.bund, 'LAUT RND'),
					inhalt: (
						<>
							{zeile('AUSSAGE', 'macht an Silvester selbst nicht mit')}
							{zeile('GRUND', `${BUND.grund} – laut Initiative`)}
							{zeile('EINORDNUNG', 'ihre Entscheidung ≠ Absage des Frankfurter Aufrufs', F.bund)}
							{zeile('WEBSITE', 'Demos vor Ort organisieren Menschen und Gruppen selbst – „für Inhalt und Organisation vor Ort sind wir nicht zuständig“')}
						</>
					),
					quelle: `${BUND.mediumLang}, 16.12.2026 (Artikel für uns nicht abrufbar, Überschrift und Vorspann belegt) · ${QUELLEN.faq}`,
				})}
				{karte({
					titel: 'BUNDESWEBSITE: 16. JANUAR',
					sub: 'BUNDESWEITE ANKÜNDIGUNG · NEU SEIT UNSEREM CHECK AM 16.12.',
					color: F.bund,
					icon: 'clock',
					links: <DatumBlatt tag={DATUM.januar.tag} monat={DATUM.januar.monat} jahr={DATUM.januar.jahr} color={F.bund} w={130} rotY={-10} rotX={6} glow={0.3} ringeKlein />,
					inhalt: (
						<>
							{zeile('DATUM', `${WEBSITE.aktionstag} (früher: ${WEBSITE.frueher})`)}
							{zeile('FRANKFURT', `${WEBSITE.stadt} gelistet · ${WEBSITE.standort} · ${WEBSITE.uhrzeit}`)}
							{zeile('EINORDNUNG', 'Ankündigung der Initiative – Ort und Uhrzeit offen', F.bund)}
						</>
					),
					quelle: `${WEBSITE.name}, Abruf ${WEBSITE.abruf}`,
				})}
				{karte({
					titel: 'ÖFFENTLICHER BEHÖRDENSTAND',
					sub: 'STADT · POLIZEI · GEZIELTE PRÜFUNG AM 20.12.2026',
					color: F.behoerde,
					icon: 'info',
					dashed: true,
					links: symbol('info', F.behoerde, 'OFFEN'),
					inhalt: (
						<>
							{zeile('ERGEBNIS', 'keine öffentliche Bestätigung für beide Termine gefunden')}
							{zeile('POLIZEI', 'Presseportal bis Meldung 1575 (20.12., 10:28 Uhr): keine Meldung dazu')}
							{zeile('STADT', 'Seiten beim Abruf gesperrt (HTTP 403) – nicht umgangen')}
							{zeile('WICHTIG', BEHOERDE.nichtGleich.toLowerCase(), F.behoerde)}
						</>
					),
					quelle: BEHOERDE.quelle,
				})}
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<div style={{padding: '12px 26px', borderRadius: 18, border: '4px solid #FFFFFF', background: 'rgba(8,12,34,0.95)', textAlign: 'center'}}>
						<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 38, color: COLORS.text}}>{SCHLUSS.kern}</div>
						<div style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, letterSpacing: 1, color: COLORS.textMuted}}>{SCHLUSS.offen}</div>
					</div>
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
					<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: COLORS.textMuted}}>Nachbildungen, keine Bildschirmaufnahmen · keine Rechtsberatung · keine Teilnahmeaufforderung</span>
					<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 24, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
				</div>
			</div>
		</AbsoluteFill>
	);
};
