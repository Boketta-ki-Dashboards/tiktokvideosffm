# Quellen – #23 „Silvester in Frankfurt – zwei Monate nach Halloween“ (FrankfurtRedNews · Frankfurt erklärt)

Produziert Dienstag, 01.12.2026. **Recherchestand: 01.12.2026, 12:30 Uhr** (MEZ; Abrufe am 01.12.2026 bis 12:30 Uhr). **Nachkontrolle 13:05 Uhr ohne Änderung** (Websuche nach neuen Meldungen zu Feuerwerksverbot/Silvester 2026/27 in Frankfurt: nur Wiedergaben der Pressemitteilung vom 29.09.; keine neue Polizei-/Stadtmeldung). Korrektur: Eine frühere Fassung dieser Datei nannte irrtümlich 13:15 Uhr – die Abrufe lagen vor dem Commit um 12:35 Uhr. Stand im Bild: `content.ts → STAND`.
Zahlen, Zonen und Zeiten für Ton und Bild kommen aus EINER Datei: `src/videos/frankfurt-erklaert-silvester-2026/data/silvester.ts`
(Test `tests/erklaert-silvester.test.ts`). Wörtliche Auszüge: `wortlaute-2026-12-01.md`.

## Grundsätze dieser Folge

- **Chronologie:** Die erweiterten Verbotszonen wurden am **29.09.2026** veröffentlicht (Pressemitteilung der Stadt, Amtsblatt Nr. 40) – also **vor**
  Halloween. Nie als Reaktion auf den 31.10. darstellen. Halloween ist nur der zeitliche Aufhänger (genau zwei Kalendermonate bis Silvester).
- **Zwei Entwicklungen getrennt:** A) Feuerwerksverbotszonen der Stadt (September) · B) polizeiliche Großeinsatz-Ankündigung des Innenministeriums (21.11.).
- **Keine Prognose:** keine Besucherzahl, keine Einsatzstärke für Silvester, keine „Wiederholung“ von Halloween; die 2.900 Kräfte vom 20.11. nicht übertragen.
- **Bilanz 2025/26** nur mit Jahresangabe und „vorläufig“; Festnahmen ≠ Feuerwerksverstöße, Festnahme ≠ Verurteilung.
- **Karte = schematisch nach der Beschreibung der Stadt** (amtliche Kartenanlagen nicht abrufbar, siehe unten); keine Freigabe-Flächen, kein „außerhalb erlaubt“.
- Halloween-Rückblick kurz, ohne Tatabläufe, ohne Gen-Z-Bezug, ohne Gewaltbilder; Sicherheitsmaßnahmen nur allgemein (keine Positionen/Routen).

## Quellen (Abruf 01.12.2026, bis 12:30 Uhr)

| Kürzel | Quelle | URL | Veröffentlicht / Stand |
|---|---|---|---|
| STADT-PM | Stadt Frankfurt am Main, Pressemitteilung „Sicherer Jahreswechsel in Frankfurt“ – Wortlaut über frankfurt-live.com (Kürzel „(ffm)“ = städtische Pressestelle) | https://www.frankfurt-live.com/sicherer-jahreswechsel-in-frankfurt (Original: https://frankfurt.de/de-de/aktuelle-meldung/meldungen/sicherer-jahreswechsel-in-frankfurt/ – HTTP 403) | PM 29.09.2026; frankfurt-live 30.09.2026 |
| DPA | dpa/lhe „Kein Feuerwerk auf Zeil - Verbotszone am Main ausgeweitet“ (über WNOZ) | https://www.wnoz.de/nachrichten/baden-wuerttemberg-und-hessen/kein-feuerwerk-auf-zeil-verbotszone-am-main-ausgeweitet-1120523.html | 29.09.2026, 14:30 Uhr |
| TO-2026 | t-online Frankfurt „Frankfurt weitet Verbot von Silvester-Böllern deutlich aus – alle Bezirke“ | https://frankfurt.t-online.de/region/frankfurt-am-main/id_101457934/frankfurt-weitet-verbot-von-silvester-boellern-deutlich-aus-alle-bezirke.html | 29.09.2026, 14:24 Uhr |
| TO-2025 | t-online Frankfurt „Frankfurt an Silvester: Böllerverbote und Sicherheitsmaßnahmen“ (Vorjahr) | https://frankfurt.t-online.de/region/frankfurt-am-main/id_101044540/frankfurt-an-silvester-boellerverbote-und-sicherheitsmassnahmen.html | 15.12.2025, aktualisiert 21.12.2025 |
| POL-BILANZ | Polizeipräsidium Frankfurt am Main, „Vorläufige Bilanz der Frankfurter Polizei zum Jahreswechsel“ (POL-F: 260101 - 0001) | https://www.presseportal.de/blaulicht/pm/4970/6188573 | 01.01.2026, 14:04 Uhr |
| IM-2111 | Hessisches Innenministerium, „Polizei zieht Bilanz der Versammlungen am 20. November“ | https://innen.hessen.de/presse/polizei-zieht-bilanz-der-versammlungen-am-20-november | 21.11.2026, 10:00 Uhr (geändert 23.11.) |
| HR-181 | hr/dpa über den Innenausschuss (181 verletzte Polizisten) – Beleg aus #03 | https://www.hessenschau.de/politik/nach-gen-z-krawallen-poseck-verteidigt-aussagen-zu-migrationshintergrund--v2,poseck-innenausschuss-100.html | 10./11.11.2026 |
| ZDF-17/5 | ZDFheute (17 beschädigte Läden, 5 davon geplündert) – Beleg aus Folge 2 | siehe `references/frankfurt-2026-10-31-geschaefte/sources.md` | 01.11.2026 |
| HS-99 | hessenschau (Polizeipräsident: 99 Tatverdächtige ermittelt) – Beleg aus #13 | https://www.hessenschau.de/panorama/nach-krawallen-in-frankfurt-polizei-erhoeht-praesenz-auf-zeil-v2,intensive-kontrollen-frankurt-100.html | 18.11.2026 |
| POL-F | Polizeipräsidium Frankfurt, Pressemitteilungen (Presseportal) | https://www.presseportal.de/blaulicht/nr/4970 | Abruf 01.12.2026 – keine neue Meldung zu Silvester 2026/27 |
| OSM | OpenStreetMap-Karte `src/data/maps/frankfurt-altstadt-oepnv.json` (Zeil, Mainufer, Brücken) | https://www.openstreetmap.org/ | Abruf 19.11.2026; ODbL 1.0 – © OpenStreetMap-Mitwirkende |

