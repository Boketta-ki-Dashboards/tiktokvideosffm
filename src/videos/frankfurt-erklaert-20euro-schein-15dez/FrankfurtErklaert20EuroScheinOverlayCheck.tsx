import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {VORSCHAU} from './content';
import {SCHEIN_EPISODE, erklaert20EuroDefaultProps, FrankfurtErklaert20EuroSchein} from './FrankfurtErklaert20EuroSchein';

ensureFontsLoaded();

const timeline = erklaertTimeline(SCHEIN_EPISODE, erklaert20EuroDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame `back` Frames vor dem Szenenende – liegt vor der Überblendung in die nächste Szene. */
const sceneEnd = (id: string, back = 14) => {
	const s = scene(id);
	return s ? s.from + s.durationInFrames - back : 0;
};
/** Absoluter Frame eines Segmentbeginns (+ Versatz). */
const segAt = (id: string, plus = 0) => {
	const s = erklaert20EuroDefaultProps.voiceover.segments.find((x) => x.id === id);
	return s ? Math.round((s.startMs / 1000) * VIDEO.fps) + plus : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaert20EuroDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene.
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Titelbild_Skyline_EZB', frame: 15},
	{name: 'EZB_Hochhaus_Anflug', frame: segAt('b1', 56)},
	{name: 'Design_Reveal_Rueckseite', frame: segAt('b2', 70)},
	{name: 'Vorderseite_Bienenfresser', frame: segAt('c2', -6)},
	{name: 'Fluesse_und_Voegel', frame: segAt('c3', -8)},
	{name: 'Zehn_Entwuerfe', frame: segAt('d2', -6)},
	{name: 'Online_Umfrage', frame: segAt('d3', -10)},
	{name: 'EZB_Rat_Entwurf_H', frame: sceneEnd('auswahl')},
	{name: 'Europa_Institutionen', frame: segAt('e2', -6)},
	{name: 'Sechs_Scheine', frame: sceneEnd('europa')},
	{name: 'Zeitplan_2030er', frame: segAt('f2', -8)},
	{name: 'Abschluss_Skyline', frame: sceneEnd('fazit', 10)},
];

/** Prüfframes: Rückseite (ruhig), sechs Scheine (dicht), Zeitplan; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: segAt('b2', 70), busy: sceneEnd('europa'), map: segAt('f2', -8), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaert20EuroSchein {...erklaert20EuroDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = `${VORSCHAU} EZB-Hochhaus, Bienenfresser, Entwurf H … mehr`;
const TITLE = '#35 · Frankfurt kommt auf den neuen 20-Euro-Schein!';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaert20EuroScheinOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Rückseite (Gestaltungsentwurf)`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · sechs Rückseiten`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · ZEITPLAN', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Zeitplan + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SCHEIN_SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaert20EuroScheinSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title={TITLE}
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · RÜCKSEITE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm}`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />, app: CAPTION},
			{label: '4 · SECHS SCHEINE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaert20EuroScheinSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaert20EuroSchein {...erklaert20EuroDefaultProps} timeline={timeline} />
		</Sequence>
	);
};
