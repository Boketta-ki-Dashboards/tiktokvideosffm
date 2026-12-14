/**
 * Markenangaben des TikTok-Kanals – EINZIGE Stelle für Accountname, Logo & Profilbild.
 * Alle Videos/Outros lesen von hier, damit nirgends ein alter Name oder Bildpfad doppelt steht.
 */
export const BRAND = {
	/** TikTok-Handle ohne @ */
	handle: 'frankfurtred3',
	/**
	 * Offizielles FrankfurtRed-Logo (FR-Monogramm, Skyline, Schriftzug „FRANKFURT RED“), 768 × 768 WebP,
	 * Pfad relativ zu `public/` (für `staticFile()`). Standard für ALLE neuen Outros, Follow-CTAs und Profilhinweise
	 * ab „Gen Z regelt – Phase 2“ (15.11.2026) – Darstellung nur über `<BrandLogo>` (src/components/brand/BrandLogo.tsx).
	 */
	logoFile: 'brand/frankfurtred-logo.webp',
	logoAlt: 'FrankfurtRed – offizielles Logo',
	/** Buchstabe im alten Profilbild – nur noch für bereits fertige Folgen (BrandAvatar), nicht für neue Produktionen */
	avatarLetter: 'S',
	/** Farbverlauf des alten Profilbilds / Akzent für Logo-Ring */
	avatarGradient: ['#FF3B4E', '#8B1E3F'] as const,
} as const;

/**
 * Kanalname ab „Krankheitsfälle auf zwei Condor-Flügen“ (#17, 23.11.2026): Der TikTok-Account heißt jetzt **FrankfurtRedNews**
 * (vorher FrankfurtRed3). Profilbild/Logo, Farben und Stil bleiben unverändert. Fertige Folgen (#01–#16) behalten `BRAND.handle`
 * und werden nicht verändert – neue Folgen wählen ausdrücklich `'news'` (Outro, Titelbild-Logozeile, Prüfbögen).
 * `spoken` = Lautschrift für Adam (wie „Frankfurt Rett Drei“ bei FrankfurtRed3, damit „Red“ nicht wie „rät“ klingt).
 */
export const BRAND_NEWS = {
	name: 'FrankfurtRedNews',
	handle: 'frankfurtrednews',
	spoken: 'Frankfurt Rett News',
	since: '2026-11-23',
} as const;

/** Kanal-Variante: `'red3'` = bisheriger Name (Standard für alle fertigen Folgen), `'news'` = FrankfurtRedNews (ab #17). */
export type BrandVariant = 'red3' | 'news';

export const handleWithAt = (variant: BrandVariant = 'red3') => `@${variant === 'news' ? BRAND_NEWS.handle : BRAND.handle}`;

/**
 * FRANKFURTREDNEWS BRAND INTRO LOCK (Kanalbetreiber, 14.12.2026): feste Begrüßung JEDER Folge, unabhängig von Thema, Ort und Datum.
 * Einzige Quelle: config/brand-intro.json (gelesen von scripts/voice/check-intro.mjs); diese Konstante spiegelt sie für Remotion –
 * tests/brand-intro.test.ts prüft, dass beide identisch sind.
 * - `displayText`/`subtitleText` („Ewa, Frankfurt!“): alles Sichtbare – Untertitel, Intro-Typografie, Einblendungen.
 * - `spokenText` („Eywa, Frankfurt!“): nur die Lautschrift für ElevenLabs Adam (automatisch über config/voice-regeln.json → aussprache).
 * Nie `spokenText` anzeigen, nie eine andere Begrüßung verwenden (auch wenn ein Auftrag sie vorschlägt) – ändern nur auf
 * ausdrückliche Anweisung des Kanalbetreibers. Im Sprecherskript steht als erster Satz `{"id": "hook1", "text": "Ewa, Frankfurt!"}`.
 */
export const BRAND_INTRO = {
	displayText: 'Ewa, Frankfurt!',
	subtitleText: 'Ewa, Frankfurt!',
	spokenText: 'Eywa, Frankfurt!',
	segmentId: 'hook1',
	voice: 'Adam',
	voiceId: 'pNInz6obpgDQGcFmaJgB',
	playbackSpeed: 1.2,
	locked: true,
} as const;
