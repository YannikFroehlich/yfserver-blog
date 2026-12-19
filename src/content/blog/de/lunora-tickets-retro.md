---
title: Ticketsystem und Retrospektive in Lunora
description: Wie ich in Lunora ein eigenes Ticketsystem mit Kanban-Board, Sprints, Planning Poker und eine Live-Retrospektive gebaut habe – mit Django, PostgreSQL und ohne Frontend-Framework.
date: 2026-12-16T18:00:00Z
cover: ../../../assets/blog/lunora-tickets-retro/cover.webp
tags: [Django, Python, Self-Hosting]
project: lunora
---

[Lunora](/projects/lunora/) war ursprünglich mein ruhiges persönliches Dashboard für Termine, Gewohnheiten, Einkaufszettel und kleine Werkzeuge. Als meine Projekte immer mehr wurden, brauchte ich irgendwann einen Ort für Aufgaben, Sprints und Rückblicke – ohne gleich Jira aufsetzen oder für jedes kleine Team-Tool ein neues Konto pflegen zu müssen. Also habe ich beides direkt in Lunora eingebaut: ein vollständiges **Ticketsystem** und ein **Retrospektive-Board**, das auch für Gäste funktioniert.

## Vom einfachen Task zum vollständigen Ticketsystem

Die Basis war in Lunora schon da: normale Aufgaben mit Titel, Status und Fälligkeit. Statt ein komplett getrenntes System danebenzubauen, habe ich das bestehende Aufgaben-Modell erweitert. Sobald eine Aufgabe zu einem Projekt gehört, bekommt sie einen eindeutigen Projektschlüssel wie `LUNORA-12` oder `YFSRV-8` und wird zum Ticket.

Darum herum ist nach und nach alles gewachsen, was man im Alltag für strukturierte Projekte braucht:

- **Board, Backlog und Sprints:** Ein Kanban-Board mit fünf Spalten (Offen, In Arbeit, In Review, In Test, Erledigt), WIP-Limits und einem ausklappbaren Backlog direkt darunter, der beim Scrollen weitere Tickets nachlädt. Sprints lassen sich planen, starten, abschließen und mit einem Sprint-Bericht auswerten.
- **Struktur und Schätzung:** Ticket-Typen (Epic, Story, Aufgabe, Bug), Unteraufgaben als vollwertige eigene Tickets, Komponenten, Releases mit automatisch erzeugten Release Notes, Erledigungsgründe, Verknüpfungen zwischen Tickets und Story Points von 0 bis 100.
- **Planning Poker:** Für Schätzungen im Team gibt es eigene Live-Sessions direkt in Lunora – inklusive Übernahme der geschätzten Story Points direkt ins Ticket.
- **Komfort im Detail:** Markdown-Editor mit Syntax-Highlighting für Codeblöcke, Tabellen und klickbaren Checklisten (deren Fortschritt direkt auf der Board-Karte erscheint), Cover-Bilder auf Karten, Kommentare mit `@Erwähnungen`, gespeicherte Filter, CSV-Import und -Export sowie ein eigenes Rechtsklick-Kontextmenü auf Board und Backlog.
- **GitHub und MCP:** Commits, Branches und Pull Requests von GitHub lassen sich direkt am Ticket verknüpfen. Über den eingebauten MCP-Server kann außerdem ein KI-Assistent Sprints lesen, Tickets auf „In Arbeit“ setzen, kommentieren und sauber abarbeiten.

## Ohne SPA-Framework, trotzdem wie eine App

Lunora läuft klassisch mit Django, PostgreSQL und serverseitig gerenderten Templates. Ein komplettes React- oder Vue-Frontend nur für den Ticket-Bereich einzuziehen, hätte die Codebasis unnötig gespalten.

Stattdessen arbeiten alle Ticket-Ansichten mit **Soft-Navigation**: Klicks auf Filter, Tabs oder Tickets laden die Zielseite im Hintergrund per `fetch`, tauschen nur die geänderten DOM-Bereiche aus (`lunoraSwapSoftRegions`) und aktualisieren die URL. Beim Überfahren eines Links lädt Lunora die Seite bereits vor, sodass der Wechsel sich fast verzögerungsfrei anfühlt – während der Server weiterhin die alleinige Quelle für HTML und Berechtigungen bleibt.

