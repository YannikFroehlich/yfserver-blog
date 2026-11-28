Nexora turns configurable web components into ready-to-use overlays for live streams.

## How it works

An overlay is designed in the browser, Nexora generates a fixed URL for it, and that URL goes into OBS as a browser source. Content and design are then changed directly in Nexora, the URL in the scene stays the same.

## Examples

Spotify now playing, challenge progress, counters and more widgets, each with its own design.

## Tech

Django with SQLite in Docker, overlays as lightweight browser pages. High test coverage and Playwright browser tests in GitHub Actions. Sign-in via Keycloak.
