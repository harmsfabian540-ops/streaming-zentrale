# DTM Clash

Privates Rennmanager-Spiel zur DTM 2026. Kein offizielles Produkt der DTM.

- `data.js`: Fahrer, Teile, Strecken, Serien, Kisten, eigene Bilder (`BILDER`)
- `sim.js`: Rennsimulation, Test mit `node test.js <strecke>` oder `node test.js balance|karriere|kollision`
- `auto3d.js`: formt das Netz auf die acht GT3-Marken um, dazu Grill, Leuchten, Flügel und Lackierung
- `modelle.js`: 3D-Netz (Ferrari 458 von vicent091036, Sketchfab, aus den three.js-Beispielen) und zwei Rundum-Aufnahmen (Poly Haven). Liegt nur im privaten Artefakt, weil die Lizenz des Modells nicht geprüft ist. Neu bauen mit `werkzeug/hdr_bau.py` und `werkzeug/bau.mjs` (Pfade darin anpassen). Eigene Markenmodelle: große GLB mit der Seite in `werkzeug/schrumpfer/` verkleinern, mit `werkzeug/einlesen.py` abholen, mit `werkzeug/bau2.mjs` umwandeln. Der Ford Mustang GT3 stammt von vecarz (https://sketchfab.com/heynic), CC BY 4.0, vereinfacht; der Porsche 911 GT3 R rennsport von Ddiaz Design (https://sketchfab.com/ddiaz-design), CC BY-NC-SA 4.0 (nur nicht-kommerziell), vereinfacht
- `view3d.js`: 3D-Ansicht (three.js 0.147, MIT-Lizenz)
- `game.js`, `style.css`: Menüs, Rennbedienung, Speicherstand

Eigene Bilder in `bilder/` legen und in `data.js` bei `BILDER` eintragen.

`bilder/maini.jpg` (Foto für das Tutorial) liegt nur im privaten Artefakt, nicht in diesem öffentlichen Repo. Fehlt es, läuft das Tutorial ohne Bild.
