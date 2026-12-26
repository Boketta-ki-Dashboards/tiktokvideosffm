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
- Finaler Render: Workflow „Video produzieren (ElevenLabs Adam)“, Lauf #197 (https://github.com/Boketta-ki-Dashboards/tiktokvideosffm/actions/runs/51100663821), `stimme: vorhanden`
  (keine Credits) → **69,42 s = 2.082 Frames, 37,18 MB**, H.264 High, yuv420p, BT.709, 30 fps, AAC 48 kHz 189 kbit/s, Faststart, −14,5 LUFS, True Peak −1,3 dBTP
  - Audio-QA des Laufs: keine Fehler, 16 Akzente (16,1 je 70 s, Richtwert 8–16 → Hinweis), kleinster Abstand Stimme ↔ Effekt 14,1 dB
  - True Peak nach AAC-Kodierung 0,2 dB über dem Zielwert −1,5 dBTP, unter der Fehlergrenze −1,0 dBTP der Audio-QA; kein Clipping
  - Prüfung des fertigen MP4: keine schwarzen oder eingefrorenen Bilder, Kontaktbogen (39 Bilder) angesehen, Untertitel synchron (`check-sync`), Whisper-Gegenprobe aller Sätze
- Einschränkungen: kicker.de und frankfurt.de HTTP 403 – nicht umgangen; Hellmanns Aussagen deshalb nur über FNP, hessenschau und SGE4EVER. Die Auskunft der Stadiongesellschaft
  hat den Stand 17.12.2026. Bahn- und Tramverlauf sowie alle Zukunftsmodelle sind schematisch.
