# Produktionsbericht – #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“

FrankfurtRedNews · Format B „Frankfurt erklärt in 60 Sekunden“ · produziert Donnerstag, 10.12.2026 · **Recherchestand 10.12.2026, 15:00 Uhr**
· Komposition `FrankfurtErklaertGenZDemoroute` · Sonderausnahme (Information ≤ 69 s ab Frame 0, gesamt ≤ 75 s) · Quellen: `sources.md`

## A – Quelle und Prüfung

| Abschnitt | Angabe | Herkunft | Kennzeichnung |
|---|---|---|---|
| Einstieg | Route „steht“, 12.12.2026 | Auskunft Veranstaltungsleitung (eigene Anfrage, 09./10.12.) | „laut Veranstaltungsleitung“, „auf direkte Anfrage“ |
| Auftakt | 14 Uhr Messeturm – Vorplatz Festhalle neben Maritim; Start ca. 14:30 | dto. | „soll … starten“, „CA.“ |
| Route 1/2 | Friedrich-Ebert-Anlage → … → Friedberger Platz | dto.; Punkte aus OSM | „VERLAUF SCHEMATISCH“, Zwischenstraßen nicht genannt |
| Eschenheimer Tor | Auskunft „Eschersheimer Tor“ | eigene Zuordnung nach Lage | offen in Quellenzeile und Turm-Einblendung |
| Abschluss | Friedberger Platz, Musik bis 18:30, Gordie, Weihnachtsmann mit Stickern | Auskunft | „kein offizielles Versammlungsende“, SYMBOLISCHE DARSTELLUNG |
| Behörden | keine öffentliche Mitteilung gefunden | Presseportal Nr. 4970 bis Nr. 1525, polizei.hessen.de, frankfurt.de (403, nicht umgangen), Websuche | „liegt uns bislang nicht vor“ ≠ „nicht angemeldet“ |

## B – Finaler Sprechertext (gemessene Adam-Zeiten, Lauf #153)

