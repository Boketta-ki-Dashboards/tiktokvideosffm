# Audio Engine V1 – Lizenzen und Herkunft

> Automatisch erzeugt von `scripts/audio/build-sfx-index.mjs` aus `references/audio-engine/manifest.json` – nicht von Hand ändern.
> Vollständige Angaben je Sound (Bauplan, Seed, Messwerte, Bearbeitungen, Prüfsummen, Originalaufnahmen): siehe Manifest.

## Grundlagen

- **Earshot** (https://github.com/Leonxlnx/earshot, Version 1.0.0, Commit `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97`): Code unter MIT-Lizenz.
  Laut README („Licence“) gehört alles, was Earshot rendert (`make`, `sfx`, `kit`, `forge`), dem, der es rendert: frei nutzbar, auch
  kommerziell, ohne Namensnennung. Die gelernten Klänge stammen aus gemeinfreien Aufnahmen (CC0 bzw. ausdrückliche Public-Domain-Widmung:
  BigSoundBank, Kenney, VCSL, VSCO-2 CE, Karoryfer, CC0-Uploads auf Freesound); jede genutzte Aufnahme steht im Manifest unter
  `provenance.recordings` (aus `earshot/data/*/CREDITS.md`). Es werden keine Modelle verwendet (keine Listening-Modelle installiert).
  Nicht zu verwechseln mit dem gleichnamigen, fremden PyPI-Paket – installiert wird ausschließlich aus dem GitHub-Repository (Commit fest).
- **Openverse** (https://openverse.org, API https://api.openverse.org/v1/): nur Aufnahmen mit Lizenz **CC0 1.0** (Public Domain Dedication,
  https://creativecommons.org/publicdomain/zero/1.0/), Lizenz zusätzlich auf der Originalseite (Freesound/Wikimedia) geprüft,
  nur nach ausdrücklicher Freigabe in `config/sfx-openverse.json → approved`. Namensnennung ist nicht verpflichtend, wird hier trotzdem geführt.
- **Bisherige Bibliothek** (`public/sfx/*.wav`, selbst erzeugt mit FFmpeg; `public/sfx/premium/*.mp3`, ElevenLabs Sound Effects im
  bezahlten Tarif): unverändert, eingefroren in `references/audio-engine/legacy-snapshot.json`.
- Redaktionell: Alle Sounds sind Klang-Illustration (Sounddesign), **kein Originalton** eines berichteten Ereignisses.

## Cinematic & Motion (9)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `impact.deep` | `public/sfx/earshot/impact.deep.wav` | earshot | Earshot `earshot sfx render pro_impact/deep` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `ac9729a76d0c…` |
| `impact.subtle` | `public/sfx/earshot/impact.subtle.wav` | earshot | Earshot `earshot sfx render pro_impact/short` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `05ae2aa7bb05…` |
| `reveal.accent` | `public/sfx/earshot/reveal.accent.wav` | earshot | Earshot `earshot make --sound sting/reveal` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `7892e07ccd4a…` |
| `riser.soft` | `public/sfx/earshot/riser.soft.wav` | earshot | Earshot `earshot make --sound rise/breath`, gelernt aus `swell/air` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `0fbfa3dc6896…` |
| `transition.sweep` | `public/sfx/earshot/transition.sweep.wav` | earshot | Earshot `earshot sfx render swipe/glide` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `261eb8ae7494…` |
| `whoosh.cinematic` | `public/sfx/earshot/whoosh.cinematic.wav` | earshot | Earshot `earshot sfx render pro_whoosh_big/long` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `9b0d16a0dbe4…` |
| `whoosh.reverse` | `public/sfx/earshot/whoosh.reverse.wav` | earshot | Earshot `earshot sfx render whoosh_fast/reverse` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `60aa32884409…` |
| `whoosh.short` | `public/sfx/earshot/whoosh.short.wav` | earshot | Earshot `earshot sfx render whoosh_fast/tight` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `dd0ef266a3e2…` |
| `whoosh.soft` | `public/sfx/earshot/whoosh.soft.wav` | earshot | Earshot `earshot make --sound whoosh/sweep`, gelernt aus `broom/sweep` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `7a934ab1de4d…` |

## News & Dokumentation (7)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `document.reveal` | `public/sfx/earshot/document.reveal.wav` | earshot | Earshot `earshot make --sound flick/paper`, gelernt aus `page/turn` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `e608af76de50…` |
| `headline.accent` | `public/sfx/earshot/headline.accent.wav` | earshot | Earshot `earshot make --sound slam/title`, gelernt aus `bag/drop` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `ad7db7ad764f…` |
| `keyboard.typing` | `public/sfx/earshot/keyboard.typing.wav` | earshot | Earshot `earshot make --sound keyboard/laptop` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `de69d5fd3d7b…` |
| `notify.soft` | `public/sfx/earshot/notify.soft.wav` | earshot | Earshot `earshot sfx render pro_notify/ding_1930` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `e54602698e4a…` |
| `page.turn` | `public/sfx/earshot/page.turn.wav` | earshot | Earshot `earshot make --sound paper/page` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `b0a1c800afe5…` |
| `paper.move` | `public/sfx/earshot/paper.move.wav` | earshot | Earshot `earshot make --sound slide/paper`, gelernt aus `page/turn` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `b1f753eb8cb1…` |
| `stamp.factcheck` | `public/sfx/earshot/stamp.factcheck.wav` | earshot | Earshot `earshot make --sound stamp/press` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `47d188f2ff80…` |

## Statistiken & Daten (7)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `compare.accent` | `public/sfx/earshot/compare.accent.wav` | earshot | Earshot `earshot sfx render pro_tap/double` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `648b847ece48…` |
| `counter.tick` | `public/sfx/earshot/counter.tick.wav` | earshot | Earshot `earshot make --sound tick/key`, gelernt aus `keyboard/mechanical` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `31cd2ac63824…` |
| `data.click` | `public/sfx/earshot/data.click.wav` | earshot | Earshot `earshot sfx render pro_click/soft` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `64ed4500b2fd…` |
| `graph.fall` | `public/sfx/earshot/graph.fall.wav` | earshot | Earshot `earshot sfx render downlifter/air_fall` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `a447f86219c2…` |
| `graph.rise` | `public/sfx/earshot/graph.rise.wav` | earshot | Earshot `earshot sfx render pro_riser/air_gate` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `dbdcffd40015…` |
| `impact.statistic` | `public/sfx/earshot/impact.statistic.wav` | earshot | Earshot `earshot make --sound thump/door`, gelernt aus `door/shut` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `c8e238afa374…` |
| `number.reveal` | `public/sfx/earshot/number.reveal.wav` | earshot | Earshot `earshot sfx render pro_pop_in/round` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `8f34687532bc…` |

## Karten & Geografie (5)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `map.location` | `public/sfx/earshot/map.location.wav` | earshot | Earshot `earshot sfx render notify/mid_tine` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `7c04b89ae88f…` |
| `map.marker` | `public/sfx/earshot/map.marker.wav` | earshot | Earshot `earshot sfx render pro_pop/tink` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `891d680496a3…` |
| `map.region` | `public/sfx/earshot/map.region.wav` | earshot | Earshot `earshot sfx render pro_shimmer/m2` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `b01a09873280…` |
| `map.route` | `public/sfx/earshot/map.route.wav` | earshot | Earshot `earshot sfx render swish/soft` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `b0d65f59f2a7…` |
| `map.zoom` | `public/sfx/earshot/map.zoom.wav` | earshot | Earshot `earshot sfx render reverse_swell/short` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `e46542b0ca90…` |

## Realistische Atmosphäre (12)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `atmo.city` | `public/sfx/openverse/atmo.city.mp3` | openverse | „Traffic_Intersection_Light_2.wav“ von Duesenbert (freesound, https://freesound.org/people/Duesenbert/sounds/404432; Openverse-ID db2f8e01-74b1-404c-b36a-7ca1dca02bba) | CC0 1.0 (Openverse + Originalseite geprüft) | Abruf 2026-12-09 | `06144cef5960…` |
| `atmo.crowd` | `public/sfx/earshot/atmo.crowd.mp3` | earshot | Earshot `earshot make --sound cafe/busy` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `7baecfc33110…` |
| `atmo.murmur` | `public/sfx/openverse/atmo.murmur.mp3` | openverse | „geroezemoes.wav“ von gecop (freesound, https://freesound.org/people/gecop/sounds/640254; Openverse-ID 0c901885-b6dc-4241-a720-89d95b1191e6) | CC0 1.0 (Openverse + Originalseite geprüft) | Abruf 2026-12-09 | `db3a0834f511…` |
| `atmo.room` | `public/sfx/earshot/atmo.room.mp3` | earshot | Earshot `earshot make --sound room_tone/quiet` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `bb03053da446…` |
| `atmo.station` | `public/sfx/openverse/atmo.station.mp3` | openverse | „Railway station ticket hall Helsinki.wav“ von susipekka (freesound, https://freesound.org/people/susipekka/sounds/545157; Openverse-ID 301e1ab2-f1dd-4065-8704-6eadd0183ccf) | CC0 1.0 (Openverse + Originalseite geprüft) | Abruf 2026-12-09 | `38d87876b8f9…` |
| `atmo.street` | `public/sfx/earshot/atmo.street.mp3` | earshot | Earshot `earshot make --sound city/street` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `cbf1ff66746f…` |
| `atmo.subway` | `public/sfx/openverse/atmo.subway.mp3` | openverse | „10_Atmosphere_inside_the_train.wav“ von 14G_Panska_Hoskovcova_Eliska (freesound, https://freesound.org/people/14G_Panska_Hoskovcova_Eliska/sounds/419478; Openverse-ID f78cec14-d151-4489-b0f3-1cabd7b18088) | CC0 1.0 (Openverse + Originalseite geprüft) | Abruf 2026-12-09 | `e7941c1bfc39…` |
| `atmo.traffic` | `public/sfx/earshot/atmo.traffic.mp3` | earshot | Earshot `earshot make --sound city/distant` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `c3bbd8ad3f23…` |
| `foley.door` | `public/sfx/earshot/foley.door.wav` | earshot | Earshot `earshot make --sound door/shut` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `107671c5eaa8…` |
| `foley.footsteps` | `public/sfx/earshot/foley.footsteps.wav` | earshot | Earshot `earshot make --sound step/concrete` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `b60dd5eed269…` |
| `foley.subway` | `public/sfx/earshot/foley.subway.mp3` | earshot | Earshot `earshot make --sound subway/arrive` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `6dabd07973cd…` |
| `foley.train` | `public/sfx/earshot/foley.train.mp3` | earshot | Earshot `earshot make --sound train/pass` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `33498a62a7e2…` |

## Branding (3)

| ID | Datei | Quelle | Herkunft | Lizenz | Datum | SHA-256 |
|---|---|---|---|---|---|---|
| `brand.follow` | `public/sfx/earshot/brand.follow.wav` | earshot | Earshot `earshot sfx render pro_notify/ding_2045` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `1c5e279bdaed…` |
| `brand.intro` | `public/sfx/earshot/brand.intro.wav` | earshot | Earshot `earshot sfx render pro_logo_sting/swell_sting` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `67ba616019bc…` |
| `brand.outro` | `public/sfx/earshot/brand.outro.wav` | earshot | Earshot `earshot sfx render logo_sting/soft_bloom` | Earshot-Ausgabe, frei nutzbar (Werkzeug MIT; Quellaufnahmen CC0/PD) | erzeugt 2026-12-09 | `fc7fdb6b6e56…` |
