# QA – #25 „Erneute Explosion in Frankfurt – Gewalt auf Bestellung?“ (FrankfurtRedNews)

Render **Lauf #126** (Workflow „Video produzieren (ElevenLabs Adam)“, `stimme: vorhanden` – kein ElevenLabs-Aufruf), 03.12.2026.
Export `FrankfurtRedNews_Explosion_BergerStrasse_ViolenceAsAService_03Dez2026.mp4` + `…_THUMBNAIL.png` + `…_COVER_VORSCHAU.png` + `…_OVERLAY_PRUEFUNG.png` +
`…_QUELLEN_PRUEFUNG.png` + neun Szenenbilder `…_SZENE_{Skyline_Nordend, Lokal_Status, September_RheinMain, November_Zeitleiste,
Violence_as_a_Service, Praevention, Dashboard_Hessen, IMK_Hamburg, Bestaetigt_Offen}.png`.
Lauf #125 (gleiche Stimme) ersetzt: Anfang der IMK-Szene 59,6–63,0 s mit ≥ 85 % dunklen Pixeln (5-fps-Abtastung; `blackdetect` unauffällig),
Statistik-Szene ≈ 5 s nur mit der 117-Karte → 117-Karte zuerst mittig, bestehende Maßnahmen ab IMK-Szenenbeginn, Abdunklung unten reduziert.

## Technik

| Prüfung | Ergebnis |
|---|---|
| Länge | **78,379 s = 2.351 Frames** (verlängerte Sonderausgabe: gesamt ≤ 80 s; `ErklaertEpisode.edition` → Timeline-Grenze 80 s statt 75 s) ✅ |
| Informationsteil | **70,00 s nach der Begrüßung** (Auftrag: Ziel 70 s), 71,31 s ab Frame 0 (Grenze 73,5 s) ✅ |
| Intro / Outro | Begrüßung „Ewa, Frankfurt!“ 0,12–1,00 s (Cache aus #24) · Outro (Kommentarfrage + Abo-Aufruf) 71,35–76,89 s + Nachlauf 1,49 s ✅ |
| Abschnitte (Sprecher, inkl. Pausen) | aktuelle Explosion 9,03 s · September 10,33 s · November 8,98 s · Violence as a Service 18,37 s · Statistik + Maßnahmen 17,18 s · Bestätigt/Offen 6,12 s |
| Datei | 21,01 MB, SHA-256 `ee75bbe086c4def2…`; Sprecherspur SHA-256 `1c6f6c5d02fe55a0…` (= Repository) ✅ |
| Video | H.264 High · 1080 × 1920 · 30 fps konstant · yuv420p · BT.709 · Faststart ✅ |
| Audio | AAC LC 48 kHz · **−14,4 LUFS** · LRA 2,8 LU · True Peak **−1,8 dBTP** ✅ |
| Dekodierung (ffmpeg, komplette Datei) | fehlerfrei ✅ |
| Stille ≥ 0,4 s (−50 dB) | keine ✅ |
| Schwarzbilder (`blackdetect` d=0,2 s, 95 %) | keine ✅ (dunkelster Frame 84 % dunkle Pixel, IMK-Karte; Lauf #125: 88 %) |
| Pausenprüfung Sprecherspur | keine Pause > 400 ms (längste 363 ms nach der Begrüßung) ✅ |
| Whisper-Gegenprobe (medium) | Gesamtspur wortgetreu inkl. „Ey, war Frankfurt!“, „Violence as a Service“, „17 und 20 Jahre“, „31 Taten bestätigt, 65 noch in Prüfung“, „Frankfurt Red News“; zwei Abweichungen nur in der Gesamtspur („Die Mitglieder ordnen“, „Die Konferenz in Hamburg“) – v1 und m3 einzeln mit medium und small wortgetreu („Die Ermittler ordnen …“, „Bei der Innenministerkonferenz in Hamburg …“) → keine Nachvertonung ✅ |
| Tests | `npm run check` grün (TypeScript, ESLint, 375 Tests), davon 11 in `tests/erklaert-explosion-berger.test.ts` ✅ |

## Stimme

ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), `eleven_multilingual_v2`, Profil `kurzformat-60`: speed **1.20**, stability 0.45, similarity_boost 0.8,
style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128`. Begrüßung aus dem Cache (#24). Verbrauch laut Workflow-Protokoll: Hörprobe #123
428 Zeichen · Vollvertonung #124 1.415 Zeichen (16 Sätze) = **1.843 Zeichen**. Pausen danach offline gekürzt (e2/s3/n2/v4/m2 → 70 ms, m3 → 80 ms,
o1 300 → 40 ms; 0 Credits). Render #125 und #126 ohne API-Aufruf. Keine Aussprache-Korrektur nötig (Hörprobe: „Ey war Frankfurt“, „Violence as a Service“,
„Frankfurt Red News“).

## Inhalt (Sichtprüfung Kontaktbogen `kontaktbogen-run126.jpg`, Szenenbilder, Prüfbögen)

- Titelbild = erste Szene, im 3:4-Ausschnitt und im Profilraster vollständig lesbar; Profilbild/Logo unverändert, @frankfurtrednews.
- Kopfzeile: TopTag links und Serien-Overlay rechts auf einer Linie unter der Suchleiste; Quellenzeile unter den Untertiteln (1- und 2-zeilig geprüft).
- Keine Explosion, kein Feuer, keine Sirenen/Boom-Effekte, keine Gesichter, keine Aktenzeichen, kein Nachbau des Lokals (ILLUSTRATION).
- September-/November-Festnahmen als HISTORISCH, „NICHT DIE HEUTIGE TAT“, „Tatverdacht ≠ Schuld“, „Unschuldsvermutung gilt“.
- 117 · 31 · 65 getrennt („Werte nicht addieren“), IMK: BESTEHT BEREITS ≠ VORSCHLAG HESSENS, „BESCHLUSS: NOCH OFFEN“.
- Alle Texte innerhalb der Sicherheitszonen (Seitenrand ≥ 64 px, rechts ≤ 930 px).