## Nicht abrufbar / nicht selbst prüfbar (ehrlich dokumentiert)

- **frankfurt.de** (Pressemitteilung, Informationsseite „Silvester in Frankfurt“, PDF der Allgemeinverfügung, Amtsblatt) – HTTP 403 (Bot-Schutz),
  **nicht umgangen**. Damit konnten **nicht selbst geprüft** werden:
  - das im Auftrag genannte **Datum der Verfügung (17.09.2026)** → im Video nur die belegte Veröffentlichung **29.09.2026** („seit September“);
  - der **Wortlaut von Abschnitt II** („Alte Brücke bis Friedensbrücke“ laut Auftrag) und die **Kartenanlagen 1 und 2** → der im Auftrag beschriebene
    **Widerspruch Holbeinsteg ↔ Friedensbrücke ist nicht auflösbar**. Alle abrufbaren Fassungen (Pressemitteilung, dpa, t-online) nennen übereinstimmend
    „beidseitig vom Holbeinsteg bis zur Alten Brücke“. Die Friedensbrücke liegt westlich des Holbeinstegs – falls die Verfügung bis dorthin reicht, wäre die
    Zone größer. Im Video deshalb: Fläche **schematisch nach Beschreibung der Stadt**, Hinweis „maßgeblich: amtliche Karten der Stadt“, keine Grenzlinie
    westlich des Holbeinstegs, keine Flächenangabe;
  - die **Androhung der Wegnahme** und **Bußgeldhöhen** aus der Verfügung → nicht im Video (nur „Verstöße konsequent und verhältnismäßig ahnden“ laut Stadt).
- **Erste Verordnung zum Sprengstoffgesetz** (gesetze-im-internet.de: Verbindungsabbruch) → allgemeine Verbote nur als Hinweis „laut Stadt“ im Bild,
  ohne Meterangabe.

## Verlauf / Chronologie (Zeitleiste im Video)

| Datum | Ereignis | Beleg |
|---|---|---|
| 29.09.2026 | Ausweitung der Verbotszonen veröffentlicht (Pressemitteilung, Amtsblatt Nr. 40) | STADT-PM, DPA, TO-2026 |
| 31.10.2026 | Halloween-Ausschreitungen | HR-181, ZDF-17/5 |
| 20.11.2026 | Versammlungen, Großeinsatz (2.900 Kräfte – nur dieser Tag) | IM-2111 |
| 21.11.2026 | Innenminister: „an Silvester wieder einen Großeinsatz“ | IM-2111 |
| 31.12.2026 | Jahreswechsel, Verbot 20:00 – 06:00 Uhr | STADT-PM |

## Vorher – nachher (Verbotszonen)

| | 2025/26 | 2026/27 |
|---|---|---|
| Zeil + Hauptwache + Konstablerwache | 31.12., 20 Uhr – 1.1., 6 Uhr (TO-2025; POL-BILANZ „im Bereich der Zeil“) | unverändert „wie in den Vorjahren“, 20 – 6 Uhr (TO-2026, STADT-PM) |
| Main | nur **Eiserner Steg**, 20 – **3 Uhr** (TO-2025; POL-BILANZ „am Eisernen Steg“) | **beide Ufer Holbeinsteg – Alte Brücke**, inkl. Holbeinsteg, Untermainbrücke, Eiserner Steg, Alte Brücke, Mainkai/Untermainkai/Schaumainkai im Bereich, **20 – 6 Uhr** (STADT-PM, DPA) |
| Verboten | Abbrennen von Feuerwerk | **Verwenden und offenes Bereithalten** von Kategorie **F2** (STADT-PM) |

