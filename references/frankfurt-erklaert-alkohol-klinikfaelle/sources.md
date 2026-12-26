# Quellen – #29 „Weniger Alkohol, aber mehr Krankenhausfälle?“ (FrankfurtRedNews)

- **Komposition:** `FrankfurtErklaertAlkoholKlinik` · Ordner `src/videos/frankfurt-erklaert-alkohol-klinikfaelle/`
- **Produziert:** Dienstag, 08.12.2026
- **Recherchestand:** 08.12.2026, 13:20 Uhr (MEZ). Alle Abrufe am 08.12.2026 zwischen 13:18 und 13:25 Uhr MEZ (Container-Zeit UTC + 1).
- **Nachkontrolle vor der Vertonung:** siehe Abschnitt „Nachkontrolle“ unten.
- **Bezugsjahr der Zahlen:** 2025. Veröffentlicht von der DAK-Gesundheit am 07.12.2026. dpa berichtete schon am 06.12.2026, 05:00 Uhr, über die Bundeszahlen; die DAK-Seiten nennen „Aktualisiert am 06.12.2026“.
- **Zentrale Daten:** `src/videos/frankfurt-erklaert-alkohol-klinikfaelle/data/fakten.ts`. Alle Prozentwerte werden dort aus den absoluten Zahlen berechnet; `tests/erklaert-alkohol-klinik.test.ts` prüft 10,8 · 17,7 · 5,7 · 7,4 · 3,4 · 7,5 · 71,9 · 84,8.

## Quellenrangfolge (Auftrag) und was davon abrufbar war

| Rang | Quelle | Ergebnis |
|---|---|---|
| 1 | Statistisches Bundesamt (Destatis) | Keine eigene Pressemitteilung zu 2025 gefunden (Suche 08.12.). Methodik aus Destatis „Zahl der Woche“ Nr. 09 vom 25.02.2025 und PM N060 vom 10.11.2023 belegt. |
| 2 | Hessisches Statistisches Landesamt (HSL) | statistik.hessen.de abrufbar. Die veröffentlichten Tabellen „vollstationär behandelte Patientinnen und Patienten … nach Hauptdiagnosegruppen 2000–2025“ (`aiv9_j2025_patienten_krankenhaus_tabelle_1–3.xlsx`) enthalten **keine Einzeldiagnose F10.0 nach Alter** → Originaldaten für 10–19 Jahre nicht öffentlich gefunden. Werte deshalb über die DAK, die sich auf das HSL beruft. |
| 3 | DAK-Gesundheit | Pressemitteilungen Hessen 2022–2025 und Bund 2025 abrufbar (HTML + PDF). |
| 4 | Stadt Frankfurt / Drogenreferat | frankfurt.de liefert seit #21 HTTP 403 (Bot-Schutz) → **nicht abgerufen, nicht umgangen**. Hilfeverzeichnis und MoSyD-Seite der Stadt deshalb nicht geprüft. |
| 5 | MoSyD | Nur zur Abgrenzung; Angaben wie in #28 (`references/frankfurt-erklaert-mosyd-jugend/sources.md`). |
| 6 | Präventionsträger | HaLT-Seite des JJ e.V. abrufbar. HLS-Seite „HaLT in Hessen“: **HTTP 403 → nicht umgangen, nicht verwendet**. |
| 7 | Presse | dpa (über Abendzeitung München, Stuttgarter Zeitung) 06.12.2026, nur zur Bestätigung der Bundeszahlen. FFH und tagesschau (Auftrag, 06.12.) gehören zu den gesperrten Seiten → **nicht abgerufen**. Einen hessenschau-Bericht zu den Hessen-Zahlen 2025 fanden wir nicht. |

## Belege

