# Produktionsbericht – #36 „Gen Z regelt an Silvester? – Das ist der aktuelle Stand“

FrankfurtRedNews · Format B „Frankfurt erklärt in 60 Sekunden“ · Sonderkonzept „Frankfurt – Countdown ins Ungewisse“ · Komposition
`FrankfurtErklaertGenZSilvester2026` · produziert und veröffentlicht Mi 16.12.2026 · **Recherchestand 16.12.2026, 18:20 Uhr**
(Quellen: `sources.md`, TikTok-Text: `tiktok-text.md`). Export `FrankfurtRedNews_GenZ_Silvester_AktuellerStand_16Dez2026.mp4` · 1080 × 1920 · 30 fps ·
keine Folgennummer in Titel, Titelbild oder Ton (nur Serien-Badge „#36“ wie #30–#35).

## Länge (gemessene Adam-Zeitstempel, Stimme Nr. 177, Pausen offline angepasst)

| Teil | Zeit | Frames |
|---|---|---|
| Begrüßung „Ewa, Frankfurt!“ (gesprochen „Eywa, Frankfurt!“) | 0,12–1,00 s | – |
| **Information** a1 „Gen Z regelt an Silvester?“ bis Beginn Abo-Aufruf | **1,11 → 61,11 s = 60,00 s** | **1.800** |
| Abo-Aufruf „Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!“ | 61,11–63,78 s | – |
| Gesamt mit Nachlauf | 65,27 s | 1.958 |

Längenstufe `sonderausnahme` (Information ≤ 69 s ab Frame 0, gesamt ≤ 75 s), kein `edition`. Längste Pause 388 ms (≤ 400 ms, `check-pauses`).

## Stimme

ElevenLabs Adam `pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, Profil `kurzformat-60` → speed **1,20** genau einmal als ElevenLabs-Parameter
(keine Nachbeschleunigung), übrige Werte aus `config/voice.json` unverändert. Begrüßung = geprüfte Referenzaufnahme (Cache-Schlüssel
`f50850868202c0738f23`, SHA-256 `220af927…`, 0 Credits), `check-intro` grün. Hörprobe Nr. 176 (Whisper: „Eyva, Frankfurt! J&Z regelt an Silvester? …“ –
„J&Z“ ist die bekannte Whisper-Grenze für „Gen Z“ wie #22/#33), Vollvertonung Nr. 177 (`nur-stimme`). Danach nur Pausen und die Anzeige „31“ in b4
(vorher Untertitel „31..“) offline aus dem Cache neu gebaut – 0 Credits.

## Redaktionelle Entscheidungen

- **Stufen getrennt:** Termineintrag + Instagram = VERANSTALTERANGABE, t-online = MEDIENBERICHT, Aktionsseite = STAND HEUTE; nichts als angemeldet,
  genehmigt oder bestätigt ausgegeben.
- **Zwei Stände** statt „Widerspruch“: verschiedene Kanäle, verschiedene Stellen. „„DATUM FOLGT“ ≠ ABSAGE“ im Bild, „Eine Absage ist das aber nicht.“ im Ton.
- **Behörden:** „Eine Bestätigung der Behörden fanden wir nicht – das heißt aber nicht, dass nichts angemeldet ist.“ + „NICHT GEFUNDEN ≠ NICHT ANGEMELDET“.
- **Rückblick 12.12.** nur ein Satz: Erwartung rund 800 (Ordnungsamt, keine Zählung) ↔ beide Medienfassungen nebeneinander, „nicht addierbar“.
- **Feuerwerksverbot „DAVON UNABHÄNGIG“**, im September festgelegt, Karte und Uhr ohne jeden Gen-Z-Bezug; Zonen SCHEMATISCH, maßgeblich die amtliche Karte.
- **Kein Demo-Countdown**, keine Prognose, keine Mobilisierung, keine Vorwürfe aus Posts, keine Screenshots/Kommentare, kein Alarm-Rot.

## Bildwelt und Komponenten

- **Titelbild = erste Szene:** winterliche `MainWelt` bei Nacht mit Skyline, 3D-Datum „31.12.2026“ mit schwebenden Fragezeichen (`FrageNebel`),
  Titel „GEN Z REGELT / AN SILVESTER?“, Hinweis „Treffpunkt · Uhrzeit · Route: nicht veröffentlicht“; Morph in die Einstiegsszene ohne Schwarzblende.
- **3D-Nachrichten-Zeitachse:** `Chronik3D` (aus #30) mit Kalenderblättern 7 → 13 → 14 → 15, Status-Panel je Meldung, Kamera zeigt immer das
  Kartenpaar (vorherige + neue Meldung) – nach der Standbildprüfung angepasst, damit keine Beschriftung am Rand abgeschnitten wird.
- **Zwei Stände:** zwei Glasebenen im `DatenRaum` (Veranstalterangaben ⇄ neutrale Nachbildung der Aktionsseite mit getipptem „Datum folgt“), Stempel.
- **Rückblick:** 3D-Plattform mit Erwartungs-Prisma (gestrichelt = Erwartung), Datum ab Frame 0, zwei Medienpanels.
- **Status:** drei aufklappende „?“-Kacheln TREFFPUNKT · UHRZEIT · ROUTE + Behördenzeile.
- **Verbot:** Zonenkarte aus #23 (`ZoneMap`, OSM) mit Kamerafahrt Zeil → Mainufer → Brücken, Legende, „© OpenStreetMap-Mitwirkende“.
- **Uhr:** `NightClock` 20 → 6 Uhr = 10 Stunden, F2-Symbole, VERWENDEN / OFFEN BEREITHALTEN.
- **Fazit/Outro:** Skyline, zwei Statuszeilen, Kommentarfrage, Logo `BrandLogo`.
- Neu (folgenspezifisch): `scenes/Scenes.tsx` (`FrageNebel`, Glasebenen, `OffenKachel`), `scenes/Infografik.tsx` (Statusübersicht als PNG).

## Sounddesign (Audio Engine V1, `sensitive: true`, `cuts: false`, Atmo `atmo.city` unter Einstieg und Fazit)

Nach der ersten Fassung sieben Effekte entfernt (zwei Kalenderblätter, zwei UI-Klicks, Sweep, Kartenmarker, Zahl im Einstieg). Audio-QA:
21 Effekte, davon 11 Akzente ≙ **11,8 Akzente je 70 s**, kleinster Abstand zur Stimme 16,4 dB, Mix −14,6 LUFS, True Peak −1,5 dBTP, kein Clipping,
keine Fehler. Keine Explosionen, Sirenen, Böller- oder Menschenmengen-Geräusche.

## Qualitätskontrolle

- Standbilder alle 60 Frames mit echten Adam-Zeiten; behoben: doppelter Punkt im Untertitel („31..“), abgeschnittene Zeitachsen-Beschriftung,
  leeres Anführungszeichen vor dem Tippen, leerer Anfang der Rückblick-Szene.
- `npm run check` (Typecheck, ESLint, 529 Tests), `npm run sfx:verify`, `check-intro`, `check-pauses`, Test `tests/erklaert-genz-silvester.test.ts`.
- Zwei Aktualitätsprüfungen (vor der Vertonung und 18:20 Uhr vor dem Render) – keine inhaltliche Änderung.

## Render

GitHub Actions „Video produzieren (ElevenLabs Adam)“, **Lauf #178** (Run 49858269978, `stimme: vorhanden`, Standard-Runner): **erfolgreich**.
MP4 65,28 s = 1.958 Frames · 24,41 MB · H.264 High yuv420p BT.709 · AAC 48 kHz · −14,6 LUFS · True Peak −1,5 dBTP · Faststart · Technikbericht BESTANDEN.
Nachkontrolle am fertigen MP4: `blackdetect` ohne Treffer, Whisper-Gegenprobe der Begrüßung „Ey, war Frankfurt“ (= „Eywa“), Kontaktbogen ohne Auffälligkeiten.

## Vermiedene Wiederholungsarbeit

Vorhandene Bausteine (`MainWelt`, `Chronik3D`, `DatenRaum`, Zonenkarte und Uhr aus #23, Kit aus #35, Prüfbögen) wiederverwendet statt neu gebaut;
Begrüßung aus dem Cache (0 Credits); Untertitel- und Pausenkorrektur offline (0 Credits); ein Render-Lauf nur dieser Folge, keine Regression alter Folgen.
Tatsächliche Kontingent-Nutzungsdaten liegen nicht vor – daher keine Prozentangabe.
