/**
 * EINE Datenquelle für #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (Recherchestand 30.11.2026, 15:20 Uhr).
 * Ton (script.json), Bild (Szenen, Titelbild) und Test (tests/erklaert-34-staedte.test.ts) lesen dieselben Werte:
 * - 73er-Liste: eigener Abruf der Website am 19.11.2026 (Folge #12, mit Kartenkoordinaten der Website); am 22., 25. und 26.11. dieselben
 *   73 Stadt-Kennungen in den Zählerdaten, am 26.11., 14:40 Uhr Text „in 73 Städten“ (Folge #19) → zuverlässig rekonstruierter Stand 26.11.
 * - 34er-Liste: eigener Abruf am 30.11.2026, 14:59 Uhr (javascript/script.js?v=181, `staedte-website-2026-11-30.json`).
 * - Liste vom 04.11.2026 (Folge 3): dieselben 34 Namen wie am 30.11. (Test).
 * Differenz und Prozent sind EIGENE RECHNUNG und beziehen sich nur auf die veröffentlichte Städtezahl – nie auf Absagen oder Teilnehmende.
 */
import list19 from '../../frankfurt-erklaert-20nov-bundesweit/data/staedte.json';
import web30 from './staedte-website-2026-11-30.json';

export type CityStatus = 'lead' | 'listed' | 'removed';
export type MapCity = {id: string; name: string; lat: number; lon: number; status: CityStatus};

type Web30City = {id: string; name: string; land: string; lat: number; lng: number; lead: boolean};
type List19City = {id: string; name: string; lat: number; lon: number; central?: boolean};

const current = web30.cities as Web30City[];
const before = list19.cities as List19City[];
const currentIds = new Set(current.map((c) => c.id));

/** Alle 73 Städte des Stands vom 26.11. mit ihrem Status am 30.11. (Koordinaten: Kartenpunkte der Website). */
export const CITIES: MapCity[] = before.map((c) => {
	const now = current.find((x) => x.id === c.id);
	return {id: c.id, name: now?.name ?? c.name, lat: now?.lat ?? c.lat, lon: now ? now.lng : c.lon, status: now ? (now.lead ? 'lead' : 'listed') : 'removed'};
});

export const N_BEFORE = before.length;
export const N_NOW = current.length;
export const N_DIFF = N_BEFORE - N_NOW;
/** Prozentuale Veränderung der veröffentlichten Städtezahl, eine Nachkommastelle (eigene Rechnung). */
export const PCT = Math.round((N_DIFF / N_BEFORE) * 1000) / 10;
export const PCT_LABEL = `−${PCT.toLocaleString('de-DE', {minimumFractionDigits: 1})} %`;
export const LEAD = CITIES.filter((c) => c.status === 'lead');
export const LISTED = CITIES.filter((c) => c.status !== 'removed');
export const REMOVED = CITIES.filter((c) => c.status === 'removed');
/** Neue Städte am 30.11., die vorher nicht auf der Liste standen (erwartet: keine). */
export const NEW_CITIES = current.filter((c) => !before.some((b) => b.id === c.id)).map((c) => c.name);
export const cityById = (id: string) => CITIES.find((c) => c.id === id) as MapCity;
export const isCurrent = (id: string) => currentIds.has(id);

/** Reihenfolge der vier hauptverantwortlich betreuten Städte im Ton („Berlin, Frankfurt, München, Köln“). */
export const LEAD_ORDER = ['berlin', 'frankfurt', 'muenchen', 'koeln'] as const;

/**
 * Verlauf der Städtezahl auf der Website – nur eigene Abrufe (Belege in references/frankfurt-erklaert-34-statt-73/sources.md).
 * `same34`: Liste identisch mit der vom 30.11. (04.11. ↔ 30.11., per Test geprüft).
 */
export const HISTORY: {date: string; n: number; note: string; same34?: boolean}[] = [
	{date: '04.11.', n: 34, note: 'für den 20.11.', same34: true},
	{date: '16.11.', n: 39, note: 'für den 20.11.'},
	{date: '19.11.', n: N_BEFORE, note: 'für den 20.11.'},
	{date: '26.11.', n: N_BEFORE, note: 'für den 12.12.'},
	{date: '30.11.', n: N_NOW, note: 'für den 12.12.', same34: true},
];

/** Website-Stände für den Einstieg (visualisierter Webseitenstand). */
export const STATE_BEFORE = {date: '26. NOVEMBER 2026', short: '26.11.2026', n: N_BEFORE} as const;
export const STATE_NOW = {date: '30. NOVEMBER 2026', short: '30.11.2026', n: N_NOW} as const;

/**
 * Online-Zusagen laut Website (30.11., 14:59 Uhr): Überschrift „Bisher 206.567 Zusagen auf der Website.“ – laut Seitencode
 * „Zusagen aller bisherigen Runden zusammen“. Der Zähler „Zusagen bundesweit“ nur für den 12.12. war am 30.11. nicht abrufbar
 * (HTTP 403, nicht umgangen); letzter eigener Wert 26.11.2026, 14:40 Uhr (references/frankfurt-erklaert-gratis-nahverkehr/zusagen-zaehler-2026-11-26-1440.json).
 */
export const PLEDGES = {
	allRounds: 206567,
	allRoundsLabel: '206.567',
	round1212: {value: 1680, at: '26.11., 14:40 Uhr'},
} as const;
