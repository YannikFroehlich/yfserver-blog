Lunora bündelt die Dinge, die ich jeden Tag brauche, auf einem ruhigen Dashboard.

## Funktionen

- Anpassbares Dashboard mit Uhr, Wetter, Terminen, Gewohnheiten, Lesezeichen und Nachrichten
- Ticketsystem mit Kanban-Board, Sprints, Backlog, Epics, Releases, Story Points, Markdown-Checklisten und GitHub-Verknüpfungen
- Retrospektive-Boards (Spalten- und freier Canvas-Modus mit Live-Cursorn, Voting und Maßnahmen, auch per Einladungslink für Gäste) sowie Live-Planning-Poker
- Werkzeuge: Gewohnheiten-Tracker mit Serien, Einkaufszettel, Fokus-Timer, UML-Klassendiagramme, Whiteboards, Vokabeltrainer
- Eingebauter MCP-Server, über den KI-Assistenten Sprints lesen, Tickets bearbeiten und kommentieren können
- Direkte Nachrichten zwischen Nutzern
- Datenexport als ZIP, Import von Markdown-Notizen und `.ics`-Kalendern
- Anmeldung per Single Sign-on und Passkeys

## Technik

Django mit PostgreSQL, serverseitig gerenderte Templates mit Soft-Navigation, YFComponents und etwas JavaScript. Läuft mit Gunicorn hinter Nginx, Tests laufen in GitHub Actions.
