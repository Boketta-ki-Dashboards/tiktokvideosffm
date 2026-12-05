import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertFanzineDefaultProps, FrankfurtErklaertEintrachtFanzine, FANZINE_EPISODE} from './FrankfurtErklaertEintrachtFanzine';

ensureFontsLoaded();

const timeline = erklaertTimeline(FANZINE_EPISODE, erklaertFanzineDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame bei Anteil `frac` einer Szene. */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertFanzineDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Waldstadion', frame: sceneAt('einstieg', 0.42)},
	{name: 'Stadion_Stuttgart_Datum', frame: sceneAt('stuttgart', 0.95)},
	{name: 'PAOK_Datum', frame: sceneAt('paok', 0.95)},
	{name: 'Fanzine_Modell', frame: sceneAt('einstieg', 0.96)},
	{name: 'Auflage_3500', frame: sceneAt('auflage', 0.95)},
	{name: 'Vorwuerfe', frame: sceneAt('vorwuerfe', 0.95)},
	{name: 'Zeitleiste', frame: sceneAt('zeitleiste', 0.95)},
	{name: 'Gerichtliches_Verfahren', frame: sceneAt('verfahren', 0.95)},
	{name: 'Unschuldsvermutung', frame: sceneAt('unschuld', 0.95)},
];

/** Prüfframes: Stadion + Heftmodell, Vorwürfe-Akte (dichteste Szene), Zeitleiste; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('einstieg', 0.96), busy: sceneAt('vorwuerfe', 0.95), map: sceneAt('zeitleiste', 0.95), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertEintrachtFanzine {...erklaertFanzineDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'EINTRACHT-FANZINE VOR GERICHT? – ANKLAGE WEGEN TEXT VON 2023 … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertEintrachtFanzineOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#27 · Eintracht-Fanzine vor Gericht?"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Stadion + Heftmodell`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Vorwürfe-Akte`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · ZEITLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Zeitleiste + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertEintrachtFanzineSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#27 · Eintracht-Fanzine vor Gericht?"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · ZEITLEISTE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · AKTE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertEintrachtFanzineSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertEintrachtFanzine {...erklaertFanzineDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
