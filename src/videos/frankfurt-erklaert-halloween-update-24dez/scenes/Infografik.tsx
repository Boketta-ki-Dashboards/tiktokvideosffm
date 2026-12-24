import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {FrankfurtWorld, lookAt, type WorldCam} from '../../../world';
import {YELLOW} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {T} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {FARBE, FONDS, FRIST, HINWEIS, QUELLEN, STAND, VERTEILER} from '../data/fakten';
import {LADEN_MODELLE} from '../visuals/ladenzeile';
import {FotoIcon} from './Scenes';

/**
 * Speicherbare Hilfeübersicht für geschädigte Betriebe (Export FrankfurtRedNews_Halloween_Hilfefonds_24Dez2026_HILFEUEBERSICHT.png).
 * Bewusst NUR praktische Förderinformationen – keine strafrechtliche Berichterstattung. Gleiche Daten (data/fakten.ts) wie das Video.
 */
const CAM: WorldCam = {x: 54, y: 8.8, z: 695, ...lookAt([54, 8.8, 695], [-250, 38, 674]), f: 960, cy: 416};

const Punkt: React.FC<{icon: 'foto' | P2IconName; text: string; farbe: string}> = ({icon, text, farbe}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 16, height: 58}}>
		<div style={{width: 48, height: 48, borderRadius: 14, background: withAlpha(farbe, 0.2), border: `2.5px solid ${farbe}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flexShrink: 0}}>
			{icon === 'foto' ? <FotoIcon size={30} color={farbe} /> : <P2Icon name={icon} size={30} color={farbe} stroke={2.8} />}
		</div>
		<T size={31} w={800}>{text}</T>
	</div>
);
const Kopf: React.FC<{children: React.ReactNode; farbe: string}> = ({children, farbe}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8}}>
		<div style={{width: 30, height: 6, borderRadius: 3, background: farbe}} />
		<T size={27} color={farbe} ls={1.4}>{children}</T>
	</div>
);

export const HilfeUebersicht: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
		<FrankfurtWorld camera={CAM} t={60} licht="night" jahreszeit="winter" zusatz={LADEN_MODELLE} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.92) 0%, rgba(4,7,22,0.7) 10%, rgba(4,7,22,0.08) 17%, rgba(4,7,22,0) 27%, rgba(5,8,28,0.72) 32%, rgba(5,8,28,0.97) 37%, rgba(5,8,28,0.99) 100%)'}} />
		<div style={{position: 'absolute', left: 64, right: 64, top: 50, display: 'flex', alignItems: 'center', gap: 20}}>
			<BrandLogo size={104} />
			<div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 62, lineHeight: 1.04, color: YELLOW, textShadow: '0 4px 20px #000', whiteSpace: 'nowrap'}}>HILFE FÜR GESCHÄFTE</div>
				<T size={29} body w={800} color="#E6ECFF" style={{textShadow: '0 3px 12px #000'}}>Nach den Halloween-Ausschreitungen in Frankfurt</T>
			</div>
		</div>
		<div style={{position: 'absolute', right: 64, top: 540, padding: '4px 12px', borderRadius: 9, background: 'rgba(6,12,28,0.86)', border: `1.5px solid ${withAlpha('#FFFFFF', 0.45)}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 0.5, color: withAlpha('#FFFFFF', 0.92)}}>{HINWEIS.laden}</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 586, display: 'flex', justifyContent: 'center'}}>
			<div style={{padding: '14px 40px 18px', borderRadius: 28, background: `linear-gradient(135deg, #FFE3A8, ${FARBE.hilfe})`, boxShadow: `0 22px 54px rgba(0,0,0,0.6), 0 0 50px ${withAlpha(FARBE.hilfe, 0.3)}`, textAlign: 'center'}}>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 98, lineHeight: 1, letterSpacing: -2.4, color: '#0B1236', whiteSpace: 'nowrap'}}>{`${FONDS.bis} ${FONDS.betrag}`}</div>
				<T size={27} w={800} color="#2A2350" style={{marginTop: 6}}>Voraussichtlicher Gesamtfonds von Stadt und Land</T>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 774, display: 'flex', flexDirection: 'column', gap: 14}}>
			<div>
				<Kopf farbe={FARBE.hilfe}>WAS KANN BERÜCKSICHTIGT WERDEN?</Kopf>
				<Punkt icon="check" text="Sachschäden (anteilige Hilfe)" farbe={FARBE.hilfe} />
				<Punkt icon="check" text="Selbstbeteiligungen bei Versicherungen" farbe={FARBE.hilfe} />
			</div>
			<div>
				<Kopf farbe={FARBE.info}>WAS SOLLTEN BETRIEBE VORBEREITEN?</Kopf>
				<Punkt icon="foto" text="Fotos der Schäden" farbe={FARBE.info} />
				<Punkt icon="doc" text="Rechnungen und Reparaturbelege" farbe={FARBE.info} />
				<Punkt icon="shield" text="Schriftverkehr mit der Versicherung" farbe={FARBE.info} />
				<Punkt icon="alert" text="Fehlende Schadensmeldung nachholen" farbe={FARBE.info} />
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1240, borderRadius: 30, background: 'rgba(12,18,52,0.98)', border: `5px solid ${YELLOW}`, boxShadow: `0 0 44px ${withAlpha(YELLOW, 0.22)}`, display: 'flex', alignItems: 'center', gap: 28, padding: '20px 26px', boxSizing: 'border-box'}}>
			<div style={{width: 214, borderRadius: 24, overflow: 'hidden', background: '#FFFFFF', flexShrink: 0, textAlign: 'center', boxShadow: '0 16px 34px rgba(0,0,0,0.5)'}}>
				<div style={{background: '#22357E', padding: '9px 0 11px', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: '#FFFFFF'}}>JANUAR 2027</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 122, lineHeight: 1.04, color: '#0B1236'}}>31.</div>
				<div style={{paddingBottom: 11, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: '#C2394B'}}>{FRIST.wochentag}</div>
			</div>
			<div>
				<T size={29} body w={800} color={YELLOW}>Spätestens bis dahin:</T>
				<T size={43} style={{marginTop: 4, whiteSpace: 'normal', lineHeight: 1.08}}>Strafanzeige bei der Polizei</T>
				<T size={28} body w={700} color="#E6ECFF" style={{marginTop: 9}}>Voraussetzung für die Hilfen</T>
				<div style={{display: 'inline-block', marginTop: 11, padding: '6px 18px 8px', borderRadius: 12, background: '#FFFFFF', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, color: '#0B1236'}}>{FRIST.nicht}</div>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1536, textAlign: 'center'}}>
			<T size={29} color={FARBE.info} ls={1.4}>INFORMATIONSVERTEILER</T>
			<div style={{marginTop: 9, padding: '13px 0 15px', borderRadius: 18, background: '#FFFFFF', border: `4px solid ${FARBE.info}`, fontFamily: FONTS.body, fontWeight: 800, fontSize: 46, letterSpacing: -0.4, color: '#14205A', whiteSpace: 'nowrap'}}>{VERTEILER.mail}</div>
			<T size={27} body w={700} color="#E6ECFF" style={{marginTop: 11}}>Registrierung mit Name und Anschrift · kein Förderantrag</T>
			<T size={29} w={800} color={YELLOW} style={{marginTop: 6}}>Antragstellung für Anfang 2027 geplant – genauer Tag offen</T>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, bottom: 34, display: 'flex', flexDirection: 'column', gap: 5}}>
			<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, color: withAlpha('#FFFFFF', 0.72)}}>Quelle: {QUELLEN.fonds}</div>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<T size={21} body w={800} color={withAlpha('#FFFFFF', 0.82)}>{STAND}</T>
				<T size={27} w={800}>{handleWithAt('news')}</T>
			</div>
		</div>
	</AbsoluteFill>
);
