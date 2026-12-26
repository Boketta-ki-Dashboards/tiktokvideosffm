# Produktionsbericht – #39 „Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar?“

- Komposition `FrankfurtErklaertGenZSilvesterJanuar2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews
- Recherchestand im Video: **20.12.2026, 16:15 Uhr MEZ**; Nachkontrollen 16:14 und 16:31 Uhr ohne Änderung (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Hörprobe Lauf #188, Vollvertonung #189, Nachvertonung b3/c1/c4 #190 (Kürzung von 62,3 s auf 60 s Information)
  - Pausen offline aus dem Cache verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste Pause 391 ms
  - Begrüßung: Referenzaufnahme `f50850868202c0738f23` (SHA-256 `220af927…`), gesprochen „Eywa, Frankfurt!“, sichtbar „Ewa Frankfurt!“ (`anzeigeOhneKomma`)
  - Whisper-Gegenprobe: „Ey wa Frankfurt!“, „Gen-Z-Aufruf“, „Gen Z regelt Frankfurt“, „Redaktionsnetzwerk Deutschland“, „16. Januar“
- Audio Engine V1: nicht sensibel, `cuts: false`, 20 Szenen-Effekte + Marken-Akzente, Atmo `atmo.city`
  - Audio-QA: keine Fehler, 12 Akzente ≙ 11,8 je 70 s, Abstand Stimme ↔ Effekt ≥ 16,1 dB, Mix vor Normalisierung −14,6 LUFS / −1,3 dBTP
- Prüfungen: Typecheck, ESLint, `npm test` (553 bestanden, 0 Fehler), `sfx:verify`, `check-intro`, `check-pauses`, Prüfbögen (Cover, Overlay, Quellenzeile, 9 Szenenbilder) angesehen
- Finaler Render: Workflow „Video produzieren (ElevenLabs Adam)“, Lauf #191, `stimme: vorhanden` (keine Credits) → **71,21 s = 2.136 Frames, 27,73 MB**, H.264 High, yuv420p, BT.709, AAC 48 kHz, Faststart, −14,6 LUFS, True Peak −1,4 dBTP, keine Schwarzbilder (blackdetect), `check-sync` bestanden
- Faktencheck-PNG nach dem Lauf lokal neu erzeugt (Kalenderringe verdeckten Monat/Jahr → `DatumBlatt ringeKlein`); das Video ist davon nicht betroffen
- Einschränkungen: RND/KN-Artikel HTTP 403 (Schlagzeile und Anriss über Aggregator wörtlich geprüft); genz-regelt.de ab 16:14 Uhr HTTP 403 (Abruf 15:44 Uhr maßgeblich); frankfurt.de HTTP 403 – nichts davon umgangen
