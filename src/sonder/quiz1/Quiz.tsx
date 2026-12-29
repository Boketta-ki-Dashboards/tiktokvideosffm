import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx, SfxProvider} from '../../components/audio/Sfx';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {TikTokSubtitles} from '../../components/subtitles/TikTokSubtitles';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FONTS} from '../../theme/tokens';
import {cameraPath, FrankfurtWorld} from '../../world';
import {landmarke} from '../../world/landmarks';
import {lookAt, type V3, type WorldCam} from '../../world/math';
import manifest from '../../videos/frankfurt-quiz-folge-1/voiceover.json';

ensureFontsLoaded();

const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const seg = Object.fromEntries(manifest.segments.map((s) => [s.id, {von: Math.round((s.startMs / 1000) * FPS), bis: Math.round((s.endMs / 1000) * FPS)}]));
export const DAUER = seg.o3.bis + 36;
const GELB = '#FFD23F';
const ROT = '#FF3B4E';
const GRUEN = '#2FD673';

const FRAGEN = [
	{id: 'q1', r: 'r1', kategorie: 'DEUTSCHRAP', frage: 'Auf wessen Album „Unzensiert“ erschien der Track „069“?', a: ['Haftbefehl', 'Azad', 'Reezy'], richtig: 0},
	{id: 'q2', r: 'r2', kategorie: 'STADTLEBEN', frage: 'Wie heißt der Park mit dem großen Skatepark neben der EZB?', a: ['Ostpark', 'Hafenpark', 'Rebstockpark'], richtig: 1},
	{id: 'q3', r: 'r3', kategorie: 'EINTRACHT', frage: 'Wer verwandelte 2022 den entscheidenden Elfmeter?', a: ['Filip Kostić', 'Daichi Kamada', 'Rafael Borré'], richtig: 2},
	{id: 'q4', r: 'r4', kategorie: 'UNTERGRUND', frage: 'Welche U-Bahn hält an der Konsti UND am Hauptbahnhof?', a: ['U4', 'U6', 'U7'], richtig: 0},
	{id: 'q5', r: 'r5', kategorie: 'ENDGEGNER', frage: 'In welchem Stadtteil steht der „Ginnheimer Spargel“ wirklich?', a: ['Ginnheim', 'Bockenheim', 'Westend'], richtig: 1},
];

/** EINE Kamerafahrt über dem Main; Ende = Anfang (Loop). */
const blick = (pos: V3, ziel: V3, f: number): WorldCam => ({x: pos[0], y: pos[1], z: pos[2], ...lookAt(pos, ziel), f, cy: 1050});
const SKY: V3 = [-650, 115, 330];
const L = (id: Parameters<typeof landmarke>[0], h: number): V3 => [landmarke(id).x, h, landmarke(id).z];
const START = blick([-330, 62, -250], SKY, 1050);
export const PFAD = cameraPath(
	[
		{frame: 0, cam: START},
		{frame: seg.q1.von, cam: blick([-140, 76, -215], SKY, 1350)},
		{frame: seg.q2.von, cam: blick([150, 92, -180], L('ezb', 90), 1500)},
		{frame: seg.q3.von, cam: blick([420, 104, -150], SKY, 1450)},
		{frame: seg.q4.von, cam: blick([660, 80, -60], L('dom', 60), 1500)},
		{frame: seg.q5.von, cam: blick([860, 122, -118], SKY, 1850)},
		{frame: seg.o1.von, cam: blick([520, 108, -150], SKY, 1400)},
		{frame: DAUER - 1, cam: START},
	],
	{start: 'fahrt', ende: 'fahrt'},
);

const Text3D: React.FC<{children: React.ReactNode; size: number; color?: string}> = ({children, size, color = '#FFFFFF'}) => (
	<div style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: size, lineHeight: 1.04, textAlign: 'center', color, textShadow: `0 3px 0 rgba(0,0,0,0.55), 0 6px 0 rgba(0,0,0,0.35), 0 14px 34px rgba(0,0,0,0.85)`}}>{children}</div>
);

