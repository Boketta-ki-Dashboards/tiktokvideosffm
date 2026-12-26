import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertFondsDefaultProps, FrankfurtErklaertInnenstadtfonds2026, FONDS_EPISODE} from './FrankfurtErklaertInnenstadtfonds2026';

ensureFontsLoaded();

const timeline = erklaertTimeline(FONDS_EPISODE, erklaertFondsDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};
/** Absoluter Frame eines Segmentbeginns (+ Versatz). */
const segAt = (id: string, plus = 0) => {
	const s = erklaertFondsDefaultProps.voiceover.segments.find((x) => x.id === id);
	return s ? Math.round((s.startMs / 1000) * VIDEO.fps) + plus : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertFondsDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Originalintro', frame: 15},
	{name: 'Hook_Alte_Bruecke', frame: segAt('a1', 46)},
	{name: 'Ohne_Kaufzwang', frame: sceneEnd('platz', 12)},
	{name: 'Innenstadtkarte', frame: segAt('c1', 84)},
	{name: '58_Ideen', frame: segAt('d1', 52)},
	{name: '11_ausgewaehlt_6_umgesetzt', frame: sceneEnd('ideen', 10)},
	{name: '17000_Euro', frame: sceneEnd('geld', 12)},
	{name: 'Hip_Hop_Hauptwache', frame: segAt('e1', 46)},
	{name: 'Saftladen', frame: segAt('f1', 130)},
	{name: 'Anfahrt_Main', frame: segAt('g1', 14)},
	{name: 'Brueckenschnitt', frame: segAt('g1', 82)},
	{name: 'Kinderkino', frame: segAt('g2', 84)},
	{name: 'LAB106', frame: sceneEnd('laden', 12)},
	{name: 'Buchwerkstatt', frame: segAt('i1', 48)},
	{name: 'Projekte_2027', frame: sceneEnd('ausblick', 10)},
	{name: 'Offene_Fortfuehrung', frame: sceneEnd('offen', 14)},
	{name: 'Skyline_Outro', frame: timeline.durationInFrames - 24},
];

/** Prüfframes: 17.000 Euro, Kinderkino (dicht), 58/11/6; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneEnd('ideen', 10), busy: segAt('g2', 100), map: sceneEnd('geld', 12), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertInnenstadtfonds2026 {...erklaertFondsDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} … mehr`;
const TITLE = TIKTOK_TITEL;

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertInnenstadtfonds2026OverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · 58 / 11 / 6`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Kinderkino`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · FÖRDERMITTEL', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · 17.000 Euro`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const FONDS_SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertInnenstadtfonds2026SourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · AUSWAHL + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm}`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />, app: CAPTION},
			{label: '4 · KINDERKINO + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertInnenstadtfonds2026Szenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertInnenstadtfonds2026 {...erklaertFondsDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
