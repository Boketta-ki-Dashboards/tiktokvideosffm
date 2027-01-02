# QA – #23 „Silvester – zwei Monate nach Halloween: Frankfurt verschärft Feuerwerksverbot“ (FrankfurtRedNews)

Render **Lauf #119** (Workflow „Video produzieren (ElevenLabs Adam)“, `stimme: vorhanden` – kein ElevenLabs-Aufruf), 01.12.2026.
Export `FrankfurtRedNews_Silvester_Feuerwerksverbot_Halloween_01Dez2026.mp4` + `…_THUMBNAIL.png` + `…_COVER_VORSCHAU.png` + `…_OVERLAY_PRUEFUNG.png` +
`…_QUELLEN_PRUEFUNG.png` + sechs Szenenbilder `…_SZENE_{Skyline_Zeitleiste, Rueckblick_Halloween, Bilanz_2025_26, Verbotszonen_Karte, Uhrzeit_F2, Status_Uebersicht}.png`.

**Lauf #118 ersetzt:** technisch bestanden (68,14 s), aber die eigene Prüfung (`blackdetect` d=0,2 s, 95 %) meldete 44,3–45,0 s ein nahezu
schwarzes Bild (Anfang der Uhr-Szene: nur Uhr auf dunklem Grund, 95–97 % dunkle Pixel); Bilanz-Anfang, Ausblick und Outro lagen knapp darunter
(90–94 %). Korrektur: Skyline + Zonenkarte als hellerer Hintergrund, Uhrzeiten ab Szenenbeginn sichtbar (gedimmt bis zum Wort-Cue).

## Technik

| Prüfung | Ergebnis |
|---|---|
| Länge | **68,139 s = 2.044 Frames** (Sonderausnahme: gesamt ≤ 75 s / 2.250 Frames) ✅ |
| Informationsteil | **60,39 s nach der Begrüßung** (Ziel 60 s), 61,40 s ab Frame 0 (Grenze 69 s) ✅ |
| Intro / Outro | Begrüßung „Ewa, Frankfurt!“ 0,12–1,00 s (Cache) · Outro (Kommentarfrage + Abo-Aufruf) 61,40–66,66 s + 1,5 s Nachlauf ✅ |
| Abschnitte (Sprecher) | Einstieg 5,73 s · Rückblick 8,19 s · Bilanz 9,99 s · Feuerwerksverbot (v1–v5) 24,72 s · Maßnahmen 8,05 s · Ausblick 2,82 s (Summe inkl. Pausen 60,39 s) |
| Datei | 22,46 MB, SHA-256 `c3d59cc81ab8edc3…`; Sprecherspur SHA-256 `33c555e566e3c797…` ✅ |
| Video | H.264 High · 1080 × 1920 · 30 fps konstant · yuv420p · BT.709 · Faststart ✅ |
| Audio | AAC LC 48 kHz · **−14,6 LUFS** · LRA 1,9 LU · True Peak **−1,6 dBTP** ✅ |
| Dekodierung (ffmpeg, komplette Datei) | fehlerfrei ✅ |
| Stille ≥ 0,4 s (−50 dB) | keine ✅ |
| Schwarzbilder (`blackdetect` d=0,2 s, 95 %) | keine ✅ (dunkelster Frame 90 % dunkle Pixel, 5-fps-Abtastung) |
| Pausenprüfung Sprecherspur | keine Pause > 400 ms (längste 371 ms) ✅ |
| Whisper-Gegenprobe (medium) | Gesamtspur wortgetreu inkl. „Ey wa Frankfurt“, 181, „fast 100“, 700/700/200/73, „Zeil, Hauptwache und Konstablerwache“, „20 bis 6 Uhr … F2“, „Frankfurt Red News“; v2, v3, a1 und cta einzeln vollständig erkannt (in der Gesamtspur übersprungen – bekannte Whisper-Auslassung). „Grund laut Stadt“ → „Grundlaut statt“ (Stadt/statt gleichlautend) ✅ |
| Tests | `npm run check` grün (TypeScript, ESLint, 352 Tests), davon 12 in `tests/erklaert-silvester.test.ts` ✅ |