### DAK-HE25 – DAK-Gesundheit Hessen, 07.12.2026 (Hauptquelle)
- URL: https://www.dak.de/presse/landesthemen/hessen/kinder-und-jugendgesundheit/hessen-wieder-mehr-jugendliche-rauschtrinker-_237976
- PDF: https://caas.content.dak.de/caas/v1/media/237974/data/4baad8fda3d7ea0f86152f076656941e/261207-download-pm-komasaufzahlen.pdf (Text identisch)
- Datiert „Frankfurt, 07. Dezember 2026“, Seite „Aktualisiert am 06.12.2026“; abgerufen 08.12.2026, 13:18 Uhr.
- Fußnote: „aus deutschen Krankenhäusern entlassene vollstationäre 10- bis unter 20-jährige Patienten mit Wohnort Hessen, Quelle: Statistisches Landesamt Hessen“.
- Wörtlich verwendet bzw. geprüft:
  - Überschrift: „Hessen: Wieder mehr jugendliche Rauschtrinker“ (nicht übernommen, siehe unten).
  - „gab es im Jahr 2025 insgesamt 586 jugendliche Rauschtrinker – knapp elf Prozent mehr als im Vorjahr (529 Rauschtrinker)“.
  - „Nachdem die Anzahl der Betroffenen drei Jahre in Folge gesunken war …“ (2022, 2023, 2024 jeweils unter dem Vorjahr).
  - „Den größten Anstieg mit rund 18 Prozent gab es bei Jungen im Alter von 15 bis 19 Jahren.“
  - 302 Jungen (+43, +16,6 %) und 284 Mädchen (+14, +5,2 %).
  - 15–19: 497 (Vorjahr 444), davon 273 Jungen (232) und 224 Mädchen (212) → „knapp 18 Prozent bei den Jungen und … knapp sechs Prozent bei den Mädchen“.
  - 10–14: 89 (Vorjahr 85), davon 29 Jungen (27) und 60 Mädchen (58).
  - Kampagne „bunt statt blau – Kunst gegen Komasaufen“ wird 2027 fortgesetzt; Schirmherrin in Hessen: Gesundheitsministerin Diana Stolz; Schülerinnen und Schüler von 12 bis 17 Jahren; „bringen das wichtige Thema in den Schulalltag“ (Zitat Landeschefin).

### DAK-BUND25 – DAK-Gesundheit Bund, 07.12.2026
- URL: https://www.dak.de/presse/bundesthemen/kinder-jugendgesundheit/trendwende-beim-rauschtrinken-zahl-jugendlicher-klinikpatienten-steigt-um-7-5-prozent_237868
- PDF: https://caas.content.dak.de/caas/v1/media/237864/data/c734c4fb684f2b992743afc8f39808f8/261207-download-pm-rauschtrinken.pdf
- Datiert „Hamburg, 7. Dezember 2026“; abgerufen 08.12.2026, 13:18 Uhr. Fußnote: „… vollstationäre 10- bis unter 20-jährige Patientinnen und Patienten, Quelle: Statistisches Bundesamt“.
- 2025: 9.438 (2024: 8.781), +7,5 %. 10 bis unter 15: 1.553 (1.419), +9,4 %. 15 bis unter 20: 7.885 (7.362), „rund sieben Prozent“ (eigene Rechnung 7,1 %).
- Bestätigt durch dpa, 06.12.2026, 05:00 Uhr (Abendzeitung München, abgerufen 13:20 Uhr; Stuttgarter Zeitung, abgerufen 13:20 Uhr).

### DAK-HE24 – DAK-Gesundheit Hessen, 15.12.2025
- URL: https://www.dak.de/presse/landesthemen/hessen/kinder-und-jugendgesundheit/hessen-weniger-jugendliche-aufgrund-von-alkoholmissbrauch-im-krankenhaus-_154158 (abgerufen 13:19 Uhr)
- 2024: 529 (2023: 552), rund −4 %. 259 Jungen, 270 Mädchen. 15 bis unter 20: 444 (232 Jungen, 212 Mädchen). 10 bis unter 15: 85 (27 Jungen, 58 Mädchen).
- → Die Vorjahreswerte 2024 in DAK-HE25 stimmen mit dieser Mitteilung überein.
- Fußnote ohne das Wort „vollstationär“, sonst gleich (Wohnort Hessen, Statistisches Landesamt).

### DAK-HE23 – DAK-Gesundheit Hessen, 18.11.2024
- URL: https://www.dak.de/presse/landesthemen/hessen/kinder-und-jugendgesundheit/weniger-jugendlich-rauschtrinker-in-hessen_85718 (abgerufen 13:19 Uhr)
- 2023: 552, „17 Prozent weniger als im Vorjahr“. 296 Jungen, 256 Mädchen.
- Quellenangabe hier: „Statistisches Bundesamt, Stand 13.11.2024 auf www.gbe-bund.de abgerufen“.

### DAK-HE22 – DAK-Gesundheit Hessen, 01.12.2023
- URL: https://www.dak.de/presse/landesthemen/hessen/kinder-und-jugendgesundheit/weniger-jugendliche-rauschtrinker-in-hessen_54570 (abgerufen 13:19 Uhr)
- 2022: 668, „rund neun Prozent weniger als im Vorjahr“. 344 Jungen, 324 Mädchen. Fußnote wie DAK-HE25 (vollstationär, Wohnort Hessen, HSL).

