# Quellen – #22 „Gen Z regelt: Nur noch 34 statt 73 Städte?“ (FrankfurtRedNews · Frankfurt erklärt)

Produziert Montag, 30.11.2026. **Recherchestand: 30.11.2026, 15:20 Uhr** (MEZ; Abrufe 14:59–15:20 Uhr). Stand im Bild: `content.ts → STAND`.
**Nachkontrolle vor dem Render: 30.11.2026, 15:43 Uhr – ohne Änderung** (Titel „Protest am 12.12. in 34 Städten“, `script.js?v=181` mit 34 Einträgen,
„Bisher 206.567 Zusagen“, Telegram letzter Beitrag Nr. 29 vom 26.11., Presseportal „3 Statements · Stand: 15.11.2026“, Polizei-Presseportal bis Nr. 1486 ohne Meldung zum 12.12.).
Zahlen im Ton und im Bild kommen aus EINER Datei: `src/videos/frankfurt-erklaert-34-statt-73/data/staedte.ts` (Test `tests/erklaert-34-staedte.test.ts`).

## Grundsätze dieser Folge

- **Eine geänderte Städtezahl auf einer Website ist kein Beleg für Absagen.** Im Video nie „abgesagt“, „gestrichen“, „zerfällt“, „Spaltung“,
  keine roten Kreuze; die 39 nicht mehr aufgeführten Städte erscheinen als graue, leere Ringe mit der Beschriftung „nicht mehr aufgeführt“.
- Die Website der Initiative ist Primärquelle für ihre **eigenen Ankündigungen**, keine unabhängige Bestätigung von Teilnehmerzahlen.
- Kategorien im Bild: **LAUT WEBSITE** (Veranstalterangabe, mit Abrufdatum) · **EIGENER ABRUF** / **EIGENE RECHNUNG** · **OFFEN** (bernsteinfarbenes „?“) ·
  BEHÖRDE nur mit Quelle (diesmal keine gefunden → nicht verwendet).
- Keine Mobilisierung: keine Links, QR-Codes, Ticket-Knöpfe, kein Countdown; Treffpunkt/Uhrzeit der Frankfurter Gruppe werden **nicht** eingeblendet.
- Keine realen Personen (auch keine Namen von Sprecherinnen/Organisatoren), keine Ausschreitungsbilder vom 31.10./20.11.

## Verlauf der Städtezahl auf der Website (alles eigene Abrufe)

| Abruf | Angabe der Website | Beleg im Repository |
|---|---|---|
| 04.11.2026 | „Freitag, 20. November 2026 ab 14 Uhr in **34** Städten“, „In 5 von 34 Städten organisieren wir den Protest selbst“ (Berlin, Frankfurt, Hamburg, München, Köln); Liste der 34 im Quelltext | `references/frankfurt-2026-11-04-naechste-demo/sources.md`, Liste `src/videos/frankfurt-2026-11-04-naechste-demo/data/termine.json → staedte` |
| 16.11.2026 | „Freitag, 20. November 2026 · ab 14 Uhr in **39** Städten“ | `references/frankfurt-erklaert-13-demonstranten-2026-11-14/sources.md` ([genz], Abruf 16.11.) |
| 19.11.2026, 13:47 | Seitentitel „Protest am 20.11. in **73** Städten“, Liste mit 73 Städten + Kartenkoordinaten | `src/videos/frankfurt-erklaert-20nov-bundesweit/data/staedte.json` |
| 22.11.2026, 17:54 | 12.12. angekündigt, **73** Städte, namensgleich mit der Liste vom 19.11. | `references/frankfurt-erklaert-12dez-ausblick/sources.md`; Zählerdaten `…/zusagen-zaehler-2026-11-22-1754.json` (73 Stadt-Kennungen in `views`) |
| 25.11.2026, 16:40 | Zählerdaten mit denselben **73** Stadt-Kennungen; Frankfurt „Standort folgt“ | `references/frankfurt-erklaert-genz-planungstreffen/zusagen-zaehler-2026-11-25-1640.json`, `website-2026-11-25-1640.txt` |
| **26.11.2026, 14:40** | „Samstag, 12. Dezember 2026 · in **73** Städten“; Zählerdaten mit denselben 73 Kennungen | `references/frankfurt-erklaert-gratis-nahverkehr/sources.md` (GZ), `zusagen-zaehler-2026-11-26-1440.json` |
| **30.11.2026, 14:59** | Titel „Protest am 12.12. in **34** Städten“, „34 Städte“, FAQ „In 34 Städten“, Förderpool „in allen 34 Städten“; Liste mit 34 Einträgen (4 + 30) | `references/frankfurt-erklaert-34-statt-73/website-2026-11-30-1459.txt`, `src/videos/frankfurt-erklaert-34-statt-73/data/website-2026-11-30.ts` |

