# Aufträge für den Workflow „Audio-Bibliothek (Audio Engine V1)“

Wie `voice-jobs/auftrag.json`: Datei `audio-jobs/auftrag.json` ändern und pushen → der Workflow
`.github/workflows/audio-bibliothek.yml` startet auf dem gepushten Branch (auch vor einem Merge).
Alternativ im GitHub-Tab **Actions → „Audio-Bibliothek (Audio Engine V1)“ → Run workflow** – diesen Knopf zeigt GitHub erst, wenn
der Workflow auch auf dem Standard-Branch `main` liegt; bis dahin immer über diese Datei.

```json
{"aktion": "demo", "nr": 1}
```

| Feld | Werte | Bedeutung |
|---|---|---|
| `aktion` | `pruefen` | Soundbibliothek prüfen (Lizenzen, Pfade, Prüfsummen, Pegel, Altbestand) + `npm run check` |
| | `earshot` | fehlende Earshot-Sounds aus `config/sfx-earshot.json` erzeugen (vorhandene bleiben byte-gleich) |
| | `openverse-suche` | Openverse nach CC0-Kandidaten durchsuchen → Artefakt `openverse-kandidaten.json` (kein Import) |
| | `openverse-import` | nur die in `config/sfx-openverse.json → approved` freigegebenen CC0-Aufnahmen übernehmen |
| | `demo` | `AudioDemo-Legacy` + `AudioDemo-V1` rendern, Audio-QA, Artefakt `FrankfurtRedNews_AudioEngineV1_Demo-run<N>` |
| | `alles` | `earshot` + `openverse-import` + `demo` |
| `nur` | z. B. `"map.zoom,graph.rise"` | nur bei `earshot`: nur diese IDs (fehlende) erzeugen |
| `speichern` | `true` (Standard) / `false` | neue Sounds als Commit `[skip ci]` auf den Branch zurückschreiben |
| `nr` | Zahl | nur ein Zähler, damit sich die Datei ändert |

Kosten: keine. Es werden **keine** ElevenLabs-Effekte erzeugt und keine Secrets benötigt. Openverse funktioniert anonym
(begrenzte Anfragen pro Stunde); optional können kostenlose eigene Openverse-Zugangsdaten als Secrets
`OPENVERSE_CLIENT_ID`/`OPENVERSE_CLIENT_SECRET` hinterlegt werden – das ist freiwillig und wird nie automatisch eingerichtet.
Fällt Openverse aus, endet der Import mit Hinweis ohne Fehler; die Videoproduktion nutzt dann die vorhandenen Ersatz-Atmos.
