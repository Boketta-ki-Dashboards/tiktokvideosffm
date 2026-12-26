import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertWaldstadionDefaultProps, FrankfurtErklaertWaldstadion2026, WALD_EPISODE} from './FrankfurtErklaertWaldstadion2026';

ensureFontsLoaded();

const timeline = erklaertTimeline(WALD_EPISODE, erklaertWaldstadionDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};
/** Absoluter Frame eines Segmentbeginns (+ Versatz). */
const segAt = (id: string, plus = 0) => {
	const s = erklaertWaldstadionDefaultProps.voiceover.segments.find((x) => x.id === id);
	return s ? Math.round((s.startMs / 1000) * VIDEO.fps) + plus : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertWaldstadionDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Titelbild', frame: 15},
	{name: 'Stadion_80000_Fans', frame: sceneEnd('einstieg', 10)},
	{name: 'Kapazitaet_Entwicklung', frame: segAt('a2', 66)},
	{name: 'Heute_gegen_Ziel', frame: sceneEnd('ziel', 10)},
	{name: 'Tribuenenschnitt_3_Rang', frame: segAt('c2', 66)},
	{name: 'Aufstockung_500_Mio', frame: sceneEnd('rang', 24)},
	{name: 'Neubau_Vergleich', frame: segAt('d1', 22)},
	{name: 'Bauphasen_30000', frame: sceneEnd('bauphase', 12)},
	{name: 'Eigentuemerin_Stadt', frame: sceneEnd('stadt', 10)},
	{name: 'Studie_Gespraech', frame: sceneEnd('studie', 10)},
	{name: 'Verkehr_Finanzierung', frame: sceneEnd('verkehr', 10)},
	{name: 'Kein_Baubeschluss', frame: segAt('q1', -12)},
];

/** Prüfframes: Ziel (dicht), Aufstockung (dicht), Verkehr/Finanzierung; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneEnd('ziel'), busy: sceneEnd('rang', 26), map: sceneEnd('studie'), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertWaldstadion2026 {...erklaertWaldstadionDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} 60.100 Plätze heute … mehr`;
const TITLE = TIKTOK_TITEL;

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertWaldstadion2026OverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Heute gegen Ziel`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Aufstockung`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · STUDIE + GESPRÄCH', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Studie + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const WALD_SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertWaldstadion2026SourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · ZIEL + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm}`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />, app: CAPTION},
			{label: '4 · AUFSTOCKUNG + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertWaldstadion2026Szenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertWaldstadion2026 {...erklaertWaldstadionDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