**Ergebnis (eigener Abgleich, im Test geprüft):**
- 73 − 34 = **39** weniger aufgeführte Städte; 39 ÷ 73 = 53,42 % → **−53,4 %** (eigene Rechnung, nur zur veröffentlichten Städtezahl).
- Alle 34 Städte vom 30.11. standen schon auf der 73er-Liste; **keine neue Stadt** kam hinzu.
- Die 34 Städte vom 30.11. sind **genau dieselben 34 wie am 04.11.** (Namensabgleich mit `termine.json`). Die 39 fehlenden Städte kamen alle erst
  nach dem 04.11. auf die Liste.
- Die vollständige 73er-Liste ist damit zuverlässig rekonstruiert (Liste 19.11. mit Koordinaten; am 22., 25. und 26.11. dieselben 73 Kennungen in
  den Zählerdaten der Website; Titel/Text am 26.11. „73 Städte“). Die Karte zeigt die 73 Punkte an den Koordinaten der Website.
- **Wann genau** die Liste geändert wurde, ist offen: zwischen 26.11., 16:35 Uhr (t-online: „73 Städten“) und 30.11., 14:59 Uhr. Das Webarchiv
  (archive.org) meldet als jüngsten Stand den 24.11.2026, 16:12 Uhr; web.archive.org selbst ist aus der Produktionsumgebung gesperrt („Blocked by egress
  policy“) → nicht ausgewertet.

## Quellen (Abruf 30.11.2026, 14:59–15:20 Uhr, sofern nicht anders angegeben)

