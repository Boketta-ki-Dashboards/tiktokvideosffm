# SmokingTikTok Studio

Cloudbasiertes Produktionssystem für **animierte TikTok-Erklärvideos** – gebaut mit
[Remotion](https://www.remotion.dev) (React + TypeScript), gerendert in **GitHub Actions**.
Keine kostenpflichtigen Dienste, keine API-Keys, keine lokale Installation nötig.

**Erstes Testvideo:** „Wie die Ereignisse vom 31. Oktober 2026 in Frankfurt internationale Schlagzeilen machten“
– ca. 50 s, 1080 × 1920, 30 fps, H.264/AAC, mit natürlicher deutscher KI-Stimme, synchronen Untertiteln,
animiertem Stadtplan der Nacht (Läden, Uhrzeiten) und Folgen-Abspann.
Alle Fakten sind belegt: [`references/frankfurt-2026-10-31/sources.md`](references/frankfurt-2026-10-31/sources.md).

**Frankfurt World 2.0 + Camera Engine 2.0** (seit 24.12.2026, Standard für alle neuen Folgen): gemeinsame, geografisch richtige Frankfurt-Welt aus amtlichen
Geodaten (18.303 Gebäude, acht Mainbrücken, individuelle Wahrzeichen), sieben Lichtvarianten und 17 ruckfreie, parametrisierte Kamerafahrten.
Kopiervorlage: Komposition `WeltVorlage`. Quellen und Lizenzen: [`sources.md`](references/frankfurt-world-2/sources.md) ·
Bericht: [`bericht.md`](references/frankfurt-world-2/bericht.md)

**„Frankfurt erklärt“ #10 – „Gen-Z-Demo am 20.11. geändert!“** (Komposition `FrankfurtErklaert20NovemberDemoUpdate`, hartes Limit 60 s inkl.
Abo-Aufruf, Stand 18.11.2026, 16:38 Uhr): laut Stadt stationäre Kundgebung statt Demozug an der Weseler Werft (14–16:30 Uhr, bis zu 4.000 **erwartet** –
Prognose, keine Zählung), Vorher/Nachher als symbolische Animation (Route nie veröffentlicht), perspektivische OSM-Karte Ostend mit Main, Flößerbrücke,
EZB und Skyline, Auflagen als Stempel-Karten, laut Innenministerium jetzt fünf Versammlungen (neu: Aufzug „GenZ regelt Bundesbewegung“ 15–17:15 Uhr,
Kaisersack → Carlo-Schmid-Platz, bis 1.500), Sicherheits-Pressekonferenz als Nachrichtengrafik ohne Personen (über 2.000 statt 1.300 Kräfte,
49 Aufenthaltsverbote, 36 Meldeauflagen, Zeil bei Bedarf), Fazit „nicht abgesagt – Ablauf geändert“.
Quellen: [`sources.md`](references/frankfurt-20nov-demo-update-2026-11-18/sources.md)

**„Frankfurt erklärt“ #09 – „4 Proteste – 1 Freitag! Was passiert am 20.11. in Frankfurt?“** (Komposition `FrankfurtErklaert20NovemberDreiProteste`,
≈ 71,8 s inkl. Abo-Aufruf, Sonderausnahme, Stand 17.11.2026): laut Stadt vier getrennte Versammlungen am 20.11., chronologisch je ein eigener Punkt –
10:00 Schulstreik ab Willy-Brandt-Platz (bis 1.200), 11:00 kleiner Zug quer über den Campus Westend (75, OSM-Karte), 14:00 „Gen Z regelt“ als stationäre
Kundgebung an der Weseler Werft (bis 4.000 erwartet), 17:30 Gewerkschaftsjugend am Bockenheimer Depot (bis 500, Route wird geprüft); Auflagen für alle
vier; Tages-Timeline (`DayTimeline`) als Titelbild und vorwärts laufende Orientierungsleiste; Batman-Sequenz nach Younes' eigenem TikTok „20.11 Hausarrest“
(Tür-Animation, Smartphone, Kalender). Erste Folge mit symmetrischer Kopfzeile: Serien-Overlay oben rechts unter der TikTok-Suchleiste + Szenen-Box links
(`TopTag`, Prüfbogen `-OverlayCheck`). Quellen: [`sources.md`](references/frankfurt-erklaert-20nov-drei-proteste/sources.md)

