YFTownTycoon ist ein Aufbauspiel im Mittelalter. Du suchst dir ein Stück Land aus, setzt das Dorfzentrum mit seinem kleinen Lager, und fünf Siedler legen los. Mit Version 25 ist es ein neues Spiel geworden: kein Raster mehr, sondern ein Dorf, das von selbst wächst.

## Was man im Spiel macht

- **Bezirke malen:** Mit dem Finger legst du fest, wo gewohnt, gefällt, aufgeforstet, gejagt oder gepflastert wird. Im Wohnbezirk bauen sich die Leute ihre Häuser selbst.
- **Frei bauen:** Gebäude stehen, wo und wie gedreht du willst. Zu jedem Haus führt ein Weg, weitere entstehen dort, wo die Leute wirklich gehen.
- **Leute:** Jeder Bewohner hat Namen, Arbeit, Zuhause, Bedürfnisse und Laune. Leibeigene steigen zu Bürgern und Stadtbürgern auf, dazu kommen Ordensleute und Soldaten.
- **Wirtschaft:** 36 Waren, die alle getragen werden: vom Weizenfeld zur Windmühle, zur Bäckerei und auf den Marktstand.
- **Monumente:** Kirche, Herrenhaus, Taverne, Burg, Stadtmauer, Kloster und Marktplatz setzt du Teil für Teil zusammen.
- **Stände:** Pracht bringt Einfluss bei Volk, Krone und Klerus, und Einfluss schaltet Neues frei. Insgesamt gibt es 47 Fortschritte.
- **Über das Dorf hinaus:** Handel mit sechs Städten, Soldaten auf Feldzügen und neues Land zum Dazukaufen.
- **Fotomodus:** Tageszeit frei wählen und das Dorf in Ruhe ansehen.

22 Aufgaben führen durch die ersten Wochen, wer will, baut ohne Kosten frei. Es gibt vier Landschaften, die jedes Mal neu entstehen, und Platz für acht Dörfer. Das Spiel läuft offline, ohne Werbung und ohne Käufe.

## Wie es gebaut ist

- **Alles aus Code:** Kein Modell stammt aus einem 3D-Programm. Ein kleiner Baukasten setzt Häuser, Leute, Tiere und Bäume beim Start in GDScript zusammen, Texturen und Symbole malen eigene Werkzeuge.
- **Schnell genug für Tablets:** Eigene Shader für Licht, Schatten, Boden und Wasser, drei Grafikstufen und eine Auflösung, die auf langsamen Geräten von selbst sinkt.
- **Musik:** Die Stücke liegen als Notentext vor. Ein Python-Werkzeug mit eigenen Instrumenten und Hallraum macht daraus nahtlose Schleifen.
- **Simulation getrennt von der Darstellung:** Das ganze Dorf läuft auch ohne Grafik. So prüfen automatische Tests die Wirtschaft, und ein Bot baut ganze Dörfer auf, um das Gleichgewicht zu testen.

## Technik

Godot 4.7 mit GDScript und dem OpenGL-Renderer. Tests, signierte APK und Release entstehen in GitHub Actions, der YFAppstore übernimmt jede neue Version von selbst.
