# Produktionsbericht – #46 „490 statt 230 – so bereitet sich Frankfurt auf Silvester vor“

- Komposition `FrankfurtErklaertSilvesterKraefte2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **27.12.2026, 18:40 Uhr MEZ**; hessenschau und Presseportal kurz vor dem Render (ca. 19:18 Uhr) erneut abgerufen, unverändert (siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Vollvertonung Lauf #217 (58,0 s Information mit zu langen Pausen) → belegter Satz „Häufig brannten Papierkörbe, Müllbehälter oder Hecken.“ ergänzt und in #218 gesprochen
  - Begrüßung (Referenzaufnahme `f50850868202c0738f23`, SHA-256 `220af927…`) und Abo-Aufruf aus dem Cache
  - Pausen offline verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, längste hörbare Pause 346 ms
  - Whisper-Gegenprobe der Fassung #217: alle Zahlen richtig (490, 230, 180, 120, 11, 555, 166, 269, 135, 44); der ergänzte Satz wird am fertigen Ton geprüft

## Bild

- **Frankfurt World 2.0**: Titel (Fahrzeugbühne über dem Main vor dem Bankenviertel), 555 mit Zeitbogen, Morgenpanorama, Outro
- **Neue, wiederverwendbare Modelle** (`src/formats/frankfurt-erklaert/visuals/`): `fahrzeuge.ts` (Löschfahrzeug, Rettungswagen, Kehrmaschine) und `ziffern3d.ts` (räumliche Zahlen)
- Lokale 3D-Räume mit dem unveränderten Renderer aus #44: Säulen über dem Innenstadtmodell (1 Ebene = 10 Kräfte, gemeinsame Nullbasis), Bühne, Tischkalender, Straßenzeile, räumliche Uhr,
  Straße nachts und am Neujahrsmorgen, Mainkai
- Titel im Videoanfang und PNG aus derselben Komponente, klassischer Stil ohne Rahmen

| Pfad | Szenen | Frames | größte Bewegung (px/Frame) | größte Tempoänderung (px/Frame²) | Befunde |
|---|---|---|---|---|---|
| `titel` | einstieg | 0–34 | 1,9 | 0,00 | 0 |
| `saeulen` | vergleich | 27–333 | 0,6 | 0,01 | 0 |
| `buehne` | kraefte | 325–525 | 4,3 | 0,25 | 0 |
| `kalender` | rueckblick | 517–625 | 3,4 | 0,02 | 0 |
| `bilanz` | bilanz | 617–814 | 1,6 | 0,03 | 0 |
| `arten` | arten | 806–1065 | 9,4 | 0,54 | 0 |
| `bogen` | stunden | 1057–1193 | 0,4 | 0,01 | 0 |
| `nacht` | service (Straße) | 1185–1257 | 0,2 | 0,00 | 0 |
| `karte` | service (Karte) | 1247–1400 | 1,8 | 0,01 | 0 |
| `morgen` | morgen | 1391–1653 | 0,2 | 0,00 | 0 |
| `kai` | mitnehmen | 1645–1721 | 8,1 | 0,96 | 0 |
| `offen` | offen | 1712–1834 | 2,1 | 1,16 | 0 |
| `ruf` | frage + outro (eine Fahrt) | 1826–2048 | 0,4 | 0,12 | 0 |

## Prüfungen vor dem Render

- Typecheck, ESLint, alle Unit-Tests (677), `sfx:verify`, `check-intro`, `check-pauses`, Kameraprüfung, Audio-QA
- Audio-QA lokal: −15,0 LUFS / −2,0 dBTP, 10 Akzente (10,3 je 70 s), kleinster Abstand Stimme ↔ Effekt 14,6 dB; sensibler Modus, keine Sirenen, kein Feuerwerk
- Flimmer-Prüfung: 46 Bilder im ganzen Video, ein Befund (Frame 832, 0,063 %; Szene `arten` dicht nachgeprüft bis 0,070 %). Ursache: Rückseiten der Fenster- und Ladenrahmen lagen exakt auf der
  Wandebene. Bauteile in die Wand versenkt → 22 Bilder der Szene, höchster Wert 0,013 % (Grenze 0,05 %)
- Rund 130 Einzelbilder angesehen: alle Szenen, elf von zwölf Übergängen (der zwölfte am fertigen MP4), je drei aufeinanderfolgende Bilder an zehn Stellen, Titelbild, Cover-, Overlay- und Quellenprüfung

## Finaler Render

- Lauf #219 (`stimme: vorhanden`, 0 Credits), einziger Render: https://github.com/Boketta-ki-Dashboards/tiktokvideosffm/actions/runs/52151564860
- Renderdauer 34 min 49 s, gesamter Lauf 43 min 43 s
- Flimmer-Prüfung erstmals im Workflow vor dem Render: 46 Bilder in 224 s, höchster Wert 0,020 % (Grenze 0,05 %) – bestanden
- 2.048 Frames = 68,27 s, 1080 × 1920, 30 fps, H.264 High, yuv420p, BT.709, 62,16 MB; AAC-LC 48 kHz stereo, 189 kbit/s
- Gemessen am MP4: **−15,0 LUFS**, True Peak **−2,1 dBTP**, 10 Akzente (10,3 je 70 s), kleinster Abstand zur Stimme 14,6 dB
- Prüfung am MP4: kein Schwarzbild, kein Standbild, keine identischen Nachbarbilder; größte Differenzspitze (Frame 1248) angesehen = Überblendung Straße → Karte;
  Untertitel und Ton synchron (`check-sync`); Whisper-Gegenprobe des fertigen Tons ohne inhaltliche Abweichung, einschließlich des ergänzten Satzes
- Szenenübersicht (18 Motive) aus dem fertigen MP4 erzeugt
