# yfserver-blog

Portfolio and blog at **yfserver.de** (German `/`, English `/en/`). Astro, static output, hosted on Cloudflare Pages (project `yfserver-blog`). **A push to `main` goes live** within about a minute, there is no staging: build locally first (`npm run build`).

## Where things are

- `src/data/projects.ts`: all projects (name, de/en summary, tech, links, group, `featured`), tech stack and career list (empty list hides the section).
  - `name` is always the exact GitHub repo name (exception: the homeserver card, its repo `yfserver-infra` is private).
  - `repo` only for public repos; private ones show "Code privat".
  - Claims in summaries must come from the project's README or code, not guesses.
- `src/content/projects/<de|en>/<slug>.md`: text of the detail page `/projects/<slug>/`, only for `featured` projects. Icons in `public/icons/`.
- `src/content/blog/<de|en>/<slug>.md`: posts under `/blog/<slug>/`. Same file name in both folders = translations. `draft: true` hides a post in the build.
- `src/pages/[...path].astro`: every route in one file; `src/components/Home.astro`: the portfolio home page; `src/layouts/Base.astro`: header, footer, language switch.
- `src/i18n.ts`: UI strings for both languages, name, contact e-mail, GitHub link.
- `public/_redirects`: Cloudflare Pages redirects (old URLs).

## Rules

- Every user-facing text exists in German and English.
- Styling comes from the yfserver design system in `public/yfserver/` (copy of `yfsrv1/design/`, see its README). No new colors outside the `--yf-*` tokens. After updating the copy, bump `?v=` in `src/layouts/Base.astro`.
- Personal data on the page is limited to what the user approved: name, contact e-mail `kontakt@yfserver.de`, GitHub. No employer, address or phone.
