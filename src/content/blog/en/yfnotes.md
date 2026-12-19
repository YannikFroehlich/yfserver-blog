---
title: Building my own handwriting notes app for Android
description: How I built YFNotes for my Galaxy Tab S7+ with S Pen – vector strokes, low-latency ink, PDF annotation and my own home-network sync.
date: 2026-12-03T21:00:00Z
cover: ../../../assets/blog/yfnotes/cover.webp
tags: [Android, Kotlin]
project: yfnotes
---

On my Galaxy Tab S7+ I take a lot of handwritten notes with the S Pen. Ready-made note apps always annoyed me in one way or another: subscriptions, mandatory cloud accounts, cluttered toolbars or a look that clashes with everything else. Since I had just built my drawing app YFPaint, it made sense to reuse the same building blocks for a notes app of my own: **YFNotes**. It shares YFPaint's design, lands on the tablet through my [YFAppstore](/en/blog/yfappstore/), and stores everything locally – or syncs with my own server.

## Vectors instead of pixels

The biggest difference from a drawing app sits in the data model. In YFPaint a canvas is a grid of pixels. That does not work well for handwriting: zoom in and letters go blurry, moving or recoloring a word is messy, and exporting to PDF just wraps large bitmaps.

In YFNotes every page consists of **vector strokes**: sequences of points with position, pressure, tilt and tool metadata. A notebook's metadata (name, folder, tags, templates, bookmarks) lives in `notebook.json`, while the strokes of each page sit in a compact binary `page-<n>.bin`. Undo and redo store operations rather than full page images – from individual strokes to inserting, moving or deleting pages. When exporting to PDF, handwriting is written as real vector paths.

## Deliberately lean

The app is written in Kotlin as a single Gradle module, with no Jetpack Compose and no AppCompat. The UI is built straight in code with plain Android views, just like YFPaint. Floating cards, popovers, spring animations and dark mode carried over almost unchanged.

The dependency list stays just as small:

- **`androidx.graphics:graphics-core`** for `LowLatencyCanvasView`, keeping pen latency low.
- **`androidx.core`** for `FileProvider` when sharing exported PDFs and PNGs.
- **ML Kit Digital Ink Recognition** for on-device handwriting search (the German language model downloads once on demand).

Everything PDF-related uses Android's built-in `PdfRenderer` and `PdfDocument`.

## Smooth writing with the S Pen

When writing by hand, every millisecond matters. Normally an Android view waits two to three frames in the render queue before ink reaches the screen. YFNotes instead draws the active stroke directly into a front-buffered overlay (`LowLatencyCanvasView`) on top of the page, adding only the newest points on each move event.

One subtle detail on pen-up: the moment the finished stroke is handed off to the page view, the overlay shifts off-screen in that exact same frame and only clears its buffer when the next stroke begins. Clearing it right away would flash an empty frame before the page draws the stroke.

The toolset covers a fountain pen (pressure controls width), ballpoint, pencil (with grain and tilt), highlighter (rendered behind the ink), stroke and area erasers, hold-to-shape recognition (lines, arrows, circles, rectangles, triangles), an on-screen rotating ruler and a laser pointer for presenting. As soon as a stylus has been seen once, fingers stop drawing and switch to scrolling and zooming; a two-finger tap undoes and a three-finger tap redoes.

## Pages, endless canvas, PDFs and home-server sync

When creating a notebook I choose between stacked **A4 pages** (blank, ruled, grid, dotted, or templates like Cornell, to-do, music staves and a weekly planner – even individually per page) and an **endless canvas** rendered in cached tiles.

Step by step, the everyday features followed:

- **PDFs and sharing:** Import PDFs as a new notebook or append them to an existing one to annotate right on top. Images and PDFs shared from other apps can be sent straight into YFNotes.
- **Text, images and lasso:** Typed text boxes and pictures sit underneath handwriting. The lasso grabs strokes, text and images together to move, scale, rotate, recolor or copy and paste across notebooks.
- **Organization:** Folders, tags, pinned notebooks, library search, on-device handwriting search, bookmarks with a table of contents, duplicating a notebook (with content or empty as a template), a 30-day trash and a Quick Note tile in Android's Quick Settings.
- **Phone and tablet:** The toolbar adapts to the screen width. On narrow screens less frequent actions fold into a menu and pens move to a bottom card; a hand toggle lets fingers scroll without a stylus.

Syncing between devices does not use a cloud account. It talks to a plain nginx file service on my [homeserver](/en/blog/homeserver/), reachable only on the home network or over VPN and included in the nightly backup. YFNotes syncs whole notebooks by modification time: if the same notebook changed on two devices, the local copy stays and the server's version arrives as a conflict copy instead of silently overwriting anything. Deleted notebooks move to a trash folder on the server first.

## Where it got stuck

**S Pen on Samsung One UI.** Holding the S Pen side button while touching the screen does not send regular `ACTION_DOWN` and `ACTION_MOVE` events on Samsung One UI – it sends custom action codes (`211` through `214`). Once the view handled those directly, the side button switched reliably to the eraser even mid-stroke, and a short hover click now toggles between the highlighter and the previous pen.

**Sharp PDFs when zooming in.** At first PDF backgrounds were recorded into the page's render cache and turned soft on zoom. Now the PDF renders live underneath and, 150 ms after zooming or scrolling stops, re-renders the visible crop at full screen resolution.

**Animations with a front buffer.** Closing a notebook animates the page flying back into its card in the library. Snapshotting the whole container broke because of the `LowLatencyCanvasView` on top; taking the snapshot strictly from `NoteView` fixed the reverse animation.

**Quick Note cold start.** Opening the editor immediately on a cold start from the Quick Settings tile left the app stuck on the splash screen. Waiting until after the first frame solved it cleanly.

**Play Protect on every commit.** Originally every push to `main` replaced the `latest` release, which meant Google Play Protect asked for a scan after every tiny update. Now pushes to `main` only build; a new release for the [YFAppstore](/en/blog/yfappstore/) is only published on a `v*` version tag or a manual workflow run.

## What I learned

- **Reusing your own building blocks pays off.** Because the design, animations, signing setup and store pipeline were already proven in YFPaint, almost all the effort went into actual note-taking features.
- **Real hardware beats any emulator.** The Android 13 tablet emulator was great for layouts, 300-page PDFs and logic, but Samsung's custom S Pen events and real pen feel only show up on the tablet itself.
- **Simple sync rules go a long way.** Syncing whole notebooks over plain HTTP to nginx with conflict copies and a trash folder is a small amount of code instead of a complex sync engine – and plenty for my own devices.

YFNotes is available in the [YFAppstore](https://apps.yfserver.de), and the full source code is on [GitHub](https://github.com/YannikFroehlich/YFNotes).
