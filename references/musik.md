# Musik & Soundeffekte – Nachweis

| Datei | Herkunft | Rechte |
|---|---|---|
| `public/sfx/whoosh.wav`, `impact.wav`, `pop.wav` | synthetisch mit FFmpeg erzeugt (`scripts/audio/generate-sfx.mjs`) | eigene Produktion, keine Fremdsamples |
| `public/music/ambient-bed.mp3` | synthetisch mit FFmpeg erzeugt (`scripts/audio/generate-music.mjs`): Moll-Akkord-Teppich (A1, E2, A2, C3, E3, E4), langsames Tremolo, 24 s nahtloser Loop, 96 kbit/s (≈ 290 KB) | eigene Produktion (reine Sinustöne), keine Fremdsamples, keine Lizenzfragen |

Einsatz: `MusicBed` (Folge 3) spielt das Bett sehr leise (Lautstärke 0,5) und senkt es automatisch unter der Sprecherstimme (Ducking auf 0,2).
Gemessen: Bett allein −23,7 LUFS; im fertigen Video liegt es deutlich unter der Stimme (−14 LUFS). Ein-/Ausschalten per Prop `music`.

## Soundeffekte (ab „Wie Frankfurt weltweit Schlagzeilen machte“)

- **Selbst erzeugt** (`scripts/audio/generate-sfx.mjs`, reine FFmpeg-Synthese, keine Samples Dritter): `public/sfx/*.wav`
  – whoosh, impact, pop (Bestand), click, notify, blip, typewriter, paper, soft-impact, boom, riser, stamp (neu, Spitzenpegel −3 dBFS).
  Ab #09 „4 Proteste – 1 Freitag“ zusätzlich `tick` (Uhr-Ticken für Timeline-Markierungen, 50 ms, ebenfalls reine FFmpeg-Synthese).
- **ElevenLabs Sound Effects** (`eleven_text_to_sound_v3`, erzeugt am 05.11.2026 im Workflow „Video produzieren“, Lauf 6, mit dem
  bezahlten Tarif des Kanalbetreibers): `public/sfx/premium/{boom,typewriter,notify,blip}.mp3`, Prompts in `config/sfx-elevenlabs.json`,
  Rohdateien + Metadaten in `voice-cache/elevenlabs-sfx/`. Ersetzen die gleichnamigen Synth-Effekte über `src/lib/sfx-premium.ts`.

## Christmas Edition (#21, 28.11.2026)

| Datei | Herkunft | Lizenz |
|---|---|---|
| `public/music/christmas-bed.mp3` | selbst komponiert und synthetisiert (`scripts/audio/generate-music-christmas.mjs`, reines Node + FFmpeg): D-Dur-Folge D – Hm – G – A (je 2 Takte), weiche Streicherfläche aus verstimmten Sinustönen, Celesta-/Glocken-Arpeggio (Sinus + Glockenteilton 2,76 × f), tiefe Glocke zum Akkordwechsel, leises Schellen-Rascheln (gefiltertes Rauschen) auf 2 und 4, 96 BPM, 40 s nahtloser Loop, Lautheit −23,9 LUFS (wie `ambient-bed`), 128 kbit/s | eigene Produktion, **keine Samples, keine fremde Melodie oder Aufnahme** → keine Rechtefragen |
| `public/sfx/chime.wav`, `public/sfx/sparkle.wav` | reine FFmpeg-Synthese (`scripts/audio/generate-sfx.mjs`): Glockenspiel-„Ding“ (1568 + 2349 Hz mit Glockenteiltönen, Echo) und kurzer Funkel-Lauf (vier Sinus-Töne + hochpass-gefiltertes Rauschen) | eigene Produktion |

Einsatz: nur in #21 über `ErklaertEpisode.musicSrc` (alle anderen Folgen behalten `ambient-bed.mp3`); `MusicBed` mischt wie bisher (0,3, unter der
Stimme 0,09). `chime` beim Aufleuchten der Sterne/Kennzahlen, `sparkle` bei Kartenmarkern – Grundlautstärken 0,14 bzw. 0,10 (dezent unter der Stimme).
