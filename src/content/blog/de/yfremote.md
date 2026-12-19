---
title: Das Handy als Fernbedienung für den PC
description: Wie YFRemote aus Handy oder Tablet eine Fernbedienung, ein Touchpad und einen Controller für den PC macht, und welche Stolpersteine Windows dabei in den Weg legt.
date: 2026-11-29T21:30:00Z
cover: ../../../assets/blog/yfremote/cover.webp
tags: [Android, Windows, C#]
project: yfremote
---

[YFRemote](/projects/yfremote/) macht ein Handy, Tablet oder einen zweiten Rechner zur Fernbedienung für einen PC, zum Beispiel für einen PC am Fernseher. Es kann Pfeiltasten und Medientasten senden, ist Touchpad und Tastatur, zeigt den Bildschirm live, wird zum Xbox-Controller und steuert OBS. In diesem Beitrag geht es weniger um die Funktionen als darum, wie das Ganze unter der Haube funktioniert und wo es gehakt hat.

## Ein Server im Infobereich

Auf dem PC läuft ein kleiner Server, geschrieben in C# mit .NET. Er sitzt als Symbol im Infobereich der Taskleiste und liefert die Bedienoberfläche über das lokale Netzwerk an den Browser aus. Auf dem steuernden Gerät muss also nichts installiert werden: Adresse öffnen, koppeln, loslegen.

Die Oberfläche ist eine Angular-App. Jede Eingabe geht als kleine Nachricht per WebSocket an den Server, und der gibt sie mit der Windows-Funktion `SendInput` weiter, als käme sie von einer echten Maus oder Tastatur. Mausbewegungen und Touch-Gesten werden pro Bildschirm-Frame gebündelt, damit das Netzwerk nicht mit Hunderten Einzelnachrichten pro Sekunde zugeschüttet wird.

Dazu gibt es eine eigene Android-App in Kotlin. Sie nutzt dieselbe Oberfläche, kann aber mehr als der Browser: PCs im Netzwerk selbst finden, ausgeschaltete PCs per Wake-on-LAN wecken und sich per Bluetooth als Gamepad anmelden.

## Wie das Handy den PC findet

Die App schickt eine kurze UDP-Nachricht als Broadcast ins Netzwerk, und jeder YFRemote-Server antwortet mit seinem Port. Name, Plattform und alles Weitere holt die App danach über eine normale HTTP-Anfrage. Die Antwort auf die Suche verrät also nichts, was nicht ohnehin öffentlich wäre.

In der ersten Version fand die App keinen einzigen Windows-PC. Der Grund: Ich hatte Port 5050 gewählt, und genau den belegt ein Dienst von Windows selbst schon (Connected Devices Platform). Der Server konnte sich gar nicht erst auf den Port setzen. Heute läuft die Suche auf Port 45050, unterhalb des Bereichs, den Windows für dynamische Ports und Hyper-V reserviert.

## Den Bildschirm live sehen

Die Bildschirmansicht hat mich am längsten beschäftigt. Die erste Version schickte einzelne JPEG-Bilder. Gegriffen werden sie über die Desktop Duplication API von Windows, die den Bildschirm direkt von der Grafikkarte holt und nur bei Änderungen ein neues Bild liefert. Steht das Bild still, kommt die fertige JPEG-Datei aus einem Zwischenspeicher.

Für flüssige Bewegung reicht das nicht. Inzwischen kodiert der Hardware-Encoder der Grafikkarte den Bildschirm als H.264-Video, und der Browser spielt es über die MediaSource-API ab. Das funktioniert auch über normales HTTP, was wichtig ist, weil HTTPS im Heimnetz optional ist. JPEG bleibt als Rückfallebene für Geräte, die das Video nicht abspielen können.

Ein Sonderfall ist der sogenannte sichere Desktop: Sobald eine UAC-Abfrage oder der Sperrbildschirm erscheint, verweigert Windows einem normalen Programm sowohl die Bildschirmaufnahme als auch `SendInput`. Das ist eine sinnvolle Schutzmaßnahme. Wer trotzdem den Sperrbildschirm vom Handy aus bedienen will, kann das ausdrücklich einschalten. Dann richtet YFRemote nach einer UAC-Bestätigung am PC einen kleinen Windows-Dienst ein, der dort arbeiten darf. Das geht nur, wenn YFRemote unter „Programme“ installiert ist. Sonst könnte ein normaler Benutzer die Programmdatei austauschen, und ein Dienst mit Systemrechten würde dann fremden Code ausführen.

## Das Handy als Controller

Im Controller-Modus wird das Handy zum virtuellen Xbox-360-Controller. Dafür nutzt der Server den Open-Source-Treiber ViGEmBus. Jedes verbundene Gerät ist ein eigener Spieler, bis zu vier, so viele wie Windows für Xbox-Controller vorsieht. Spiele merken keinen Unterschied zu einem echten Controller, sogar die Vibration kommt auf dem Handy an.

Das Layout lässt sich frei anpassen: Es gibt Vorlagen im Stil von Xbox, PlayStation, Switch und SNES, und jede Taste kann man im Editor verschieben, vergrößern oder ausblenden.

Die Android-App kann zusätzlich ganz ohne Server auskommen: Sie meldet sich per Bluetooth als Gamepad an, und der PC erkennt sie wie jeden anderen Bluetooth-Controller.

## Sicherheit im Heimnetz

Eine Fernsteuerung für den PC ist im Grunde eine Tastatur, die jeder im WLAN benutzen könnte. Deshalb muss sich jedes Gerät einmal koppeln, mit einer sechsstelligen PIN aus dem Infobereich oder per QR-Code. Die PIN gilt zehn Minuten und wird nach einer erfolgreichen Kopplung sofort erneuert. Fehlversuche werden gebremst.

Nach der Kopplung bekommt das Gerät ein eigenes Token. Auf dem PC liegt davon nur ein Hash, ein gestohlenes Backup der Gerätedatei nützt also nichts. Gekoppelte Geräte lassen sich einzeln entfernen oder auf „Nur Medien“ beschränken, dann dürfen sie zum Beispiel Lautstärke und Play/Pause steuern, aber nicht tippen. Und in den Logs landen nie PINs, Tokens oder getippter Text.

## Über 120 Releases

YFRemote ist im August 2026 entstanden und hat seitdem über 120 Releases bekommen. Das klingt nach viel, ist aber nur möglich, weil alles automatisch läuft: Bei jedem Release baut GitHub Actions den Windows-Installer, eine portable Version, ein MSI-Paket, eine Linux-Beta und die Android-APK. Installierte Versionen aktualisieren sich über [Velopack](https://velopack.io) selbst: Der Server prüft beim Start und danach alle sechs Stunden, ob es ein neues Release gibt.

## Was ich dabei gelernt habe

- **Windows hat überall schon etwas laufen.** Ein Port, der frei aussieht, ist es nicht unbedingt. Seit dem Fehler mit Port 5050 prüfe ich vorher, was das System selbst belegt.
- **Messen statt raten.** Bei der Bildschirmansicht habe ich mehrere Aufnahmewege ausprobiert und die Zeit pro Bild gemessen. Die Unterschiede waren viel größer, als ich vermutet hätte.
- **Sicherheit von Anfang an.** Die Kopplung per PIN kam zwei Tage nach dem ersten Commit, nicht erst, als die App fertig war. Nachträglich hätte ich jede einzelne Schnittstelle wieder anfassen müssen.

Mehr Bilder und die vollständige Funktionsliste gibt es auf der [Projektseite](/projects/yfremote/).
