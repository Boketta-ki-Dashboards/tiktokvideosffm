# QA – #24 „Acht Frankfurter Polizisten angeklagt – was wird ihnen vorgeworfen?“ (FrankfurtRedNews)

Render **Lauf #122** (Workflow „Video produzieren (ElevenLabs Adam)“, `stimme: vorhanden` – kein ElevenLabs-Aufruf), 02.12.2026.
Export `FrankfurtRedNews_AchtPolizisten_Anklage_1Polizeirevier_02Dez2026.mp4` + `…_THUMBNAIL.png` + `…_COVER_VORSCHAU.png` + `…_OVERLAY_PRUEFUNG.png` +
`…_QUELLEN_PRUEFUNG.png` + neun Szenenbilder `…_SZENE_{Skyline_Revier, Ermittlungs_Zeitleiste, Anklage_1, Anklage_2, Anklage_3,
Verzweigung_18_8_10, Dienstrecht, Neuaufstellung, Verfahren}.png`.

## Technik

| Prüfung | Ergebnis |
|---|---|
| Länge | **75,008 s = 2.250 Frames** (verlängerte Sonderausgabe: gesamt ≤ 80 s; die Format-Timeline begrenzt auf 75 s → Nachlauf nach dem Abo-Aufruf 1,06 s) ✅ |
| Informationsteil | **67,97 s nach der Begrüßung** (Auftrag 60–70 s), 68,97 s ab Frame 0 (Grenze 73,5 s) ✅ |
| Intro / Outro | Begrüßung „Ewa, Frankfurt!“ 0,12–1,00 s (Cache) · Outro (Kommentarfrage + Abo-Aufruf) 68,97–73,94 s + Nachlauf ✅ |
| Abschnitte (Sprecher, inkl. Pausen) | Einstieg 5,90 s · Ermittlungsbeginn 8,53 s · drei Anklagen 19,12 s (9,70 / 4,66 / 4,76) · 18 → 8 \| 10 10,58 s · Dienstrecht + Neuaufstellung 18,27 s (12,88 + 5,39) · Verfahren 5,28 s |
| Datei | 18,73 MB, SHA-256 `fb7ba0e6a2f4f59c…`; Sprecherspur SHA-256 `b0e13ae59be06adc…` (= Repository) ✅ |
| Video | H.264 High · 1080 × 1920 · 30 fps konstant · yuv420p · BT.709 · Faststart ✅ |
| Audio | AAC LC 48 kHz · **−14,5 LUFS** · LRA 1,9 LU · True Peak **−1,6 dBTP** ✅ |
| Dekodierung (ffmpeg, komplette Datei) | fehlerfrei ✅ |
| Stille ≥ 0,4 s (−50 dB) | keine ✅ |
| Schwarzbilder (`blackdetect` d=0,2 s, 95 %) | keine ✅ (dunkelster Frame 78 % dunkle Pixel, 5-fps-Abtastung, Ende des Outros) |
| Pausenprüfung Sprecherspur | keine Pause > 400 ms (längste 385 ms) ✅ |
| Whisper-Gegenprobe (medium) | Gesamtspur wortgetreu inkl. „Ey, war Frankfurt“, „15 Tatkomplexe … 2025“, „insgesamt 18 Polizeibedienstete“, „Eine Anklage ist noch keine Verurteilung“, „Frankfurt Red News“; k1–k3 und z1 in der Gesamtspur übersprungen (bekannte Whisper-Auslassung), einzeln am 02.12. nach dem Render geprüft: k2, k3, z1 wortgetreu; k1 im Satz „angeforten“, das Wort isoliert („zwei sind angefochten“) mit medium und small korrekt → keine Nachvertonung ✅ |
| Tests | `npm run check` grün (TypeScript, ESLint, 363 Tests), davon 10 in `tests/erklaert-acht-polizisten.test.ts` ✅ |

