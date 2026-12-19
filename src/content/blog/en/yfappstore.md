---
title: My own app store
description: How I built my own store for my Android apps, with a website, its own app and automatic updates, and what Google thinks of it.
date: 2026-12-01T19:00:00Z
cover: ../../../assets/blog/yfappstore/cover.webp
tags: [Android, Self-Hosting, Cloudflare]
---

By now I have a handful of Android apps: [YFRemote](/en/projects/yfremote/), a drawing app, a music quiz and a few games. None of them is on the Play Store. For a long time that meant: build a new version, download the APK from GitHub, tap it, install it, by hand for every app and every phone. Now there is the [YFAppstore](https://apps.yfserver.de) for that: a website, its own app, and updates that install themselves.

## The foundation: an F-Droid repository

Building a store from scratch would have been a lot of work. [F-Droid](https://f-droid.org) solved the problem long ago, with an open format: a repository is just a folder of APKs plus a signed index that describes which apps exist in which versions. The `fdroidserver` tool creates such a repository for your own apps.

Mine runs entirely without my server. Every app publishes new versions as a GitHub release. Every 15 minutes a GitHub Actions workflow checks whether there is a new version anywhere. If so, it rebuilds the index, signs it and uploads everything to Cloudflare R2 storage. A small Cloudflare Worker serves it at `repo.yfserver.de`. There is a public repository and a private one behind a user name and password, for apps not everyone should see.

## One interface for web and app

To start with, an F-Droid client such as Droid-ify on the phone was enough. It shows the repository and installs updates. But it looks like Droid-ify, not like my other sites. So I built my own interface, in the same design as [yfserver.de](/en/) and my portal.

The trick: it is only one interface. In the browser it runs at `apps.yfserver.de` and shows the apps with description, screenshots, versions and a download button. The Android app "YFAppstore" shows exactly the same files in a WebView and, through a small bridge, gives them what only an app can do: install, update, open, uninstall. When I change the page, both change.

## What the app does

- **Checking signatures:** The app only accepts the index if it is signed with the repository key whose fingerprint is built into the app. Every APK is checked against its checksum in the index before it is installed. An index older than the last one seen is rejected, so nobody can slip in an old version with a known flaw.
- **Background updates:** Every 30 minutes the app looks for new versions, by default only on Wi-Fi. From Android 12 on, a store may update apps it installed itself without asking. Every app gets a notification with a progress bar.
- **What's new:** Every version says what changed. If an update breaks something, an older version can be installed again.
- **Self-update:** The YFAppstore is in the store itself and updates itself that way.

## Where it got stuck

**Signatures.** Android only installs an update if it is signed with the same key as the installed version. Taking stock showed: one app was signed in GitHub Actions with a new, random debug key every time, so it could never be updated. For another one the key was simply lost. Both have fixed keys now, and both had to be reinstalled once.

**Icons.** `fdroidserver` no longer takes the icons from the APKs. They have to sit next to the metadata as files of their own, and I first had to turn vector icons into PNGs for that.

**Android 17.** The first version of the app crashed right at startup. Android 17 requires an extra permission for background jobs with a network condition that was not needed before.

## And then Google showed up

Google is introducing "Android developer verification". From 2027, certified Android devices are supposed to install only apps from registered developers, outside the Play Store too. If you distribute apps yourself, you sign up in the Android Developer Console and register your package names together with their signing keys.

For hobby projects there is a free option for up to 50 devices, with no ID required. The catch: it can only register package names that have never been installed on any Android device. Mine had been installed, on my own phone at least. So five of my apps got new package names and had to be reinstalled once on my phone. After that all of them were registered, and Google Play Protect's "app scan recommended" prompt no longer appears for new installs.

Only the store itself has a problem: Play Protect blocked an update of the YFAppstore as a "harmful app". The reason: the app can install other apps without permission. That is true, it is exactly what it is for, and from the outside Google cannot tell that it only installs my own signed apps. My appeal to Google is still open.

## What I learned

- **Open formats save a lot of work.** The F-Droid format gave me the index, the signature and version handling for free. My part was only the interface.
- **Keys are the most important part of the whole store.** Lose an app's signing key and you can never update it again. That is why every key and its password belongs in an offline backup, not just on the PC.
- **On Android, freedom is negotiable.** Technically anyone can build their own store. Whether Google lets it through is, in the end, up to Google.

The apps are at [apps.yfserver.de](https://apps.yfserver.de), the source code of the store, the app and the pipeline on [GitHub](https://github.com/YannikFroehlich/yf-apps).
