# Samudra Manthan · Das Quirlen des Milchozeans

Begehbare 3D-Szene im Stil indischer Miniaturmalerei, gebaut mit Three.js und Vite.

```
npm install
npm run dev      # Entwicklung
npm run build    # fertige Seite in dist/
```

**Steuerung:** WASD oder Pfeiltasten zum Gehen, Maus zum Umsehen, Shift zum Rennen. Am Handy links ziehen zum Gehen, rechts zum Umsehen. `F` schaltet den Freiflug ein (Leertaste hoch, C runter). Die vier Schätze und das Finale mit Mohini beginnen, sobald man die Terrasse betritt. Vorher erklären fünf Tafeln, worum es geht; erst danach wird gequirlt. Nach Mohini folgt die Geschichte von Rahu und den Finsternissen. `R` startet sie von vorn, `1` bis `4` springen direkt zu einem Moment, `5` zum Finale, `N` überspringt die Einführung und führt zum nächsten Moment.

**Kurukshetra:** Vom Startpunkt führt ein Weg nach Süden über einen Pass zur Ebene mit den beiden Heeren. Zwischen ihnen stehen Krishna und Arjuna auf dem Streitwagen; wer näher kommt, hört ihr Gespräch. Die Startseite hat dafür einen eigenen Knopf. `6` springt zum Aussichtspunkt auf dem Pass, `7` zum Wagen, `R` beginnt dort das Gespräch von vorn.

**Parvatis Palast:** Vom Startpunkt führt ein Weg nach Westen hinauf zum Fuß des Kailash. Vor dem Palast läuft in zehn Momenten die Geschichte aus der Shiva Purana, wie Ganesha seinen Elefantenkopf bekam. `8` springt zum Palast, `9` zum nächsten Moment, `R` beginnt von vorn.

**Yamas Haus:** Im Tal, südwestlich vom Startpunkt, steht ein Tor. Wer hindurchgeht, kommt in Yamas Welt: über die Brücke zum Haus des Todes, wo in vierzehn Momenten die Geschichte von Nachiketa aus der Katha Upanishad läuft. `Y` springt dorthin, `N` zum nächsten Moment, `R` beginnt von vorn. Durch das Tor jenseits der Brücke geht es zurück.

**Unter dem Bodhi-Baum:** Ein zweites Tor im Tal, ein Steintor mit Rad, führt nach Uruvela ans Ufer der Neranjara. In vierzehn Momenten läuft dort Siddharthas Weg zum Erwachen: Hunger, Sujatas Milchreis, Maras Angriff, die Erde als Zeugin, die drei Nachtwachen, der Morgenstern. `B` springt dorthin, `N` zum nächsten Moment, `R` beginnt von vorn.
**Janakas Hof:** Vom Startpunkt führt ein Weg nach Osten hinauf nach Videha. Dort läuft in dreizehn Momenten das dritte Buch der Brihadaranyaka Upanishad: Yajnavalkya lässt die tausend Kühe mit Gold an den Hörnern forttreiben und besteht das Streitgespräch mit Gargi und den Gelehrten. `0` springt zum Hof, `N` zum nächsten Moment, `R` beginnt von vorn.

**Erzählerstimme:** In allen Szenen liest eine erzeugte Stimme jede Texttafel vor, und die Szene wartet, bis der Satz zu Ende ist. `M` oder der Knopf oben rechts schaltet sie aus und ein.

