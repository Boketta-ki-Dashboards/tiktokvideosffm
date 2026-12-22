# Produktionsbericht – #41 „Ein neues Waldstadion für bis zu 80.000 Fans?“

- Komposition `FrankfurtErklaertWaldstadion2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **22.12.2026, 16:10 Uhr MEZ**; Nachkontrolle 16:38–16:42 Uhr ohne inhaltliche Änderung (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Hörprobe Lauf #195 (Whisper: „60.100“, „Axel Hellmann“, „Machbarkeitsstudie“ korrekt), Vollvertonung #196: 15 Sätze neu (rund 1.205 Credits laut Plan), Begrüßung und
    Abo-Aufruf aus dem Cache
  - Pausen offline aus dem Cache verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste Pause 392 ms (`check-pauses`)
  - Begrüßung: Referenzaufnahme `f50850868202c0738f23` (SHA-256 `220af927…`), gesprochen „Eywa, Frankfurt!“, sichtbar „Ewa Frankfurt!“ (`anzeigeOhneKomma`), `check-intro` bestanden
- Audio Engine V1: nicht sensibel, `cuts: false`, Atmo `atmo.city`
  - Audio-QA (lokal, vor dem Render): keine Fehler, kleinster Abstand Stimme ↔ Effekt 14,7 dB, aber 19 Akzente und Mix-True-Peak −1,0 dBTP → sieben Nebeneffekte leiser,
    zwei Hauptakzente 3–4 Frames später und leiser (Simulation: −1,6 dBTP); endgültige Werte siehe `*_AUDIO_QA.md` des Render-Laufs
- Bild: Standbilder aller zwölf Szenen und Übergänge mit echten Adam-Zeiten geprüft; korrigiert wurden u. a. die Kostenkarte (Rand), die Zielzeile, die Zeitachse der
  Studien-Szene, eine durchscheinende Tribüne im Dach (Sektoren in getrennten Durchgängen), die Skyline im Titelbild und die Schlusskarte (Abstand zum Untertitel).
  Titelbild, Cover-Vorschau, Overlay-Prüfung, Quellenzeilen-Prüfung und Stadionübersicht-PNG angesehen
- Prüfungen: Typecheck, ESLint, `npm test`, `sfx:verify`, `check-intro`, `check-pauses`
- Finaler Render: RENDERLAUF
- Einschränkungen: kicker.de und frankfurt.de HTTP 403 – nicht umgangen; Hellmanns Aussagen deshalb nur über FNP, hessenschau und SGE4EVER. Die Auskunft der Stadiongesellschaft
  hat den Stand 17.12.2026. Bahn- und Tramverlauf sowie alle Zukunftsmodelle sind schematisch.
