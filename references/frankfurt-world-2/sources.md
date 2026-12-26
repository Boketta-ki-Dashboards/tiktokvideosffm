# Frankfurt World 2.0 – Datenquellen, Lizenzen, Referenzen

Recherche und Abruf: 24.12.2026. Alle Produktionsdaten liegen im Repository (`public/world/frankfurt-stadt.bin`, 1,3 MB); beim Rendern wird nichts aus dem Netz geladen.

## 1. Geodaten (im Modell enthalten)

| Datensatz | Herausgeber | Stand | Verwendung | Lizenz |
|---|---|---|---|---|
| 3D-Gebäudemodelle LoD2, Kreisfreie Stadt Frankfurt (Bezirke 1, 9–33, Bockenheim, Main; CityGML) | Hessische Verwaltung für Bodenmanagement und Geoinformation (HVBG), „Geodaten online“ (gds.hessen.de) | Lieferdatum 26.06.2026 | 18.303 Gebäude mit echten Grundrissen, Dachformen und Höhen; Baukörper der Hochhäuser, des Doms, der Alten Oper, der Paulskirche … | Open Data nach § 18 HVGG |
| ALKIS Bestandsdatenausgabe Grundriss, Frankfurt am Main (NAS/XML) | HVBG | 03.12.2026 | Mainverlauf, Maininsel, Straßen, Wege, Plätze, Grünflächen, Bahnflächen, Sockel von FOUR und ONE | Open Data nach § 18 HVGG |
| 3D-Bauwerke (Brücken) aus ALKIS, Frankfurt | HVBG | 18.01.2022 | nur gemessen, nicht enthalten: Lage und Deckhöhen der Mainbrücken; die Modelle sind selbst gebaut | Open Data nach § 18 HVGG |
| Digitales Geländemodell DGM1, Frankfurt | HVBG | 05.08.2026 | nur gemessen, nicht enthalten: Wasserspiegel 92,2 m NHN, Tiefkai ≈ 94,2 m, Stadtebene ≈ 97–99 m | Open Data nach § 18 HVGG |

Wortlaut der Nutzungsbedingungen (gds.hessen.de, Abruf 24.12.2026): Die Geobasisdaten der HVBG werden „unter OpenData-Grundsätzen bereitgestellt. Damit ist jede Nutzung
dieser Daten ohne Einschränkung oder Bedingung erlaubt.“ → **Kein Quellenhinweis im Video nötig.** (Anders als bei den OSM-Karten `src/data/maps/`, die weiterhin
„© OpenStreetMap-Mitwirkende“ zeigen müssen.)

### Nur zum Abgleich
- **OpenStreetMap** (ODbL, © OpenStreetMap-Mitwirkende): Lage und Höhenangaben der neun Türme, die im LoD2-Stand noch fehlen (FOUR T1–T4, ONE, The Spin, Eden, One Forty West, Senckenberg-Turm), und der Achse des Eisernen
  Stegs wurden abgeglichen und vereinfacht nachmodelliert. Es wurde keine OSM-Datenbank übernommen.
- **Höhen, Baujahre, Architekten:** Wikipedia „Liste der Hochhäuser in Frankfurt am Main“ und Einzelartikel (CC BY-SA, nur Fakten), Commerzbank (259 m, neun Gärten
  spiralförmig, je drei nach Osten, Süden, Westen), Werner Sobek „FOUR Frankfurt“ (T1 233 m, T2 178 m, T3 125 m, T4 105 m; Wikipedia-Liste: T2 173 m).
- **Fotos (Wikimedia Commons)** dienten ausschließlich als visuelle Referenz für die eigene Modellierung. Keine Fotos, Texturen, 3D-Modelle, Kartenbilder oder Logos übernommen;
  keine Bilddatei liegt im Repository.

### Bauzustand Ende 2026
Alle modellierten Hochhäuser stehen. FOUR: T1, T3 und T4 übergeben; T2 laut Meldungen von Anfang 2026 vor bzw. kurz nach Fertigstellung – als fertiger Turm dargestellt.
Zukunftsprojekte (z. B. weitere Türme am Bankenviertel, Millennium) sind nicht enthalten (Test: `gebaut ≤ 2026`).

## 2. Koordinatensystem

Meter, x Osten, z Norden, y Höhe über dem Wasserspiegel. Ursprung ETRS89/UTM32 (477277, 5550712) nahe der Mitte des Eisernen Stegs – kompatibel mit der alten `MainWelt`.
Bewusste Vereinfachung: ebenes Gelände (Wasser 0 m, Tiefkai +2,0 m, Stadt +5,6 m). Im Stadtkern weicht das um höchstens ± 2 m ab; die Hänge in Bornheim und auf dem
Sachsenhäuser Berg (bis + 35 m) werden eben dargestellt.

## 3. Korrigierte Fehler der alten Welt (`MainWelt.tsx`, eingefroren)

