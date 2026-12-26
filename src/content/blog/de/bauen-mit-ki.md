---
title: 21 Projekte in einem Jahr – wie ich mit KI baue
description: Wie so viele Projekte in einem Jahr entstehen konnten, wie viel davon Claude geschrieben hat, wie ein Auftrag bei mir abläuft und was trotzdem an mir hängen bleibt.
date: 2026-12-26T12:00:00Z
cover: ../../../assets/blog/bauen-mit-ki/cover.webp
tags: [KI, GitHub]
---

Auf dieser Seite stehen 21 Projekte, und alle ihre Repositories habe ich 2026 angelegt. Nur [Labryothek](/blog/labryothek/) hat eine Vorgeschichte aus dem Jahr davor. Neben einer Ausbildung klingt das nach zu viel für eine Person. Die ehrliche Antwort: Ich habe das nicht alles selbst getippt. Ein großer Teil ist mit **Claude** entstanden, einer KI von Anthropic, die ich in Claude Code benutze.

## Was Git dazu sagt

Wenn Claude an einem Commit mitarbeitet, steht das normalerweise in der Commit-Nachricht. Deshalb kann ich nachzählen, ohne Merges und auf dem Hauptzweig, Stand 26. Dezember 2026:

| Projekt | Start | Commits | davon mit Claude |
| --- | --- | --- | --- |
| [MyTools](/projects/mytools/) | April | 319 | 33 |
| [Lunora](/projects/lunora/) | Juni | 564 | 447 |
| [YFRemote](/projects/yfremote/) | August | 546 | 363 |
| [RoundRush](/projects/roundrush/) | September | 295 | 260 |
| YFStackyUp | Oktober | 32 | 32 |

Der Rest ist nicht automatisch von Hand geschrieben. Vor Claude habe ich mit ChatGPT, Codex und GitHub Copilot gearbeitet, und das steht nicht in den Commits. In MyTools taucht Claude erst Ende August auf, knapp vier Monate nach dem Start. Bei YFStackyUp war es vom ersten Commit an dabei.

Seit September ist auch die Zahl der Commits pro Monat stark gestiegen:

![Commits pro Monat aus dem Jahresrückblick: von 25 im Januar auf über 1.400 im Dezember](../../../assets/blog/bauen-mit-ki/commits.webp)

Mehr Commits heißen aber nicht automatisch bessere Software. Sie zeigen nur, wie viele kleine Schritte es waren.

## So läuft ein Auftrag ab

1. **Beschreiben.** Ich sage, was mich stört oder was ich haben will. Oft spreche ich das einfach ein, manchmal mehrere Punkte auf einmal.
2. **Aufteilen.** Bei größeren Sachen werden daraus Tickets in [Lunora](/blog/lunora-tickets-retro/). So geht auch bei langen Listen nichts verloren.
3. **Bauen und prüfen.** Claude liest den vorhandenen Code, ändert ihn auf einem eigenen Branch, lässt die Tests laufen und sieht sich das Ergebnis im Browser oder auf Screenshots an.
4. **Ausprobieren.** Die Web-Apps landen zuerst auf einer Testinstanz auf meinem [Homeserver](/blog/homeserver/).
5. **Freigeben.** Auf die echte Seite kommt eine Änderung erst, wenn ich zustimme.

Auch dieser Beitrag ist so entstanden: Ich wollte ihn haben, Claude hat die Zahlen aus Git geholt, den Text entworfen und mich gefragt, wo etwas fehlte.

## Was an mir hängen bleibt

**Entscheiden, was gebaut wird.** Eine KI baut auch die zehnte unnötige Funktion ohne Murren. Was ein Projekt braucht und was nicht, muss ich selbst wissen.

**Selbst ausprobieren.** In [Labryothek](/blog/labryothek/) klang das Aufschließen einer Tür erst nach fast nichts und dann nach Krach, aber nie nach Schlüssel. Claude kann Töne messen, aber nicht hören. Aufgefallen ist mir das beim Spielen, und am Ende half nur die Aufnahme eines echten Schlüssels.

**Genau sagen, was nicht stimmt.** „Mach es schöner“ geht auch, aber „die Fackel hakt beim Laufen“ führt viel schneller zum Ziel.

**Verantwortung.** Auf dem Server liegen echte Daten. Deshalb gibt es verschlüsselte Backups, und einmal im Monat wird automatisch geprüft, ob sie sich wirklich zurückspielen lassen.

## Was ich dabei gelernt habe

- **Nichts direkt live stellen.** Tests, Testinstanz und Pull Request fangen Fehler ab, egal wer den Code geschrieben hat.
- **Aufschreiben lohnt sich doppelt.** In vielen Repositories liegt eine Datei mit Regeln und Aufbau des Projekts. Sie hilft Claude beim Einstieg und mir, wenn ich nach Wochen zurückkomme.
- **Schneller bauen heißt auch: mehr pflegen.** 21 Projekte wollen Updates. Nicht alles muss dabei ewig weiterlaufen: Die [Website zum YFTimeTracker](/blog/yftimetracker/) macht seit Dezember Pause.

Alle Zahlen zum Jahr stehen im [Jahresrückblick 2026](/2026/).
