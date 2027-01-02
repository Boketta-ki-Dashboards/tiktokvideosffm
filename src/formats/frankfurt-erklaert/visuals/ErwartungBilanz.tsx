import React from 'react';
import {withAlpha} from '../../../lib/color';
import {COLORS, FONTS} from '../../../theme/tokens';
import {DatenRaumHintergrund, figurenRaster, lichtSaeule, plattform, prisma, weltLinie, type WeltObjekt, WeltObjekte} from './DatenRaum';
import {
	anzeigeWert,
	BILANZ_STATUS_FARBE,
	type BilanzStatus,
	differenzText,
	figuren,
	formatZahl,
	type Messwert,
	OFFEN_TEXT,
	saeulenHoehe,
	skalenMax,
	skalenWert,
	URHEBER_LABEL,
	type VergleichsPosten,
} from './erwartung-bilanz';
import {projectWorld, type WorldCam} from './Waldstadion';

/**
 * Erwartung ⇄ Bilanz – räumliche Vergleichsbühne (ab #32, wiederverwendbar). Daten ausschließlich aus `VergleichsPosten`
 * (eine Datei je Folge), Logik in `erwartung-bilanz.ts` (Differenzen, Skala, „NOCH NICHT VERÖFFENTLICHT“).
 *
 * Bildsprache (immer mit Text, nie nur Farbe):
 * - Plattform je Posten (z. B. Versammlung), steigt aus dem Daten-Raum auf.
 * - ERWARTUNG: hohle, gestrichelte Personensymbole (1 Figur = `proFigur`) → verwandeln sich in eine gläserne, gestrichelte Säule.
 * - TATSÄCHLICH: massive Säule je Quelle (Polizei, Veranstalter …) NEBENEINANDER, gleiche Skala, Basis 0, Skalenlinien im Hintergrund.
 * - OFFEN: schraffierte, nach oben ausblendende Säule + „NOCH NICHT VERÖFFENTLICHT“ – nie als 0.
 * - Differenz nur, wenn `differenzText` sie erlaubt (zwei vergleichbare Zahlen); neutrale Farbe, keine Sieger-/Verliererästhetik.
 */

export const BUEHNE = {abstand: 96, r: 31, hoehe: 92, saeule: 13, luecke: 5, figurSpalten: 10, figurAbstand: 4.1, figurGroesse: 3.6} as const;

export const ERWARTET_FARBE = '#B9C4E8';
export const OFFEN_FARBE = BILANZ_STATUS_FARBE['NOCH OFFEN'];
const TAT_FARBEN = ['#7FE0C0', '#9EC2F0', '#E8D27A'];

/** Bildschirmstil für räumliche Zahlen: gestapelte Schatten als Extrusion + Lichtkante. */
export const RaumText: React.FC<{text: string; size: number; color: string; side?: string; depth?: number; glow?: number; style?: React.CSSProperties}> = ({text, size, color, side = '#22305E', depth = 10, glow = 0.25, style}) => {
	const layers = new Array(depth).fill(0).map((_, i) => `${((i + 1) * 0.45).toFixed(2)}px ${i + 1}px 0 ${side}`).join(', ');
	return (
		<span style={{display: 'inline-block', fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.025, color, whiteSpace: 'nowrap', textShadow: `0 -2px 0 ${withAlpha('#FFFFFF', 0.55)}, ${layers}, 0 ${depth + 16}px 44px rgba(0,0,0,0.75), 0 0 ${Math.round(size * 0.45)}px ${withAlpha(color, glow)}`, ...style}}>
			{text}
		</span>
	);
};