const Titel: React.FC<{op: number; wachsen?: number}> = ({op, wachsen = 1}) =>
	op <= 0.01 ? null : (
		<div style={{position: 'absolute', left: 60, right: 60, top: 430, opacity: op, scale: String(wachsen)}}>
			<div style={{display: 'flex', justifyContent: 'center', marginBottom: 26}}>
				<span style={{padding: '8px 22px', borderRadius: 14, background: ROT, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: '#FFF'}}>DAS FRANKFURT-QUIZ</span>
			</div>
			<Text3D size={76}>WIE GUT KENNST DU</Text3D>
			<Text3D size={140} color={GELB}>FRANKFURT</Text3D>
			<Text3D size={110}>WIRKLICH?</Text3D>
			<div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, marginTop: 34}}>
				<BrandLogo size={62} />
				<span style={{fontFamily: FONTS.heading, fontWeight: 800, fontSize: 32, color: '#FFF', textShadow: '0 2px 10px #000'}}>{handleWithAt('news')}</span>
			</div>
		</div>
	);

/** Nur im Titelbild: Quiz-Grafik unter dem Titel (Fragezeichen, Antwortkarten A/B/C, Countdown). */
const QuizGrafik: React.FC = () => (
	<div style={{position: 'absolute', left: 110, width: 860, top: 1030, height: 440}}>
		<div style={{position: 'absolute', left: 290, top: -18, width: 280, height: 280, borderRadius: 140, background: 'radial-gradient(circle at 35% 30%, #FF7784, #D81F33)', border: '9px solid #FFF', boxShadow: '0 0 90px rgba(255,59,78,0.75), 0 24px 44px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 210, color: '#FFF', textShadow: '0 8px 0 rgba(0,0,0,0.35)', zIndex: 2}}>?</div>
		{[{k: 'A', x: 0, y: 70, r: -9}, {k: 'B', x: 205, y: 300, r: 0}, {k: 'C', x: 590, y: 70, r: 9}].map((c) => (
			<div key={c.k} style={{position: 'absolute', left: c.x, top: c.y, width: c.k === 'B' ? 450 : 270, height: 112, rotate: `${c.r}deg`, borderRadius: 30, background: c.k === 'B' ? GRUEN : 'rgba(9,16,42,0.95)', border: `4px solid ${c.k === 'B' ? '#B9FFD6' : '#FFFFFF88'}`, boxShadow: c.k === 'B' ? `0 0 56px ${GRUEN}99` : '0 18px 36px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 20px', boxSizing: 'border-box', zIndex: c.k === 'B' ? 3 : 1}}>
				<span style={{flexShrink: 0, width: 72, height: 72, borderRadius: 20, background: c.k === 'B' ? '#FFF' : GELB, color: c.k === 'B' ? '#0E7A3C' : '#0B1236', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 44}}>{c.k}</span>
				<span style={{fontFamily: FONTS.heading, fontWeight: 900, whiteSpace: 'nowrap', fontSize: 50, color: c.k === 'B' ? '#05250F' : '#FFF', letterSpacing: 3}}>{c.k === 'B' ? 'RICHTIG?' : '???'}</span>
			</div>
		))}
		<div style={{position: 'absolute', left: 150, top: 444, width: 560, display: 'flex', justifyContent: 'center'}}>
			<span style={{padding: '12px 30px', borderRadius: 40, background: GELB, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 36, color: '#0B1236', whiteSpace: 'nowrap', boxShadow: '0 14px 30px rgba(0,0,0,0.55)'}}>5 FRAGEN · 1 ENDGEGNER</span>
		</div>
	</div>
);

const Frage: React.FC<{i: number; frame: number}> = ({i, frame}) => {
	const q = FRAGEN[i];
	const von = seg[q.id].von;
	const loes = seg[q.r].von;
	const ende = i === 4 ? seg.o1.von : i === 3 ? seg.e1.von : seg[FRAGEN[i + 1].id].von;
	if (frame < von - 4 || frame >= ende + 2) return null;
	const aus = interpolate(frame, [ende - 7, ende], [1, 0], clamp);
	const rein = spring({frame: frame - von + 3, fps: FPS, config: {damping: 14, stiffness: 160}});
	const ab = seg[q.id].bis + 2;
	const zeigen = frame >= loes - 1;
	const rest = Math.max(0, loes - frame);
	const uhr = frame >= ab && !zeigen;
	const boss = i === 4;
	return (
		<div style={{opacity: aus, translate: `${(1 - aus) * -90}px 0`}}>
			<div style={{position: 'absolute', left: 64, width: 866, top: 372, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: Math.min(1, rein * 1.6), translate: `0 ${(1 - rein) * 60}px`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
					<span style={{width: 92, height: 92, borderRadius: 46, background: boss ? ROT : GELB, color: boss ? '#FFF' : '#0B1236', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 54, boxShadow: `0 0 40px ${boss ? ROT : GELB}88`, scale: String(boss ? 1 + 0.05 * Math.sin(frame / 4) : 1)}}>{i + 1}</span>
					<span style={{padding: '8px 20px', borderRadius: 14, border: `3px solid ${boss ? ROT : '#FFFFFF66'}`, background: 'rgba(6,12,30,0.85)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: boss ? '#FF8A96' : '#FFF'}}>{q.kategorie}</span>
				</div>
				<div style={{minHeight: 190, display: 'flex', alignItems: 'center'}}>
					<Text3D size={56}>{q.frage}</Text3D>
				</div>
			</div>
			{q.a.map((a, k) => {
				const an = spring({frame: frame - von - 14 - k * 10, fps: FPS, config: {damping: 13, stiffness: 170}});
				const gut = k === q.richtig;
				const treffer = zeigen && gut ? spring({frame: frame - loes + 1, fps: FPS, config: {damping: 9, stiffness: 190}}) : 0;
				return (
					<div key={a} style={{position: 'absolute', left: 80, width: 834, top: 760 + k * 134, height: 112, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 24, padding: '0 22px', boxSizing: 'border-box', opacity: Math.min(1, an * 1.5) * (zeigen && !gut ? 0.34 : 1), translate: `${(1 - an) * (k % 2 ? 160 : -160)}px 0`, scale: String(1 + 0.055 * treffer), background: zeigen && gut ? GRUEN : 'rgba(9,16,42,0.9)', border: `3px solid ${zeigen && gut ? '#B9FFD6' : boss ? '#FF3B4E99' : '#FFFFFF44'}`, boxShadow: zeigen && gut ? `0 0 60px ${GRUEN}99` : '0 16px 36px rgba(0,0,0,0.5)'}}>
						<span style={{width: 72, height: 72, borderRadius: 20, background: zeigen && gut ? '#FFF' : boss ? ROT : GELB, color: zeigen && gut ? '#0E7A3C' : boss ? '#FFF' : '#0B1236', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40}}>{zeigen && gut ? '✓' : 'ABC'[k]}</span>
						<span style={{fontFamily: FONTS.heading, fontWeight: 900, fontSize: 48, color: zeigen && gut ? '#05250F' : '#FFF'}}>{a}</span>
					</div>
				);
			})}
			{uhr ? (
				<div style={{position: 'absolute', left: 80, width: 834, top: 1178, display: 'flex', alignItems: 'center', gap: 20}}>
					<div style={{flex: 1, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}>
						<div style={{width: `${(rest / (loes - ab)) * 100}%`, height: '100%', borderRadius: 13, background: rest < 40 ? ROT : GELB, boxShadow: `0 0 20px ${rest < 40 ? ROT : GELB}`}} />
					</div>
					<span style={{width: 76, textAlign: 'right', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 68, color: rest < 40 ? ROT : GELB, scale: String(1 + 0.18 * Math.max(0, 1 - (rest % 30 > 0 ? 30 - (rest % 30) : 0) / 8)), textShadow: '0 4px 14px #000'}}>{Math.min(4, Math.ceil(rest / 30))}</span>
				</div>
			) : null}
			<Sfx name="whoosh.short" at={von} />
			{q.a.map((a, k) => (
				<Sfx key={a} name="data.click" at={von + 14 + k * 10} />
			))}
			{[4, 3, 2, 1].map((s) => (loes - s * 30 >= ab ? <Sfx key={s} name="counter.tick" at={loes - s * 30} volume={1.4} /> : null))}
			<Sfx name="reveal.accent" at={loes} />
		</div>
	);
};

export const Quiz: React.FC<{thumb?: boolean}> = ({thumb = false}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const boss = interpolate(frame, [seg.e1.von - 8, seg.e1.von + 8, seg.o1.von - 8, seg.o1.von + 8], [0, 1, 1, 0], clamp);
	const titelAuf = interpolate(frame, [seg.q1.von - 8, seg.q1.von], [1, 0], clamp);
	const loop = interpolate(frame, [DAUER - 16, DAUER - 2], [0, 1], clamp);
	const ende = spring({frame: frame - seg.o1.von, fps, config: {damping: 13, stiffness: 150}});
	const fragezeichen = spring({frame: frame - seg.o1.von - 40, fps, config: {damping: 9, stiffness: 160}});
	const eSp = spring({frame: frame - seg.e1.von, fps, config: {damping: 11, stiffness: 170}});
	const ohneFrage = manifest.captions.filter((c) => !FRAGEN.some((q) => c.startMs >= (seg[q.id].von / FPS) * 1000 - 20 && c.startMs < (seg[q.r].von / FPS) * 1000 - 60));
	return (
		<SfxProvider enabled engine="v1">
			<AbsoluteFill style={{backgroundColor: '#040818', overflow: 'hidden'}}>
				<FrankfurtWorld camera={PFAD.at(frame)} t={frame} licht={['blueHour', 'night', Math.max(0.55, boss)]} jahreszeit="winter" />
				<AbsoluteFill style={{background: 'linear-gradient(rgba(4,8,24,0.72) 0%, rgba(4,8,24,0.55) 40%, rgba(4,8,24,0.5) 62%, rgba(4,8,24,0.85) 100%)'}} />
				<AbsoluteFill style={{opacity: boss, background: 'radial-gradient(ellipse at 50% 45%, rgba(60,0,20,0.15) 30%, rgba(150,0,30,0.55) 100%)'}} />
				<Titel op={titelAuf} wachsen={1 + 0.04 * interpolate(frame, [0, seg.q1.von], [0, 1], clamp)} />
				{frame >= seg.q1.von - 8 && frame < seg.o1.von ? (
					<div style={{position: 'absolute', left: 64, right: 48, top: 272, height: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<span style={{display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px 0 8px', height: 70, borderRadius: 35, background: 'rgba(6,12,30,0.88)', fontFamily: FONTS.heading, fontWeight: 900, fontSize: 26, color: '#FFF'}}>
							<BrandLogo size={54} />
							FRANKFURT-QUIZ
						</span>
						<span style={{display: 'flex', gap: 10}}>
							{FRAGEN.map((q) => (
								<span key={q.id} style={{width: 26, height: 26, borderRadius: 13, background: frame >= seg[q.r].von ? GRUEN : frame >= seg[q.id].von ? GELB : 'rgba(255,255,255,0.3)'}} />
							))}
						</span>
					</div>
				) : null}
				{FRAGEN.map((q, i) => (
					<Frage key={q.id} i={i} frame={frame} />
				))}
				{frame >= seg.e1.von && frame < seg.q5.von - 4 ? (
					<div style={{position: 'absolute', left: 40, right: 40, top: 660, opacity: Math.min(1, eSp * 2), scale: String(2 - eSp)}}>
						<Text3D size={70}>JETZT KOMMT DER</Text3D>
						<Text3D size={150} color={ROT}>ENDGEGNER</Text3D>
					</div>
				) : null}
				{frame >= seg.o1.von ? (
					<div style={{position: 'absolute', left: 60, right: 60, top: 440, opacity: (1 - loop) * Math.min(1, ende * 1.5), translate: `0 ${(1 - ende) * 60}px`}}>
						<Text3D size={92}>WIE VIELE HATTEST DU</Text3D>
						<Text3D size={124} color={GELB}>RICHTIG?</Text3D>
						<div style={{marginTop: 40, scale: String(fragezeichen * (1 + 0.03 * Math.sin(frame / 6)))}}>
							<Text3D size={270}>?/5</Text3D>
						</div>
						<div style={{display: 'flex', justifyContent: 'center', marginTop: 24}}>
							<span style={{padding: '12px 30px', borderRadius: 18, background: ROT, fontFamily: FONTS.heading, fontWeight: 900, fontSize: 40, color: '#FFF'}}>AB IN DIE KOMMENTARE</span>
						</div>
					</div>
				) : null}
				<Titel op={loop} />
				{thumb ? <QuizGrafik /> : null}
				{thumb ? null : <TikTokSubtitles captions={ohneFrage} bottom={480} />}
				<Audio src={staticFile(manifest.audioFile)} volume={0.95} />
				<Sfx name="reveal.accent" at={2} />
				<Sfx name="whoosh.reverse" at={seg.e1.von} />
				<Sfx name="impact.deep" at={seg.q5.von} />
				<Sfx name="whoosh.soft" at={seg.o1.von} />
				<Sfx name="notify.soft" at={seg.o1.von + 40} />
			</AbsoluteFill>
		</SfxProvider>
	);
};
