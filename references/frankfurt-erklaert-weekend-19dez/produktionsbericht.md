# Produktionsbericht – „Was geht am Wochenende in Frankfurt?“ (Wochenendtipps 19./20.12.2026)

**Komposition:** `FrankfurtErklaertWeekend19Dez2026` · **Kanal:** FrankfurtRedNews · **Veröffentlichung:** Samstag, 19.12.2026 (manuell durch den Kanalbetreiber)

## Redaktionelle Fassung

- **Hauptfassung Samstag + Sonntag** (Auftrag Abschnitt 6): Sa 19.12. hr3 Weihnachtssingen (Deutsche Bank Park, Einlass 16 Uhr, Beginn 18 Uhr) und
  So 20.12. VirusMusikRadio-Jahresshow (Landungsbrücken, Gutleutstraße 294, Einlass/Radio 19 Uhr, Bühne 19:30 Uhr, Eintritt frei).
- **Freitagsspiel gestrichen:** Eintracht Frankfurt Frauen – SC Freiburg (18.12., 18:30 Uhr) lag beim Produktionsbeginn bereits zurück → weder im Ton noch im Bild.
- Recherchestand **19.12.2026, 13:35 Uhr MEZ** (Quellen und „Bewusst NICHT verwendet“: `sources.md`).
- Zeitkritische Prüfung: Produktionsbeginn Samstag ca. 13:30 Uhr, Render-Start 14:19 Uhr, **zweite Prüfung bei der Übergabe 19.12.2026, 14:37 Uhr MEZ**
  – vor Einlass (16 Uhr) und Beginn (18 Uhr) → Hauptfassung Samstag + Sonntag bleibt gültig, keine Sonntagsfassung nötig.

## Stimme und Länge

- ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`), Profil `kurzformat-60` = **speed 1.20 einmal** als ElevenLabs-Parameter
  (keine Nachbeschleunigung), übrige Werte unverändert (stability 0.45, similarity 0.8, style 0.2, speaker boost, seed 20261104).
- Begrüßung: gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme `f50850868202c0738f23` (SHA-256 220af927…, 0 Credits); sichtbar und im
  Untertitel „Ewa Frankfurt!“ ohne Komma (`config/brand-intro.json → anzeigeOhneKomma`). Whisper-Gegenprobe: „Ey, war Frankfurt!“.
- Hörprobe **#184**, Vollvertonung **#185** (`nur-stimme`), Pausen offline angepasst (0 Credits): **Information exakt 60,000 s = 1.800 Frames**
  (a1 → Kommentarfrage q1), gesamt 67,61 s Stimme, längste Pause 388 ms (≤ 400 ms).
- Whisper-Gegenprobe der gesamten Spur: Namen („BossHoss“, „StreetLive Family“, „The Grand Jam“, „Landungsbrücken“, „VirusMusikRadio“, „Radio X“) erkannt.

## Bild

- Sonderkonzept „FRANKFURT WEEKEND – die Stadt nach Sonnenuntergang“: nächtliche Main-Welt → zwei Kalenderfenster (SA gold / SO cyan) → Flug über Main
  und Stadtwald zum stilisierten Stadion (Waldstadion-Projektion) → Innenraum mit Bühne und 500 symbolischen Lichtpunkten → Uhr 16 → 18 Uhr →
  Tribünenschnitt mit Preisen nach Kategorie → Ticket-Wende zum RMV-Kombiticket mit S-Bahn → perspektivische OSM-Karte Gutleut → Industriefassade
  und Clubhalle mit zwei Bühnen → 19:00/19:30 → „0,00 € → EINTRITT FREI“ + „KEINE PLATZGARANTIE“ → Funkwellen radio x → Wochenendübersicht → Abo.
- Alles als ILLUSTRATION / SYMBOLISCHE DARSTELLUNG gekennzeichnet; keine Fotos, Künstlerbilder, Logos oder Musik der Künstler (`medienrechte.md`).
- Kopfzeile `top-right` (y 272), keine Folgennummer (`hideEpisodeNumber`), Quellenzeile unter den Untertiteln, TikTok-Sicherheitszonen eingehalten
  (Prüfbögen CoverVorschau, OverlayCheck, QuellenCheck).

## Ton

- Audio Engine V1 (nicht sensibel, `cuts: false`), 13 Szenen-Akzente + 3 Marken-Akzente, Atmo `atmo.city` unter Einstieg/Stadion und Fazit; keine
  Publikums-, Chor- oder Konzertgeräusche (kein vorgetäuschter Originalton). Ergebnis der Audio-QA: `*_AUDIO_QA.md` im Artefakt.

## Render

- Lauf #186 brach im Testschritt ab, bevor gerendert wurde (neue Folge fehlte in der Kopfzeilen-Prüfung `tests/erklaert-20nov-drei-proteste.test.ts`;
  0 Credits) → ergänzt, lokal alle 545 Tests grün.
- **Lauf #187** (`stimme: vorhanden`, Run 50492254711): **69,12 s = 2.073 Frames, 27,05 MB**, 1080 × 1920, 30 fps, H.264 High, yuv420p, BT.709,
  AAC 48 kHz, Faststart; **−14,5 LUFS, True Peak −1,7 dBTP**; Technikbericht BESTANDEN; keine Schwarzbilder (`blackdetect`).
- Audio-QA im Lauf: 16 Effekte, **10 Akzente ≙ 10,1 je 70 s**, kleinster Abstand zu Adam 16,4 dB, keine Fehler, keine Hinweise
  (lokal vorher 7,1 je 70 s → Stadion-Zoom lauter, „18 Uhr“ als `impact.subtle`, Ortsmarke Landungsbrücken als `map.location`).
- Wochenendübersicht (PNG, nicht Teil des Videos) nach dem Lauf korrigiert (Tagesbeschriftung lief über, Groß-/Kleinschreibung) und lokal mit
  demselben Code in 1080 × 1920 neu gerendert; Video unverändert.

## Prüfungen

Typecheck, ESLint, Tests (`tests/erklaert-weekend.test.ts` u. a.), `check-intro`, `check-pauses`, `sfx:verify`, Audio-QA lokal; im Workflow zusätzlich
`check-sync` (Untertitel ↔ Stimme), `render --max`, `verify`, FFprobe-Bericht und Schwarzbild-Prüfung.
