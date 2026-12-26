# yfserver-blog

Portfolio and blog at [yfserver.de](https://yfserver.de), German and English. Static site built with [Astro](https://astro.build), hosted on Cloudflare Pages. A push to `main` is the deploy.

## Projects

Home page `/` shows the portfolio. All project data (name, summary in de/en, tech, links, group, `featured`) lives in `src/data/projects.ts`, together with the tech stack and the career list (empty = section hidden). Featured projects get a page `/projects/<slug>/` with text from `src/content/projects/<de|en>/<slug>.md`; icons are in `public/icons/`. Posts live under `/blog/`.

## Writing a post

Add `src/content/blog/de/<slug>.md` (German, URL `/blog/<slug>/`) and/or `src/content/blog/en/<slug>.md` (English, URL `/en/blog/<slug>/`). The same file name in both folders links the two versions in the language switch.

```md
---
title: My post
description: One sentence for the post list and search engines.
date: 2026-12-01
draft: true   # optional: only visible with `npm run dev`
---
```

Or write in the browser at [yfserver.de/edit/](https://yfserver.de/edit/) (owner only): saving creates a commit on `main`, including new images and the link preview.

## Local

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Design

`public/yfserver/` is a copy of the yfserver design system (source: `design/` in the private repo `yfserver-infra`). Copy it again after changes there. Pages use `.yf-head`, `.yf-posts`, `.yf-prose`. Links to files in `public/` go through `asset()` (`src/asset.ts`), which adds a content hash, so changed files never need a hard reload.

## Hosting

Cloudflare Pages, connected to this repo: build command `npm run build`, output directory `dist`. Custom domain `yfserver.de`; `www.yfserver.de` redirects to it (zone Redirect Rule "Redirect from WWW to root"). Preview: `yfserver-blog.pages.dev`.
