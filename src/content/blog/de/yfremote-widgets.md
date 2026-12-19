---
title: Homescreen-Widgets in YFRemote
description: Wie ich in der Android-App von YFRemote vier Homescreen-Widgets für Medien, Schnellaktionen, PC-Status und eigene Makro-Buttons gebaut habe – inklusive Live-Vorschau, Themes und Hintergrund-Netzwerk.
date: 2026-12-16T19:00:00Z
cover: ../../../assets/blog/yfremote-widgets/cover.webp
tags: [Android, Kotlin]
project: yfremote
---

Wer seinen PC regelmäßig vom Handy aus steuert – etwa am Fernseher oder vom Sofa aus –, will für ein kurzes Pause, Sperren oder Aufwecken nicht jedes Mal erst die App öffnen. In der Android-App von [YFRemote](/projects/yfremote/) gibt es deshalb jetzt eine ganze Reihe eigener **Homescreen-Widgets**, die direkt vom Startbildschirm aus mit dem PC sprechen.

## Vier Widgets für den Alltag

Statt eines einzigen überladenen Riesen-Widgets habe ich die Funktionen auf vier spezialisierte Widgets aufgeteilt, die sich frei kombinieren und pro Instanz an einen bestimmten PC binden lassen:

- **Medien-Widget:** Play/Pause, Vor, Zurück, Lautstärke und Stummschalten – inklusive Anzeige des Verbindungs- und Medienstatus.
- **Schnellaktionen-Widget:** Frei wählbare Power-Aktionen wie Sperren, Standby, Monitor aus, Herunterfahren, Neustart und **Aufwecken per Wake-on-LAN**. Letzteres braucht nicht einmal einen laufenden Server, sondern schickt das Magic Packet direkt an die gespeicherte MAC-Adresse des PCs.
- **PC-Status-Widget:** Zeigt CPU-, GPU- und RAM-Auslastung samt Temperaturen, Fortschrittsbalken und Verbindungsstatus. Ein Tipp auf das Aktualisieren-Symbol oder den Status holt sofort frische Werte.
- **Eigener-Button-Widget:** Legt selbst gebaute Makro-Buttons aus YFRemote (die es parallel auch als Android-Schnelleinstellungs-Kachel gibt) direkt als Taste auf den Homescreen.

## Design, Deckkraft und Live-Vorschau

Homescreens sind Geschmackssache: Manche mögen es halbtransparent über dem Hintergrundbild, andere tiefschwarz für AMOLED-Displays. Deshalb bringt jedes Widget einen eigenen Konfigurationsbildschirm (`WidgetConfigActivity`) im Design von YFRemote mit.

Dort lassen sich pro Widget nicht nur der Ziel-PC und die gewünschten Aktionen wählen, sondern auch:

- **Vier Themes:** System, Dunkel, Hell und AMOLED.
- **Hintergrund-Deckkraft:** in vier Stufen von 100 % bis 50 %.
- **Anzeige-Optionen:** ob Verbindungsstatus und Detailinfos (etwa Fortschrittsbalken oder Beschriftungen) sichtbar sein sollen.

Besonders praktisch ist die **Live-Vorschau** direkt im Konfigurationsbildschirm. Statt eine zweite UI nachzubauen, ruft die Vorschau einfach dieselbe `views(..., previewMode = true)`-Funktion auf, die später auch die echten `RemoteViews` für den Android-Launcher erzeugt. Was man beim Einstellen sieht, landet eins zu eins auf dem Homescreen.

## Wie ein Widget im Hintergrund mit dem PC spricht

Eine Eigenheit moderner Android-Versionen: Ein normales Widget ist kein laufender Prozess, und einfache Hintergrund-Aufgaben bekommen unter Energiesparregeln oft keinen zuverlässigen Netzwerkzugriff.

In YFRemote startet ein Tipp auf ein Widget deshalb kurzzeitig einen **Vordergrund-Dienst** (`MediaWidgetService`). Weil der Start direkt durch eine Nutzerinteraktion ausgelöst wird, erlaubt Android das ohne Murren. Der Dienst schickt den Befehl über das bestehende Token an den PC, holt bei Medienaktionen kurz den neuen Zustand ab, schreibt das Ergebnis in den gemeinsamen `WidgetStateStore`, aktualisiert alle Widgets und beendet sich sofort wieder. Im Normalfall dauert das nur wenige hundert Millisekunden – so kurz, dass Android die vorgeschriebene Vordergrund-Benachrichtigung gar nicht erst sichtbar einblendet.

## Responsive auf jeder Widget-Größe

Android-Launcher lassen Widgets frei in Breite und Höhe ziehen. Alle Widgets reagieren deshalb auf `onAppWidgetOptionsChanged` und lesen `OPTION_APPWIDGET_MIN_WIDTH` sowie `OPTION_APPWIDGET_MIN_HEIGHT` aus:

- Wird das **Schnellaktionen-Widget** schmal gezogen, blendet es Text-Labels und Status-Text aus und zeigt nur noch die Icons; bei genug Höhe verteilt es Aktionen automatisch auf zwei Reihen.
- Wird das **PC-Status-Widget** flach gezogen, verschwinden die Fortschrittsbalken, während die kompakten Prozent- und Temperaturwerte lesbar bleiben.

## Wo es gehakt hat

**Deckkraft in `RemoteViews`.** Anders als in normalen Android-Views lässt sich bei `RemoteViews` nicht einfach die Transparenz eines gesamten Layout-Containers dynamisch setzen. Die Lösung war eine eigene Hintergrund-`ImageView` (`widget_bg_layer`), deren Drawable je nach Theme gewechselt und deren Deckkraft gezielt über `setInt(..., "setImageAlpha", alpha)` gesteuert wird.

**Protokoll-Detail bei Medien-Tasten.** In einer frühen Fassung schickte das Medien-Widget Tastenbefehle noch nicht als `keys`-Array im Format, das der YFRemote-Server erwartet. Im Browser-Client fiel das nie auf, weil der einen anderen Codepfad nutzte – erst beim Testen direkt vom Homescreen kam die Abweichung ans Licht.

**Zustand über mehrere Widgets hinweg.** Wenn zwei Widgets denselben PC steuern und eines davon feststellt, dass der Rechner offline ist, sollte das andere nicht weiter „Verbunden“ anzeigen. Über den gemeinsamen `WidgetStateStore` teilen sich alle Widgets den letzten bekannten Verbindungs- und Snapshot-Stand pro Gerät und aktualisieren sich gegenseitig mit.

## Was ich dabei gelernt habe

- **Eine Render-Funktion für Vorschau und Widget spart Ärger.** Wenn Config-Vorschau und echtes Widget dieselben `RemoteViews` bauen, driften Design und Realität nie auseinander.
- **Kurze Foreground-Services sind pragmatischer als WorkManager.** Bei einem Klick auf Play/Pause erwartet man sofortige Reaktion, nicht einen Hintergrund-Job, den Android irgendwann einplant.
- **`RemoteViews` belohnen klare Grenzen.** Wer von Anfang an mit wenigen, sauberen Layouts und Drawables plant statt gegen das Widget-Framework zu arbeiten, bekommt stabile Widgets ohne Compose-Overhead.

Mehr zu YFRemote steht auf der [Projektseite](/projects/yfremote/) und im ersten [Blog-Eintrag zu YFRemote](/blog/yfremote/). Die Android-App gibt es im [YFAppstore](https://apps.yfserver.de).
