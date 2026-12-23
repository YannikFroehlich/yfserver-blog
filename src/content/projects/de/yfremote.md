YFRemote macht ein Handy, Tablet oder einen zweiten Rechner zur Fernbedienung für einen PC, zum Beispiel für den PC am Fernseher.

## So funktioniert es

Auf dem PC läuft ein kleiner Server im Infobereich der Taskleiste. Er liefert die Bedienoberfläche über das lokale Netzwerk an den Browser aus, auf dem steuernden Gerät muss also nichts installiert werden. Eingaben gehen per WebSocket an den Server, der sie mit `SendInput` an Windows weitergibt. Alternativ gibt es eine eigene Android-App, die PCs im Netzwerk von selbst findet.

## Funktionen

- **Fernbedienung:** Pfeiltasten, OK, Zurück, Vollbild und Tab-Wechsel für Browser und Mediatheken, dazu eine Medienleiste mit Titel, Play/Pause und Lautstärke.
- **Touchpad und Tastatur:** Maus bewegen, klicken, mit zwei Fingern scrollen; Text tippen oder diktieren, Tastenkürzel über eine virtuelle Tastatur.
- **Bildschirmansicht:** den Bildschirm des PCs live sehen und direkt darauf tippen, wahlweise mit Ton. Das Handy kann dabei als Mikrofon für den PC dienen, Dateien und Zwischenablage gehen in beide Richtungen.
- **Zweiter Monitor (Beta):** ein Tablet oder Handy wird zum erweiterten Windows-Bildschirm, mit 60 Hz im WLAN und bis zu 120 Hz über USB-Kabel.
- **Zeichentablett (Beta):** ein Tablet mit Stift arbeitet als Grafiktablett für Windows Ink, mit Druckstufen, Neigung und Radierer.
- **Sprachbefehle:** „Lauter“, „Sperren“, „Öffne Spotify“ oder der Name eines eigenen Buttons. Unbekannte Sätze lösen nichts aus.
- **Controller-Modus:** das Handy wird zum virtuellen Xbox-360-Controller, jedes Gerät ist ein eigener Spieler (bis zu vier). Vorlagen für Xbox, PlayStation, Switch und SNES, jede Taste lässt sich im Editor verschieben, skalieren oder ausblenden.
- **OBS Studio:** Stream und Aufnahme starten, Replay-Puffer speichern, virtuelle Kamera, Szenen wechseln, Quellen ein- und ausblenden.
- **PC-Werte und Mixer:** CPU, GPU, RAM, Datenträger und Netzwerk live; Lautstärke pro App, Ein- und Ausgabegeräte.
- **Präsentationen:** Folien vor und zurück, Start, Schwarzbild, Laserpointer und Zielzeit.
- **Eigene Tasten und Makros:** eigene Tasten frei im Raster platzieren, Makros aus mehreren Schritten aufnehmen, Layout-Profile anlegen, über den PC zwischen Geräten abgleichen oder als JSON exportieren.
- **Energie:** Ruhemodus, Neustart, Herunterfahren, Sperren und Timer, immer mit Rückfrage.
- **Drei Stile:** Standard, Futuristisch und Minimalistisch, dazu helles und dunkles Design.

## Windows-Fenster

Das Fenster auf dem PC zeigt Adresse, PIN und QR-Code zum Koppeln und alle gekoppelten Geräte. Unter „Fernzugriff“ steuert es umgekehrt andere Geräte, auf denen YFRemote läuft: Es findet sie im Netzwerk und zeigt ihren Bildschirm im Vollbild, ähnlich wie Remotedesktop. Auf Wunsch lassen sich auch Sperrbildschirm und Admin-Fenster vom Handy aus bedienen.

## Android-App

Die native Android-App (Kotlin) listet gekoppelte PCs mit Online-Status und findet neue per UDP-Suche im Netzwerk. Ist ein PC aus, weckt sie ihn per Wake-on-LAN. Vier konfigurierbare Homescreen-Widgets (Mediensteuerung, Schnellaktionen inkl. Wake-on-LAN, PC-Status und eigene Makro-Buttons) mit Live-Vorschau, Themes und einstellbarer Deckkraft steuern den PC direkt vom Startbildschirm aus. Außerdem kann das Handy selbst zum Ziel werden: die App startet dann einen eigenen Server, und ein anderes Gerät steuert das Handy fern. Und sie meldet sich per Bluetooth als Gamepad an, ganz ohne App auf der Gegenseite.

Benachrichtigungen vom Handy zeigt die App auf Wunsch auf dem PC an, und Nachrichten lassen sich dort direkt beantworten. Per USB-Kabel verbindet sich das Handy von selbst.

## Sicherheit

Ein Gerät muss sich einmal mit einer PIN oder per QR-Code koppeln, bevor es etwas steuern darf. Gekoppelte Geräte lassen sich jederzeit einzeln entfernen oder auf einzelne Rechte beschränken, zum Beispiel nur Medien. Wer sich 90 Tage nicht verbindet, wird automatisch entkoppelt. HTTPS ist optional: der Server erzeugt dafür eine eigene lokale Zertifizierungsstelle, die Android-App merkt sich das Zertifikat beim ersten Kontakt. Logs enthalten nie PINs, Tokens oder getippten Text.

## Technik

- **Server:** C# und .NET 10 als Tray-App für Windows, eine Beta für Linux über `uinput`. Installer und automatische Updates mit Velopack über GitHub Releases.
- **Oberfläche:** Angular 22 (zoneless, Signals), dieselbe Oberfläche für Browser und App.
- **Android:** Kotlin mit Ktor als eigener Server auf dem Handy, Bluetooth-HID für den Controller.
- **Ablauf:** Tests und Builds in GitHub Actions, jede Version erscheint als Release mit Installer, MSI und Android-APK. Über 150 Releases seit August 2026.
