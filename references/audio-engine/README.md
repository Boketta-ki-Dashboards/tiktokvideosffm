# FrankfurtRedNews Audio Engine V1

Zentrale, kuratierte Soundbibliothek für alle **neuen** FrankfurtRedNews-Folgen (ab #30, 09.12.2026). Sie erweitert das
bestehende SFX-System (`SfxProvider` · `<Sfx>` · `SfxCues` · `resolveSfx`) und ersetzt es nicht: Folgen #01–#29 und die
Format-A-Folgen klingen unverändert (Altbestand eingefroren in `legacy-snapshot.json`, Test + `verify-sfx`).

| Datei | Inhalt |
|---|---|
| `manifest.json` | Herkunft jeder Datei: Werkzeug/Commit bzw. Openverse-Eintrag, Lizenz, Abrufdatum, Bearbeitungen, Messwerte, SHA-256 |
| `LICENSES.md` | Lizenzübersicht (automatisch aus dem Manifest, `npm run sfx:index`) |
| `legacy-snapshot.json` | Prüfsummen der bisherigen Effektbibliothek + Premium-Manifest (Abwärtskompatibilität) |
| `openverse-kandidaten.json` | letzte Openverse-Suche (nur Kandidaten, nichts davon ist automatisch übernommen) |

## Aufbau

```
config/sfx-earshot.json        Bauplan: 39 Earshot-Sounds (Werkzeug, Design, Seed, Beschreibung) + fester Earshot-Commit
config/sfx-openverse.json      Suchziele, Ausschlusswörter, freigegebene CC0-Aufnahmen (approved) + Ersatz-Sounds
public/sfx/earshot/            erzeugte Dateien (WAV 48 kHz/16 bit; Atmos MP3 192k) – im Repository, kein Netz beim Rendern
public/sfx/openverse/          importierte CC0-Aufnahmen (MP3 192k, 24-s-Ausschnitt): atmo.station · atmo.subway · atmo.murmur · atmo.city
src/lib/sfx-v1.ts              Katalog: Kategorie, Ebene, Mischpegel, Ausrichtung, Verwendung, sensibler Modus, Ersatz
src/lib/sfx-v1-files.ts        generiert: Datei, Dauer, Einsatz-/Höhepunkt, Lautheit je Sound
src/lib/audio-engine.ts        Engine-Wahl: Folgen #01–#29 + Format A = legacy, alles Neue = v1
src/components/audio/Sfx.tsx   SfxProvider (engine), Sfx (name + variant), SfxCues, Ambience, SfxMute
scripts/audio/                 setup-earshot.sh · generate-earshot-sfx.py · import-openverse.mjs · build-sfx-index.mjs ·
                               verify-sfx.mjs · audio-qa.mjs · build-demo-voice.mjs
.github/workflows/audio-bibliothek.yml   Bibliothek pflegen + Audio-Demo (getrennt von der Videoproduktion)
```

Der Render-Workflow „Video produzieren (ElevenLabs Adam)“ braucht **weder Earshot noch Openverse**: er lädt die Dateien aus
`public/sfx/`, prüft die Bibliothek (`verify-sfx`) und erstellt nach dem Render einen Audio-QA-Bericht (`*_AUDIO_QA.md`).

## Verwendung in einer neuen Folge (Format B)

```tsx
// Episode: V1 ist für neue Folgen automatisch aktiv (audioEngineForEpisode). Optional:
const EPISODE: ErklaertEpisode = {
  …,
  audio: {
    sensitive: true,                       // Straftaten, Gerichtsverfahren, Polizeieinsätze, Abschiebungen, Gewalt
    cuts: {variant: 'soft', minGapSec: 8}, // höchstens ein leiser Schnitt-Whoosh alle 8 s (Standard)
    brand: {follow: 'folgt'},              // Follow-Ding auf dem Wort „folgt“ im Abo-Aufruf (Adam-Zeitstempel)
    ambience: [{scene: 'stadt', toScene: 'zahlen', name: 'atmo.street', volume: 0.8}],
  },
};

// Szene: Effekt direkt neben der auslösenden Animation, am Wort-Cue
<Sfx name="map" variant="zoom" at={zoomStart} />          // Höhepunkt des Anschwellens liegt genau auf zoomStart
<Sfx name="data" variant="number" at={cues.words['586']} />
<Sfx name="impact.statistic" at={atZahl} />               // gleichwertig: vollständige ID
<Sfx name="whoosh" at={cut} />                            // Familie ohne Variante = Standardvariante (soft)
```

- **Familien und Varianten:** `whoosh` (soft · cinematic · short · reverse · sweep) · `impact` (subtle · deep · statistic) ·
  `riser` (soft · graph) · `reveal` (accent · document · number · location) · `paper` (move · document · page) ·
  `news` (headline · typing · stamp · notify · page · document) · `data` (click · counter · number · rise · graph · fall · compare · statistic) ·
  `map` (marker · zoom · route · region · location) · `atmo` (room · street · traffic · crowd · station · subway · murmur · city) ·
  `foley` (footsteps · door · train · subway) · `brand` (intro · outro · follow).
- **Alte Namen** (`whoosh`, `pop`, `click`, `blip`, `stamp`, `tick` …) funktionieren weiter: unter `legacy` exakt wie bisher,
  unter `v1` über `LEGACY_TO_V1` auf den passenden V1-Sound (z. B. `blip` → `map.marker`). `cash`, `chime`, `sparkle`
  haben kein V1-Gegenstück und spielen die bisherige Datei.
- **Deterministisch:** keine Zufallsauswahl. Unbekannte Namen/Varianten brechen beim Rendern mit Fehlermeldung ab.
- **Bildgenau:** `align: 'peak'` (Whooshes, Riser, Zoom) legt den lautesten Moment auf `at`, `align: 'start'` den hörbaren Einsatz
  (Stille am Dateianfang wird ausgeglichen). Wert aus den gemessenen `peakSec`/`onsetSec` in `sfx-v1-files.ts`.
- **Keine Doppelungen:** ohne `SfxProvider` ist jeder `<Sfx>` stumm. Unsichtbar gemountete Kompositionen (Premium-Fassungen)
  liefern ihren Ton nur einmal; `SfxMute` schaltet einen Teilbaum stumm (z. B. eine wiederverwendete Szene mit eigenen Effekten).
- **Atmos:** `<Ambience name="atmo.street" from durationInFrames volume />` – nahtlose Schleife (2 s Überblendung mit
  gleicher Leistung), Ein-/Ausblendung, Pegel −40 LUFS (≈ 26 dB unter Adam).

## Pegel und Ebenen

Alle Dateien sind normiert (Einzeleffekte: max. Momentan-Lautheit −16 LUFS, True Peak ≤ −1 dBTP; Atmos: −23 LUFS integriert).
Der Mischpegel steht als Ziel-Lautheit im Katalog, die Lautstärke wird daraus berechnet (`volume = 10^((Pegel − Datei)/20)`):

| Ebene | Ziel | Zweck |
|---|---|---|
| `accent` | −29 … −34 LUFS | bewusste Akzente: Kennzahl, Schlagzeile, Enthüllung, Marke (≈ 15 dB unter Adam −14 LUFS) |
| `motion` | −33 … −34 LUFS | Bewegungen, Schnitte (kurz, Höhepunkt auf dem Schnitt) |
| `ui` | −34 … −39 LUFS | kleine Bedienelemente: Klick, Tick, Marker, Papier |
| `foley` | −34 … −36 LUFS | Geräusche: Schritte, Tür, Zug |
| `bed` | −40 LUFS integriert | Atmos unter der Stimme |

Zum Vergleich: der bisherige Schnitt-Whoosh lag bei ≈ −49 LUFS, `softImpact` bei ≈ −27, `riser` bei ≈ −24, `boom` bei ≈ −28 LUFS.

**Sensibler Modus** (`audio.sensitive: true` bzw. `SfxProvider sensitive`): Riser und Menschenmengen-Atmos stumm,
`impact.deep` → `impact.subtle`, `whoosh.cinematic` → `whoosh.soft`, `headline.accent` → `document.reveal`.

## Katalog (43 Sounds: 39 Earshot + 4 Openverse/CC0)

### cinematic

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `whoosh.soft` | whoosh/soft | motion | -34 LUFS · Höhepunkt | earshot | earshot/whoosh.soft.wav | 0.42 s | weicher Szenenwechsel, Kameraschwenk (Standard-Schnitt) |
| `whoosh.cinematic` | whoosh/cinematic | accent | -30 LUFS · Höhepunkt | earshot | earshot/whoosh.cinematic.wav | 1.12 s | großer Kapitelwechsel, Kamerafahrt in eine neue Welt · sensibel: whoosh.soft |
| `whoosh.short` | whoosh/short | motion | -34 LUFS · Höhepunkt | earshot | earshot/whoosh.short.wav | 0.54 s | kurzer Wisch: Karte/Panel fliegt ein |
| `whoosh.reverse` | whoosh/reverse | motion | -33 LUFS · Höhepunkt | earshot | earshot/whoosh.reverse.wav | 0.77 s | Ansaugen vor einer Enthüllung (Gipfel = Enthüllung) |
| `transition.sweep` | whoosh/sweep | motion | -34 LUFS · Höhepunkt | earshot | earshot/transition.sweep.wav | 0.74 s | Wisch-/Slide-Übergang, Leiste läuft durch |
| `impact.subtle` | impact/subtle | accent | -29 LUFS | earshot | earshot/impact.subtle.wav | 0.67 s | dezenter Einschlag: Element rastet ein |
| `impact.deep` | impact/deep | accent | -30 LUFS | earshot | earshot/impact.deep.wav | 1.31 s | tiefer Akzent für EINE Kernaussage pro Folge (keine Explosion) · sensibel: impact.subtle |
| `riser.soft` | riser/soft | accent | -31 LUFS · Höhepunkt | earshot | earshot/riser.soft.wav | 1.50 s | kurzer Spannungsaufbau (Gipfel = Enthüllung) · sensibel: stumm |
| `reveal.accent` | reveal/accent | accent | -31 LUFS | earshot | earshot/reveal.accent.wav | 0.81 s | Enthüllung: Titel, Ergebnis, Fazit |

### news

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `paper.move` | paper/move | ui | -34 LUFS · Höhepunkt | earshot | earshot/paper.move.wav | 0.32 s | Papier/Karte schiebt sich ins Bild |
| `document.reveal` | reveal/document, paper/document, news/document | accent | -32 LUFS | earshot | earshot/document.reveal.wav | 0.84 s | Dokument/Akte wird aufgedeckt |
| `keyboard.typing` | news/typing | ui | -37 LUFS | earshot | earshot/keyboard.typing.wav | 1.20 s | Schlagzeile/Text wird getippt (≈ 1,2 s) |
| `headline.accent` | news/headline | accent | -31 LUFS | earshot | earshot/headline.accent.wav | 0.51 s | Schlagzeile/Titelzeile erscheint · sensibel: document.reveal |
| `stamp.factcheck` | news/stamp | accent | -30 LUFS | earshot | earshot/stamp.factcheck.wav | 0.36 s | Faktencheck-/Status-Stempel |
| `page.turn` | paper/page, news/page | ui | -34 LUFS · Höhepunkt | earshot | earshot/page.turn.wav | 0.51 s | Seite/Kalenderblatt blättert um |
| `notify.soft` | news/notify | accent | -32 LUFS | earshot | earshot/notify.soft.wav | 0.27 s | Social-Karte, Benachrichtigung |

### data

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `data.click` | data/click | ui | -38 LUFS | earshot | earshot/data.click.wav | 0.05 s | Text-Chip, Kategorie, Tabellenzeile |
| `number.reveal` | reveal/number, data/number | ui | -36 LUFS | earshot | earshot/number.reveal.wav | 0.17 s | Zahl/Element erscheint (Pop) |
| `counter.tick` | data/counter | ui | -39 LUFS | earshot | earshot/counter.tick.wav | 0.07 s | Zähler/Uhr/Timeline-Markierung |
| `graph.rise` | riser/graph, data/rise, data/graph | accent | -33 LUFS · Höhepunkt | earshot | earshot/graph.rise.wav | 0.60 s | Säule/Linie steigt (Gipfel = Endwert) |
| `graph.fall` | data/fall | accent | -33 LUFS | earshot | earshot/graph.fall.wav | 0.60 s | Säule/Linie fällt |
| `compare.accent` | data/compare | ui | -35 LUFS | earshot | earshot/compare.accent.wav | 0.12 s | Vergleich: zweiter Wert daneben, ≠ / = |
| `impact.statistic` | impact/statistic, data/statistic | accent | -30 LUFS | earshot | earshot/impact.statistic.wav | 0.20 s | Kennzahl rastet ein (Hauptzahl einer Szene) |

### map

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `map.marker` | map/marker | ui | -36 LUFS | earshot | earshot/map.marker.wav | 0.09 s | Kartenpunkt erscheint |
| `map.zoom` | map/zoom | accent | -33 LUFS · Höhepunkt | earshot | earshot/map.zoom.wav | 0.65 s | Kartenflug/Zoom (Gipfel = Ankunft) |
| `map.route` | map/route | ui | -35 LUFS | earshot | earshot/map.route.wav | 0.88 s | Linie/Verbindung zeichnet sich |
| `map.region` | map/region | accent | -34 LUFS · Höhepunkt | earshot | earshot/map.region.wav | 1.65 s | Region/Zone leuchtet auf |
| `map.location` | reveal/location, map/location | accent | -32 LUFS | earshot | earshot/map.location.wav | 0.42 s | Ort wird aufgedeckt (Ortsmarke mit Name) |

### atmosphere

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `atmo.street` | atmo/street | bed | -40 LUFS | earshot | earshot/atmo.street.mp3 | 20.00 s | Straße/Innenstadt (synthetisch) |
| `atmo.traffic` | atmo/traffic | bed | -40 LUFS | earshot | earshot/atmo.traffic.mp3 | 20.00 s | entfernter Verkehr (synthetisch) |
| `atmo.crowd` | atmo/crowd | bed | -40 LUFS | earshot | earshot/atmo.crowd.mp3 | 20.00 s | Café/Foyer-Gemurmel (synthetisch) – nie bei Demo-/Gewaltthemen · sensibel: stumm |
| `atmo.room` | atmo/room | bed | -40 LUFS | earshot | earshot/atmo.room.mp3 | 20.00 s | neutraler Raumklang (Studio, Amt, Saal) |
| `atmo.station` | atmo/station | bed | -40 LUFS | openverse | openverse/atmo.station.mp3 | 24.00 s | Bahnhofshalle (Openverse CC0) |
| `atmo.subway` | atmo/subway | bed | -40 LUFS | openverse | openverse/atmo.subway.mp3 | 24.00 s | U-/S-Bahn-Fahrt innen (Openverse CC0) |
| `atmo.murmur` | atmo/murmur | bed | -40 LUFS | openverse | openverse/atmo.murmur.mp3 | 24.00 s | entferntes Stimmengewirr (Openverse CC0) – nie bei Demo-/Gewaltthemen · sensibel: stumm |
| `atmo.city` | atmo/city | bed | -40 LUFS | openverse | openverse/atmo.city.mp3 | 24.00 s | leichter Stadtverkehr (Openverse CC0) |
| `foley.footsteps` | foley/footsteps | foley | -36 LUFS | earshot | earshot/foley.footsteps.wav | 3.00 s | Schritte (≈ 3 s, symbolisch) |
| `foley.door` | foley/door | foley | -34 LUFS · Höhepunkt | earshot | earshot/foley.door.wav | 2.12 s | Tür fällt ins Schloss (Gipfel = Schließen) |
| `foley.train` | foley/train | foley | -34 LUFS | earshot | earshot/foley.train.mp3 | 4.98 s | Zug fährt vorbei (≈ 5 s) |
| `foley.subway` | foley/subway | foley | -34 LUFS | earshot | earshot/foley.subway.mp3 | 8.07 s | U-Bahn fährt ein (≈ 8 s) |

### branding

| ID | Familie/Variante | Ebene | Pegel | Quelle | Datei | Dauer | Verwendung |
|---|---|---|---|---|---|---|---|
| `brand.intro` | brand/intro | accent | -29 LUFS | earshot | earshot/brand.intro.wav | 1.30 s | dezenter Marken-Akzent zum Format-Intro |
| `brand.outro` | brand/outro | accent | -30 LUFS | earshot | earshot/brand.outro.wav | 1.85 s | Abschluss-Akzent zum Outro/Logo |
| `brand.follow` | brand/follow | accent | -31 LUFS | earshot | earshot/brand.follow.wav | 0.36 s | Abo-Aufruf / Folgen-Knopf |

## Earshot (Erzeugung)

- Quelle: offizielles GitHub-Repository <https://github.com/Leonxlnx/earshot>, Version 1.0.0, **Commit
  `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97`** (fest, reproduzierbar). **Nicht** das gleichnamige PyPI-Paket `earshot`.
- Lizenz: Code MIT. Laut README („Licence“) gehören gerenderte Sounds dem, der sie rendert – frei auch kommerziell, ohne
  Namensnennung. Die gelernten Designs (`earshot make --sound …`) wurden laut Projekt aus gemeinfreien Aufnahmen (CC0/Public Domain)
  gelernt; Herkunft je Design steht im Manifest.
- Installation nur der schlanken Basis (numpy, scipy, soundfile, soxr, numba; ≈ 350 MB in `.cache/earshot-venv`, nicht im Repository).
  **Keine** Listening-Modelle (Extra „listen“, ≈ 1,1 GB), kein MCP. Nicht auf dem Rechner des Kanalbetreibers nötig.

```bash
npm run sfx:setup                       # Python ≥ 3.10; legt .cache/earshot-venv an (fester Commit)
npm run sfx:earshot                     # erzeugt nur FEHLENDE Dateien aus config/sfx-earshot.json
npm run sfx:earshot -- --only map.pin   # nur diese neue ID
npm run sfx:earshot -- --dry-run
npm run sfx:verify                      # Prüfung (Pflicht nach jeder Änderung)
```

Vorhandene Dateien werden nie überschrieben; `--force <id>` nur bewusst (ändert jede Folge, die den Sound nutzt → vorher prüfen,
ob fertige V1-Folgen betroffen sind). Pegel stehen nicht im Bauplan, sondern in `src/lib/sfx-v1.ts`.

### Neuen Sound aufnehmen

1. Fehlt ein Effekt wirklich? Erst Familien/Varianten prüfen (`SFX_V1_FAMILIES`).
2. Zeile in `config/sfx-earshot.json` (eindeutige ID `bereich.name`, Werkzeug `sfx`/`make`, Design, ggf. Seed, Beschreibung).
3. Eintrag in `SFX_V1` (`src/lib/sfx-v1.ts`): Kategorie, Ebene, Pegel, Ausrichtung, Verwendung, sensibles Verhalten; ggf. Variante in `SFX_V1_FAMILIES`.
4. Workflow „Audio-Bibliothek“ mit `aktion: earshot` (oder lokal `npm run sfx:earshot`) → Dateien, Manifest, `sfx-v1-files.ts`, `LICENSES.md` werden committet.
5. `npm run sfx:verify` und `npm test`; anhören (Workflow-Artefakt bzw. `public/sfx/earshot/<id>.wav`).

## Openverse (reale CC0-Aufnahmen)

- API `https://api.openverse.org/v1/audio/` (kostenlos; anonym gedrosselt, optional eigene kostenlose Zugangsdaten
  `OPENVERSE_CLIENT_ID`/`OPENVERSE_CLIENT_SECRET` – nie automatisch eingerichtet).
- Nur **CC0**, nur Quellen `freesound` und `wikimedia_audio`, 20 s – 15 min, mit Ausschlusswörtern (Schreie, Sirenen, Polizei,
  Demo, Schüsse, Explosion …). Vor jeder Übernahme wird die Lizenz **zusätzlich auf der Originalseite** geprüft (Freesound:
  Link „full license text“ → `creativecommons.org/publicdomain/zero/1.0/`); stimmt sie nicht, wird nichts übernommen.
- **Zweistufig:** `--search` schreibt nur Kandidaten (`openverse-kandidaten.json`). Übernommen wird ausschließlich, was in
  `config/sfx-openverse.json → approved` mit Openverse-ID freigegeben ist (`--import`).
- Gespeichert je Datei: Titel, Urheber, Originalquelle, Openverse-ID, Lizenz + URL, Prüfung der Originalseite, Abrufdatum,
  Bearbeitungen (Ausschnitt, 48 kHz Stereo, Pegel auf −23 LUFS, Ein-/Ausblendung), SHA-256 von Original und Ergebnis.
- **Ausfallsicher:** Netzwerkfehler/Drosselung (HTTP 429) → Hinweis, Exit 0 (mit `--strict` Exit 1). Nicht importierte Ziele
  spielen ihren Ersatz (`atmo.station`/`atmo.murmur` → `atmo.crowd`, `atmo.subway` → `atmo.traffic`, `atmo.city` → `atmo.street`).
  Achtung: Eine Folge, die mit Ersatz gerendert wurde, klingt nach dem Import anders – Import daher VOR der Produktion
  (verify-sfx meldet nicht importierte Ziele als Hinweis).

```bash
npm run sfx:openverse -- --search
npm run sfx:openverse -- --import        # nur approved; vorhandene bleiben
```

## Workflows

| Workflow | Wann | Was |
|---|---|---|
| Video produzieren (ElevenLabs Adam) | jede Folge | `verify-sfx` (Bibliothek) → Render → Audio-QA (`*_AUDIO_QA.md`, blockiert nicht) |
| Audio-Bibliothek (Audio Engine V1) | bei Bedarf (`audio-jobs/auftrag.json` oder „Run workflow“) | `pruefen` · `earshot` · `openverse-suche` · `openverse-import` · `demo` · `alles` |
| CI | Push auf `main`/PR | Typen, Lint, Tests, `verify-sfx`, Testbilder (inkl. `AudioDemo-V1`) |

Kein Workflow erzeugt ElevenLabs-Effekte automatisch; `config/sfx-elevenlabs.json`/`src/lib/sfx-premium.ts` bleiben unberührt.

## Qualitätsprüfung

- `npm run sfx:verify` – Pfade (relativ, `sfx/earshot|openverse/…`), Prüfsummen, Größe (≤ 1,2 MB je Datei, ≤ 15 MB gesamt),
  Format (48 kHz, Stereo, PCM16/MP3), Dauer, True Peak, Clipping, DC-Versatz, Lautheit, Lizenzfelder, Bauplan ↔ Manifest ↔ Katalog,
  Aktualität von `sfx-v1-files.ts`/`LICENSES.md`, Altbestand unverändert. `--json <datei>` für Berichte.
- `npm run audio:qa -- --comp <Komposition> [--video output/<datei>.mp4]` – rendert Stimme und Effekte als getrennte Tonspuren
  (nur Ton) und prüft: Mix −14 ± 1,5 LUFS, True Peak ≤ −1 dBTP, kein Effekt lauter als die Stimme, Abstand ≥ 8 dB, Akzente
  8–16 je 70 s, keine Häufungen (≥ 4 in 1,5 s), < 30 Effekte/Minute. Bericht `audio-qa.md`/`.json`, WAV-Spuren zum Anhören.
- `tests/audio-engine.test.ts` – Engine-Wahl, Altbestand, Katalog ↔ Dateien ↔ Manifest, Lizenzen, Pegel, Varianten,
  Ausrichtung, sensibler Modus, Schnitt-Ausdünnung, Atmo-Schleife.

## Audio-Demo

`AudioDemo-Legacy` und `AudioDemo-V1` (Ordner „AudioEngine“ im Studio, `src/videos/audio-demo/`): identische Bilder aus #29
(Titel/Schlagzeile, Statistik + Diagramm, Kartenzoom Hessen → Deutschland, Szenenübergänge, Outro), 25,8 s, Adam-Ton aus
vorhandenen #29-Sätzen geschnitten (`npm run audio:demo-voice`, 0 Credits). Nur zur Qualitätskontrolle, nicht zur Veröffentlichung.
Die Demo setzt bewusst mehr Akzente auf engem Raum als eine Folge (alle Effektgruppen in 25 s).