### Vergleichbarkeit 2022–2025
- Alle vier Werte: Wohnort Hessen, 10 bis unter 20 Jahre, Krankenhausstatistik. Quellenangaben schwanken leicht (2023: Destatis/GBE statt HSL; 2024 ohne „vollstationär“).
- Die DAK selbst vergleicht die Jahre („drei Jahre in Folge gesunken“). Wir zeigen die Reihe deshalb als HISTORISCHER VERGLEICH laut DAK, ohne eigene Trendlinie über 2025 hinaus.
- Die Diagnose nennt die DAK nicht ausdrücklich. Destatis legt solchen Auswertungen „F10.0 – Psychische und Verhaltensstörungen durch Alkohol – Akute Intoxikation (akuter Rausch)“ zugrunde (DESTATIS-ZdW). Im Video steht deshalb „wegen Alkoholvergiftung“; der Code steht nur hier.

### DESTATIS-ZdW – Methodik
- https://www.destatis.de/DE/Presse/Pressemitteilungen/Zahl-der-Woche/2025/PD25_09_p002.html (abgerufen 13:20 Uhr)
- https://www.destatis.de/DE/Presse/Pressemitteilungen/2023/11/PD23_N060_23.html (abgerufen 13:20 Uhr)
- „Hierbei handelt es sich jeweils um die Zahl der Behandlungsfälle. Mehrfachzählungen einer Person sind möglich, falls die Patientin oder der Patient in einem Jahr aufgrund der gleichen Hauptdiagnose mehrfach stationär behandelt wurde.“
- → Im Video: „Behandlungsfälle“/„Krankenhausfälle“, nie „586 Jugendliche“. Die DAK schreibt „Betroffene“/„Rauschtrinker“. Das übernehmen wir bewusst nicht.

### HALT – Hart am Limit, Frankfurt
- https://jbsmerian.jj-ev.de/fuer-junge-menschen/hart-am-limit-halt (JJ e.V. · Jugendberatung und Suchthilfe Am Merianplatz; abgerufen 13:19 Uhr)
- Angebot für Kinder, Jugendliche und junge Erwachsene, „etwa nach einer Alkoholvergiftung mit stationärer Aufnahme“; „Ebenso können Eltern … das Angebot in Anspruch nehmen“.
- „Zentrales Element … ist das sogenannte Brückengespräch, das zeitnah nach einem riskanten Ereignis oder einer Klinikaufnahme stattfindet. … Ergänzend kann ein Elterngespräch erfolgen.“
- „Seit 2012 ist ein Bereitschaftsdienst etabliert, der Jugendliche und ihre Familien direkt in den am Projekt beteiligten Kliniken aufsucht.“
- „… im Anschluss an das HaLT-Projekt über einen längeren Zeitraum begleitet und bei Bedarf in weiterführende Hilfen angebunden werden.“
- Im Video als BESTEHENDES UNTERSTÜTZUNGSANGEBOT, nicht als neu. Keine Wirksamkeitszahlen, keine Namen von Mitarbeitenden, keine Adresse im Bild. Ort nur „Am Merianplatz · Nordend“.
  Die Kontaktadresse liegt im Frankfurter Nordend; sie wird nicht gezeigt.

### MoSyD (Abgrenzung)
- Wie #28: 1.144 ausgewertete Schülerinnen und Schüler, 15–18 Jahre, 16 Schulen, Oktober 2025 – März 2026, Selbstauskunft, vorgestellt 03.12.2026 (hessenschau/dpa, Radio Frankfurt).
- In #29 nur als Methodenkarte. Keine Wiederholung der Konsumwerte (4 %/28 %, Cannabis, E-Produkte, Mediennutzung).

## Rechnungen (eigene, aus den absoluten Zahlen)

| Kennzahl | Rechnung | Ergebnis | Im Video |
|---|---|---|---|
| Hessen 2024 → 2025 | (586 − 529) / 529 | +10,775 % → **+10,8 %** | „knapp elf Prozent“ (Ton, wie DAK), +10,8 % (Bild) |
| Hessen 2022 → 2025 | (586 − 668) / 668 | −82, −12,3 % | „noch weniger als 2022“ |
| Jungen 15–19 | (273 − 232) / 232 | +17,67 % → **+17,7 %** | „knapp 18 Prozent“ (Ton), +17,7 % (Bild) |
| Mädchen 15–19 | (224 − 212) / 212 | +5,66 % → **+5,7 %** | Bild |
| Jungen 10–14 | (29 − 27) / 27 | +7,41 % → **+7,4 %** | Bild (Tabelle) |
| Mädchen 10–14 | (60 − 58) / 58 | +3,45 % → **+3,4 %** | Bild (Tabelle) |
| Anteil Jungen 15–19 am Zuwachs | 41 / 57 | **71,9 %** | „41 VON 57“ (Bild, EIGENE RECHNUNG) |
| Anteil 15–19 an allen Fällen | 497 / 586 | **84,8 %** der Fälle | nur hier (nicht im Video) |
| Deutschland | (9.438 − 8.781) / 8.781 | +7,48 % → **+7,5 %** | Ton und Bild |
| Abstand Hessen ↔ Deutschland | 10,8 − 7,5 | 3,3 Prozentpunkte | nur „stärker“ (Ton), kein Ranking |

