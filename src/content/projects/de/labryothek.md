Labryothek ist ein Horror-Labyrinth aus der Ich-Perspektive. Du suchst in einer verfluchten Bibliothek das goldene Buch, mit einer Fackel in der Hand und einem Geist im Nacken. Der Name verrät es schon: Labyrinth und Bibliothek.

## Was man im Spiel macht

- **Suchen:** Jedes Labyrinth wird neu erzeugt, mit geschwungenen und breiten Gängen, in drei Schwierigkeiten. Farbige Schlüssel öffnen die passenden Türen, eine Minimap und ein Hinweisweg helfen, wenn man feststeckt.
- **Räume entdecken:** Lesezimmer, Kaminzimmer, Archiv, Wintergarten, Studierzimmer und Statuensaal, alle mit eigenen Möbeln.
- **Licht hüten:** Die Fackel brennt nach zwei Minuten herunter. Dann muss man ein Feuerzeug finden. Im Dunkeln sieht der Geist einen dafür schlechter.
- **Verstecken:** Auf gerader Strecke ist der Geist schneller. Abhängen lässt er sich nur um Ecken, im Schrank oder unter einem Tisch.
- **Leise sein:** Tilda, der zweite Geist, ist blind. Sie hört dafür viel weiter und jagt jedes Geräusch.
- **Türme erklimmen:** Drei oder vier Etagen mit eigenem Grundriss, verbunden durch breite Treppen. Das goldene Buch liegt ganz oben.
- **Vergleichen:** Jeden Tag gibt es drei Labyrinthe, die für alle gleich sind. Mit einem Karten-Code lässt sich jedes Labyrinth noch einmal spielen.
- **Das Tagebuch finden:** Zwölf Seiten des Archivars liegen in den Regalen verteilt.

Beim ersten Start fragt das Spiel nach Sprache, Helligkeit, Grafik und Lautstärke und bietet ein kurzes Tutorial an. Es gibt sieben Sprachen, und alle Tasten lassen sich ändern, auch für Controller.

## Wie es gebaut ist

- **Echte Geometrie aus Code:** Regale mit einzelnen Büchern, Mauern, Schränke und Holzdecken setzt das Spiel selbst zusammen. Auch Spielfigur, Fackel, Geist und Möbel werden von Skripten erzeugt, zum Teil mit Blender.
- **Berechneter Klang:** Die Musik im Hauptmenü und fast alle Geräusche entstehen aus Code, nur Schritte und Schlüssel sind echte Aufnahmen.
- **Regeln getrennt von der Grafik:** Labyrinthe, Schlüssel und Geist laufen in einer eigenen Bibliothek ohne Grafik und werden automatisch getestet.
- **Für schnelle und langsame Rechner:** Vier Grafikstufen und Upscaling mit FSR. Was hinter Regalen verschwindet, wird nicht gezeichnet.

## Technik

Godot 4.7 mit C#. Tests, die fertige Windows-Version und das Release entstehen in GitHub Actions. Angefangen hat das Spiel als Azubi-Projekt in WPF, die ganze Geschichte steht im [Blogbeitrag](/blog/labryothek/).
