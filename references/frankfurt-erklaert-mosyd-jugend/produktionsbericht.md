# Produktionsbericht – #28 „Frankfurts Jugend: 2002 vs. 2026“

| | |
|---|---|
| Komposition | `FrankfurtErklaertMosydJugend` (`src/videos/frankfurt-erklaert-mosyd-jugend/`) |
| Kanal | FrankfurtRedNews (`handleWithAt('news')`, offizielles Logo unverändert, Profilbild unverändert) |
| Produziert | Mo 07.12.2026 |
| Recherchestand | 07.12.2026, 08:50 Uhr (MEZ); Nachkontrolle 09:44 Uhr ohne Änderung – Einzelheiten in `sources.md` |
| Format | Format B „Frankfurt erklärt“, **verlängerte Sonderausgabe** (`sonderausgabe` + `ErklaertEpisode.edition: true`): Informationsteil ≤ 73,5 s ab Frame 0, gesamt ≤ 80 s – nur diese Folge |
| Länge (Timeline) | **2.333 Frames = 77,77 s** bei 30 fps (Stimme 76,29 s + Nachlauf) |
| Informationszeit | **69,52 s nach der Begrüßung** (Ende Begrüßung 1,00 s → Ende p2 70,52 s); Ziel ≈ 70 s |
| Veröffentlichung | nicht automatisch – Upload nur manuell durch den Kanalbetreiber |

## 1. Sprechertext und Adam-Zeiten

Zeiten aus `voiceover.json` (ElevenLabs-Zeichen-Zeitstempel, `captionsSource: elevenlabs-alignment`). Untertitel zeigen Ziffern, gesprochen werden die
ausgeschriebenen Formen (`{Anzeige|Gesprochen}` in `script.json`). „Ewa“ → „Eywa“ automatisch (`config/voice-regeln.json`).

| ID | Start | Dauer | Text (Anzeige) |
|---|---|---|---|
| hook1 | 0,12 s | 0,88 s | Ewa, Frankfurt! |
| j1 | 1,30 s | 6,72 s | 2002 hatten nur vier Prozent der befragten Frankfurter Jugendlichen noch nie Alkohol, Tabak oder andere Drogen konsumiert. |
| j2 | 8,06 s | 1,92 s | Heute sind es 28 Prozent. |
| m1 | 10,06 s | 8,35 s | Das zeigt die Frankfurter Drogentrendstudie mit 1.144 ausgewerteten Schülern von 15 bis 18 an 16 Schulen. |
| a1 | 18,49 s | 2,18 s | Rechnerisch sind das siebenmal so viele. |
| a2 | 20,72 s | 4,57 s | Auch beim Alkohol: Im letzten Monat tranken damals 78 Prozent, heute 40. |
| a3 | 25,33 s | 4,49 s | Mindestens zehnmal im Monat: früher 18, heute drei Prozent. |
| c1 | 29,90 s | 3,85 s | Cannabis haben vier von fünf noch nie probiert, so viele wie nie zuvor. |
| c2 | 33,79 s | 5,13 s | Der Monatskonsum stieg seit 2024 aber leicht, von neun auf zehn Prozent. |
| z1 | 38,93 s | 3,21 s | Täglich geraucht haben damals 36 Prozent, heute acht. |
| z2 | 42,18 s | 4,11 s | E-Produkte wie Vapes nutzen zehn Prozent täglich, etwas mehr als Zigaretten. |
| w1 | 46,37 s | 7,92 s | Mögliche Gründe laut Studienleiter Bernd Werse: verändertes Freizeitverhalten, mehr Akzeptanz für Abstinenz und mehr Gesundheitsbewusstsein. |
| d1 | 54,37 s | 4,84 s | Im Schnitt schauen die Befragten über 24 Stunden pro Woche Videos, Serien und Fernsehen. |
| p1 | 59,27 s | 7,23 s | Und 21 Prozent berichten von psychischen Problemen in den letzten zwölf Monaten, nach 19 Prozent 2024. |
| p2 | 66,54 s | 3,98 s | Weniger Rauschmittel heißt also nicht automatisch weniger Herausforderungen. |
| cta | 70,53 s | 5,75 s | Was glaubt ihr: Warum hat sich so viel verändert? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews! |

