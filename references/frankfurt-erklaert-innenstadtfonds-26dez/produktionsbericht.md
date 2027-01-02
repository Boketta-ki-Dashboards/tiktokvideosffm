# Produktionsbericht – #45 „Ein Kino in der Alten Brücke?“ (Innenstadtfonds „MITTE gemeinsam gestalten“)

- Komposition `FrankfurtErklaertInnenstadtfonds2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **26.12.2026, 13:45 Uhr MEZ** (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Vollvertonung Lauf #214 (63,4 s Information) → Satz „500–2.000 Euro je Projekt“ in die Grafik verlegt, zweiter Satz gestrafft und in #215 neu gesprochen
  - Begrüßung (Referenzaufnahme `f50850868202c0738f23`, SHA-256 `220af927…`) und Abo-Aufruf aus dem Cache; Whisper-Gegenprobe aller Sätze ohne Textfehler
  - Pausen offline verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste Pause 393 ms

## Bild

- **Schnitt durch die Alte Brücke:** Frankfurt World 2.0 zeigt Brücke, Main, Dom und Skyline; der Kinoraum (`visuals/kino.ts`) wird mit derselben Kamera als eigener 3D-Raum
  gerechnet und im projizierten Schnittumriss gezeigt (`visuals/Bruecke.tsx`) – richtige Parallaxe, die Kamera fliegt ohne Schnitt hinein
- **Innenstadtmodell** (`visuals/stadtmodell.ts`): aus den amtlichen Gebäudedaten der Welt umgefärbt, Fördergebiet innerhalb der Wallanlagen hervorgehoben (schematisch)
- Weitere Schauplätze als lokale 3D-Räume mit dem unveränderten Renderer aus #44: Einkaufsstraße, Hauptwache mit Figuren (Zwei-Knochen-IK), Saftstand, Schaufenster, Buchwerkstatt
- `FrankfurtWorld` hat eine neue optionale Eigenschaft `baeume` (Standard: an, übrige Folgen unverändert) – ohne sie verdecken kahle Kronen den Brückenpfeiler

| Pfad | Szenen | Frames | größte Bewegung (px/Frame) | größte Tempoänderung (px/Frame²) | Befunde |
|---|---|---|---|---|---|
| `hook` | einstieg | 0–94 | 2,0 | 0,03 | 0 |
| `sechs` | sechs | 86–213 | 7,4 | 0,33 | 0 |
| `platz` | platz | 205–357 | 0,6 | 0,01 | 0 |
| `modell` | fonds + ideen + geld (eine Fahrt) | 349–873 | 2,6 | 0,07 | 0 |
| `haupt` | hiphop | 866–952 | 1,2 | 0,01 | 0 |
| `park` | saft | 945–1141 | 4,4 | 1,99 | 0 |
| `main` | bruecke + kino (eine Fahrt) | 1133–1395 | 6,0 | 0,43 | 0 |
| `laden` | laden | 1387–1494 | 0,6 | 0,01 | 0 |
| `tisch` | werkstatt | 1486–1610 | 2,0 | 0,02 | 0 |
| `spaeter` | ausblick + offen (eine Fahrt) | 1602–1835 | 0,7 | 0,01 | 0 |
| `ruf` | frage + outro (eine Fahrt) | 1826–2046 | 0,4 | 0,12 | 0 |

## Ton

- Audio Engine V1, nicht sensibel, `cuts: false`, Atmos `atmo.city`/`atmo.room`; keine Musik oder Samples zum Hip-Hop; Einschenk- und Wassergeräusch im Bestand nicht vorhanden → weggelassen
- Audio-QA lokal: 13 Akzente (13,3 je 70 s), kleinster Abstand Stimme ↔ Effekt 16,2 dB, −14,8 LUFS / −1,5 dBTP → Stimme danach 0,18 dB leiser gestellt

## Prüfungen vor dem Render

- Typecheck, ESLint, alle Unit-Tests (659), `sfx:verify`, `check-intro`, `check-pauses`, Audio-QA, Kameraprüfung
- Rund 130 Einzelbilder aller 16 Szenen und Übergänge, Titelbild, Cover-Vorschau, Overlay- und Quellenzeilen-Prüfung angesehen

## Finaler Render

- Lauf #216 (`stimme: vorhanden`, 0 Credits), einziger Render: https://github.com/Boketta-ki-Dashboards/tiktokvideosffm/actions/runs/51952528622
- Renderdauer 39 min 41 s, gesamter Lauf 46 min 29 s
- 2.046 Frames = 68,20 s, 1080 × 1920, 30 fps, H.264 High, yuv420p, BT.709, 73,22 MB; AAC-LC 48 kHz, 189 kbit/s
- Gemessen am MP4: **−15,1 LUFS** (ebur128; Audio-QA im Workflow −15,0), True Peak **−1,7 dBTP**, 13 Akzente (13,3 je 70 s), kleinster Abstand zur Stimme 16,1 dB
- Prüfung am MP4: kein Schwarzbild, kein Standbild, keine identischen Nachbarbilder; zwei Differenzspitzen (Frame 459, 2012) angesehen = Textwechsel, Kamera ruhig;
  Untertitel und Ton synchron (`check-sync`); Whisper-Gegenprobe des fertigen Tons ohne inhaltliche Abweichung
- Szenenübersicht (18 Motive) aus dem fertigen MP4 erzeugt

## Titelbild V2 (26.12.2026, nach dem Render)

- Auf Wunsch des Kanalbetreibers im klassischen Stil der Folgen bis #43: ohne Rahmen, größere Schrift, dunkleres Motiv mit mehr Skyline (`TitelKlassisch`, `FONDS_THUMB_LAYOUT`)
- Lokal erzeugt (1080 × 1920) und im Profilraster-Prüfbogen angesehen; das MP4 aus Lauf #216 ist unverändert, sein Einstieg zeigt weiterhin den Titel mit Rahmen

## Nachträglich gefundener Bildfehler (Hinweis des Kanalbetreibers, 26.12.2026)

- Im MP4 aus Lauf #216 flackern die grünen Uferflächen am Main in allen Szenen mit dem Innenstadtmodell (Frames 86–213, 349–873, 1602–1835): Z-Fighting zwischen
  deckungsgleichen Bodenschichten. Die Prüfung am MP4 (Schwarzbild, Standbild, Bilddifferenz) hat das nicht erkannt.
- Ursache behoben (`STAFFEL` in `visuals/stadtmodell.ts`), Messung mit der neuen Flimmer-Prüfung: vorher 0,19–0,59 % der Bildfläche, nachher 0,000 %. #43 und #44 stichprobenartig
  geprüft: unauffällig (höchstens 0,027 %).
- Dieselbe Prüfung über die ganze Folge fand zwei weitere Stellen: sich berührende Flächen an Lautsprecher, Pult und Fenstern der Hauptwache (0,10 % → 0,009 %) und die Kamera, die beim
  Einflug ins Kino (Frames 1234–1238) unter die Stadtebene tauchte. Beides im Code behoben (`visuals/hauptwache.ts`, `fahrten.ts`).
- Das ausgelieferte MP4 aus Lauf #216 enthält diese Fehler weiterhin; der Kanalbetreiber hatte zuvor entschieden, die heutige Fassung nicht neu zu rendern.

## Einschränkungen

- frankfurt.de HTTP 403 (Bot-Schutz), nicht umgangen: Die Zwischenbilanz vom 22.12.2026 (sechs umgesetzte Projekte, Ausblick, Fortführung) stammt aus der Übergabe des
  Kanalbetreibers und konnte nicht selbst geöffnet werden; im Video „laut Stadt“.
- Kinoraum, Brückenschnitt und alle Schauplätze sind Illustrationen; Maße des Raums sind nicht bekannt.
