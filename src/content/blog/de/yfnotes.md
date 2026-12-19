---
title: Meine eigene Handschrift-Notiz-App fürs Tablet
description: Wie ich mit YFNotes eine eigene Notiz-App für mein Galaxy Tab S7+ mit S Pen gebaut habe – mit Vektor-Strichen, niedriger Latenz, PDF-Import und eigenem Sync.
date: 2026-12-03T21:00:00Z
cover: ../../../assets/blog/yfnotes/cover.webp
tags: [Android, Kotlin]
project: yfnotes
---

Auf meinem Galaxy Tab S7+ mache ich mir viele Notizen mit dem S Pen. Fertige Notiz-Apps haben mich dabei immer an irgendeiner Stelle gestört: Abo-Modelle, Cloud-Zwang, überladene Menüs oder ein Design, das nicht zum Rest passt. Weil ich kurz vorher schon meine Zeichen-App YFPaint gebaut hatte, lag es nahe, aus denselben Bausteinen eine eigene Notiz-App zu machen: **YFNotes**. Sie sieht genauso aus wie YFPaint, kommt über meinen [YFAppstore](/blog/yfappstore/) aufs Tablet und speichert alles lokal – oder über meinen eigenen Server.

## Vektoren statt Pixel

Der wichtigste Unterschied zu einer Zeichen-App steckt im Datenmodell. In YFPaint ist ein Bild eine Fläche aus Pixeln. Für Handschrift taugt das wenig: Beim Hineinzoomen wird Schrift schnell unscharf, einzelne Wörter lassen sich nicht sauber verschieben oder umfärben, und ein PDF-Export besteht am Ende nur aus großen Bildern.

In YFNotes besteht deshalb jede Seite aus **Vektor-Strichen**: Folgen aus Punkten mit Position, Druck, Neigung und Werkzeug. Die Metadaten eines Notizbuchs (Name, Ordner, Tags, Vorlagen, Lesezeichen) liegen in einer `notebook.json`, die Striche pro Seite kompakt binär in `page-<n>.bin`. Rückgängig und Wiederholen speichern keine ganzen Seitenbilder, sondern einzelne Aktionen – vom Strich bis zum Verschieben oder Löschen einer Seite. Beim Export als PDF landen die Handschrift-Striche als echte Vektorpfade in der Datei.

## Bewusst schlank gebaut

Die App ist in Kotlin geschrieben, als einzelnes Gradle-Modul, ohne Jetpack Compose und ohne AppCompat. Die Oberfläche entsteht direkt im Code mit normalen Android-Views – genau wie in YFPaint. Schwebende Karten, Menüs, Feder-Animationen und der Dunkelmodus ließen sich fast eins zu eins übernehmen.

Auch bei den Bibliotheken bleibt es überschaubar:

- **`androidx.graphics:graphics-core`** für `LowLatencyCanvasView`, damit der Stift ohne spürbare Verzögerung schreibt.
- **`androidx.core`** für den `FileProvider` beim Teilen von PDFs und PNGs.
- **ML Kit Digital Ink Recognition** für die Handschrift-Suche direkt auf dem Gerät (das deutsche Sprachmodell wird erst bei Bedarf einmalig geladen).

Alles rund um PDFs erledigt Android selbst über `PdfRenderer` und `PdfDocument`.

## Flüssiges Schreiben mit dem S Pen

Beim Schreiben zählt jede Millisekunde. Normalerweise wartet eine Android-View zwei bis drei Frames in der Render-Warteschlange, bis ein Strich auf dem Display erscheint. YFNotes zeichnet den laufenden Strich deshalb über `LowLatencyCanvasView` direkt in einen Front-Buffer über der eigentlichen Seite. Jede neue Stiftbewegung ergänzt dort nur die letzten Punkte.

Ein kleines Detail beim Absetzen des Stifts: Wenn der fertige Strich in die Seite übernommen wird, schiebt die App den Front-Buffer noch im selben Frame aus dem sichtbaren Bereich und löscht ihn erst beim Start des nächsten Strichs. Würde man ihn sofort leeren, wäre der Strich für einen kurzen Moment weg und würde flackern.

Als Werkzeuge gibt es Füller (Druck steuert die Breite), Kugelschreiber, Bleistift (mit Körnung und Neigung), Textmarker (liegt hinter der Schrift), Strich- und Teil-Radierer, Formerkennung beim kurzen Halten am Strichende (Linien, Pfeile, Kreise, Rechtecke, Dreiecke), ein drehbares Lineal auf dem Bildschirm und einen Laserpointer fürs Präsentieren. Sobald einmal ein Stift erkannt wurde, schreiben Finger nicht mehr, sondern scrollen und zoomen; zwei Finger tippen für Rückgängig, drei für Wiederholen.

## Seiten, Leinwand, PDFs und eigener Sync

Beim Anlegen eines Notizbuchs wähle ich zwischen **A4-Seiten** untereinander (mit leerem, liniertem, kariertem oder gepunktetem Papier sowie Vorlagen wie Cornell, To-do, Notenlinien oder Wochenplaner – auch pro Seite einzeln) und einer **endlosen Leinwand**, die in gecachten Kacheln gerendert wird.

