Nexora macht aus konfigurierbaren Web-Komponenten fertige Overlays für Livestreams.

## So funktioniert es

Ein Overlay wird im Browser gestaltet, Nexora erzeugt dafür eine feste URL, die in OBS als Browserquelle eingebunden wird. Inhalt und Design ändern sich danach direkt in Nexora, die URL in der Szene bleibt gleich.

## Beispiele

Spotify-Anzeige, Challenge-Fortschritt, Zähler und weitere Widgets, jeweils mit eigenem Design.

## Technik

Django mit SQLite in Docker, Overlays als leichte Browserseiten. Tests mit hoher Abdeckung und Playwright-Browsertests in GitHub Actions. Anmeldung per Keycloak.