**„Frankfurt erklärt“ #08 – „Nur 13 Demonstranten? – Warum war bei der Gen-Z-Demo kaum jemand?“** (Komposition `FrankfurtErklaert13Demonstranten`,
60,0 s inkl. Abo-Aufruf): Frankfurt am 14.11. laut FNP – zwei Kundgebungen mit zusammen rund 13 Demonstrierenden (Hauptwache rund 10,
Bockenheimer Warte 3, Anmelder laut Polizeisprecher nicht erschienen), 16 Mannschaftswagen in Bereitschaft vor der Matthäuskirche; perspektivische
OSM-Karte (`CityPlane`), animierter Novemberkalender zum Datumschaos (nur mögliche Erklärung), Vorbereitung vs. Verlauf auf der Zeil, Ausblick 20.11.
Quellen: [`sources.md`](references/frankfurt-erklaert-13-demonstranten-2026-11-14/sources.md)

**„Frankfurt erklärt“ #07 – „Gen Z regelt – Phase 2: friedliche Demos, aber 20 Festnahmen in Berlin“** (Komposition `FrankfurtErklaertGenZPhase2`,
≈ 59,0 s, hartes Limit 60 s inkl. Abo-Aufruf): Proteste vom 14.11. – Bremen (bis zu 670, friedlich), Karlsruhe (rund 220, weitgehend friedlich),
Stuttgart (mehrere Hundert, Aufzug untersagt) auf einer 2,5D-Deutschlandkarte; Berlin (100 angemeldet, laut Polizei rund 1.200, 700 Kräfte) auf
einer perspektivischen OSM-Karte mit der belegten Strecke Savignyplatz → Ku'damm → S Halensee; Zwischenfälle laut Polizei (stilisiert), Bilanz
Stand 15.11.: 20 vorläufige Festnahmen, 28 Strafanzeigen, 3 verletzte Polizisten; Festnahme ≠ Verurteilung; 20.11. angekündigt. Erste Folge mit
dem offiziellen FrankfurtRed-Logo (`public/brand/frankfurtred-logo.webp`). Quellen: [`sources.md`](references/frankfurt-erklaert-genz-phase2-2026-11-14/sources.md)

**„Frankfurt erklärt“ #06 – Sondervideo „14.11. – doch eine Gen-Z-Demo in Frankfurt?“** (Komposition `FrankfurtErklaert14November`, ≈ 61,3 s):
14.11. kurz auf der Website von „Gen Z regelt“ genannt und wieder entfernt, inzwischen doch Aktionstag „Phase 2“; laut Polizei Kundgebung an der
Hauptwache (12:30–15:00), getrennt davon Bockenheimer Warte und Aufzug zum Irankonflikt ab Goetheplatz; mehr Einsatzkräfte, Zugangskontrollen
zur Zeil nur im Bedarfsfall, keine konkreten Hinweise auf Ausschreitungen; Ausblick 20.11. laut GEW Hessen.
Quellen: [`sources.md`](references/frankfurt-erklaert-14-november-2026/sources.md)

**„Frankfurt erklärt“ #05 – „76 Fragen – Teil 4: 4 weitere Antworten“** (Komposition `FrankfurtErklaert76FragenTeil4`, ≈ 62,8 s): warum die Polizei
nicht überall gleichzeitig war (bis zu 30 Einsatzorte, OSM-Karte mit belegten Schadensorten), Schaden (Anfangsbilanz 17/5 → laut Wiesbadener
Kurier 35/6 + sechsstellig), Waffengeschäft (Schreckschusswaffen sichergestellt, 18-Jähriger in U-Haft ≠ Urteil), Strafverfolgung (110 Anzeigen,
53 Festnahmen, 73 Tatverdächtige ≠ verurteilt). Erste Folge mit begründeter Längen-Ausnahme: Informationsteil ≤ 61,5 s + Abo-Aufruf.
Quellen: [`sources.md`](references/frankfurt-erklaert-76-fragen-teil4/sources.md)

