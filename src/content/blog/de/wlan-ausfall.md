---
title: Mein nervigster Server-Ausfall – 50 Abbrüche am Tag
description: Der Homeserver flog bis zu 50-mal am Tag aus dem WLAN, bei bestem Empfang. Wie ich die Ursache gesucht habe und warum am Ende auch die Alarme umgebaut werden mussten.
date: 2026-12-26T11:00:00Z
cover: ../../../assets/blog/wlan-ausfall/cover.webp
project: homeserver
tags: [Linux, Self-Hosting]
---

Mein [Homeserver](/blog/homeserver/) ist ein alter Laptop, und er hängt am WLAN. Ende November habe ich Push-Nachrichten eingebaut, die sich melden, wenn etwas ausfällt. Kurz darauf meldete sich immer wieder etwas.

## Das Rätsel: voller Empfang, trotzdem weg

Die Meldungen kamen von den automatischen Deployments. Jede App prüft alle ein bis fünf Minuten auf GitHub, ob es neue Commits gibt. Immer wieder schlug so ein Lauf fehl, und der nächste klappte wieder.

Im Systemprotokoll stand der Grund: Die WLAN-Karte verlor die Verbindung zum Router, bis zu **50-mal am Tag**. Mit diesem Befehl lässt sich das zählen:

```bash
journalctl --since -1d | grep -c 'CTRL-EVENT-DISCONNECTED'
```

Am Empfang lag es nicht. Das Signal war mit -42 dBm sehr gut. Als Grund stand dort `DISASSOC_LOW_ACK`: Der Router trennt die Verbindung, weil das Gerät seine Pakete nicht mehr bestätigt. Der Laptop war also da, hat aber nicht geantwortet.

## Erster Versuch: die Karte wach halten

Im Laptop steckt eine Realtek RTL8723BE. Bei einem Laptop im Akkubetrieb ist es sinnvoll, dass die WLAN-Karte zwischendurch schläft. Bei einem Server, der immer erreichbar sein soll, ist es das nicht. Am 1. Dezember habe ich die Stromsparfunktionen des Treibers abgeschaltet.

## Der 2. Dezember: verbunden, aber tot

Am nächsten Tag kam es schlimmer. Diesmal zeigte das System eine bestehende Verbindung an, aber 15 Minuten lang ging kein einziges Paket durch. Für die Apps ist das dasselbe wie ein gezogener Stecker. An dem Tag schlugen bei Lunora 41 von 1.322 Prüfungen fehl.

Im Kernel-Protokoll standen dazu Warnungen zum Speicherzugriff der Karte. Das sprach für den nächsten Verdächtigen: Nicht nur die Karte selbst spart Strom, sondern auch ihre Verbindung zum Mainboard (PCIe ASPM). Also habe ich auch das abgeschaltet. Die ganze Änderung ist eine Zeile in `/etc/modprobe.d/rtl8723be.conf`, die nach einem Neustart gilt:

```ini
options rtl8723be fwlps=0 ips=0 swlps=0 aspm=0
```

## Das zweite Problem: die Alarme

Der Ausfall hat auch gezeigt, wie schlecht meine Alarme für genau diesen Fall gebaut waren.

**Jede App meldete sich einzeln.** Hat der Server kein Internet, sind aus seiner Sicht alle Seiten weg, sogar die, die gar nicht auf ihm laufen. Genau das nutzt die Prüfung jetzt: Antwortet keine der Seiten bei Cloudflare, liegt es am eigenen Netz. Dann gibt es eine einzige Nachricht statt einer pro App.

**Der Alarm kam nicht raus.** Ohne Internet kann der Server auch keine Push-Nachricht schicken. Er versucht es jetzt mehrmals, und von außen passt zusätzlich [healthchecks.io](https://healthchecks.io) auf.

**Kurze Aussetzer sahen aus wie Fehler.** Ein Alarm wartet jetzt zweieinhalb Minuten und meldet sich nur, wenn das Problem dann noch da ist. Die Deployments prüfen außerdem zuerst, ob GitHub erreichbar ist. Wenn nicht, überspringen sie die Runde, statt als fehlgeschlagen zu gelten.

## Und jetzt?

Ganz weg ist es nicht, aber kein Vergleich zu vorher. Zwischen dem 4. und dem 25. Dezember gab es 32 Abbrüche, Neustarts nicht mitgezählt. 27 davon fielen auf nur zwei Tage, den 18. und 19. Dezember. Warum gerade da, weiß ich nicht. An 16 der 22 Tage gab es gar keinen.

Ein Netzwerkkabel wäre die gründlichere Lösung. Vorerst bleibt der Server aber im WLAN, und die Zahl der Abbrüche steht in meinem Portal und im wöchentlichen Bericht. Ob gerade alles läuft, zeigt die [Statusseite](/status/).

## Was ich dabei gelernt habe

- **Erst zählen, dann reparieren.** „Das WLAN spinnt manchmal“ hilft nicht weiter. „50 Abbrüche am Tag, Signal -42 dBm“ schließt den Empfang als Ursache sofort aus.
- **Verbunden heißt nicht erreichbar.** Eine Prüfung muss eine echte Anfrage nach außen schicken, sonst übersieht sie genau die schlimmsten Fälle.
- **Ein Alarm muss den Ausfall überleben, den er meldet.** Und er sollte sagen, was kaputt ist, nicht zehnmal, dass etwas kaputt ist.