| Segment | Text | Start–Ende (s) |
|---|---|---|
| hook1 | „Ewa, Frankfurt!“ (gesprochen „Eywa“, aus dem #30-Cache) | 0,12–1,00 |
| a1, a2 | „Die Demoroute für Samstag, den 12. Dezember, steht! Das hat uns die Veranstaltungsleitung von Gen Z FFM auf direkte Anfrage geschrieben.“ | 1,30–8,64 |
| b1, b2 | „Los geht es laut Veranstaltungsleitung um 14 Uhr mit einer Auftaktkundgebung am Messeturm – auf dem Vorplatz der Festhalle, neben dem Maritim. Gegen 14:30 Uhr soll der Demonstrationszug starten.“ | 8,76–19,57 |
| c1–c3 | „Die Route führt über die Friedrich-Ebert-Anlage und den Platz der Republik in die Mainzer Landstraße. Von dort geht es weiter zur Alten Oper. Zwischenstraßen wurden nicht genannt – den Verlauf zeigen wir deshalb schematisch.“ | 19,69–30,72 |
| d1, d1b, d2 | „Danach zieht der Zug über den Reuterweg und den Grüneburgweg zum Eschenheimer Tor. Dort steht der mittelalterliche Eschenheimer Turm. Dann über die Bleichstraße und die Friedberger Landstraße bis zum Friedberger Platz.“ | 30,82–42,06 |
| e1–e3 | „Dort ist die Abschlusskundgebung geplant – laut Veranstaltungsleitung mit Musik bis 18:30 Uhr. Als Musikact ist Gordie angekündigt. Außerdem soll ein Weihnachtsmann von Gen Z FFM dabei sein und Sticker verteilen.“ | 42,21–55,44 |
| f1–f3 | „Wichtig: Die Angaben kommen direkt von der Anmelderin. Eine zusätzliche Bestätigung der Behörden liegt uns bislang nicht vor. Vielen Dank an die Veranstaltungsleitung für die ausführliche Auskunft!“ | 55,56–65,36 |
| cta | „Sollen wir euch auch am Samstag über die weiteren Entwicklungen in Frankfurt auf dem Laufenden halten? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!“ | 65,52–72,12 |

Information nach der Begrüßung **64,52 s** (Ziel ≈ 65 s), Information ab Frame 0 65,52 s (≤ 69 s). Alle Pausen ≤ 400 ms (`check-pauses`).

## C – Stimme (ElevenLabs Adam)

- Profil `kurzformat-60` (speed 1.20), übrige Adam-Werte unverändert; Begrüßung aus dem Cache von #30 (Schlüssel f50850868202c0738f23, 0 Credits).
- Hörprobe **#151**: Whisper hörte „J&Z-Weihnachtsmann“ für „Gen-Z-Weihnachtsmann“ → e3 umformuliert („ein Weihnachtsmann von Gen Z FFM“);
  „Gen Z FFM“, „Gordi(e)“, „Eschenheimer Tor“, „Friedberger Landstraße“ korrekt erkannt.
- Stimme **#152**: Information 62,5 s, sechs Pausen > 400 ms → Pausen gekürzt, Satz d1b (Eschenheimer Turm) ergänzt.
- Stimme **#153** (nur geänderte/neue Sätze neu erzeugt): alle Pausen ≤ 400 ms, Information 64,52 s; Whisper-Gegenprobe der Spur #152 und des
  Abschnitts d1b aus #153 ohne Fehler. Eine menschliche Hörkontrolle hat in dieser Session **nicht** stattgefunden.

## D – Szenen und Bausteine (Wiederverwendung)

| Szene | Inhalt | Bausteine |
|---|---|---|
| einstieg (Titelbild = erste Szene) | „DIE NEUE / DEMOROUTE / STEHT!“, Skyline, Mini-Route → Anfrage/Antwort-Karten | `ZeilWelt`/`ZEIL_CAMS` (#30), `BrandLogo` |
| auftakt | stilisierter Messeplatz (Festhalle-Kuppel, Maritim, Messeturm), Uhr-Karten 14:00 / ca. 14:30 | neues Folgen-SVG `MesseScape` |
| route1 | 2,5D-Stadtkarte, Route Messe → Alte Oper wächst an Wort-Cues, Alte-Oper-Einblendung, Schema-Hinweis | `CityPlane` + OSM `frankfurt-innenstadt-nordwest.json` |
| route2 | Reuterweg → Eschenheimer Tor (Turm-Einblendung) → Friedberger Platz, Gesamtroute nordausgerichtet | `CityPlane`, `interpolateCamera` |
| platz | Abschlusskundgebung, Bühne, Programmzeilen | `NordendStreet` (#25), SYMBOLISCHE DARSTELLUNG |
| quelle | Status LAUT VERANSTALTUNGSLEITUNG ✓ / BEHÖRDENBESTÄTIGUNG offen, Dankeskarte @beagegenrechts | `P2Icon`, Format-Karten |
| outro | Kommentarfrage + Abo-Aufruf | Format-Outro, `BrandLogo` |

Keine Änderungen am allgemeinen Videosystem; alle neuen Teile liegen im Folgen-Ordner.

## E – Audio Engine V1 (Cue-Übersicht)

18 `<Sfx>`-Aufrufe an Adam-Wort-Cues, dazu automatisch Marken-Akzente (Intro, Outro, Follow) und Atmo `atmo.city` unter dem Einstieg; `cuts: false`, nicht sensibel.

| Szene | Auslöser (Wort/Animation) | Sound |
|---|---|---|
| einstieg | „steht“ – Titel rastet ein | `news.headline` |
| einstieg | „Veranstaltungsleitung“ – Anfrage-Karte fliegt ein | `whoosh.short` |
| einstieg | Antwort-Karte erscheint | `news.notify` |
| auftakt | „14 Uhr“ – Uhr-Karte | `data.click` |
| auftakt | „Messeturm/Vorplatz“ – Ortsmarke | `map.location` |
| auftakt | „14:30“ – Uhr-Karte | `data.click` |
| route1 | „Friedrich-Ebert-Anlage“ – Route beginnt | `map.route` |
| route1 | „Alten Oper“ – Marker | `map.marker` |
| route1 | „schematisch“ – Hinweiskarte | `paper.move` |
| route2 | „Reuterweg“ – Route Teil 2 | `map.route` |
| route2 | „Eschenheimer Tor“ – Marker | `map.marker` |
| route2 | „Friedberger Platz“ – Zoom auf Gesamtroute | `map.zoom` |
| platz | „Abschlusskundgebung“ – Bühne | `reveal.accent` |
| platz | Musik · Gordie · Weihnachtsmann – Programmzeilen | 3 × `data.click` |
| quelle | „Anmelderin“ – Status-Karte | `news.document` |
| quelle | „Vielen Dank“ – Dankeskarte | `reveal.accent` |

Keine Sirenen, Menschenmengen, Sprechchöre, Riser oder tiefen Einschläge.

## F – Qualitätskontrolle

- `npm run check`: TypeScript, ESLint, 458 Tests grün (neu: `tests/erklaert-genz-demoroute.test.ts`, 9 Tests).
- `npm run sfx:verify`: Soundbibliothek in Ordnung.
- Standbilder mit echten Adam-Zeiten (Titelbild, Auftakt, Route 1/2, Gesamtroute, Platz, Quelle, Infografik) geprüft; korrigiert: Cover-Band,
  Sicherheitszone der Anfrage-Karten, MESSETURM-Beschriftung, doppelte AUFTAKT-Beschriftung, Kamera der Gesamtroute (Ostende sichtbar).
- Private Chat-Screenshots: nicht im Repository, nicht im Video, nicht im Artefakt (Test).

## G – Render (Lauf #154, `stimme: vorhanden`, 0 ElevenLabs-Credits)

- MP4 `FrankfurtRedNews_GenZ_FFM_Demoroute_12Dezember_Veranstalterauskunft_10Dez2026.mp4`: 1080 × 1920, 30 fps, H.264 High, yuv420p, BT.709,
  AAC 48 kHz, Faststart · **73,6 s = 2.208 Frames** (Grenze 75 s) · 30,84 MB · −14,6 LUFS, LRA 2,4 LU, True Peak −1,1 dBTP · Technikbericht BESTANDEN.
- Audio-QA (lokal + im Artefakt): keine Fehler; 21 Effekte, davon 14 Akzente (≈ 13 je 70 s), Abstand zur Stimme ≥ 10,8 dB, Effekte −35,1 LUFS.
- Hinweis: True Peak −1,1 dBTP liegt 0,4 dB über der Exportnorm (−1,5 dBTP); das Mastering der bestehenden Pipeline wurde bewusst nicht geändert
  (wie #30 mit −1,3 dBTP). Spitzen stammen aus der Sprecherspur (Momentary max −9,8 LUFS), nicht aus den Effekten.
- `blackdetect` (0,3 s, pix_th 0,08): keine dunklen Abschnitte. Titelbild-, Overlay- und Quellenzeilen-Prüfbogen sowie 10 Szenenbilder und
  Infografik `FrankfurtRedNews_GenZ_FFM_Veranstalterangaben_12Dez2026.png` angesehen: Texte vollständig lesbar, Kopfzeile unter der Suchleiste,
  Quellenzeile unter den Untertiteln. Keine Chatbilder im Artefakt.
- Eine menschliche Hörkontrolle des fertigen Videos hat nicht stattgefunden (nur Whisper-Gegenprobe und Pegelmessung).
