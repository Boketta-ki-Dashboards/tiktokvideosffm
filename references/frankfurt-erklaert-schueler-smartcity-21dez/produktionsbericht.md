# Produktionsbericht – #40 „Schüler planen Frankfurts Zukunft“

- Komposition `FrankfurtErklaertSchuelerSmartCity2027`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **21.12.2026, 15:30 Uhr MEZ**; Nachkontrolle 15:52–15:56 Uhr ohne Änderung (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Hörprobe Lauf #192 (Whisper: „Digital School Story“, „Smart City“, „Gymnasium Riedberg“, „Fürstenberger Schule“, „Anni-Albers-Schule“), Vollvertonung #193
  - Pausen offline aus dem Cache verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste Pause 375–391 ms (`check-pauses`)
  - Begrüßung: Referenzaufnahme `f50850868202c0738f23` (SHA-256 `220af927…`), gesprochen „Eywa, Frankfurt!“, sichtbar „Ewa Frankfurt!“ (`anzeigeOhneKomma`), `check-intro` bestanden
- Audio Engine V1: nicht sensibel, `cuts: false`, 23 Szenen-Effekte + Marken-Akzente, Atmo `atmo.city` (Einstieg/Start und Kommentarfrage)
  - Audio-QA (lokal, vor dem Render): keine Fehler, **13 Akzente je 70 s**, kleinster Abstand Stimme ↔ Effekt **16,2 dB**, Mix −14,5 LUFS / −1,7 dBTP
    (erster Durchlauf 7 Akzente → sieben Schlüsselmomente leicht angehoben, `volume` ≤ 1,2)
- Bild: Stills alle 45 Frames mit echten Adam-Zeiten geprüft; abgeschnittene Ortsbeschriftungen (Riedberg, Schulkarte) und gedrängte Saal-Beschriftungen korrigiert;
  Titelbild, Cover-Vorschau (Profilraster mit #39/#38), Overlay-Prüfung, Quellenzeilen-Prüfung und Projektübersicht-PNG angesehen
- Prüfungen: Typecheck, ESLint, `npm test`, `sfx:verify`, `check-intro`, `check-pauses`
- Finaler Render: Workflow „Video produzieren (ElevenLabs Adam)“, Lauf #194, `stimme: vorhanden` (keine Credits) → **70,04 s = 2.101 Frames, 26,17 MB**, H.264 High, yuv420p, BT.709, AAC 48 kHz 189 kbit/s, Faststart, −14,6 LUFS, True Peak −1,7 dBTP, keine Schwarzbilder (blackdetect), `check-sync` bestanden, Whisper der Begrüßung im MP4: „Ey wa, Frankfurt“; Audio-QA im Workflow: keine Fehler, 13 Akzente je 70 s, Abstand ≥ 16,2 dB
- Einschränkungen: frankfurt.de HTTP 403 (Bot-Schutz) – nicht umgangen; Inhalt der städtischen Mitteilung über Radio Frankfurt und die gemeinsame Projektmitteilung belegt
