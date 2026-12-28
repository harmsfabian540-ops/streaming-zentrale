# DTM Clash

Privates Rennmanager-Spiel zur DTM 2026. Kein offizielles Produkt der DTM.

- `data.js`: Fahrer, Teile, Strecken, Serien, Kisten, eigene Bilder (`BILDER`)
- `sim.js`: Rennsimulation, Test mit `node test.js <strecke>` oder `node test.js balance|karriere|kollision`
- `auto3d.js`: 3D-Modelle der acht GT3-Marken
- `view3d.js`: 3D-Ansicht (three.js 0.147, MIT-Lizenz)
- `game.js`, `style.css`: Menüs, Rennbedienung, Speicherstand

Eigene Bilder in `bilder/` legen und in `data.js` bei `BILDER` eintragen.

`bilder/maini.jpg` (Foto für das Tutorial) liegt nur im privaten Artefakt, nicht in diesem öffentlichen Repo. Fehlt es, läuft das Tutorial ohne Bild.
