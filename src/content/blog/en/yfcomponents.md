---
title: YFComponents – One Unified Design Across All My Apps
description: Why I built YFComponents, a zero-dependency UI component library in plain CSS and vanilla JS, and rolled it out across my web apps with Playwright tests and automated releases.
date: 2026-12-16T21:00:00Z
cover: ../../../assets/blog/yfcomponents/cover.webp
tags: [Design-System, CSS, JavaScript]
project: yfcomponents
---

By now my home server hosts a growing family of custom web apps: [Lunora](/en/projects/lunora/) and [Nexora](/en/projects/nexora/) in Django, [RoundRush](/en/projects/roundrush/) in Angular, plus [MyTools](/en/projects/mytools/), my portal and the web app store. Over time each app accumulated its own text fields, selects, switches, date pickers and tables – styled slightly differently everywhere and maintained in multiple places. To make every app feel like part of one cohesive system, I extracted them into a dedicated library: **YFComponents**.

## One library for Django, Angular and static pages

The most important decision up front was **no framework.** A React or Angular library would not help in Django templates, and vice versa. At its core, YFComponents is just two files:

- **`yf-components.css`** built exclusively on the `--yf-*` tokens of the yfserver Design System v2 (automatic light and dark mode via `data-theme` or `prefers-color-scheme`, self-hosted Geist font).
- **`yf-components.js`** (alongside an ES module `yf-components.mjs` and TypeScript definitions `yf-components.d.ts`) for interactive controls.

There are zero external dependencies, no CDNs, no inline event handlers and no `data:` URIs, keeping strict Content Security Policies happy. Every class starts with `yf-` so it never clashes with app-specific CSS.

## What is inside

Rather than just putting borders around `<input>` elements, YFComponents covers almost every recurring UI building block across my apps:

- **Form essentials:** Text inputs, auto-resizing textareas, checkboxes, radio buttons, pill switches (`.yf-switch`), filled range sliders (`.yf-range`), file inputs and a drag-and-drop file dropzone.
- **Custom dropdowns & pickers:** A custom dropdown for `.yf-select` (with optional icons – replacing Lunora's own custom icon select), a searchable ARIA combobox, toggle chips, multi-selects and custom pickers for date, date range (`.yf-daterange`), time, datetime (`datetime-local`) and color (`.yf-colorpicker` with 2D color area, hue slider, hex input, swatches and optional `EyeDropper`). Whenever a native browser picker is preferred, `data-yf-native` opts out cleanly.
- **Tables & dialogs:** Responsive tables (`.yf-table`) with three-state FLIP-animated sorting, a dedicated column filter row, a mobile sort/filter toolbar and configurable row actions. Plus modals (automatically turning into bottom sheets on mobile), styled native `<dialog>` elements, toasts (`YFComponents.toast()`), tabs, segmented controls and progress bars.
- **Bilingual UI:** Built-in German and English labels for pickers and controls.

## Rolling it out across apps

A component library only pays off when adopting it is effortless. A small `sync.sh` script copies the latest files into any app's `static/` or `public/` folder with a single command. A GitHub Actions workflow automatically tags and publishes a SemVer release whenever the version bumps on `main`, and a **Playwright** end-to-end test suite verifies desktop and mobile behavior before anything ships.

Several apps already run on YFComponents:

- **Lunora:** Fully migrated – all 50 Django forms and 184 template controls across 42 templates now use YFComponents, including the custom `.yf-select` dropdown.
- **RoundRush:** `yf-components.css` and `yf-components.js` are bundled straight into the Angular frontend.
- **Nexora:** Text fields, selects, color and file inputs, switches, grid toggles and range sliders inside the HUD editors all use YFComponents.

## Where it got stuck

**Pickers stuck behind open `<dialog>` modals.** Native `<dialog>` elements render in the browser's top layer – above anything mounted on `document.body`. Opening a date or color picker inside a modal initially hid the popover behind the dialog. Detecting the nearest open `<dialog>` and mounting the picker inside it solved it cleanly.

**Programmatic value updates.** In interactive editors like Nexora, scripts update color inputs and range sliders via JavaScript without firing user `input` events. YFComponents' custom color pickers and sliders had to learn to follow scripted value changes so the visual state never drifts out of sync with the underlying `<input>`.

**Soft navigation in Django apps.** Lunora frequently swaps page fragments without a full reload. Making `YFComponents.init(root)` accept a scoped root element while automatically cleaning up orphaned picker overlays prevented double-initialization and stale popovers.

## What I learned

- **Building a control once pays off on every new app.** New forms and settings pages look right immediately without rewriting dark-mode selects, focus rings or date pickers.
- **Vanilla CSS and JS make the best shared layer.** Across Django, Angular and static sites, a tiny dependency-free foundation stays the most flexible.
- **Playwright is worth it for shared UI primitives.** Keyboard navigation, mobile layouts and table filtering are tested automatically before an update fans out to multiple apps.

The full source code, live demo pages and API documentation are on [GitHub](https://github.com/YannikFroehlich/YFComponents).
