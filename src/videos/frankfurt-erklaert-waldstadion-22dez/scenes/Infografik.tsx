import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {YELLOW} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {BAUPHASE, DIFFERENZ, FARBE, KAPAZITAET, PLAN_HINWEIS, PROZENT, QUELLEN, RANG3, SCHLUSS, STAND, ZIEL, zahl} from '../data/fakten';
import {arenaCam, WaldDefs, WaldWelt} from '../visuals/WaldWelt';
import {Balken, BALKEN_W, Karte, Skala, T, ZielBalken} from './Teile';

/**
 * Stadionübersicht als ein Bild (Export FrankfurtRedNews_Waldstadion_22Dez2026_STADIONUEBERSICHT.png) – gleiche Daten wie das Video.
 * Oben das Stadion vor der Skyline (gestrichelte Kontur = mögliche Größe), Kapazität auf einer Skala, darunter sechs Fakten mit Urheber.
 */
const Fakt: React.FC<{kopf: string; wert: string; text: string; farbe: string; dashed?: boolean; size?: number}> = ({kopf, wert, text, farbe, dashed, size = 44}) => (
	<Karte farbe={farbe} dashed={dashed} style={{flex: 1, padding: '14px 18px 16px'}}>
		<T size={22} color={farbe} ls={1.6}>{kopf}</T>
		<T size={size} style={{marginTop: 4}}>{wert}</T>
		<T size={22} body w={700} color={withAlpha('#FFFFFF', 0.86)} style={{marginTop: 6, whiteSpace: 'normal', lineHeight: 1.2}}>{text}</T>
	</Karte>
);

export const WaldStadionuebersicht: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
		<WaldDefs />
		<WaldWelt cam={arenaCam(-6, 1120, 250, {f: 2650, cy: 520, ty: 34})} t={40} arena={{kontur: 1}} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.88) 0%, rgba(4,7,22,0.7) 10%, rgba(4,7,22,0.12) 16%, rgba(4,7,22,0) 32%, rgba(4,7,22,0.86) 40%, rgba(4,7,22,0.95) 100%)'}} />
		<div style={{position: 'absolute', left: 64, right: 64, top: 64, display: 'flex', alignItems: 'center', gap: 18}}>
			<BrandLogo size={92} />
			<div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 60, lineHeight: 1.02, color: '#FFFFFF', textShadow: '0 4px 20px #000'}}>WIE GROSS WIRD</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 60, lineHeight: 1.02, color: YELLOW, textShadow: '0 4px 20px #000'}}>DAS WALDSTADION?</div>
			</div>
		</div>
		<div style={{position: 'absolute', left: 107, top: 762, width: BALKEN_W}}>
			<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
				<T size={58}>{zahl(KAPAZITAET.heute)} <span style={{fontSize: 30, color: FARBE.warm}}>HEUTE</span></T>
			</div>
			<div style={{position: 'relative', height: 50, marginTop: 20}}>
				<Balken wert={KAPAZITAET.heute} on={1} h={38} farbe="#FFF1D2" />
			</div>
			<div style={{position: 'relative', height: 50, marginTop: 20}}>
				<ZielBalken on={1} h={38} t={0} />
			</div>
			<div style={{marginTop: 10}}>
				<Skala />
			</div>
			<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 12}}>
				<T size={54} color={FARBE.neubau}>{zahl(ZIEL.von)} – {zahl(ZIEL.bis)}</T>
				<T size={28} color="#DCEBFF">HELLMANNS ZIEL</T>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1130, display: 'flex', flexDirection: 'column', gap: 16}}>
			<div style={{display: 'flex', gap: 16}}>
				<Fakt kopf="DIFFERENZ" wert={`+${zahl(DIFFERENZ.von)} bis +${zahl(DIFFERENZ.bis)}`} size={37} text={`rund ${Math.floor(PROZENT.von)} bis ${Math.round(PROZENT.bis)} % mehr als heute (eigene Berechnung)`} farbe={YELLOW} />
				<Fakt kopf="AUFSTOCKUNG (3. RANG)" wert="Knapp 500 Mio. €" size={42} text={`für rund ${zahl(RANG3.plaetze)} Plätze mehr – Schätzung laut Hellmann`} farbe={FARBE.aufstockung} dashed />
			</div>
			<div style={{display: 'flex', gap: 16}}>
				<Fakt kopf="NEUBAU" wert="Kosten offen" size={42} text="Eintracht will „Löwenanteil“ tragen, Aufteilung offen" farbe={FARBE.neubau} dashed />
				<Fakt kopf="MÖGLICHE BAUPHASEN" wert={`Rund ${zahl(BAUPHASE.plaetze)} Fans`} size={42} text="Tribüne für Tribüne – Vorstellung von Axel Hellmann" farbe={FARBE.neubau} dashed />
			</div>
			<Karte farbe="#FFFFFF" style={{display: 'flex', alignItems: 'center', gap: 20, padding: '14px 22px'}}>
				<P2Icon name="gavel" size={58} color={FARBE.stadt} stroke={2.6} />
				<div>
					<T size={42}>{SCHLUSS.kern.join(' ')}</T>
					<T size={23} body w={700} color={withAlpha('#FFFFFF', 0.86)}>Das Stadion gehört der Stadt Frankfurt, die Eintracht ist Mieterin.</T>
				</div>
			</Karte>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, bottom: 56, display: 'flex', flexDirection: 'column', gap: 6}}>
			<T size={20} body w={800} color={FARBE.neubau}>{PLAN_HINWEIS}</T>
			<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, lineHeight: 1.3, color: withAlpha('#FFFFFF', 0.7)}}>Quellen: {QUELLEN.eintracht} · {QUELLEN.betreiber} · {QUELLEN.fnp} · {QUELLEN.hr}</div>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<T size={21} body w={800} color={withAlpha('#FFFFFF', 0.8)}>{STAND}</T>
				<T size={26} w={800}>{handleWithAt('news')}</T>
			</div>
		</div>
	</AbsoluteFill>
);
