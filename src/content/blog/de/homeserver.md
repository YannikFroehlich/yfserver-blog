---
title: Mein Homeserver auf einem alten Laptop
description: Wie Web-Apps, Smart Home und Monitoring mit einem gemeinsamen Login, ohne offene Ports und mit getesteten Backups auf einem ausgedienten Laptop laufen.
date: 2026-11-29
cover: ../../../assets/blog/homeserver/cover.webp
tags: [Linux, Self-Hosting, Docker]
project: homeserver
---

Meine Web-Apps laufen nicht in der Cloud, sondern auf einem alten Laptop in meinem Zimmer: Intel i3 der fünften Generation, knapp 8 GB RAM, eine 1-TB-Festplatte mit 5400 Umdrehungen. Darauf läuft Ubuntu Server, und darauf laufen [Lunora](/projects/lunora/), [MyTools](/projects/mytools/), [RoundRush](/projects/roundrush/) und [Nexora](/projects/nexora/), jeweils mit einer Produktiv- und einer Testinstanz, dazu mein Smart Home und einiges mehr. In diesem Beitrag beschreibe ich, wie das Ganze aufgebaut ist und was ich dabei gelernt habe.

## Was darauf läuft

Insgesamt sind es knapp 30 Docker-Container und eine Handvoll Dienste direkt auf dem System:

