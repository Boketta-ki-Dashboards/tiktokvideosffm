import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {VORSCHAU} from './content';
import {erklaertKlinikDefaultProps, FrankfurtErklaertAlkoholKlinik, KLINIK_EPISODE} from './FrankfurtErklaertAlkoholKlinik';
import {StatistikDashboard} from './scenes/Statistik';

ensureFontsLoaded();

const timeline = erklaertTimeline(KLINIK_EPISODE, erklaertKlinikDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame bei Anteil `frac` einer Szene. */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung (8 Frames) in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertKlinikDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene (Lehre aus Lauf #139/#140).
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Frankfurter_Skyline', frame: sceneAt('einstieg', 0.5)},
	{name: 'Klinikwelt', frame: sceneEnd('einstieg')},
	{name: 'Kennzahl_586', frame: sceneEnd('kennzahl')},
	{name: 'Verlauf_2022_2025', frame: sceneEnd('verlauf')},
	{name: 'Demografie_Studio', frame: sceneAt('demografie', 0.45)},
	{name: 'Aeltere_Jungen_Maedchen', frame: sceneEnd('demografie')},
	{name: 'Juengere_Altersgruppe', frame: sceneEnd('juengere')},
	{name: 'Hessenkarte_Frankfurt', frame: sceneAt('deutschland', 0) + 12},
	{name: 'Deutschlandvergleich', frame: sceneEnd('deutschland')},
	{name: 'Schulwelt_Klinikwelt', frame: sceneEnd('methodik')},
	{name: 'HaLT_Nordend', frame: sceneEnd('halt')},
	{name: 'Praevention_2027', frame: sceneEnd('praevention')},
	{name: 'Schluss_Skyline', frame: sceneEnd('schluss')},
];

/** Prüfframes: Kennzahl (dicht), Methodik (dichteste Szene), Deutschlandkarte; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneEnd('kennzahl'), busy: sceneEnd('methodik'), map: sceneEnd('deutschland'), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertAlkoholKlinik {...erklaertKlinikDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} – DAK-Zahlen für Hessen 2025 … mehr`;

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertAlkoholKlinikOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#29 · Weniger Alkohol, mehr Klinikfälle?"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · 586 vor der Klinik`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Schulwelt ↔ Klinikwelt`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · KARTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Hessen ↔ Deutschland + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertAlkoholKlinikSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#29 · Weniger Alkohol, mehr Klinikfälle?"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · KARTE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · METHODIK + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertAlkoholKlinikSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertAlkoholKlinik {...erklaertKlinikDefaultProps} timeline={timeline} />
		</Sequence>
	);
};

/** Infografik (Export FrankfurtRedNews_Alkoholvergiftungen_Hessen_Statistik_2025.png): eigenständiges Statistik-Dashboard (kein Videoframe). */
export const FrankfurtErklaertAlkoholKlinikInfografik: React.FC = () => <StatistikDashboard />;
