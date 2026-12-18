Lunora brings the things I need every day together on one calm dashboard.

## Features

- Customizable dashboard with clock, weather, appointments, habits, bookmarks and messages
- Ticketing system with Kanban board, sprints, backlog, epics, releases, story points, Markdown checklists and GitHub links
- Retrospective boards (column and freeform canvas mode with live cursors, voting and action items, including guest invite links) and live planning poker
- Tools: habit tracker with streaks, shopping list, focus timer, UML class diagrams, whiteboards, vocabulary trainer
- Built-in MCP server so AI assistants can read sprints, update ticket status and leave comments
- Direct messages between users
- Data export as ZIP, import of Markdown notes and `.ics` calendars
- Sign-in via single sign-on and passkeys

## Tech

Django with PostgreSQL, server-rendered templates with soft navigation, YFComponents and a little JavaScript. Runs with Gunicorn behind Nginx, tests run in GitHub Actions.
