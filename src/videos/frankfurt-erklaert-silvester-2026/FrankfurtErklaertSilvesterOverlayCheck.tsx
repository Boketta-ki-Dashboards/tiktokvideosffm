import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertSilvesterDefaultProps, FrankfurtErklaertSilvester, SILVESTER_EPISODE} from './FrankfurtErklaertSilvester';

ensureFontsLoaded();

const timeline = erklaertTimeline(SILVESTER_EPISODE, erklaertSilvesterDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `sec` Sekunden vor dem Ende einer Szene (bzw. Anteil `frac` der Szene). */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertSilvesterDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png): Skyline mit Zeitleiste, Halloween-Rückblick, Bilanz-Dashboard
 * (alle vier Werte), Zonenkarte bisher/Erweiterung, Uhr 20 → 6 Uhr mit F2, Status-Übersicht BESTÄTIGT / NOCH OFFEN.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Zeitleiste', frame: sceneAt('einstieg', 0.95)},
	{name: 'Rueckblick_Halloween', frame: sceneAt('rueckblick', 0.97)},
	{name: 'Bilanz_2025_26', frame: sceneAt('bilanz', 0.97)},
	{name: 'Verbotszonen_Karte', frame: sceneAt('zonen', 0.955)},
	{name: 'Uhrzeit_F2', frame: sceneAt('uhrzeit', 0.97)},
	{name: 'Status_Uebersicht', frame: sceneAt('ausblick', 0.92)},
];

/** Prüfframes: Einstieg (Skyline + Zeitleiste), Uhr/F2 (dichteste Szene), Zonenkarte; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('einstieg', 0.9), busy: sceneAt('uhrzeit', 0.95), map: sceneAt('zonen', 0.955), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertSilvester {...erklaertSilvesterDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'FRANKFURT VERSCHÄRFT FEUERWERKSVERBOT – SILVESTER 2 MONATE NACH HALLOWEEN … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertSilvesterOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#23 · Silvester: Feuerwerksverbot"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Skyline + Zeitleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Uhrzeit + F2`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · ZONENKARTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Legende + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertSilvesterSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#23 · Silvester: Feuerwerksverbot"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · ZONENKARTE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · UHRZEIT + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertSilvesterSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertSilvester {...erklaertSilvesterDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
