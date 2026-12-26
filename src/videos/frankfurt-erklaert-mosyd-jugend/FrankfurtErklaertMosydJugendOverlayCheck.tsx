import React from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {OverlayCheckSheet} from '../../formats/frankfurt-erklaert/OverlayCheck';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {erklaertJugendDefaultProps, FrankfurtErklaertMosydJugend, JUGEND_EPISODE} from './FrankfurtErklaertMosydJugend';

ensureFontsLoaded();

const timeline = erklaertTimeline(JUGEND_EPISODE, erklaertJugendDefaultProps.voiceover, VIDEO.fps);
const scene = (id: string) => timeline.scenes.find((x) => x.id === id);
/** Frame bei Anteil `frac` einer Szene. */
const sceneAt = (id: string, frac: number) => {
	const s = scene(id);
	return s ? s.from + Math.round(s.durationInFrames * frac) : 0;
};

/** Untertitel-Seiten wie im Video (TikTokSubtitles: 700 ms / 90 ms) – kürzeste (1 Zeile) und längste (2 Zeilen) Seite im Informationsteil. */
const pages = createTikTokStyleCaptions({captions: erklaertJugendDefaultProps.voiceover.captions, combineTokensWithinMilliseconds: 700, breakOnSilenceAfterMilliseconds: 90}).pages
	.map((p) => ({text: p.text.trim(), frame: Math.round((p.startMs / 1000) * VIDEO.fps) + 6}))
	.filter((p) => p.frame > 60 && p.frame < (scene('outro')?.from ?? 0));
const longest = pages.reduce((a, b) => (b.text.length > a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});
const shortest = pages.filter((p) => p.text.length >= 4).reduce((a, b) => (b.text.length < a.text.length ? b : a), pages[0] ?? {text: '', frame: 0});

/** Vollständig aufgebauter Generationenvergleich (Aufbau ≤ 1,4 s, danach ruhig) – derselbe Frame wird als Infografik-PNG exportiert. */
export const GENERATION_FRAME = sceneAt('bilanz', 0.86);

/**
 * Repräsentative Videoframes (Qualitätskontrolle, Export *_SZENE_<Name>.png) – Reihenfolge = `szenenbilder` in config/videos.json.
 * Jeder Frame liegt vor der Überblendung in die nächste Szene (Lauf #139: Abstinenz bei 0,95 schon in der Überblendung; „Skyline_2026“ zeigte die
 * herunterzählende Jahreszahl „2020“ → jetzt Ende der Zeitreise mit 2026 und 28 %).
 */
export const SZENENBILDER: {name: string; frame: number}[] = [
	{name: 'Skyline_2026', frame: sceneAt('zeitreise', 0.93)},
	{name: 'Zeitreise', frame: sceneAt('zeitreise', 0.24)},
	{name: 'Skyline_2002_Abstinenz', frame: sceneAt('zeitreise', 0.66)},
	{name: 'Schulwelt_Stichprobe', frame: sceneAt('studie', 0.95)},
	{name: 'Abstinenz_100_Personen', frame: sceneAt('abstinenz', 0.82)},
	{name: 'Alkohol_Vergleich', frame: sceneAt('alkohol', 0.97)},
	{name: 'Cannabis_Vergleich', frame: sceneAt('cannabis', 0.97)},
	{name: 'Zigaretten_EProdukte', frame: sceneAt('nikotin', 0.97)},
	{name: 'Erklaerungsansaetze', frame: sceneAt('gruende', 0.95)},
	{name: 'Digitale_Lebenswelt', frame: sceneAt('medien', 0.95)},
	{name: 'Psychische_Belastungen', frame: sceneAt('psyche', 0.95)},
	{name: 'Generationenvergleich', frame: GENERATION_FRAME},
];

/** Prüfframes: Zeitreise (2002), Gründe (dichteste Szene), Cannabis; Untertitel 1- und 2-zeilig. */
export const OVERLAY_CHECK_FRAMES = {calm: sceneAt('zeitreise', 0.66), busy: sceneAt('gruende', 0.95), map: sceneAt('cannabis', 0.97), oneLine: shortest.frame, twoLines: longest.frame} as const;
export const SUBTITLE_SAMPLES = {oneLine: shortest.text, twoLines: longest.text} as const;