**„Frankfurt erklärt“ #04 – „76 Fragen – Teil 3: Was ist immer noch offen?“** (Komposition `FrankfurtErklaert76FragenTeil3`): vier Fragen –
Teilnehmerprognose (≈ 2.000 erwartet, 8.000–9.000 gekommen), Gewalt schon bis zur Auflösung, Tatverdächtige unter 14 (§ 19 StGB, §§ 828/832 BGB),
Schäden der Geschäfte (Versicherung zuerst, Stadt prüft). Erstes Titelbild nach der neuen Positionsregel (`COVER_ZONE`) mit Prüfbogen
`FrankfurtErklaert76FragenTeil3-CoverVorschau`. Quellen: [`sources.md`](references/frankfurt-erklaert-76-fragen-teil3/sources.md)

**„Frankfurt erklärt“ #03 – „76 Fragen – Teil 2: erste Antworten“** (Komposition `FrankfurtErklaert76FragenTeil2`, 56,7 s): neue Zahlen des
Innenministers aus dem Innenausschuss (181 verletzte Polizisten, 73 Tatverdächtige), offene Fragen, Maßnahmen für den 20.11., Kontroverse –
schneller (Adam-Kurzformat 1.20, Pausen ≤ 400 ms), Titelbild als erste Szene. Quellen: [`sources.md`](references/frankfurt-erklaert-76-fragen-teil2/sources.md)

**„Frankfurt erklärt“ #02 – „76 Fragen nach der Krawallnacht“ (Teil 1)** (Komposition `FrankfurtErklaert76Fragen`, 57,1 s): was Grüne (21 Fragen)
und FDP (55 Fragen) am 10.11.2026 im Innenausschuss von der Landesregierung wissen wollen – nur Fragen, keine Antworten.
Quellen: [`references/frankfurt-erklaert-76-fragen-landtag/sources.md`](references/frankfurt-erklaert-76-fragen-landtag/sources.md) ·
TikTok-Texte: [`tiktok-text.md`](references/frankfurt-erklaert-76-fragen-landtag/tiktok-text.md) · Teil 2: [`teil2-notiz.md`](references/frankfurt-erklaert-76-fragen-landtag/teil2-notiz.md)

**Neues Format „FRANKFURT ERKLÄRT · IN 60 SEKUNDEN“ – #01 „Nur gefilmt – trotzdem Ärger?“** (Komposition `FrankfurtErklaertDemoFilmen`,
Stimme ElevenLabs Adam, Export `FrankfurtRed3_Erklaert01_DemoFilmen_ADAM_FINAL.mp4`, 59,1 s ≤ 60 s): was gilt, wenn du auf einer Demo nur mitläufst
und filmst – Art. 8 GG, § 125 StGB, Filmen vs. Posten (§§ 22, 23 KUG, § 201 StGB), Kontrolle/Beweismittel/Galerie (§§ 94, 98, 110, 163b StPO),
Auflösung (§ 14 HVersFG). Wiederverwendbares Formatsystem in `src/formats/frankfurt-erklaert/`, 60-s-Grenze wird in Timeline, Tests und Workflow geprüft.
Quellen: [`references/frankfurt-erklaert-01-demo-filmen/sources.md`](references/frankfurt-erklaert-01-demo-filmen/sources.md) ·
Drehbuch: [`drehbuch.md`](references/frankfurt-erklaert-01-demo-filmen/drehbuch.md) ·
TikTok-Texte: [`tiktok-text.md`](references/frankfurt-erklaert-01-demo-filmen/tiktok-text.md)

**„Polizei will deine Galerie sehen – musst du das?“** (Komposition `FrankfurtPoliceRights`, Stimme ElevenLabs Adam,
Export `FrankfurtRed3_Polizeikontrollen_Rechte_ADAM_FINAL.mp4`, 123 s): verstärkte Kontrollen auf der Zeil, warum Fotos/Videos für Ermittlungen
wichtig sind, Zeugenaufruf ≠ Pflicht, freiwillige Bitte vs. angeordnete Maßnahme, PIN vs. Fingerabdruck (BGH 2025) und Sätze für eine ruhige Kontrolle.
Quellen & Rechtsgrundlagen: [`references/frankfurt-2026-11-polizeikontrollen/sources.md`](references/frankfurt-2026-11-polizeikontrollen/sources.md) ·
TikTok-Texte: [`tiktok-text.md`](references/frankfurt-2026-11-polizeikontrollen/tiktok-text.md)

