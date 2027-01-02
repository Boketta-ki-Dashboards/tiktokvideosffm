import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertExplosionDefaultProps, FrankfurtErklaertExplosionBerger, EXPLOSION_EPISODE} from './FrankfurtErklaertExplosionBerger';

ensureFontsLoaded();

const timeline = erklaertTimeline(EXPLOSION_EPISODE, erklaertExplosionDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `sec` Sekunden vor dem Ende einer Szene (bzw. Anteil `frac` der Szene). */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertExplosionDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png): Skyline/Nordend-Straße, Lokal-Front mit Status, September-Karte
 * Rhein-Main, November-Zeitleiste, Violence as a Service, Prävention/Hilfe, Dashboard Hessen 117 · 31 · 65, IMK Hamburg, Bestätigt/Offen.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Nordend', frame: sceneAt('einstieg', 0.86)},
	{name: 'Lokal_Status', frame: sceneAt('lokal', 0.95)},
	{name: 'September_RheinMain', frame: sceneAt('september', 0.95)},
	{name: 'November_Zeitleiste', frame: sceneAt('november', 0.95)},
	{name: 'Violence_as_a_Service', frame: sceneAt('vaas', 0.95)},
	{name: 'Praevention', frame: sceneAt('praevention', 0.95)},
	{name: 'Dashboard_Hessen', frame: sceneAt('statistik', 0.96)},
	{name: 'IMK_Hamburg', frame: sceneAt('imk', 0.95)},
	{name: 'Bestaetigt_Offen', frame: sceneAt('offen', 0.92)},
];

/** Prüfframes: Nordend-Straße, IMK (dichteste Szene: Karte + zwei Spalten), Dashboard; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('einstieg', 0.9), busy: sceneAt('imk', 0.95), map: sceneAt('statistik', 0.96), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertExplosionBerger {...erklaertExplosionDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'SCHON WIEDER EINE EXPLOSION – GEWALT AUF BESTELLUNG? … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertExplosionBergerOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#25 · Erneute Explosion Berger Straße"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Nordend-Straße`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · IMK + Maßnahmen`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · DASHBOARD', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · 117 · 31 · 65 + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertExplosionBergerSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#25 · Erneute Explosion Berger Straße"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · DASHBOARD + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · IMK + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertExplosionBergerSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertExplosionBerger {...erklaertExplosionDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
