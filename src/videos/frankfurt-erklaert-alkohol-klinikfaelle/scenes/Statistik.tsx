import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../../components/brand/BrandLogo';
import {CompareBars3D} from '../../../formats/frankfurt-erklaert/visuals/Stats';
import {withAlpha} from '../../../lib/color';
import {handleWithAt} from '../../../theme/brand';
import {COLORS, FONTS} from '../../../theme/tokens';
import {Stars} from '../../frankfurt-erklaert-genz-phase2-2026-11-14/scenes/kit';
import {BUND, de, HALT, HESSEN_VERLAUF, JAHRE, KENNZAHLEN, plusProzent, STAND} from '../data/fakten';
import {GroupTable, KC} from '../visuals/Klinik';
import {CompareModule} from './Scenes';

/** Quellenzeile des Dashboards (Auftrag, wörtlich). */
export const STATISTIK_QUELLE = 'DAK-Gesundheit · Hessisches Statistisches Landesamt · Statistisches Bundesamt · Dezember 2026';

const Label: React.FC<{text: string}> = ({text}) => (
	<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: KC.petrol, marginBottom: 6}}>{text}</div>
);

/**
 * Statistik-Dashboard (Export FrankfurtRedNews_Alkoholvergiftungen_Hessen_Statistik_2025.png) – eigenständige, ruhige Infografik (kein Videoframe):
 * 586 + Veränderung, Verlauf 2022–2025 (gleiche Skala, Basis 0), 2×2-Tabelle, Hessen ↔ Deutschland (keine Rangliste), HaLT-Hinweis, Quellenzeile.
 * Alle Werte aus data/fakten.ts; Prozentwerte = eigene Rechnung.
 */
export const StatistikDashboard: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: '#050B1E', overflow: 'hidden'}}>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 55% at 50% 22%, #12405A 0%, #0B2240 50%, #050B1E 100%)'}} />
		<Stars seed="kl-dash" n={30} height={400} />
		<div style={{position: 'absolute', left: 64, right: 64, top: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
				<BrandLogo size={64} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: COLORS.textMuted}}>{handleWithAt('news')}</span>
			</div>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: withAlpha('#FFFFFF', 0.7)}}>STATISTIK · HESSEN</span>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 170, textAlign: 'center'}}>
			<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 56, lineHeight: 1.04, color: COLORS.text}}>
				ALKOHOLVERGIFTUNGEN
				<br />
				BEI JUNGEN MENSCHEN
			</div>
			<div style={{marginTop: 10, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 30, color: KC.petrol}}>Stationäre Behandlungsfälle 2025</div>
			<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 23, color: withAlpha('#FFFFFF', 0.75)}}>Wohnort Hessen · 10–19 Jahre · Fälle ≠ Personen</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 400, padding: '18px 26px', borderRadius: 26, background: KC.panel, border: `2.5px solid ${withAlpha(KC.petrol, 0.7)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: COLORS.text, textShadow: '0 -2px 0 rgba(255,255,255,0.5), 1px 3px 0 #0E4A5C, 2px 6px 0 #0E4A5C, 3px 9px 0 #0E4A5C'}}>{de(KENNZAHLEN.gesamt2025)}</span>
			<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 58, color: KC.amber}}>{plusProzent(KENNZAHLEN.prozentVorjahr)}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 23, color: withAlpha('#FFFFFF', 0.85)}}>{`gegenüber 2024 (${de(KENNZAHLEN.gesamt2024)})`}</span>
				<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.65)}}>Prozentwert: eigene Rechnung</span>
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, top: 640, width: 952}}>
			<Label text="VERLAUF HESSEN · GLEICHE SKALA, BASIS 0" />
			<div style={{display: 'flex', justifyContent: 'center'}}>
				<CompareBars3D items={JAHRE.map((j, i) => ({key: String(j), label: String(j), value: HESSEN_VERLAUF[j], color: j === 2025 ? KC.amber : KC.med, from: -100 + i}))} max={700} height={210} barWidth={130} gap={70} depth={22} suffix="" ticks={[0, 200, 400, 600]} valueSize={40} labelSize={24} grow={10} />
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, top: 1010, width: 952}}>
			<Label text="2025 NACH ALTER UND GESCHLECHT" />
			<GroupTable
				width={952}
				scale={0.8}
				total={KENNZAHLEN.gesamt2025}
				cells={[
					{key: 'jungen1014', on: 1},
					{key: 'maedchen1014', on: 1},
					{key: 'jungen1519', on: 1},
					{key: 'maedchen1519', on: 1},
				]}
			/>
		</div>
		<div style={{position: 'absolute', left: 64, top: 1350, width: 952}}>
			<Label text="VERÄNDERUNG 2024 → 2025 · KEINE RANGLISTE" />
			<div style={{display: 'flex', justifyContent: 'space-between'}}>
				<CompareModule title="HESSEN" pct={plusProzent(KENNZAHLEN.prozentVorjahr)} n={`${de(KENNZAHLEN.gesamt2025)} Fälle 2025`} color={KC.petrol} on={1} />
				<CompareModule title="DEUTSCHLAND" pct={plusProzent(KENNZAHLEN.bundProzent)} n={`${de(BUND.gesamt.v2025)} Fälle 2025`} color={KC.med} on={1} />
			</div>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1600, padding: '12px 20px', borderRadius: 20, background: 'rgba(28,20,14,0.9)', border: `2.5px solid ${withAlpha(KC.warm, 0.8)}`, display: 'flex', alignItems: 'center', gap: 12}}>
			<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 28, color: KC.warm, whiteSpace: 'nowrap'}}>Frankfurt:</span>
			<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 26, color: COLORS.text}}>{`${HALT.name} – Beratung für Jugendliche und Familien`}</span>
		</div>
		<div style={{position: 'absolute', left: 64, right: 64, top: 1712, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6}}>
			<span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, color: withAlpha('#FFFFFF', 0.82)}}>{STATISTIK_QUELLE}</span>
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: withAlpha('#FFFFFF', 0.6)}}>{`Bezugsjahr 2025 · Fälle nach Wohnort · Ursachen des Anstiegs nicht abschließend geklärt · ${STAND.label}`}</span>
		</div>
	</AbsoluteFill>
);
