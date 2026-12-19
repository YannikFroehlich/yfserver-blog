---
title: Ticketing System and Retrospectives in Lunora
description: How I built a full ticketing system with Kanban board, sprints, Planning Poker and a live retrospective board inside Lunora – using Django, PostgreSQL and no frontend framework.
date: 2026-12-16T18:00:00Z
cover: ../../../assets/blog/lunora-tickets-retro/cover.webp
tags: [Django, Python, Self-Hosting]
project: lunora
---

[Lunora](/en/projects/lunora/) started out as my calm personal dashboard for appointments, habits, shopping lists and everyday utilities. As my side projects grew, I needed a proper place for issues, sprints and sprint reviews – without spinning up Jira or juggling yet another external account. So I built both directly into Lunora: a full **ticketing system** and a **retrospective board** that also welcomes guests.

## From simple tasks to full project tickets

The foundation was already there: Lunora's regular tasks with title, status and due date. Instead of maintaining a separate issue tracker alongside it, I extended the existing task model. As soon as a task belongs to a project, it receives a sequential project key like `LUNORA-12` or `YFSRV-8` and becomes a full ticket.

Step by step, everything needed for structured project work grew around it:

- **Board, backlog and sprints:** A five-column Kanban board (Open, In Progress, In Review, In Test, Done) with WIP limits and a growable backlog drawer underneath that loads more rows as you scroll. Sprints can be planned, started, completed and reviewed with a sprint report.
- **Structure and estimation:** Ticket types (Epic, Story, Task, Bug), subtasks as full-fledged tickets, project components, releases with generated release notes, resolutions, ticket links and story points from 0 to 100.
- **Planning Poker:** Built-in live estimation sessions for the team, writing the agreed story points straight back onto the ticket.
- **Everyday polish:** A Markdown editor with syntax-highlighted code blocks, tables and clickable checklists (whose progress renders directly on board cards), card cover images, comments with `@mentions`, saved filters, CSV import and export, and custom right-click context menus on both the board and backlog.
- **GitHub and MCP:** Commits, branches and pull requests from GitHub link right onto tickets. Through Lunora's built-in MCP server, an AI assistant can also inspect sprints, move tickets to *In Progress*, post comments and work through them step by step.

## No SPA framework, still feels like an app

Lunora runs on classic Django, PostgreSQL and server-rendered templates. Introducing React or Vue just for the ticket area would have split the codebase in two.

Instead, the ticket section relies on **soft navigation**: clicking a filter, tab or ticket fetches the target page in the background, swaps only the changed DOM regions (`lunoraSwapSoftRegions`) and updates the browser URL. Hovering or pressing a link prefetches the page ahead of time, making navigation feel nearly instant while the server stays the single source of truth for HTML and permissions.

## Retrospectives: columns or a free canvas

For sprint retrospectives I did not want to choose between rigid columns and an open whiteboard, so Lunora supports both modes:

- **Column retro:** The classic flow with columns, hidden cards during brainstorming, drag-to-group, voting, a discussion phase with timer and spotlighted card popup, and a closing mood rating.
- **Free canvas mode:** Inspired by tools like Metro Retro. Instead of columns, you get a zoomable, pannable 2D canvas with inline SVG templates (such as Sailboat or zone layouts), movable sticky notes, color customization and live cursors for every participant.

Both modes include an optional preset-based icebreaker, invite links so guests can join without an account, and action items that carry over into the next retro – or turn directly into project tickets.

## Live sync without WebSockets

I deliberately skipped Django Channels and WebSockets. On a small home server running Gunicorn behind Nginx, plain HTTP is far simpler to operate and debug.

The retro board polls for updates every three seconds and applies soft DOM swaps – pausing whenever someone is typing or dragging a card. On the free canvas, dragging and recoloring happen optimistically in the browser while cursor positions are throttled (every 250 ms) and synced through the server. For a team gathered around a retro board, it feels responsive without adding any extra daemon or proxy complexity.

## Where it got stuck

**Jumping scroll positions on the board.** After every soft update, Kanban columns and the backlog drawer snapped back to the top. Saving each scrollable container's offset before swapping the DOM and restoring it immediately afterwards kept the board steady.

**Race condition on live cursors.** When several participants moved their cursors on the retro canvas at the same time, concurrent database writes overwrote each other, making cursors flicker or vanish. Switching from updating a shared JSON field to atomic per-participant updates fixed it cleanly.

**Polling clashing with active input.** If a poll response landed mid-drag or while typing into a form, focus could jump. Adding a simple `isBusy` guard that defers polls during drag-and-drop or active editing eliminated the glitch.

## What I learned

- **Server rendering goes a long way.** Combining soft navigation, hover prefetching and targeted DOM swaps gets surprisingly close to SPA responsiveness at a fraction of the complexity.
- **Extending existing models pays off.** Because tickets are built on top of Lunora's tasks, notifications, permissions, calendar integration and MCP tooling all stay consistent.
- **Simple live updates beat over-engineering.** Polling paired with optimistic UI updates is plenty for a retrospective board and avoids WebSocket reconnect logic and extra worker processes.

More about the app is on the [Lunora project page](/en/projects/lunora/), and the source code is on [GitHub](https://github.com/YannikFroehlich/Lunora).
