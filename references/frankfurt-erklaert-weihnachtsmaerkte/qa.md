# QA – #21 Christmas Edition „Frankfurt hat mehr Weihnachtsmärkte, als du denkst!“ (FrankfurtRedNews)

Render **Lauf #109** (Workflow „Video produzieren (ElevenLabs Adam)“, `stimme: vorhanden` – kein ElevenLabs-Aufruf), 28.11.2026.
Export `FrankfurtRedNews_Weihnachtsmaerkte_ChristmasEdition_28Nov2026.mp4` + `…_THUMBNAIL.png` + `…_COVER_VORSCHAU.png` + `…_OVERLAY_PRUEFUNG.png` +
`…_QUELLEN_PRUEFUNG.png` + sechs Szenenbilder `…_SZENE_{Beleuchtung, Roemerberg_Nikolaus, Frankfurt_Karte, Goetheturm, CityAlm_Skyline, Uebersicht}.png`.

## Technik

| Prüfung | Ergebnis |
|---|---|
| Länge | **75,008 s = 2.250 Frames** (Sonderausgabe: gesamt ≤ 80 s / 2.400 Frames) ✅ |
| Informationsteil | **67,88 s nach der Begrüßung** (Ziel 65–70 s), 68,88 s ab Frame 0 (Grenze 73,5 s) ✅ |
| Intro / Outro | Begrüßung „Ewa, Frankfurt!“ 0,12–1,00 s · Outro (Kommentarfrage + Abo-Aufruf) 68,94–74,37 s + 0,64 s Nachlauf ✅ |
| Abschnitte (Sprecher) | Beleuchtung 9,07 s · Hauptmarkt 11,34 s · Familien 10,95 s · Höchst 5,35 s · Goetheturm 4,29 s · CityAlm 4,77 s · main Weihnachtszauber 4,28 s · Klassikstadt 5,14 s · Highnachtsmarkt 5,68 s · Öffnungszeiten 6,17 s ✅ |
| Szenen (Frames) | Licht 0–313 · Markt 305–655 · Familie 647–986 · Höchst 978–1148 · Goetheturm 1140–1278 · CityAlm 1270–1423 · Steg 1415–1553 · Klassikstadt 1545–1709 · Thema 1701–1882 · Übersicht 1874–2069 · Outro 2061–2250 |
| Datei | 30,53 MB (32.010.000 Byte), SHA-256 `a56ba77eb03d0f37…`; Sprecherspur SHA-256 `ca214d81695672d4…` ✅ |
| Video | H.264 High · 1080 × 1920 · 30 fps konstant · yuv420p · BT.709 · Faststart ✅ |
| Audio | AAC LC 48 kHz · **−14,5 LUFS** · LRA 1,9 LU · True Peak **−1,4 dBTP** ✅ |
| Dekodierung (ffmpeg, komplette Datei) | fehlerfrei ✅ |
| Stille ≥ 0,4 s (−50 dB) | keine ✅ |
| Schwarzbilder (`blackdetect` d=0,2 s, 95 %) | keine ✅ (Szenenanfänge vorab mit `blackframe` geprüft, max. 25 % sehr dunkle Pixel) |
| Pausenprüfung Sprecherspur | längste Pause 325 ms (Grenze 400) ✅ |
| Whisper-Gegenprobe (medium) | Gesamtspur wortgetreu („Ey wa Frankfurt“, „Fressgas“, „Rossmarkt“, „Mainkei“ = Mainkai, „Goethe-Turm“, „Constablerwache“, „City Alm“, „Main-Weihnachts-Zauber“, „Fechenheim“, „Klassikstadt“, „High-Nachts-Markt“, „Frankfurt Red News“); Nachvertonung (k1, c1, t1) einzeln geprüft ✅ |
| Tests | `npm run check` grün (TypeScript, ESLint, 325 Tests), davon 13 in `tests/erklaert-weihnachtsmaerkte.test.ts` ✅ |

## Stimme

ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`, „Adam - Dominant, Firm“, premade), `eleven_multilingual_v2`, Profil `kurzformat-60`: speed **1.20**,
stability 0.45, similarity_boost 0.8, style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128`. Begrüßung aus dem Cache (#20).
Hörprobe #106 (403 Zeichen) → Aussprache-Anpassungen `{Freßgass|Fress-Gass}`, „hoch hinaus“ ans Satzende; Vollvertonung #107 (≈ 1.403 Zeichen,
Informationsteil 71,6 s – zu lang); Nachvertonung #108 (310 Zeichen: k1 119, c1 92, t1 99; Abschnittspausen 120 → 60 ms offline) → 67,88 s.
Guthaben nicht abfragbar (Key ohne `user_read`). Render #109 ohne ElevenLabs-Aufruf.

