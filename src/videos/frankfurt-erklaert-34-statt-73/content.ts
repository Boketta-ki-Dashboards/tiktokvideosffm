/**
 * Inhalte #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (FrankfurtRedNews, produziert 30.11.2026).
 * Alle Zahlen kommen aus data/staedte.ts; Belege, Abrufzeiten und „Bewusst NICHT verwendet“ in
 * references/frankfurt-erklaert-34-statt-73/sources.md.
 */
import {N_BEFORE, N_DIFF, N_NOW, PCT_LABEL, PLEDGES} from './data/staedte.ts';

export const STAND = {date: '30.11.2026', time: '15:20', label: 'Recherchestand 30.11.2026, 15:20 Uhr'} as const;

export const COVER = {
	kicker: 'GEN Z REGELT · PROTESTTAG 12.12.',
	big: [`NUR NOCH ${N_NOW}`, 'STÄDTE?'],
	tag: 'LAUT WEBSITE · 26.11. → 30.11.',
	thumb: `${N_BEFORE} STÄDTE – JETZT NUR NOCH ${N_NOW}?`,
} as const;

/** Kategorien für bestätigte Angaben und offene Fragen (Abschnitt 13 des Auftrags). */
export type InfoKind = 'website' | 'veranstalter' | 'eigen' | 'offen';
export const KIND_LABEL: Record<InfoKind, string> = {
	website: 'LAUT WEBSITE',
	veranstalter: 'VERANSTALTERANGABE',
	eigen: 'EIGENE RECHNUNG',
	offen: 'OFFEN',
};

export const VERGLEICH = {
	label: 'AUFGEFÜHRTE STÄDTE',
	diff: `${N_DIFF} WENIGER`,
	pct: PCT_LABEL,
	change: 'ÄNDERUNG DER WEBSEITENANGABE',
	historyTitle: 'STÄDTE AUF DER WEBSITE · EIGENE ABRUFE',
	same: `DIESELBEN ${N_NOW} STÄDTE`,
	open: ['GRUND: NICHT ÖFFENTLICH GEKLÄRT', 'ABSAGEN: NICHT BELEGT'],
	legendListed: `weiterhin aufgeführt (${N_NOW})`,
	legendRemoved: `nicht mehr aufgeführt (${N_DIFF})`,
} as const;

export const ORGA = {
	lead: '4 HAUPTVERANTWORTLICH BETREUTE STÄDTE',
	leadSub: 'laut Initiative: „Hier organisiert Gen Z regelt Inhalte und Ablauf.“',
	others: `WEITERE ${N_NOW - 4} STÄDTE: ÖRTLICHE GRUPPEN`,
	othersSub: 'laut Website: „wir sind nicht für Inhalt und Organisation zuständig“',
	notNew: 'NICHT NEU',
	notNewSub: '31.10.: vier Städte hauptverantwortlich (tagesschau) · 04.11.: „In 5 von 34 Städten“ (Website)',
} as const;

export const ZUSAGEN = {
	headline: 'BISHER',
	value: PLEDGES.allRoundsLabel,
	unit: 'ZUSAGEN AUF DER WEBSITE',
	meaning: 'ALLE BISHERIGEN RUNDEN ZUSAMMEN',
	meaningSub: 'laut Seitencode der Website – nicht nur 12.12.',
	counter: 'ZÄHLER NUR FÜR DEN 12.12.',
	counterNow: 'heute nicht abrufbar',
	counterLast: `zuletzt ${PLEDGES.round1212.at}: ${PLEDGES.round1212.value.toLocaleString('de-DE')} (eigener Abruf)`,
	how: ['OHNE KONTO', '1× PRO GERÄT', 'KEIN NAME · KEINE E-MAIL'],
	left: 'ONLINE-ZUSAGE',
	right: 'TATSÄCHLICHE TEILNAHME',
	guarantee: 'laut Initiative „keine Garantie, dass genau so viele Menschen vor Ort teilnehmen“',
} as const;

