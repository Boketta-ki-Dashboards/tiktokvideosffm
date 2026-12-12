# Produktionsbericht – #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“

| | |
|---|---|
| Komposition | `FrankfurtErklaertAlkoholKlinik` (`src/videos/frankfurt-erklaert-alkohol-klinikfaelle/`) |
| Titel | FRANKFURTS JUGEND TRINKT WENIGER – WARUM STEIGEN HESSENS KLINIKFÄLLE? · Vorschau-Überschrift „WENIGER ALKOHOL, MEHR KLINIKFÄLLE?“ |
| Kanal | FrankfurtRedNews (`handleWithAt('news')`, offizielles Logo unverändert, Profilbild unverändert) |
| Produziert | Di 08.12.2026 |
| Recherchestand | 08.12.2026, 13:20 Uhr (MEZ); Nachkontrolle ca. 14:03 Uhr ohne Änderung (DAK-HE25, DAK-BUND25) – Einzelheiten in `sources.md` |
| Bezugsjahr | 2025 (DAK-Veröffentlichung 07.12.2026, Daten: Hessisches Statistisches Landesamt bzw. Statistisches Bundesamt) |
| Format | Format B „Frankfurt erklärt“, **verlängerte Sonderausgabe** (`sonderausgabe` + `ErklaertEpisode.edition: true`): Informationsteil ≤ 73,5 s ab Frame 0, gesamt ≤ 80 s – nur diese Folge |
| Länge (Timeline) | **2.351 Frames = 78,37 s** bei 30 fps (Stimme 76,89 s + Nachlauf) |
| Informationszeit | **69,93 s nach der Begrüßung** (Ende Begrüßung 1,00 s → Ende p3 70,93 s); Auftrag ≈ 70 s |
| Rückblick auf #28 | **5,45 s** (r1 + r2, 1,30–6,75 s) = 7,8 % der Informationszeit → **≈ 92 % neue Inhalte** |
| Veröffentlichung | nicht automatisch – Upload nur manuell durch den Kanalbetreiber |

## 1. Sprechertext und Adam-Zeiten

Zeiten aus `voiceover.json` (ElevenLabs-Zeichen-Zeitstempel, `captionsSource: elevenlabs-alignment`). Untertitel zeigen Ziffern, gesprochen werden die
ausgeschriebenen Formen (`{Anzeige|Gesprochen}` in `script.json`, „DAK“ → „De A Ka“). „Ewa“ → „Eywa“ automatisch (`config/voice-regeln.json`).

| ID | Abschnitt | Start | Dauer | Text (Anzeige) |
|---|---|---|---|---|
| hook1 | Intro | 0,12 s | 0,88 s | Ewa, Frankfurt! |
| r1 | 1 Rückblick | 1,30 s | 3,08 s | Gestern ging es um sinkenden Alkoholkonsum bei Frankfurter Schülern. |
| r2 | 1 Einstieg | 4,49 s | 2,26 s | Doch in Hessen stiegen die Krankenhausfälle wieder. |
| h1 | 2 Hessen | 6,93 s | 12,10 s | Laut DAK gab es 2025 insgesamt 586 stationäre Behandlungsfälle wegen Alkoholvergiftung bei 10- bis 19-Jährigen aus Hessen, nach 529 im Vorjahr. |
| h2 | 2 Hessen | 19,08 s | 4,66 s | Das sind knapp elf Prozent mehr, aber noch weniger als 2022. |
| g1 | 3 Alter/Geschlecht | 23,85 s | 6,46 s | Besonders stark stiegen die Fälle bei 15- bis 19-jährigen Jungen: um knapp 18 Prozent auf 273. |
| g2 | 3 Alter/Geschlecht | 30,37 s | 5,59 s | Bei den 10- bis 14-Jährigen ist es umgekehrt: 60 Fälle bei Mädchen, 29 bei Jungen. |
| d1 | 4 Deutschland | 36,12 s | 5,16 s | Bundesweit stieg die Zahl auf 9.438 Fälle, plus siebeneinhalb Prozent. |
| d2 | 4 Deutschland | 41,41 s | 2,36 s | Der Anstieg in Hessen fiel damit stärker aus. |
| k1 | 5 Methodik | 43,96 s | 1,97 s | Das widerspricht der Frankfurter Studie nicht. |
| k2 | 5 Methodik | 46,02 s | 3,67 s | Sie befragt 15- bis 18-Jährige an Schulen zu ihrem Konsum. |
| k3 | 5 Methodik | 49,80 s | 4,34 s | Die Klinikstatistik zählt dagegen Krankenhausfälle einer breiteren Altersgruppe in ganz Hessen. |
| k4 | 5 Methodik | 54,18 s | 2,31 s | Die konkreten Ursachen des Anstiegs bleiben offen. |
| p1 | 6 HaLT | 56,53 s | 5,94 s | In Frankfurt berät das Projekt Hart am Limit betroffene Jugendliche und ihre Eltern, auch direkt nach einem Klinikaufenthalt. |
| p2 | 6 Prävention | 62,59 s | 4,51 s | Die DAK setzt ihre Präventionskampagne 2027 fort. |
| p3 | Fazit | 67,22 s | 3,71 s | Weniger Konsum bedeutet also nicht automatisch weniger Risiken. |
| cta | Outro | 70,95 s | 5,94 s | Findet ihr, dass an Schulen genug über die Risiken von Alkohol aufgeklärt wird? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews! |

