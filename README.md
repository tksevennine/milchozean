# Samudra Manthan · Das Quirlen des Milchozeans

Begehbare 3D-Szene im Stil indischer Miniaturmalerei, gebaut mit Three.js und Vite.

```
npm install
npm run dev      # Entwicklung
npm run build    # fertige Seite in dist/
```

**Steuerung:** WASD oder Pfeiltasten zum Gehen, Maus zum Umsehen, Shift zum Rennen. Am Handy links ziehen zum Gehen, rechts zum Umsehen. `F` schaltet den Freiflug ein (Leertaste hoch, C runter).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/world.js` | Maße, Gelände, Ufer, Höhe des Meeres. `KOPFSEITE` tauscht die Seiten von Asuras und Devas |
| `src/paint.js` | gemeinsame Malweise: flächige Schattierung, Konturen, Papierkorn, Dunst |
| `src/tal.js`, `src/terrasse.js` | Boden, Hügel, Himalaya, Bäume, Ghat mit Chhatri |
| `src/meer.js` | Wellenlinien, Strudel, Schaum, Wellenkämme |
| `src/mandara.js`, `src/kurma.js`, `src/vasuki.js`, `src/schlangenkopf.js`, `src/figuren.js` | Berg, Schildkröte, Schlange mit Kopf und züngelnder Zunge, Devas und Asuras |
| `src/main.js` | Ablauf, Quirl-Takt, Vorkompilieren, automatische Auflösung |

Das Meer steigt zum Horizont hin leicht an, wie in der gekippten Perspektive der Miniaturen. Sonst sähe man den Strudel vom Ufer aus nur als Strich.

## Prüfen

`node scripts/shots.mjs [namen]` macht Screenshots fester Blickpunkte nach `shots/`, `node scripts/pruefung.mjs` testet Steuerung, Grenzen, Quirlen und Touch. Beide brauchen Playwright mit Chromium, das nicht zu den Abhängigkeiten gehört.
