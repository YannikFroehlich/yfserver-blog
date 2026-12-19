---
title: YFPaint – warum ich meine eigene Zeichen-App gebaut habe
description: Wie ich mit YFPaint eine eigene Zeichen-App für Android gebaut habe – ohne UI-Framework, mit Front-Buffer-Rendering, GPU-Ebenen-Cache und 120 fps, sodass sie spürbar flüssiger läuft als viele Play-Store-Apps.
date: 2026-12-16T20:00:00Z
cover: ../../../assets/blog/yfpaint/cover.webp
tags: [Android, Kotlin]
project: yfpaint
---

Auf dem Samsung Galaxy Tab S7+ zeichne ich gerne mit dem S Pen. Im Play Store gibt es zwar jede Menge Zeichen-Apps, aber zufrieden war ich mit kaum einer: Entweder hinkt der Strich spürbar hinter der Stiftspitze her, die Oberfläche ruckelt sobald mehrere Ebenen im Spiel sind, oder die Hälfte der Funktionen steckt hinter Abos, Werbung und überladenen Menüs. Also habe ich mir meine eigene Zeichen-App gebaut: **YFPaint**. Und das Beste daran: Sie läuft auf meinem Tablet und Handy spürbar flüssiger und direkter als die Apps, die ich vorher aus dem Play Store ausprobiert habe.

## Schlank gebaut statt Framework-Ballast

Ein großer Teil der Geschwindigkeit kommt daher, was YFPaint *nicht* mitschleppt. Die App besteht aus einem einzigen Gradle-Modul in Kotlin – ohne Jetpack Compose, ohne AppCompat, ohne XML-Layouts und ohne schwere Drittanbieter-SDKs. Es gibt genau eine `Activity`, eine eigene `PaintView` und nur drei kleine AndroidX-Bibliotheken:

- **`androidx.graphics:graphics-core`** für `LowLatencyCanvasView` (Front-Buffer-Rendering).
- **`androidx.input:input-motionprediction`** für die Bewegungsvorhersage beim Zeichnen.
- **`androidx.core`** allein für den `FileProvider` beim Teilen von Bildern.

Die komplette Oberfläche entsteht direkt im Code – leichtgewichtig, mit eigenem hellen und dunklen Grafit-Design, schwebenden Werkzeugleisten und einem eigenen Layout fürs Handy (im Hochformat wandern die Malwerkzeuge nach unten, im Querformat nach oben). Es gibt keinen Startbildschirm mit Werbung, keinen Account-Zwang und kein Hintergrund-Tracking.

## Warum YFPaint so viel flüssiger läuft

Bei Zeichen-Apps auf Android entscheiden vor allem zwei Dinge über das Gefühl beim Malen: wie schnell die Tinte unter dem Stift erscheint und ob die Bildrate bei vielen Ebenen stabil bei 120 fps bleibt. Genau an diesen beiden Stellen hakt es bei vielen Play-Store-Apps – und genau dort habe ich am meisten Arbeit hineingesteckt:

- **Front-Buffer-Rendering mit Bewegungsvorhersage (`WetLayer`):** Normale Android-Views warten zwei bis drei Frames in der Render-Warteschlange, bevor ein Strich sichtbar wird. YFPaint zeichnet den laufenden Strich direkt in einen Front-Buffer über der Leinwand und rechnet mit `motionprediction` ein kurzes Stück voraus. Beim nächsten Frame wird die Vorhersage sauber ersetzt, sodass die Linie quasi an der S-Pen-Spitze klebt.
- **GPU-Hardware-Kopien nach `generationId`:** Androids Grafik-Pipeline lädt normale, veränderbare Bitmaps bei jedem einzelnen Frame erneut auf die Grafikkarte hoch. YFPaint erstellt stattdessen `Bitmap.Config.HARDWARE`-Kopien jeder Ebene und erneuert eine Kopie erst, wenn sich die `generationId` der Ebene wirklich geändert hat.
- **GPU-Ebenen-Cache (`StackCache`):** Bei vielen Ebenen fasst YFPaint alle unveränderten Ebenen unterhalb und oberhalb der aktiven Ebene automatisch in GPU-`RenderNode`s zusammen. Beim Zeichnen, Zoomen, Drehen oder Schweben mit dem Stift rendert die Grafikkarte pro Frame nur zwei bis drei Texturen statt zwanzig einzelner Ebenen.
- **GPU-Filter und Ebenen-Effekte:** Nicht-destruktive Ebenen-Effekte (Schlagschatten, Kontur, Schein nach außen) sowie Einstellungsebenen (Tonwerte, Kurven, Verlaufsumsetzung, Weichzeichnen) laufen direkt auf der GPU über `RenderEffect` und eigene AGSL-Shader.
- **Inkrementelles Ebenen-Panel:** Selbst bei vielen Ebenen bleiben UI-Animationen bei 120 fps, weil unveränderte Ebenen-Zeilen nicht neu aufgebaut und Vorschaubilder entprellt aktualisiert werden.

