---
title: Hello world
description: The yfserver.de blog is online.
date: 2026-11-28
cover: ../../../assets/blog/hello-world/cover.webp
---

This is the blog of yfserver.de: notes on my projects, the home server behind them and whatever goes wrong while tinkering.

The site is a static build with [Astro](https://astro.build) hosted on Cloudflare Pages, so it stays up even when the server at home is off.

## How a post goes live

1. Add a Markdown file to `src/content/blog/en/` (German in `de/`, same file name).
2. Commit and push to `main`.
3. Done, Cloudflare builds and publishes the site.

```md
---
title: My post
description: One sentence for the list.
date: 2026-12-01
---

Text in Markdown …
```
