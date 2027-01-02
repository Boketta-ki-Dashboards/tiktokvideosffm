/**
 * #48 „Wie verlief Silvester in Frankfurt wirklich?“ – einzige Datenquelle für Ton, Szenen und Titelbild (Belege: references/frankfurt-erklaert-silvesterbilanz-02jan/sources.md).
 * Nie vermischen: 484 EINSÄTZE ≠ 490 KRÄFTE ≠ mehr als 1.500 POLIZEIKRÄFTE. Der Vorjahreswert 446 stammt ausdrücklich aus der Branddirektionsmeldung vom 01.01.2027
 * (die Vorjahresmeldung nannte 555; die Abweichung ist nicht erklärt → nur in Beschreibung und Quellenbericht).
 */
export const FARBE = {gold: '#FFC46B', rot: '#FF5C66', blau: '#6FB6FF', cyan: '#7FD4FF', gruen: '#7FE0A0', orange: '#FF9A3C', eis: '#C9DDFF', weiss: '#FFFFFF'} as const;

/** Branddirektion Frankfurt, jeweils 19–6 Uhr. */
export const EINSAETZE = {neu: 484, alt: 446, mehr: 38, prozent: '8,5'} as const;
export const ARTEN = {
	braende: {alt: 166, neu: 160, diff: '−6'},
	rettung: {alt: 269, neu: 295, diff: '+26'},
	hilfe: {alt: 11, neu: 29, diff: '+18'},
} as const;
export const KRAEFTE = {gesamt: 490, feuerwehr: 370, rettungsdienst: 120} as const;
/** Polizeipräsidium Frankfurt, vorläufige Bilanz, gesamtes Stadtgebiet. */
export const POLIZEI = {kraefte: 1500, festnahmen: 8} as const;
export const DATUM = {behauptet: '31.12.2026', tatsaechlich: '31.10.2026'} as const;

export const HINWEIS = {
	titel: 'ILLUSTRATION · KEIN EINSATZORT',
	saeulen: 'JEWEILS 19–06 UHR · 1 EBENE = 10 EINSÄTZE',
	arten: 'JEWEILS 19–06 UHR · ILLUSTRATION',
	buehne: 'PERSONAL · ILLUSTRATION',
	polizei: 'VORLÄUFIGE POLIZEIBILANZ · ILLUSTRATION',
	medien: 'SYMBOLBILD · KEINE ECHTEN AUFNAHMEN',
	welt: 'ILLUSTRATION',
} as const;
