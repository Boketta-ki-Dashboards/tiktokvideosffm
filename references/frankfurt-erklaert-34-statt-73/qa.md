# QA – #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (FrankfurtRedNews)

Render **Lauf #115** (Workflow „Video produzieren (ElevenLabs Adam)“, `stimme: vorhanden` – kein ElevenLabs-Aufruf), 30.11.2026.
Export `FrankfurtRedNews_GenZ_73_34_Staedte_30Nov2026.mp4` + `…_THUMBNAIL.png` + `…_COVER_VORSCHAU.png` + `…_OVERLAY_PRUEFUNG.png` +
`…_QUELLEN_PRUEFUNG.png` + sechs Szenenbilder `…_SZENE_{Einstieg_73_34, Webseitenvergleich, Karte_4_Staedte, Online_Zusagen, Frankfurt_Status, Kalender_12Dezember}.png`.

## Technik

| Prüfung | Ergebnis |
|---|---|
| Länge | **67,605 s = 2.028 Frames** (Sonderausnahme: gesamt ≤ 75 s / 2.250 Frames) ✅ |
| Informationsteil | **60,26 s nach der Begrüßung** (Ziel 60 s), 61,26 s ab Frame 0 (Grenze 69 s) ✅ |
| Intro / Outro | Begrüßung „Ewa, Frankfurt!“ 0,12–1,00 s (Cache) · Outro (Kommentarfrage + Abo-Aufruf) 61,36–66,11 s + 1,5 s Nachlauf ✅ |
| Abschnitte (Sprecher) | Einstieg 6,30 s · Vergleich 12,01 s · Organisation 12,25 s · Online-Zusagen 12,22 s · Frankfurt 12,18 s · Ausblick 4,50 s ✅ |
| Datei | 19,45 MB, SHA-256 `086e394e58f5cd22…`; Sprecherspur SHA-256 `b7b21a22dda6d10f…` ✅ |
| Video | H.264 High · 1080 × 1920 · 30 fps konstant · yuv420p · BT.709 · Faststart ✅ |
| Audio | AAC LC 48 kHz · **−14,5 LUFS** · LRA 2,6 LU · True Peak **−1,5 dBTP** ✅ |
| Dekodierung (ffmpeg, komplette Datei) | fehlerfrei ✅ |
| Stille ≥ 0,4 s (−50 dB) | keine ✅ |
| Schwarzbilder (`blackdetect` d=0,2 s, 95 %) | keine ✅ |
| Pausenprüfung Sprecherspur | keine Pause > 400 ms (längste ≈ 320 ms) ✅ |
| Whisper-Gegenprobe (medium) | Gesamtspur wortgetreu inkl. „Ey wa Frankfurt“, Zahlen 26./73/34/39/200.000/12., „München, Köln“, „Frankfurt Red News“; o2 („31. Oktober“) und die Abschnitte z1, z2, f1, a1 einzeln bzw. in Lauf #111 vollständig erkannt (Gesamtspur mit bekannten Whisper-Auslassungen) ✅ |
| „Gen Z regelt“ gesprochen | ❌ in vier Fassungen nicht erkannt (#110 „JNZ“, #111 „Chainz“, #112 „CNZ“, #113 „Jane Z.“) → **nur im Bild** (wie #20) |
| Tests | `npm run check` grün (TypeScript, ESLint, 339 Tests), davon 14 in `tests/erklaert-34-staedte.test.ts` ✅ |

## Stimme

ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`, „Adam - Dominant, Firm“, premade), `eleven_multilingual_v2`, Profil `kurzformat-60`: speed **1.20**
(wie die zuletzt regulär produzierten Folgen #16–#21), stability 0.45, similarity_boost 0.8, style 0.2, use_speaker_boost true, seed 20261104,
`mp3_44100_128`. Begrüßung aus dem Cache. Verbrauch laut Workflow-Protokoll: Hörprobe #110 370 Zeichen · Vollvertonung #111 1.213 ·
Nachvertonung #112 300 (e1, v1, o2: Info 57,9 → 60,5 s) · #113 125 (e1) · #114 99 (e1) = **2.107 Zeichen**. Guthaben nicht abfragbar
(Key ohne `user_read`). Render #115 ohne ElevenLabs-Aufruf.

## Audio

Reguläres Serien-Musikbett (`music/ambient-bed.mp3`, kein `musicSrc`, keine Weihnachtsmusik), bestehende Synth-SFX (`whoosh`, `pop`, `blip`,
`tick`, `softImpact`, `paper`, `click`, `stamp`) – keine Sirenen, keine Menschenmengen-Geräusche. −14,5 LUFS, Stimme dominant.

## Inhalt / Faktencheck

- Recherchestand **30.11.2026, 15:20 Uhr**, Nachkontrolle 15:43 Uhr ohne Änderung (siehe `sources.md`).
- 73 → 34 aus eigenen Abrufen; 73er-Liste zuverlässig rekonstruiert (Test); die 34 = Liste vom 04.11. (Test); keine neue Stadt.
- Keine Absage-/Zerfalls-/Spaltungsbehauptung (Test); Grund „nicht öffentlich geklärt“; graue Ringe „nicht mehr aufgeführt“ statt Kreuze.
- 206.567 = alle bisherigen Runden (Seitencode); 12.12.-Zähler nicht abrufbar (HTTP 403, Bot-Schutz, nicht umgangen); 210.000 nicht verwendet.
- Frankfurt: kein Treffpunkt/keine Uhrzeit/keine Route im Bild; Behörden „fanden wir bisher nicht“ (frankfurt.de nicht abrufbar).
- Keine Links, QR-Codes, Ticket-Knöpfe, Countdown, keine Teilnahmeaufforderung (Test).

## Visuelle Prüfung

- Standbilder alle 45 Frames mit echten Adam-Zeiten (zwei Durchgänge), Szenenbilder einzeln (zwei Durchgänge), Titelbild-Prüfbogen (9:16, 3:4,
  Profilraster neben #21/#20, App-Simulation), Kontaktbogen der fertigen MP4 (0,5 fps, `kontaktbogen-run115.jpg`).
- Vor dem Render korrigiert: Quellen-Plakette und Kartenlegende im Einstieg überlappten → versetzt, dunkler Grund für Kategorie-Chips;
  OFFEN-Hinweise überdeckten die Datumsbeschriftung des Verlaufs → Diagramm kompakter, Hinweise nebeneinander; Organisation begann leer und die
  Legende verdeckte „München“ → Kopfzeile ab Frame 2, Karte kleiner/höher, Legende tiefer; Handy überdeckte die Zusage-Hinweise → Handy kleiner,
  Hinweise in die rechte Spalte; Frankfurter Gruppe um „Ergebnisse: nicht öffentlich“ ergänzt; Szenenbild „Kalender“ lag in der Überblendung →
  früherer Frame.
- Kopfzeile oben rechts (y 272), Quellenzeile unter den Untertiteln, @frankfurtrednews in Titelbild, Profilraster, App-Simulation und Outro
  (offizielles Logo unverändert).

## Hinweise

- Keine automatische Veröffentlichung.
- Zeitbezug: Das Video nennt Daten (26.11., 30.11., 12.12.) statt „vor vier Tagen“ – bleibt beim späteren Hochladen korrekt; Stand im Bild.
