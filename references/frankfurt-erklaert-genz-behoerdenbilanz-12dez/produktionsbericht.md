# Produktionsbericht – #32 „Gen Z heute in Frankfurt – was erwarten die Sicherheitsbehörden?“

Komposition `FrankfurtErklaertGenZBehoerdenbilanz` · **Fassung „heute“** (`data/bilanz.ts → ZEITBEZUG = 'heute'`) · Veröffentlichung am
Versammlungstag **Sa 12.12.2026** (Wunsch des Kanalbetreibers am 12.12. mittags; ursprünglich geplant: So 13.12. mit „gestern“) ·
**Recherchestand 12.12.2026, 14:15 Uhr** (`sources.md`, A12) · Stand dieses Berichts: 12.12.2026, ca. 14:55 Uhr.

## A – Redaktionelle Entscheidung

- Um 14:15 Uhr hatten die Versammlungen gerade begonnen; **keine** Teilnehmerzahl, kein Verlauf, keine Polizeibilanz, keine nachträgliche
  Einschätzung des Verfassungsschutzes veröffentlicht (Presseportal bis Nr. 1534, nichts Demo-Bezogenes nach Nr. 1526; Innenministerium nichts).
- Deshalb erklärt die Folge, **was die Behörden erwarten und was noch offen ist** – nicht „was passiert ist“. Ergebnisfelder bleiben im
  Datenmodell `OFFEN` und erscheinen im Bild als „NOCH NICHT VERÖFFENTLICHT“ (nie 0, nie geschätzt). Test: keine Ergebniswörter im Ton
  („verlief friedlich“, „kamen“, „Festnahmen“, „Ausschreitungen“, „weniger/mehr als erwartet“), kein „morgen“/„Sonntag“.
- Eine Bilanz-Fassung (`ZEITBEZUG = 'danach'`, „gestern“) bleibt im Code vorbereitet; sie wird nur erstellt, wenn der Kanalbetreiber das möchte
  und belegte Ergebnisse vorliegen.
- Keine Initiative einer Versammlung zugeordnet (t-online und hessenschau widersprechen sich), keine Demoroute aus #31 wiederholt,
  „niedriger dreistelliger Bereich“ nie in eine Zahl oder einen Anteil umgerechnet, Online-Ankündigungen nur als „deutlich mehr“ (kein Faktor).

## B – Finaler Sprechertext (gemessene Adam-Zeiten, Stimme Lauf #157, Pause nach c3 offline 120 → 60 ms)

| Segment | Text | Start–Ende (s) |
|---|---|---|
| hook1 | Ewa, Frankfurt! | 0,12–1,14 |
| a1 | Heute gehen in Frankfurt erneut junge Menschen auf die Straße. | 1,44–4,18 |
| a2 | Was erwarten die Behörden – und was ist noch offen? | 4,28–6,63 |
| b1 | Angemeldet sind laut Ordnungsamt zwei Demonstrationen. | 6,78–9,77 |
| b2 | Erwartet werden fünfhundert Menschen bei der ersten und dreihundert bei der zweiten. | 9,83–13,36 |
| b3 | Zusammen rund achthundert – eine Erwartung, keine Zählung. | 13,44–16,90 |
| c1 | Gestern warnte außerdem der hessische Verfassungsschutz vor möglicher extremistischer Einflussnahme. | 17,02–21,62 |
| c2 | Laut hessenschau sprach die Behörde von einem linksextremistischen Personenpotenzial im niedrigen dreistelligen Bereich. | 21,70–27,59 |
| c3 | Eine Einschätzung – keine Teilnehmerzahl und kein Nachweis von Straftaten. | 27,67–32,07 |
| d1 | Wie viele tatsächlich kommen, ist noch offen. | 32,13–34,09 |
| d2 | Online kündigten laut hessenschau deutlich mehr ihr Kommen an – das ist aber keine Teilnehmerzahl. | 34,15–39,09 |
| d3 | Zahlen der Polizei lagen bei Redaktionsschluss noch nicht vor. | 39,17–42,23 |
| e1 | Die Polizei will bis in den späten Abend mit zahlreichen Einsatzkräften vor Ort sein – eine Zahl nennt sie nicht. | 42,35–47,99 |
| e2 | Für die zweite Versammlung gelten Auflagen: kein Alkohol, keine Pyrotechnik, begrenzte Lautstärke. | 48,07–53,64 |
| f1 | Mitten im Weihnachtsgeschäft rechnet die Polizei ganztägig mit erheblichen Verkehrseinschränkungen. | 53,76–58,53 |
| f2 | Bus und Bahn sind heute im Stadtgebiet kostenlos – auch am nächsten Samstag. | 58,59–62,76 |
| g1 | Die Erwartungen sind bekannt – die Bilanz steht noch aus. | 62,88–65,97 |
| cta | Sollen wir euch über die Bilanz und neue Informationen der Behörden auf dem Laufenden halten? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews! | 66,13–73,79 |

