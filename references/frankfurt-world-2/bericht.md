# FRANKFURT WORLD 2.0 · CINEMATIC CAMERA ENGINE 2.0 – Abschlussbericht

Stand 24.12.2026 · Branch `claude/admiring-ritchie-pteblh` · Code `src/world/` · Quellen `sources.md` · Kamera-Messwerte `kamera-analyse.md`

## 1. Was wurde dauerhaft verbessert?
- **Eine geografisch richtige Frankfurt-Welt** statt einzelner Kulissen: 18.303 Gebäude mit echten Grundrissen, Dachformen und Höhen aus amtlichen offenen Geodaten,
  echter Mainverlauf mit Maininsel, Kaimauern, Straßen, Plätzen und Grünflächen.
- **Zentrales Wahrzeichen-Register** mit 68 Einträgen (Kennung, Name, Lage, Höhe, Baujahr, Stil, Kameraziel). Ein Gebäude wird einmal definiert und stimmt aus jeder Richtung.
- **Echter Tiefenpuffer** (WebGL 2) statt gemalter Reihenfolge: keine springenden Überdeckungen, Spiegelungen passen zur Kamera, Fenster flimmern nicht.
- **Neue Kamera-Engine** mit 17 fertigen Fahrten, sieben Lichtstimmungen und getrennt steuerbarer Jahreszeit.
- Der klassische Nacht-Look, Farben, Schriften, Untertitel, Ton und Sicherheitszonen bleiben unverändert.

## 2. Welche Gebäude besitzen individuelle Modelle?
- **Von Hand modelliert:** Commerzbank Tower (Himmelsgärten, Kerne, Antenne), Messeturm (Schaft, Zylinder, Pyramide), Main Tower (Detailaufbauten, Antenne), Westend Tower (Krone),
  Omniturm (Versatz), EZB (verdrehte Doppeltürme, Verbindungen) mit Großmarkthalle, FOUR T1–T4, ONE, Trianon, Japan Center, One Forty West, The Spin, Eden, Senckenberg-Turm, Europaturm.
- **Amtlicher Baukörper mit eigener Fassade:** Deutsche-Bank-Türme, Taunusturm, Opernturm, Silberturm, Tower 185, Eurotower, Skyper, Gallileo, Grand Tower, Marienturm, Nextower, Garden Tower,
  Eurotheum, Pollux, Kastor, Frankfurter Büro Center, City-Haus, Westend Gate, Messe-Torhaus, Park Tower, Westhafen Tower, IBC, WINX, Global Tower, Main Plaza, Henninger Turm.
- **Brücken:** alle acht einzeln (Eiserner Steg, Alte Brücke, Untermainbrücke, Holbeinsteg, Friedensbrücke, Ignatz-Bubis-Brücke, Flößerbrücke, Deutschherrnbrücke).
- **Altstadt/Innenstadt:** Römer, Ostzeile, Gerechtigkeitsbrunnen, Kaiserdom, Nikolaikirche, Paulskirche, Leonhardskirche, Dreikönigskirche, Katharinenkirche, Hauptwache, Eschenheimer Turm, Alte Oper,
  Hauptbahnhof, MyZeil, Portikus. Neue Altstadt, Konstablerwache, Zeil und Sachsenhausen: echte Baukörper mit Fassadenstilen, ohne Einzelmodelle.

## 3. Welche Gebäude sind neu?
In der alten `MainWelt` fehlten unter anderem die Deutsche-Bank-Türme, ONE, Tower 185, Skyper, Gallileo, Grand Tower, One Forty West, The Spin, Eden, WINX, Westhafen Tower, Main Plaza, Henninger Turm, sieben der acht
Brücken, Hauptbahnhof, Alte Oper, MyZeil sowie fast die gesamte Wohn- und Bürostadt dazwischen. Zukunftsprojekte sind bewusst nicht enthalten.

## 4. Welche geografischen Fehler wurden korrigiert?
Unter anderem Commerzbank Tower (196 m versetzt), Silberturm (rund 500 m), Westendstraße 1 (180 m), Opernturm (150 m), Omniturm (rund 115 m), Messeturm (95 m), Römer (rund 85 m), EZB-Türme auf der falschen
Seite der Großmarkthalle, Fachwerk des Eisernen Stegs als Bogen statt mit Hochpunkten über den Pfeilern, Mainbreite und -verlauf. Vollständige Tabelle: `sources.md`, Abschnitt 3.

## 5. Wie wurde das Mainufer verbessert?
Uferlinien, Kaimauern, Tiefkai, Wege und Grünflächen folgen dem Kataster; dazu Geländer, Treppen, Laternen mit Lichtkreisen, Baumreihen, Anleger und langsam fahrende Schiffe. Das Wasser spiegelt die tatsächliche Szene
(Türme, Brücken, Lampen) mit feinen, quer liegenden Wellen, die in jeder Entfernung gleich fein bleiben.

## 6. Was war die tatsächliche Ursache der Kameraruckler?
Bestätigt an den Folgen #39–#42, Bild für Bild gemessen:
1. **Das Projektionszentrum sprang.** `interpolateWorldCam` mischte alle Werte, nur `cx`/`cy` nicht. An jedem Schlüsselbild mit anderem `cy` verschob sich das ganze Bild in EINEM Frame – um 10 bis 310 Pixel.
2. **Vollbremsung an jedem Schlüsselbild.** Die Beschleunigungskurve galt je Abschnitt: auslaufen, stehen, neu anfahren.
3. **Zwei Uhren.** Jede Szene rechnete mit eigenem Zeitnullpunkt; in Überblendungen lagen zwei verschiedene Kameras übereinander.
4. In #42 kam beim Wechsel zwischen zwei Welten eine zusätzliche Vergrößerung um 18 % hinzu.

