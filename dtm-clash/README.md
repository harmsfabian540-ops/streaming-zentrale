# DTM Clash

Privates Rennmanager-Spiel zur DTM 2026. Kein offizielles Produkt der DTM.

- `data.js`: Fahrer, Teile, Strecken, Serien, Kisten, eigene Bilder (`BILDER`)
- `sim.js`: Rennsimulation, Test mit `node test.js <strecke>` oder `node test.js balance|karriere|kollision`
- `auto3d.js`: baut aus den Netzen die acht GT3-Autos (Zonen, Räder, Helm, nahe und ferne Fassung)
- `werk.js`, `werk.css`: 3D-Werkstatt. Haube, Flügel und Splitter entstehen mit Schnittebenen aus dem Automodell (Maße je Marke in `HAUBE`), Motor, Getriebe und Fahrwerk sind selbst gebaut. Teile haben sechs Seltenheiten (`SELTEN`), Fahrer vier Stufen (`KOENNEN`), die Chancen stehen in `KISTEN` und offen im Laden. Neue Teile immer hinten an `TEILE` anhängen
- `lack.js`: Lackierungen 2026 als Zeichnung, je Startnummer ein Entwurf in `E`, alle nach offiziellen Teamfotos 2026. `z.platten` (Haube) und `z.heck` (Heck) legen Schilder über dunkle Bauteile, `z.felge` färbt die Felgen, `gi` in `ZONEN` (auto3d.js) hält den Grill innen schwarz. `E.eigen` ist das Muster für Karriereautos
- `sonder.js`: zehn erfundene Sonderlackierungen (`SONDER` und Entwürfe `E.s_…`), Chance je Kiste steht in `data.js` bei `lack`
- `modelle.js`: 3D-Netze und zwei Rundum-Aufnahmen (Poly Haven). Liegt nur im privaten Artefakt, nicht in diesem Repo. Neu bauen: große GLB mit der Seite in `werkzeug/schrumpfer/` verkleinern, mit `einlesen.py` abholen, mit `bau3.mjs <datei> <marke>` umwandeln, mit `bau4.mjs` zusammensetzen, Licht mit `hdr_bau.py` (Pfade darin anpassen)
- `umwelt.js`: Kulisse der Strecken (Asphalt, Tribünen, Zäune, Berge, Lichter, Gischt)
- `menschen.js`: Fahrer und Mechaniker. Jeder der 21 Fahrer hat eigenen Anzug und Helm nach Fotos von 2026, ausgedachte Fahrer tragen ihre Teamfarben; dazu Haltung (Arme, Beine, Finger) und drei Detailstufen
- `mensch.js`: Körpernetz dazu, gebaut mit `werkzeug/bau5.py` und `bau5.mjs` aus freien MakeHuman-Daten (CC0). Liegt nur im privaten Artefakt; ohne die Datei läuft das Spiel ohne Figuren
- `szenen.js`: Boxencrew, Flutlicht, Pokale und Siegerehrung
- `view3d.js`: 3D-Ansicht (three.js 0.147, MIT-Lizenz)
- `game.js`, `style.css`: Menüs, Rennbedienung, Autogalerie, Fotomodus, Speicherstand

Eigene Bilder in `bilder/` legen und in `data.js` bei `BILDER` eintragen.

`bilder/maini.jpg` (Foto für das Tutorial) liegt nur im privaten Artefakt, nicht in diesem öffentlichen Repo. Fehlt es, läuft das Tutorial ohne Bild.

## 3D-Modelle

Alle von Sketchfab, vereinfacht und neu lackiert, nur privat und nicht-kommerziell genutzt.