- **Informationszeit nach der Begrüßung: 64,99 s** (Ende „Ewa, Frankfurt!“ 1,142 s → Beginn Abo-Aufruf 66,134 s) = 1.949,8 Frames
  (Vorgabe 65 s / 1.950 Frames; Test 64,5–65,5 s). Abschnitte (jeweils bis zum nächsten Satzbeginn, inkl. Pausen): Einstieg 5,64 s · Erwartungen 10,24 s ·
  Verfassungsschutz 15,11 s · Offen/Online 10,22 s · Polizei & Auflagen 11,41 s · Weihnachtsgeschäft & ÖPNV 9,12 s · Stand 3,25 s = 64,99 s.
  Gegenüber der Vorgabe (7/10/13/15/10/6/4 s) mehr Zeit für Verfassungsschutz-Einordnung, Polizei und Verkehr, weniger für den Verlauf –
  zum Versammlungsbeginn gab es noch keinen Verlauf zu berichten.
- Intro (Begrüßung) 1,14 s · Abo-Aufruf 7,66 s · Sprecherspur 73,79 s · **Timeline 2.258 Frames = 75,27 s** (Grenze Sonderausgabe 80 s).
- 1.251 gesprochene Zeichen im Informationsteil (≈ 19,2 Zeichen/s inkl. Pausen, wie #30/#31). Pausenprüfung am Ton (`check-pauses`):
  längste Stille 396 ms (Grenze 400 ms). In Lauf #158 waren es 430 ms nach „Straftaten.“ (Abstand der Segmente 120 ms + Ausklang/Einsatz) →
  `pauseAfterMs` c3 120 → 60 ms, Spur offline aus dem Cache neu gebaut (0 Credits).

## C – Stimme (ElevenLabs Adam)

- Voice-ID `pNInz6obpgDQGcFmaJgB` („Adam“, premade), Modell `eleven_multilingual_v2`, stability 0.45, similarity_boost 0.8, style 0.2,
  use_speaker_boost true, **speed 1.20** (Profil `kurzformat-60`, unverändert), seed 20261104, `mp3_44100_128`; Untertitel aus den
  ElevenLabs-Zeichen-Zeitstempeln (`captionsSource: elevenlabs-alignment`).
- Läufe: Hörprobe #156 (02:08–02:15 Uhr, kritische Begriffe) · **Stimme #157** (`nur-stimme`, 12.12., ca. 14:09 Uhr, 1.422 Zeichen laut Manifest,
  Begrüßung aus dem Cache) · Render #158 mit `stimme: vorhanden` (0 Credits). Verbrauch nur für die neu formulierten Sätze der Fassung „heute“.
- **Whisper-Gegenprobe** (lokal, Modell medium): Gesamtspur wortgleich; „Ewa“ → „Ey war“ (richtig, „Eywa“), „folgt Frankfurt Red News“.
  In der Gesamtspur ließ Whisper c3 und f2 aus (bekannte Halluzination bei dichter Folge); Einzelabschnitte bestätigt: „Eine Einschätzung.
  Keine Teilnehmerzahl und kein Nachweis von Straftaten.“ · „Bus und Bahn sind heute im Stadtgebiet kostenlos, auch am nächsten Samstag.“
