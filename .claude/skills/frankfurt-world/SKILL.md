---
name: frankfurt-world
description: Frankfurt World 2.0 und Cinematic Camera Engine 2.0 in einer FrankfurtRedNews-Folge verwenden – Skyline, Mainufer, Brücken, Altstadt, Wahrzeichen, Beleuchtung (Nacht bis Tag, Jahreszeiten), ruckfreie Kamerafahrten, Szenenübergänge, 2D-Beschriftungen an Gebäuden, eigene 3D-Modelle in der Welt, historische Skylines. Verwenden bei jeder neuen Folge mit Frankfurt-Bezug, bei Kamerafahrten jeder Art und wenn eine Fahrt ruckelt.
---

# Frankfurt World 2.0 + Camera Engine 2.0

Standard für alle neuen Folgen (ab #43). Alles aus `src/world` importieren. `MainWelt`, `ZeilWelt`-Skyline und `interpolateWorldCam` sind Legacy (Test bricht ab).

## Schnellstart

```tsx
import {cameraPath, FrankfurtWorld, messeturmApproach, useEpisodeFrame, worldPoint, spitze} from '../../../world';
import {WeltAbschluss, WeltEinstieg, WeltSzene} from '../../../formats/frankfurt-erklaert/welt';

<WeltEinstieg durationInFrames={durationInFrames} titelbereich={0.5}>…Titel, Karten…</WeltEinstieg>   // Skyline-Anflug
<WeltSzene fahrt={fahrt} licht="goldenHour">…</WeltSzene>                                              // eigene Fahrt
<WeltAbschluss durationInFrames={durationInFrames}>…Kommentarfrage…</WeltAbschluss>                    // langsame Rückfahrt
```

Kopiervorlage mit Sicherheitszonen: `src/showcase/world/WeltVorlage.tsx` (Komposition `WeltVorlage`).
**Pflicht:** in `config/videos.json` bei der Folge `"welt": "v2"` eintragen (schaltet WebGL im Render ein, Test prüft es).

## Regeln
0. **Vor dem finalen Render `npm run world:flimmer -- --comp <Name>`** – keine zwei Flächen auf gleicher Höhe (Z-Fighting), `ebene` der Bodenschichten übernehmen (CLAUDE.md „Kein Flimmern“).
1. Skyline = Rahmen (Einstieg/Abschluss). Mittelteil: eigene Schauplätze, Themenwelten, Infografiken – nicht jede Szene vor derselben Skyline.
2. Zusammenhängende Fahrt = EIN `CameraPath` in Episodenzeit (Modulebene), alle beteiligten Szenen lesen ihn über `WeltSzene` (`zeit="episode"`). Nie je Szene neu anfahren.
3. Szene beginnt/endet am Schnitt in Bewegung: `anfahren: 0` / `ausrollen: 0`. Bewusster Stopp: `halt: true`. Harter Schnitt im Pfad: `schnitt: true`.
4. Keine Ruckler mit Unschärfe, Blitzen oder Zusatzschnitten kaschieren – Pfad korrigieren. Prüfen: `checkCamera(pfad, punkte).befunde` muss leer sein (in den Folgentest aufnehmen).
5. Vorwärtsfahrt: Brennweite nicht gleichzeitig stark verkleinern (Skyline bliebe gleich groß bzw. rückte optisch weg).
6. Texte/Karten/Untertitel nur als 2D-Ebene darüber; „ILLUSTRATION“ kennzeichnen; Beschriftung an Gebäuden: `worldPoint(cam, spitze('messeturm'))`.
7. Keine Logos, keine Personen. Weihnachtsmarkt nur mit `weihnachtsmarkt` und nur auf Wunsch; Jahreszeit passend zum Veröffentlichungsdatum über `jahreszeit` setzen.
8. Ereignisse zeigen: nur Schauplatz, nie Rekonstruktion; Regeln aus CLAUDE.md gelten weiter.

## Bausteine
- **Fahrten** (`camera/presets.ts`): signatureFlyIn · skylineReveal · bankenviertelApproach · commerzbankOrbit · messeturmApproach · mainTowerAscent · ezbFlyIn · eisernerStegCrossing · eisernerStegPassage · roemerbergApproach · roemerbergDom · zeilFlythrough · museumsuferTracking · signatureOutro · skylinePanorama · hochhausReihe · westendTowerApproach.
  Optionen: `from, dauer, ziel, zoom, bildmitte, strecke [0–1, 0–1], anfahren, ausrollen`. `bildmitte` positiv = Welt tiefer, mehr Platz für Titel.
- **Eigene Fahrten:** `cameraPath(keys)` (Schlüsselbilder) · `flight(punkte)` (gleichmäßige Bahngeschwindigkeit) · `orbit` · `joinPaths` · `withDrift`.
  Gilt auch für andere Welten (`Waldstadion`, `ZeilWelt`, `DatenRaum`, `GermanyPlane` …): `camera={cameraPath(keys).at(frame)}`.
- **Licht:** `licht="night|blueHour|goldenHour|day|sunrise|winter|summer"` oder `['day','night',0–1]`; `jahreszeit="winter|sommer|herbst"`.
- **Orte:** `ziel('dom')`, `landmarke('ezb')`, Liste `LANDMARKEN` in `landmarks.ts`. `jahr={2002}` = historische Skyline. `ausblenden={['four']}`.
- **Eigene Modelle:** `zusatz={[{id, bau: (b) => b.box(…)}]}` (MeshBuilder, richtig verdeckt und gespiegelt; Array auf Modulebene).
- **Neues Gebäude dauerhaft:** Eintrag in `landmarks.ts` + Modell in `models/*.ts`; Lage aus amtlichen Daten, nie für eine Einstellung verschieben – stattdessen Kamera/Brennweite ändern.

## Prüfen
```bash
npm test
npm run still -- --comp <Komposition> --every 45
npm run world:bilder          # Vergleichsbilder (Skyline, Ufer, Wahrzeichen, Licht)
```
Workflow „Frankfurt World 2.0 (Qualitätskontrolle)“: `world-jobs/auftrag.json` → `probe · bilder · kamera · showcase · alles`.
