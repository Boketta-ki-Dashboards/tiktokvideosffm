import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertAchtDefaultProps, FrankfurtErklaertAchtPolizisten, ACHT_EPISODE} from './FrankfurtErklaertAchtPolizisten';

ensureFontsLoaded();

const timeline = erklaertTimeline(ACHT_EPISODE, erklaertAchtDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `sec` Sekunden vor dem Ende einer Szene (bzw. Anteil `frac` der Szene). */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertAchtDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png): Skyline/Zeil mit Revier, Ermittlungs-Zeitleiste, drei Anklage-Akten,
 * Verzweigung 18 → 8 | 10, Dienstrecht-Dashboard, Neuaufstellung am Revier, Prozessübersicht „Anklage ≠ Verurteilung“.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_Revier', frame: sceneAt('einstieg', 0.84)},
	{name: 'Ermittlungs_Zeitleiste', frame: sceneAt('ermittlung', 0.95)},
	{name: 'Anklage_1', frame: sceneAt('anklage1', 0.95)},
	{name: 'Anklage_2', frame: sceneAt('anklage2', 0.93)},
	{name: 'Anklage_3', frame: sceneAt('anklage3', 0.95)},
	{name: 'Verzweigung_18_8_10', frame: sceneAt('ergebnis', 0.96)},
	{name: 'Dienstrecht', frame: sceneAt('dienstrecht', 0.96)},
	{name: 'Neuaufstellung', frame: sceneAt('neuaufstellung', 0.93)},
	{name: 'Verfahren', frame: sceneAt('verfahren', 0.92)},
];

/** Prüfframes: Einstieg (Revier), Anklage 1 (dichteste Akte), Dienstrecht-Dashboard; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('einstieg', 0.9), busy: sceneAt('anklage1', 0.95), map: sceneAt('dienstrecht', 0.96), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertAchtPolizisten {...erklaertAchtDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = '8 POLIZISTEN ANGEKLAGT – WAS WIRD IHNEN VORGEWORFEN? … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertAchtPolizistenOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#24 · 8 Polizisten angeklagt"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Zeil + Revier`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Anklage 1`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · DIENSTRECHT', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Dashboard + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertAchtPolizistenSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#24 · 8 Polizisten angeklagt"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · DIENSTRECHT + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · ANKLAGE 1 + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertAchtPolizistenSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertAchtPolizisten {...erklaertAchtDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