Gesprochene Zeichen (Lautschrift, inkl. Begrüßung und Outro): 1.404. Längste Pause zwischen Sätzen 378 ms (≤ 400 ms, `check-pauses`).
„MoSyD“ steht nur im Bild (gesprochen „Drogentrendstudie“). „siebenmal so viele“ = 28 ÷ 4 (im Bild als EIGENE RECHNUNG gekennzeichnet).

## 2. Szenen (aus `erklaertTimelineFor`, Frames bei 30 fps)

| Szene | Ab Frame | Dauer | Inhalt · Kategorie(n) im Bild |
|---|---|---|---|
| zeitreise | 0 | 302 (10,07 s) | Titelbild „FRANKFURTS JUGEND / 2002 VS. 2026“ (geteilte Skyline warm/kühl) → Zeitreise über dem Main, 3D-Jahreszahlen, 4 % → 28 % · WISSENSCHAFTLICHER BEFUND · HISTORISCHER VERGLEICH |
| studie | 294 | 260 (8,67 s) | Schulwelt auf perspektivischer Platte mit 16 Schul-Symbolen, Tablet, Zähler 1.144, 15–18 Jahre, Okt. 2025 – März 2026 · METHODISCHER HINWEIS |
| abstinenz | 548 | 74 (2,47 s) | 100-Personen-Raster 4 → 28, „×7 EIGENE RECHNUNG“, „verschiedene Jahrgänge, nicht dieselben Personen“ |
| alkohol | 614 | 283 (9,43 s) | zwei 3D-Säulen-Paneele 78 → 40 % (letzter Monat) und 18 → 3 % (mind. 10-mal in 30 Tagen), Fokuswechsel am Wort „Mindestens“ |
| cannabis | 889 | 279 (9,30 s) | „4 VON 5“ (Figurenreihe), 2002 54 % → 2025/26 80 % (54 = 100 − 46, eigene Rechnung), Monatskonsum 2002 · 2024 · 2025/26 mit Marker „April 2024 – Teillegalisierung für Erwachsene“ **ohne Kausalpfeil** · ZUSAMMENHANG NICHT BELEGT |
| nikotin | 1160 | 231 (7,70 s) | täglich geraucht 36 → 8 %; E-Produkte 10 % vs. Zigaretten 8 % auf gleicher Skala; „keine Produktdarstellung“ |
| gruende | 1383 | 249 (8,30 s) | drei Erklärungswelten (Freizeit, Akzeptanz, Gesundheit) mit nummerierten Platzhaltern · MÖGLICHE ERKLÄRUNG (laut Studienleiter, keine bewiesene Ursache) |
| medien | 1624 | 154 (5,13 s) | generisches 3D-Gerät, Zähler bis 24,3 h/Woche (Videos, Serien, Fernsehen), Kacheln Internet ≈ 23 h und Spiele 6,5 h, „nicht addieren“ · Selbstauskunft |
| psyche | 1770 | 226 (7,53 s) | Zeitreihe psychische Probleme bis 21 % (2024: 19 %), Selbstauskunft, keine ärztliche Einstufung · GESELLSCHAFTLICHE HERAUSFORDERUNG |
| bilanz | 1988 | 128 (4,27 s) | Generationenvergleich-Tabelle 2002 | 2025/26 (= Infografik-PNG) mit Methodenhinweis |
| outro | 2108 | 225 (7,50 s) | Skyline 2026, Kommentarfrage, Logo `@frankfurtrednews`, FOLGEN, Recherchestand |

Übergänge 6–8 Frames (überlappend). Jede Szene beginnt mit sichtbarer Information ab Frame 0–6 (keine leeren Anfänge, geisterhafte Achsen/Platzhalter
statt Leerflächen); Zähler laufen vom Erscheinen bis zum gesprochenen Wert.

## 3. ElevenLabs (Stimme Adam)

- Stimme **Adam** `pNInz6obpgDQGcFmaJgB` (premade), Modell `eleven_multilingual_v2`, Profil `kurzformat-60` (speed **1.20**), stability 0.45,
  similarity_boost 0.8, style 0.2, use_speaker_boost true, seed 20261104, `mp3_44100_128` – `config/voice.json` unverändert.
- Hörprobe **Lauf #136** (`sampleText`, ≈ 407 Zeichen) per Whisper geprüft.
- Vollvertonung **Lauf #137**: 15 Sätze neu (≈ 1.426 Zeichen laut Cache-Dateien), Begrüßung „Ewa, Frankfurt!“ aus dem Cache (geprüfte Fassung vom 14.11.).
  Whisper sauber, Informationsteil 72,5 s → d1 und z2 gekürzt.
