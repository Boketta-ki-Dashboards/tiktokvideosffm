# Quellen – #31 „GEN Z FFM: Die Demoroute für den 12. Dezember steht!“

**Recherchestand:** 10.12.2026, 15:00 Uhr · Komposition `FrankfurtErklaertGenZDemoroute` · Kanal FrankfurtRedNews
Alle Fakten der Folge stehen in `src/videos/frankfurt-erklaert-genz-demoroute-12dez/data/fakten.ts` (eine Datenquelle für Ton und Bild).

## 1. Hauptquelle: direkte Auskunft der Veranstaltungsleitung (eigene Anfrage)

- **Art:** schriftliche Auskunft auf eine direkte Anfrage von FrankfurtRedNews, 09./10.12.2026. Die Absenderin bezeichnet sich selbst als
  „Veranstaltungsleitung und Anmelderin“ der Versammlung von **Gen Z FFM** am Samstag, 12.12.2026.
- **Freigabe:** Die Absenderin hat der Verwendung zugestimmt (Zustimmung liegt dem Kanalbetreiber schriftlich vor). Öffentlich genannt wird nur der vom Kanalbetreiber freigegebene,
  öffentliche Benutzername **@beagegenrechts** (Dankeskarte). Keine Klarnamen, keine Profilbilder, keine weiteren Chatinhalte.
- **Belegmaterial:** Chat-Screenshots liegen dem Kanalbetreiber vor. Sie sind redaktionelles Arbeitsmaterial und werden **bewusst nicht**
  ins Repository, ins Video oder in Render-Artefakte übernommen (Test `tests/erklaert-genz-demoroute.test.ts` prüft, dass zur Folge keine Bilddateien versioniert sind).
- **Inhalt der Auskunft (sinngemäß gegliedert, Ortsnamen wörtlich):**
  - Die Route „steht“.
  - Auftakt **14 Uhr**: „Messeturm – Vorplatz Festhalle neben Maritim“.
  - Start des Zugs **ca. 14:30 Uhr**.
  - Route: Friedrich Ebert Anlage · Platz der Republik · Mainzer Landstraße · Alte Oper · Reuterweg · Grüneburgweg · „Eschersheimer Tor“ ·
    Bleichstrasse · Friedberger Landstraße · Abschlusskundgebung Friedberger Platz.
  - Programm: „mit Musik bis 18:30“; Musikact „Gordie“; ein „GenZ weihnachtsmann“ soll da sein und Sticker verteilen.
- **Kennzeichnung im Video:** jede Angabe „laut Veranstaltungsleitung“ bzw. „direkt von der Anmelderin“; Status-Karte
  LAUT VERANSTALTUNGSLEITUNG ✓ · BEHÖRDENBESTÄTIGUNG – liegt uns bislang nicht vor.

### Eigene Zuordnung „Eschersheimer Tor“

In der Auskunft steht „Eschersheimer Tor“. Einen Platz dieses Namens gibt es in der Route nicht; zwischen Grüneburgweg und Bleichstraße liegt
der Platz **Eschenheimer Tor** (mit dem Eschenheimer Turm). Wir sprechen und zeigen deshalb „Eschenheimer Tor“ und nennen die Abweichung offen
(Turm-Einblendung und Quellenzeile: „Auskunft: ‚Eschersheimer Tor‘ – gemeint laut Lage: Platz Eschenheimer Tor (eigene Zuordnung)“).

### Kartendarstellung

- Karte: OpenStreetMap (`src/data/maps/frankfurt-innenstadt-nordwest.json`), Hinweis „© OpenStreetMap-Mitwirkende“ im Bild.
- Punkte: Kreuzungen/Orte der genannten Straßen aus OSM. **Zwischenstraßen wurden nicht genannt** → Verlauf zwischen den Punkten
  „VERLAUF SCHEMATISCH“ (auch im Ton, Satz c3). Alte Oper und Eschenheimer Turm nur als Wahrzeichen am Weg, **kein angekündigter Halt**.
- Messeturm, Festhalle, Maritim und die Wahrzeichen sind stilisierte Illustrationen (ILLUSTRATION · STILISIERT), keine Nachbauten.

## 2. Prüfung behördlicher Angaben (begrenzt, 10.12.2026)

| Stelle | Ergebnis |
|---|---|
| Polizeipräsidium Frankfurt (presseportal.de, Nr. 4970) | Meldungen bis Nr. 1525 vom 10.12.2026 durchgesehen – keine Mitteilung zur Versammlung am 12.12. |
| Polizei Hessen (polizei.hessen.de/presse) | erreichbar, kein Treffer zum 12.12. |
| Stadt Frankfurt (frankfurt.de) | HTTP 403 (Bot-Schutz) – nicht umgangen |
| Websuche (Polizei/Stadt/Medien, 12.12.2026) | keine Meldung zu Route oder Verkehr gefunden (u. a. hessenschau, ZDFheute) |

Daraus folgt nur: Eine zusätzliche Bestätigung der Behörden **liegt uns bislang nicht vor**. Fehlende öffentliche Bestätigung heißt **nicht**
„nicht angemeldet“ – die Absenderin gibt an, Anmelderin zu sein; das ist im Video als ihre Angabe gekennzeichnet.

## 3. Bewusst NICHT verwendet

- **Teilnehmerzahlen** jeder Art (Erwartungen, Online-Zusagen, frühere Zahlen) – nicht Teil der Auskunft.
- **Ende der Versammlung / Ankunftszeit:** „Musik bis 18:30“ ist kein offizielles Versammlungsende → im Bild „kein offizielles Versammlungsende“.
- **Zwischenstraßen** und Zeiten einzelner Abschnitte (nicht genannt).
- Frühere Treffpunkte/Planungen, **Generation Aufbruch**, Bundesinitiative, Rückblick 31.10. (Halloween) und 20.11.
- Exklusivitäts-Formulierungen („nur bei uns“) und jede Form der Mobilisierung („kommt alle“).
- Chat-Screenshots, Profilbilder, Klarnamen, Kontaktdaten der Absenderin; biografische Angaben oder Porträt des Musikacts.
- Verkehrs- und Sperrhinweise (keine amtliche Meldung).
