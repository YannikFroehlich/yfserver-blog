YFNotes ist eine App für handschriftliche Notizen auf Android-Tablets mit Stift, gebaut für das Galaxy Tab S7+ mit S Pen. Sie gehört zur selben Familie wie [YFPaint](/projects/yfpaint/) und sieht auch so aus.

## Funktionen

- **Notizbücher:** A4-Seiten oder eine endlose Leinwand. Das Papier ist leer, liniert, kariert oder gepunktet, dazu gibt es Vorlagen wie Cornell, To-do, Notenlinien und Wochenplaner.
- **Schreiben:** Füller, Kugelschreiber, Bleistift und Textmarker. Lieblingsstifte lassen sich als Favoriten speichern.
- **Formen:** Den Stift am Strichende kurz liegen lassen, und aus einem krakeligen Kreis wird ein sauberer.
- **Lasso:** Geschriebenes umkreisen und dann verschieben, drehen, vergrößern, umfärben oder in ein anderes Notizbuch kopieren.
- **PDF:** PDFs importieren und beschreiben, an ein Notizbuch anhängen oder das Notizbuch als PDF teilen.
- **Finden:** Handschrift durchsuchen, Ordner und Tags, Lesezeichen und eine Übersicht aller Seiten.
- **Schnellnotiz:** Eine Kachel in den Schnelleinstellungen öffnet sofort eine leere Seite.
- **Zeigen:** Ein Laserpointer zieht eine rote Linie, die nach einer Sekunde verblasst.

## Sichern und abgleichen

Gespeichert wird automatisch. Alle Notizbücher lassen sich in eine ZIP-Datei sichern. Auf Wunsch gleicht die App mehrere Geräte über einen eigenen Dienst im Heimnetz ab, ganz ohne fremde Cloud. Wird ein Notizbuch auf zwei Geräten geändert, bleiben beide Fassungen erhalten.

## Technik

Kotlin, ohne UI-Framework. Striche werden als Vektoren gespeichert und bleiben beim Zoomen scharf. Die Handschrift-Suche läuft mit ML Kit direkt auf dem Gerät.

Wie die App entstanden ist, steht im [Blogbeitrag](/blog/yfnotes/).