**„Frankfurt am 20. November – wieder Eskalation?“** (Komposition `FrankfurtNov20Forecast`, Stimme ElevenLabs Adam,
Export `FrankfurtRed3_20November_Ausblick_ADAM_FINAL.mp4`): Ausblick mit Halloween-Faktor, angekündigtem Polizeiaufgebot,
Läden und Plot-Twist; jede Aussage als FAKT/ANGEKÜNDIGT/EINSCHÄTZUNG/OFFEN/FIKTION gekennzeichnet.
Quellen: [`references/frankfurt-2026-11-20-ausblick/sources.md`](references/frankfurt-2026-11-20-ausblick/sources.md) ·
TikTok-Texte: [`tiktok-text.md`](references/frankfurt-2026-11-20-ausblick/tiktok-text.md)

**PREMIUM-Fassung** (Komposition `FrankfurtNov20ForecastPremium`, Export `FrankfurtRed3_20November_Ausblick_ADAM_PREMIUM_FINAL.mp4`):
dieselbe Folge mit komplett neu gezeichneter Bildebene (mehrschichtige Nacht-Skyline mit Parallaxe, Fallblatt-Datum, Straßenszene
Halloween ↔ November mit Schieberegler, Nachrichten-Infografik Polizei, detailreiche Ladenfront mit montierten Holzplatten,
2,5D-Fazitkarten, Handwerker-Plot-Twist). Ton, Sprechertext, Timing, Untertitel und Outro sind unverändert: die Original-Komposition
läuft unsichtbar als Tonquelle mit (Tests: `tests/nov20-premium.test.ts`, Sperrdatei `premium/lock.json`).
Änderungsliste und Prüfbericht: [`references/frankfurt-2026-11-20-ausblick/premium.md`](references/frankfurt-2026-11-20-ausblick/premium.md)

**„Wie Frankfurt weltweit Schlagzeilen machte“** (Komposition `FrankfurtWorldwide`, Neufassung der unveröffentlichten Folge 1, Stimme ElevenLabs Adam,
Export `FrankfurtRed3_International_ADAM_FINAL_V2.mp4`): kurzer Ablauf mit Übersichtskarte und Bilanz, virale Bilder (Batman laut AP/Reuters,
Selbstdarstellung des TikTok-Accounts @ichbinyounes; Meme „3 linke Schuhe“), Weltkarte mit Bögen in 24 Länder und Schlagzeilen nach Regionen –
mindestens 26 Medien als Stichprobe. Neues SFX-System (`src/lib/sfx.ts`).
Daten: [`src/videos/frankfurt-2026-10-31-international/data/medien.json`](src/videos/frankfurt-2026-10-31-international/data/medien.json) ·
Quellen: [`references/frankfurt-2026-10-31-international/sources.md`](references/frankfurt-2026-10-31-international/sources.md)

**Folge 2 – „Welche Läden hat es getroffen?“** (Komposition `FrankfurtShops`, ≈ 77,5 s): animierte Schadenskarte der
Innenstadt mit allen recherchierten Geschäften (rot = Diebstahl belegt, orange = Sachschaden, grau = ungeklärt),
Infokarten mit Fotos/Illustrationen, Schadenshöhe, Gesamtbilanz (offiziell vs. Recherche) und Outro @frankfurtred3.
Daten: [`src/videos/frankfurt-2026-10-31-geschaefte/data/shops.json`](src/videos/frankfurt-2026-10-31-geschaefte/data/shops.json) ·
Tabelle & Quellen: [`references/frankfurt-2026-10-31-geschaefte/sources.md`](references/frankfurt-2026-10-31-geschaefte/sources.md) ·
Drehbuch: [`drehbuch.md`](references/frankfurt-2026-10-31-geschaefte/drehbuch.md) · Medienrechte: [`medienrechte.md`](references/frankfurt-2026-10-31-geschaefte/medienrechte.md)