**Musik und Klänge:** In der ganzen Welt klingen leise Tanpura, Swar Sangam und Naturgeräusche, jede Szene hat eigene Klänge und einen eigenen Grundton. Spricht der Erzähler, treten sie zurück. `K` oder der zweite Knopf oben rechts schaltet sie aus und ein, unabhängig von der Stimme.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/world.js` | Maße, Gelände, Ufer, Höhe des Meeres. `KOPFSEITE` tauscht die Seiten von Asuras und Devas |
| `src/paint.js` | gemeinsame Malweise: flächige Schattierung, Konturen, Papierkorn, Dunst |
| `src/tal.js`, `src/terrasse.js` | Boden, Hügel, Himalaya, Bäume, Ghat mit Chhatri |
| `src/meer.js` | Wellenlinien, Strudel, Schaum, Wellenkämme |
| `src/mandara.js`, `src/kurma.js`, `src/vasuki.js`, `src/schlangenkopf.js`, `src/figuren.js` | Berg, Schildkröte, Schlange mit Kopf und züngelnder Zunge, Devas und Asuras |
| `src/schaetze.js` | die vier Schätze: Zeitablauf und Texte stehen oben in `MOMENTE`, die des Finales in `FIN` und `TAFELN` |
| `src/einfuehrung.js` | Texte und Standzeiten der Einführung |
| `src/rahu.js` | Rahus Geschichte: Texte, Zeiten in `ZEIT_RAHU`, Kopf, Sonne, Mond, Diskus |
| `schaetze/` | Bilder der Gestalten, siehe [Anleitung zum Austauschen](schaetze/LIESMICH.md) |
| `src/kurukshetra.js` | Szene aus der Bhagavad Gita: Tor, Abendhimmel, Gespräch (Texte oben in `GESPRAECH`) |
| `src/wagen.js`, `src/menschen.js`, `src/tiere.js`, `src/form.js` | Streitwagen mit Hanuman-Banner, Krishna und Arjuna, Pferde und Elefanten, gemeinsame Formen |
| `src/heer.js` | die beiden Heere: Schlachtordnung, Waffen, Farben (`SEITEN`), nah fein und fern vereinfacht |
| `src/ganesha.js` | Ganesha-Geschichte: Texte und Dauer in `KAPITEL`, Wege in `W`, Bewegungen in `stelle` |
| `src/palast.js`, `src/ganesha-figuren.js` | Palast, Hof, Kailash; Parvati, Shiva, Ganesha, Ganas, Elefant |
| `src/yama.js` | Nachiketa und Yama: Texte und Dauer in `KAPITEL`, Wege in `W`, Bewegungen in `stelle`. Eigene Szene (`yama.szene`), gezeichnet wird immer nur eine der beiden Welten |
| `src/yamas-haus.js`, `src/yama-figuren.js` | Haus, Fluss, Nachthimmel, Tor, Flammen; Yama, Nachiketa, Hunde, Büffel, Versuchungen, Lichtwagen |
| `src/bodhi.js` | Buddhas Erwachen: Texte und Dauer in `KAPITEL`, Wege in `W`, Bewegungen in `stelle`. Eigene Szene (`bodhi.szene`) wie bei Yama |
| `src/bodhi-ort.js`, `src/bodhi-figuren.js` | Baum, Sitz, Fluss, Himmel, Tore, Lichtbilder; Siddhartha, Sujata, Mara mit Heer und Töchtern, Erdgöttin, Götter |
| `src/janaka.js` | Yajnavalkya an Janakas Hof: Texte und Dauer in `KAPITEL`, Wege in `W`, Sprechzeiten in `REDE` |
| `src/kuehe.js` | die Herde: Kuh, Gehege, Zug zum Tor und über den Hügel |
| `src/halle.js`, `src/gelehrte.js` | Pfeilerhalle, Hof, Hain; Yajnavalkya, Janaka, Gargi und die Gelehrten |
| `src/stimme.js`, `stimme/` | Erzählerstimme und Aufnahmen. Neue oder geänderte Texte spricht `scripts/einsprechen.py <szene>` ein, dort steht auch die Lautschrift der Namen |
| `src/klangbild.js` | was wann klingt: Schleifen, Musik und Ereignisse je Szene mit Lautstärken |
| `src/klang.js`, `klaenge/` | Abspielen und die Klangdateien. `scripts/klaenge-bauen.py [name]` baut sie neu, Urheber und Lizenzen stehen in `klaenge/quellen.json` |
| `src/main.js` | Ablauf, Quirl-Takt, Vorkompilieren, automatische Auflösung |

Das Meer steigt zum Horizont hin leicht an, wie in der gekippten Perspektive der Miniaturen. Sonst sähe man den Strudel vom Ufer aus nur als Strich.

## Prüfen

`node scripts/shots-schaetze.mjs` macht Screenshots aller vier Momente und des Finales von der Terrasse. `node scripts/shots-rahu.mjs` zeigt Einführung und Rahu, `node scripts/shots-ganesha.mjs` zeigt die Ganesha-Geschichte, `node scripts/shots-yama.mjs` die von Nachiketa, `node scripts/shots-bodhi.mjs` die von Buddha, `node scripts/shots-janaka.mjs` die Szene an Janakas Hof. `node scripts/schaetze-malen.mjs` malt die vorläufigen Bilder neu.

`node scripts/shots.mjs [namen]` macht Screenshots fester Blickpunkte nach `shots/`, `node scripts/pruefung.mjs` testet Steuerung, Grenzen, Quirlen und Touch, `node scripts/pruefung-yama.mjs` Yamas Welt und das Tor, `node scripts/pruefung-bodhi.mjs` dasselbe für den Bodhi-Baum, `node scripts/pruefung-stimme.mjs [szene]` die Erzählerstimme, `node scripts/pruefung-klang.mjs [ort ...]` Musik und Klänge. Alle brauchen Playwright mit Chromium, das nicht zu den Abhängigkeiten gehört.

## Handy und Tablet

Auf Handys und Tablets läuft eine leichte Fassung (`src/geraet.js`, `src/nachlader.js`): Netze und Bilder liegen kleiner im Speicher, und von den fünf fernen Szenen ist höchstens eine geladen, gebaut wird sie erst beim Hingehen. Am Rechner ändert sich nichts. `?leicht` und `?voll` an der Adresse erzwingen die eine oder andere Fassung. Prüfung: `node scripts/pruefung-handy.mjs`. Eine neue Szene gehört in `BAU` in `src/main.js` und in `zone` in `src/nachlader.js`.