Dazu kamen nach und nach die Dinge, die man im Alltag wirklich braucht:

- **PDFs und Teilen:** PDFs lassen sich als neues Notizbuch importieren oder an ein bestehendes anhängen und direkt beschriften. Bilder und PDFs aus anderen Apps können über das Android-Teilen-Menü direkt in YFNotes landen.
- **Text, Bilder und Lasso:** Neben Handschrift lassen sich auch Textfelder und Bilder auf Seiten platzieren. Das Lasso greift Handschrift, Texte und Bilder gemeinsam – zum Verschieben, Skalieren, Drehen, Umfärben oder Kopieren zwischen Notizbüchern.
- **Ordnung:** Ordner, Tags, angeheftete Notizbücher, Bibliothekssuche, Handschrift-Suche, Lesezeichen mit Inhaltsverzeichnis, Duplizieren (mit Inhalt oder leer als Vorlage), ein 30-Tage-Papierkorb und eine Schnellnotiz-Kachel in den Android-Schnelleinstellungen.
- **Handy und Tablet:** Die Werkzeugleiste passt sich der Bildschirmbreite an. Auf schmalen Bildschirmen wandern seltenere Aktionen ins Menü und Stifte nach unten; ein Hand-Schalter erlaubt Scrollen ohne Stift.

Für den Abgleich zwischen Geräten gibt es keinen Cloud-Dienst, sondern einen kleinen Nginx-Dateidienst auf meinem [Homeserver](/blog/homeserver/), der nur im Heimnetz oder über VPN erreichbar ist und automatisch im nächtlichen Backup landet. YFNotes gleicht Notizbücher anhand ihres Änderungsdatums ab. Wurde dasselbe Notizbuch auf zwei Geräten bearbeitet, bleibt die lokale Version erhalten und die andere erscheint als Konflikt-Kopie statt still überschrieben zu werden. Gelöschte Notizbücher landen auf dem Server erst im Papierkorb.

## Wo es gehakt hat

**S Pen unter Samsung One UI.** Hält man beim Aufsetzen des Stifts die Seitentaste gedrückt, schickt Samsung One UI keine normalen `ACTION_DOWN`- und `ACTION_MOVE`-Events, sondern eigene Aktionscodes (`211` bis `214`). Erst als die App diese Codes gezielt abfing, wechselte die Seitentaste zuverlässig in den Radierer – auch mitten im Strich. Ein kurzer Klick beim Schweben über dem Display schaltet jetzt außerdem zwischen Textmarker und dem vorigen Stift um.

**Scharfe PDFs beim Zoomen.** Zuerst wurden PDF-Hintergründe mit in den Seiten-Cache gezeichnet und beim Hineinzoomen entsprechend unscharf. Jetzt zeichnet die App den PDF-Hintergrund direkt darunter und rendert den sichtbaren Ausschnitt 150 ms nach dem Ende von Zoom oder Scrollen in voller Bildschirmauflösung scharf nach.

**Animation mit Front-Buffer.** Beim Schließen eines Notizbuchs fliegt die Seite zurück in ihre Karte in der Bibliothek. Ein Screenshot des gesamten Containers scheiterte an der `LowLatencyCanvasView` darüber – erst als der Schnappschuss gezielt nur von der `NoteView` genommen wurde, lief die Rückwärts-Animation sauber.

**Kaltstart bei der Schnellnotiz.** Öffnete die Schnellnotiz-Kachel den Editor direkt beim Kaltstart, blieb die App auf dem Startbildschirm hängen. Das Öffnen erst nach dem ersten Frame zu starten, hat das Problem sofort behoben.

**Play Protect bei jedem Commit.** Anfangs ersetzte jeder Push auf `main` das `latest`-Release. Das bedeutete, dass Google Play Protect nach jedem kleinen Update auf dem Tablet wieder nach einem Scan fragte. Jetzt bauen Pushes auf `main` nur noch zur Kontrolle; ein neues Release für den [YFAppstore](/blog/yfappstore/) entsteht erst bei einem Versions-Tag (`v*`) oder per manuellem Start.

## Was ich dabei gelernt habe

- **Eigene Bausteine zahlen sich aus.** Weil Design, Animationen, Signatur-Setup und Store-Pipeline aus YFPaint schon standen, konnte ich fast die ganze Zeit in die eigentlichen Notiz-Funktionen stecken.
- **Echte Hardware ersetzt keinen Emulator.** Für Layout, 300-Seiten-PDFs und Logik war der Android-13-Tablet-Emulator super. Samsungs eigene S-Pen-Events und das echte Schreibgefühl zeigen sich aber erst auf dem Tablet selbst.
- **Einfache Sync-Regeln reichen oft.** Ganze Notizbücher per HTTP gegen Nginx abzugleichen, mit Konflikt-Kopien und Papierkorb, ist überschaubarer Code statt einer komplizierten Sync-Engine – und für meine eigenen Geräte völlig ausreichend.

YFNotes gibt es im [YFAppstore](https://apps.yfserver.de), der komplette Quellcode liegt auf [GitHub](https://github.com/YannikFroehlich/YFNotes).
