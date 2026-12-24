# Produktionsbericht – #43 „Halloween-Update: zweiter Tatverdächtiger abgeschoben und bis zu 600.000 Euro für Geschäfte“

- Komposition `FrankfurtErklaertHalloweenUpdate2026`, Format B, 1080 × 1920, 30 fps, FrankfurtRedNews, keine sichtbare Folgennummer (`hideEpisodeNumber`)
- Recherchestand im Video: **24.12.2026, 15:04 Uhr MEZ** (Abrufe 13:28, 14:29–14:30, 15:04 Uhr; siehe `sources.md`)
- Stimme: ElevenLabs Adam (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`), Profil `kurzformat-60` = speed 1.20 genau einmal als API-Parameter
  - Hörprobe Lauf #206, Vollvertonung #207, Ergänzungen #208 (e3) und #209 (i0)
  - Begrüßung (Referenzaufnahme `f50850868202c0738f23`, SHA-256 `220af927…`) und Abo-Aufruf aus dem Cache; Whisper-Gegenprobe je Satz ohne Textfehler
  - Pausen offline verteilt (0 Credits): Information a1 → q1 **exakt 60.000 ms = 1.800 Frames**, keine Pause über 400 ms (`check-pauses`)
  - Datum und Betrag als eine Untertitel-Einheit (geschütztes Leerzeichen in der Anzeigeform)

## Frankfurt World 2.0 und Cinematic Camera Engine 2.0

- `"welt": "v2"` in `config/videos.json`, Renderer WebGL (`swangle`), Licht `night`, Jahreszeit `winter`, kein Weihnachtsmarkt, kein Schnee
- Eigene Modelle in der Welt über `zusatz`: Ladenzeile (fünf neutrale Geschäfte) und Zeitleiste auf der Zeil
- Eigene Kamerapfade (`cameraPath`, `withDrift`, `lookAt`) in Episodenzeit, keine Legacy-Kamera:

| Pfad | Szenen | Strecke |
|---|---|---|
| `anflug` | einstieg + chronik | Main → Innenstadt → Konstablerwache → Zeil |
| `akten` | karte + vorwurf + recht | Deutschland → Schweiz → Akte → zwei Rechtsebenen (Modellwelt) |
| `laden` | fonds | entlang der Ladenzeile |
| `werk` | schaden + unterlagen + frist + verteiler | Schaufenster → Unterlagen → Kalender (Modellwelt) |
| `ruf` | frage + outro | Zeil → über die Dächer → Skyline |

**Kameraprüfung** (`checkCamera`, Bild für Bild, auch im Folgentest):

| Pfad | Frames | größte Bewegung (px/Frame) | größte Tempoänderung (px/Frame²) | Bildmitte (px/Frame) | kleinster Abstand über Dach/Boden | Befunde |
|---|---|---|---|---|---|---|
| `anflug` | 0–358 | 6,6 | 0,16 | 0,23 | 4,3 m | 0 |
| `laden` | 794–1051 | 1,9 | 0,28 | 0,05 | 2,2 m | 0 |
| `ruf` | 1826–2073 | 4,0 | 0,62 | 0,22 | 10,9 m | 0 |
| `akten` | 349–803 | 46,0 | 13,56 | 1,60 | Modellwelt | 0 |
| `werk` | 1042–1835 | 52,7 | 5,32 | 4,46 | Modellwelt | 0 |

- Übergänge ausschließlich als Überblendung derselben Szene ohne Zusatzzoom; Nachbarbilder an allen elf Übergängen angesehen

## Ton

- Audio Engine V1, sensibler Modus, `cuts: false`, Atmo `atmo.city`; keine Sirenen, kein Glasbruch, keine Menschenmengen, keine Geldgeräusche
- Audio-QA (lokal, vor dem Render): 11 Akzente je 70 s, kleinster Abstand Stimme ↔ Effekt 16,1 dB, −14,8 LUFS. Eine Spitze von −0,9 dBTP lag auf dem Wort „Am“
  (Kartenzoom) → Effekt 12 Frames später (Simulation inkl. AAC: −1,8 dBTP)
- `audio-qa.mjs` rendert Tonspuren jetzt ohne 3D-Stadtbild (`REMOTION_NUR_TON`), sonst liefe die Prüfung bei Folgen mit Frankfurt World 2.0 in das Zeitlimit; Bild und Ton
  der Videos bleiben davon unberührt

## Prüfungen

- Vor dem Render: Typecheck, ESLint, alle Unit-Tests, `sfx:verify`, `check-intro`, `check-pauses`, Audio-QA, Kameraprüfung; über 120 Einzelbilder aller zwölf Szenen und
  Übergänge mit echten Adam-Zeiten, Titelbild, Cover-Vorschau, Overlay- und Quellenzeilen-Prüfung sowie Hilfeübersicht angesehen
- Finaler Render: Workflow „Video produzieren“, `stimme: vorhanden` (0 Credits); Messwerte siehe technischer Bericht im selben Artefakt

- Einschränkungen: frankfurt.de HTTP 403 (Bot-Schutz) – nicht umgangen; Angaben der Stadt über die Mitteilung des Hessischen Wirtschaftsministeriums belegt. Ladenzeile,
  Akte, Schaufenster und Unterlagen sind Illustrationen.