## Nachkontrolle
- 08.12.2026, 13:20 Uhr: DAK-Seiten unverändert (Stand „Aktualisiert am 06.12.2026“), keine Korrekturmeldung, keine eigene Destatis- oder HSL-Pressemitteilung zu den Werten.
- 08.12.2026, ca. 14:03 Uhr MEZ (während des finalen Renders, Lauf #145): DAK-HE25 und DAK-BUND25 erneut abgerufen (HTTP 200). Weiterhin „Aktualisiert am 06.12.2026“, keine Korrektur, alle Zahlen identisch: Hessen 586 / 529, Gruppen 29 · 60 · 273 · 224 (Vorjahr 27 · 58 · 232 · 212), Bund 9.438 / 8.781, 1.553 / 1.419 und 7.885 / 7.362. Die Bundes-Altersgruppen heißen dort „10 bis unter 15“ und „15 bis unter 20“; das entspricht 10–14 bzw. 15–19 Jahren.

## Bewusst NICHT verwendet
- **„586 jugendliche Rauschtrinker“, „Betroffene“, „586 Jugendliche“** (DAK-Formulierung) → Krankenhausstatistik zählt Behandlungsfälle (Mehrfachzählung möglich).
- **DAK-Überschrift „Wieder mehr jugendliche Rauschtrinker“, „Komasaufen“, „Trendwende … Warnsignal“** → zugespitzt; keine dramatischen Titel.
- **„Besonders betroffen ist die Gruppe der 10- bis 15-Jährigen“** (DAK Bund) und „mehr als doppelt so viele Mädchen wie Jungen“ (DAK Hessen) als Bewertung → absolute Fallzahlen sind keine Risikoraten (keine Bevölkerungszahlen je Gruppe). Wir zeigen nur die Zahlen 60 | 29.
- **Frankfurter Fallzahlen** → nicht veröffentlicht gefunden. Keine Hochrechnung aus Hessen-Werten.
- **Ursachen** (soziale Medien, Wochenenden, Corona-Nachholeffekte usw.) → von keiner Quelle belegt. Die DAK nennt keine Ursache. dpa/echo24 (Baden-Württemberg) schreiben, eine belastbare Erklärung gebe es bislang nicht. Deshalb im Video: „Die Ursachen des Anstiegs bleiben offen.“
- **Ranking der Bundesländer** → nicht Gegenstand der Quellen, nicht gezeigt.
- **Preisgeld (rund 12.000 Euro), Einsendeschluss 31.03.2027, Hashtags** → keine Werbung, kein Teilnahmeaufruf.
- **Originalplakate der Kampagne, DAK-Logo, Pressefoto (istockphoto/Getty)** → Rechte/Marken; nur neutrale Wortmarke.
- **Name der HaLT-Ansprechpartnerin, Telefonnummer, Adresse** → keine Namen von Privatpersonen; Kontakt gehört nicht ins Video.
- **HLS „HaLT in Hessen“** (https://www.hls-online.org/…/halt-in-hessen/) → HTTP 403, nicht umgangen. Altersgruppen könnten abweichen.
- **frankfurt.de** (MoSyD-Pressemitteilung, Hilfeverzeichnis) → HTTP 403 seit #21, nicht erneut versucht.
- **FFH 06.12., tagesschau 06.12.** (Auftrag) → gesperrte Seiten, nicht abgerufen.
- **Zahlen pro 100.000 Einwohner** (Destatis 2023: 196,5 bei 15–19) → anderes Jahr, nicht für Hessen 2025.
- **Bundesweite Geschlechterzahlen 2025** (4.805 Jungen, 4.633 Mädchen) → für die Folge nicht nötig; nur Gesamt- und Altersgruppen.
- **Bezüge zu Gen Z regelt, Halloween, Demonstrationen** → kein Zusammenhang.
