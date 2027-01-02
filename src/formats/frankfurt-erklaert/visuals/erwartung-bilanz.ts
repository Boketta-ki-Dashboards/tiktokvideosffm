/**
 * Erwartung ⇄ Bilanz – reine Datenlogik (ab #32 „Gen Z am 12. Dezember – die Bilanz der Behörden“, wiederverwendbar, testbar ohne React).
 *
 * Grundsätze (Auftrag Kanalbetreiber 12.12.2026, CLAUDE.md „Fakten nur mit Beleg“):
 * - Jede Angabe trägt einen sichtbaren STATUS als Text (nie nur Farbe): BESTÄTIGTE PLANUNG · ERWARTUNG · BEHÖRDLICHE EINSCHÄTZUNG ·
 *   TATSÄCHLICHE BILANZ · VORLÄUFIGER STAND · NOCH OFFEN.
 * - Fehlende Werte sind `{art: 'offen'}` und werden NIE als 0 behandelt (keine Säule, keine Differenz, Anzeige „NOCH NICHT VERÖFFENTLICHT“).
 * - Differenzen nur zwischen zwei Zahlen, deren Bezugsgröße gleich ist (gleiche Versammlung bzw. gleiche Summe). Bei „rund“/„etwa“
 *   bleibt die Differenz gerundet („rund“), bei einseitigen Angaben („mindestens“, „bis zu“, „mehr als“) gibt es KEINE Differenz.
 * - Prozentuale Abweichungen nur, wenn ausdrücklich `vergleichbar: true` gesetzt ist (z. B. Erwartung und Zählung derselben Behörde).
 * - Mehrere tatsächliche Angaben (Polizei, Veranstalter, Medien) stehen NEBENEINANDER – nie addiert, nie gemittelt.
 */

export type BilanzStatus = 'BESTÄTIGTE PLANUNG' | 'ERWARTUNG' | 'BEHÖRDLICHE EINSCHÄTZUNG' | 'TATSÄCHLICHE BILANZ' | 'VORLÄUFIGER STAND' | 'NOCH OFFEN';

export const BILANZ_STATUS: readonly BilanzStatus[] = ['BESTÄTIGTE PLANUNG', 'ERWARTUNG', 'BEHÖRDLICHE EINSCHÄTZUNG', 'TATSÄCHLICHE BILANZ', 'VORLÄUFIGER STAND', 'NOCH OFFEN'];

/** Farbe je Status (nur zusätzlich zum Text). Amber = offen, Grau-Blau = Erwartung, Mint = Bilanz – kein Alarmrot. */
export const BILANZ_STATUS_FARBE: Record<BilanzStatus, string> = {
	'BESTÄTIGTE PLANUNG': '#9EC2F0',
	ERWARTUNG: '#B9C4E8',
	'BEHÖRDLICHE EINSCHÄTZUNG': '#B7A9E6',
	'TATSÄCHLICHE BILANZ': '#7FE0C0',
	'VORLÄUFIGER STAND': '#E8D27A',
	'NOCH OFFEN': '#E8B65A',
};

export type Praefix = 'rund' | 'etwa' | 'mindestens' | 'mehr als' | 'bis zu' | 'weniger als' | 'mehrere';

/** Urheber einer Angabe (für Beschriftung „laut …“). */
export type Urheber = 'polizei' | 'ordnungsamt' | 'veranstalter' | 'innenministerium' | 'verfassungsschutz' | 'medien' | 'eigene-rechnung';

export const URHEBER_LABEL: Record<Urheber, string> = {
	polizei: 'LAUT POLIZEI',
	ordnungsamt: 'LAUT ORDNUNGSAMT',
	veranstalter: 'LAUT VERANSTALTER',
	innenministerium: 'LAUT INNENMINISTERIUM',
	verfassungsschutz: 'LAUT VERFASSUNGSSCHUTZ',
	medien: 'LAUT MEDIENBERICHT',
	'eigene-rechnung': 'EIGENE RECHNUNG',
};

type Beleg = {urheber: Urheber; quelle: string; stand: string; status: BilanzStatus};

export type Messwert =
	| ({art: 'zahl'; wert: number; praefix?: Praefix} & Beleg)
	| ({art: 'spanne'; von: number; bis: number} & Beleg)
	| ({art: 'text'; text: string} & Beleg)
	| {art: 'offen'; hinweis?: string};

export type ZahlWert = Extract<Messwert, {art: 'zahl'}>;

export type VergleichsPosten = {
	id: string;
	label: string;
	sub?: string;
	erwartet: ZahlWert;
	/** Tatsächliche Angaben (eine oder mehrere Quellen). Leer = noch nichts veröffentlicht. */
	tatsaechlich: Messwert[];
	/** Prozentuale Abweichung erlaubt (gleiche Bezugsgröße, gleiche Erhebungsart)? Standard: nein. */
	vergleichbar?: boolean;
};

export const OFFEN_TEXT = 'NOCH NICHT VERÖFFENTLICHT';

const EINSEITIG: Praefix[] = ['mindestens', 'mehr als', 'bis zu', 'weniger als', 'mehrere'];

