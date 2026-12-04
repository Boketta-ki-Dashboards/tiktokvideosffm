import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertKonferenzDefaultProps, FrankfurtErklaertGenZKonferenz, KONFERENZ_EPISODE} from './FrankfurtErklaertGenZKonferenz';

ensureFontsLoaded();

const timeline = erklaertTimeline(KONFERENZ_EPISODE, erklaertKonferenzDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame bei Anteil `frac` einer Szene. */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertKonferenzDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Bockenheim', frame: sceneAt('einstieg', 0.9)},
	{name: 'Deutschlandkarte_Konferenz', frame: sceneAt('karte', 0.95)},
	{name: 'Konferenz_Workshops', frame: sceneAt('konferenz', 0.42)},
	{name: 'Zeitleiste', frame: sceneAt('zeitleiste', 0.95)},
	{name: 'Vergleich_20November', frame: sceneAt('vergleich', 0.96)},
	{name: 'Organisationen', frame: sceneAt('struktur', 0.95)},
	{name: 'Staedtezahl_73_34_35', frame: sceneAt('staedte', 0.96)},
	{name: 'Frankfurt_Planungsstand', frame: sceneAt('frankfurt', 0.95)},
	{name: 'Kalender_Offen', frame: sceneAt('offen', 0.93)},
];

/** Prüfframes: Bockenheim-Straße, Frankfurt-Vergleich (dichteste Szene), Städtekarte; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('einstieg', 0.9), busy: sceneAt('frankfurt', 0.95), map: sceneAt('staedte', 0.96), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertGenZKonferenz {...erklaertKonferenzDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'GEN Z TRIFFT SICH IN FRANKFURT – BUNDESWEITE KONFERENZ … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertGenZKonferenzOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#26 · Gen Z regelt: Bundesweite Konferenz"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Bockenheim`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · zwei Websites`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · KARTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · 73 → 34 → 35 + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertGenZKonferenzSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#26 · Gen Z regelt: Bundesweite Konferenz"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · KARTE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · WEBSITES + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertGenZKonferenzSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertGenZKonferenz {...erklaertKonferenzDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
