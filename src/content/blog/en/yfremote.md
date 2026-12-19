---
title: The phone as a remote for the PC
description: How YFRemote turns a phone or tablet into a remote, a touchpad and a controller for the PC, and which stumbling blocks Windows puts in the way.
date: 2026-11-29T21:30:00Z
cover: ../../../assets/blog/yfremote/cover.webp
tags: [Android, Windows, C#]
project: yfremote
---

[YFRemote](/en/projects/yfremote/) turns a phone, tablet or second computer into a remote for a PC, for example a PC hooked up to the TV. It sends arrow and media keys, works as a touchpad and keyboard, shows the screen live, becomes an Xbox controller and controls OBS. This post is less about the features and more about how it works under the hood and where it got stuck.

## A server in the system tray

The PC runs a small server written in C# with .NET. It sits as an icon in the system tray and serves the user interface to the browser over the local network. Nothing has to be installed on the controlling device: open the address, pair, done.

The interface is an Angular app. Every input goes to the server as a small message over a WebSocket, and the server passes it on with the Windows function `SendInput`, as if it came from a real mouse or keyboard. Mouse movements and touch gestures are batched per screen frame, so the network is not flooded with hundreds of single messages per second.

There is also a native Android app written in Kotlin. It uses the same interface but can do more than the browser: find PCs on the network by itself, wake PCs that are off via Wake-on-LAN, and register over Bluetooth as a gamepad.

## How the phone finds the PC

The app sends a short UDP message as a broadcast into the network, and every YFRemote server answers with its port. The name, platform and everything else come afterwards through a normal HTTP request. So the answer to the search reveals nothing that is not public anyway.

In the first version the app did not find a single Windows PC. The reason: I had picked port 5050, and a service of Windows itself already holds exactly that port (the Connected Devices Platform). The server could not even bind to it. Today the search runs on port 45050, below the range Windows reserves for dynamic ports and Hyper-V.

## Seeing the screen live

The screen view kept me busy the longest. The first version sent single JPEG images. They are captured through the Windows Desktop Duplication API, which takes the screen straight from the graphics card and only delivers a new image when something changes. If the picture does not change, the finished JPEG comes from a cache.

That is not enough for smooth motion. Now the graphics card's hardware encoder turns the screen into H.264 video, and the browser plays it through the MediaSource API. That works over plain HTTP too, which matters because HTTPS is optional on the home network. JPEG stays as the fallback for devices that cannot play the video.

A special case is the so-called secure desktop: as soon as a UAC prompt or the lock screen appears, Windows refuses a normal program both screen capture and `SendInput`. That is a sensible protection. Anyone who still wants to operate the lock screen from the phone can explicitly turn it on. YFRemote then sets up a small Windows service that is allowed to work there, after one UAC confirmation at the PC. This only works when YFRemote is installed under "Program Files". Otherwise a normal user could swap the program file, and a service with system rights would then run someone else's code.

## The phone as a controller

In controller mode the phone becomes a virtual Xbox 360 controller. For that the server uses the open-source driver ViGEmBus. Every connected device is its own player, up to four, as many as Windows provides for Xbox controllers. Games cannot tell the difference from a real controller, and even rumble reaches the phone.

The layout is fully customisable: there are templates in the style of Xbox, PlayStation, Switch and SNES, and every button can be moved, resized or hidden in the editor.

The Android app can also do without the server entirely: it registers over Bluetooth as a gamepad, and the PC recognises it like any other Bluetooth controller.

## Security on the home network

A remote control for the PC is basically a keyboard that anyone on the Wi-Fi could use. That is why every device has to pair once, with a six-digit PIN from the tray icon or via QR code. The PIN is valid for ten minutes and is replaced right after a successful pairing. Failed attempts are slowed down.

After pairing, the device gets its own token. The PC only stores a hash of it, so a stolen backup of the device file is useless. Paired devices can be removed one by one or limited to "media only": they may then control volume and play/pause, for example, but not type. And PINs, tokens or typed text never end up in the logs.

## Over 120 releases

YFRemote started in August 2026 and has had more than 120 releases since. That sounds like a lot, but it only works because everything is automated: for every release, GitHub Actions builds the Windows installer, a portable version, an MSI package, a Linux beta and the Android APK. Installed versions update themselves through [Velopack](https://velopack.io): the server checks for a new release at startup and every six hours after that.

## What I learned

- **Windows already has something running everywhere.** A port that looks free is not necessarily free. Since the port 5050 mistake I check first what the system itself uses.
- **Measure instead of guessing.** For the screen view I tried several capture methods and measured the time per frame. The differences were much bigger than I would have guessed.
- **Security from the start.** PIN pairing came two days after the first commit, not once the app was finished. Added later, I would have had to touch every single endpoint again.

More pictures and the full feature list are on the [project page](/en/projects/yfremote/).
