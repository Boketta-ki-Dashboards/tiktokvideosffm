/**
 * Daten für die stilisierte Epochen-Skyline (`EraSkyline.tsx`, ab #28 „Frankfurts Jugend 2002 vs. 2026“).
 * Jedes Hochhaus trägt sein Fertigstellungsjahr (gerundet, Stand allgemein bekannter Baudaten) und ggf. das Abrissjahr – so zeigt
 * `towersFor(2002)` nur Gebäude, die 2002 schon standen: KEIN FOUR, keine neue EZB, kein Omniturm, Tower 185, Opernturm, Taunusturm,
 * Skyper oder Gallileo; dafür der 2014 abgerissene AfE-Turm. Positionen sind vereinfacht (stilisierte Illustration, keine Archivaufnahme,
 * kein maßstäblicher Stadtplan). Höhen ≈ maßstäblich (2,3 px pro Meter, Uferlinie y 820 im 1400 × 1100-Rahmen).
 * Test: tests/erklaert-mosyd-jugend.test.ts.
 */

export type TowerShape = 'tv' | 'box' | 'twin' | 'pyramid' | 'crown' | 'trianon' | 'cyl' | 'coba' | 'japan' | 'round' | 'roundtop' | 'dbtwin' | 'hip' | 'four' | 'ezb';

export type EraTower = {
	id: string;
	name: string;
	/** Fertigstellung (Jahr). */
	built: number;
	/** Abriss (Jahr), falls nicht mehr vorhanden. */
	until?: number;
	shape: TowerShape;
	x: number;
	w: number;
	/** Höhe in Metern (ohne Antenne). */
	h: number;
	/** Antenne/Spitze in Metern über `h`. */
	mast?: number;
	layer: 'far' | 'mid';
};

export const ERA_TOWERS: EraTower[] = [
	{id: 'europaturm', name: 'Europaturm', built: 1979, shape: 'tv', x: 232, w: 36, h: 300, mast: 37, layer: 'far'},
	{id: 'afe', name: 'AfE-Turm', built: 1972, until: 2014, shape: 'box', x: 330, w: 44, h: 116, layer: 'far'},
	{id: 'tower185', name: 'Tower 185', built: 2011, shape: 'twin', x: 20, w: 100, h: 200, layer: 'mid'},
	{id: 'messeturm', name: 'Messeturm', built: 1991, shape: 'pyramid', x: 132, w: 72, h: 222, mast: 35, layer: 'mid'},
	{id: 'pollux', name: 'Pollux', built: 1997, shape: 'box', x: 212, w: 48, h: 130, layer: 'mid'},
	{id: 'westend', name: 'Westend Tower', built: 1993, shape: 'crown', x: 268, w: 82, h: 192, mast: 16, layer: 'mid'},
	{id: 'trianon', name: 'Trianon', built: 1993, shape: 'trianon', x: 362, w: 76, h: 170, mast: 16, layer: 'mid'},
	{id: 'opernturm', name: 'Opernturm', built: 2009, shape: 'box', x: 450, w: 62, h: 170, layer: 'mid'},
	{id: 'four', name: 'FOUR', built: 2024, shape: 'four', x: 520, w: 54, h: 233, layer: 'mid'},
	{id: 'gallileo', name: 'Gallileo', built: 2003, shape: 'box', x: 580, w: 42, h: 136, layer: 'mid'},
	{id: 'maintower', name: 'Main Tower', built: 2000, shape: 'cyl', x: 628, w: 62, h: 200, mast: 40, layer: 'mid'},
	{id: 'commerzbank', name: 'Commerzbank Tower', built: 1997, shape: 'coba', x: 702, w: 100, h: 259, mast: 41, layer: 'mid'},
	{id: 'japan', name: 'Japan Center', built: 1996, shape: 'japan', x: 814, w: 52, h: 115, layer: 'mid'},
	{id: 'silberturm', name: 'Silberturm', built: 1978, shape: 'round', x: 876, w: 72, h: 166, layer: 'mid'},
	{id: 'eurotower', name: 'Eurotower', built: 1977, shape: 'box', x: 958, w: 50, h: 148, layer: 'mid'},
	{id: 'skyper', name: 'Skyper', built: 2004, shape: 'roundtop', x: 1016, w: 44, h: 154, layer: 'mid'},
	{id: 'deutschebank', name: 'Deutsche Bank (Zwillingstürme)', built: 1984, shape: 'dbtwin', x: 1068, w: 96, h: 155, layer: 'mid'},
	{id: 'omniturm', name: 'Omniturm', built: 2019, shape: 'hip', x: 1174, w: 58, h: 190, layer: 'mid'},
	{id: 'taunusturm', name: 'Taunusturm', built: 2014, shape: 'box', x: 1238, w: 46, h: 170, layer: 'mid'},
	{id: 'ezb', name: 'EZB (Neubau)', built: 2014, shape: 'ezb', x: 1292, w: 100, h: 185, layer: 'mid'},
];

/** Türme, die im Jahr `year` standen (fertiggestellt und noch nicht abgerissen). */
export const towersFor = (year: number): EraTower[] => ERA_TOWERS.filter((t) => t.built <= year && (t.until === undefined || t.until > year));

/** Gebäude, die 2002 laut Auftrag ausdrücklich NICHT zu sehen sein dürfen. */
export const NOT_IN_2002 = ['four', 'ezb', 'omniturm', 'tower185', 'opernturm', 'taunusturm', 'skyper', 'gallileo'] as const;

/** Alltagsgegenstände der Epochen (stilisierte Piktogramme, keine Marken, keine Konsumprodukte). */
export const ERA_OBJECTS = {
	2002: ['keypad', 'cd', 'crt', 'desktop'],
	2026: ['smartphone', 'tablet', 'laptop', 'earbuds'],
} as const;
export type EraObjectName = (typeof ERA_OBJECTS)[2002][number] | (typeof ERA_OBJECTS)[2026][number];
