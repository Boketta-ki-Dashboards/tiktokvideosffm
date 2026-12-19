import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {DatenRaumHintergrund} from '../../../formats/frankfurt-erklaert/visuals/DatenRaum';
import {EntwurfTafel, Kennzeichnung} from '../../../formats/frankfurt-erklaert/visuals/EntwurfTafel';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {STAND} from '../content';
import {AUSWAHL, ENTSCHEIDUNG, GROESSE_FARBE, SCHEINE, ZEITPLAN, ZWANZIGER} from '../data/fakten';
import {Panel, Z} from './Kit';

/** Überblick als ein Bild (Export FrankfurtRedNews_Neuer_20EuroSchein_Ueberblick_15Dez2026.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const SchInfografik: React.FC = () => {
	const zeile = (icon: P2IconName, kopf: string, text: string, color: string = Z.gold) => (
		<div style={{display: 'flex', gap: 14, alignItems: 'flex-start'}}>
			<P2Icon name={icon} size={34} color={color} stroke={2.8} />
			<div style={{display: 'flex', flexDirection: 'column'}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 1, color}}>{kopf}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, lineHeight: 1.25, color: COLORS.text}}>{text}</span>
			</div>
		</div>
	);
	const m = 0.15;
	return (
		<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
			<DatenRaumHintergrund camera={{x: 0, y: 420, z: -900, pitch: 24, yaw: 0, f: 1200, cy: 1000}} t={0} raster={0.55} />
			<AbsoluteFill style={{background: 'linear-gradient(rgba(4,6,20,0.72) 0%, rgba(4,6,20,0.86) 100%)'}} />
			<div style={{position: 'absolute', left: 70, right: 70, top: 80, display: 'flex', flexDirection: 'column', gap: 22}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
					<BrandLogo size={70} />
					<div style={{display: 'flex', flexDirection: 'column'}}>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44, lineHeight: 1.02, color: COLORS.text}}>FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN</span>
						<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: COLORS.textMuted}}>{STAND} · {handleWithAt('news')}</span>
					</div>
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', gap: 20}}>
					{[
						{src: ZWANZIGER.vorne, t: 'VORDERSEITE · DREI BIENENFRESSER'},
						{src: ZWANZIGER.hinten, t: 'RÜCKSEITE · EZB-HOCHHAUS, OSTEND'},
					].map((s) => (
						<div key={s.t} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 21, color: Z.gold, whiteSpace: 'nowrap'}}>{s.t}</span>
							<div style={{position: 'relative', width: 455, height: 455 / ZWANZIGER.ratio}}>
								<EntwurfTafel src={s.src} width={455} ratio={ZWANZIGER.ratio} label={null} glow={0.4} glowColor={Z.gold} style={{left: 0, top: 0}} />
							</div>
						</div>
					))}
				</div>
				<div style={{display: 'flex', justifyContent: 'center', marginTop: 4}}>
					<Kennzeichnung text="GESTALTUNGSENTWURF · QUELLE: EZB" size={21} hinweis="AUSGEWÄHLTER ENTWURF – NOCH KEIN FERTIGER SCHEIN" hinweisColor={Z.goldHell} />
				</div>
				<Panel color={Z.gold} style={{display: 'flex', flexDirection: 'column', gap: 16}}>
					{zeile('gavel', `ENTSCHEIDUNG · ${ENTSCHEIDUNG.wochentag.toUpperCase()}, ${ENTSCHEIDUNG.datum}`, `Der Rat der EZB wählt Entwurf ${ENTSCHEIDUNG.entwurf}: „${ENTSCHEIDUNG.thema}“`)}
					{zeile('users', 'AUSWAHL', `${AUSWAHL.vorschlaege} Vorschläge aus einem EU-weiten Wettbewerb · fast 10 Millionen Antworten in der Online-Umfrage + Befragung von ${AUSWAHL.repraesentativ.toLocaleString('de-DE')} Menschen – keine Abstimmung`, Z.cyan)}
					{zeile('doc', 'GESTALTUNG', `${ENTSCHEIDUNG.atelier}, Regensburg · Grundlage: analoge Aquarelle (laut Atelier)`, Z.blau)}
					{zeile('clock', 'ZEITPLAN', `Erste neue Scheine ${ZEITPLAN.ersteScheine} · kein Datum für den 20-Euro-Schein genannt`, Z.offen)}
					{zeile('check', 'BISHERIGES GELD', 'Bisherige Euro-Scheine behalten ihren Wert und bleiben neben der neuen Serie im Umlauf (laut EZB)', Z.ok)}
				</Panel>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, color: COLORS.text}}>ALLE SECHS RÜCKSEITEN · {GROESSE_FARBE.text} ({GROESSE_FARBE.urheber})</span>
				<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', rowGap: 14}}>
					{SCHEINE.map((s) => (
						<div key={s.wert} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 300}}>
							<div style={{position: 'relative', width: s.breite * m, height: (s.breite * m) / s.ratio}}>
								<EntwurfTafel src={s.bild} width={s.breite * m} ratio={s.ratio} label={null} glow={s.wert === 20 ? 0.8 : 0.1} glowColor={s.wert === 20 ? Z.gold : Z.blau} style={{left: 0, top: 0}} />
							</div>
							<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, color: s.wert === 20 ? Z.gold : COLORS.text}}>{s.wert} €</span>
							<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 17, lineHeight: 1.15, textAlign: 'center', color: s.wert === 20 ? Z.gold : COLORS.textMuted}}>{s.gebaeude}</span>
						</div>
					))}
				</div>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 20, lineHeight: 1.3, color: COLORS.textMuted}}>
					Quellen: EZB, Pressemitteilung vom 14.12.2026 · EZB, Fragen und Antworten zur Neugestaltung (Fragen 9 und 10) · hessenschau, 14.12.2026, 19:52 Uhr · Deutsche Bundesbank, 14.12.2026. Abbildungen: Gestaltungsentwürfe, Quelle: EZB – unverändert, nur verkleinert.
				</span>
			</div>
		</AbsoluteFill>
	);
};
