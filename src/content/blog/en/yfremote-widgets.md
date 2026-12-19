---
title: Homescreen Widgets in YFRemote
description: How I built four Android homescreen widgets in YFRemote for media control, quick power actions, live PC stats and custom macro buttons – complete with live preview, themes and background networking.
date: 2026-12-16T19:00:00Z
cover: ../../../assets/blog/yfremote-widgets/cover.webp
tags: [Android, Kotlin]
project: yfremote
---

When you control a PC from your phone regularly – whether it is hooked up to a TV or sitting across the room – opening the full app just to pause playback, lock the screen or wake the machine feels like too many taps. That is why the Android app of [YFRemote](/en/projects/yfremote/) now ships with a set of native **homescreen widgets** that talk directly to your PC.

## Four widgets for everyday control

Rather than cramming everything into one oversized widget, I split the functionality into four focused widgets that can be combined freely and bound individually to any paired PC:

- **Media widget:** Play/pause, previous, next, volume and mute – together with connection and playback status.
- **Quick Actions widget:** Configurable power actions including lock, sleep, display off, shutdown, restart and **Wake-on-LAN**. Waking a PC does not even need the server to be running; the widget sends a magic packet straight to the saved MAC address.
- **PC Stats widget:** Displays CPU, GPU and RAM usage along with temperatures, progress bars and connection status. Tapping the refresh icon or status fetches fresh numbers right away.
- **Custom Button widget:** Places your own YFRemote macro buttons (also available as Android Quick Settings tiles) directly onto the homescreen.

## Themes, opacity and a real live preview

Homescreen setups vary wildly: some people want translucent cards over a wallpaper, others want pure black for OLED screens. Every widget therefore opens a dedicated configuration screen (`WidgetConfigActivity`) styled like YFRemote itself.

For each widget instance you can pick the target PC, choose its actions and customize:

- **Four themes:** System, Dark, Light and AMOLED.
- **Background opacity:** four steps from 100 % down to 50 %.
- **Display toggles:** whether to show the connection status indicator and extra details such as labels or progress bars.

My favorite part is the **live preview** right inside the configuration screen. Instead of maintaining a separate preview UI, it calls the exact same `views(..., previewMode = true)` builder that produces the real `RemoteViews` for the Android launcher. What you configure is pixel-for-pixel what lands on your homescreen.

## Talking to the PC from the background

Modern Android versions restrict background networking heavily, and a widget itself is not a running process.

To keep taps responsive, every widget action briefly starts a **foreground service** (`MediaWidgetService`). Because it is triggered directly by a user tap, Android permits it reliably. The service sends the command using the stored device token, fetches a quick state snapshot after media actions, saves the result in a shared `WidgetStateStore`, refreshes all widgets and immediately stops itself. In practice the whole round-trip finishes in a few hundred milliseconds – well before Android's ~10-second delay for showing a foreground notification even kicks in.

## Adapting to any widget size

Launchers let you resize widgets freely, so every widget listens to `onAppWidgetOptionsChanged` and checks `OPTION_APPWIDGET_MIN_WIDTH` and `OPTION_APPWIDGET_MIN_HEIGHT`:

- Shrink the **Quick Actions widget** horizontally and it drops text labels and status text to keep icons clean; stretch it vertically and it automatically splits actions across two rows.
- Flatten the **PC Stats widget** and the progress bars hide while the compact usage and temperature figures remain readable.

## Where it got stuck

**Opacity inside `RemoteViews`.** Unlike regular Android views, `RemoteViews` does not let you dynamically call `setAlpha` on an arbitrary container layout. The clean workaround is a dedicated background `ImageView` (`widget_bg_layer`) whose drawable swaps per theme while its transparency is controlled via `setInt(..., "setImageAlpha", alpha)`.

**Media key payload format.** An early build of the media widget sent key actions in a shape that did not wrap them in the `keys` array expected by the YFRemote server. The web UI never hit this because it used a different code path – testing straight from the homescreen caught it immediately.

**Keeping state consistent across widgets.** If two widgets point at the same PC and one notices the machine is offline, the other should not keep showing *Connected*. Routing status and snapshots through a shared `WidgetStateStore` keeps every widget for that device in sync.

## What I learned

- **One render function for preview and widget avoids drift.** Sharing the `RemoteViews` builder between the config preview and the launcher guarantees they stay identical.
- **Short-lived foreground services beat WorkManager for taps.** Pressing play/pause expects instant feedback, not a deferred background job.
- **`RemoteViews` reward simplicity.** Embracing clean XML layouts and pre-styled drawables keeps widgets fast and rock-solid without pulling in extra UI frameworks.

More about YFRemote is on the [project page](/en/projects/yfremote/) and in the first [YFRemote blog post](/en/blog/yfremote/). The Android app is available in the [YFAppstore](https://apps.yfserver.de).
