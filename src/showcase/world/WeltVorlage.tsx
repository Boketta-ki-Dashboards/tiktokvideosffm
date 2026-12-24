import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {SafeAreaGuides} from '../../components/layout/SafeArea';
import {WeltAbschluss, WeltSzene} from '../../formats/frankfurt-erklaert/welt';
import {clamp} from '../../lib/animation';
import {ensureFontsLoaded} from '../../theme/fonts';
import {cameraPath, EpisodeClock, signatureFlyIn} from '../../world';

ensureFontsLoaded();

/**
 * Kopiervorlage für neue Folgen (Format B) mit Frankfurt World 2.0 – Platzhaltertexte, nicht zur Veröffentlichung.
 *
 * Szene 1 und 2 teilen sich EINE Fahrt in Episodenzeit: Die Überblendung ist deckungsgleich, die Kamera bremst am Schnitt nicht ab.
 * In `ErklaertFrame` setzt der Rahmen die `EpisodeClock` selbst; hier steht sie sichtbar, damit die Vorlage für sich allein läuft.
 */
export const VORLAGE = {szene: [96, 110, 120], blende: 12};
const BEGINN = [0, VORLAGE.szene[0] - VORLAGE.blende, VORLAGE.szene[0] + VORLAGE.szene[1] - 2 * VORLAGE.blende];
export const VORLAGE_FRAMES = BEGINN[2] + VORLAGE.szene[2];

/** Einstieg und zweite Szene: ein gemeinsamer Pfad (Preset oder eigene Schlüsselbilder mit `cameraPath`). */
const ANFLUG = signatureFlyIn({from: 0, dauer: BEGINN[2] + VORLAGE.blende, ausrollen: 0.12});
/** Beispiel für eigene Schlüsselbilder: fehlende Werte ergänzt die Engine, `halt: true` wäre ein bewusster Stopp. */
export const BEISPIEL_PFAD = cameraPath([
	{frame: 0, cam: {x: 420, y: 40, z: 20, pitch: 2, yaw: -73, f: 1500, cy: 1080}},
	{frame: 60, cam: {x: 260, y: 46, z: 30, pitch: 2.5, yaw: -71, f: 1450, cy: 1060}},
	{frame: 120, cam: {x: 90, y: 60, z: 20, pitch: 3.5, yaw: -68, f: 1400, cy: 1060}},
]);

const Titel: React.FC<{zeile: string; unter: string}> = ({zeile, unter}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 90, right: 160, top: 330, textAlign: 'center', fontFamily: 'Montserrat', color: '#fff', opacity: interpolate(f, [0, 8], [0, 1], clamp), textShadow: '0 4px 22px rgba(0,0,0,0.6)'}}>
			<div style={{fontWeight: 900, fontSize: 70, lineHeight: 1.02}}>{zeile}</div>
			<div style={{fontWeight: 700, fontSize: 36, marginTop: 14, color: '#FFD23F'}}>{unter}</div>
		</div>
	);
};
const Kennzeichnung: React.FC = () => <div style={{position: 'absolute', left: 64, top: 1130, padding: '7px 16px', borderRadius: 18, backgroundColor: 'rgba(8,14,44,0.7)', color: '#DCE6FF', fontFamily: 'Inter', fontWeight: 700, fontSize: 24}}>ILLUSTRATION</div>;

export const WeltVorlage: React.FC<{zonen?: boolean}> = ({zonen = true}) => {
	const szenen = useMemo(
		() => [
			<WeltSzene key="a" fahrt={ANFLUG} titelbereich={0.5}>
				<Titel zeile="TITEL DER FOLGE" unter="Beispiel / Platzhalter" />
				<Kennzeichnung />
			</WeltSzene>,
			<WeltSzene key="b" fahrt={ANFLUG} titelbereich={0.35}>
				<Titel zeile="ZWEITE SZENE" unter="gleiche Fahrt, kein Halt am Schnitt" />
				<Kennzeichnung />
			</WeltSzene>,
			<WeltAbschluss key="c" durationInFrames={VORLAGE.szene[2]} titelbereich={0.5}>
				<Titel zeile="KOMMENTARFRAGE?" unter="Beispiel / Platzhalter" />
				<Kennzeichnung />
			</WeltAbschluss>,
		],
		[],
	);
	return (
		<AbsoluteFill style={{backgroundColor: '#040818'}}>
			<TransitionSeries>
				{szenen.flatMap((s, i) => [
					...(i > 0 ? [<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({durationInFrames: VORLAGE.blende})} />] : []),
					<TransitionSeries.Sequence key={i} durationInFrames={VORLAGE.szene[i]}>
						<EpisodeClock from={BEGINN[i]}>{s}</EpisodeClock>
					</TransitionSeries.Sequence>,
				])}
			</TransitionSeries>
			{zonen ? <SafeAreaGuides /> : null}
		</AbsoluteFill>
	);
};
