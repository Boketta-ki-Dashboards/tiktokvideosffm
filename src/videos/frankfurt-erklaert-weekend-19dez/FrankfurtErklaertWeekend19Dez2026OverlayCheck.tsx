import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {VORSCHAU} from './content';
import {erklaertWeekendDefaultProps, FrankfurtErklaertWeekend19Dez2026, WEEKEND_EPISODE} from './FrankfurtErklaertWeekend19Dez2026';

ensureFontsLoaded();

const timeline = erklaertTimeline(WEEKEND_EPISODE, erklaertWeekendDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};
/** Absoluter Frame eines Segmentbeginns (+ Versatz). */
const segAt = (id: string, plus = 0) => {
	const s = erklaertWeekendDefaultProps.voiceover.segments.find((x) => x.id === id);
	return s ? Math.round((s.startMs / 1000) * VIDEO.fps) + plus : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertWeekendDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Titelbild_Wochenende', frame: 15},
	{name: 'Wochenendkalender', frame: sceneEnd('einstieg', 24)},
	{name: 'Stadion_Ankunft', frame: sceneEnd('stadion', 10)},
	{name: 'Stadionkonzert_500', frame: sceneEnd('konzert')},
	{name: 'Zeiten_Einlass_Beginn', frame: sceneEnd('zeiten', 10)},
	{name: 'Ticketpreise_Oberrang', frame: sceneEnd('tickets')},
	{name: 'Kombiticket', frame: sceneEnd('kombi', 10)},
	{name: 'Gutleut_Karte', frame: sceneEnd('gutleut')},
	{name: 'Zwei_Buehnen_7_Acts', frame: sceneEnd('buehnen', 10)},
	{name: 'Eintritt_frei', frame: sceneEnd('frei', 10)},
	{name: 'Radio_x', frame: sceneEnd('radio', 10)},
	{name: 'Wochenenduebersicht', frame: segAt('d1', 86)},
];

/** Prüfframes: Stadionkonzert (dicht), Ticketpreise (dicht), Gutleut-Karte; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneEnd('konzert'), busy: sceneEnd('tickets'), map: sceneEnd('gutleut'), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertWeekend19Dez2026 {...erklaertWeekendDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} hr3 Weihnachtssingen, Live-Show im Gutleut … mehr`;
const TITLE = 'Was geht dieses Wochenende in Frankfurt? Ein Tipp ist sogar gratis!';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertWeekend19Dez2026OverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Stadionkonzert`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Ticketpreise`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · GUTLEUT-KARTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Karte + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const WEEKEND_SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertWeekend19Dez2026SourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · STADIONKONZERT + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm}`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />, app: CAPTION},
			{label: '4 · TICKETPREISE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertWeekend19Dez2026Szenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertWeekend19Dez2026 {...erklaertWeekendDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
