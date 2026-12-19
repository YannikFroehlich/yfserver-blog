---
title: YFTimeTracker – meine Spielzeit-App und ihre Website im Rückblick
description: Wie YFTimeTracker Spielzeiten unter Windows automatisch erfasst, was die Website tracker.yfserver.de konnte und wo es beim Bauen gehakt hat – mit Screenshots von beidem.
date: 2026-12-19T19:00:00Z
cover: ../../../assets/blog/yftimetracker/cover.webp
tags: [Windows, Web, C#, TypeScript]
project: yftimetracker
---

Steam zählt meine Spielzeit, aber nur für Steam. Was bei Battle.net, Epic, GOG oder Xbox läuft, steht jeweils woanders oder gar nicht. **YFTimeTracker** sammelt das alles an einem Ort: eine Windows-App, die laufende Spiele selbst erkennt und die Zeit mitschreibt. Später kam eine Website dazu, auf der man Profile und Bestenlisten ansehen konnte.

Die Website lege ich jetzt erst einmal still. Vorher halte ich hier fest, wie beides aussah und wie es funktioniert hat. Alle Screenshots zeigen Beispieldaten, keine echten Konten.

## Die Windows-App

Die erste Version entstand am 30. August 2026, wenige Tage später folgte schon Version 1.0. Die App ist in C# mit WinUI 3 geschrieben und speichert alles lokal in einer SQLite-Datenbank. Ein Konto braucht sie nicht.

![Dashboard der App: laufende Session in ARK: Survival Evolved, Spielzeit heute, diese Woche und insgesamt](../../../assets/blog/yftimetracker/app-dashboard.webp)

Startet ein Spiel, beginnt die App von selbst eine Session, und beim Beenden schließt sie sie wieder. Dafür liest sie die lokalen Installationsdaten der Launcher: Steam, Epic Games, GOG, Xbox, Battle.net, Ubisoft Connect, EA app, Riot, Rockstar, Amazon Games, itch.io und Humble. Andere Spiele lassen sich über ihre EXE-Datei eintragen.

![Spieldetails in der App: Gesamtspielzeit, Anzahl der Sessions und Verlauf der letzten 30 Tage](../../../assets/blog/yftimetracker/app-game.webp)

Jedes Spiel hat eine eigene Seite mit Verlauf, Tags, eigenem Cover und optionalem Tages- oder Wochenlimit. Fehlt eine Session, trägt man sie von Hand nach.

![Statistiken in der App: Spielzeit-Trend der letzten 30 Tage und die meistgespielten Spiele](../../../assets/blog/yftimetracker/app-statistics.webp)

Am meisten Arbeit steckt in den Auswertungen: Trends, Vergleiche mit dem Zeitraum davor, die liebste Tageszeit und eine Kalender-Heatmap für jedes Jahr.

![Kalender-Heatmap in der App: Spielzeit für jeden Tag des Jahres 2026](../../../assets/blog/yftimetracker/app-heatmap.webp)

Dazu kommt ein Jahresrückblick, den man als Bild exportieren kann.

![Jahresrückblick in der App: Spielzeit pro Monat, aktivster Monat und längste Session](../../../assets/blog/yftimetracker/app-year.webp)

## Die Website

Seit Version 1.6 kann die App ihre Daten optional mit einem Konto abgleichen, damit mehrere PCs dieselbe Bibliothek zeigen. Auf dieser Grundlage entstand Ende September die Website: React und TypeScript auf Cloudflare Pages, mit Supabase als Datenbank und Anmeldung.

![Startseite der Website mit Community-Summen und beliebten Spielen](../../../assets/blog/yftimetracker/web-home.webp)

Auf der Startseite suchte man nach Spielern und Spielen und sah, was gerade beliebt ist. Die Bestenlisten gab es für 7 Tage, 30 Tage und insgesamt.

![Bestenlisten der Website mit Treppchen und Spiele-Charts](../../../assets/blog/yftimetracker/web-leaderboards.webp)

Die Spieleliste ließ sich nach Launcher filtern. Dasselbe Spiel aus zwei Launchern zählte dabei als ein Eintrag.

![Spieleliste der Website mit Covern und Filter nach Launcher](../../../assets/blog/yftimetracker/web-games.webp)

![Seite eines Spiels mit Banner, Kennzahlen und Spielzeit aller Spieler](../../../assets/blog/yftimetracker/web-game.webp)

Das Herzstück war das Profil mit Spielzeit, Serie, Launcher-Anteilen und allen Spielen.

![Profilseite eines Spielers mit Spielzeit der letzten 30 Tage und Launcher-Anteilen](../../../assets/blog/yftimetracker/web-profile.webp)

Weiter unten standen die Zeit pro Spiel und die Erfolge, zum Beispiel für 100 Stunden Spielzeit oder sieben Tage in Folge.

![Spiele eines Profils mit Spielzeit und die Liste der Erfolge](../../../assets/blog/yftimetracker/web-achievements.webp)

## Privat, bis man es ändert

Spielzeiten verraten einiges über den Alltag. Deshalb war jedes Konto privat, bis man sein Profil selbst öffentlich schaltete. Spiele, Aktivität und der Platz in den Bestenlisten ließen sich einzeln ausblenden.

![Einstellungen der Website: Benutzername, Über mich und Sichtbarkeit des Profils](../../../assets/blog/yftimetracker/web-settings.webp)

Öffentlich waren immer nur Summen. Einzelne Sessions, Gerätenamen, Programmpfade und E-Mail-Adressen gab die Datenbank nicht an andere heraus. Das regelten die Datenbankfunktionen selbst und nicht erst die Website.

## Wo es gehakt hat

**Xbox-Spiele waren unsichtbar.** Der Paketordner eines Xbox-Spiels ist nur eine Verknüpfung auf den echten Installationsordner, etwa unter `C:\XboxGames`. Der laufende Prozess passte deshalb zu keinem bekannten Spiel, bis die App die Verknüpfung auflöste.

**Ein zweiter PC beendete fremde Sessions.** Beim Abgleich konnte ein anderer PC eine noch laufende Session übernehmen, sie für verwaist halten und schließen. Seitdem wandert eine Session erst ins Konto, wenn sie zu Ende ist.

**Bestenlisten ließen sich leicht schönen.** Wer Sessions von Hand anlegen kann, kann auch schummeln. Darum zählt für Bestenlisten nur Zeit, die das Tracking selbst erfasst hat, und höchstens 24 Stunden pro Tag.

**Cover für Spiele ohne Steam-ID.** Xbox- und EA-Spiele bringen keine Steam-ID mit. Eine kleine Funktion auf dem Server sucht den Namen im Steam-Shop und liefert das Cover über die eigene Domain aus, damit der Browser der Besucher nie direkt bei Steam anfragt.

## Wie es weitergeht

Die Website macht Pause. Die Windows-App läuft weiter ohne sie, denn das Tracking war nie von der Website abhängig. Es gibt sie im [YFAppstore](https://apps.yfserver.de), und der Quellcode liegt auf [GitHub](https://github.com/YannikFroehlich/YFTimeTracker).