- Nachvertonung **Lauf #138**: nur d1 und z2 (176 Zeichen); danach Pause nach c2 offline gekürzt (`--offline`, 0 Credits).
- Summe neu erzeugter Zeichen für diese Folge ≈ 2.000 (Hörprobe + Voll- + Nachvertonung, Zählung aus `voice-cache/elevenlabs/frankfurt-erklaert-mosyd-jugend/`
  und `sampleText`; die tatsächliche Abrechnung bestimmt ElevenLabs).
- Render-Lauf mit `stimme: vorhanden` → **kein ElevenLabs-Aufruf, 0 Credits**. Kein Wechsel zu Chatterbox/Piper. Der API-Schlüssel bleibt
  ausschließlich GitHub-Secret.

## 4. Grafik und Bausteine

Neu und wiederverwendbar (Format-Ebene):
- `src/formats/frankfurt-erklaert/visuals/EraSkyline.tsx` + `era-skyline-data.ts` – stilisierte Epochen-Skyline: `towersFor(2002)` zeigt nur
  Hochhäuser, die 2002 schon standen (kein FOUR, keine neue EZB, kein Omniturm, Tower 185, Opernturm, Taunusturm, Skyper, Gallileo; dafür der
  2014 abgerissene AfE-Turm); Paletten `warm` (2002) / `cool` (2026), `EraObject`-Symbole. Immer als ILLUSTRATION gekennzeichnet, **keine Archivaufnahme**.
- `src/formats/frankfurt-erklaert/visuals/Stats.tsx` + `stats-geometry.ts` – `PersonGrid100` (100er-Raster), `CompareBars3D` (3D-Säulen mit
  `ghostFrom` = Beschriftung und gestrichelte Grundfläche schon vor dem Wachsen, `floor` = Bodenfläche, `grow` = Wachstumsdauer), `TrendLine`.