## Satz für Satz (Ton → Beleg)

| ID | Ton | Beleg |
|---|---|---|
| e1 | „Silvester kommt genau zwei Monate nach den Halloween-Ausschreitungen – und Frankfurt weitet seine Feuerwerksverbotszonen aus.“ | 31.10. → 31.12. (Kalender); STADT-PM („deutlich ausgeweitet“) |
| h1 | „An Halloween wurden laut Innenminister 181 Polizisten verletzt, Geschäfte beschädigt, einige geplündert.“ | HR-181; ZDF-17/5 (17 beschädigt, 5 davon geplündert) |
| h2 | „Die Polizei ermittelte fast hundert Tatverdächtige.“ | HS-99 (99, Stand 18.11.; im Bild „99 · Stand 18.11.“, Tatverdächtige ≠ Täter) |
| b1 | „Schon letztes Silvester waren laut Polizei über 700 Kräfte im Einsatz.“ | POL-BILANZ („über 700 Polizeibeamtinnen und -beamte … im gesamten Stadtgebiet“) |
| b2 | „Vorläufige Bilanz: rund 700 Kontrollen, 200 Platzverweise, 73 Festnahmen.“ | POL-BILANZ („ca. 700 … ca. 200 … nach derzeitigem Stand 73“) |
| v1 | „Die neuen Zonen stehen allerdings schon seit September fest – also vor Halloween.“ | STADT-PM / DPA / TO-2026 vom 29.09.2026 |
| v2 | „Grund laut Stadt: große Menschenmengen und Angriffe mit Pyrotechnik auf Einsatzkräfte.“ | STADT-PM („großen Menschenansammlungen“, „gezielten Übergriffen mit Pyrotechnik auf Einsatzkräfte“) |
| v3 | „Neu ist das Mainufer: beidseitig vom Holbeinsteg bis zur Alten Brücke, samt Eisernem Steg und Untermainbrücke.“ | STADT-PM, DPA, TO-2026 |
| v4 | „Dazu wie bisher Zeil, Hauptwache und Konstablerwache.“ | TO-2026 („wie in den Vorjahren“), STADT-PM |
| v5 | „Von 20 bis 6 Uhr ist dort Feuerwerk der Kategorie F2 verboten – auch offen bereithalten.“ | STADT-PM (31.12., 20 Uhr – 1.1., 6 Uhr; Verwenden + offenes Bereithalten, F2) |
| m1 | „Die Polizei will verstärkt kontrollieren, das Innenministerium kündigt erneut einen Großeinsatz an.“ | STADT-PM („Landes- und Stadtpolizei … verstärkt kontrollieren“); IM-2111 („an Silvester wieder einen Großeinsatz“) |
| m2 | „Wegen Sperrungen am Main rät die Stadt zu Bus und Bahn.“ | STADT-PM (Verkehrssperrungen nördlich und südlich des Mains, öffentliche Verkehrsmittel) |
| a1 | „Wie voll es wird und wie die Nacht verläuft, bleibt abzuwarten.“ | keine Besucherprognose, keine Einsatzstärke veröffentlicht (POL-F, IM, Medien geprüft) |
| cta | „Findet ihr die erweiterten Verbotszonen sinnvoll? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!“ | Outro (sachliche Kommentarfrage) |

## Bewusst NICHT verwendet

- **„Wegen Halloween verbietet Frankfurt Feuerwerk“** o. Ä. – falsch: Veröffentlichung am 29.09.2026.
- **Datum 17.09.2026** – im Auftrag genannt, Verfügung nicht abrufbar → nicht selbst geprüft.
- **Friedensbrücke als Westgrenze** – nur laut Auftrag (Wortlaut Abschnitt II), nicht prüfbar; alle zugänglichen amtlichen/medialen Fassungen: Holbeinsteg.
- **Bußgeld „bis zu 1.000 Euro“ und Wegnahme** – Verfügung nicht abrufbar; keine automatische Geldbuße behaupten.
- **2.900 Kräfte** (20.11.) – nicht auf Silvester übertragen; **keine Einsatzstärke für Silvester 2026/27** veröffentlicht.
- **Besucherprognosen, Gefahrenstufen, „Halloween 2.0“** – nicht belegt.
- **„200 Meter“** um Kirchen/Krankenhäuser – nur Angabe der Stadt, Verordnungstext nicht abrufbar → im Bild ohne Meterangabe.
- **Herkunft/Alter der Halloween-Tatverdächtigen, Taschenverbot 2025 am Eisernen Steg, Videoschutz/Drohnen 2025** – nicht Thema bzw. nur Vorjahr;
  für 2026/27 nicht bestätigt.
- **Einzelheiten der Silvesternacht 2025/26** (beschossener Rettungswagen, Brände) – nur Kontext in den Quellen, keine Gewaltbilder.
- **Gen-Z-Bezug** – kein Zusammenhang mit Silvester belegt.