## 7. Wie wurde das dauerhaft behoben?
Alle neun Kamerawerte laufen über eine stetige, nicht überschwingende Kurve ohne Halt an Zwischenpunkten; zusammenhängende Szenen nutzen einen Pfad in Episodenzeit. Im direkten Vergleich mit gleichen Schlüsselbildern
sinkt der größte Schritt des Projektionszentrums von 110 auf 2,7 Pixel pro Bild. Nichts wird durch Unschärfe, Blitze oder Schnitte verdeckt.

## 8. Welche Kamerafahrten gibt es?
signatureFlyIn (Standard-Einstieg) · skylineReveal · bankenviertelApproach · commerzbankOrbit · messeturmApproach · mainTowerAscent · ezbFlyIn · eisernerStegCrossing · eisernerStegPassage · roemerbergApproach · roemerbergDom ·
zeilFlythrough · museumsuferTracking · signatureOutro (Standard-Abschluss) · skylinePanorama · hochhausReihe · westendTowerApproach. Einstellbar: Dauer, Start, Ziel, Zoom, Bildmitte, Teilstrecke, An- und Ausrollen.

## 9. Welche Beleuchtungsvarianten gibt es?
Night (Standard), Blue Hour, Golden Hour, Day, Sunrise, Winter, Summer – stufenlos mischbar. Baumbild Winter/Sommer/Herbst getrennt wählbar. Der Weihnachtsmarkt ist vorhanden, aber ausgeschaltet; Schnee und Regen gibt es nicht automatisch.

## 10. Welche automatisierten Tests laufen?
- `tests/camera-engine.test.ts` (15): alle 17 Fahrten Bild für Bild auf Sprünge, Halte, Rückwärtsfahrt, Kollision mit Gebäuden, Projektionszentrum, Übergaben; dazu ein Test, der den alten Fehler nachweist, und einer, der die Episodenuhr an der echten Folge #42 prüft.
- `tests/frankfurt-world.test.ts` (13): Datei, Modelle, Lage und Höhe der Wahrzeichen, Brückenreihenfolge, historische Skyline, Licht, Schiffe, keine externen Adressen, eingefrorene Altnutzung.
- Fertiges Video: Im Kameratest wurde die Bildverschiebung zwischen allen Bildern gemessen – alte Kamera vier Sprünge (50, 110, 40, 80 Pixel), neue Kamera keiner.
- Fertige Folgen: zehn Vergleichsbilder aus #41 und #42 gegen den Stand vor dem Umbau – pixelgleich.

## 11. Wie hat sich die Renderzeit verändert?
Gemessen auf GitHub (Standard-Runner, 1080 × 1920): neue Welt je nach Runner **1,0 bis 1,6 s je Bild**; Folge #42 mit der alten Welt lag im Schnitt bei 0,13 s. Die erste Fassung brauchte 3 s; getrennte Shader je Material haben das
etwa halbiert. Eine Folge mit etwa 20 s Frankfurt-Welt rendert damit rund 10 bis 16 Minuten länger. Die Zeitgrenze des Produktions-Workflows wurde deshalb von 45 auf 90 Minuten erhöht. Es entstehen keine Kosten.

## 12. Welche Einschränkungen bestehen?
- Das Gelände ist eben; die Hänge in Bornheim und am Sachsenhäuser Berg fehlen.
- Fassaden sind stilisiert, keine Vermessung; Bäume und Laternen stehen plausibel, aber nicht am echten Standort.
- FOUR, ONE, One Forty West, The Spin, Eden und Senckenberg-Turm fehlen in den amtlichen Daten und sind vereinfacht nachgebaut.
- Außerhalb des Kerngebiets (rund 5,4 × 3,6 km) gibt es nur Boden, Dunst und Taunuskamm.
- Auf Straßenhöhe sind Erdgeschosse einfach gehalten; für lange Nahaufnahmen eignen sich Eiserner Steg, Römerberg, Zeil und Mainufer am besten.
- `ZeilWelt` und `Waldstadion` bleiben eigene Welten: Die neue Kamera funktioniert dort ebenfalls, sie sind aber nicht Teil der Stadtkarte.

## 13. Wie greifen neue Folgen automatisch darauf zu?
`CLAUDE.md` und der Skill `frankfurt-world` schreiben die neue Welt und Kamera als Standard vor, `WeltEinstieg`, `WeltSzene` und `WeltAbschluss` sind fertige Bausteine, `WeltVorlage` ist die Kopiervorlage. Ein Test bricht ab, sobald eine
neue Folge die alte `MainWelt` oder `interpolateWorldCam` verwendet. Fertige Folgen behalten ihre alte Welt.

## 14. Wo liegen Showcase und Vergleichsbilder?
GitHub Actions → Workflow „Frankfurt World 2.0 (Qualitätskontrolle)“ → Lauf 5: https://github.com/Boketta-ki-Dashboards/tiktokvideosffm/actions/runs/51587202717 (Artefakte 7 Tage verfügbar). Neu erzeugen: `world-jobs/auftrag.json` ändern und pushen.

## 15. Branch und Commit
Branch `claude/admiring-ritchie-pteblh`; der Stand dieses Berichts ist der Commit, mit dem diese Datei zuletzt geändert wurde.
