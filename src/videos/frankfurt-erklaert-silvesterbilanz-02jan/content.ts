/** Inhalte 30-Sekunden-Sonderfolge Silvesterbilanz (02.01.2027). Belege: references/frankfurt-erklaert-silvesterbilanz-02jan/sources.md. */
export const STAND = 'Recherchestand 02.01.2027, 20:09 Uhr';
/** Videoanfang und PNG teilen Motiv, Stil und Aufbau; das PNG nennt zusätzlich die 484 räumlich über den Fahrzeugen. */
export const COVER = {zeilen: ['MEHR EINSÄTZE', 'WENIGER BRÄNDE'] as const, sub: 'SILVESTERBILANZ 2026/27', hinweis: 'SO LIEF DIE NACHT WIRKLICH'} as const;
export const THUMB = {zeilen: ['SO LIEF', 'SILVESTER!'] as const, sub: 'EINSÄTZE', hinweis: 'DIE BILANZ', stand: 'FRANKFURT · 2026/27 · STAND 02.01.2027'} as const;
export const TITEL = 'WIE VERLIEF SILVESTER IN FRANKFURT WIRKLICH?';
export const VORSCHAU = 'Wie lief Silvester in Frankfurt wirklich? Die ersten offiziellen Bilanzen zeigen mehr Einsätze, aber etwas weniger Brände.';
export const TIKTOK_TITEL = '🚒🎆 484 Einsätze – so verlief Silvester in Frankfurt wirklich! 🚑🏙️';
export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;
export const SOURCE_LINE = [
	{from: 'a1', text: 'Branddirektion Frankfurt · 01.01.2027'},
	{from: 'b2', text: 'Vorjahresvergleich laut Branddirektion 2027'},
	{from: 'd1', text: 'Feuerwehr Frankfurt · 01.01.2027'},
	{from: 'e1', text: 'Polizeipräsidium Frankfurt · vorläufig, 01.01.2027'},
	{from: 'f1', text: 'Polizeipräsidium Frankfurt · 01.01.2027'},
	{from: 'cta', text: STAND},
] as const;
