/** Inhalte 30-Sekunden-Sonderfolge „Gen Z an Silvester“ (30.12.2026). Belege: references/frankfurt-erklaert-genz-silvester-30dez/sources.md. */
export const STAND = 'Recherchestand 30.12.2026, 12:47 Uhr';
export const STAND_KURZ = 'Stand 30.12.2026';
export const COVER = {zeilen: ['GEN Z AN', 'SILVESTER'] as const, sub: '200 ANGEMELDET', hinweis: 'POLIZEI-UPDATE', thumb: 'FRANKFURT · 31.12.2026 · STAND 30.12.2026'} as const;
export const TITEL = 'GEN Z AN SILVESTER – 200 ANGEMELDET';
export const VORSCHAU = 'Gen Z an Silvester: Für Frankfurt wurde eine Versammlung mit 200 Teilnehmenden angezeigt.';
export const TIKTOK_TITEL = '📢🎆 Gen Z an Silvester in Frankfurt – 200 Teilnehmende angemeldet 🚋🏙️';
export const FRAGE = {zeilen: ['WIE VERBRINGT', 'IHR SILVESTER?']} as const;
export const OUTRO = {line: 'NACHRICHTEN AUS FRANKFURT'} as const;

const POL = 'Polizeipräsidium Frankfurt, Pressemitteilung vom 29.12.2026';
export const SOURCE_LINE = [
	{from: 'a1', text: POL},
	{from: 'a4', text: 'RND, 16.12.2026 · GenZ-Regelt Germany (Eigenangabe)'},
	{from: 'a6', text: 'VGF, Fahrgastinformation vom 29.12.2026'},
	{from: 'cta', text: 'Recherchestand 30.12.2026, 12:47 Uhr'},
] as const;
