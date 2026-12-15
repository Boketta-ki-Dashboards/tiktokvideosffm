# Medienrechte – #35 „Frankfurt kommt auf den neuen 20-Euro-Schein!“

## Offizielle Designabbildungen der EZB (Gestaltungsentwurf H)

Dateien in `public/ezb-entwurf/` (von der EZB-Seite „Ausgewähltes Design“ am 15.12.2026 heruntergeladen, Original-URL-Muster
`https://www.ecb.europa.eu/euro/banknotes/future_banknotes/shared/img/banknote-design-proposal-h-<Wert>-<front|back>.jpg`):

| Datei | Original | Verkleinerung | SHA-256 (Repository-Datei) |
|---|---|---|---|
| `h-20-back.jpg` | 1571 × 851 | 1200 × 650, gleichmäßig skaliert, JPEG q90 | c95563b2fa07bcbaf8f561ca6b3ac0aaac8aebb78a6865d41ddd4ec343485f0a |
| `h-20-front.jpg` | 1571 × 851 | 1200 × 650 | 96b0c48ccb0137caccad5462dd19b4cec601038527109f10f24b1837b53f8a7d |
| `h-5-back.jpg` | 1418 × 733 | 900 × 465 | c9143e215f96722ee5d2f0f3e358dbd499a658fc0633e75c9af6c69bcbd3ee13 |
| `h-10-back.jpg` | 1500 × 792 | 900 × 475 | a7a16ce0ee836bdc793d3f4152999e783bb64714b784133e614da1329ee4d9bc |
| `h-50-back.jpg` | 1654 × 910 | 900 × 495 | 710d3c76180f6dfae5c45a4644ad1e90e4e3e70d8a63712e70da2d53ec8d83ec |
| `h-100-back.jpg` | 1736 × 910 | 900 × 472 | cc377153d7a82bc793c88adf9dc09b121ee548e849abdd5624d2c4001b927b80 |
| `h-200-back.jpg` | 1807 × 910 | 900 × 453 | c42cb12ef53d0c7840f5f89d0e10caa8d0d400e2f1a5ef35e766dab64fe40d1a |

Nur verkleinert (gleiches Seitenverhältnis, kein Zuschnitt, keine Farb-/Motivänderung). Test `tests/erklaert-20euro-schein.test.ts` prüft die Prüfsummen,
die Dateigröße (< 200 KB) und dass die Szenen die Bilder nur mit `objectFit: 'contain'` ohne Filter/Überdeckung zeigen.

### Nutzungsbedingungen der EZB (Wortlaut)

EZB-Seite „Ausgewähltes Design“ (Kurzfassung): „Sie dürfen … ausschließlich zu Informations-, redaktionellen und Berichterstattungszwecken verwendet werden.
Eine kommerzielle Nutzung, eine Verwendung zu Werbe- oder Merchandisingzwecken, jegliche Veränderung, irreführende Darstellung sowie Verwendung, die eine
Billigung durch die EZB oder das Eurosystem nahelegt, sind ohne vorherige schriftliche Genehmigung der EZB nicht gestattet. Die Bilder müssen als
Gestaltungsentwurf gekennzeichnet werden, und die EZB muss als Quelle genannt werden.“

Vollständige Bedingungen (https://www.ecb.europa.eu/services/data-protection/privacy-statements/html/ecb.terms_use_design_proposals.en.html), u. a.: must not be
presented as final or approved future designs; may not be altered, adapted, incorporated into other designs or used to create derivative works; any permitted use
must reproduce the images accurately, clearly identify them as design proposals and acknowledge the European Central Bank as the source.

### Umsetzung im Video

- Jede Abbildung steht vollständig und unverändert auf einer flachen Bildtafel (gleichmäßige Skalierung; Bewegung, Drehung und Schatten nur an der Tafel als Ganzes,
  nichts liegt auf dem Bild). Direkt darunter bzw. daneben: **„GESTALTUNGSENTWURF · QUELLE: EZB“**.
- Hinweis „AUSGEWÄHLTER ENTWURF – NOCH KEIN FERTIGER SCHEIN“ in der Reveal-Szene und auf dem Titelbild → nicht als fertiges Design dargestellt.
- Kein Nachbau eines Geldscheins: die 3D-„20 €“-Typografie, die stilisierten Bienenfresser, der EZB-Turm und die Großmarkthalle sind eigene Illustrationen
  ohne Banknoten-Elemente (keine Sterne-/Flaggen-/Unterschrift-/Sicherheitsmerkmale), gekennzeichnet als ILLUSTRATION.
- Keine Darstellung als Werbung, kein Merchandising, keine Andeutung einer Billigung durch die EZB.

### Offener Punkt für den Kanalbetreiber (nicht von uns zu entscheiden)

Die EZB erlaubt die Bilder für **redaktionelle Berichterstattung**; **kommerzielle Nutzung** braucht eine vorherige schriftliche Genehmigung. Ob ein monetarisierter
TikTok-Kanal (z. B. Creator Rewards) aus Sicht der EZB schon „kommerzielle Nutzung“ ist, ist nicht geklärt. Wir nehmen keine Genehmigung an. Empfehlung: Video
ohne Monetarisierung bzw. ohne Werbe-/Partnerinhalte veröffentlichen oder vorher bei der EZB (Pressestelle) nachfragen.

## Eigene Illustrationen

EZB-Doppelturm, Großmarkthalle, Frankfurter Skyline am Main (`MainWelt`), Bienenfresser-Vektorfiguren, Europakarte (Natural Earth, gemeinfrei, via `world-atlas`),
Zeitachse, 3D-Typografie: selbst erstellt, im Bild als ILLUSTRATION · STILISIERT gekennzeichnet. Keine Fotos, keine Personen.
