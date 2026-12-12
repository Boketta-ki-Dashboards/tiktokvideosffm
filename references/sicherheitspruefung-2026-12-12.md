# Sicherheits- und Datenschutzprüfung – Repository öffentlich (12.12.2026)

Anlass: Das Repository wurde am 12.12.2026 auf „Public“ umgestellt (kostenlose Standard-Runner). Geprüft wurden beide Branches
(`main`, `claude/admiring-ritchie-pteblh`), die gesamte Git-Historie (352 Commits, alle Patches), Konfiguration, Quellcode, Workflows,
Audio-/Bilddateien und die Protokolle der letzten Produktionsläufe (#151, #153, #154).

## Ergebnis

| Bereich | Befund | Maßnahme |
|---|---|---|
| API-Schlüssel / Zugangsdaten | In Dateien und Historie keine Schlüssel, Tokens, Passwörter oder privaten Schlüssel (Muster u. a. ElevenLabs, GitHub, AWS, Google, Slack, Hugging Face, PEM; zusätzlich Zuweisungen wie `api_key = "…"`). Keine `.env`- oder Credential-Dateien. `tokens.ts` = Design-Tokens. | keine nötig, **keine Rotation erforderlich** |
| Workflow-Protokolle | ElevenLabs-Schlüssel erscheint nur maskiert (`***`). | keine |
| Secrets in Workflows | `ELEVENLABS_API_KEY`, `OPENVERSE_CLIENT_ID/SECRET` nur in `video-produzieren.yml` / `audio-bibliothek.yml` (Start nur per Push auf einen Branch dieses Repositorys oder `workflow_dispatch` = Schreibrechte); `render-video.yml` nutzt den Schlüssel nur bei manuellem Start mit `voice: elevenlabs`. Kein `pull_request_target`. CI (`pull_request`) mit `contents: read`, ohne Secrets. | Pull Requests aus Forks erhalten weder Secrets noch ElevenLabs-Zugriff. Empfehlung: Settings → Actions → General → „Require approval for all outside collaborators“ |
| Fremdes Video-Transkript (#09) | `references/frankfurt-erklaert-20nov-drei-proteste/younes-transkript.md` enthielt die vollständige Whisper-Mitschrift eines fremden TikTok-Videos (u. a. Angaben zu Ausbildung/Privatleben). | auf die fünf im Video verwendeten, getesteten Kurzzitate gekürzt |
| Veranstalterauskunft (#31) | Chat-Screenshots nie im Repository (Test). `sources.md` gibt nur die im Video veröffentlichten Angaben wieder; eine wörtliche Zustimmungsantwort stand im Text. | Zitat durch „Zustimmung liegt dem Kanalbetreiber schriftlich vor“ ersetzt |
| Öffentliche Quellen | Wortlaute öffentlicher Websites/Kanäle (Gen-Z-regelt-Website, öffentlicher Telegram-Kanal, öffentlicher TikTok-Bildbeitrag #18), Pressezitate. | belassen (öffentlich, kurz, als Beleg nötig) |
| Fotos | `public/episodes/frankfurt-geschaefte/*.jpg` (2 Fassadenfotos, Folge 2, vom Kanalbetreiber gestellt); `medienrechte.md` vermerkt „Nutzungsrecht bitte bestätigen“. | **Bestätigung des Kanalbetreibers offen**; nicht entfernt (Folge 2 nutzt sie) |
| Logo | `public/brand/frankfurtred-logo.webp` – vom Kanalbetreiber gestellt. | keine |
| Audio | Eigene Synth-Effekte, Earshot (MIT), Openverse nur CC0 mit Manifest, eigene Musik, ElevenLabs-Ausgabe (bezahlter Tarif), `voices/thorsten-cc0-ref.flac` (CC0). `voice-input/` enthält nur eine README. | keine |
| Kontaktbögen/Prüfbilder | `references/**/kontaktbogen-*.jpg` usw. = eigene Renderings. | keine |
| Commit-Metadaten | Ein früher Commit enthält in den Autorangaben eine persönliche Adresse des Kanalbetreibers (dem Kanalbetreiber gemeldet, hier bewusst nicht wiedergegeben). | Historie **nicht** umgeschrieben (nur mit ausdrücklicher Entscheidung des Kanalbetreibers) |

## Dauerhafte Regeln

Siehe `CLAUDE.md` → „GitHub Actions – Ressourcen und öffentliches Repository“.
