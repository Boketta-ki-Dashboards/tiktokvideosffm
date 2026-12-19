/**
 * Untertitel-Anpassung für überlange Wörter (ab #28, Opt-in über `TikTokSubtitles.fitLongWords`): Schätzung über die Zeichenzahl,
 * damit z. B. „Gesundheitsbewusstsein“ nicht über den Bildrand läuft. Test: tests/erklaert-mosyd-jugend.test.ts.
 */

/** Geschätzte Breite je Zeichen (Montserrat 900, gemischte Schreibung) in em – leicht großzügig (im Render ≈ 0,61 em gemessen). */
export const SUBTITLE_CHAR_EM = 0.64;

/** Schriftgröße, bei der das längste Wort einer Seite samt schwarzem Rand in `maxWidth` passt (nie größer als `fontSize`). */
export const fitSubtitleFontSize = (words: string[], fontSize: number, maxWidth: number) => {
	const longest = words.reduce((m, w) => Math.max(m, w.trim().length), 0);
	const estimate = longest * fontSize * SUBTITLE_CHAR_EM + fontSize * 0.26;
	return estimate <= maxWidth ? fontSize : Math.floor((fontSize * maxWidth) / estimate);
};