## Stimme

ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), `eleven_multilingual_v2`, Profil `kurzformat-60`: speed **1.20** (wie #16–#22), stability 0.45,
similarity_boost 0.8, style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128`. Begrüßung aus dem Cache. Verbrauch laut
Workflow-Protokoll: Hörprobe #116 372 Zeichen · Vollvertonung #117 1.239 Zeichen = **1.611 Zeichen**. Render #118/#119 ohne ElevenLabs-Aufruf.

## Audio

Reguläres Serien-Musikbett (`music/ambient-bed.mp3`, kein `musicSrc`), bestehende Synth-SFX (`whoosh`, `pop`, `blip`, `tick`, `softImpact`,
`paper`, `click`, `stamp`) – keine Böller-, Sirenen- oder Menschenmengen-Geräusche. −14,6 LUFS, Stimme dominant.

## Inhalt / Faktencheck

- Recherchestand **01.12.2026, 12:30 Uhr**, Nachkontrolle 13:05 Uhr ohne Änderung (siehe `sources.md`; frühere Dateifassung nannte irrtümlich 13:15 Uhr).
- Zonen am 29.09.2026 per Allgemeinverfügung festgelegt (Amtsblatt Nr. 40) → **vor Halloween**, im Bild „VOR HALLOWEEN FESTGELEGT“; keine
  Darstellung als Reaktion (Test).
- Zonenkarte **schematisch** nach der Beschreibung der Stadt, Hinweis „maßgeblich sind die offiziellen Karten der Stadt“, keine Fläche westlich
  des Holbeinstegs (Widerspruch Holbeinsteg ↔ Friedensbrücke nicht auflösbar), kein „außerhalb erlaubt“ (Test).
- Bilanz 2025/26 wörtlich aus der vorläufigen Polizeibilanz vom 01.01.2026; keine 2.900, keine Besucherzahlen, kein Bußgeld-Automatismus, keine
  Prognose; Halloween nur offizielle Zahlen, kein Gen-Z-Bezug (Tests).
- Maßnahmen nur allgemein (keine Positionen, keine Einsatztaktik), Zahl der Kräfte „OFFEN“.

## Visuelle Prüfung

- Standbilder alle 45 Frames mit echten Adam-Zeiten, gezielte Nachprüfungen (Rückblick, Verbot, Zonenkarte, Maßnahmen), Szenenbilder einzeln,
  Titelbild-Prüfbogen (9:16, 3:4, Profilraster neben #22/#21, App-Simulation), Quellen- und Overlay-Prüfbogen, Kontaktbogen der fertigen MP4
  (0,5 fps, `kontaktbogen-run119.jpg`).
- Vor dem Render korrigiert: Rückblick begann leer → erste Zeile ab Frame 6; Verbot-Szene mit leerer unterer Hälfte → Zonenkarte + Legende im
  Hintergrund; Kartenetiketten lagen im Untertitelband → Kartenanker höher, Brücken-Etiketten treten beim Zeil-Blick zurück; Zeil zwischen den
  Häusern unsichtbar → Leuchtperlen über den Dächern; Bus-und-Bahn-Hinweis zu spät → ab „Sperrungen am Main“; Szenenbild Zonenkarte lag im Übergang
  → früherer Frame; dunkle Szenenanfänge (Lauf #118) → aufgehellt.
- Kopfzeile oben rechts (y 272), Quellenzeile unter den Untertiteln, @frankfurtrednews in Titelbild, Profilraster, App-Simulation und Outro
  (offizielles Logo unverändert).

## Hinweise

- Keine automatische Veröffentlichung.
- Abschnittslängen weichen vom Richtwert des Auftrags ab (Verbot ≈ 25 s statt 20 s, Maßnahmen ≈ 8 s statt 10 s, Ausblick ≈ 3 s statt 5 s);
  die Gesamtinformationszeit (60,39 s) stimmt. Keine Nachvertonung, um Credits zu sparen.
