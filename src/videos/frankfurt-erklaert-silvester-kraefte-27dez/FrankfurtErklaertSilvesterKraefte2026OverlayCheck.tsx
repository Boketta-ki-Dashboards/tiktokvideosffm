import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertKraefteDefaultProps, FrankfurtErklaertSilvesterKraefte2026, SILV_EPISODE} from './FrankfurtErklaertSilvesterKraefte2026';

ensureFontsLoaded();

const timeline = erklaertTimeline(SILV_EPISODE, erklaertKraefteDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};
/** Absoluter Frame eines Segmentbeginns (+ Versatz). */
const segAt = (id: string, plus = 0) => {
	const s = erklaertKraefteDefaultProps.voiceover.segments.find((x) => x.id === id);
	return s ? Math.round((s.startMs / 1000) * VIDEO.fps) + plus : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertKraefteDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Titel', frame: 15},
	{name: '490_statt_230', frame: segAt('a1', 60)},
	{name: 'Zahlenplattformen', frame: sceneEnd('vergleich', 12)},
	{name: 'Freiwillige_Feuerwehr', frame: segAt('b1', 72)},
	{name: 'Rettungsdienst', frame: sceneEnd('kraefte', 12)},
	{name: 'Kalender_2025', frame: sceneEnd('rueckblick', 12)},
	{name: '555_Einsaetze', frame: sceneEnd('bilanz', 12)},
	{name: '166_Braende', frame: segAt('d2', 40)},
	{name: '269_Rettungsdiensteinsaetze', frame: segAt('d2', 112)},
	{name: 'Kleine_Braende', frame: sceneEnd('arten', 10)},
	{name: '135_in_zwei_Stunden', frame: sceneEnd('stunden', 12)},
	{name: 'Rettungswege', frame: segAt('e1', 40)},
	{name: 'Verbotszonen', frame: sceneEnd('service', 10)},
	{name: 'Kehrmaschine', frame: segAt('f2', 50)},
	{name: '44_Tonnen', frame: sceneEnd('morgen', 12)},
	{name: 'Muell_mitnehmen', frame: segAt('g1', 30)},
	{name: 'Bilanz_folgt', frame: sceneEnd('offen', 14)},
	{name: 'Skyline_Outro', frame: timeline.durationInFrames - 24},
];

/** Prüfframes: 490 neben 230, Verbotszonen (dicht), 44 Tonnen; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneEnd('vergleich', 12), busy: sceneEnd('service', 10), map: sceneEnd('morgen', 12), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertSilvesterKraefte2026 {...erklaertKraefteDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} … mehr`;
const TITLE = TIKTOK_TITEL;

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertSilvesterKraefte2026OverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · 490 statt 230`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Verbotszonen`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · NEUJAHR', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · 44 Tonnen`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SILV_SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertSilvesterKraefte2026SourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · VERGLEICH + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm}`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />, app: CAPTION},
			{label: '4 · ZONEN + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertSilvesterKraefte2026Szenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertSilvesterKraefte2026 {...erklaertKraefteDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
