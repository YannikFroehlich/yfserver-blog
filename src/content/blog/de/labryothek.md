---
title: Labryothek – vom Azubi-Projekt zum Horror-Labyrinth in 3D
description: Wie aus einem Labyrinthspiel für neue Azubis ein 3D-Spiel in einer Geisterbibliothek wurde – mit Godot, Claude Opus 5.6 und vielen Spieltests. Mit Screenshots von der ersten Version bis heute.
date: 2026-12-23T02:00:00Z
cover: ../../../assets/blog/labryothek/cover.webp
project: labryothek
tags: [Godot, C#, Windows, Android, KI]
---

**Labryothek** war ursprünglich ein Projekt für neue Auszubildende in meiner Firma: ein Labyrinth in einer Bibliothek, in dem man das goldene Buch finden muss. Heute ist daraus ein Horrorspiel in der Ich-Perspektive geworden, mit Fackel, Türmen über mehrere Etagen und einem Geist, der einen jagt.

Hier halte ich fest, wie es dazu kam und wie ich dabei mit Claude gearbeitet habe.

## Der Anfang: ein Azubi-Projekt

Als Azubi habe ich das Spiel allein gebaut. Angefangen hat es im September 2025 mit C# und WPF, also der Technik, mit der man sonst eher Fenster und Formulare für Windows baut. Zuerst gab es nur den Level Builder, in dem man Wände, Wege, Start und Ziel auf ein Raster malt. Zwei Tage später war das Labyrinth in 2D spielbar.

![Version 1.0 in 2D: das Labyrinth von oben, der Hinweisweg zum goldenen Buch ist gelb markiert](../../../assets/blog/labryothek/wpf-2d.webp)

Danach kamen Musik, Geräusche und Einstellungen dazu, und im Oktober eine 3D-Ansicht. Man bewegte sich darin Feld für Feld und drehte sich in 90-Grad-Schritten. Am 19. November 2025 war Version 1.0 fertig.

![Version 1.0 in 3D: ein Gang aus Bücherregalen mit Kompass und Timer](../../../assets/blog/labryothek/wpf-3d.webp)

## Neue Ideen, alte Technik

Die Idee mit der Bibliothek hat mich nicht losgelassen. Im August 2026 habe ich den Code mit Claude aufgeräumt, und im Dezember ging es richtig weiter: freie Bewegung mit Maus und Tastatur, eine Laterne als einziges Licht, zufällige Labyrinthe, Schlüssel und Türen in drei Farben, Schränke zum Verstecken und ein Geist, der Schritte hört.

![Die WPF-Version im Dezember 2026: dunkler, mit Minimap und neuen Bücherregalen](../../../assets/blog/labryothek/wpf-dezember.webp)

Damit war WPF aber am Ende. Es kann zwar 3D anzeigen, ist aber keine Spiele-Engine. Echte Schatten, Nebel und Animationen hätte ich mir alle selbst zusammenbauen müssen. Also habe ich Claude gefragt, ob man das Spiel mit einer richtigen Engine noch einmal bauen kann.

## Neustart mit Godot

Am 22. Dezember stand der erste Prototyp in **Godot 4**. Godot kann C#, deshalb konnten die Spielregeln aus der alten Version mit umziehen: Labyrinthe erzeugen, Wege suchen, Schlüssel und Türen, Gehör und Blickfeld des Geistes. Neu ist alles, was man sieht.

![Das goldene Buch auf seinem Altar, ringsum Kerzen, Büsten und Gemälde](../../../assets/blog/labryothek/altarraum.webp)

Die Bibliothek besteht jetzt aus echter Geometrie, die der Code selbst aufbaut, bis hin zu einzelnen Büchern im Regal. Dazu kommen Kerzen, Spinnweben, Bodennebel und Fenster, durch die der Mond scheint.

![Blick durch ein Fenster auf Mond, Berge und Tannen](../../../assets/blog/labryothek/fenster.webp)

Die Fackel ist nicht nur Deko: Sie brennt nach zwei Minuten herunter, und dann muss man ein Feuerzeug finden. Im Dunkeln sieht der Geist einen dafür schlechter.

### Spielfigur und Geist

Man spielt den Hüter der Bibliothek, mit Kapuze und geflickter Porzellanmaske. Schaut man nach unten, sieht man seinen Körper und die Füße beim Laufen. Gejagt wird man vom Archivar, der hier schon viel zu lange liest. Er hat vier Arme und ein Geweih, und aus der Ferne kommt er auf allen vieren.

![Links die Spielfigur mit Fackel, rechts der Geist](../../../assets/blog/labryothek/figuren.webp)

Auf gerader Strecke ist er etwas schneller als man selbst. Abhängen kann man ihn nur um Ecken, oder man versteckt sich in einem Schrank oder unter einem Tisch. Kommt er näher, verschwinden die Farben, und vom Rand läuft Tinte ins Bild.

![Der Geist jagt durch den Gang, am Bildrand läuft Tinte herein](../../../assets/blog/labryothek/geist-im-gang.webp)

### Türme und Level Builder

Neben normalen Labyrinthen gibt es Türme mit drei oder vier Etagen. Jede hat ihren eigenen Grundriss, breite Treppen verbinden sie, und das goldene Buch liegt ganz oben.

![Eine breite Treppe führt in einem Turm zur nächsten Etage](../../../assets/blog/labryothek/turm.webp)

Auch der Level Builder ist geblieben, mit dem alles angefangen hat. Man zeichnet darin Räume in sieben Formen und die Gänge dazwischen und setzt Start, goldenes Buch, Schlüssel und Türen selbst.

![Der Level Builder mit runden und eckigen Räumen, einem Schlüssel und einer Tür](../../../assets/blog/labryothek/level-editor.webp)

### Einrichtung und Tutorial

Beim ersten Start landet man seit Version 1.0.12 nicht mehr direkt im Hauptmenü. Das Spiel fragt zuerst die Sprache ab, dann Helligkeit, Grafik und Lautstärken. Gerade die Helligkeit ist hier wichtig: Ist das Bild zu hell, ist nichts mehr gruselig, ist es zu dunkel, sieht man den Geist nicht kommen.

![Die Einrichtung beim ersten Start: Helligkeit einstellen, die Kerzen unten zeigen den Fortschritt](../../../assets/blog/labryothek/einrichtung.webp)

Danach geht es auf Wunsch in ein kurzes Tutorial. Es ist ein eigenes kleines Labyrinth, in dem man alles einmal selbst macht: die Fackel wieder anzünden, einen Schlüssel holen, eine Tür aufschließen und sich im Schrank verstecken, während der Geist vorbeiläuft. Statt langer Texte steht immer nur ein Satz da.

![Das Tutorial: Am Ende des Gangs taucht der Geist auf, man soll sich im Schrank verstecken](../../../assets/blog/labryothek/tutorial.webp)

## Wie ich mit Claude gearbeitet habe

Die komplette Godot-Version ist mit **Claude Opus 5.6** in Claude Code entstanden. An der WPF-Version hatten vorher ältere Modelle mitgearbeitet: Sonnet 5 beim Aufräumen im August und Opus 5.5 beim Ausbau im Dezember.

Den Code hat dabei Claude geschrieben, auch die Figuren: Sie sind nicht in Blender modelliert, sondern werden von Skripten erzeugt. Von mir kamen die Ideen, die Entscheidungen und die Spieltests. Das lief meistens so ab:

- **Sagen, was ich will.** Oft habe ich einfach eingesprochen, was mir beim Spielen aufgefallen ist, manchmal acht Punkte auf einmal.
- **Tickets.** Claude hat daraus Tickets in [Lunora](/projects/lunora/) gemacht und sie der Reihe nach abgearbeitet. So ging auch bei langen Listen nichts verloren.
- **Selbst testen lassen.** Das Spiel hat einen Prüfmodus, in dem es allein durch das Labyrinth zum Ziel läuft, Screenshots macht und die Bildrate misst. Claude hat sich diese Bilder angesehen und nachgebessert, bevor ich etwas zu sehen bekam. Dazu kommen 79 Unit-Tests für die Spielregeln.
- **Freigeben.** Jede Änderung kam als Pull Request. Live ging sie erst, wenn ich zugestimmt habe.

Vom ersten Godot-Prototyp bis zur aktuellen Version 1.0.12 hat das zwei Tage gedauert.

## Wo es gehakt hat

**WPF war zu langsam.** Die alte 3D-Ansicht bestand aus Tausenden einzelnen Würfeln und lief entsprechend zäh. Zusammengefasste Wände und weniger gezeichnete Blöcke haben geholfen, aber jede neue Idee stieß wieder an dieselbe Grenze. Das war am Ende der Hauptgrund für den Neustart mit Godot.

**Eine Bibliothek hat sehr viele Bücher.** Auch in Godot kostet es Leistung, wenn jedes Buch echte Geometrie ist. Deshalb zeichnet das Spiel nicht, was hinter Regalen verschwindet, und nur Bücher in der Nähe werfen Schatten. Auf meiner RTX 3080 läuft es jetzt mit rund 360 Bildern pro Sekunde, und für schwächere Rechner gibt es niedrigere Grafikstufen.

**Figuren und Animationen wirkten starr.** Das hat die meisten Anläufe gebraucht. Der erste Geist bewegte sich ruckartig wie eine Animatronic, und die Spielfigur stand im Hauptmenü steif herum. Beide Figuren gibt es inzwischen in der dritten Fassung. Jetzt atmen sie, verlagern ihr Gewicht, und die Füße bleiben beim Laufen am Boden.

**Der Geist war keine Gefahr.** Anfangs war er langsamer als man selbst, man konnte also einfach wegrennen, und die Spannung war weg. Nur schneller machen wäre unfair gewesen. Jetzt holt er einen auf gerader Strecke ein, verliert aber nach zwei oder drei Ecken die Spur.

**Die Türme sahen überall gleich aus.** In der ersten Fassung war jede Etage derselbe Grundriss, nur gedreht. Jetzt gibt es verschiedene Arten von Etagen, und in einem Turm sind nie zwei gleich aufgebaut.

**Der Schlüssel klang nicht nach Schlüssel.** Fast alle Geräusche im Spiel sind berechnet. Beim Aufschließen hat das nicht funktioniert: Erst hörte man fast nichts, dann war es laut, aber eben kein Schlüssel. Claude kann Töne nur messen und nicht hören, deshalb fiel das erst mir beim Spielen auf. Jetzt steckt dort eine echte, frei nutzbare [Aufnahme eines großen Schlüssels](https://bigsoundbank.com/lock-and-big-key-s0378.html) in einer Holztür.

## Was ich dabei gelernt habe

- **Selbst spielen bleibt wichtig.** Die Tests merken, ob man ins Ziel kommt. Ob sich eine Fackel echt anfühlt oder ein Geist gruselig ist, merkt man nur beim Spielen.
- **Regeln und Grafik trennen lohnt sich.** Weil die Spiellogik schon in der WPF-Version ein eigenes Projekt war, konnte sie in die neue Engine umziehen.
- **Genaues Feedback bringt am meisten.** „Mach es schöner“ geht auch, aber „die Fackel hakt beim Laufen“ führt viel schneller zum Ziel.

## Update: Version 1.2

*Stand 24. Dezember 2026, Bilder vom 28. Dezember (Version 1.10). Der Text oben beschreibt Version 1.0.12, nur der Abschnitt über Türme und Level Builder ist aktuell. Seitdem hat sich einiges geändert:*

- **Neue Labyrinthe.** Die Karten bestehen nicht mehr aus gleich großen Feldern, sondern aus freien Grundrissen mit geschwungenen Gängen und runden oder eckigen Räumen. Auch die Türme sind so gebaut.
- **Eingerichtete Räume.** Es gibt Kaminzimmer, Archiv, Wintergarten und mehr, mit Möbeln und Pflanzen aus Blender. Figuren und Möbel entstehen weiterhin über Skripte.
- **Tilda.** Der zweite Geist ist blind, hört aber viel weiter.
- **Mehr zu entdecken.** Tägliche Labyrinthe, Karten-Codes zum Nachspielen und ein Tagebuch mit zwölf Seiten.
- **Intro und Musik.** Das Spiel startet mit einem kurzen Intro, und das Hauptmenü hat eigene Musik.
- **Eine lebendigere Spielfigur.** Im Hauptmenü schaut sie sich um, verlagert ihr Gewicht und zupft am Schal.

![Ein Kaminzimmer mit Ledersesseln und Bücherregalen](../../../assets/blog/labryothek/kaminzimmer.webp)

![Mondlicht fällt durch ein Fenster in einen langen Büchergang](../../../assets/blog/labryothek/mondlicht.webp)

Der Level Builder war in Version 1.2 ausgeblendet, weil er noch mit Feldern arbeitete. Seit Version 1.3 ist er für die neuen Karten zurück.

## Update: Version 1.12

*Stand 29. Dezember 2026. Seit Version 1.2 ist noch einmal viel dazugekommen:*

- **Android.** Labryothek läuft seit Version 1.8 auch auf Handys und Tablets, mit Joystick und Knöpfen auf dem Bildschirm. PC und Handy bekommen jede neue Version gleichzeitig.
- **Eine Geschichte.** Acht Kapitel erzählen von Ansgar und Tilda, den beiden Geistern, und von Balthasar, dem Sternenzähler. Dazu gibt es 21 Erfolge.
- **Der Albtraum.** Ansgar und Tilda sind im selben Labyrinth wach, und Hinweise gibt es keine.
- **Neue Orte.** Im überfluteten Keller ist jeder Schritt lauter, auf dem Dachboden knarren die Bretter. In manchen Labyrinthen öffnen drei Bücher einen geheimen Weg.
- **Sternwarte und Balthasar.** Neu in Version 1.12: ein Labyrinth unter einem Glasdach mit Sternenhimmel. Dort wartet Balthasar aus Messing, der sich nur bewegt, wenn niemand hinsieht.
- **Zu zweit.** Zwei Spieler suchen das Buch gemeinsam, übers Internet mit einem kurzen Raum-Code oder im Heimnetz. Seit Version 1.11 geht das auch mit der ganzen Geschichte, und mit einem Zeichen zeigt man dem anderen eine Stelle.
- **Weiterspielen.** Seit Version 1.11 lässt sich ein Labyrinth mittendrin verlassen und später an derselben Stelle fortsetzen.
- **Untertitel für Geräusche.** Ein Pfeil zeigt, woher etwas kommt. Dazu gibt es größere Texte.
- **Mods.** Labyrinthe, Klänge und ganze Oberflächen lassen sich direkt im Spiel installieren. Wie man selbst eine Mod baut, steht in der [Anleitung](https://github.com/YannikFroehlich/Labryothek-Godot/blob/main/Mods/LIESMICH.md).

![Ein Saal der Sternwarte: Mondlicht fällt durch ein Fenster, über dem Glasdach stehen die Sterne](../../../assets/blog/labryothek/sternwarte.webp)

![Balthasar aus Messing steht mit erhobenem Arm im Gang](../../../assets/blog/labryothek/balthasar.webp)

## Herunterladen

Labryothek gibt es kostenlos in sieben Sprachen:

- **Windows:** im [App Store](https://apps.yfserver.de/#/win/labryothek) oder direkt bei [GitHub](https://github.com/YannikFroehlich/Labryothek-Godot/releases/latest)
- **Android:** im [YFAppstore](https://apps.yfserver.de/#/de.yfserver.labryothek), ab Android 7 auf 64-Bit-Geräten mit Vulkan
