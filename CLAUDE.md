# yfserver-blog

Portfolio and blog at **yfserver.de** (German `/`, English `/en/`). Astro, static output, hosted on Cloudflare Pages (project `yfserver-blog`). **A push to `main` goes live** within about a minute, there is no staging: build locally first (`npm run build`).

## Where things are

- `src/data/projects.ts`: all projects (name, de/en summary, tech, links, group, `featured`), tech stack and career list (empty list hides the section).
  - `name` is always the exact GitHub repo name (exception: the homeserver card, its repo `yfserver-infra` is private).
  - `repo` only for public repos; private ones show "Code privat".
  - Claims in summaries must come from the project's README or code, not guesses.
- Screenshots: `public/screens/<slug>-<n>.webp` (16:9, 1600x900, dark mode), captions in the project's `screens` list in `projects.ts`. Taken from local demo instances with fictional data or as a guest, never from real accounts (personal data). After adding screenshots run `python scripts/screens.py`: it writes the 800 px copies (`<name>-800.webp`) the gallery's `srcset` serves to phones.
- `src/content/projects/<de|en>/<slug>.md`: text of the detail page `/projects/<slug>/`, only for `featured` projects. Icons in `public/icons/`.
- `src/content/blog/<de|en>/<slug>.md`: posts under `/blog/<slug>/`. Same file name in both folders = translations. `draft: true` hides a post in the build. Every post needs a `cover` in the frontmatter (the build fails without one), shown in the post and in the list: `python scripts/cover.py <slug> <#color> <image> [<image>]` builds it from screenshots or app icons as `src/assets/blog/<slug>/cover.webp`, the same file for both languages. Images: put them in `src/assets/blog/<slug>/` and link them in Markdown with a relative path; Astro hashes and compresses them, a click opens the large view with the alt text as caption. Screenshots only with sample data.
- `src/pages/[...path].astro`: every route in one file; `src/components/Home.astro`: the portfolio home page; `src/layouts/Base.astro`: header, footer, language switch.
- Large view of images (project screenshots, posts, `/apps/`): `public/yfserver/yf-lightbox.js` from the design system; which links open it is in `[...path].astro`.
- `src/i18n.ts`: UI strings for both languages, name, contact e-mail, GitHub link.
- `public/_redirects`: Cloudflare Pages redirects (old URLs).
- `public/og-de.png` / `og-en.png`: link preview images (Open Graph tags in `Base.astro`). Name and role are repeated in `scripts/og-image.py`: after changing them in `i18n.ts`, update the script and run `python scripts/og-image.py`. The same script renders one preview per blog post with its title (`public/og/blog/<lang>-<slug>.png`, picked up automatically): run it after adding a post or changing a title, before pushing.
- `src/pages/search.json.ts` lists the German posts and project pages for the search on my.yfserver.de; `public/_headers` lets that page read it.
- `src/pages/sitemap.xml.ts` builds the sitemap from the same data; `public/robots.txt` points to it.
- `/apps/` and `/changelog/` (both languages, in `[...path].astro`) are filled in the browser from the YFAppstore repo (`src/store.ts`: `repo.yfserver.de/repo/index-v2.json` + `changelogs.json`), so new app versions show up without a rebuild. App texts come from the store metadata in the language of the page (German where a text has no English version). The Windows section of `/apps/` lists every project in `projects.ts` with `win` (its `slug` must match the app's `id` in `WINDOWS` in yf-apps `web/app.js`, used for icon and link); a new Windows app in the store needs an entry there.
- `src/components/Legal.astro`: text of `/impressum/` and `/datenschutz/`. A new external service, cookie or analytics tool has to be added to the privacy text there.
- Google Analytics: `public/yfserver/yf-analytics.js` (copy from yfserver-infra `design/`), linked in `Base.astro` with the ID `site.analytics`. Loads only after consent, and only on `*.yfserver.de`; to test locally, build with an ID starting with `G-TEST`.
- `/2026/` (both languages, `src/components/Year.astro`): year in review from `src/data/year-2026.json`. `python scripts/year.py 2026` collects the numbers (GitHub via `gh`, store downloads, uptime); run it once more after New Year's Eve and push, then the page is final. A repo whose name differs from the project's `name` needs an entry in `REPO_OF`.
- `functions/` are Cloudflare Pages Functions (live, not part of the Astro build): `changelog.xml.ts` / `en/changelog.xml.ts` (changelog RSS from `src/store.ts`) and `api/status.ts` (footer status line and the page `/status/`; passes on what `my.yfserver.de/public-status.json` publishes without login: counts plus per-app state and 30-day bars, written by the portal's `status.py` in yfserver-infra; app keys there need a name in the `NAMES` map of the `/status/` script). Test locally with `npm run build` and `npx.cmd wrangler pages dev dist`.
- `src/pages/[...lang]/rss.xml.ts` builds one RSS feed per language (`/rss.xml`, `/en/rss.xml`) from the non-draft posts; `Base.astro` links it in the `<head>`.

## Rules

- Every user-facing text exists in German and English.
- Styling comes from the yfserver design system in `public/yfserver/` (copy of `yfsrv1/design/`, see its README). No new colors outside the `--yf-*` tokens. Files from `public/` are linked through `asset()` (`src/asset.ts`), which appends a content hash (`?v=`), so a changed file gets a new URL by itself; use it for every new link to a file in `public/`.
- Personal data on the page is limited to what the user approved: name, contact e-mail `kontakt@yfserver.de`, GitHub, and the career list (secondary schools and the apprenticeship at Solarlux GmbH, Melle, as the user provided them). No phone or birth date. The postal address appears only on `/impressum/` and `/datenschutz/` and is never written into this public repo: it comes from the Cloudflare Pages build variable `IMPRINT_ADDRESS` (`src/imprint.ts`); without it, the two pages and their footer links are not built.
