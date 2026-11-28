# yfserver-blog

Blog at [yfserver.de](https://yfserver.de), German and English. Static site built with [Astro](https://astro.build), hosted on Cloudflare Pages. A push to `main` is the deploy.

## Writing a post

Add `src/content/blog/de/<slug>.md` (German, URL `/<slug>/`) and/or `src/content/blog/en/<slug>.md` (English, URL `/en/<slug>/`). The same file name in both folders links the two versions in the language switch.

```md
---
title: My post
description: One sentence for the post list and search engines.
date: 2026-12-01
draft: true   # optional: only visible with `npm run dev`
---
```

## Local

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Design

`public/yfserver/` is a copy of the yfserver design system (source: `design/` in the private repo `yfserver-infra`). Copy it again after changes there. Pages use `.yf-head`, `.yf-posts`, `.yf-prose`. After a design change bump `?v=` in `src/layouts/Base.astro` (Cloudflare caches the CSS).

## Hosting

Cloudflare Pages, connected to this repo: build command `npm run build`, output directory `dist`. Custom domain `yfserver.de`; `www.yfserver.de` redirects to it (zone Redirect Rule "Redirect from WWW to root"). Preview: `yfserver-blog.pages.dev`.
