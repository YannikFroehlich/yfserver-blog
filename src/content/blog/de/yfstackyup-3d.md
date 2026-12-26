---
title: Von 2D zu 3D – wie YFStackyUp neu gebaut wurde
description: Mein Turmbau-Spiel lief, sah mir aber zu flach aus. Seit Version 2.0 steht der Turm in einer echten 3D-Welt. Was sich geändert hat, was bleiben durfte und wie ein Bot die Level testet.
date: 2026-12-26T10:00:00Z
cover: ../../../assets/blog/yfstackyup-3d/cover.webp
project: yfstackyup
tags: [Godot, Android, KI]
---

In **YFStackyUp** gleitet ein Block über den Turm, man tippt, und was übersteht, fällt herunter. Die erste Fassung für Android ist Anfang Oktober 2026 an zwei Tagen entstanden, mit Leveln, Missionen und Shop. Sie lief gut, sah mir aber zu flach aus. An Heiligabend kam Version 2.0, und dafür wurde die komplette Darstellung neu gebaut.

![Links Version 1 mit flachem Turm, rechts Version 2.0 mit Turm und Landschaft in 3D](../../../assets/blog/yfstackyup-3d/vorher-nachher.webp)

## Version 1: gemaltes 3D

Die erste Version war ein 2D-Spiel, das nach 3D aussehen sollte. Die Blöcke hatten eine gemalte Oberseite, die Stadt dahinter war ein flaches Bild. Neue Blöcke kamen immer nur von links oder rechts.

Das hat funktioniert, aber man schaute immer von vorn auf eine Wand. Mehr als eine Richtung gab es nicht, weder für die Blöcke noch für die Kamera.

## Version 2.0: eine echte Welt

Jetzt steht der Turm in einer 3D-Szene in Godot 4. Das ändert auch das Spiel:

- **Zwei Richtungen.** Blöcke kommen abwechselnd von zwei Seiten, und der Überstand wird auf beiden Achsen abgeschnitten. Der Turm wird also nicht nur schmaler, sondern auch kürzer.
- **Echte Physik.** Abgeschnittene Stücke und umkippende Türme fallen nach den Regeln der Physik-Engine.
- **Neue Regeln.** In der dritten Welt mit 30 neuen Leveln dreht sich die Kamera um den Turm, oder der Block verschwindet zwischendurch.
- **18 Landschaften.** Vom Hausdach bis zur Kristallhöhle. Weiter oben kommen Wolken und Ballons, dann Satelliten und Planeten.

![Vier Kulissen aus Version 2.0: Strand, Kristallhöhle, Wolken und Gewitter](../../../assets/blog/yfstackyup-3d/kulissen.webp)

Die Modelle liegen nicht als Dateien im Projekt. Alle Kulissen entstehen im Code aus einfachen Formen. Auch die 22 Musikstücke und die Geräusche werden von Skripten erzeugt. Jedes Stück hat eine ruhige und eine treibende Spur, und die zweite blendet sich ein, je höher und besser man spielt.

## Was bleiben durfte

Die Regeln rechnen weiterhin so wie vorher, nur mit einer zweiten Achse. Die 3D-Welt zeigt das Ergebnis im Maßstab 1:100 an. Deshalb musste nicht alles von vorn beginnen, und alte Spielstände gelten weiter: Rekorde, Münzen, Sterne und gekaufte Sachen sind noch da.

Verschwunden ist der Geist-Turm, der in Version 1 den eigenen Rekord gezeigt hat. Jetzt schwebt auf der Höhe des Rekords ein goldener Ring.

## Ein Bot spielt alle Level

90 Level kann ich nicht nach jeder Änderung selbst durchspielen. Deshalb gibt es einen Bot, der sie alle spielt, dazu die wechselnden Regeln der Wochen. Er tut das in drei Stärken, von normal bis Profi, und tippt wie ein Mensch mal etwas zu früh oder zu spät. So fällt auf, wenn ein Level zu schwer ist. Ein zweites Skript macht Bilder von allen Bildschirmen, damit überlappende Knöpfe auffallen.

Gebaut wurde die neue Version mit Claude Opus 5.6. Wie so etwas bei mir abläuft, steht in [21 Projekte in einem Jahr](/blog/bauen-mit-ki/).

## Was ich dabei gelernt habe

- **Regeln und Bild trennen.** Das hat schon bei [Labryothek](/blog/labryothek/) den Wechsel auf eine neue Engine möglich gemacht. Hier war es dasselbe.
- **Der Spielstand ist heilig.** Ein schöneres Spiel nützt nichts, wenn nach dem Update der Rekord weg ist.
- **Eine zweite Achse ändert mehr als die Optik.** Angefangen hat es damit, dass mir das Spiel zu flach aussah. Neue Regeln wie die drehende Kamera sind erst dadurch möglich geworden.

YFStackyUp gibt es kostenlos im [YFAppstore](https://apps.yfserver.de/#/de.yfserver.stackyup).
