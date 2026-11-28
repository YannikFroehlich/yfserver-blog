RoundRush ist eine Spielshow für Freunde im Browser: Einer erstellt einen Raum, alle anderen treten mit Code bei, ganz ohne Konto.

## Spiele

ABC-Spiel, SchätzRush, Bluff, Stadt-Land-Fluss, Montagsmaler, Schiffe versenken, Vier gewinnt, KartenRush und mehr. Dazu Tagesrätsel für allein wie WortRush, ein Wort des Tages nach Wordle-Art.

## Technik

- **Frontend:** Angular mit TypeScript und SCSS, läuft auf Handy und Desktop.
- **Backend:** Django mit Channels. Spielzustand und Runden laufen in Echtzeit über WebSockets, Redis verteilt die Nachrichten.
- **Betrieb:** Docker Compose mit Caddy, PostgreSQL, Redis und automatischen Backups. Konten optional über Keycloak.

Probier es aus: Raum öffnen, Link an Freunde schicken.