| Auto | Urheber | Lizenz |
| --- | --- | --- |
| BMW M4 GT3 | vecarz | CC BY-NC-SA 4.0 |
| Ferrari 296 GT3 | vecarz | CC BY-NC 4.0 |
| Ford Mustang GT3 | vecarz | CC BY 4.0 |
| Mercedes-AMG GT3 | VTX | CC BY-NC-SA 4.0 |
| Porsche 911 GT3 R | Ddiaz Design | CC BY-NC-SA 4.0 |
| Lamborghini Temerario GT3 | BMW'S Lost Proxy | CC BY 4.0 |
| McLaren 720S GT3 | Dave Love SketchFab | CC BY 4.0 |
| Aston Martin Vantage GT3 (2013) | OUTPISTON | CC BY-NC-SA 4.0 |

## Rennbild schnell und sauber

- Gemalt wird von vorn nach hinten (`renderOrder`): Autos, dann Strecke und Rasen, das Gelände zuletzt. Das Gelände liegt dicht an der Strecke etwas tiefer, damit es nicht durch den Rasen sticht.
- Bäume (`Umwelt.baumBild`): ein 3D-Baum wird beim Laden einmal fotografiert und steht dann als Bild auf gekreuzten Flächen.
- `tafel` in `view3d.js`: kleine Startnummer über den eigenen Autos und dem Rivalen, in der Verfolgeransicht nicht über dem eigenen.
- `werkVorrat` malt im Leerlauf je Aufruf ein Material der Werkstatt in ein winziges Bild. `isXRRenderTarget` sorgt dafür, dass dabei dieselben Programme wie am Bildschirm entstehen.

## Wiederholung (`wieder.js`)

- Schneidet Weg, Seite und Tempo aller Autos zehnmal je Sekunde in einen Ringspeicher mit. Bei einem eigenen Überholmanöver (`merke`) wird daraus eine Szene, die besten drei bleiben (Platz, Rivale, letzte Runden).
- Nach dem Ziel spielt `bild` sie auf einer Kopie des Rennens ab (`Object.create`), das echte Ergebnis bleibt unberührt. Zwei Kameras: vor den Autos her, dann am Streckenrand in Zeitlupe. Danach folgt die Siegerehrung.
- Schatten: `shadowMap.render` in `view3d.js` tauscht nahe Autos nur für den Schatten gegen ihr leichtes Netz (rund 5.500 statt 27.000 Dreiecke).

## Menü, Truhen und flüssiges Fahren
- `menue.css`: Aussehen von Menü, Karten, Neuigkeiten, Laden und Truhen-Bühne. Akzente kommen aus der eigenen Teamfarbe.
- `truhe.js`: 3D-Truhen als Vorschaubild und als Bühne zum Öffnen. Der Ablauf (ein Tippen je Fundstück) steht in `game.js` bei „Truhe öffnen“. Die Beute ist schon vor der Bühne gutgeschrieben.
- Gesamtwertung: `fRat`, `aRat`, `tRat`, `gRat` in `game.js`.
- Fahren: Die Rechnung läuft fest mit 60 Schritten je Sekunde, `View3D.gleiten` macht daraus weiche Zwischenbilder für jede Bildrate. `View3D.messen` passt die Schärfe in Stufen an (runter und wieder hoch, mit fester Untergrenze), `View3D.vorbereiten` lädt alles vor dem Start.

## Entscheidungen im Rennen (`aktion.js`, `aktion.css`)