/** Deutsche Tausendertrennung (1.000) ohne Abhängigkeit von der Locale des Renderers. */
export const formatZahl = (n: number): string => {
	const s = String(Math.round(Math.abs(n)));
	const out = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
	return n < 0 ? `−${out}` : out;
};

export const istZahl = (m: Messwert | undefined): m is ZahlWert => !!m && m.art === 'zahl';
export const istOffen = (m: Messwert | undefined): boolean => !m || m.art === 'offen';

/** Anzeige eines Messwerts in Großbuchstaben („RUND 1.000“, „300–400“, „NOCH NICHT VERÖFFENTLICHT“). */
export const anzeigeWert = (m: Messwert | undefined): string => {
	if (!m || m.art === 'offen') return OFFEN_TEXT;
	if (m.art === 'text') return m.text.toUpperCase();
	if (m.art === 'spanne') return `${formatZahl(m.von)}–${formatZahl(m.bis)}`;
	return `${m.praefix ? `${m.praefix.toUpperCase()} ` : ''}${formatZahl(m.wert)}`;
};

/** Obere Grenze einer Angabe für die gemeinsame Skala (Spanne → bis). Text/offen → null. */
export const skalenWert = (m: Messwert | undefined): number | null => {
	if (!m) return null;
	if (m.art === 'zahl') return m.wert;
	if (m.art === 'spanne') return m.bis;
	return null;
};

/** Gemeinsamer Skalen-Höchstwert aller Posten (Erwartung + tatsächliche Zahlen), auf eine runde Stufe aufgerundet. */
export const skalenMax = (posten: VergleichsPosten[]): number => {
	const werte = posten.flatMap((p) => [p.erwartet.wert, ...p.tatsaechlich.map(skalenWert).filter((v): v is number => v !== null)]);
	const max = Math.max(1, ...werte);
	const stufe = max <= 1000 ? 100 : max <= 5000 ? 500 : max <= 20000 ? 1000 : 5000;
	return Math.ceil(max / stufe) * stufe;
};

/** Säulenhöhe auf gemeinsamer Skala (Basis 0, linear). */
export const saeulenHoehe = (wert: number, max: number, hoehe: number): number => (max > 0 ? (Math.max(0, wert) / max) * hoehe : 0);

/** Differenz tatsächlich − erwartet, nur bei zwei vergleichbaren Zahlen; sonst null (auch bei offen/Text/Spanne/einseitig). */
export const differenz = (erwartet: ZahlWert, tatsaechlich: Messwert | undefined): {wert: number; gerundet: boolean} | null => {
	if (!istZahl(tatsaechlich)) return null;
	if (tatsaechlich.praefix && EINSEITIG.includes(tatsaechlich.praefix)) return null;
	if (erwartet.praefix && EINSEITIG.includes(erwartet.praefix) && erwartet.praefix !== 'bis zu') return null;
	return {wert: tatsaechlich.wert - erwartet.wert, gerundet: tatsaechlich.praefix === 'rund' || tatsaechlich.praefix === 'etwa'};
};

/** Prozentuale Abweichung (gerundet auf ganze Prozent) – nur bei `vergleichbar` und gültiger Differenz. */
export const abweichungProzent = (p: VergleichsPosten, tatsaechlich: Messwert | undefined): number | null => {
	if (!p.vergleichbar) return null;
	const d = differenz(p.erwartet, tatsaechlich);
	if (!d || p.erwartet.wert <= 0) return null;
	return Math.round((d.wert / p.erwartet.wert) * 100);
};

/** Beschriftung einer Differenz („RUND 500 WENIGER ALS ERWARTET“) oder null. */
export const differenzText = (erwartet: ZahlWert, tatsaechlich: Messwert | undefined): string | null => {
	const d = differenz(erwartet, tatsaechlich);
	if (!d) return null;
	if (d.wert === 0) return 'WIE ERWARTET';
	const betrag = formatZahl(Math.abs(d.wert));
	return `${d.gerundet ? 'RUND ' : ''}${betrag} ${d.wert > 0 ? 'MEHR' : 'WENIGER'} ALS ERWARTET`;
};

/** Summe der Erwartungen (rechnerisch, Status bleibt ERWARTUNG – keine gemessene Gesamtzahl). */
export const summeErwartung = (posten: VergleichsPosten[]): number => posten.reduce((s, p) => s + p.erwartet.wert, 0);

/** Figurenraster: 1 Figur = `proFigur` Personen; nur ganze Figuren (Rest wird als Teilfigur angegeben). */
export const figuren = (wert: number, proFigur: number): {voll: number; rest: number} => {
	const voll = Math.floor(Math.max(0, wert) / proFigur);
	return {voll, rest: Math.max(0, wert) - voll * proFigur};
};

/** Rasteraufteilung (Spalten × Reihen) für `n` Figuren mit fester Spaltenzahl. */
export const raster = (n: number, spalten: number): {spalten: number; reihen: number} => ({spalten: Math.min(n, spalten), reihen: Math.ceil(n / spalten)});
