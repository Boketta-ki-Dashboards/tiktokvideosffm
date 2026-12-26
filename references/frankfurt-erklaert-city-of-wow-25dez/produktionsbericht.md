# Produktionsbericht – #44 „800 Jahre Frankfurt in einem alten Bankarchiv“ (Frankfurt: City of WOW!)

- Komposition `FrankfurtErklaertCityOfWow2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **25.12.2026, 20:05 Uhr MEZ** (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Vollvertonung Lauf #211, ein Satz neu in #212 („über Fever“ wurde von Whisper als „über 4 Uhr“ gehört → „beim Anbieter Fever“)
  - Begrüßung (Referenzaufnahme `f50850868202c0738f23`, SHA-256 `220af927…`) und Abo-Aufruf aus dem Cache
  - Pausen offline verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, keine Pause über 400 ms (`check-pauses`)

## Bild: Frankfurt World 2.0 und lokale 3D-Räume

- `"welt": "v2"`, Renderer WebGL (`swangle`). Die große Stadtwelt läuft nur, wo die echte Stadt zu sehen ist: Einstieg (begehbare 800 über dem Main), Aufstieg am
  Main Tower, Gutleutviertel → Skyline
- Alle Innenräume und Epochen sind eigene kleine 3D-Räume (`visuals/raum.ts`: WebGL2, weiche Schatten, Bodenspiegelung, Lichtkegel): Aktenlager, Projektionshalle,
  Marktgasse, Fachwerk → Hochhausfassade, Flughafen, Stadion, Techno-Raum
- Kamerapfade der Camera Engine 2.0 in Episodenzeit (`fahrten.ts`), keine Legacy-Kamera:

| Pfad | Szenen | Frames | größte Bewegung (px/Frame) | größte Tempoänderung (px/Frame²) | Abstand über Dach/Boden | Befunde |
|---|---|---|---|---|---|---|
| `anflug` | einstieg | 0–167 | 14,3 | 3,85 | 28,7 m | 0 |
| `lager` | archiv + halle + grad (eine Fahrt) | 133–781 | 21,0 | 1,00 | Raum | 0 |
| `gasse` | mittelalter | 772–919 | 58,0 | 13,84 | Raum | 0 |
| `fassade` → `turm` | finanzen | 910–1001 | 27,2 · 6,7 | 4,42 · 0,34 | 81,8 m | 0 |
| `flug` · `arena` · `club` | flughafen · stadion · techno | 992–1176 | 8,4 | 0,17 | Raum | 0 |
| `zeit` | dauer + besucher + kalender (eine Fahrt) | 1167–1672 | 0,7 | 0,01 | Raum | 0 |
| `ruf` | besuch + frage + outro (eine Fahrt) | 1663–2059 | 5,2 | 2,75 | 50,4 m | 0 |

  Die höheren Werte bei `gasse` und `lager` sind Gegenstände dicht an der Kamera (Marktstände, Regale), keine Sprünge.

## Ton

- Audio Engine V1, nicht sensibel, `cuts: false`, Atmos `atmo.city` und `atmo.room`; keine Musik aus der Ausstellung, keine Menschenmenge
- Audio-QA lokal vor dem Render: 17 Akzente je 70 s, kleinster Abstand Stimme ↔ Effekt 17,3 dB, −14,8 LUFS / −1,6 dBTP → sechs Nebeneffekte leiser gestellt

## Prüfungen vor dem Render

- Typecheck, ESLint, alle Unit-Tests (643), `sfx:verify`, `check-intro`, `check-pauses`, Audio-QA, Kameraprüfung
- Rund 95 Einzelbilder aller 15 Szenen und Übergänge mit echten Adam-Zeiten, Titelbild, Cover-Vorschau, Overlay- und Quellenzeilen-Prüfung angesehen

## Finaler Render

- **Lauf #213** (https://github.com/Boketta-ki-Dashboards/tiktokvideosffm/actions/runs/51838810073, `stimme: vorhanden`, 0 Credits): **68,65 s = 2.059 Frames, 66,53 MB,
  −14,8 LUFS / −1,6 dBTP**; ein einziger Render, 35 min 20 s reine Renderzeit, 41 min 51 s gesamt
- Fertiges MP4 geprüft: H.264 High, 1080 × 1920, 30 fps, yuv420p, BT.709, AAC 48 kHz (189 kbit/s); keine schwarzen oder eingefrorenen Stellen; Untertitel ↔ Stimme
  (`check-sync`) in Ordnung; Kontaktbogen (1 Bild je Sekunde) angesehen
- Audio-QA des Laufs: 11 Akzente (11,2 je 70 s), kleinster Abstand Stimme ↔ Effekt 17,3 dB, Clipping 0
- Bewegungsmessung über alle 2.059 Bilder: keine identischen Nachbarbilder; sieben Spitzen geprüft – ausschließlich Titel- und Untertitelwechsel, Hintergrund läuft durch;
  Schwenk an der Fassade (Frames 910–940) ohne Helligkeitssprung
- Whisper-Gegenprobe der Sprecherspur in drei Abschnitten: Text inhaltlich korrekt („Fever“ als „Fewer“ notiert)
- Letzte Quellenkontrolle vor der Übergabe: 25.12.2026, 21:31 Uhr MEZ – Banner „bis zum 12.01.2027“, Frankfurt Live (18.000, 12. Januar 2027) und Preis 21,00 €
  bei ErlebnisRaum Frankfurt unverändert

## Einschränkungen

- Fever (Ticketanbieter) HTTP 403, nicht umgangen: kein Preis für ein konkretes Zeitfenster geprüft; im Video kein Preis, in der Caption „laut ErlebnisRaum Frankfurt“.
- Alle Innenräume und Epochen sind Illustrationen; die Reihenfolge im Video ist unsere Dramaturgie, nicht der Ablauf der Show.
