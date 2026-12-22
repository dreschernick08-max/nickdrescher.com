# Nick Drescher – Interactive Portfolio

## Starten
ZIP vollständig entpacken und index.html öffnen. Für YouTube und eine zuverlässige Videowiedergabe die Seite über HTTPS oder einen lokalen Webserver öffnen (z.B. python3 -m http.server 8000). Die Seite ist als statische Website fertig gebaut; keine npm-Installation, keine externen Bibliotheken und kein Build-Schritt zum Hosten nötig.

## Navigation
- Schmale, hochformatige Projektvorschauen in einem kompakten Streifen. Am Desktop sind alle sieben Projekte sichtbar; beim Hover weitet sich eine Vorschau sanft, skaliert leicht in der Höhe und zoomt ins Motiv. Alle öffentlichen Seiten und Projektfenster nutzen denselben dunkelgrauen Hintergrund. Auf dem Handy sind alle sieben Projekte ohne horizontales Wischen oder Scrollen gleichzeitig sichtbar: vier oben, drei unten; im Querformat ein Streifen.
- Ein Klick auf das Werk öffnet das Projektfenster. Videos stehen zuerst, darunter die zugeordneten BTS-Bilder und ggf. Auszeichnungen. Bilder lassen sich vergrößern. Esc oder × schließt das Fenster.
- Spider-Man ist ein lokales MP4 (Originalbild H.264, Audio AAC), die übrigen sechs Filme behalten ihre bisherigen YouTube-IDs. YouTube wird erst nach zusätzlichem Klick geladen; der Player wird beim Schließen entfernt.
- Fotografie, Vorstellung, Kontakt und die bestehenden rechtlichen Seiten bleiben erreichbar. Die alten Projektanker #project-1 bis #project-6 bleiben unverändert.

## GitHub und Vercel
Im bestehenden Repository die entpackten Inhalte ins Hauptverzeichnis hochladen (index.html direkt neben assets). Überschreiben statt vorher alles zu löschen. Bestehende CNAME-Datei, .github und Domain-Einstellungen beibehalten. Die Datei .nojekyll gehört mit ins Repository. Der statische Host muss das Hauptverzeichnis veröffentlichen. Auf Vercel das bestehende Repository synchronisieren; kein Framework und kein Build-Kommando erforderlich.

Das ZIP selbst nicht als einzelne Datei in das Repository hochladen. Es wurde separat erstellt; die alte Version wurde nicht überschrieben und es wurde nichts live veröffentlicht.

## Projekte ergänzen
In content.json besitzt jedes Projekt einen stabilen slug / anchor, name, title, category, year, image (Originalcover), optional cover (Galerieausschnitt), id (YouTube-ID) oder video (lokale MP4-Datei), bts (Liste der Projektbilder), optional awards und award_text sowie note. Bildpfade sind relativ zum Hauptordner. Nach Änderungen python3 build.py ausführen. Die fertigen HTML-Seiten und die neuen Assets hochladen. Das alte editor.html kann Bilder austauschen; die Gallery-Cover (gallery-*.jpg) sind separate Bildausschnitte und müssen bei Bedarf mit aktualisiert werden.

## Hinweise
Die alten BTS-Zuordnungen wurden aus der vorherigen Version übernommen und beruhen teilweise auf visueller Zuordnung. Nicht zuordenbare Bilder bleiben im bestehenden BTS-Archiv, das unter Info & Kontakt verlinkt ist. Die zwei Urkunden und das Verleihungsfoto für Das Spiel der Rente stammen aus Nicks Upload. Der Preis ist als Auszeichnung für den Film/das Team angegeben, nicht als persönlicher Einzelpreis. Die Bilder sind in voller Auflösung vergrößerbar. Vor einer öffentlichen Veröffentlichung bitte Bildrechte sowie Namen/Unterschriften auf den Urkunden, Kontaktdaten und Rechtstexte prüfen. Die Rechtstexte wurden übernommen, nicht rechtlich geprüft. YouTube-Wiedergabe hängt von externer Verfügbarkeit ab.