- **Duelle:** Nah an einem Gegner wird es Zeitlupe. Kein Zufall: `Sim.lage` misst Kurve, Tempo, Reifen und Linie, `Sim.passt` bewertet den gewählten Zug, dazu kommt der selbst getroffene Bremspunkt. `Sim.duell` bringt den Ausgang auf die Strecke. Auch Fahrfehler und Defekte der eigenen Autos folgen nur aus Reifen, Tempo und Motormodus, mit Warnung am Funk.
- **Boxenstopp:** Vier Räder, viermal im grünen Bereich tippen. **Boost:** Balken im Grünen stoppen, je genauer, desto stärker und länger.
- **Überraschungen:** Etwa eine je Runde (Trümmer, Rauch, Schauer, Teamstreit und mehr), dazu Safety-Car, Regen und Erinnerung an den Pflichtstopp.
- **Aufträge** mit Münzen und Boost als Lohn.
- **Zu zweit:** Geteiltes Bild am selben Gerät, jeder hat ein Auto. Hochkant oben und unten, quer links und rechts. Tasten A, S, D, W und J, K, L, I.
- „Ingenieur entscheidet“ schaltet Duelle, Boxenspiel, Boost-Balken und Fragen ab. Je Fahrer ist höchstens ein Fenster offen.
- **Flaggen:** Band ganz oben, Leuchttafeln an der Strecke und Farbe auf der Karte. Gelb gilt nur an der Stelle (Dreher, Trümmer, stehendes Auto), Safety-Car und Rot überall. Rot kommt höchstens einmal je Rennen, bei schwerem Unfall oder zu viel Regen, mit freier Reifenwahl und Neustart (`Sim.rot`, `Sim.neustart`).
- **Abstand im Feld:** `luft` in `sim.js`. Etwa ein Drittel der Gegner greift je Runde an, der Rest hält Abstand.
- **Qualifying (`quali.js`):** eine Runde je Fahrer, vier Kurven, ohne Zufall. Drücken, wenn der Zeiger im Balken auf Grün steht. Geisterauto = Zeit des Schnellsten. Sonst gilt die Zeit vom Ingenieur.
- **Gegner:** drei Stärken (`STUFEN` in `game.js`), Fahrweisen in `data.js` (`ARTEN`, für das Spiel ausgedacht). `st.zuege` merkt sich die letzten Züge, `st.groll` harte Treffer.
- **Funkstimme (`stimme.js`):** Sprachausgabe des Geräts. Ohne deutsche Stimme bleibt es beim Text. Im Tutorial wird nichts vorgelesen.
- **Schäden:** `beule` in `lack.js` knickt Ecken ein, bricht Frontteile und den halben Heckflügel ab und zeichnet Kratzer.

## Rennbild, Box und Trailer

- Schärfe: Auf dem Handy wird nur der sichtbare Teil über dem Bedienfeld gerechnet, dafür in höherer Auflösung. Boden, Asphalt und Gras haben eine feine Körnung (`Umwelt.fein`).
- `fans.js`: 3D-Zuschauer in vier Feinheiten (18 bis rund 500 Dreiecke), die sich im Shader bewegen. Gesicht, Trikotmuster, Hosen und Ärmel malt der Shader, ohne Bilder. `v3.jubel` lässt sie springen (Überholen, Ziel).
- `boxen.js`: Boxengebäude aus echten Bauteilen, eine Garage je Auto, Boxenmauer und Kommandostände.
- `trailer.js`: Mini-Trailer bei der Einfahrt (vier Einstellungen, antippen überspringt ihn), hohe Kamera bei Duellen und Überraschungen.
- `sim.js`: Die Autos fahren im Bogen auf ihren Platz und bleiben die ganze Zeit auf Asphalt.
- Entscheidungen liegen auf dem Bedienfeld, zu zweit auf der Karte des jeweiligen Spielers.
- Bewegung: `Szenen.tritte` lässt Fahrer über feste Fußpunkte zum Podium gehen (Treppe, Stufe, Drehen auf der Stelle). Fans heben die Arme vor dem Körper, ihre Stimmung läuft weich nach.
- `training.js`: 3D-Übungen über dem Menü: Boxenstopp selbst machen, Kartrunde (trocken und nass), Kart-Sichtung und das Gespräch in der Halle. Kennt keine Spielregeln, meldet nur Ergebnisse zurück.
- `team.js`, `team.css`: Regeln und Seiten dazu, ohne Zufall im Ergebnis.
  - Laune je Fahrer (0 bis 100) gibt −4 bis +4 auf alle Fahrerwerte. Sie folgt aus Rennen und Gesprächen. Was gut ankommt, steht in `CHAR` (Charakter) und `LAGE` (Situation).
  - Freundschaft im Duo (−100 bis 100): ab 40 gibt es +2, ab −40 gibt es −2.
  - Nachwuchs: Sichtung, Training und Aufstieg. Aufsteiger stehen in `st.junior` und werden beim Laden hinter die 21 Grundfahrer in `TALENTE` gehängt.
  - Boxencrew: drei Stationen mit je acht Stufen. Jede Stufe macht den Stopp im Rennen 0,07 s schneller.
