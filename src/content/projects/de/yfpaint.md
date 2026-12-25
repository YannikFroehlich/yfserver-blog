YFPaint ist eine Zeichen-App für Android-Handys und -Tablets, mit Finger oder Stift. Entwickelt habe ich sie auf einem Galaxy Tab S7+ mit S Pen. Handys bekommen eine eigene, kompaktere Oberfläche.

## Funktionen

- **Pinsel:** über 100 Vorlagen in zehn Gruppen, vom Bleistift bis zur Manga-Feder. Im Pinsel-Editor lassen sich Form, Körnung, Streuung, Druck und vieles mehr einstellen und eigene Pinsel anlegen.
- **Stift:** Die Strichbreite folgt dem Druck, die Seitentaste radiert, und der Handballen wird ignoriert.
- **Ebenen:** beliebig viele, mit 17 Mischmodi, Gruppen, Masken und Schnittmasken. Einstellungsebenen und Effekte wie Schlagschatten bleiben jederzeit änderbar.
- **Formen:** Den Stift am Strichende kurz ruhig halten, und aus dem Strich wird eine saubere Linie, Ellipse oder ein Rechteck.
- **Zeichenhilfen:** Lineal, Perspektive mit bis zu drei Fluchtpunkten, isometrisches Raster und Symmetrie bis zum Kaleidoskop.
- **Farben:** Farbrad, Farbharmonien und eigene Paletten, auch automatisch aus einem Bild.
- **Auswahl und Verformen:** Lasso, Zauberstab und Farbbereich, dazu Verzerren, Verformen und Verflüssigen.
- **Zeitraffer:** Jedes Bild nimmt beim Malen Einzelbilder auf und lässt sich als Video exportieren.
- **Export:** PNG, JPEG, WebP und PSD mit Ebenen. PSD-Dateien lassen sich auch öffnen.

## Nichts geht verloren

Das Bild wird zwei Sekunden nach jeder Änderung gesichert. Dazu entstehen automatisch Versionen, zu denen man zurückkann. Gelöschte Bilder bleiben 30 Tage im Papierkorb, und die ganze Galerie lässt sich in eine ZIP-Datei sichern.

## Technik

Kotlin ohne UI-Framework: eine `Activity`, eine eigene `View` und wenige AndroidX-Bibliotheken. Der laufende Strich wird in einen Front-Buffer gezeichnet, dazu kommt eine Bewegungsvorhersage, damit die Linie nah am Stift bleibt. Effekte laufen als AGSL-Shader auf der GPU.

Warum ich eine eigene Zeichen-App gebaut habe, steht im [Blogbeitrag](/blog/yfpaint/).