/** Statusplakette (Text + Farbe). */
export const StatusPlakette: React.FC<{status: BilanzStatus | string; color?: string; size?: number}> = ({status, color, size = 17}) => {
	const c = color ?? BILANZ_STATUS_FARBE[status as BilanzStatus] ?? '#9EC2F0';
	return <span style={{display: 'inline-flex', alignItems: 'center', padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: 8, background: 'rgba(6,10,28,0.88)', border: `2px solid ${c}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, letterSpacing: 1.1, color: c, whiteSpace: 'nowrap'}}>{status}</span>;
};

type Slot = {kind: 'erwartet' | 'tatsaechlich'; x: number; wert: Messwert; color: string; index: number};

/** Weltpositionen je Posten (für Beschriftungen und Szenen-Overlays). */
export const buehneLayout = (posten: VergleichsPosten[]) => {
	const n = posten.length;
	return posten.map((p, i) => {
		const px = (i - (n - 1) / 2) * BUEHNE.abstand;
		const tats = p.tatsaechlich.length ? p.tatsaechlich : [{art: 'offen'} as Messwert];
		const k = 1 + tats.length;
		const off = (j: number) => (j - (k - 1) / 2) * (BUEHNE.saeule + BUEHNE.luecke);
		const slots: Slot[] = [{kind: 'erwartet', x: px + off(0), wert: p.erwartet, color: ERWARTET_FARBE, index: 0}, ...tats.map((w, j) => ({kind: 'tatsaechlich' as const, x: px + off(j + 1), wert: w, color: w.art === 'offen' ? OFFEN_FARBE : TAT_FARBEN[j % TAT_FARBEN.length], index: j}))];
		return {id: p.id, x: px, z: 0, slots};
	});
};

export type BuehnePhase = {
	/** je Posten 0–1: Plattform steigt auf */
	rise: number[];
	/** je Posten 0–1: hohle Erwartungsfiguren erscheinen */
	figuren: number[];
	/** 0–1: Figuren → gläserne Erwartungssäule */
	saeulen: number;
	/** je Posten 0–1: tatsächliche Säule(n) wachsen */
	tatsaechlich: number[];
	/** 0–1 Beschriftungen */
	caption?: number;
	erwartetLabel?: number[];
	tatsLabel?: number[];
	diff?: number;
	skala?: number;
	/** hebt einen Posten hervor (Index), andere werden leicht abgedunkelt */
	fokus?: number | null;
};

export const ErwartungBilanzBuehne: React.FC<{posten: VergleichsPosten[]; camera: WorldCam; phase: BuehnePhase; t?: number; proFigur?: number; max?: number; hintergrund?: boolean}> = ({posten, camera: c, phase, t = 0, proFigur = 10, max, hintergrund = true}) => {
	const layout = buehneLayout(posten);
	const M = max ?? skalenMax(posten);
	const objs: WeltObjekt[] = [];
	const H = (w: number) => saeulenHoehe(w, M, BUEHNE.hoehe);
	layout.forEach((L, i) => {
		const rise = phase.rise[i] ?? 0;
		const dim = phase.fokus === null || phase.fokus === undefined || phase.fokus === i ? 1 : 0.55;
		const pl = plattform(c, {key: `pl-${L.id}`, x: L.x, z: L.z, r: BUEHNE.r, rise, color: '#18245A', edge: '#9EC2F0', glow: dim});
		if (pl) objs.push(pl);
		const ls = lichtSaeule(c, {key: `ls-${L.id}`, x: L.x, z: L.z, r: BUEHNE.r * 0.9, h: 150, color: '#9EC2F0', o: 0.5 * rise * dim});
		if (ls) objs.push(ls);
		if (rise < 0.98) return;
		const exp = posten[i].erwartet;
		// Erwartungsfiguren (hohl), verschwinden nach oben, wenn die Säule entsteht
		const fz = figuren(exp.wert, proFigur);
		const figOn = (phase.figuren[i] ?? 0) * (1 - phase.saeulen);
		if (figOn > 0.01) objs.push(...figurenRaster(c, {key: `fg-${L.id}`, x: L.x, z: L.z, y: phase.saeulen * 14, n: fz.voll, spalten: BUEHNE.figurSpalten, abstand: BUEHNE.figurAbstand, groesse: BUEHNE.figurGroesse, hohl: true, color: ERWARTET_FARBE, on: figOn}));
		for (const s of L.slots) {
			if (s.kind === 'erwartet') {
				if (phase.saeulen <= 0.01) continue;
				const g = prisma(c, {key: `ex-${L.id}`, x: s.x, z: L.z, w: BUEHNE.saeule, h: H(exp.wert) * phase.saeulen, stil: 'ghost', color: ERWARTET_FARBE, t});
				if (g) objs.push(g);
			} else {
				const grow = phase.tatsaechlich[i] ?? 0;
				if (grow <= 0.01) continue;
				const v = skalenWert(s.wert);
				const p = v === null ? prisma(c, {key: `tx-${L.id}-${s.index}`, x: s.x, z: L.z, w: BUEHNE.saeule, h: BUEHNE.hoehe * 0.55 * grow, stil: 'offen', color: s.color, t}) : prisma(c, {key: `tx-${L.id}-${s.index}`, x: s.x, z: L.z, w: BUEHNE.saeule, h: H(v) * grow, stil: 'solid', color: s.color, t});
				if (p) objs.push(p);
			}
		}
	});
	// Skalenlinien (gleiche Skala für alle Säulen, Basis 0)
	const skala = phase.skala ?? 0;
	const span = (posten.length / 2) * BUEHNE.abstand + 10;
	const stufen = [0, M / 2, M];
	const skalenNodes: React.ReactNode[] = [];
	const skalenLabels: React.ReactNode[] = [];
	if (skala > 0.01) {
		stufen.forEach((s, k) => {
			const y = H(s);
			const seg = weltLinie(c, [-span, y, BUEHNE.r + 6], [span, y, BUEHNE.r + 6]);
			if (seg) skalenNodes.push(<line key={`sk${k}`} x1={seg[0]} y1={seg[1]} x2={seg[2]} y2={seg[3]} stroke={withAlpha('#C9D6FF', 0.35 * skala)} strokeWidth={2} strokeDasharray="12 10" />);
			const p = projectWorld(c, [-span - 2, y, BUEHNE.r + 6]);
			if (p) skalenLabels.push(<div key={`skl${k}`} style={{position: 'absolute', left: p.x - 8, top: p.y - 14, translate: '-100% 0', opacity: skala, fontFamily: FONTS.heading, fontWeight: 800, fontSize: 20, color: withAlpha('#C9D6FF', 0.85), whiteSpace: 'nowrap'}}>{formatZahl(s)}</div>);
		});
	}
	// Beschriftungen (2D über der Welt)
	const labels: React.ReactNode[] = [];
	layout.forEach((L, i) => {
		const rise = phase.rise[i] ?? 0;
		const cap = Math.min(phase.caption ?? 0, rise);
		const capP = projectWorld(c, [L.x, 0, L.z - BUEHNE.r - 2]);
		if (capP && cap > 0.01)
			labels.push(
				<div key={`cap${i}`} style={{position: 'absolute', left: capP.x, top: capP.y + 8, translate: '-50% 0', opacity: cap, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
					<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, letterSpacing: 1.2, color: COLORS.text, whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{posten[i].label}</span>
					{posten[i].sub ? <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 19, letterSpacing: 0.8, color: '#9EC2F0', whiteSpace: 'nowrap', textShadow: '0 4px 14px rgba(0,0,0,0.9)'}}>{posten[i].sub}</span> : null}
				</div>,
			);
		const exp = posten[i].erwartet;
		const el = phase.erwartetLabel?.[i] ?? 0;
		if (el > 0.01) {
			const s = L.slots[0];
			const yTop = phase.saeulen > 0.5 ? H(exp.wert) * phase.saeulen + 4 : 22;
			const p = projectWorld(c, [phase.saeulen > 0.5 ? s.x : L.x, yTop, L.z]);
			if (p)
				labels.push(
					<div key={`el${i}`} style={{position: 'absolute', left: p.x, top: p.y, translate: '-50% -100%', opacity: el, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						<RaumText text={formatZahl(exp.wert)} size={phase.saeulen > 0.5 ? 54 : 84} color={ERWARTET_FARBE} side="#2A3566" depth={8} />
						<StatusPlakette status="ERWARTUNG" size={phase.saeulen > 0.5 ? 15 : 18} />
					</div>,
				);
		}
		const tl = phase.tatsLabel?.[i] ?? 0;
		if (tl > 0.01) {
			for (const s of L.slots.filter((x) => x.kind === 'tatsaechlich')) {
				const v = skalenWert(s.wert);
				const offen = s.wert.art === 'offen';
				// OFFEN: Hinweis mittig IN der schraffierten Säule (unterhalb der Erwartungs-Zahl), nie darüber → keine Überdeckung
				const yTop = offen ? Math.min(H(exp.wert) * 0.42, BUEHNE.hoehe * 0.3) : (v === null ? BUEHNE.hoehe * 0.55 : H(v)) * (phase.tatsaechlich[i] ?? 0) + 4;
				const p = projectWorld(c, [s.x, yTop, L.z]);
				if (!p) continue;
				const urheber = s.wert.art === 'offen' ? null : URHEBER_LABEL[s.wert.urheber];
				labels.push(
					<div key={`tl${i}-${s.index}`} style={{position: 'absolute', left: p.x, top: p.y, translate: offen ? '-50% -50%' : '-50% -100%', opacity: tl, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
						{offen ? (
							<span style={{padding: '6px 10px', borderRadius: 10, background: 'rgba(8,10,26,0.92)', border: `2px dashed ${OFFEN_FARBE}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 17, lineHeight: 1.1, color: OFFEN_FARBE, textAlign: 'center', whiteSpace: 'pre-line'}}>{OFFEN_TEXT.replace(' NICHT ', '\nNICHT ')}</span>
						) : (
							<>
								<RaumText text={anzeigeWert(s.wert)} size={s.wert.art === 'text' ? 30 : 54} color={s.color} side="#123B33" depth={8} />
								{urheber ? <StatusPlakette status={urheber} color={s.color} size={15} /> : null}
								{s.wert.art !== 'offen' && s.wert.status ? <StatusPlakette status={s.wert.status} size={13} /> : null}
							</>
						)}
					</div>,
				);
			}
		}
		const dv = phase.diff ?? 0;
		if (dv > 0.01) {
			const txt = differenzText(exp, posten[i].tatsaechlich[0]);
			const p = projectWorld(c, [L.x, 0, L.z - BUEHNE.r - 2]);
			if (txt && p)
				labels.push(
					<div key={`df${i}`} style={{position: 'absolute', left: p.x, top: p.y + 74, translate: '-50% 0', opacity: dv, padding: '6px 12px', borderRadius: 10, background: 'rgba(8,12,30,0.92)', border: `2px solid ${withAlpha('#FFFFFF', 0.5)}`, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 18, color: COLORS.text, whiteSpace: 'nowrap'}}>
						{txt}
					</div>,
				);
		}
	});
	return (
		<>
			{hintergrund ? <DatenRaumHintergrund camera={c} t={t} /> : null}
			<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
				{skalenNodes}
			</svg>
			<WeltObjekte objs={objs} />
			<div style={{position: 'absolute', inset: 0}}>
				{skalenLabels}
				{labels}
			</div>
		</>
	);
};