const Frame: React.FC<{at: number}> = ({at}) => (
	<Sequence from={-at}>
		<FrankfurtErklaertMosydJugend {...erklaertJugendDefaultProps} timeline={timeline} />
	</Sequence>
);

const CAPTION = 'FRANKFURTS JUGEND 2002 VS. 2026 – WIE SICH EINE GENERATION VERÄNDERT … mehr';

/** Serien-Overlay-Prüfung (Export …_OVERLAY_PRUEFUNG.png, nicht zur Veröffentlichung). */
export const FrankfurtErklaertMosydJugendOverlayCheck: React.FC = () => (
	<OverlayCheckSheet
		title="#28 · Frankfurts Jugend 2002 vs. 2026"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · ROHFRAME', sub: `Frame ${OVERLAY_CHECK_FRAMES.calm} · Zeitreise 2002`, node: <Frame at={OVERLAY_CHECK_FRAMES.calm} />},
			{label: '2 · SUCHLEISTE', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy} · Erklärungswelten`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, search: true},
			{label: '3 · CANNABIS', sub: `Frame ${OVERLAY_CHECK_FRAMES.map} · Säulen + Suchleiste`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, search: true},
		]}
	/>
);

/** Größe des Quellen-Prüfbogens (vier Ansichten). */
export const SOURCE_CHECK_SIZE = {width: 2280, height: 1180} as const;

/** Quellenzeilen-Prüfung (Export …_QUELLEN_PRUEFUNG.png). */
export const FrankfurtErklaertMosydJugendSourceCheck: React.FC = () => (
	<OverlayCheckSheet
		heading="QUELLENZEILEN-PRÜFUNG"
		note="Prüfansicht – App-Elemente nur simuliert, nicht im Video"
		title="#28 · Frankfurts Jugend 2002 vs. 2026"
		handle={handleWithAt('news')}
		panels={[
			{label: '1 · UNTERTITEL 1 ZEILE', sub: `Frame ${OVERLAY_CHECK_FRAMES.oneLine} · „${SUBTITLE_SAMPLES.oneLine}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.oneLine} />, zones: true},
			{label: '2 · UNTERTITEL 2 ZEILEN', sub: `Frame ${OVERLAY_CHECK_FRAMES.twoLines} · „${SUBTITLE_SAMPLES.twoLines}“`, node: <Frame at={OVERLAY_CHECK_FRAMES.twoLines} />, zones: true},
			{label: '3 · CANNABIS + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.map}`, node: <Frame at={OVERLAY_CHECK_FRAMES.map} />, app: CAPTION},
			{label: '4 · GRÜNDE + APP', sub: `Frame ${OVERLAY_CHECK_FRAMES.busy}`, node: <Frame at={OVERLAY_CHECK_FRAMES.busy} />, app: CAPTION},
		]}
	/>
);

/** Szenenbilder: Frame i dieser Komposition = Videoframe SZENENBILDER[i] (für `remotion still --frame=i`). */
export const FrankfurtErklaertMosydJugendSzenenbilder: React.FC = () => {
	const i = useCurrentFrame();
	const target = SZENENBILDER[Math.min(i, SZENENBILDER.length - 1)].frame;
	return (
		<Sequence from={i - target}>
			<FrankfurtErklaertMosydJugend {...erklaertJugendDefaultProps} timeline={timeline} />
		</Sequence>
	);
};

/**
 * Infografik (Export FrankfurtRedNews_MoSyD_Generationenvergleich_2002_2026.png): exakt der vollständig aufgebaute Generationenvergleich aus dem Video
 * (gleiche Remotion-Grafik, mit Untertitel und Quellenzeile dieses Frames).
 */
export const FrankfurtErklaertMosydJugendInfografik: React.FC = () => <Frame at={GENERATION_FRAME} />;