**Folge 3 – „Frankfurt Part 2 – 14. oder 21. November? Wann geht es wirklich weiter?“** (Komposition `FrankfurtNextDemo`, ≈ 79 s, Stimme ElevenLabs Adam):
Kalenderkarten, Deutschlandkarte mit den 34 angekündigten Städten, Polizei-/Verbotsdebatte und Rechtslage (Art. 8 GG). Stand 04.11.2026.
Daten: [`src/videos/frankfurt-2026-11-04-naechste-demo/data/termine.json`](src/videos/frankfurt-2026-11-04-naechste-demo/data/termine.json) ·
Quellen: [`references/frankfurt-2026-11-04-naechste-demo/sources.md`](references/frankfurt-2026-11-04-naechste-demo/sources.md) ·
Drehbuch: [`drehbuch.md`](references/frankfurt-2026-11-04-naechste-demo/drehbuch.md) · Musik: [`musik.md`](references/musik.md)

---

## Video produzieren mit der Standardstimme ElevenLabs Adam

Alle FrankfurtRed3-Videos werden mit **ElevenLabs „Adam“** vertont (zentral in [`config/voice.json`](config/voice.json)).
Der API-Key liegt nur als GitHub-Secret `ELEVENLABS_API_KEY` vor und wird ausschließlich im Workflow genutzt.

1. **Actions → „Video produzieren (ElevenLabs Adam)“ → Run workflow** (nach dem Merge auf `main` sichtbar)
2. `video` wählen (z. B. `FrankfurtNextDemo`), `aktion`: `hoerprobe` · `nur-stimme` · `video`
3. `stimme`: `wiederverwenden` (Standard, keine Credits für unveränderte Sätze) oder `neu-erzeugen`
4. Nach dem Lauf unter **Artifacts**: `FrankfurtRed3_Folge3_ADAM_FINAL-run<N>` (MP4 + Titelbild + Prüfbericht) und
   `…-Sprecher-Adam-run<N>` (MP3 der Stimme). Das Video wird **nicht** automatisch veröffentlicht.

Vor dem Merge funktioniert dasselbe über die Auftragsdatei [`voice-jobs/auftrag.json`](voice-jobs/README.md) (ändern und pushen).
Der Workflow prüft die Stimme über die API (nur die originale Adam-Stimme), das Modell und das Guthaben, erzeugt nur fehlende
Sätze, schneidet sie an den ElevenLabs-Zeitstempeln, baut daraus wortgenaue Untertitel und prüft am Ende die Synchronität
(`scripts/voice/check-sync.mjs`). Bei einem API-Fehler bricht er mit Erklärung ab – ohne heimlich auf eine andere Stimme zu wechseln.

## Video herunterladen (GitHub Actions)

1. Im Repository oben auf **Actions** klicken.
2. Links den Workflow **„Video rendern“** wählen.
3. Rechts **„Run workflow“** → Branch wählen → Eingaben prüfen:
   - `composition`: `FrankfurtWorldwide` (international), `FrankfurtHeadlines` (Folge 1, Sicherung), `FrankfurtShops` (Folge 2) oder `FrankfurtNextDemo` (Folge 3)
   - `video_id`: `frankfurt-2026-10-31`, `frankfurt-2026-10-31-geschaefte` bzw. `frankfurt-2026-11-04-naechste-demo` (nur für Stimme neu erzeugen/importieren)
   - `voice`: `repo` (vorhandene Sprecherspur), `chatterbox` (natürliche Stimme neu erzeugen, ≈ 10–20 min),
     `import` (deine Datei aus `voice-input/`), `piper` (schnelle Roboterstimme) oder `none` (stumm)
   - `crf`: `18` (Qualität)
4. **„Run workflow“** klicken. Nach ca. 3–6 Minuten ist der Lauf grün.
5. Den Lauf öffnen → ganz unten unter **Artifacts** auf `<Komposition>-run<N>` (z. B. `FrankfurtShops-run4`) klicken
   → ZIP herunterladen. Darin: `<Komposition>.mp4`, `<Komposition>-cover.png` (Titelbild) und der Prüfbericht.

Vor dem Merge (der Knopf „Run workflow“ erscheint erst, wenn der Workflow auf `main` liegt): Ändert ein Pull Request
`render-video.yml`, rendert der Workflow automatisch **alle drei Folgen** – die Artefakte hängen am jeweiligen Lauf im PR.