Gesprochene Zeichen der fertigen Spur (Lautschrift, inkl. Begrüßung und Outro): 1.485. Längste Pause zwischen Sätzen 400 ms (≤ 400 ms, `check-pauses`).
„knapp elf Prozent“ = 10,8 %, „knapp 18 Prozent“ = 17,7 %, „siebeneinhalb Prozent“ = 7,5 % – alle aus den absoluten Zahlen berechnet (`data/fakten.ts`, Test).

## 2. Szenen (aus `erklaertTimelineFor`, Frames bei 30 fps)

| Szene | Ab Frame | Dauer | Inhalt · Kategorie(n) im Bild |
|---|---|---|---|
| einstieg | 0 | 208 (6,93 s) | Titelbild „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ + „Frankfurt & Hessen“ (3D-Klinik, große 586, „+10,8 %“) → Kamera zieht auf die nächtliche Skyline, Rückblick-Karte „Frankfurter Drogentrendstudie“ (WISSENSCHAFTLICHER BEFUND, ohne Zahlen aus #28) → „HESSEN · KRANKENHAUSFÄLLE ↑ 2025“, Anflug auf die Klinikwelt |
| kennzahl | 200 | 373 (12,43 s) | 586 als Umriss ab Frame 2, füllt sich exakt am Wort „586“ (keine hochzählenden Zwischenwerte); 10–19 JAHRE · WOHNORT HESSEN; 529 → 586, +10,8 % als EIGENE RECHNUNG; „FÄLLE ≠ PERSONEN“ · AMTLICHE STATISTIK |
| verlauf | 565 | 151 (5,03 s) | 3D-Säulen 2022–2025 (668 · 552 · 529 · 586, gleiche Skala, Basis 0), Referenzlinie „NIVEAU 2022“, „2025 WEITER UNTER 2022“ · HISTORISCHER VERGLEICH |
| demografie | 708 | 204 (6,80 s) | Demografie-Studio: gestapelte Säulen Jungen 15–19 232 + 41 = 273 (+17,7 %), Mädchen 15–19 212 + 12 = 224; „41 VON 57“ zusätzlichen Fällen (Anteil am Zuwachs, kein Risiko) |
| juengere | 904 | 180 (6,00 s) | 2×2-Tabelle, 10–14: Mädchen 60 | Jungen 29 auf derselben Skala, „⇄ UMGEKEHRT“, „absolute Fallzahlen, keine Risikoraten · Fälle ≠ Personen“ |
| deutschland | 1076 | 243 (8,10 s) | 2,5D-Karte: Hessen mit Frankfurt → Deutschland; Module HESSEN +10,8 % | DEUTSCHLAND 9.438 (+7,5 %); „ABSTAND: 3,3 PROZENTPUNKTE · EIGENE RECHNUNG“, „keine Rangliste der Länder“ |
| methodik | 1311 | 385 (12,83 s) | Schulwelt (Schulgebäude + Befragungstablet) ↔ Mini-Klinikwelt; Karten MOSYD (Frankfurt, 15–18, Schulbefragung, Selbstauskunft) ≠ KLINIKSTATISTIK (Hessen, 10–19, stationäre Behandlungen); „KEIN AUTOMATISCHER WIDERSPRUCH“, „Frankfurter Kliniktrend 2025 nicht separat belegt“, Ursachen · NICHT ABSCHLIESSEND GEKLÄRT |
| halt | 1688 | 190 (6,33 s) | Nordend-Straße (warm), Schild „HaLT – HART AM LIMIT“, vier Module (Medizinische Versorgung · Beratung · Unterstützung für Familien · Weiterführende Hilfe) ohne Pfeile/Behandlungskette · BESTEHENDES ANGEBOT, ohne Kontaktdaten |
| praevention | 1870 | 147 (4,90 s) | 3D-Kalender 2027 „PRÄVENTION WIRD FORTGESETZT“, Schulgebäude, neutrale Farbblätter (keine Originalplakate), „Zielgruppe laut DAK: 12–17 Jahre“ · ANKÜNDIGUNG |
| schluss | 2009 | 120 (4,00 s) | Klinikwelt → Skyline, „WENIGER KONSUM ≠ RISIKEN BLEIBEN“ |
| outro | 2121 | 230 (7,67 s) | Skyline, Kommentarfrage, Logo `@frankfurtrednews`, FOLGEN, Recherchestand |

Übergänge 8 Frames (überlappend, `zoomThrough`/`flashCut`). Jede Szene beginnt mit sichtbarer Information ab Frame 0–6; Hervorhebungen an Wort-Cues
(`KLINIK_KEYWORDS`). Keine roten Gefahrenfarben, keine Herzmonitore, kein Blaulicht, keine Sirenen/Alarm-/Boom-Geräusche (Test).

## 3. ElevenLabs (Stimme Adam)

- Stimme **Adam** `pNInz6obpgDQGcFmaJgB` (premade), Modell `eleven_multilingual_v2`, Profil `kurzformat-60` (speed **1.20**), stability 0.45,
  similarity_boost 0.8, style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128` – `config/voice.json` unverändert.
- Hörprobe **Lauf #142** (`sampleText`, 340 Zeichen) per Whisper geprüft („De A Ka“, Zahlen, „Hart am Limit“, „Frankfurt Rett News“).
- Vollvertonung **Lauf #143**: 16 Sätze neu (1.450 Zeichen), Begrüßung „Ewa, Frankfurt!“ aus dem Cache (geprüfte Fassung vom 14.11.).
- Nachvertonung **Lauf #144**: nur h1 (Whisper hörte „2025 586“ als eine Zahl → „insgesamt“ eingefügt) und k4 („die konkreten Ursachen“), 270 Zeichen.
- Danach Satzpausen offline angepasst (`--offline`, 0 Credits): Informationszeit 69,93 s, alle Pausen ≤ 400 ms.
- Summe neu erzeugter Zeichen für diese Folge ≈ 2.060 (Hörprobe + Voll- + Nachvertonung, Zählung aus `voice-cache/elevenlabs/frankfurt-erklaert-alkohol-klinikfaelle/`
  und `sampleText`; die tatsächliche Abrechnung bestimmt ElevenLabs).
- Render-Lauf mit `stimme: vorhanden` → **kein ElevenLabs-Aufruf, 0 Credits**. Kein Wechsel zu Chatterbox/Piper. Der API-Schlüssel bleibt
  ausschließlich GitHub-Secret.

## 4. Grafik und Bausteine

Neu und wiederverwendbar (Format-Ebene):
- `src/formats/frankfurt-erklaert/visuals/Klinikwelt.tsx` – symbolische Klinikwelt als echte Perspektiv-Welt in SVG (gleiche `WorldCam`/`projectWorld`
  wie `Waldstadion`): generischer Campus in U-Form (Bettenhaus, zwei Seitenflügel, Eingangspavillon, beleuchtete Fensterreihen), neutrales weißes Plus auf
  Petrol (kein Rotes Kreuz), Grünflächen, Wege, Laternen, ein geparktes Fahrzeug ohne Beschriftung und ohne Blaulicht, dahinter Main und generische
  Skyline. Kameras `KLINIK_CAMS`, `klinikPoint` für 2D-Beschriftungen. Kein echtes Krankenhaus, keine Personen, keine Notfallszene – im Bild immer
  „SYMBOLISCHE DARSTELLUNG · KEIN ECHTES KRANKENHAUS“.
- `Waldstadion.tsx` exportiert zusätzlich `worldToCam`/`worldPolygon` (reiner Export, die Fanzine-Folge #27 rendert unverändert).

Folgenspezifisch (`src/videos/frankfurt-erklaert-alkohol-klinikfaelle/`):
- `visuals/Klinik.tsx`: `StackColumn` (gestapelte 3D-Säule Vorjahr + Zuwachs), `StudioFloor`, `GroupTable` (2×2), `HessenOverlay` (Hessen + Frankfurt-Puls in
  Petrol), `CalendarCard3D`, `ColorSheets` (neutrale Farbblätter statt Kampagnenplakate), `PersonMark`.
- `scenes/Scenes.tsx`: alle Szenen + `KlinikCover` (Titelbild = erste Szene = PNG), `CompareModule`.
- `scenes/Statistik.tsx`: eigenständiges **Statistik-Dashboard** (= Infografik-PNG `FrankfurtRedNews_Alkoholvergiftungen_Hessen_Statistik_2025.png`, kein
  Videoframe): „ALKOHOLVERGIFTUNGEN BEI JUNGEN MENSCHEN“, „Stationäre Behandlungsfälle 2025“, 586 + „+10,8 %“, Verlauf 2022–2025, 2×2-Tabelle,
  Hessen ↔ Deutschland, „Frankfurt: HaLT – Beratung für Jugendliche und Familien“, Quellenzeile „DAK-Gesundheit · Hessisches Statistisches Landesamt ·
  Statistisches Bundesamt · Dezember 2026“.

**Vergleich mit #28:** #28 nutzte die warm/kühl geteilte Epochen-Skyline, 2002/2026-Jahreszahlen, 100er-Raster und Schulwelt als Hauptbilder. #29 nutzt
eine neue Klinikwelt in Petrol/Medizinblau, eine große 3D-Zahl, ein Demografie-Studio, eine Hessen-/Deutschlandkarte und einen 3D-Kalender. Die
Schulwelt erscheint nur klein in der Methodik-Szene als Gegenüberstellung. Das Titelbild hat weder Skyline-Teilung noch Jahreszahlen 2002/2026.

## 5. Bildprüfung vor dem Render (Standbilder mit echten Adam-Zeiten)

Behoben in mehreren Prüfrunden:
- **Titelbild:** Die Klinik lag hinter dem Text. Vier Kameras wurden verglichen; danach bekam das Bettenhaus eine eigene Sichtzone (y 830–996) und eine eigene Kamera (`KLINIK_COVER_CAM`).
- **Irreführende Zwischenwerte:**
  - Der Zähler 400 → 586 zeigte unterwegs „Fälle 2025“-Werte, die es nie gab. Jetzt steht die 586 zuerst als Umriss und füllt sich exakt am Wort.
  - Die Deutschland-Zahl lief hoch. Jetzt erscheint 9.438 direkt am Cue.
- **Überlappungen:**
  - Verlauf: Chip über dem Titel; die Referenzlinie strich die 586-Beschriftung durch.
  - Demografie: Legende.
  - Jüngere: Hinweis.
  - Prävention: Kalendertext abgeschnitten, Hinweis verdeckt.
- **Skalen:** Die Säulen der 10–14-Jährigen hatten eine eigene Skala. Jetzt nutzen sie dieselbe Skala wie die 15–19-Jährigen.
- **Quellenzeile:** Die Zeile der Schluss-Szene war länger als 112 Zeichen und wurde gekürzt.

**Lauf #146 ersetzt:** Technisch bestanden: 2.351 Frames = 78,379 s, 19,42 MB, −14,5 LUFS / −1,6 dBTP, Versatz 0 ms, keine Stille, keine Schwarzbilder.
Die Dunkelprüfung (5 fps, Luma < 26) fand aber 14 Bilder mit 85 % dunklen Pixeln, alle in der Deutschland-Szene (≈ 37–43 s; 83–85 %). Ursache: `GermanyPlane`
gehört zu einer fertigen Folge und bleibt unverändert; es füllt den Hintergrund mit festem Dunkelblau (#070B22).
Korrektur nur in #29:
- Aufhellungsebene mit `mixBlendMode: 'screen'` (Petrol/Medizinblau, Deckkraft 0,3–0,4) über der Karte;
- untere Abdunklung zurückgenommen;
- Deutschland etwas größer (Zoom 0,5 → 0,56).
Standbild-Messung danach: 30–39 % dunkle Pixel.

## 6. Tests

- `tests/erklaert-alkohol-klinik.test.ts` (9 Tests):
  - **Rechnungen:** 10,8 · 17,7 · 5,7 · 7,4 · 3,4 · 7,5 · 71,9 · 84,8 · 3,3 Prozentpunkte; Gruppensummen 586/529 und 9.438/8.781.
  - **Ton ↔ Daten:** „knapp elf“, „knapp 18“, „umgekehrt“, „stärker“.
  - **Verbotene Formulierungen:** „586 Jugendliche“, „Rauschtrinker“, „Komasaufen“, „Rekord“, Kausalwörter, Risikoraten, Rangliste, Frankfurter Fallzahlen, Prognosen, Gen Z/Halloween.
  - **Keine Wiederholung von #28:** Rückblick ≤ 6 s.
  - **Darstellung:** keine Produkt-, Notfall- oder Alarmdarstellung.
  - **HaLT:** ohne Kontaktdaten.
  - **Sonderausgabe:** Grenzen und Information 69–71 s nach der Begrüßung.
  - **Titelbild:** in `COVER_ZONE`.
  - **Pflichtangaben:** Branding FrankfurtRedNews, Pflichttexte des Statistik-PNGs, Szenenbilder in Config-Reihenfolge, Quellen- und TikTok-Text (genau fünf Hashtags).
  - **Untertitel:** passen in die Breite.
- Schutzlisten der älteren Tests ergänzt (nur Listen/Regex): `tests/erklaert-eine-woche-danach.test.ts`, `tests/erklaert-20nov-drei-proteste.test.ts`,
  `tests/erklaert-eintracht-fanzine.test.ts`, `tests/erklaert-genz-konferenz.test.ts`, `tests/erklaert-mosyd-jugend.test.ts`.
- TypeScript, ESLint und alle **421 Unit-Tests** grün vor dem Render.

## 7. Export (Workflow-Artefakt)

Finaler Render **Lauf #147** mit `stimme: vorhanden` (kein ElevenLabs-Aufruf, 0 Credits). Lauf #146 wurde wegen der Dunkelprüfung ersetzt (siehe 5). Lauf #145 wurde kurz nach Beginn des Renderns abgebrochen, weil
dieser Produktionsbericht und die Nachkontrolle in `sources.md` noch nicht im Commit lagen. Er sollte nicht ohne Bericht im Artefakt enden.
Technische Messwerte des finalen Laufs (Länge, Größe, Lautheit, Dunkelprüfung) hängt der Workflow unten automatisch an.

Ergebnis Lauf #147 (FFprobe/ffmpeg am fertigen MP4):
- 2.351 Frames = 78,379 s, 19,69 MB
- H.264 High, 1080 × 1920, 30 fps, yuv420p, BT.709, AAC 48 kHz
- −14,5 LUFS / −1,6 dBTP, Faststart
- Versatz Stimme ↔ Video 0 ms, 186 Untertitelwörter innerhalb ihrer Sätze
- kein Dekodierfehler, keine Stille, keine Schwarzbilder
- 0 Frames mit ≥ 85 % dunklen Pixeln; Höchstwert 75 % im Titelbild bei 0 s

- `FrankfurtRedNews_Alkoholvergiftungen_Hessen_Frankfurt_08Dez2026.mp4` (1080 × 1920, 30 fps, H.264 High, yuv420p, BT.709, AAC 48 kHz, Sprecher −14 LUFS)
- `…_THUMBNAIL.png` (Titelbild „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“) · `…_COVER_VORSCHAU.png` · `…_OVERLAY_PRUEFUNG.png` · `…_QUELLEN_PRUEFUNG.png`
- `FrankfurtRedNews_Alkoholvergiftungen_Hessen_Statistik_2025.png` (Statistik-Dashboard)
- 13 × `…_SZENE_<Name>.png` (Frankfurter_Skyline, Klinikwelt, Kennzahl_586, Verlauf_2022_2025, Demografie_Studio, Aeltere_Jungen_Maedchen,
  Juengere_Altersgruppe, Hessenkarte_Frankfurt, Deutschlandvergleich, Schulwelt_Klinikwelt, HaLT_Nordend, Praevention_2027, Schluss_Skyline)
- `…_QUELLENBERICHT.md` · `…_PRODUKTIONSBERICHT.md` (dieser Bericht + Technikbericht) · `…_TIKTOK_TEXT.md` · `….report.json`
