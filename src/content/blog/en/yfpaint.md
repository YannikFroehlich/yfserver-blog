---
title: YFPaint – Why I Built My Own Drawing App for Android
description: How I built YFPaint from scratch in Kotlin without a UI framework – using front-buffered rendering, GPU layer caching and 120 fps animations so it runs noticeably smoother than many Play Store apps.
date: 2026-12-16T20:00:00Z
cover: ../../../assets/blog/yfpaint/cover.webp
tags: [Android, Kotlin]
project: yfpaint
---

I love drawing on my Samsung Galaxy Tab S7+ with the S Pen. The Play Store has no shortage of drawing apps, yet almost none of them felt right: either ink visibly lagged behind the pen tip, the UI stuttered as soon as a painting grew to more than a handful of layers, or half the useful features sat behind subscriptions, ads and cluttered menus. So I built my own drawing app: **YFPaint**. And the best part is that on my tablet and phone it runs noticeably smoother and more responsively than the Play Store apps I had used before.

## Lean by design instead of framework bloat

A big share of that speed comes from what YFPaint leaves out. The entire app is a single Kotlin Gradle module with no Jetpack Compose, no AppCompat, no XML layouts and no heavyweight third-party SDKs. It consists of one `Activity`, one custom `PaintView` and just three small AndroidX libraries:

- **`androidx.graphics:graphics-core`** for `LowLatencyCanvasView` (front-buffered rendering).
- **`androidx.input:input-motionprediction`** for stroke motion prediction.
- **`androidx.core`** solely for `FileProvider` when sharing images.

All UI is built directly in code with a custom light and dark graphite theme, floating toolbars and a dedicated phone layout (moving drawing tools to a bottom bar in portrait and back to the top row in landscape). There are no ads, no mandatory accounts and no background telemetry.

## Why YFPaint feels so much smoother

On Android, two things make or break a drawing app: how fast ink appears under the stylus, and whether the frame rate stays locked at 120 fps when you stack layers. That is where many Play Store apps struggle – and where I spent the most engineering time:

- **Front-buffered rendering with motion prediction (`WetLayer`):** Regular Android views sit two to three frames behind in the render queue. YFPaint draws the active stroke straight into a front-buffered overlay above the canvas and predicts a short tail ahead of the stylus, replacing the predicted points on the very next frame so ink sticks to the pen tip.
- **GPU hardware layer copies keyed by `generationId`:** Android's HWUI re-uploads mutable bitmaps to the GPU on every single frame they are drawn. YFPaint instead maintains `Bitmap.Config.HARDWARE` copies of each layer and only refreshes a copy when the layer's `generationId` actually changes.
- **GPU layer-stack cache (`StackCache`):** With many layers, YFPaint automatically flattens unchanged layers below and above the active layer into GPU-backed `RenderNode`s. While sketching, zooming, rotating or hovering with the pen, the GPU composites just two or three textures per frame instead of dozens of layers.
- **GPU filters and layer effects:** Non-destructive layer effects (drop shadow, stroke outline, outer glow) and adjustment layers (levels, curves, gradient map, blur) execute directly on the GPU via `RenderEffect` and custom AGSL shaders.
- **Incremental layer panel:** Even with many layers, UI animations stay at 120 fps because unchanged rows are never rebuilt and thumbnails update debounced after sketching pauses.

## Lean code, full feature set

Keeping the architecture lean did not mean cutting features. Over time YFPaint grew into a full-featured painting app:

- **Brushes & dynamics:** 52 presets across nine groups plus a full brush editor (custom brush tips and paper textures from images, tapered stroke ends, smoothing, pressure/tilt/speed curves and stylus calibration).
- **Layer system:** Unlimited layers and layer groups, 17 blend modes, clipping masks, layer masks, reference layers for flood fill, adjustment layers and non-destructive layer effects.
- **Tools & guides:** Selections with feather/grow/shrink, transform (free, distort, 4×4 warp), liquify, clone stamp, multi-stop gradients, symmetry (up to 16 segments / kaleidoscope), perspective and isometric guides, drawing grids, a rotating ruler, hold-to-shape recognition, text layers, a floating navigator preview, per-project reference images and a grayscale value check.
- **Workflow & export:** Deterministic operation-based undo/redo with automatic checkpoints and a history scrubber, automatic versions, in-app timelapse preview and MP4 export (including 30-second exports), PSD import/export with layers, and a gallery with stacks, search, a 30-day trash and ZIP backups.

## Where it got stuck

**Black window in release builds.** Creating a `Bitmap.Config.HARDWARE` copy inside `onDraw` worked fine in debug builds – and turned the entire window black in release builds. Deferring GPU copy creation to a posted runnable right after the frame fixed both builds cleanly.

**Offset front buffer on Android 15+.** `LowLatencyCanvasView` lays out its `SurfaceView` using its own offset in the parent container. With edge-to-edge padding below the status bar, the live stroke appeared shifted away from the stylus. Wrapping it in a dedicated `FrameLayout` anchored at `(0, 0)` resolved it completely.

**Flicker on pen-up.** Clearing the front buffer the instant a stroke finishes makes the stroke briefly blink out because the underlying layer takes a frame or two to catch up. Instead, YFPaint translates the overlay off-screen in the same frame and only wipes the buffer when the next stroke starts.

**8-bit drift when smudging.** Standard 8-bit canvas blending slowly darkens toward black over hundreds of overlapping smudge stamps. Switching smudge blending to floating-point math directly on pixel arrays eliminated the drift.

## What I learned

- **Building your own pays off when performance matters.** Without generic UI frameworks and ad SDKs getting in the way, an Android tablet has a surprising amount of headroom.
- **Measure instead of guessing – and test release builds.** Optimizations like `StackCache` and hardware bitmaps came directly from profiling frame times on real hardware, and some GPU quirks only show up in release builds.
- **Determinism makes undo both light and exact.** Storing a random seed and immutable brush settings on every stroke avoids huge bitmap snapshots while guaranteeing pixel-identical replay.

The same building blocks later also became the foundation for my handwriting notes app [YFNotes](/en/blog/yfnotes/). YFPaint is available in my [YFAppstore](https://apps.yfserver.de), and the full source code is on [GitHub](https://github.com/YannikFroehlich/YFPaint).
