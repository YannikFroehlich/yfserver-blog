YFRemote turns a phone, tablet or second computer into a remote control for a PC, for example the PC on the TV.

## How it works

A small server runs in the PC's notification area. It serves the control interface to the browser over the local network, so nothing has to be installed on the controlling device. Input goes to the server over WebSocket, which hands it to Windows with `SendInput`. There is also a native Android app that finds PCs on the network by itself.

## Features

- **Remote:** arrow keys, OK, back, fullscreen and tab switching for browsers and streaming sites, plus a media bar with title, play/pause and volume.
- **Touchpad and keyboard:** move the mouse, click, scroll with two fingers; type or dictate text, shortcuts on a virtual keyboard.
- **Screen view:** see the PC's screen live and tap right on it, with sound if you like. The phone can serve as a microphone for the PC, and files and the clipboard go both ways.
- **Second monitor (beta):** a tablet or phone becomes an extended Windows screen, at 60 Hz over Wi-Fi and up to 120 Hz over a USB cable.
- **Drawing tablet (beta):** a tablet with a pen works as a graphics tablet for Windows Ink, with pressure, tilt and eraser.
- **Voice commands:** "louder", "lock", "open Spotify" or the name of your own button. Unknown phrases do nothing.
- **Controller mode:** the phone becomes a virtual Xbox 360 controller, every device is its own player (up to four). Presets for Xbox, PlayStation, Switch and SNES; every button can be moved, resized or hidden in the editor.
- **OBS Studio:** start streaming and recording, save the replay buffer, virtual camera, switch scenes, show and hide sources.
- **PC stats and mixer:** live CPU, GPU, RAM, disk and network; volume per app, input and output devices.
- **Presentations:** next and previous slide, start, black screen, laser pointer and target time.
- **Own buttons and macros:** place your own buttons freely on a grid, record multi-step macros, create layout profiles, sync them between devices through the PC or export them as JSON.
- **Power:** sleep, restart, shut down, lock and timer, always with a confirmation.
- **Three styles:** Standard, Futuristic and Minimal, each in light and dark.

## Windows window

The window on the PC shows the address, PIN and QR code for pairing and all paired devices. Under "Fernzugriff" (remote access) it works the other way round and controls other devices running YFRemote: it finds them on the network and shows their screen in fullscreen, much like Remote Desktop. If you like, the lock screen and admin windows can be controlled from the phone too.

## Android app

The native Android app (Kotlin) lists paired PCs with their online status and finds new ones with a UDP search on the network. When a PC is off, it wakes it with Wake-on-LAN. Four configurable home screen widgets (media controls, quick actions including Wake-on-LAN, PC stats and custom macro buttons) with live preview, themes and adjustable opacity control the PC straight from the home screen. The phone can also become the target itself: the app then starts its own server and another device remote-controls the phone. And it registers as a Bluetooth gamepad, with no app needed on the other side.

If you like, the app shows the phone's notifications on the PC, and messages can be answered right there. Over a USB cable the phone connects by itself.

## Security

A device has to pair once with a PIN or a QR code before it can control anything. Paired devices can be removed one by one at any time or limited to single permissions, for example media only. A device that has not connected for 90 days is unpaired automatically. HTTPS is optional: the server creates its own local certificate authority, and the Android app remembers the certificate on first contact. Logs never contain PINs, tokens or typed text.

## Tech

- **Server:** C# and .NET 10 as a Windows tray app, a beta for Linux via `uinput`. Installer and automatic updates with Velopack from GitHub Releases.
- **Interface:** Angular 22 (zoneless, signals), the same interface for browser and app.
- **Android:** Kotlin with Ktor as its own server on the phone, Bluetooth HID for the controller.
- **Workflow:** tests and builds in GitHub Actions; every version ships as a release with installer, MSI and Android APK. More than 150 releases since August 2026.