- `hofbau.js`: Außengelände der Zentrale: Gebäude, Baustellen, Truck und die Teststrecke ringsum (`BAHN`: normale Runde und Weg durch die Boxengasse, `lebt` fährt die Autos). Fertige Teile bleiben in `zentrale.js` (`behalte`) liegen, solange Teamname und Farben gleich sind
- `zentrale.js`: 3D-Bühnen fürs Teamleben: Gelände mit sieben Gebäuden (Stufe 0 bis 5), Innenräume, Büro und Pressesaal. Baukasten `bau()` macht aus vielen Klötzen ein Netz.
  Die Oberflächen (Putz, Trapezblech, Beton, Holz, Metall, Stoff) rechnet ein Shader aus dem Attribut `art`, Fenster zeigen gerechnete Räume (`glas`). `W.bau` nutzt auch die Halle in `training.js`.
- `koepfe.js`: erfundene Leute mit Gesicht (Abstandsfunktion, abgetastet als Kugel), Mimik als Morphs, gemalte Alltagskleidung auf dem Körper aus `mensch.js`. `vorrat()` rechnet die Köpfe im Menü in 4-ms-Häppchen vor.
- `geschichten.js`, `zentrale.css`: Regeln und Texte. Nach jedem Karriererennen kommt etwas: nach dem Samstag eine Geschichte (`G`), nach dem Sonntag eine Pressekonferenz (`FR`). Jede Antwort hat eine feste Wirkung (`wirke`): Münzen, Beliebtheit, Laune, Freundschaft, Trainingstage, Fahrerwerte und Rivale im nächsten Rennen. Fortsetzungen stehen in `st.folge`, Versprechen in `st.ziel2`. Alle Personen sind erfunden, echte Fahrer sagen nichts.

## Ruhiges Menü und neue Karriere

- `menueLaden()` bereitet Kisten, Vorschaubilder, Auto und Werkstatt hinter einem kurzen Ladebalken vor. Solange sich das Auto dreht (`autoDa()`), läuft keine Nebenarbeit. Reste werden nur auf den anderen Seiten und beim Laden eines Rennens erledigt.
- Das Menü hat eine eigene Schärfe (`setzMenue`, `menueMessen`), getrennt von der im Rennen. Schafft das Gerät keine 60 Bilder, wird sie schrittweise kleiner und das Spiegelbild fällt weg.
- „Neue Karriere“ steht auf der Seite Karriere: Team, Marke, Farben und Muster wählen, dann bestätigen. Die bisherige Karriere bleibt in `st.alt` liegen und lässt sich zurückholen. Es gibt immer genau eine solche Sicherung.

## Tankfenster

- Statt eines Balkens steht im Pult ein Knopf mit dem Füllstand: weiß reicht mit Normal, gelb muss sparen, rot reicht auch mit Sparen nicht.
- Das Fenster zeigt je Motorstufe die Reichweite in Runden, was bis ins Ziel fehlt und einen Rat. Die Stufe lässt sich dort direkt umschalten. Boosts und Safety-Car sind nicht eingerechnet.
- Rennen und Anzeige nutzen dieselbe Formel (`Sim.verbrauch`).

## Leistung und Seite vor dem Rennen