| Bauwerk | alt | tatsächlich |
|---|---|---|
| Commerzbank Tower | 196 m zu weit südlich (z 140) | x −560, z 336 |
| Messeturm | 95 m zu weit südlich, falsche Grundform (Quader mit Zeltdach) | x −2108, z 471; Schaft → Zylinder → Pyramide |
| Omniturm | rund 115 m zu weit nordöstlich | x −652, z 374 |
| Silberturm | rund 500 m zu weit südwestlich, neben dem Hauptbahnhof (x −1311, z −159) | x −935, z 163 |
| Westendstraße 1 | 180 m zu weit nördlich | x −1410, z 265 |
| Opernturm | 150 m zu weit südlich | x −866, z 860 |
| EZB | Türme nördlich der Großmarkthalle (`EzbTurm.tsx`) | Türme südlich der Halle, zum Main hin |
| Römer | rund 85 m zu weit südwestlich | Fassade am Römerberg bei x −36 … −22 |
| Eiserner Steg | Fachwerk als Bogen (Feldmitte am höchsten) | Ausleger-Fachwerk: über den Pfeilern am höchsten, Feldmitte am tiefsten |
| Main | überall 184 m breit, gerade Abschnitte | rund 130–170 m, echter Verlauf mit Maininsel und Westhafen |
| Brücken | nur der Eiserne Steg vorhanden | acht Brücken mit eigener Konstruktion |

## 4. Abgleich mit realen Ansichten (24.12.2026)

Die Kamera wurde in der neuen Welt an den Standort von Wikimedia-Commons-Fotos gestellt und Foto und Bild wurden nebeneinander angesehen (Fotos nur zur Ansicht, nicht im Repository):

| Standort → Blick | Ergebnis |
|---|---|
| Ignatz-Bubis-Brücke → Skyline (West) | Reihenfolge und Höhenstaffelung der Türme, Alte Brücke, Dom stimmen; FOUR und Omniturm sind neuer als das Foto |
| Flößerbrücke → Deutschherrnbrücke (Ost) | drei Fachwerkbögen, mittlerer am größten – stimmt |
| Ignatz-Bubis-Brücke → Flößerbrücke | **korrigiert:** Pylone waren zu dünn und hatten zu viele Seile → zwei massive Pylone mit rundem Kopf und je einem Tragband |
| Domturm → Eiserner Steg (Südwest) | Hochpunkte über den Pfeilern, Untermainbrücke dahinter – stimmt |
| Main Tower → Holbeinsteg (Süd) | Lage, Uferbebauung und Pylone stimmen |
| Main Tower → Westend Tower (West) | Rundung, Strahlenkranz und kantiger Kern stimmen; dahinter Tower 185/Frankfurter Büro-Center |
| Sachsenhäuser Ufer → Commerzbank Tower | zwei sichtbare Kerne, Gärten, Antennenkern links – stimmt |
| Nextower → Kaiserdom (Südost) | Westturm, Kuppel, Querhaus, Maininsel dahinter – stimmt; Maßwerk vereinfacht |
| Deutschherrnbrücke → Skyline mit Main Plaza | **korrigiert:** Main Plaza war falsch zugeordnet (grau statt rotbraun) |
| Vogelperspektive | gegen amtliche Grundrisse geprüft (Lagegenauigkeit durch die Daten selbst) |

Dabei außerdem korrigiert: Lage von Main Plaza im Register; The Spin, Eden, One Forty West und der Senckenberg-Turm fehlten in den amtlichen Daten
(jetzt eigene, vereinfachte Modelle).
Nicht einzeln verglichen: Blick vom Messegelände nach Osten und Straßenansichten der Hochhaussockel.

## 5. Bewusst NICHT verwendet
Bezahlte oder lizenzpflichtige 3D-Modelle, Google-/Apple-Kartenbilder, Luftbilder, Logos am Gebäude (Commerzbank, DZ Bank, ibc …), Texte im Bild, Personen, Kennzeichen,
Baumkataster der Stadt (Namensnennung nötig; Bäume sind deterministisch auf den Grünflächen gesetzt und als Illustration zu verstehen).

## 6. Stadtdatei neu erzeugen (nur bei neuem Datenstand)

1. gds.hessen.de → Downloadcenter → 3D-Daten → 3D-Gebäudemodelle LoD2 → Kreisfreie Stadt Frankfurt: Bezirke 1, 9–33, Bockenheim, Main entpacken.
2. Liegenschaftskataster → Bestandsdatenausgabe Grundriss (xml) → Frankfurt am Main entpacken (≈ 6 GB XML).
3. `pip install numpy shapely mapbox_earcut`, dann:

```bash
python3 -I scripts/world/pack_world.py --lod2 <gml-ordner> --alkis <alkis.xml> --cache <arbeitsordner> --out public/world/frankfurt-stadt.bin
```

Das Skript prüft Flächen und Triangulierung selbst. Danach `npm test` und `node scripts/world/stills.mjs`.
