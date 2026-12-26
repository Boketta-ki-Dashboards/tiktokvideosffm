---
name: frankfurtrednews-audio
description: Sounddesign einer FrankfurtRedNews-Folge mit der Audio Engine V1 planen, setzen und prüfen – Soundeffekte (Whoosh, Impact, Karte, Daten, Papier, Marke), Atmos, sensible Themen, fehlende Sounds mit Earshot erzeugen, CC0-Aufnahmen über Openverse übernehmen, Audio-QA vor dem Render. Verwenden bei jeder neuen Folge (Storyboard, Szenen mit <Sfx>), bei Fragen zu Soundeffekten/Lautstärken und wenn ein Sound fehlt.
---

# FrankfurtRedNews Audio Engine V1

Verbindliche Regeln: `CLAUDE.md` → „FrankfurtRedNews Audio Engine V1 – dauerhafter Produktionsstandard“.
Nachschlagen: `references/audio-engine/README.md` (Katalog mit Pegeln, Dauer, Verwendung).

## 1. Vor dem Storyboard

1. Katalog lesen: `src/lib/sfx-v1.ts` (`SFX_V1` – Kategorie, Ebene, Pegel, `use`; `SFX_V1_FAMILIES` – Varianten).
2. Thema einordnen: Straftat, Gewalt, Gericht, Polizeieinsatz, Abschiebung, Unfall, Krankheit → `audio: {sensitive: true}` und sparsamer.
3. Pro Szene festlegen, welche EINE Animation einen Akzent bekommt (Zahl rastet ein, Karte zoomt, Schlagzeile steht, Stempel …).
   Ziel ≈ 8–16 Akzente pro 65–70 s, dazu kleine `ui`-Klicks nur wo nötig. Nie bei jedem Untertitelwechsel.

## 2. In den Szenen setzen

```tsx
import {Sfx} from '../../../components/audio/Sfx';
<Sfx name="map" variant="zoom" at={zoomStart} />            // Höhepunkt auf zoomStart (align peak)
<Sfx name="data" variant="number" at={cues.words['586']} />  // an Adams Wort
<Sfx name="impact.statistic" at={atZahl} />
```

| Animation | Sound |
|---|---|
| Szenenschnitt | automatisch (`ErklaertFrame`: `whoosh.soft`, höchstens alle 8 s) – nicht zusätzlich setzen |
| Karte/Panel fliegt ein | `whoosh` `short` · Wisch/Leiste `sweep` |
| Kartenzoom / Kartenflug | `map` `zoom` · Marker `marker` · Linie `route` · Region leuchtet `region` · Ort beschriftet `location` |
| Zahl erscheint · Zähler | `data` `number` · `counter` (Tick) |
| Kennzahl rastet ein | `impact` `statistic` (Hauptzahl) · `subtle` (Nebenzahl) |
| Säule wächst / fällt · Vergleich | `data` `rise` / `fall` · `compare` |
| Schlagzeile · Dokument · Stempel | `news` `headline` · `document` · `stamp`; tippen `typing`; Papier `paper` `move`; Kalender `page` |
| Social-Karte / Hinweis | `news` `notify` |
| Enthüllung / Fazit | `reveal` `accent` · Spannung davor `riser` `soft` (nicht bei sensiblen Themen) |
| EINE Kernaussage pro Folge | `impact` `deep` (sonst nie) |
| Figur geht · Tür · Bahn | `foley` `footsteps` · `door` · `train` · `subway` |
| Atmosphäre unter einer Szene | `audio.ambience: [{scene, toScene, name: 'atmo.street'}]` (room · street · traffic · crowd · station · subway · murmur · city) |

Marke kommt automatisch (`brand.intro` beim Format-Badge, `brand.outro` am Outro-Schnitt, `brand.follow` auf „folgt“).
Schon vorhandene Szenen mit eigenen Effekten wiederverwenden: Teilbaum in `<SfxMute>` und V1-Effekte daneben setzen.

## 3. Fehlt ein Sound?

1. Varianten prüfen – fast alles ist über Familien abgedeckt.
2. Earshot (nur offizielles GitHub-Repository, fester Commit; nie `pip install earshot` – das ist ein anderes Projekt):
   - Zeile in `config/sfx-earshot.json` (`id`, `category`, `type`, `tool` `sfx`|`make`, `sound`, ggf. `seed`, `description`).
     Designs finden (nach `npm run sfx:setup`): `.cache/earshot-venv/bin/earshot sfx list` (Film-/Motion-Bank, `tool: sfx`) bzw.
     `.cache/earshot-venv/bin/earshot sounds --search "Worte"` (gelernte Designs, `tool: make`). Probe: `earshot make --sound <id> -o /tmp/probe.wav`.
   - Eintrag in `SFX_V1` (+ ggf. `SFX_V1_FAMILIES`).
   - Erzeugen im Workflow „Audio-Bibliothek (Audio Engine V1)“: `audio-jobs/auftrag.json` = `{"aktion": "earshot", "nur": "<id>", "nr": N}`,
     oder lokal `npm run sfx:setup && npm run sfx:earshot -- --only <id>`.
   - Keine Listening-Modelle (`earshot listen`, Extra „listen“) installieren.
3. Reale Aufnahme (Openverse, nur CC0): `npm run sfx:openverse -- --search` → Kandidaten in `references/audio-engine/openverse-kandidaten.json`
   ansehen (Titel, Quelle, Lizenzprüfung der Originalseite, Ausschlusswörter) → Openverse-ID in `config/sfx-openverse.json → approved` → `aktion: openverse-import`.
   Nichts ohne bestätigte CC0-Lizenz übernehmen; keine Aufnahmen echter Ereignisse (Demos, Polizei, Unfälle).
4. Danach immer `npm run sfx:verify` und `npm test`. Nie vorhandene Dateien überschreiben (`--force` nur bewusst), nie `src/lib/sfx-premium.ts`
   oder `src/lib/sfx-v1-files.ts` von Hand ändern, keine ElevenLabs-Effekte erzeugen.

## 4. Prüfen vor dem finalen Render

```bash
npm run sfx:verify
npm run audio:qa -- --comp <Komposition>       # Stimme/Effekte getrennt (nur Ton, ≈ 1–3 min)
```

Bericht `output/audio-qa/<Komposition>/audio-qa.md`: Fehler (Effekt lauter als Adam, Clipping, True Peak) beheben; Hinweise lesen
(Abstand < 8 dB, Akzente außerhalb 8–16 je 70 s, Häufungen ≥ 4 in 1,5 s). Korrektur über weniger Effekte, andere Variante oder
`volume` < 1 – nicht über Schnitte oder Stimme. Der Produktions-Workflow legt den Bericht als `*_AUDIO_QA.md` ins Artefakt.

## Grenzen

- Alte Folgen (#01–#29, Format A) bleiben `legacy` – nie umstellen, nie neu rendern lassen, um „besser“ zu klingen.
- Kein Geräusch darf wie Originalton wirken: keine Schreie, Schüsse, Explosionen, Sirenen, Sprechchöre.
