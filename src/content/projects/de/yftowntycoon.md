YFTownTycoon ist ein Städtebauspiel im Mittelalter. Du beginnst mit einem Rathaus auf der grünen Wiese und führst den Ort über neun Ränge bis zur Kaiserstadt. Mit Version 24 ist aus dem isometrischen 2D-Spiel eine komplette 3D-Welt geworden.

## Was man im Spiel macht

- **Bauen:** 100 verschiedene Bauten, von der Straße bis zum Weltwunder Himmelsturm. Häuser wachsen in sechs Stufen, wenn ihre Bewohner bekommen, was sie brauchen.
- **Wirtschaft:** 37 Waren in Produktionsketten wie Weizen, Mehl, Brot. Lastkarren bringen sie zum nächsten Lager, Schiffe und Nachbarstädte kaufen und verkaufen.
- **Stadtviertel:** Stehen viele Gebäude einer Art beisammen, entsteht ein Viertel mit eigenem Namen und Bonus.
- **Politik:** Volk, Klerus und Krone stellen Anliegen und vergeben Privilegien. Dazu kommen Steuern, Gesetze, Ratswahlen und, wenn es schlecht läuft, Aufstände.
- **Gefahren:** Brände, Seuchen, Hochwasser, Räuber, Belagerungen, Piraten und ein Lindwurm.
- **Minispiele:** Glocken gießen, Kegeln, Schützenfest und ein Irrgarten.
- **Vermächtnis:** Jeder Rang bringt Ruhm für Erbstücke, mit denen alle späteren Städte besser starten.
- **Fotomodus:** Uhrzeit und Jahreszeit frei wählen oder die Stadt im Zeitraffer noch einmal wachsen lassen.

Es gibt freies Spiel auf sechs Landschaften, 14 Szenarien, einen Kreativmodus und 148 Erfolge. Das Spiel läuft offline, ohne Werbung und ohne Käufe.

## Wie es gebaut ist

- **Alles aus Code:** Kein Modell stammt aus einem 3D-Programm. Ein kleiner Baukasten setzt Häuser, Bürger, Tiere und Schiffe beim Start in GDScript zusammen, Texturen und Symbole malen eigene Werkzeuge.
- **Schnell genug für Tablets:** Eigene Shader für Licht, Schatten, Wasser und Schnee, drei Grafikstufen und eine Auflösung, die auf langsamen Geräten von selbst sinkt.
- **Musik:** Sechs Stücke als Notentext. Ein Python-Werkzeug mit eigenen Instrumenten und Hallraum macht daraus nahtlose Schleifen.
- **Simulation getrennt von der Darstellung:** Die gesamte Wirtschaft läuft ohne Grafik und lässt sich dadurch automatisch testen.

## Technik

Godot 4.7 mit GDScript und dem OpenGL-Renderer. Tests, signierte APK und Release entstehen in GitHub Actions, der YFAppstore übernimmt jede neue Version von selbst.