Auf dem iPhone: ZIP in der Dateien-App öffnen → MP4 antippen → Teilen → „Video sichern“ → in TikTok hochladen.
Der Prüfbericht steht zusätzlich in der Zusammenfassung des Workflow-Laufs.

## Was drin ist

| Bereich | Komponenten (`src/components/…`) |
|---|---|
| Städte & Hintergründe | `GradientSky`, `Stars`, `Clouds`, `CitySkyline` (prozedural, jede Stadt), `FrankfurtSkyline` (handgezeichnet, mit Main & Eisernem Steg), `StreetFacades`, `EmergencyLights`, `GrainOverlay` |
| Figuren | `VectorPerson` (Gehzyklus, Jubeln, Schilder mit Symbolen), `Crowd` (Tiefenstaffelung, Marsch) |
| Weltkarte | `WorldMap` (Natural Earth 1:50 Mio., Kamerafahrten, Länder-Highlights, animierte Verbindungsbögen, Pins mit Flaggen-Labels), `PLACES`, `COUNTRY_IDS` |
| Stadtplan | `CityStreetMap` (echte OpenStreetMap-Geometrie, Kamerafahrt, Marker mit Info-Karten, Straßen-Sweeps, Brennpunkte, Abfolge-Linie); Daten per `scripts/maps/build-osm-map.mjs` |
| Abspann | `FollowCta` (Finger tippt auf das Folgen-Plus, Plus → Haken, Kommentar-Aufforderung); Account & Profilbild aus `src/theme/brand.ts` (**@frankfurtred3**, „S“) |
| Kalender & Termine | `CalendarCard` (Abreißkalender-Karte mit Status), `MonthGrid` (Monatsansicht mit Kamerafahrt auf einen Tag) |
| Deutschlandkarte | `GermanyMap` (Natural Earth, Städtepunkte mit Pop-in, Hervorhebung einer Stadt) |
| Recht & Politik | `ArticleCard` (Gesetzestext), `LawScale` (Waage), `HurdleLadder` (Voraussetzungen), `PressRelease`, `DecisionTrack` (Ankündigung ≠ Entscheidung), `PoliceCar`, `ChatMock` (nachgestellte Nachricht) |
| Schadenskarte | `DamagePins` (Status-Pins rot/orange/grau, Cluster statt Überlappung, kollisionsfreie Schilder, Verbindungslinien), `ShopCard`, `StorefrontIllustration`; automatische Straßennamen in `CityStreetMap` |
| Flaggen, Medien, Quellen | `Flag` (17 Länder + Fallback), `MediaBadge` (neutrale Wortmarke, optional lizenziertes Logo), `HeadlineCard` (Original-Schlagzeile + Übersetzung), `SourceCredit` |
| Statistiken & Infografiken | `AnimatedNumber` (deutsches Zahlenformat), `StatCard`, `ComparisonBars`, `ProgressRing`, `Timeline` |
| Kamera & Übergänge | `Camera` (Keyframes: Zoom, Schwenk, Neigung, Wackeln), `KenBurns`, `focusOn`; Übergänge `zoomThrough`, `whipPan`, `circleReveal`, `flashCut` + Remotion `fade`/`slide`/`wipe` |
| Text | `KineticText` (Wort-für-Wort), `Kicker`, `DateBadge`, `LowerThird` |
| Untertitel | `TikTokSubtitles` (1–3 Wörter/Seite, aktives Wort hervorgehoben) |
| Ton | `Voiceover`, `SoundEffect`, `MusicBed` (automatisches Ducking unter der Stimme) |

Alle Bausteine auf einen Blick: Komposition **`ComponentShowcase`** im Studio.

## Stimme

Die Videolänge, die Szenenschnitte und die Untertitel richten sich **automatisch** nach der Sprecherspur.
Jede Variante erzeugt `public/voiceover/<video>/voiceover.mp3` + `src/videos/<video>/voiceover.json`.

