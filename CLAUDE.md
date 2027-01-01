# Notizen für neue Sitzungen

Antworten bitte auf Deutsch, kurz und in einfachen Schritten. Der Nutzer hat Claude Pro.

Änderungen an dieser Notizdatei dürfen direkt in den Hauptzweig `main` (vom Nutzer erlaubt). Das gilt nur für diese Datei.

## Geplant: Control Center für den PC (noch nicht gebaut)

Windows-Programm, modern, clean, kreativ. Soll in ein eigenes GitHub-Projekt, getrennt von der Streaming-Zentrale.

**Ablauf:** Zuerst Farbpalette mit Anwendungsbeispiel zeigen. Erst nach Zustimmung bauen.

### Wünsche
- **Sounds:** Lautstärke je App, wie EarTrumpet
- **Leistung:** PC-Werte anzeigen, Pop-up bei Auffälligkeiten
- **Streaming-Zentrale** als eigener Bereich
- **Social:** Buttons für Instagram (startet auf dem eigenen Profil), TikTok, YouTube, Twitch. Seiten im Programm normal benutzen, angemeldet bleiben. Keine Statistiken gewünscht.
- **Management:** fragt alle 3 Stunden, ob es den PC prüfen soll. Ja: prüfen, Ergebnis melden, Aufträge für den Handwerker anlegen. Nein: nach 3 Stunden wieder fragen.
- **Handwerker:** Liste mit Aufträgen. Der Nutzer klickt einen an, der Handwerker erledigt ihn mit vollen Rechten (PC sauberer, schneller).

- **Hintergrund:** Minimiert läuft das Programm weiter. Meldungen kommen als Windows-Pop-up auf dem Desktop, nie als Frage in der App. Die App öffnet der Nutzer nur, wenn er etwas machen will, z. B. den Handwerker losschicken.
- **Autostart:** startet automatisch mit Windows.

### Design
- Gewählt und bestätigt: **Tiefsee** (dunkel, blau, Menü links), aber ruhig, clean, professionell. Nichts Grelles oder Knalliges.
- Entwürfe: https://claude.ai/artifact/7cNLJCw8TEfimwEcXuQ1rC (Seite „Deine Auswahl“)
- Grund #111823, Fläche #1a2331, Text #e8edf4, Hauptfarbe #9db4cf, Knöpfe #28344a
- Felder mit wichtigen Werten färben sich stufenlos: grün (gut), gelb (mittel), orange, rot (schlecht), in gedämpften Tönen. Ein Wort wie „Gut“ steht immer dabei.

### Sicherheitsregeln (vom Nutzer bestätigt)
- Management liest nur, Änderungen macht nur der Handwerker nach Klick
- Vor Systemänderungen Wiederherstellungspunkt anlegen
- Persönliche Dateien nie ohne Extra-Nachfrage löschen

### Offen
- Windows 10 oder 11, Grafikkarte (schaut der Nutzer zuhause nach)
