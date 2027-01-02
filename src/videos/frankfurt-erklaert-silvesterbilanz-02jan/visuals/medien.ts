/** Medien-Check: neutrales 3D-Handy mit abstrakter Stadtillustration und Videosymbol neben dem Tischkalender aus #46 (blättert 31.12.2026 → 31.10.2026). */
import {hash} from '../../../world/math.ts';
import {einmal, L, netz, quader, type RaumObjekt, RM, rohr, setze} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/raum.ts';
import {kalenderObjekte} from '../../frankfurt-erklaert-silvester-kraefte-27dez/visuals/kalender.ts';

export const KALENDER = {x: 1.95, s: 0.72} as const;
export const HANDY = {x: -2.05, y: 0.34, z: 1.5, b: 1.22, h: 4.7} as const;
/** Gerät ohne Marke; auf dem Bildschirm nur Silhouetten und ein Abspielsymbol. */
const geraet = einmal(() =>
	netz((b) => {
		const {b: B, h: H} = HANDY;
		quader(b, -B, B, 0, H, 0, 0.24, L('#10131E', RM.metall));
		quader(b, -B - 0.05, B + 0.05, 0.14, H - 0.14, 0.05, 0.19, L('#8E98AE', RM.metall));
		const [X, Y0, Y1] = [B - 0.1, 0.12, H - 0.12];
		quader(b, -X, X, Y0, Y1, -0.03, 0.1, L('#1A2660', RM.licht, 0.5));
		// Himmel in zwei Stufen, Häuser, Wasser: jede Schicht 0,03 weiter vorn
		quader(b, -X + 0.02, X - 0.02, Y0 + 0.02, 2.5, -0.06, 0.05, L('#7C86D8', RM.licht, 0.35));
		const n = 9;
		for (let i = 0; i < n; i++) {
			const w = (X * 2 - 0.1) / n;
			const x = -X + 0.05 + i * w;
			const h = 1.5 + 1.75 * hash(i * 7 + 3) * (1 - 0.35 * Math.abs(i - 4) / 4);
			quader(b, x + 0.015, x + w - 0.015, 1.02, h, -0.1, 0.02, L(i % 2 ? '#1E2A58' : '#172148', RM.matt, 0));
			for (let y = 1.2; y < h - 0.14; y += 0.2) if (hash(i * 31 + Math.round(y * 50)) > 0.42) quader(b, x + 0.06, x + w - 0.06, y, y + 0.08, -0.125, 0, L('#FFD78A', RM.licht, 0.35));
		}
		quader(b, -X + 0.02, X - 0.02, 0.5, 1.0, -0.1, 0.02, L('#2F5FA8', RM.licht, 0.2));
		for (let i = 0; i < 5; i++) quader(b, -0.8 + i * 0.36, -0.62 + i * 0.36, 0.6 + (i % 3) * 0.11, 0.63 + (i % 3) * 0.11, -0.125, 0, L('#FFC877', RM.licht, 0.25));
		// Fortschrittsleiste und Abspielsymbol
		quader(b, -X + 0.16, X - 0.16, 0.3, 0.35, -0.12, 0, L('#8FA0CC', RM.licht, 0.1));
		quader(b, -X + 0.16, -0.1, 0.285, 0.365, -0.15, 0, L('#FF3B4E', RM.licht, 0.4));
		rohr(b, [0, 2.55, -0.16], [0, 2.55, -0.05], 0.56, 0.56, L('#0B1030', RM.metall), 48);
		const d = L('#FFFFFF', RM.licht, 0.5);
		b.vert([-0.17, 2.27, -0.2], [0, 0, -1], d, 0, 0, 0, 0);
		b.vert([0.31, 2.55, -0.2], [0, 0, -1], d, 0, 0, 0, 0);
		b.vert([-0.17, 2.83, -0.2], [0, 0, -1], d, 0, 0, 0, 0);
		b.tri(b.n - 3, b.n - 2, b.n - 1);
		b.tri(b.n - 3, b.n - 1, b.n - 2);
		quader(b, -0.9, 0.9, -0.14, 0.14, -0.35, 0.75, L('#2A3560', RM.metall));
	}),
);
/** `u` 0–2: zurückgeblätterte Monate (0 = Dezember, 2 = Oktober 2026). */
export const medienObjekte = (u: number, t: number): RaumObjekt[] => [
	...kalenderObjekte(u).map((o, i) => (i === 0 ? {...o, matrix: setze(KALENDER.x, 0, 0, 0, KALENDER.s)} : {...o, matrix: setze(KALENDER.x, 0, 0, 0, KALENDER.s)})),
	{mesh: geraet(), matrix: setze(HANDY.x, HANDY.y, HANDY.z, -0.2 + 0.03 * Math.sin(t * 0.04))},
];
