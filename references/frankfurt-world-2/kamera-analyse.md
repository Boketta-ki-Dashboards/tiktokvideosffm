# Kameraruckler – Analyse der fertigen Folgen #39–#42 (24.12.2026)

**Methode:** Die unveränderten Kompositionen liefen Frame für Frame im Headless-Browser; dabei wurde jede von `interpolateWorldCam` gelieferte Kamera protokolliert. Aus zwei
aufeinanderfolgenden Kameras wird berechnet, um wie viele Pixel ein fester Weltpunkt vor der Kamera im Bild wandert („px/Frame“).

## Bestätigte Ursachen

### 1. Projektionszentrum springt am Schlüsselbild (Hauptursache)
`Waldstadion.tsx`, `interpolateWorldCam`: `return {…, cx: a.cam.cx, cy: a.cam.cy}` – alle Werte werden zwischen Schlüsselbild *a* und *b* gemischt, `cx`/`cy` aber von *a*
gehalten. Haben zwei Schlüsselbilder verschiedene `cy`, springt das ganze Bild auf dem ersten Frame des nächsten Abschnitts.

| Folge | Fahrt (Schlüsselbilder) | `cy` | Sprung in einem Frame |
|---|---|---|---|
| #42 Zukunftsforum | 0 · 24 · 52 · 87 · 181 | 1000 → 940 → 950 → 1000 | 60 px, 10 px, 50 px |
| #42 | 0 · 30 · 146 | 1000 → 940 | 60 px |
| #42 | 0 · 24 · 87 | 990 → 940 | 50 px |
| #42 | 0 · 34 · 191 | 985 → 1010 | 25 px |
| #42 | 0 · 30 · 44 · 98 … | 1010 → 1000 → 985 | 10 px, 15 px |
| #42 | 0 · 34 · 212 | 1040 → 730 | **310 px** |
| #41 Waldstadion | 0 · 46 · 123 · 286 | 1000 → 960 → 945 (und `cx` 540 → 566) | 40 px, 30 px |
| #40 Schüler/Smart City | 0 · 29 · 73 · 239 | 1210 → 1180 → 1150 | 30 px |
| #39 Silvester/16. Januar | 0 · 29 · 69 · 266 | 1210 → 1180 → 1100 | 30 px |

### 2. Vollbremsung an jedem Schlüsselbild
Das Easing (`EASE_IN_OUT`) galt je Abschnitt. Gemessen am Schlüsselbild 24 der ersten Fahrt aus #42 (Frames −6 … +7):
`2,6 · 2,0 · 1,5 · 1,0 · 0,7 · 0,4 · 0,1 · **59,9** · 1,0 · 1,8 · 2,7 · 3,7 · 5,0 · 6,6 px/Frame`
Genau der beschriebene Eindruck: Die Fahrt läuft aus, das Bild springt, dann fährt die Kamera neu an.

### 3. Getrennte Uhren bei Überblendungen
Jede Szene rechnete mit ihrem lokalen Frame; üblich waren Endwerte wie `durationInFrames + 8`. Während der Überblendung standen zwei verschiedene Kameras derselben Fahrt
übereinander (Doppelbild), und beide hatten an der Nahtstelle Geschwindigkeit null.

### 4. Zusätzliche Skalierung bei Weltwechseln
In #42 wurde beim Wechsel MainWelt → ZeilWelt zusätzlich `scale: 1 + 0.18 · u` auf die alte Welt gelegt. Zusammen mit der eigenen Kamerafahrt entsteht ein kurzer Zoom-Eindruck.

## Geprüft und nicht die Ursache
- Rundung der SVG-Punkte auf 0,1 px: höchstens 0,05 px, nicht sichtbar.
- Gierwinkel über ±180°: kam in den vier Folgen nicht vor (die Funktion hätte den langen Weg genommen; in der neuen Engine behoben).
- Remotion-`TransitionSeries` selbst: Überlappung und Dauer stimmen; das Problem lag in den getrennten Zeitachsen.

## Nur Vermutung (nicht einzeln nachgewiesen)
- Der Maler-Algorithmus der SVG-Welt sortiert ganze Gebäude nach Mittelpunktstiefe; bei schrägen Fahrten kann die Reihenfolge zweier Türme springen. Die neue Welt hat einen
  Tiefenpuffer, dort kann das nicht auftreten.

## Behebung
`src/world/camera/engine.ts`: Normalisierung aller Werte mit den Projektions-Vorgaben, monotone Hermite-Interpolation aller neun Kanäle (stetige Geschwindigkeit, kein Überschwingen),
kurzer symmetrischer Glättungskern (stetige Beschleunigung), Winkel auf dem kürzesten Weg, Brennweite logarithmisch, Bahnfahrten nach Bogenlänge, ein Pfad in Episodenzeit.
Gleiche Schlüsselbilder wie im Muster der alten Folgen (Kameratest, Teil 1): größter Schritt des Projektionszentrums **50–110 px → < 4 px pro Frame**, kein Halt an inneren Schlüsselbildern.
Fertige Folgen bleiben unverändert reproduzierbar (die alte Funktion ist eingefroren).