- Fans und Fahnen werden nur gezeichnet, wenn ihr Block im Bild ist (`frustumCulled`, bei Instanzen in three.js sonst aus). Schatten: entfernte Autos nutzen `wurf()` mit rund 60 Dreiecken, Menschen die einfachste Stufe, die Kante braucht 4 Abfragen.
- Menü: Spiegelbild mit einfachem Stoff, kein Neuzeichnen unter offenen Fenstern. „Grafik“ (Karriere, unten): Auto, Schön, Flüssig, gespeichert je Gerät (`setzGrafik`).
- `vorstart.js`/`vorstart.css`: Seite vor dem Rennen ohne Scrollen. `plan()` rechnet mit den Reifenwerten der Simulation alle Strategien mit ein oder zwei Stopps durch, die beste Startwahl bekommt den orangen Schimmer (`.tipp`).
- Tag oder Nacht und Wetter werden ausgelost (`los_`), in der Karriere fest je Rennen, damit neu öffnen nichts ändert.
- `auszug.js`: Der Weg ins Rennen. `#laden.tor` ist ein Garagentor in Teamfarbe, die Lämpchen zeigen den Ladestand. Danach rollt das eigene Auto aus seiner Garage (`Auszug`, 4,7 Sekunden, überspringbar, aus bei `st.trailer===false` oder wenig Bewegung). `Startampel`: Wer schnell auf Grün drückt, bekommt über `Sim.starten` Schwung für bis zu drei Autos, ein Frühstart kostet Plätze. Kein Zufall. Zu zweit hat jeder einen Knopf (W und I).
- Aktionskarten gibt es nicht mehr. Alte Spielstände mit `hand` und `hand2` laden weiter, die Felder werden ignoriert.
- `formen.js`: weiche Körper aus Querschnitten (Karts, Truck)
- `werkhalle.js`: Halle mit vier verschiedenen Wänden, Dach, Toren, Hebebühne und Radwechsel. Genutzt von `training.js` und den Räumen in `zentrale.js`
- `index.html` lädt alle Dateien mit `?v=…`. Die Zahl bei jeder Änderung erhöhen, sonst mischt der Browser alte und neue Dateien
- `raeume.js`, `raeume.css`: Akademie (Simulatoren, Modellrennbahn, Ampelduell), Fanshop (Kasse als Aufgabe) und Entwicklungszentrum (Motor, Windkanal, Reifen; Ausbau über `karriere.js`). Münzen aus den Aufgaben gibt es einmal je Rennen (`st.raumLohn`)
- `raumspiele.js`: Haupthalle, Boxencrew, Fitnessraum und Pokalmuseum mit je einer Aufgabe. Belohnungen (`LOHN`, bester Versuch je Rennen) stehen in `geschichten.js`
- `werkbank.js`, `werkbank.css`: Werkstattseite. Übersicht mit Scanner (`werk.js`, Bereich `alles`), Regal mit sechs 3D-Teilen (`Werk.modell`), Wischen, Einbauen am Auto
- `boxenteam.js`: Boxenteam mit 18 erfundenen Leuten (`BOXE` in `data.js`), Karten aus Kisten, Aufstellung per Tippen oder Ziehen, Probelauf. Wirkung auf die Standzeit in `plus()` und `zeit()`
- `rennkarte.js`: Streckenkarte im Rennen, gekippt mit Seitenwand. Antippen wechselt zwischen ganzer Strecke und Mitfahren
- `ergebnis.js`, `ergebnis.css`: Rangliste im Rennen, Anzeige für die schnellste Runde, Zieleinlauf und Ergebnisseite
- `pass.js`: Belohnungspass als Leiste
- `landkarte.js`: Karriereseite als 3D-Landschaft. Baut sich schrittweise auf (`Land.vor`), wird im Rennen freigegeben (`Land.weg`). Ohne WebGL zeigt `karriere.js` die flache SVG-Karte
- `karriere.js`/`karriere.css`: Karriereseite mit Landkarte und Team-Truck, Vertrag, Halten unterwegs, Auto-Entwicklung, Angeboten anderer Marken, Fahrerakten, Abschied und Ruhmeshalle. Stand in `st.kar` (entsteht bei alten Spielständen von selbst). Alles hat eine feste, vorher sichtbare Wirkung, kein Glück.
- `karte.js`: Länderumrisse aus Natural Earth (gemeinfrei).
- `landleben.js`: Leben auf der 3D-Karrierekarte (Verkehr, Rennautos, Schiffe, Windräder, Wahrzeichen, Tiere, Ballons, Streckenausstattung). Wird von `landkarte.js` aufgerufen, Kleines ist nur in der Nähe sichtbar
- `boxenplatz.js`: Umgebung der Boxenteam-Seite (Garage, Nachbarboxen, bemalter Boden, Ampel), wird von `boxenteam.js` aufgerufen
- `kalender.js`, `kalender.css`: Karriere-Kalender auf der Startseite: Tage laufen lassen, zwei Trainingstage je Woche, Zwischenfälle, Abfahrt, Rennwochenende (feste Folgen, kein Zufall)
- `vorfaelle.js`: 39 Zwischenfälle rund um Team und Auto mit festen Folgen, dazu die Bühnenbilder auf der Startseite
- `streckentisch.js`: Strecke in klein vor dem Rennen, Gelände im Stil der Karrierekarte, echte Rennautos aus `autoCache`, Wetter und Testrunde (Bedienung in `vorstart.js`)
- `testtag.js`: Trainingstag mit Start, Slalom und Vollbremsung, selbst fahren oder simulieren, dazu die Trainingsstufen der Fahrer
- `klang.js`, `klang.css`: berechnete Motorklänge je Marke, Lautstärke, drei eigene Musikstücke fürs Menü
- `ausbau.js`, `ausbau.css`: Seite Teamzentrale mit sechs Gebäuden als 3D-Modell, je zehn Ausbauten (5 und 10 groß), Preise, Wirkung und Umrechnung alter Spielstände
- `halle.js`: gemeinsame 3D-Halle mit Leinwand für Fahrerlager, Tabelle, Legenden, Entwicklung, Nachrichten, Galerie und Talente (`raum`, `text`, `kamera`)
- `ladenbau.js`, `laden.css`: Laden als 3D-Raum mit Kisten auf Podesten. `fahrerlager.js`: Fahrer- und Nachwuchsseite
- `schau.js`, `schau.css`: Tabelle, Legenden, Entwicklung, Nachrichten und Galerie. Zeigt nur an, die Regeln stehen in `game.js` und `karriere.js`
- `talente.js`, `talente.css`: Talentbaum je Fahrer (`st.tal[nr]`: Fahrstil `s`, Stufen `t`, ausgegeben `a`, Zusatzpunkte `x`). Vier Fahrstile mit je 13 Talenten, je Ansicht eine Strecke (`WEGE`, `ORT`). Punkte zählen aus Rennen, Podien, Fahrerstufe und drei Spezials in einem Rennen. Die Wirkung steht in `sim.js` (`tl`), `quali.js`, `aktion.js` und für Münzen in `rennen` und ist nie zufällig. Der Fahrstil gibt ein Spezial (`Sim.lade`, `Sim.spezial`, Knopf `.spez`, Taste E, zu zweit E und O)
- `helm.js`, `helm.css`: Helmstudio (14 Muster, 20 Farben, Visier, Zeichen). Stand in `st.helm[nr]`, ein Teil der Muster wird durch Rennen, Podien und Siege frei
- `duell.js`: Team-Duell der beiden eigenen Fahrer über die Saison (`st.saison.td`), gewertet werden Ziel, Startplatz, schnellste Runde und bester Stopp
- `foto.js`: Foto-Auftrag im Fotomodus. Fünf feste Kriterien geben Sterne, der Lohn zählt je Rennen einmal. Das Album liegt nur auf dem Gerät (`localStorage`, Fach `dtm-clash-fotos`)
- Tageszeit in der Teamzentrale: `himmel` und `tageszeit` in `zentrale.js`, Wahl in `st.hofZeit`. Die Jahreszeit kommt aus dem Kalendertag