- Untertitel: `src/components/subtitles/subtitle-fit.ts` + `TikTokSubtitles fitLongWords` + `ErklaertEpisode.subtitleFit` (**Opt-in, nur #28**) –
  sehr lange Einzelwörter („Gesundheitsbewusstsein“) werden auf die Untertitelbreite (866 px) verkleinert, statt über den Rand zu laufen; fertige Folgen
  rendern unverändert (Test).

Folgenspezifisch (`src/videos/frankfurt-erklaert-mosyd-jugend/`):
- `visuals/Jugend.tsx`: `SchoolBuilding`, `SurveyTablet`, `SchoolIcon`, Erklärungswelten (`WorldFreizeit`, `WorldAkzeptanz`, `WorldGesundheit`),
  `MediaGlyph`, `GenerationTable` (Generationenvergleich).
- `scenes/Scenes.tsx`: `SchoolPlate` (perspektivische Platte mit 16 Schul-Symbolen), `ChartPanel` (Fokus-Paneel), `Device3D` (neutrales CSS-3D-Gerät
  mit Play-Symbol, ohne Marke/App-Oberfläche).

Gestaltungsregeln dieser Folge: keine Konsumszenen, keine Minderjährigen mit Rauschmitteln, keine Produktbilder/Marken (Vapes nur als Wort),
keine Diagnosen (Selbstauskunft), kein Kausalpfeil an der Teillegalisierung, keine Verbindung zu Halloween, Gen Z regelt, 20.11./12.12.
Quellenzeile unter den Untertiteln (y 1.512–1.630), Serien-Overlay oben rechts + `TopTag` links.

## 5. Bildprüfung vor dem Render (Standbilder mit echten Adam-Zeiten)

Behoben nach zwei Prüfrunden: leere Szenenanfänge (Studie, Alkohol, Nikotin, Medien → Geister-Achsen/Titel ab Frame 2), Überlappungen in der
Studie-Szene, Platzhalter „zweiter Vergleich folgt“ (Alkohol) entfernt, Cannabis-Beschriftung und zu dunkle 2024-Säule, Cannabis-Säule 2025/26
erreicht 10 % vor dem Schnitt (`grow={14}`), Nikotin-Beschriftungen überlappten, Medien-Szene mit leerer unterer Hälfte, Lage des 28-%-Blocks in der
Zeitreise, Untertitel „Gesundheitsbewusstsein.“ lief über den rechten Rand (→ `subtitleFit`). Abstinenz (2,47 s) und Bilanz (4,27 s) bleiben kurz,
weil die Schnitte nie gegen die Stimme verschoben werden.

**Lauf #139 ersetzt:** technisch bestanden (2.333 Frames = 77,78 s, 18,06 MB, −14,5 LUFS / −1,6 dBTP, keine Stille, keine Schwarzbilder), aber die
Dunkelprüfung fand 20 Frames (5 fps) mit ≥ 85 % dunklen Pixeln – alle in der Bilanz-Szene (66,4–70,2 s; mittlere Helligkeit 26/255), die zugleich das
Statistik-PNG liefert. Korrektur: Skyline 2002 | 2026 unter der Tabelle sichtbar (leichteres Overlay, Ebene tiefer), langsamer Zoom als Bewegung;
Unterzeile „Täglich geraucht“ (wiederholte die Überschrift) → „2002: alle Tabakprodukte“. Standbild-Messung danach: ≈ 65 % dunkle Pixel, Helligkeit ≈ 37/255.
Außerdem lagen zwei Szenenbilder ungünstig („Abstinenz_100_Personen“ schon in der Überblendung, „Skyline_2026“ mit herunterzählender Jahreszahl
„2020“) → Ende der Zeitreise (2026, 28 %) bzw. Abstinenz bei 0,82. Lauf #140 kurz nach dem Start abgebrochen (enthielt nur die Bilanz-Korrektur).
Finaler Render: Lauf #141 (`stimme: vorhanden`, 0 Credits).

## 6. Tests

- `tests/erklaert-mosyd-jugend.test.ts` (10 Tests): Zahlen gegen `data/fakten.ts`, Ton ↔ Daten, Skyline 2002 ohne spätere Hochhäuser, Raster/Säulen-
  Geometrie, Sonderausgabe-Grenzen (Info 68–72 s nach der Begrüßung, ≤ 73,5 s ab 0, ≤ 80 s gesamt), Cover in `COVER_ZONE`, Branding FrankfurtRedNews,
  verbotene Begriffe/Bezüge, Quellen-/TikTok-Text vorhanden, Untertitel-Anpassung nur für #28.
- Schutztests ergänzt (nur Listen): Sonderausgaben-Liste (`tests/erklaert-eine-woche-danach.test.ts`), Kopfzeile oben rechts
  (`tests/erklaert-20nov-drei-proteste.test.ts`).
- `npm run check` (TypeScript + ESLint + alle Unit-Tests) grün vor dem Render.

## 7. Workflow

Additiver Schritt in `.github/workflows/video-produzieren.yml` („Quellen- und Produktionsbericht für das Artefakt“): legt – nur wenn
`references/<video-id>/` die Dateien enthält – `*_QUELLENBERICHT.md` (= `sources.md`), `*_TIKTOK_TEXT.md` und `*_PRODUKTIONSBERICHT.md` (dieser Bericht
+ FFprobe-Bericht des Laufs) ins Video-Artefakt. Ältere Folgen ohne diese Dateien bleiben unverändert; keine zweite Pipeline.

## 8. Export (Workflow-Artefakt)

- `FrankfurtRedNews_MoSyD_Frankfurts_Jugend_2002_vs_2026_07Dez2026.mp4` (1080 × 1920, 30 fps, H.264 High, AAC 48 kHz, Sprecher −14 LUFS)
- `…_THUMBNAIL.png` · `…_COVER_VORSCHAU.png` · `…_OVERLAY_PRUEFUNG.png` · `…_QUELLEN_PRUEFUNG.png`
- `FrankfurtRedNews_MoSyD_Generationenvergleich_2002_2026.png` (Statistik-PNG = echter Videoframe der Bilanz-Szene)
- 12 × `…_SZENE_<Name>.png` (Skyline_2026, Zeitreise, Skyline_2002_Abstinenz, Schulwelt_Stichprobe, Abstinenz_100_Personen, Alkohol_Vergleich,
  Cannabis_Vergleich, Zigaretten_EProdukte, Erklaerungsansaetze, Digitale_Lebenswelt, Psychische_Belastungen, Generationenvergleich)
- `…_QUELLENBERICHT.md` · `…_PRODUKTIONSBERICHT.md` · `…_TIKTOK_TEXT.md` · `….report.json`