## Stimme

ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), `eleven_multilingual_v2`, Profil `kurzformat-60`: speed **1.20**, stability 0.45, similarity_boost 0.8,
style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128`. Begrüßung aus dem Cache. Verbrauch laut Workflow-Protokoll: Hörprobe #120
393 Zeichen · Vollvertonung #121 1.389 Zeichen = **1.782 Zeichen**. Pause nach c1 offline von 380 auf 300 ms gesenkt (0 Credits). Render #122 ohne
ElevenLabs-Aufruf.

## Audio

Reguläres Serien-Musikbett (`music/ambient-bed.mp3`), bestehende Synth-SFX (`whoosh`, `pop`, `blip`, `tick`, `softImpact`, `paper`, `click`, `stamp`) –
keine Schlag-, Sirenen- oder Gewaltgeräusche. −14,5 LUFS, Stimme dominant.

## Inhalt / Faktencheck

- Recherchestand **02.12.2026, 12:40 Uhr**, Nachkontrolle 13:03 Uhr ohne Änderung (siehe `sources.md`).
- Verfahrensstand ANGESCHULDIGTE: „Jetzt entscheiden die Gerichte, ob sie die Anklagen zulassen.“ – Verfahrensleiste mit nur „Anklage erhoben“
  bestätigt, „ANKLAGE ≠ VERURTEILUNG“, „Unschuldsvermutung gilt“ (Test).
- Vorwürfe nur als Vorwürfe der StA („sollen“, „laut Staatsanwaltschaft“, „mutmaßlich“), Tatbestände je Komplex (nicht jeder Person einzeln
  zugerechnet), keine Gewaltdarstellung, kein Messer-Symbol, neutrale Personensymbole.
- Strafrecht und Dienstrecht getrennt; die 8 fortgesetzten Disziplinarverfahren ≠ die 8 Angeschuldigten (im Bild + Test); keine Summen.
- Neuaufstellung mit Status (umgesetzt / in Umsetzung / geplant); Umbau Wachbereich nicht als fertig.
- Kein Name der neuen Revierleitung (Verwechslungsgefahr mit dem Polizeipräsidenten); kein Bezug zu Halloween, Gen Z, 2018/„NSU 2.0“ (Test).
- Zitate wörtlich: Poseck „Fehlverhalten muss Konsequenzen haben.“, GdP Hessen „Eine Anklage ist kein Schuldspruch …“ (Wortlaute in
  `wortlaute-2026-12-02.md`).

## Visuelle Prüfung

- Standbilder mit echten Adam-Zeiten, gezielte Nachprüfungen (Einstieg, Zeitleiste, drei Akten, Verzweigung, Dienstrecht, Verfahren), neun
  Szenenbilder einzeln, Titelbild-Prüfbogen (9:16, 3:4, Profilraster neben #23/#22, App-Simulation), Quellen- und Overlay-Prüfbogen, Kontaktbogen
  der fertigen MP4 (0,5 fps, `kontaktbogen-run122.jpg`) und 1-fps-Bogen.
- Vor dem Render korrigiert: leere Aktenflächen → Tatbestände früh sichtbar, Aktenhöhen reduziert; Zeitleisten-Beschriftungen am Rand
  abgeschnitten → kürzere Zeilen, Endausrichtung; Revier-Fassade erschien zu spät → ab „Staatsanwaltschaft“; leerer Anfang der
  Dienstrecht-Szene → erste Zeile ab Frame 4; Zitatkarte umbrach unschön → gestapelt; GdP-Karte zu spät → ab der Zulassungs-Zeile.
- Übergang Titelbild → Einstieg (≈ 1,3–1,5 s): Überblendung ohne Schwarzbild; für ≈ 0,1–0,2 s ist nur die Stadtkarte mit Untertitel zu sehen, bevor
  Skyline, Kopfzeile und Zahl einlaufen – bewusst so belassen (Schnitt ≤ 10 Frames, Hintergrund durchgehend sichtbar).
- Kopfzeile oben rechts (y 272) + `TopTag` links, Quellenzeile unter den Untertiteln, @frankfurtrednews und offizielles Logo in Titelbild,
  Profilraster, App-Simulation und Outro; „Karte: © OpenStreetMap-Mitwirkende“ in den Kartenszenen.
