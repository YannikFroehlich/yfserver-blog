---
title: YFComponents – ein einheitliches Design für alle meine Apps
description: Warum ich mit YFComponents eine eigene, framework-unabhängige Komponenten-Bibliothek gebaut und in meine Web-Apps eingebunden habe – mit reinem CSS, Vanilla-JS, Playwright-Tests und automatischen Releases.
date: 2026-12-16T21:00:00Z
cover: ../../../assets/blog/yfcomponents/cover.webp
tags: [Design-System, CSS, JavaScript]
project: yfcomponents
---

Auf meinem Homeserver laufen inzwischen mehrere eigene Web-Apps nebeneinander: [Lunora](/projects/lunora/) und [Nexora](/projects/nexora/) in Django, [RoundRush](/projects/roundrush/) in Angular, dazu [MyTools](/projects/mytools/), mein Portal und der Web-Store. Mit der Zeit hat jede App ihre eigenen Textfelder, Auswahlboxen, Schalter, Datums-Picker und Tabellen bekommen – überall ein bisschen anders gestylt, überall doppelt gepflegt. Damit alle Apps wie aus einem Guss wirken, habe ich das Ganze in eine eigene Bibliothek ausgelagert: **YFComponents**.

## Eine Bibliothek für Django, Angular und statische Seiten

Die wichtigste Entscheidung am Anfang: **kein Framework.** Eine React- oder Angular-Komponentenbibliothek hätte mir bei Django-Templates nichts genutzt, und umgekehrt. Deshalb besteht YFComponents im Kern aus genau zwei Dateien:

- **`yf-components.css`** mit allen Styles auf Basis der `--yf-*`-Design-Tokens (Hell- und Dunkelmodus automatisch über `data-theme` oder `prefers-color-scheme`, selbst gehostete Geist-Schrift).
- **`yf-components.js`** (plus ES-Modul `yf-components.mjs` und TypeScript-Typen `yf-components.d.ts`) für interaktive Bausteine.

Keine externen Abhängigkeiten, keine CDNs, keine Inline-Handler und keine `data:`-URIs – damit läuft die Bibliothek auch unter strengen Content-Security-Policies. Alle Klassen beginnen mit `yf-`, sodass sie nirgends mit bestehendem App-CSS kollidieren.

## Was alles drinsteckt

Statt nur Rahmen um `<input>`-Felder zu ziehen, deckt YFComponents inzwischen fast alle wiederkehrenden Bedienelemente meiner Apps ab:

- **Formular-Grundlagen:** Textfelder, Textareas (mit optionalem Auto-Resize), Checkboxen, Radio-Buttons, Pill-Schalter (`.yf-switch`), gefüllte Schieberegler (`.yf-range`), Datei-Uploads und eine Drag-and-Drop-Dropzone.
- **Eigene Dropdowns & Picker:** Ein gestyltes Dropdown für `.yf-select` (optional mit Icons – damit konnte Lunora sein eigenes Icon-Dropdown komplett ersetzen), eine durchsuchbare ARIA-Combobox, Toggle-Chips, Multi-Selects sowie eigene Picker für Datum, Zeitraum (`.yf-daterange`), Uhrzeit, Datum+Uhrzeit (`datetime-local`) und Farben (`.yf-colorpicker` mit 2D-Farbfeld, Hue-Regler, Hex-Eingabe, Swatches und optionaler Pipette). Wo der native Browser-Picker besser passt, schaltet `data-yf-native` ihn gezielt ab.
- **Tabellen & Dialoge:** Responsive Tabellen (`.yf-table`) mit dreistufiger Sortierung samt FLIP-Animation, eigener Spalten-Filterzeile, mobiler Sortier-/Filter-Leiste und Zeilen-Klickaktionen. Dazu Modals (auf dem Handy automatisch als Bottom-Sheet), gestylte native `<dialog>`-Elemente, Toasts (`YFComponents.toast()`), Tabs, Segmented Controls und Fortschrittsbalken.
- **Zweisprachigkeit:** Alle Texte der Picker und Komponenten laufen auf Deutsch und Englisch.

## Einbindung in die Apps und Release-Pipeline

Ein Design-System hilft nur, wenn die Übernahme in bestehende Projekte nicht wehtut. Über ein kleines `sync.sh`-Skript lassen sich die aktuellen Dateien mit einem Befehl in das `static/`- oder `public/`-Verzeichnis jeder App übernehmen. Ein GitHub-Actions-Workflow sorgt außerdem dafür, dass bei einer neuen Version auf `main` automatisch ein SemVer-Tag und ein GitHub-Release entstehen; End-to-End-Tests mit **Playwright** prüfen die Komponenten vorab auf Desktop und Mobile.

In mehreren Apps ist YFComponents bereits fest im Einsatz:

- **Lunora:** Vollständig umgestellt – alle 50 Django-Formulare und 184 Formular-Controls über 42 Templates nutzen inzwischen YFComponents, inklusive des neuen `.yf-select`-Dropdowns.
- **RoundRush:** `yf-components.css` und `yf-components.js` sind direkt in die Angular-App eingebunden.
- **Nexora:** Eingabefelder, Selects, Farb- und Dateifelder sowie Schalter, Raster-Umschalter und Schieberegler in den HUD-Editoren laufen ebenfalls über YFComponents.

## Wo es gehakt hat

**Picker hinter offenen `<dialog>`-Modals.** Native `<dialog>`-Elemente liegen im Top-Layer des Browsers – über allem, was normal im `<body>` hängt. Öffnete man in einem Modal einen Datums- oder Farbwähler, verschwand das Popover zunächst unsichtbar dahinter. Erst als YFComponents das nächste offene `<dialog>` erkennt und das Popover direkt darin einhängt, lagen alle Picker zuverlässig obenauf.

**Werte, die per Skript geändert werden.** In interaktiven Editoren wie Nexora setzen Skripte Farbwerte oder Schieberegler direkt per JavaScript, ohne dass ein Nutzer-`input`-Event feuert. Die eigenen Farbwähler und Regler mussten deshalb lernen, auch programmatische Wertänderungen sauber mitzuziehen, damit Oberfläche und echtes `<input>` nie auseinanderlaufen.

**Soft-Navigation in Django-Apps.** In Lunora tauscht die Soft-Navigation regelmäßig Teile der Seite ohne kompletten Reload aus. `YFComponents.init(root)` unterstützt deshalb gezielt einzelne Teilbäume und räumt verwaiste Picker-Overlays beim Neu-Initialisieren automatisch auf.

## Was ich dabei gelernt habe

- **Einmal richtig bauen spart bei jeder neuen App Zeit.** Seit YFComponents steht, sehen neue Formulare und Einstellungsseiten sofort stimmig aus – ohne dass ich wieder CSS für Fokus-Ringe, Dark-Mode-Selects oder Datumsfelder schreiben muss.
- **Vanilla-CSS und -JS sind das beste gemeinsame Dach.** Wer Django, Angular und statische Seiten betreibt, fährt mit einer kleinen, abhängigkeitsfreien Schicht am flexibelsten.
- **Playwright lohnt sich gerade für UI-Komponenten.** Tastatursteuerung, Mobile-Layouts und Filterzeilen lassen sich so bei jeder Änderung verlässlich testen, bevor ein Update in mehrere Apps wandert.

Der komplette Quellcode samt Demo-Seite und API-Dokumentation liegt auf [GitHub](https://github.com/YannikFroehlich/YFComponents).