| Kürzel | Quelle | URL | Veröffentlicht / Stand |
|---|---|---|---|
| GZ | Website „Gen Z regelt“ (Startseite, Städteliste, FAQ, Kartenlegende) | https://genz-regelt.de/ | Abruf 30.11.2026, 14:59 Uhr (Auszüge: `website-2026-11-30-1459.txt`) |
| GZ-JS | Seitencode `javascript/script.js?v=181` (Städteliste mit Koordinaten; Kommentar zur Zahl 206.567) | https://genz-regelt.de/javascript/script.js?v=181 | Abruf 30.11.2026, 14:59 Uhr |
| GZ-DS | Datenschutzerklärung (Zusage ohne Konto, Geräte-Kennung, Missbrauchsschutz) | https://genz-regelt.de/datenschutz.html | Abruf 30.11.2026, 15:01 Uhr |
| GZ-KARTEN | Weitere Karten-Reiter (`karten.json`: Schülis, Studis, Treffen, Chor, Aktion, „Demos, die wir unterstützen“) | https://genz-regelt.de/karten.json | Abruf 30.11.2026, 15:00 Uhr – alle Reiter leer |
| GZ-PRESSE | Presseportal der Initiative | https://genz-regelt.de/presse/ | Abruf 30.11.2026, 15:00 Uhr – „3 Statements · Stand: 15.11.2026“, keine Erklärung zur Städtezahl |
| GZ-API | Zähler-Schnittstelle `api/counts` | https://genz-regelt.de/api/counts | 30.11.: HTTP 403 (siehe „Nicht abrufbar“); letzter eigener Wert 26.11., 14:40 Uhr |
| GZ-26 | Eigener Abruf der Website am 26.11.2026, 14:40 Uhr (Folge #19) | – | „Samstag, 12. Dezember 2026 · in 73 Städten“ |
| TG | Öffentlicher Telegram-Kanal der Initiative, Beitrag 29 | https://t.me/s/genzregelt | 26.11.2026, 15:57 Uhr MEZ; Link-Vorschau „12. Dezember, 73 Städte.“ (`telegram-2026-11-30.txt`) |
| TO-K | t-online Köln: „"Gen Z regelt" kündigt weitere Demo in Köln im Dezember an“ | https://koeln.t-online.de/region/koeln/id_101548220/-gen-z-regelt-kuendigt-weitere-demo-in-koeln-im-dezember-an.html | 26.11.2026, 16:35 Uhr |
| TO-D | t-online Düsseldorf: „Düsseldorf: "Gen Z regelt" ruft erneut zu Protest auf – an diesem Datum“ | https://duesseldorf.t-online.de/region/duesseldorf/id_101548230/duesseldorf-gen-z-regelt-ruft-erneut-zu-protest-auf-an-diesem-datum.html | 26.11.2026, 16:33 Uhr |
| TS | tagesschau.de: „FAQ: Wie lief der "Gen Z regelt"-Protest? Wie geht es weiter?“ | https://www.tagesschau.de/inland/gesellschaft/demonstration-protest-genz-100.html | 01.11.2026, 15:46 Uhr |
| HALLE | Du bist Halle: „„Gen Z Regelt“ ruft in Halle zu Protesttagen auf – Großaktion am 12. Dezember angekündigt …“ | https://dubisthalle.de/gen-z-regelt-ruft-in-halle-zu-protesttagen-auf-grossaktion-am-12-dezember-angekuendigt-aktion-am-27-11-zum-black-friday/ | 25.11.2026 |
| POL-F | Polizeipräsidium Frankfurt am Main, Pressemitteilungen (Presseportal) | https://www.presseportal.de/blaulicht/nr/4970 | Abruf 30.11.2026, 15:05 Uhr – Meldungen 22.11.–30.11. (bis Nr. 1486), keine zum 12.12. |
| IM | Hessisches Innenministerium, Pressemitteilungen | https://innen.hessen.de/presse | Abruf 30.11.2026, 15:06 Uhr – keine Mitteilung zum 12.12. |
| POST | TikTok-Bildbeitrag einer Frankfurter Gruppe (Screenshots des Kanalbetreibers, Folge #18) | – (Account nicht zuordenbar) | vor dem 24.11.2026; Inhalt in `references/frankfurt-erklaert-genz-planungstreffen/sources.md` |
| NE | Natural Earth, Admin 1 – States, Provinces (10m, v5.1.2), Bundesländergrenzen | https://github.com/nvkelso/natural-earth-vector | gemeinfrei; Auszug `src/data/maps/deutschland-bundeslaender.json` |

## Je Abschnitt: Ausgangsstand (Auftrag) – geprüft – im Video

| Abschnitt | Auftrag | Geprüft (30.11.) | Im Video | Offen |
|---|---|---|---|---|
| 1 Einstieg | 26.11.: 73, 30.11.: 34 | bestätigt (GZ-26, TG, TO-K/TO-D; GZ) | Ton: „Am 26. November nannte die Initiative auf ihrer Website noch 73 Städte. Jetzt sind es nur noch 34.“ Bild: visualisierter Webseitenstand 26.11. → 30.11. | – |
| 2 Vergleich | 39 weniger, −53,4 %, Ursache unklar | bestätigt + **neu:** die 34 sind genau die Liste vom 04.11.; keine neue Stadt; Presseportal/Telegram ohne Erklärung; weitere Karten-Reiter leer | Ton: 39 weniger, mehr als die Hälfte der Liste; genau die 34 von Anfang November; „Warum, ist nicht öffentlich geklärt – und Absagen lassen sich daraus nicht ableiten.“ Bild: 73er-Karte → 34 (39 graue Ringe „nicht mehr aufgeführt“), Verlauf 04.11. 34 · 16.11. 39 · 19.11. 73 · 26.11. 73 · 30.11. 34 | Grund; genauer Zeitpunkt der Änderung; ob in den 39 Städten trotzdem etwas geplant ist (Beispiel Halle: örtliche Gruppe kündigte am 25.11. den 12.12. an – nur in den Quellen, nicht im Video) |
| 3 Organisation | 4 Städte orange, übrige weiß; nicht neu | bestätigt (GZ Legende + FAQ); **nicht neu:** TS 01.11. (vier Städte „hauptverantwortlich … getragen“), 04.11. „In 5 von 34 Städten“ (damals mit Hamburg), 19.11. dieselben 4 | Ton: vier Städte hauptverantwortlich, übrige laut Website Gruppen vor Ort, „diese Aufteilung gab es schon am 31. Oktober“. Bild: Karte mit 4 orangen + 30 weißen Punkten, Legende im Wortlaut | – |
| 4 Online-Zusagen | 206.567 im Überschriftentext, Live-Zähler lädt nicht; ≈ 210.000 frühere Proteste | **geklärt:** laut Seitencode „Zusagen aller bisherigen Runden zusammen“ (HTML-Wert, falls der Server nicht antwortet); Zähler „Zusagen bundesweit“ für den 12.12. separat; 30.11. nicht abrufbar (403), letzter eigener Wert 26.11., 14:40 Uhr: 1.680; Zusage ohne Konto, Geräte-Kennung, „Jedes Gerät zählt nur einmal“, Missbrauchsschutz; „keine Garantie“ | Ton: über 200.000 Zusagen „aus allen bisherigen Runden, nicht nur zum 12. Dezember“; ohne Konto, pro Gerät einmal; laut Initiative keine Garantie. Bild: 206.567 als WEBSEITENANGABE, 12.12.-Zähler „heute nicht abrufbar · 26.11., 14:40: 1.680 (eigener Abruf)“, ONLINE-ZUSAGE ≠ TEILNAHME | aktueller Stand des 12.12.-Zählers |
| 5 Frankfurt | Website: Standort/Uhrzeit folgt; lokale Gruppe: frühere Ankündigung (Gallusanlage, 14 Uhr), Treffen 24.11.; keine Behördeninfo | bestätigt (GZ: „Standort folgt“, „Samstag, 12.12., Uhrzeit folgt“; Frankfurt orange); lokale Gruppe: aktueller Stand **nicht überprüfbar** (Account im Screenshot nicht sichtbar, TikTok/Instagram ohne Anmeldung nicht durchsuchbar); Ergebnisse des Treffens nicht öffentlich; POL-F/IM: nichts zum 12.12.; frankfurt.de 403 | Ton: „Standort folgt, Uhrzeit folgt“; Gruppe hatte Treffpunkt und Uhrzeit schon genannt – ob das noch gilt, ist offen; „Eine öffentliche Bestätigung der Behörden fanden wir bisher nicht.“ Bild: Status-Dashboard (Bundesinitiative | Frankfurter Gruppe | Behörden) ohne Ort/Uhrzeit, Kalenderblatt 24.11. „Einladung“ | aktuelle Planung der Gruppe; Anmeldung/Auflagen |
| 6 Ausblick | 12.12. angekündigt, Zahl offen | bestätigt | Ton: „Der 12. Dezember bleibt angekündigt – wie viele Proteste es tatsächlich gibt, ist offen.“ Bild: Kalender SAMSTAG 12. DEZEMBER 2026, ✓ angekündigt, ✓ 34 Städte laut Website, ? Treffpunkte/Uhrzeiten, ? Teilnahme | – |

## Satz für Satz (Ton → Beleg)

| ID | Ton | Beleg |
|---|---|---|
| e1 | „Am 26. November nannte die Initiative auf ihrer Website noch 73 Städte.“ („Gen Z regelt“ nur im Bild: Whisper erkannte die gesprochene Form in vier Fassungen nicht – #110 „JNZ“, #111 „Chainz“, #112 „CNZ“, #113 „Jane Z.“) | GZ-26 (eigener Abruf 26.11., 14:40: „in 73 Städten“), TG (26.11., 15:57: „12. Dezember, 73 Städte.“), TO-K/TO-D (26.11., 16:33/16:35) |
| e2 | „Jetzt sind es nur noch 34.“ | GZ (30.11., 14:59: „34 Städte“, Titel, FAQ, Liste 34 Einträge) |
| v1 | „Das sind 39 Städte weniger – mehr als die Hälfte der Liste.“ | eigene Rechnung 73 − 34 = 39; 39/73 = 53,4 % |
| v2 | „Übrig sind genau die 34 Städte, die schon Anfang November gelistet waren.“ | Namensabgleich GZ 30.11. ↔ eigener Abruf 04.11. (`termine.json`), Test |
| v3 | „Warum, ist nicht öffentlich geklärt – und Absagen lassen sich daraus nicht ableiten.“ | GZ-PRESSE (Stand 15.11.), TG (letzter Beitrag 26.11.), GZ FAQ ohne Erklärung; keine Absage-Meldung gefunden; HALLE als Gegenbeispiel (nur Quelle) |
| o1 | „Hauptverantwortlich betreut die Initiative weiter vier Städte: Berlin, Frankfurt, München, Köln.“ | GZ („Unsere 4 Städte“, Legende „Orange“, FAQ) |
| o2 | „Die übrigen organisieren laut Website Gruppen vor Ort – diese Aufteilung gab es schon am 31. Oktober.“ | GZ FAQ („von anderen Gruppen vor Ort organisiert“); TS 01.11. (31.10.: vier Städte hauptverantwortlich, andere Organisationen in anderen Städten); eigener Abruf 04.11. („In 5 von 34 Städten …“) |
| z1 | „Die Seite nennt außerdem über 200.000 Zusagen – aus allen bisherigen Runden, nicht nur zum 12. Dezember.“ | GZ („Bisher 206.567 Zusagen auf der Website. Wie viele schaffen wir dieses Mal?“), GZ-JS-Kommentar „Zusagen aller bisherigen Runden zusammen“ |
| z2 | „Zugesagt wird ohne Konto, pro Gerät einmal – laut Initiative keine Garantie für echte Teilnahme.“ | GZ-DS („ohne Konto“, „Jedes Gerät zählt nur einmal“, „Kein Name, keine E-Mail-Adresse, keine Telefonnummer“); GZ Legende („keine Garantie, dass genau so viele Menschen vor Ort teilnehmen“) |
| f1 | „Und Frankfurt? Auf der bundesweiten Seite steht weiter: Standort folgt, Uhrzeit folgt.“ | GZ (Frankfurt am Main: „Standort folgt“, „Samstag, 12.12., Uhrzeit folgt“; so schon am 25./26.11.) |
| f2 | „Eine Frankfurter Gruppe hatte Treffpunkt und Uhrzeit schon genannt – ob das noch gilt, ist offen.“ | POST (#18: Treffpunkt + Uhrzeit für den 12.12. genannt); aktueller Stand nicht überprüfbar |
| f3 | „Eine öffentliche Bestätigung der Behörden fanden wir bisher nicht.“ | POL-F (keine PM zum 12.12.), IM (keine Mitteilung), Medienrecherche (keine Meldung zu Anmeldung/Auflagen in Frankfurt); frankfurt.de nicht abrufbar → bewusst „fanden wir nicht“, nicht „gibt es nicht“ |
| a1 | „Der 12. Dezember bleibt angekündigt – wie viele Proteste es tatsächlich gibt, ist offen.“ | GZ (Datum unverändert); keine Behördeninformation |
| cta | „Welche Infos fehlen euch noch zu den Planungen? Für mehr Nachrichten aus Frankfurt folgt FrankfurtRedNews!“ | Outro (sachliche Kommentarfrage, keine Teilnahmeaufforderung) |

## Nicht abrufbar (ehrlich dokumentiert)

- **Zähler `api/counts`** – 30.11., 14:59 Uhr HTTP 403; ein Testaufruf mit einem Browser ohne Bildschirm erhielt auch für die Startseite 403. Laut
  Datenschutzerklärung lehnt der Server Anfragen ab, „die erkennbar von Programmen statt von einem Browser kommen“ → **nicht umgangen**. Der Auftrag
  beschreibt denselben Zustand („Zahlen werden geladen“). Im Bild steht deshalb nur der letzte eigene Wert mit Datum.
- **frankfurt.de** (Stadtportal) – HTTP 403 (Bot-Schutz), nicht umgangen → Stadtveröffentlichungen nur über Medien geprüft (keine Meldung gefunden).
- **web.archive.org** – aus der Produktionsumgebung gesperrt; nur die Verfügbarkeitsabfrage (jüngster Stand 24.11.) war möglich.
- **Instagram/TikTok** der Frankfurter Gruppe – ohne Anmeldung nicht durchsuchbar; der ältere Profilstand aus dem Auftrag ist nicht selbst eingesehen.

## Bewusst NICHT verwendet

- **„39 Demos abgesagt“, „gestrichen“, „Initiative zerfällt“, „Spaltung“, „Hälfte der Unterstützer verloren“** – nicht belegt; die Zahl betrifft nur
  die Liste auf der Website.
- **Mögliche Gründe** (Neuordnung, technische Überarbeitung, offene Planungen, Zusammenarbeit mit lokalen Gruppen) – keine Quelle; auch die eigene
  Beobachtung „genau die Liste vom 4. November“ wird **nicht** als Grund ausgegeben.
- **Halle als Beispiel im Video** – belegt (HALLE, 25.11.), aber nur eine Stadt und vor der Änderung veröffentlicht; als Beleg in den Quellen, nicht im Ton.
- **206.567 als Zusagen für den 12.12.** – laut Seitencode Summe aller bisherigen Runden; **„210.000 Menschen waren schon auf der Straße“** –
  Veranstalterangabe zu früheren Protesten, nicht mit Zusagen vermischt, nicht im Video.
- **Live-Zähler-Animation** – kein aktueller Wert abrufbar; keine steigenden Zahlen erfunden; 1.680 (26.11.) nur als datierter Einzelwert im Bild.
- **„Mehr als 200.000 Menschen werden demonstrieren“** und jede Teilnehmerprognose – nicht belegbar.
- **Treffpunkt und Uhrzeit der Frankfurter Gruppe** (laut #18 Gallusanlage, 14 Uhr) – Aktualität und Zuordnung offen, keine Mobilisierung → nicht eingeblendet.
- **Ergebnisse des Planungstreffens vom 24.11.** – nicht öffentlich; keine Teilnahme der Bundesinitiative behauptet.
- **Bewertungen aus Medien** (Jungle World 26.11.: interner Streit, Spendenstreit; Particle/Bundesschülerkonferenz) – Wertungen/Streit, nicht Thema;
  kein aktueller Bezug zur Städtezahl.
- **Namen von Personen der Initiative** (z. B. Presseportal, tagesschau) – keine realen Personen.
- **Ausschreitungen vom 31.10./20.11.** – ausführlich in früheren Folgen, ohne neuen Nachrichtenwert.
