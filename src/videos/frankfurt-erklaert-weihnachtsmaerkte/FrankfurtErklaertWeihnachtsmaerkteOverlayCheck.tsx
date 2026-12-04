import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertXmasDefaultProps, FrankfurtErklaertWeihnachtsmaerkte, XMAS_EPISODE} from './FrankfurtErklaertWeihnachtsmaerkte';

ensureFontsLoaded();

const timeline = erklaertTimeline(XMAS_EPISODE, erklaertXmasDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `sec` Sekunden vor dem Ende einer Szene (bzw. Anteil `frac` der Szene). */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertXmasDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png): beleuchtete Innenstadt, Römerberg mit „Nikolaus“,
 * 2,5D-Frankfurt-Karte (Kartenflug), Goetheturm-Wald, CityAlm-Skyline, Schlussübersicht.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Beleuchtung', frame: sceneAt('licht', 0.93)},
	{name: 'Roemerberg_Nikolaus', frame: sceneAt('markt', 0.9)},
	{name: 'Frankfurt_Karte', frame: sceneAt('hoechst', 0.06)},
	{name: 'Goetheturm', frame: sceneAt('goethe', 0.85)},
	{name: 'CityAlm_Skyline', frame: sceneAt('cityalm', 0.9)},
	{name: 'Uebersicht', frame: sceneAt('uebersicht', 0.8)},
];

/** Prüfframes: Beleuchtung (Karte + Kennzahlen), Familie (dichteste Szene), Übersicht; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('licht', 0.6), busy: sceneAt('familie', 0.45), map: sceneAt('uebersicht', 0.8), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertWeihnachtsmaerkte {...erklaertXmasDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'FRANKFURT HAT MEHR WEIHNACHTSMÄRKTE, ALS DU DENKST! … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertWeihnachtsmaerkteOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#21 · Christmas Edition"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Beleuchtung`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Kinder-Weihnachtsmarkt`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · ÜBERSICHT', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Karte + Öffnungszeiten + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertWeihnachtsmaerkteSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#21 · Christmas Edition"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · ÜBERSICHT + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · FAMILIE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertWeihnachtsmaerkteSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertWeihnachtsmaerkte {...erklaertXmasDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
