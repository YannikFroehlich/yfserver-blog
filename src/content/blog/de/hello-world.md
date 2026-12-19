---
title: Hallo Welt
description: Der Blog von yfserver.de ist online.
date: 2026-11-28
cover: ../../../assets/blog/hello-world/cover.webp
---

Hier entsteht der Blog zu yfserver.de: Notizen zu meinen Projekten, zum Homeserver dahinter und zu dem, was beim Basteln so schiefgeht.

Die Seite ist ein statischer Build mit [Astro](https://astro.build) und liegt auf Cloudflare Pages. Sie bleibt also erreichbar, auch wenn der Server zu Hause mal aus ist.

## So kommt ein Beitrag online

1. Markdown-Datei in `src/content/blog/de/` anlegen (englisch in `en/`, gleicher Dateiname).
2. Committen und auf `main` pushen.
3. Fertig, Cloudflare baut und veröffentlicht die Seite.

```md
---
title: Mein Beitrag
description: Ein Satz für die Übersicht.
date: 2026-12-01
---

Text in Markdown …
```