export const FRANKFURT = {
	bund: {title: 'BUNDESINITIATIVE', sub: 'Website der Initiative · 30.11.', rows: [{ok: true, text: 'Frankfurt weiter aufgeführt'}, {ok: false, text: 'Treffpunkt: „Standort folgt“'}, {ok: false, text: 'Uhrzeit: „Uhrzeit folgt“'}]},
	lokal: {title: 'FRANKFURTER GRUPPE', sub: 'TikTok-Beitrag · vor 24.11.', rows: [{ok: true, text: 'Treffpunkt + Uhrzeit genannt'}, {ok: true, text: 'Treffen 24.11. (Einladung)'}, {ok: false, text: 'Ergebnisse: nicht öffentlich'}, {ok: false, text: 'Gilt das noch? offen'}]},
	behoerde: 'BEHÖRDEN: öffentliche Bestätigung nicht gefunden',
	behoerdeSub: 'Polizei-Presseportal + Innenministerium 30.11.: nichts zum 12.12.',
	meetingNote: 'Ergebnisse des Treffens: nicht öffentlich',
} as const;

export const AUSBLICK = {
	weekday: 'SAMSTAG',
	day: '12',
	month: 'DEZEMBER 2026',
	rows: [
		{ok: true, text: 'Termin weiterhin angekündigt'},
		{ok: true, text: `${N_NOW} Städte laut Website`},
		{ok: false, text: 'Treffpunkte + Uhrzeiten offen'},
		{ok: false, text: 'Wie viele Proteste? offen'},
	],
} as const;

export const OUTRO = {
	question: ['WELCHE INFOS FEHLEN EUCH', 'ZU DEN PLANUNGEN?'],
	comment: 'Schreibt es in die Kommentare',
	line: 'NACHRICHTEN AUS FRANKFURT',
} as const;

/** Quellenzeile unter den Untertiteln (wechselt mit dem Sprechersegment, kurze Labels statt URLs). */
export const SOURCE_LINE = [
	{from: 'e1', text: 'Website „Gen Z regelt“, eigene Abrufe 26.11., 14:40 Uhr + 30.11.2026, 14:59 Uhr · Telegram 26.11.'},
	{from: 'v1', text: `Eigene Rechnung: ${N_BEFORE} − ${N_NOW} = ${N_DIFF} (${PCT_LABEL}) · nur veröffentlichte Städtezahl`},
	{from: 'v2', text: 'Website „Gen Z regelt“, eigene Abrufe 04.11., 16.11., 19.11., 26.11. und 30.11.2026'},
	{from: 'v3', text: 'Presseportal + Telegram-Kanal der Initiative (Abruf 30.11.2026): keine Erklärung'},
	{from: 'o1', text: 'Website „Gen Z regelt“ (Kartenlegende, FAQ), Abruf 30.11.2026'},
	{from: 'o2', text: 'Website „Gen Z regelt“ 30.11.2026 · tagesschau.de 01.11.2026 · eigener Abruf 04.11.2026'},
	{from: 'z1', text: 'Website „Gen Z regelt“ + Seitencode (script.js), Abruf 30.11.2026, 14:59 Uhr'},
	{from: 'z2', text: 'Datenschutzerklärung „Gen Z regelt“, Abruf 30.11.2026 · Kartenlegende der Website'},
	{from: 'f1', text: 'Website „Gen Z regelt“, Eintrag Frankfurt am Main, Abruf 30.11.2026'},
	{from: 'f2', text: 'TikTok-Beitrag einer Frankfurter Gruppe (vor 24.11.2026) · aktueller Stand nicht überprüfbar'},
	{from: 'f3', text: 'Polizeipräsidium Frankfurt (Presseportal) + Hess. Innenministerium, Abruf 30.11.2026'},
	{from: 'a1', text: `Website „Gen Z regelt“ · ${STAND.label}`},
	{from: 'cta', text: STAND.label},
] as const;
