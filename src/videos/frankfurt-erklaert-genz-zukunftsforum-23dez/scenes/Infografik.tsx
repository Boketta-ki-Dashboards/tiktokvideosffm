import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import type {WorldCam} from '../../../formats/frankfurt-erklaert/visuals/Waldstadion';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {YELLOW} from '../../frankfurt-erklaert-20euro-schein-15dez/scenes/Kit';
import {P2Icon, type P2IconName} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {Karte, T} from '../../frankfurt-erklaert-waldstadion-22dez/scenes/Teile';
import {BETEILIGTE, EREIGNIS, FARBE, HINWEIS, QUELLEN, STAND} from '../data/fakten';
import {ForumDefs, ForumWelt} from '../visuals/ForumWelt';

/**
 * Übersicht als ein Bild (Export FrankfurtRedNews_GenZ_Zukunftsforum_23Dez2026_UEBERSICHT.png) – gleiche Daten wie das Video.
 * Oben Hauptwache mit geöffneter Zwischenebene, darunter Beteiligte → Anliegen (mit Absender) → festgehalten · angekündigt · offen.
 */
const CAM: WorldCam = {x: 0.5, y: 17, z: 374, pitch: 19, yaw: 0, f: 1080, cy: 500};

const Person: React.FC<{wer: string; name: string; farbe: string}> = ({wer, name, farbe}) => (
	<div style={{flex: 1, minWidth: 0, padding: '10px 14px 11px', borderRadius: 14, background: 'rgba(9,14,40,0.94)', borderLeft: `7px solid ${farbe}`, boxShadow: '0 10px 24px rgba(0,0,0,0.4)'}}>
		<T size={22} color={farbe}>{wer}</T>
		<T size={21} body w={700} color="#FFFFFF" style={{marginTop: 2}}>{name}</T>
	</div>
);

