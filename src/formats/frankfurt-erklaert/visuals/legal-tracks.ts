/**
 * Modulares Rechtsvisualisierungssystem (ab #30, wiederverwendbar) – Statusdefinitionen ohne React (testbar mit node --test).
 *
 * Grundsätze (dauerhaft):
 * - Jeder Zustand hat eine TEXTbeschriftung; Farbe ist nur Zusatz (nie allein bedeutungstragend).
 * - Nur belegte Zustände werden aktiv dargestellt; nicht erreichte Stufen sind `inaktiv` (gestrichelt, gedämpft) – keine automatisch
 *   durchlaufende Kette bis zur Verurteilung.
 * - Ruhige Farben, kein Alarmrot, keine Symbole, die eine Verurteilung nahelegen (kein Hammer, keine Gitter, keine Handschellen).
 * - Verwendbar für Ermittlungsverfahren, Anklagen, Gerichtsverfahren, Disziplinarverfahren, Verwaltungsmaßnahmen, politische Ankündigungen.
 */

export type LegalStatus = 'bestaetigt' | 'verdacht' | 'bericht' | 'recht' | 'angekuendigt' | 'einschaetzung' | 'offen' | 'inaktiv';

export const LEGAL_STATUS: Record<LegalStatus, {label: string; color: string; icon: 'check' | 'doc' | 'info' | 'megaphone' | 'chat' | 'line' | 'clock'; dashed: boolean}> = {
	bestaetigt: {label: 'BESTÄTIGT', color: '#9EC2F0', icon: 'check', dashed: false},
	verdacht: {label: 'TATVERDACHT', color: '#C3B9EE', icon: 'info', dashed: false},
	bericht: {label: 'LAUT BERICHT', color: '#7FD8E6', icon: 'doc', dashed: false},
	recht: {label: 'ALLGEMEINE RECHTSLAGE', color: '#DCE6F5', icon: 'line', dashed: false},
	angekuendigt: {label: 'POLITISCH ANGEKÜNDIGT', color: '#9FD9B4', icon: 'megaphone', dashed: false},
	einschaetzung: {label: 'EINSCHÄTZUNG', color: '#D2B8F2', icon: 'chat', dashed: false},
	offen: {label: 'OFFEN', color: '#E8B65A', icon: 'clock', dashed: true},
	inaktiv: {label: 'NICHT ERREICHT', color: '#7D88A8', icon: 'line', dashed: true},
};

/** Station einer Verfahrensebene. */
export type LegalStation = {label: string; sub?: string; status: LegalStatus; statusText?: string};

/** Verfahrensebene (z. B. Aufenthaltsrecht, Strafverfahren, Disziplinarverfahren). */
export type LegalTrack = {id: string; title: string; subtitle?: string; kind: 'verwaltung' | 'justiz' | 'politik'; stations: LegalStation[]; note?: string};

/** Eine Ebene darf keine „aktive“ Kette bis zum Urteil erzeugen: nach einer inaktiven Station folgt keine aktive mehr. */
export const trackIsHonest = (t: LegalTrack) => {
	let seenInactive = false;
	for (const s of t.stations) {
		if (s.status === 'inaktiv') seenInactive = true;
		else if (seenInactive) return false;
	}
	return true;
};

/** Geometrie (y in px bei 1080 × 1920, Überblick ohne Kamerazoom) – für Layout-Tests gegen LAYOUT.contentBottom. */
export const LEGAL_TRACKS_GEOMETRY = {
	trackTitleTop: [392, 822],
	slabTop: [470, 900],
	slabBottom: [660, 1090],
	stationCardTop: [486, 916],
	stationCardBottom: [640, 1070],
	separatorY: 770,
	/** Hinweis zur Verbindung (z. B. § 154b) ÜBER der Trennlinie – nie über dem Titel der unteren Ebene. */
	bridgeChipTop: 688,
	footTop: 1150,
	footBottom: 1236,
	left: 64,
	right: 1016,
} as const;