## Audio

- Musikbett `public/music/christmas-bed.mp3` – selbst komponiert und synthetisiert (D-Dur, Streicherfläche, Celesta-Arpeggio, Glocken, Schellen;
  96 BPM, 40-s-Loop, −23,9 LUFS), keine Samples, keine fremde Melodie (`references/musik.md`); nur in dieser Folge (`musicSrc`).
- Neue Synth-SFX `chime` (Sterne, Kennzahlen) und `sparkle` (Kartenmarker); übrige Effekte aus der Bibliothek (`whoosh`, `click`, `pop`, `blip`,
  `softImpact`, `paper`, `stamp`). Lautheit des fertigen Videos −14,5 LUFS – Stimme dominant.

## Inhalt / Faktencheck

- Recherchestand **28.11.2026, 18:45 Uhr**, Nachkontrolle 19:15 Uhr ohne Änderung (siehe `sources.md`).
- frankfurt.de (Bot-Schutz, HTTP 403) nicht umgangen; Inhalte über t-online, frizz, Rhein Main Verlag, Frankfurt Tourismus, Stadtmarketing belegt.
- Korrekturen gegenüber dem Auftrag: Altstadt/Braubachstraße-Beleuchtung erst ab 1.12.; Adventskalender-Türchen erst ab 1.12. (Projektion seit 27.11.).
- Beleuchtung: 1.300+ gesamt (86 nicht addiert), Brücken nicht benannt. Prognose 2,5 Mio. nur als PROGNOSE. Öffnungszeiten nur Hauptmarkt.
- Wochenendmärkte (Höchst, Klassikstadt) als „NUR AM 1. ADVENTSWOCHENENDE“, Jahreswechsel nur main Weihnachtszauber.
- Highnachtsmarkt: knapp, neutral, ohne Adresse/Produkte/Konsum, nicht in der Übersicht, Altersgrenze nicht veröffentlicht → nicht behauptet.
- Keine Preise für Essen/Getränke, keine Kriminalität, keine Politik, keine Gen-Z-Themen.

## Visuelle Prüfung

- Standbilder mit echten Adam-Zeiten in vier Durchgängen, Prüfbögen (Titelbild in 9:16/3:4/Profilraster/App, Overlay mit Suchleiste,
  Quellenzeile mit 1-/2-zeiligen Untertiteln) und Kontaktbogen der fertigen MP4 (0,5 fps, `kontaktbogen-run109.jpg`).
- Vor dem Render korrigiert: Hochhäuser zu groß (verdeckten Etiketten) → maßstäblich nach Kamera-Zoom; Karte zu klein/unten leer → tiefer
  verankert, größer, warme Straßenbeleuchtung; Szenen-Tags abgeschnitten → gekürzt; Kartenflug zu kurz (0,6 s) → 0,9 s + Öffnung; Marktkarte
  und Navigator überlappten → Karte schmaler; Texte über dem Riesenrad ohne Hinterlegung → Panels; Karussell vor dem Adventskalender →
  versetzt, Kamerafahrt zum Museum; Goetheturm hinter der Infokarte → niedriger; CityAlm zeigte das Dach schon am Anfang → Start tiefer;
  Main-Szene flach → perspektivischer Flug über den Fluss mit Ständen nur am Anleger; Etiketten der Marktbereiche und der Übersicht
  überlappten → Versatz mit Leitlinien.
- Kopfzeile oben rechts (y 272), Quellenzeile unter den Untertiteln, @frankfurtrednews in Titelbild, Profilraster, App-Simulation und Outro
  (offizielles Logo unverändert).

## Hinweise

- Keine automatische Veröffentlichung.
- Titel bewusst „MEHR ALS NUR DER RÖMERBERG“ statt „7 WEIHNACHTSMÄRKTE IN FRANKFURT“: gezeigt werden sechs Märkte + eine Themenveranstaltung,
  und Frankfurt hat weitere Märkte (z. B. Rosa Weihnacht, Finnischer Basar, Schwedischer Julmarknad).