## Keine Spielzeug-App, sondern voller Funktionsumfang

Dass die App schlank ist, heißt nicht, dass Funktionen fehlen. Über die Zeit ist YFPaint zu einer vollwertigen Zeichen-App herangewachsen:

- **Pinsel & Dynamik:** 52 Vorlagen in neun Gruppen plus eigener Pinsel-Editor (eigene Pinselformen und Papierkörnungen aus Bildern, spitze Strichenden, Strich-Glättung, Druck-/Neigungs-/Tempo-Kurven und Stift-Kalibrierung).
- **Ebenen-System:** Beliebig viele Ebenen und Ebenengruppen, 17 Mischmodi, Schnittmasken, Ebenenmasken, Referenzebene fürs Füllen, Einstellungsebenen und nicht-destruktive Ebenen-Effekte.
- **Werkzeuge & Hilfen:** Auswahlwerkzeuge samt weicher Kante, Transformieren (frei, verzerren, 4×4-Verformen), Verflüssigen, Klonstempel, Mehrpunkt-Verläufe, Symmetrie (bis 16 Segmente / Kaleidoskop), Perspektiv- und Isometrie-Hilfslinien, Zeichenraster, ein drehbares Lineal, Form-Erkennung, Text-Werkzeug, Navigator-Vorschau sowie ein Referenzbild pro Projekt und ein Tonwert-Check (Graustufen-Vorschau).
- **Workflow & Export:** Deterministischer Undo/Redo-Verlauf mit Checkpoints und Verlaufs-Schieberegler, automatische Versionen, Zeitraffer-Vorschau direkt in der App und MP4-Export (inklusive 30-Sekunden-Export), PSD-Import und -Export mit Ebenen, Galerie mit Stapeln, Suche, 30-Tage-Papierkorb und ZIP-Backup.

## Wo es gehakt hat

**Schwarzes Fenster im Release-Build.** Eine GPU-Hardware-Kopie (`copy(HARDWARE)`) direkt innerhalb von `onDraw` anzulegen, funktionierte im Debug-Build einwandfrei – im Release-Build blieb das gesamte Fenster plötzlich schwarz. Erst als die Kopien nach dem Frame über ein gepostetes Runnable erzeugt wurden, liefen Debug- und Release-Build identisch.

**Verschobener Front-Buffer ab Android 15.** `LowLatencyCanvasView` positioniert seine `SurfaceView` relativ zur eigenen Position im Eltern-Container. Sobald der Root-Container wegen Edge-to-Edge-Insets unterhalb der Statusleiste gepolstert war, saß der laufende Strich genau um diesen Versatz neben dem Stift. Ein eigener `FrameLayout`-Wrapper bei `(0, 0)` löste das Problem sauber.

**Flackern beim Absetzen des Stifts.** Leert man den Front-Buffer sofort beim Übernehmen des fertigen Strichs in die Ebene, verschwindet der Strich für einen kurzen Moment, weil die Ebene erst ein paar Frames später nachzieht. YFPaint schiebt das Overlay deshalb im selben Frame aus dem sichtbaren Bereich und leert den Puffer erst beim Start des nächsten Strichs.

**8-Bit-Drift beim Verwischen.** Normales 8-Bit-Canvas-Blending driftet bei Hunderten überlappenden Verwisch-Abdrücken langsam ins Schwarze. Die Verwisch-Funktion rechnet deshalb direkt mit Float-Arithmetik auf den Pixeln.

## Was ich dabei gelernt habe

- **Selbst bauen lohnt sich, wenn Performance zählt.** Ohne den Ballast generischer Frameworks und Werbe-SDKs lässt sich aus einem Android-Tablet erstaunlich viel herausholen.
- **Messen statt raten – und Release-Builds testen.** Viele Optimierungen (wie `StackCache` und Hardware-Bitmaps) haben sich erst durch echte Frame-Zeit-Messungen auf dem Tablet gezeigt, und manche Grafik-Eigenheiten tauchen überhaupt erst im Release-Build auf.
- **Determinismus macht Undo simpel und zuverlässig.** Wenn jeder Strich seinen eigenen Zufalls-Seed und seine unveränderlichen Pinsel-Einstellungen mitbringt, braucht der Verlauf keine gigantischen Bildkopien und bleibt trotzdem pixelgenau.

Aus derselben Basis ist kurz darauf übrigens auch meine Notiz-App [YFNotes](/blog/yfnotes/) entstanden. YFPaint gibt es über meinen [YFAppstore](https://apps.yfserver.de), der komplette Quellcode liegt auf [GitHub](https://github.com/YannikFroehlich/YFPaint).