## Retrospektive: Spalten oder freie Fläche

Für Rückblicke nach einem Sprint wollte ich nicht zwischen starren Spalten und einer freien Pinnwand wählen müssen. Deshalb kennt die Retrospektive in Lunora zwei Modi:

- **Spalten-Retro:** Der klassische Ablauf mit Spalten, verdecktem Schreiben während des Brainstormings, Gruppieren per Drag-and-Drop, Voting, Diskussions-Modus mit Timer und hervorgehobener Karte sowie einer Abschlussbewertung.
- **Freie Fläche (Canvas-Modus):** Angelehnt an Werkzeuge wie Metro Retro. Statt Spalten gibt es eine zoom- und verschiebbare 2D-Fläche mit integrierten SVG-Vorlagen (zum Beispiel Segelboot oder Zonen-Layouts), Klebezetteln, Farbwahl und Live-Cursorn aller Teilnehmenden.

Dazu kommen ein optionaler Icebreaker mit Vorlagen am Start, ein Einladungslink für Gäste ohne eigenes Konto und Maßnahmen (Action Items), die in der nächsten Retrospektive wieder auftauchen – oder direkt als Ticket im Projekt landen.

## Live-Sync ohne WebSockets

Ein bewusster Verzicht war der auf Django Channels und WebSockets. Ein kleiner Homeserver mit Gunicorn hinter Nginx bleibt deutlich wartungsärmer, wenn alles über normales HTTP läuft.

Im Retro-Board fragt der Browser alle drei Sekunden den aktuellen Stand ab und tauscht geänderte Bereiche weich aus – allerdings nur, solange gerade niemand tippt oder eine Karte zieht. Im Canvas-Modus passieren Drag-Bewegungen und Farbwechsel optimistisch direkt im Browser, während Cursor-Positionen gedrosselt (alle 250 ms) an den Server geschickt und an die anderen Teilnehmenden verteilt werden. Für ein Team an einem Retro-Board fühlt sich das flüssig an und braucht keinerlei zusätzliche Infrastruktur.

## Wo es gehakt hat

**Springende Scroll-Position auf dem Board.** Nach jedem Soft-Update sprangen die Spalten des Kanban-Boards und die Backlog-Leiste zurück nach oben. Erst als das Skript die Scroll-Offsets der einzelnen Container vor dem DOM-Tausch gesichert und danach wiederhergestellt hat, blieb das Board ruhig.

**Race-Condition bei Live-Cursorn.** Wenn mehrere Teilnehmende auf dem Retro-Canvas gleichzeitig ihre Maus bewegten, überschrieben parallele Datenbank-Updates sich gegenseitig, sodass einzelne Cursor flackerten oder verschwanden. Durch saubere atomare Updates pro Teilnehmer-Datensatz statt Überschreiben eines gemeinsamen JSON-Felds war das Problem vom Tisch.

**Konflikte zwischen Polling und Interaktion.** Wenn ein Poll genau während des Ziehens einer Karte oder beim Tippen in einem Formular zurückkam, verlor das Element kurz den Fokus. Eine einfache Sperre (`isBusy`), die laufende Polls während Drag-and-Drop oder aktiver Eingabe pausiert, hat das sauber abgefangen.

## Was ich dabei gelernt habe

- **Server-Rendering trägt erstaunlich weit.** Mit Soft-Navigation, Hover-Prefetching und gezielten DOM-Swaps kommt man sehr nah an das Gefühl einer Single-Page-App – mit einem Bruchteil der Komplexität.
- **Auf bestehenden Modellen aufbauen lohnt sich.** Weil Tickets technisch erweiterte Lunora-Aufgaben sind, funktionieren Benachrichtigungen, Berechtigungen, Kalender und der MCP-Zugang überall konsistent weiter.
- **Einfache Live-Technik schlägt Über-Engineering.** Polling plus optimistische UI-Updates reichen für ein Retro-Board völlig aus und ersparen WebSocket-Reconnects, Proxy-Sonderregeln und zusätzliche Worker-Prozesse.

Mehr zur App gibt es auf der [Projektseite von Lunora](/projects/lunora/), den Quellcode auf [GitHub](https://github.com/YannikFroehlich/Lunora).