- **Vier Web-Apps** mit je einer Produktiv- und einer Testinstanz: Lunora (Django), MyTools (Django), RoundRush (Angular und Django Channels) und Nexora (Django). Dazu ihre Datenbanken: PostgreSQL und Redis, teils direkt auf dem System, teils als eigene Container pro App.
- **Keycloak** für den gemeinsamen Login und ein **Portal**, das alle Apps mit Live-Status zeigt (mehr dazu unten).
- **[Home Assistant](https://www.home-assistant.io)** steuert mein Smart Home: Lampen, Klimagerät, Fernseher, Spotify, Unwetterwarnungen des Deutschen Wetterdienstes und Kalender. Es ist nur im Heimnetz erreichbar.
- **SHDashboard** ist mein eigenes Dashboard für ein Wandtablet. Es kommt ohne Build-Schritt und ohne Abhängigkeiten aus: HTML, CSS und Vanilla-JavaScript, die über die WebSocket-API direkt mit Home Assistant sprechen. Es hat Einkaufsliste, Kalender, Licht, Regenradar und einen Gute-Nacht-Modus. Bei jedem Push startet ein Selbsttest in einem Headless-Chrome mit einem simulierten Home Assistant. Nach einem Push lädt sich das Tablet innerhalb von ein bis zwei Minuten von selbst neu.
- **serverdash** ist ein kleines eigenes Python-Skript ohne Abhängigkeiten. Es liest direkt aus den cgroups des Kernels, wie viel CPU und Speicher jede App gerade braucht, und zeigt dazu Auslastung, Temperatur und Netzwerk des ganzen Servers.

## Pushen ist das Deployment

Jede App hat zwei Zweige: `develop` landet auf der Testinstanz, `main` auf der echten Seite. Auf dem Server prüfen kleine systemd-Timer alle ein bis fünf Minuten, ob es neue Commits gibt, und bauen die App dann neu. Es gibt keinen Deploy-Knopf und keinen SSH-Login zum Ausrollen: Ein Merge auf GitHub reicht.

Der Ablauf ist immer gleich: Feature-Branch, Pull Request nach `develop`, auf der Testinstanz anschauen, dann `develop` nach `main`. Die Tests laufen vorher in GitHub Actions.

## Keine offenen Ports

Am Router ist kein einziger Port freigegeben. Alles Öffentliche läuft über einen Cloudflare Tunnel: Ein kleiner Dienst auf dem Server baut die Verbindung nach außen auf, und Cloudflare leitet die Anfragen für `*.yfserver.de` hindurch. Die Apps hören nur auf `127.0.0.1` und sind aus dem Internet nicht direkt erreichbar.

Die Testinstanzen liegen zusätzlich hinter Cloudflare Access. Wer nicht ich ist, kommt dort gar nicht erst bis zur Login-Seite.

## Ein Login für alles

Früher hatte jede App ihre eigenen Konten. Heute melden sich alle über [Keycloak](https://www.keycloak.org) an, einen selbst gehosteten Identity Provider mit OpenID Connect. Ein Login, eine Zwei-Faktor-Abfrage, und man ist in allen Apps drin. Wie das im Detail aufgebaut ist, steht in [Ein Login für alle meine Apps](/blog/keycloak/). Registrieren kann sich niemand selbst: Konten lege ich an. Die Anmeldung mit Google verknüpft nur bestehende Konten und erstellt keine neuen. Umgekehrt gilt das auch: Wer sich im Portal abmeldet, ist in allen Apps abgemeldet, weil Keycloak jede App direkt benachrichtigt (Back-Channel Logout).

Damit ich mich bei einem Keycloak-Ausfall nicht aussperre, hat jede App ein Notfallkonto mit Passwort, das nur für Administratoren offen ist.

## Ein Portal mit Live-Status

Unter `my.yfserver.de` liegt ein kleines Portal mit allen Apps. Ein Python-Skript ohne externe Abhängigkeiten ruft jede Minute alle Seiten auf und schreibt Antwortzeiten und Ausfälle in eine JSON-Datei. Das Portal zeigt daraus den Status und eine 30-Tage-Übersicht.

Fällt eine App zweimal hintereinander aus, kommt über [ntfy](https://ntfy.sh) eine Push-Nachricht aufs Handy, und noch eine, wenn sie wieder läuft. Ein toter Server kann sich aber nicht selbst melden. Deshalb pingt das Skript nach jeder Runde [healthchecks.io](https://healthchecks.io) an. Bleiben die Pings aus, schlägt healthchecks.io von außen Alarm.

## Backups, die ich wirklich getestet habe

Jede Nacht werden alle Datenbanken lokal gesichert. Danach schiebt [restic](https://restic.net) alles verschlüsselt in einen Cloudflare-R2-Bucket. Der Schlüssel liegt nur auf dem Server und offline bei mir.

Ein Backup, das man nie zurückgespielt hat, ist aber nur eine Hoffnung. Also habe ich es ausprobiert: Ich habe den letzten Stand aus R2 geholt und jede Datenbank in einen Wegwerf-Container ohne Netzwerk eingespielt. Am Ende habe ich die Nutzerzahlen mit den Live-Daten verglichen. Alles war da. Die Produktivdatenbanken habe ich dabei nicht angefasst.

## Updates ohne mich

Ubuntu-Updates, Docker und der Tunnel-Dienst aktualisieren sich selbst. Braucht ein Update einen Neustart, startet der Server früh am Morgen neu, nach den Backups. Container-Images aktualisiere ich bewusst von Hand. Dafür prüft ein Skript am Monatsanfang, für welche Images es eine neuere Version gibt, und zeigt das im Portal an.

## Was ich dabei gelernt habe

- **Caches sind überall.** Cloudflare und der Browser halten CSS und JavaScript stundenlang fest. Inzwischen hängt an jeder statischen Datei ein Hash ihres Inhalts. Ändert sich die Datei, ändert sich ihre Adresse, und niemand muss mehr hart neu laden.
- **Fremde Limits treffen einen unerwartet.** Docker Hub erlaubt anonym nur eine begrenzte Zahl an Downloads pro Stunde. Als das Limit erreicht war, ist ein Deployment fehlgeschlagen, und das alte Skript hat es nie wieder versucht. Heute setzt es bei einem Fehler auf den alten Stand zurück und versucht es beim nächsten Durchlauf erneut.
- **Weniger ist mehr.** Anfangs hatte jede App ihren eigenen Tunnel. Heute läuft alles über einen, das sind weniger Dinge, die kaputtgehen können.
- **Ein gemeinsames Design spart Zeit.** Alle Seiten nutzen dasselbe kleine Designsystem aus einer CSS- und einer JS-Datei. Neue Seiten sehen dadurch sofort passend aus.

## Was als Nächstes kommt

Der Laptop wird irgendwann eine SSD bekommen müssen, denn eine 5400er-Festplatte merkt man bei jedem Docker-Build.
