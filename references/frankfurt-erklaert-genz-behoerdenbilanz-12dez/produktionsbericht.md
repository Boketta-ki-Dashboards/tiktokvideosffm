# Produktionsbericht – #32 „Gen Z am 12. Dezember – was wurde aus den Erwartungen der Sicherheitsbehörden?“

Komposition `FrankfurtErklaertGenZBehoerdenbilanz` · Veröffentlichung geplant So 13.12.2026 · Stand dieses Berichts: 12.12.2026, ca. 02:40 Uhr
(wird nach Vertonung und Render vervollständigt: Sprechertext, Laufzeiten, Audio-Cue-Plan mit absoluten Frames, Audio-QA, Export).

## Ablauf

| Zeit (MEZ) | Schritt | Ergebnis |
|---|---|---|
| 12.12., 00:35–00:45 | Vorab-Recherche (hessenschau, Radio Frankfurt, Polizei 1526, LfV, RMV/traffiQ) | `sources.md` Abschnitt A |
| 12.12., ca. 01:10 | Datenmodell, neue Bausteine, Szenen, Prüfbögen, Tests | Commit 91db12f, 474/474 Tests, `sfx:verify` grün |
| 12.12., ca. 01:20 | Hörprobe kritischer Begriffe, Auftrag Nr. 155 (Lauf 48905253897) | **nicht gestartet** – siehe Blocker (behoben) |
| 12.12., ca. 02:05 | Repository öffentlich; Workflow-Optimierung (kein PR-Render alter Folgen, 7 Tage Aufbewahrung), Sicherheitsprüfung | Commit 0695df3, `references/sicherheitspruefung-2026-12-12.md` |
| 12.12., 02:08–02:15 | Hörprobe erneut, Auftrag Nr. 156 (Lauf 48911308817, kostenloser Standard-Runner) | erfolgreich, 30,8 s, Artefakt `Adam-Hoerprobe-run156` (läuft nach 7 Tagen ab) |
| 12.12., ca. 02:30 | Prüfbögen Overlay/Quellenzeile angesehen; zwei Überdeckungen behoben (OFFEN-Hinweis über „300 ERWARTUNG“, Ortsmarke „FRANKFURT“ unter den Untertiteln) | Standbilder 900/1067/1342 geprüft |

## Hörprobe Nr. 156 – Whisper-Gegenprobe (lokal, Modell medium)

Adam `pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, stability 0.45, similarity 0.8, style 0.2, Speaker-Boost, speed 1.20 (Profil
`kurzformat-60`), seed 20261104.

| Begriff | Whisper hört | Bewertung |
|---|---|---|
| Ewa, Frankfurt! | „Hey war Frankfurt!“ | richtig („Eywa“) |
| Gen-Z-Proteste (mitten im Satz, nach „erneut“) | „G&Z-Proteste“ / „GNZ-Proteste“ | unsicher → im Sprechertext nicht mitten im Satz verwenden (Entwurf nutzt „junge Protestbewegung“) |
| Ordnungsamt, Versammlungsbehörde, Teilnehmererwartung | wörtlich | richtig |
| Verfassungsschutz, linksextremistischer Einflussnahme, niedrigen dreistelligen Bereich | wörtlich | richtig |
| Polizeipräsidium, Polizeigroßeinsatz, Polizeibilanz, Vermummungsverbot, Pyrotechnik | wörtlich | richtig |
| Gen Z regelt (Satzanfang) | „GEN Z regelt“ | richtig |
| Gen Z FFM | „GEN ZFFM“ | richtig |
| dreizehnter Dezember | „13. Dezember“ | richtig |
| Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews! | „… folgt Frankfurt Red News“ (Einzelausschnitt) | richtig |

## Blocker (behoben am 12.12.2026, ca. 02:05 Uhr)

Behoben durch die Umstellung des Repositorys auf „öffentlich“ (kostenlose Standard-Runner); Lauf 156 lief ohne Änderung an Runnern oder Ausgabenlimits.

**GitHub Actions startete keine Jobs (12.12.2026, ca. 01:20 Uhr).** Meldung von GitHub zum Lauf 155:
„The job was not started because recent account payments have failed or your spending limit needs to be increased. Please check the
'Billing & plans' section in your settings“.

- Folge: Hörprobe, Vertonung mit Adam (Secret `ELEVENLABS_API_KEY` gibt es nur im Workflow) und der normgerechte Render im Workflow sind
  blockiert. ElevenLabs wurde nicht aufgerufen, es wurden **keine Credits verbraucht**.
- Kein Umweg: kein Wechsel auf Chatterbox/Piper (CLAUDE.md), keine Stimme außerhalb des Workflows.
- Behebung nur durch den Kanalbetreiber: GitHub → Settings → Billing & plans (Zahlungsmethode bzw. Ausgabenlimit für Actions).
- Weiterhin möglich und erledigt: Recherche, Daten, Szenen, Tests und lokale Standbilder. Die Ergebnisrecherche läuft am 12.12. abends
  und am 13.12. morgens.