- „Gen Z“ wird bewusst **nicht gesprochen** (Hörprobe #156: „G&Z-Proteste“ mitten im Satz) – steht nur im Bild.

## D – Bild (Szenen, neue Bausteine)

| Szene | Frames (absolut) | Inhalt |
|---|---|---|
| einstieg | 0–203 | Titelbild ab Frame 0 („GEN Z HEUTE · WAS ERWARTEN DIE BEHÖRDEN?“), Kamerafahrt über den winterlichen Main, 3D-Kalender 12. DEZEMBER: „HEUTE · AB 14 UHR“ → „BILANZ: NOCH OFFEN“ |
| erwartung | 196–510 | 3D-Statistiklandschaft: zwei Plattformen 500 / 300 (gleiche Skala), „800 ERWARTET“ + „ERWARTUNG ≠ ZÄHLUNG“ |
| lfv | 503–963 | Behörden-Ebenen (Glas/Metall) über Hessen-Umriss, „BEHÖRDLICHE EINSCHÄTZUNG VOM 11.12.“, Wortlaut laut hessenschau, „KEINE TEILNEHMERZAHL · KEIN NACHWEIS VON STRAFTATEN“ |
| verlauf | 956–1270 | Erwartung ⇄ tatsächliche Zahl: links 500 / 300 ERWARTET, rechts „NOCH NICHT VERÖFFENTLICHT“ (kein 0-Balken), Online-Karte „DEUTLICH MEHR ANGEKÜNDIGT · ONLINE-ANKÜNDIGUNG ≠ TEILNAHME“ |
| polizei | 1263–1612 | Behördenstudio ohne Einsatzorte/Taktik: „Angekündigt … keine Zahl genannt“, Auflagen-Karte NUR VERSAMMLUNG 2 (Alkohol, Glas, Pyrotechnik, 75 dB(A); Vermummung „gilt ohnehin gesetzlich“) |
| stadt | 1605–1886 | Winterliche Main-/Markt-Welt (`MainWelt`, Kamera Markt → Markt nah, ILLUSTRATION), „WEIHNACHTSMARKT · WEIHNACHTSGESCHÄFT“, Verkehrshinweis „GANZTÄGIG ERHEBLICHE VERKEHRSEINSCHRÄNKUNGEN · laut Polizei“, Straßenbahn fährt ein, „BUS & BAHN KOSTENLOS“ HEUTE / NÄCHSTER SAMSTAG, Tarifgebiet 5000 ohne Flughafen |
| fazit | 1879–1983 | Stand-Übersicht (dieselbe Komponente wie die Infografik): ANGEMELDET 2 VERSAMMLUNGEN · ERWARTET 500 + 300 = 800 (Erwartung, keine Zählung) · TATSÄCHLICH LAUT QUELLE je Versammlung „noch nicht veröffentlicht“ · POLIZEILICHE EINORDNUNG offen · NOCH OFFEN: Teilnehmerzahlen, Verlauf und Bilanz, Bestätigung der LfV-Einschätzung |
| outro | 1976–2257 | Kommentarfrage + Abo-Aufruf mit offiziellem Logo, @frankfurtrednews |

- Wiederverwendbare neue Bausteine (Commit 91db12f): Erwartung-⇄-Ergebnis-Vergleich mit gemeinsamer Skala und Status „noch nicht veröffentlicht“,
  gläserne Behörden-Ebenen („SYMBOLISCHE DARSTELLUNG · KEINE AMTLICHEN DOKUMENTE“), 3D-Kalender mit Blattwechsel, winterliche Main-/Altstadt-Welt.
  Alle Werte aus einer Datei `data/bilanz.ts` (Video, Untertitel-Quellenzeile, Titelbild, Infografik).
- Korrekturen dieser Fassung: Titelbild-Hauptzeile 118 → 96 px (Ränder angeschnitten), Online-Karte nach oben (überdeckte Ortsbeschriftungen
  bzw. Untertitel), Verkehrskarte früher (leerer Szenenanfang), Einstiegs-Cue „erwarten“.
- Geprüft: 24 Standbilder mit echten Adam-Zeiten + Nachrenderings (Frame 0, 1100, 1240, 1660, Titelbild) – alle Texte lesbar, keine Überdeckung.

## E – Audio Engine V1 (Cue-Plan)

Engine `v1`, nicht sensibel, `cuts: false` (Übergänge tragen die Szenen), Atmo `atmo.city` unter Einstieg (0,8) und Stadt → Stand (0,7).
**21 `<Sfx>`-Aufrufe + 3 Marken-Akzente = 24 Ereignisse** (nach Audio-QA von Lauf #158: Marker-Klick nach den Dokumentenebenen entfernt, Kennzahlen-Klicks ×0,85, Vergleichs-Klick ×0,8). Frames: „relativ“ = ab Ende der Begrüßung (Frame 34), „Start“ = tatsächlicher
Dateistart (bei `align: peak` liegt der Höhepunkt auf „absolut“). Faktor = Lautstärke für die Katalog-Ziel-Lautheit der Ebene (× Szenenfaktor, falls angegeben).

| Absolut | Relativ | Start | Szene · Auslöser | Asset | Dauer (s) | Ebene · Faktor |
|---:|---:|---:|---|---|---:|---|
| 45 | 11 | 40 | einstieg · Kamerafahrt Main → Kalender | `whoosh.short` (peak) | 0,54 | motion · 0,136 |
| 48 | 14 | 45 | Rahmen · Format-Badge | `brand.intro` | 1,30 | accent · 0,224 |
| 129 | 95 | 129 | einstieg · „erwarten“ – Schlagzeile | `headline.accent` | 0,51 | accent · 0,178 |
| 181 | 147 | 174 | einstieg · „offen“ – Kalenderblatt dreht | `page.turn` | 0,51 | ui · 0,126 |
| 245 | 211 | 227 | erwartung · „zwei“ – Plattformen wachsen | `graph.rise` (peak) | 0,60 | accent · 0,146 |
| 316 | 282 | 316 | erwartung · „fünfhundert“ | `number.reveal` | 0,17 | ui · 0,143 × 0,85 |
| 364 | 330 | 364 | erwartung · „dreihundert“ | `number.reveal` | 0,17 | ui · 0,143 × 0,85 |
| 425 | 391 | 425 | erwartung · „achthundert“ – 800 ERWARTET | `impact.statistic` | 0,20 | accent · 0,288 |
| 547 | 513 | 540 | lfv · „Verfassungsschutz“ – Ebenen fahren auf | `paper.move` | 0,32 | ui · 0,126 |
| 702 | 668 | 702 | lfv · „linksextremistischen“ – Wortlaut-Karte | `document.reveal` | 0,84 | accent · 0,158 |
| 873 | 839 | 873 | lfv · „Teilnehmerzahl“ – Status-Hinweis | `counter.tick` | 0,07 | ui · 0,117 |
| 978 | 944 | 970 | verlauf · Vergleichswelt baut sich auf | `transition.sweep` (peak) | 0,74 | motion · 0,126 |
| 1000 | 966 | 1000 | verlauf · „tatsächlich“ – NOCH NICHT VERÖFFENTLICHT | `compare.accent` | 0,12 | ui · 0,158 × 0,8 |
| 1024 | 990 | 1024 | verlauf · „Online“ – Online-Karte | `number.reveal` | 0,17 | ui · 0,143 × 0,85 |
| 1185 | 1151 | 1183 | verlauf · „Zahlen der Polizei“ – Hinweis | `reveal.accent` | 0,81 | accent · 0,178 |
| 1267 | 1233 | 1262 | polizei · Behördenstudio fährt ein | `whoosh.short` (peak) | 0,54 | motion · 0,136 |
| 1287 | 1253 | 1287 | polizei · Polizei-Karte „keine Zahl genannt“ | `document.reveal` | 0,84 | accent · 0,158 |
| 1480 | 1446 | 1480 | polizei · „Auflagen“ – NUR VERSAMMLUNG 2 | `data.click` | 0,05 | ui · 0,243 |
| 1662 | 1628 | 1662 | stadt · „Polizei“ – Verkehrshinweis | `data.click` | 0,05 | ui · 0,243 |
| 1752 | 1718 | 1749 | stadt · „Bus“ – Straßenbahn fährt durchs Bild | `foley.train` | 4,98 | foley · 0,130 |
| 1848 | 1814 | 1848 | stadt · „nächsten Samstag“ – Hinweis 19.12. | `notify.soft` | 0,27 | accent · 0,158 |
| 1881 | 1847 | 1879 | fazit · Stand-Übersicht | `reveal.accent` | 0,81 | accent · 0,178 |
| 1980 | 1946 | 1978 | Rahmen · Outro-Schnitt | `brand.outro` | 1,85 | accent · 0,200 |
| 2147 | 2113 | 2147 | Rahmen · „folgt“ | `brand.follow` | 0,36 | accent · 0,178 |

- Nur vorhandene, lizenzgeprüfte Assets (Earshot MIT, Commit 7a7f7c5; Atmo `atmo.city` CC0 über Openverse, Nachweis `references/audio-engine/`).
  **Keine neuen Sounds**, keine ElevenLabs-Effekte, keine Sirenen, Menschenmengen, Sprechchöre, Riser oder tiefen Einschläge.
- Berechnet mit den echten Adam-Wort-Cues (`cuesForScene` + Szenenformeln, `sfxStartFrame`), nicht geschätzt.

## F – Qualitätskontrolle

- `npm run check`: TypeScript, ESLint, **479/479 Tests** grün (`tests/erklaert-genz-behoerdenbilanz.test.ts`: Zeitbezug „heute“, keine
  Ergebniswörter, keine Platzhalter im Ton, keine Demoroute, keine Chatbilder, Auflagen nur Versammlung 2, keine Zahl aus „dreistellig“,
  Quellenzeilen ≤ 112 Zeichen, Titelbild in `COVER_ZONE`, TikTok-Text mit fünf Hashtags ohne Links).
- `npm run sfx:verify`: Soundbibliothek in Ordnung (bekannter Hinweis zur Lautheit von `data.click`).
- Audio-QA und Technikbericht: Abschnitt G (Artefakt `*_AUDIO_QA.md`, Technikbericht im `*_PRODUKTIONSBERICHT.md`).
- Private Chat-Screenshots aus #31: nicht im Repository, nicht im Video, nicht im Artefakt.

## G – Render

- **Lauf #158** (`aktion: video`, `stimme: vorhanden`): Video gerendert und technisch bestanden (75,35 s, 29,6 MB, −14,5 LUFS, Versatz 0 ms),
  aber **Abbruch an der Pausenprüfung** (430 ms nach „Straftaten.“, Grenze 400 ms) → kein Artefakt. Lokale Audio-QA zeigte außerdem
  21 Akzente ≙ 19,5 je 70 s (Richtwert 8–16). Beides korrigiert (siehe B und E).
- **Lauf #159** (`aktion: video`, `stimme: vorhanden`, 0 ElevenLabs-Credits), nur diese Komposition, kostenloser Standard-Runner `ubuntu-24.04`,
  Artefakt-Aufbewahrung 7 Tage (bis 19.12.2026): **erfolgreich**.
- MP4 `FrankfurtRedNews_GenZ_FFM_Behoerden_Erwartungen_12Dezember_Veroeffentlichung_12Dez2026.mp4`: 1080 × 1920, 30 fps, H.264 High, yuv420p,
  BT.709, AAC 48 kHz 189 kbit/s, Faststart · **75,285 s = 2.258 Frames** (Grenze 80 s) · 29,64 MB · −14,5 LUFS, LRA 2,3 LU, True Peak −1,3 dBTP ·
  Versatz Stimme ↔ Video 0 ms · Pausenprüfung bestanden · Technikbericht **BESTANDEN**.
- Audio-QA (Artefakt und lokal identisch): **keine Fehler, keine Hinweise** – 23 erkannte Effekte, davon 16 Akzente ≙ 14,9 je 70 s, Abstand zur
  Stimme ≥ 16,2 dB, Effekte −35,4 LUFS, kein Clipping. True Peak −1,3 dBTP liegt 0,2 dB über der Exportnorm (−1,5 dBTP); das Mastering der
  Pipeline wurde wie bei #30/#31 bewusst nicht geändert, die Spitzen stammen aus der Sprecherspur.
- `blackdetect` (0,3 s, pix_th 0,08): keine dunklen Abschnitte. Kontaktbogen aus dem fertigen MP4 (18 Zeitpunkte), Titelbild, Infografik
  `FrankfurtRedNews_GenZ_FFM_Lage_12Dezember2026.png`, Prüfbögen und 10 Szenenbilder angesehen: Texte lesbar, Kopfzeile unter der Suchleiste,
  Quellenzeile unter den Untertiteln. In der Kamerafahrt zur ersten Plattform (≈ 9–11 s) läuft „Versammlung 2“ gewollt kurz aus dem Bild.
- Hinweis: Der Produktionsbericht im Artefakt ist der Stand vor Lauf #158/#159 (Workflow kopiert die Datei des auslösenden Commits); maßgeblich
  ist diese Fassung im Repository.
- Eine menschliche Hörkontrolle des fertigen Videos hat nicht stattgefunden (nur Whisper-Gegenprobe und Pegelmessung).

## Vorgeschichte (Nacht 11./12.12.)

| Zeit (MEZ) | Schritt | Ergebnis |
|---|---|---|
| 12.12., 00:35–00:45 | Vorab-Recherche (hessenschau, Radio Frankfurt, Polizei 1526, LfV, RMV/traffiQ) | `sources.md` Abschnitt A |
| 12.12., ca. 01:10 | Datenmodell, neue Bausteine, Szenen, Prüfbögen, Tests | Commit 91db12f |
| 12.12., ca. 01:20 | Hörprobe Nr. 155 | **nicht gestartet**: GitHub Actions ohne verfügbares Kontingent („recent account payments have failed …“) |
| 12.12., ca. 02:05 | Repository öffentlich; Workflow-Optimierung, Sicherheitsprüfung | Commit 0695df3, `references/sicherheitspruefung-2026-12-12.md` |
| 12.12., 02:08–02:15 | Hörprobe Nr. 156 (kostenloser Standard-Runner) | erfolgreich |
| 12.12., ca. 12:30 | Lagecheck (t-online 10:36, Radio Frankfurt, Polizei, Innenministerium, LfV) | `sources.md` A9–A11 |
| 12.12., ca. 13:20–14:15 | Umstellung auf Fassung „heute“, Stimme #157, Szenen/Titelbild/Tests, Abschlusscheck A12 | Commits 2b4d491, 7e20222, 7d99ac4 |
