# Produktionsbericht – #42 „Gen Z trifft Frankfurter Politik – was kam beim Gespräch heraus?“

- Komposition `FrankfurtErklaertGenZZukunftsforum2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **23.12.2026, 12:35 Uhr MEZ**; Nachkontrolle 13:09–13:14 Uhr (Artikel unverändert; Jugendparlament-Beschluss 2025 in der Caption ergänzt) (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Hörprobe Lauf #198 (Whisper: Zapf-Rodríguez, MOMEM, Hechler, Mubarik Sabir, Ilan Stefanov, 2027 korrekt), Vollvertonung #199, Ergänzung #200 (j1),
    Nachvertonung des Beteiligten-Satzes #201–#203 („Gen Z regelt“ am Satzende undeutlich → eigener Satz; im Zusammenhang von Whisper korrekt erkannt)
  - Begrüßung und Abo-Aufruf aus dem Cache; geschätzt rund 1.850 Credits laut Plan (inkl. Hörprobe und Nachvertonungen)
  - Pausen offline verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste hörbare Pause 394 ms (`check-pauses`)
  - Begrüßung: Referenzaufnahme `f50850868202c0738f23` (SHA-256 `220af927…`), gesprochen „Eywa, Frankfurt!“, sichtbar „Ewa Frankfurt!“ (`anzeigeOhneKomma`), `check-intro` bestanden
- Audio Engine V1: nicht sensibel, `cuts: false`, Atmo `atmo.city`
  - Audio-QA (lokal, vor dem Render): 12 Akzente je 70 s, kleinster Abstand Stimme ↔ Effekt 14,0 dB, Spitze −0,9 dBTP auf „offen“ → Effekt 6 Frames später und leiser, zwei weitere
    leiser, Gesamtpegel −0,26 dB (Simulation inkl. AAC: −1,7 dBTP, −14,8 LUFS); endgültige Werte siehe `*_AUDIO_QA.md` des Render-Laufs
- Bild: über 150 Einzelbilder aller zwölf Szenen und Übergänge mit echten Adam-Zeiten geprüft; Titelbild, Cover-Vorschau, Overlay-Prüfung, Quellenzeilen-Prüfung und
  Übersicht-PNG angesehen
- Prüfungen: Typecheck, ESLint, `npm test`, `sfx:verify`, `check-intro`, `check-pauses`
- Finaler Render: RENDERLAUF
- Einschränkungen: frankfurt.de HTTP 403 (Bot-Schutz) – nicht umgangen; Stadtmeldung über die Wiedergabe bei Radio Frankfurt belegt. Architektur, Sitzordnung und Figuren
  sind schematisch.
