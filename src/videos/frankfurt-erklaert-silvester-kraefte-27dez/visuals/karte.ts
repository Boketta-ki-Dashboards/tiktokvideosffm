/** Verbotszonen Silvester 2026/27 als Leuchtbänder auf dem Innenstadtmodell – SCHEMATISCH nach den benannten Orten, keine amtliche Grenzgeometrie. */
import type {V2} from '../../../world/math.ts';
import {M} from '../../frankfurt-erklaert-innenstadtfonds-26dez/visuals/stadtmodell.ts';
import {L, netz, type RaumObjekt, RM} from './raum.ts';

export const ZEIL: V2[] = [[-245, 604], [-38, 690], [130, 708], [320, 725]];
/** Beide Ufer vom Holbeinsteg bis zur Alten Brücke (Uferlinien aus Brückenmitte ± halber Flussbreite). */
export const NORD: V2[] = [[-751, -350], [-590, -218], [-436, -112], [-240, -14], [-35, 66], [170, 104], [392, 112]];
export const SUED: V2[] = [[-649, -486], [-500, -370], [-348, -268], [-160, -170], [23, -108], [210, -82], [396, -84]];
export const BRUECKEN: [V2, V2][] = [[NORD[0], SUED[0]], [NORD[2], SUED[2]], [NORD[4], SUED[4]], [NORD[6], SUED[6]]];
export const kartenObjekte = (zeil: number, main: number, t: number): RaumObjekt[] => [
	{
		fluechtig: true,
		mesh: netz((b) => {
			const puls = 0.36 + 0.06 * Math.sin(t * 0.1);
			const zug = (p: V2[], u: number, y: number, w: number) => {
				let rest = u * (p.length - 1);
				for (let i = 0; i < p.length - 1 && rest > 0; i++, rest--) {
					const k = Math.min(1, rest);
					const e: V2 = [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k];
					b.balken(M(p[i][0], p[i][1], y), M(e[0], e[1], y), w, 0.12, L('#FF4A5C', RM.licht, puls));
				}
			};
			if (zeil > 0.01) zug(ZEIL, zeil, 1.15, 0.85);
			if (main > 0.01) {
				zug(NORD, main, 0.42, 0.5);
				zug(SUED, main, 0.42, 0.5);
				BRUECKEN.forEach((q, i) => zug(q, Math.max(0, Math.min(1, main * 4 - i * 0.8)), 0.5, 0.34));
			}
		}),
	},
];