const Anliegen: React.FC<{icon: P2IconName; text: string; wer: string; farbe: string}> = ({icon, text, wer, farbe}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 16, height: 62}}>
		<div style={{width: 50, height: 50, borderRadius: 15, background: withAlpha(farbe, 0.2), border: `2px solid ${farbe}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flexShrink: 0}}>
			<P2Icon name={icon} size={31} color={farbe} stroke={2.8} />
		</div>
		<T size={31}>{text}</T>
		<div style={{flex: 1}} />
		<T size={22} body w={700} color={withAlpha('#FFFFFF', 0.78)}>{wer}</T>
	</div>
);

const Kopf: React.FC<{children: React.ReactNode; farbe?: string}> = ({children, farbe = '#FFFFFF'}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
		<div style={{width: 30, height: 6, borderRadius: 3, background: farbe}} />
		<T size={26} color={farbe} ls={2}>{children}</T>
	</div>
);

export const ForumUebersicht: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: COLORS.night, overflow: 'hidden'}}>
		<ForumDefs />
		<ForumWelt cam={CAM} t={60} auf={1} licht={1} spur={1} spurVon={0.42} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(4,7,22,0.9) 0%, rgba(4,7,22,0.72) 9%, rgba(4,7,22,0.15) 16%, rgba(4,7,22,0) 30%, rgba(4,7,22,0.5) 36%, rgba(5,8,28,0.96) 42%, rgba(5,8,28,0.98) 100%)'}} />
		<div style={{position: 'absolute', left: 64, right: 64, top: 52, display: 'flex', alignItems: 'center', gap: 20}}>
			<BrandLogo size={104} />
			<div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, lineHeight: 1.02, color: YELLOW, textShadow: '0 4px 20px #000'}}>GEN Z TRIFFT</div>
				<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, lineHeight: 1.02, color: '#FFFFFF', textShadow: '0 4px 20px #000'}}>FRANKFURTER POLITIK</div>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 186}}>
			<T size={28} body w={800} color="#E6ECFF" style={{textShadow: '0 3px 12px #000'}}>Was wurde besprochen – und wie geht es weiter?</T>
		</div>
		<div style={{position: 'absolute', left: 0, right: 0, top: 622, display: 'flex', justifyContent: 'center', gap: 14}}>
			<div style={{padding: '9px 22px', borderRadius: 14, background: YELLOW, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 29, color: '#0B1236'}}>{EREIGNIS.datum}</div>
			<div style={{padding: '9px 22px', borderRadius: 14, background: 'rgba(9,14,40,0.95)', border: `3px solid ${FARBE.momem}`, boxSizing: 'border-box', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 27, color: '#FFFFFF'}}>ZUKUNFTSFORUM IM MOMEM</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 712}}>
			<Kopf farbe={FARBE.politik}>WER WAR DABEI?</Kopf>
			<div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
				<div style={{display: 'flex', gap: 10}}>
					<Person wer="Stadt Frankfurt" name="Tina Zapf-Rodríguez" farbe={FARBE.politik} />
					<Person wer="Land Hessen" name="Katrin Hechler" farbe={FARBE.politik} />
					<Person wer="Moderation" name="Harpreet Cholia" farbe={FARBE.moderation} />
				</div>
				<div style={{display: 'flex', gap: 10}}>
					<Person wer="Gen Z regelt" name="Mubarik Sabir" farbe={FARBE.jugend} />
					<Person wer={BETEILIGTE.stefanov.rolle} name="Ilan Stefanov" farbe={FARBE.jugend} />
					<Person wer="ver.di Jugend" name="Caroline Maier" farbe={FARBE.jugend} />
				</div>
				<div style={{display: 'flex', gap: 10}}>
					<Person wer="mehr als wählen" name="Eva Maria Christiansen" farbe={FARBE.jugend} />
					<Person wer="Publikum" name="Zwei Ethikkurse der Liebigschule" farbe={FARBE.offen} />
				</div>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1026}}>
			<Kopf farbe={FARBE.jugend}>WAS WURDE ANGESPROCHEN?</Kopf>
			<Anliegen icon="chat" text="Zukunftsängste, Social Media" wer="Schüler der Liebigschule" farbe={FARBE.ruhe} />
			<Anliegen icon="school" text="Mehr Schulpsychologen" wer="gefordert von einer Schülerin" farbe={FARBE.jugend} />
			<Anliegen icon="users" text="Mehr Geld für Psychotherapie" wer="gefordert von Mubarik Sabir" farbe={FARBE.ruhe} />
			<Anliegen icon="megaphone" text="Mehr Mitsprache" wer="Kritik von Ilan Stefanov" farbe={FARBE.jugend} />
			<Anliegen icon="plus" text="Austausch mit Andersdenkenden" wer="Wunsch eines Schülers" farbe={FARBE.moderation} />
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1412, display: 'flex', gap: 14, alignItems: 'stretch'}}>
			{[
				{k: 'FESTGEHALTEN', t: 'Vorschläge schriftlich notiert', u: 'laut Frankfurter Rundschau', f: FARBE.moderation, i: 'doc' as const, d: false},
				{k: 'ANGEKÜNDIGT', t: 'Forum soll 2027 ausgebaut werden', u: 'Eigene Themenwahl möglich', f: YELLOW, i: 'clock' as const, d: false},
				{k: 'OFFEN', t: 'Folgetermin, Stellen, Umsetzung', u: 'Nicht öffentlich bestätigt', f: FARBE.offen, i: 'info' as const, d: true},
			].map((x) => (
				<Karte key={x.k} farbe={x.f} dashed={x.d} style={{flex: 1, padding: '16px 18px 18px'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<P2Icon name={x.i} size={36} color={x.f} stroke={2.8} />
						<T size={22} color={x.f} ls={0.6}>{x.k}</T>
					</div>
					<T size={27} style={{marginTop: 10, whiteSpace: 'normal', lineHeight: 1.16, minHeight: 94}}>{x.t}</T>
					<T size={20} body w={700} color={withAlpha('#FFFFFF', 0.82)} style={{marginTop: 8, whiteSpace: 'normal', lineHeight: 1.2}}>{x.u}</T>
				</Karte>
			))}
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, bottom: 48, display: 'flex', flexDirection: 'column', gap: 7}}>
			<T size={19} body w={800} color={FARBE.momem}>{HINWEIS.ebene}</T>
			<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 19, lineHeight: 1.32, color: withAlpha('#FFFFFF', 0.72)}}>Quellen: {QUELLEN.stadtVia} · {QUELLEN.fr} · {QUELLEN.fnp}</div>
			<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
				<T size={21} body w={800} color={withAlpha('#FFFFFF', 0.82)}>{STAND}</T>
				<T size={27} w={800}>{handleWithAt('news')}</T>
			</div>
		</div>
	</AbsoluteFill>
);
