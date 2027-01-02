# Produktionsbericht – #37 „Frankfurts Winterkalender 2026 – Was du in den letzten zwei Wochen 2026 noch in Frankfurt machen solltest“

**Komposition** `FrankfurtErklaertWinterkalender2026` · **Format B** „Frankfurt erklärt in 60 Sekunden“ · **FrankfurtRedNews** · Veröffentlichung Do 17.12.2026
(geplanter Upload 15:30 Uhr – Produktion begann erst ca. 16:05 Uhr; Video wird nicht automatisch veröffentlicht).

## Eckdaten

| Punkt | Wert |
|---|---|
| Informationsteil | **exakt 60,000 s = 1.800 Frames** (Beginn a1 → Beginn der Kommentarfrage q1); Begrüßung davor, Kommentarfrage + Abo-Aufruf danach |
| Gesamtlänge | **68,91 s = 2.067 Frames** (Stimme 67,40 s + Nachlauf), 36,92 MB, −14,6 LUFS, True Peak −1,3 dBTP |
| Stimme | ElevenLabs **Adam** `pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, Profil `kurzformat-60` → **speed 1,20 genau einmal** (keine Nachbeschleunigung) |
| Begrüßung | geschrieben/Untertitel **„Ewa Frankfurt!“** (ohne Komma, Auftrag #37: `config/brand-intro.json → anzeigeOhneKomma`, nur diese Komposition), gesprochen „Eywa, Frankfurt!“ = geprüfte Referenzaufnahme `f50850868202c0738f23` (SHA-256 220af927…, 0 Credits) |
| Abo-Aufruf | Aufnahme `f7a67b3208185b801db0` aus #36 wiederverwendet (0 Credits) |
| Vertonung | Hörprobe Nr. 179 · Stimme Nr. 180 (Information 57,57 s, sechs Pausen > 400 ms) · Nr. 181 nur Satz e4 „Tickets gibt's mit festem Zeitfenster.“ (inhaltlicher Satz statt künstlicher Stille) · Pausen danach offline auf exakt 60,000 s verteilt (0 Credits), alle ≤ 400 ms (`check-pauses`) |
| Sounddesign | Audio Engine V1, nicht sensibel, `cuts: false`, Atmo `atmo.city` (Einstieg/Markt, Abschluss). Audio-QA: 19 Effekte, 9 Akzente ≙ **9,1 je 70 s**, kleinster Abstand zur Stimme **17,1 dB**, Clipping 0, keine Fehler |
| Kein Glockenklang | Die V1-Bibliothek enthält keinen lizenzierten Glockenklang; ein nachgebauter Klang würde wie Originalton wirken → Schallwellen nur grafisch, im Bild „KEIN ORIGINALTON“ |
| Render | GitHub Actions „Video produzieren (ElevenLabs Adam)“ mit `stimme: vorhanden`: Nr. 182 technisch bestanden (68,91 s, 36,95 MB, −14,6 LUFS), aber bei der Sichtkontrolle ersetzt – Einstiegs-Überschrift „FRANKFURT 2026“ war breiter als das Bild (116 → 96 px; „BIS 22. DEZEMBER“, „25. & 26. DEZEMBER“, „DER KALENDER IST KOMPLETT“ mit mehr Seitenrand; Kalenderübersicht „am Historischen Museum“). **Finaler Render Nr. 183**: 68,91 s = 2.067 Frames, 36,92 MB, H.264 High 1080 × 1920, 30 fps, AAC 48 kHz, −14,6 LUFS / −1,3 dBTP, FFprobe-Bericht BESTANDEN, Audio-QA ohne Fehler |
| Tests | `tests/erklaert-winterkalender.test.ts` + Gesamtlauf `npm test`: 537 bestanden, 0 fehlgeschlagen |

## Bildkonzept „Frankfurts Winterkalender 2026“

Eine zusammenhängende winterliche Nachtwelt (`MainWelt` mit Schnee, Lichtern, Weihnachtsmarkt) und ein räumlicher Kalender:

1. **Titelbild = erste Szene**: 3D-„FRANKFURT“, „4 TIPPS BIS JAHRESENDE“, „17.–31. DEZEMBER 2026“, vier Kalenderblätter (BIS 22.12. · 24.12. · 25.–26.12. · 27.–30.12.) → Kamerafahrt über den Main, „FRANKFURT 2026 / DAS KANNST DU NOCH MACHEN“.
2. **Mainkai**: Weihnachtsmarkt-Welt, „BIS 22. DEZEMBER“, 3D-Tageskalender „22 · DIENSTAG · LETZTER MARKTTAG“, Öffnungszeiten.
3. **Historisches Museum**: stilisierte Fassade wird zum Adventskalender (24 Türchen, Türchen 17 öffnet sich), Zeitreihe 17:05 → 21:05, „MARKT BIS 22.12.“ ≠ „ADVENTSKALENDER BIS 24.12.“, „ILLUSTRATION · NICHT DIE ORIGINALPROJEKTION“.
4. **Stadtgeläute (größter Teil, drei Szenen)**: 3D-„24. DEZEMBER / HEILIGABEND“ + Uhr mit Bogen 17:00 → 17:30 → OSM-Kirchenkarte mit zehn Kirchen und ihren Glocken (Summe 50, Zähler steht bei „fünfzig“ auf 50), Kennzahlen 50 · 10 · 30 → Panorama Paulskirche („AUFTAKT · BÜRGERGLOCKE“) → Kaiserdom („FINALE · GLORIOSA · knapp 12 Tonnen“) → OSM-Karte „ZWEI MÖGLICHE HÖRORTE“ (Paulsplatz, Eiserner Steg; „auch: Römerberg, Hauptwache, Liebfrauenberg“).
5. **DFF am Museumsufer**: Flug über den Main, stilisiertes Filmmuseum mit Projektorstrahl und Filmstreifen, „AUSSTELLUNGEN 11:00–18:00 UHR“, „24. & 31.12. geschlossen“, „NICHT DAS KINOPROGRAMM“.
6. **Winterlichter**: Fahrt durch einen Lichterweg im Palmengarten, „UNSER BESUCHSTIPP · 27.–30. DEZEMBER“, Zeitleiste 16–21 Uhr (Lichter 17–21, erster Einlass 16:00, letzter Einlass 20:00, drei Einlass-Zeitfenster), „KONTINGENT BEGRENZT · LAUT PALMENGARTEN“.
7. **Kalender komplett**: alle vier Blätter, Stempel „24. & 31.12. GESCHLOSSEN“, Kommentarfrage „WELCHEN TIPP NEHMT IHR MIT?“ → Outro mit Logo und Follow.

Serien-Badge oben rechts **ohne Folgennummer** (neues Opt-in `ErklaertEpisode.hideEpisodeNumber`, fertige Folgen unverändert).

## Grenzen / offene Punkte

- frankfurt.de (Mitteilung zum Stadtgeläute vom 16.12.2026) war per HTTP 403 gesperrt und wurde nicht umgangen; die Angaben sind über t-online
  (Wiedergabe der Pressemitteilung) und frühere Mitteilungen der Stadt belegt und so gekennzeichnet.
- Die Reihenfolge, in der die Kirchen auf der Karte aufleuchten, ist eine Darstellung – keine Läutreihenfolge (nur Auftakt und Abschluss sind belegt).
- Kurzfristige Änderungen (z. B. Sturmschließung im Palmengarten) sind möglich; Hinweis in der Caption.
