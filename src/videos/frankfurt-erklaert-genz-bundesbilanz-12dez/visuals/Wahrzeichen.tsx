import React from 'react';
import {withAlpha} from '../../../lib/color';

/**
 * Stilisierte Wahrzeichen-Silhouetten als Ortsmarken über der Deutschlandkarte (#33): Nürnberg (Burg mit Rundturm), München (Kirche mit
 * zwei Kuppeltürmen), Augsburg (Rathaus mit Zwiebeltürmen + schlanker Turm), Köln (gotische Doppelturmfassade).
 * Bewusst vereinfacht, nicht maßstäblich – im Bild immer als ILLUSTRATION gekennzeichnet; kein Nachbau, keine Fotos.
 */
export type WahrzeichenId = 'nuernberg' | 'muenchen' | 'augsburg' | 'koeln';

const W = 160;
const H = 150;

const Fill: React.FC<{id: string; color: string}> = ({id, color}) => (
	<defs>
		<linearGradient id={`wz-${id}`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stopColor="#3A4C8E" />
			<stop offset="1" stopColor="#141C44" />
		</linearGradient>
		<linearGradient id={`wz-rim-${id}`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stopColor={withAlpha(color, 0.9)} />
			<stop offset="1" stopColor={withAlpha('#FFFFFF', 0.4)} />
		</linearGradient>
	</defs>
);

const Win: React.FC<{x: number; y: number; w?: number; h?: number}> = ({x, y, w = 4, h = 7}) => <rect x={x} y={y} width={w} height={h} rx={1} fill="#FFD9A0" opacity={0.85} />;

const Nuernberg: React.FC<{color: string}> = ({color}) => (
	<>
		<Fill id="nue" color={color} />
		{/* Felsen */}
		<path d="M4 150 L18 118 L40 110 L70 114 L102 106 L130 112 L152 126 L158 150 Z" fill="#1A2350" stroke={withAlpha(color, 0.5)} strokeWidth={1.5} />
		{/* Mauer + Palas */}
		<path d="M24 114 L24 92 L58 92 L58 74 L72 60 L86 74 L86 92 L120 92 L120 106 Z" fill="url(#wz-nue)" stroke="url(#wz-rim-nue)" strokeWidth={2} strokeLinejoin="round" />
		{/* Rundturm mit Spitzhelm */}
		<rect x={122} y={52} width={20} height={58} fill="url(#wz-nue)" stroke="url(#wz-rim-nue)" strokeWidth={2} />
		<path d="M118 54 L132 22 L146 54 Z" fill="#26346E" stroke="url(#wz-rim-nue)" strokeWidth={2} strokeLinejoin="round" />
		{/* kleiner Turm links */}
		<rect x={30} y={70} width={14} height={24} fill="url(#wz-nue)" stroke="url(#wz-rim-nue)" strokeWidth={2} />
		<path d="M27 72 L37 54 L47 72 Z" fill="#26346E" stroke="url(#wz-rim-nue)" strokeWidth={2} strokeLinejoin="round" />
		<Win x={64} y={80} />
		<Win x={74} y={80} />
		<Win x={130} y={70} />
		<Win x={130} y={86} />
		<Win x={36} y={80} w={3} h={6} />
	</>
);

const Muenchen: React.FC<{color: string}> = ({color}) => (
	<>
		<Fill id="mue" color={color} />
		{/* Kirchenschiff mit steilem Dach */}
		<path d="M20 150 L20 98 L80 64 L140 98 L140 150 Z" fill="url(#wz-mue)" stroke="url(#wz-rim-mue)" strokeWidth={2} strokeLinejoin="round" />
		{/* zwei Türme mit runden Hauben */}
		{[52, 88].map((x) => (
			<g key={x}>
				<rect x={x} y={34} width={22} height={116} fill="url(#wz-mue)" stroke="url(#wz-rim-mue)" strokeWidth={2} />
				<path d={`M${x - 2} 36 C ${x - 2} 12, ${x + 24} 12, ${x + 24} 36 Z`} fill="#2C6E5A" stroke="url(#wz-rim-mue)" strokeWidth={2} />
				<line x1={x + 11} y1={18} x2={x + 11} y2={6} stroke={withAlpha('#FFFFFF', 0.6)} strokeWidth={2} />
				<Win x={x + 9} y={56} />
				<Win x={x + 9} y={84} />
			</g>
		))}
		<Win x={30} y={118} />
		<Win x={126} y={118} />
	</>
);

const Augsburg: React.FC<{color: string}> = ({color}) => (
	<>
		<Fill id="aug" color={color} />
		{/* Rathaus-Block mit Giebel */}
		<path d="M14 150 L14 70 L56 70 L56 54 L84 40 L112 54 L112 70 L118 70 L118 150 Z" fill="url(#wz-aug)" stroke="url(#wz-rim-aug)" strokeWidth={2} strokeLinejoin="round" />
		{/* zwei Zwiebeltürmchen */}
		{[18, 96].map((x) => (
			<g key={x}>
				<rect x={x} y={50} width={18} height={22} fill="url(#wz-aug)" stroke="url(#wz-rim-aug)" strokeWidth={2} />
				<path d={`M${x - 1} 52 C ${x - 4} 40, ${x + 9} 36, ${x + 9} 28 C ${x + 9} 36, ${x + 22} 40, ${x + 19} 52 Z`} fill="#2C6E5A" stroke="url(#wz-rim-aug)" strokeWidth={1.8} />
			</g>
		))}
		{/* schlanker hoher Turm rechts */}
		<rect x={126} y={24} width={16} height={126} fill="url(#wz-aug)" stroke="url(#wz-rim-aug)" strokeWidth={2} />
		<path d="M123 26 C 122 14, 134 12, 134 2 C 134 12, 146 14, 145 26 Z" fill="#2C6E5A" stroke="url(#wz-rim-aug)" strokeWidth={1.8} />
		{[0, 1, 2].map((r) => [24, 44, 64, 84].map((x) => <Win key={`${r}-${x}`} x={x} y={84 + r * 20} />))}
		<Win x={131} y={50} />
		<Win x={131} y={80} />
	</>
);

const Koeln: React.FC<{color: string}> = ({color}) => (
	<>
		<Fill id="koe" color={color} />
		{/* Schiff */}
		<path d="M24 150 L24 104 L80 84 L136 104 L136 150 Z" fill="url(#wz-koe)" stroke="url(#wz-rim-koe)" strokeWidth={2} strokeLinejoin="round" />
		{/* zwei gotische Türme */}
		{[38, 96].map((x) => (
			<g key={x}>
				<path d={`M${x} 150 L${x} 44 L${x + 13} 4 L${x + 26} 44 L${x + 26} 150 Z`} fill="url(#wz-koe)" stroke="url(#wz-rim-koe)" strokeWidth={2} strokeLinejoin="round" />
				{[0, 1, 2, 3].map((k) => (
					<line key={k} x1={x + 3} x2={x + 23} y1={60 + k * 20} y2={60 + k * 20} stroke={withAlpha('#FFFFFF', 0.18)} strokeWidth={1.5} />
				))}
				<path d={`M${x + 9} 92 L${x + 13} 84 L${x + 17} 92 L${x + 17} 108 L${x + 9} 108 Z`} fill="#FFD9A0" opacity={0.75} />
			</g>
		))}
		<path d="M74 150 L74 124 L80 116 L86 124 L86 150 Z" fill="#FFD9A0" opacity={0.6} />
	</>
);

const DRAW: Record<WahrzeichenId, React.FC<{color: string}>> = {nuernberg: Nuernberg, muenchen: Muenchen, augsburg: Augsburg, koeln: Koeln};

export const Wahrzeichen: React.FC<{id: WahrzeichenId; color: string; size?: number; opacity?: number}> = ({id, color, size = 1, opacity = 1}) => {
	const D = DRAW[id];
	return (
		<svg width={W * size} height={H * size} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', opacity, filter: `drop-shadow(0 10px 18px rgba(0,0,0,0.6)) drop-shadow(0 0 12px ${withAlpha(color, 0.35)})`}}>
			<D color={color} />
		</svg>
	);
};
