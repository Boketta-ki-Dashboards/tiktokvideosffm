/**
 * WorldQuality – eine zentrale Stelle für Qualität und Rechenaufwand. `final` gilt für jede Veröffentlichung.
 * Es gibt bewusst KEIN entfernungsabhängiges Umschalten von Detailstufen: Nah- und Fernmodelle sind je Gebäude fest zugeordnet und
 * Fassadendetails blendet der Shader stufenlos über die Pixelgröße ein – dadurch keine sichtbaren Detailsprünge während einer Fahrt.
 */
export type WorldQuality = 'entwurf' | 'vorschau' | 'final';
export const QUALITAET: Record<WorldQuality, {massstab: number; msaa: number; spiegelung: boolean}> = {
	entwurf: {massstab: 0.5, msaa: 0, spiegelung: false},
	vorschau: {massstab: 1, msaa: 2, spiegelung: true},
	final: {massstab: 1, msaa: 4, spiegelung: true},
};