| Weg | Befehl | Wann |
|---|---|---|
| **ElevenLabs Adam** (Standard, bezahlt, Secret `ELEVENLABS_API_KEY`) | Workflow „Video produzieren (ElevenLabs Adam)“ bzw. `node scripts/voice/elevenlabs-tts.mjs --video <id>` | **Standard für alle Folgen** |
| Chatterbox (lokal, kostenlos; Fallback) | `npm run voice:setup-chatterbox` → `npm run voice:chatterbox -- --video frankfurt-2026-10-31 --check` | nur manuell |
| **Piper** (sehr schnell, aber künstlich) | `npm run voice:setup-piper` → `npm run voice:piper -- --video frankfurt-2026-10-31` | schnelle Vorschau |
| **Fertige MP3/WAV importieren** | `npm run voice:import -- --video frankfurt-2026-10-31 --file voice-input/sprecher.mp3` | eigene Aufnahme oder Datei aus einer TTS-App deiner Wahl |
| Wortgenaue Untertitel (Whisper, lokal) | `npm run captions:whisper -- --video frankfurt-2026-10-31` | nach einem Import, wenn die Schätzung nicht reicht |
| Stumm | `node scripts/voice/estimate-manifest.mjs --video …` | Vorschau ohne Stimme |

Der Import normalisiert automatisch (−14 LUFS, Präsenz-EQ, Kompressor), entfernt Stille und erkennt die
Satzgrenzen über Sprechpausen. Recherche zu kostenlosen, rechtlich nutzbaren Stimmen:
[`references/voices.md`](references/voices.md).

**Eigene MP3/WAV nur über GitHub einspielen (ohne lokale Installation):**

1. Datei wie den Video-Ordner benennen, z. B. `frankfurt-2026-10-31.mp3`.
2. Auf GitHub in den Ordner [`voice-input/`](voice-input/) → **Add file → Upload files** → **Commit changes**.
3. **Actions → „Video rendern“ → Run workflow** mit `voice: import`.

Der Workflow normalisiert, erkennt die Sätze, passt Schnitte und Untertitel an und rendert das Video.

## Lokal oder in Claude Code Cloud arbeiten

```bash
npm ci
npm run dev                                      # Remotion Studio (Vorschau im Browser)
npm run check                                    # TypeScript + ESLint + Unit-Tests
npm run still -- --comp FrankfurtHeadlines --every 30   # Kontrollbilder nach output/stills/
npm run render -- FrankfurtHeadlines             # MP4 nach output/ + automatische Prüfung
```

Voraussetzungen: Node.js ≥ 22.18, FFmpeg (für Stimme/Prüfung). Chrome Headless Shell lädt Remotion selbst
(`npx remotion browser ensure`); in Cloud-Containern wird eine vorinstallierte automatisch gefunden.

## Projektstruktur

```
src/components/   Bibliothek wiederverwendbarer Bausteine
src/lib/          Animation, Farben, Skript-Timing, Szenenplan (Stimme → Schnitte)
src/theme/        Design-Tokens, Schriften
src/videos/<id>/  ein Ordner pro Video (Skript, Fakten, Szenen, Komposition)
src/showcase/     Vorschau aller Bausteine
public/           Sprecherspuren, Soundeffekte
voice-input/      hier fertige Sprecherdateien hochladen (Workflow-Option voice: import)
tests/            Unit-Tests (Timing Stimme ↔ Szenen)
scripts/          Rendern, Prüfen, Stimme, Soundeffekte
references/       Quellen, Faktencheck, Lizenzen, Stimmen-Recherche
output/           Renderings (nicht im Git)
.github/workflows render-video.yml (manuell), ci.yml (bei jedem Push/PR)
.claude/skills/   offizielle Remotion Agent Skills
```

Produktions- und Designregeln: [`CLAUDE.md`](CLAUDE.md).

## Lizenzen & Hinweise

- **Remotion** ist frei für Einzelpersonen, Firmen bis 3 Mitarbeitende und Non-Profits; größere Firmen
  benötigen eine [Company License](https://www.remotion.pro/license).
- Kartendaten: Natural Earth (gemeinfrei) über `world-atlas`. Schriften: Montserrat & Inter (SIL OFL).
- Stimme: Thorsten-Voice-Datensatz (CC0) über Piper (GPL-3.0, nur als Werkzeug).
- Soundeffekte: synthetisch mit FFmpeg erzeugt (`scripts/audio/generate-sfx.mjs`), keine Fremdsamples.
- Medienlogos werden nicht nachgebaut; Medien erscheinen als neutrale Wortmarken.
