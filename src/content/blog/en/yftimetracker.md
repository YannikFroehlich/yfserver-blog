---
title: YFTimeTracker – Looking Back at My Play Time App and Its Website
description: How YFTimeTracker records play time on Windows automatically, what the website tracker.yfserver.de could do and where things got tricky – with screenshots of both.
date: 2026-12-19T19:00:00Z
cover: ../../../assets/blog/yftimetracker/cover.webp
tags: [Windows, Web, C#, TypeScript]
project: yftimetracker
---

Steam counts my play time, but only for Steam. Whatever runs on Battle.net, Epic, GOG or Xbox is recorded somewhere else or not at all. **YFTimeTracker** collects all of it in one place: a Windows app that detects running games by itself and keeps track of the time. Later I added a website for browsing profiles and leaderboards.

I am now shutting the website down for the time being. Before that, this post records what both looked like and how they worked. All screenshots show sample data, not real accounts. The interface is German only.

## The Windows app

The first version dates from 30 August 2026, and version 1.0 followed a few days later. The app is written in C# with WinUI 3 and stores everything locally in an SQLite database. It does not need an account.

![App dashboard: a running ARK: Survival Evolved session and play time for today, this week and in total](../../../assets/blog/yftimetracker/app-dashboard.webp)

When a game starts, the app opens a session by itself and closes it when the game ends. To do that it reads the local installation data of the launchers: Steam, Epic Games, GOG, Xbox, Battle.net, Ubisoft Connect, EA app, Riot, Rockstar, Amazon Games, itch.io and Humble. Other games can be added through their EXE file.

![Game details in the app: total play time, number of sessions and the last 30 days](../../../assets/blog/yftimetracker/app-game.webp)

Every game has its own page with its history, tags, a custom cover and an optional daily or weekly limit. A missing session can be added by hand.

![Statistics in the app: play time trend for the last 30 days and the most played games](../../../assets/blog/yftimetracker/app-statistics.webp)

Most of the work went into the statistics: trends, comparisons with the previous period, the favourite time of day and a calendar heatmap for every year.

![Calendar heatmap in the app: play time for every day of 2026](../../../assets/blog/yftimetracker/app-heatmap.webp)

There is also a year in review that can be exported as an image.

![Year in review in the app: play time per month, most active month and longest session](../../../assets/blog/yftimetracker/app-year.webp)

## The website

Since version 1.6 the app can optionally sync its data with an account, so that several PCs show the same library. The website grew out of that at the end of September: React and TypeScript on Cloudflare Pages, with Supabase for the database and sign-in.

![Website home page with community totals and popular games](../../../assets/blog/yftimetracker/web-home.webp)

The home page let you search for players and games and showed what was popular. Leaderboards covered 7 days, 30 days and all time.

![Website leaderboards with a podium and game charts](../../../assets/blog/yftimetracker/web-leaderboards.webp)

The game list could be filtered by launcher. The same game from two launchers counted as one entry.

![Website game list with covers and a launcher filter](../../../assets/blog/yftimetracker/web-games.webp)

![Page of a single game with a banner, key figures and the play time of all players](../../../assets/blog/yftimetracker/web-game.webp)

The centrepiece was the profile with play time, streak, launcher shares and all games.

![Player profile with play time for the last 30 days and launcher shares](../../../assets/blog/yftimetracker/web-profile.webp)

Further down were the time per game and the achievements, for example for 100 hours of play time or seven days in a row.

![Games of a profile with play time, and the list of achievements](../../../assets/blog/yftimetracker/web-achievements.webp)

## Private until you change it

Play time reveals a lot about everyday life. Every account was therefore private until its owner made the profile public. Games, activity and the place on the leaderboards could each be hidden separately.

![Website settings: username, about me and profile visibility](../../../assets/blog/yftimetracker/web-settings.webp)

Only totals were ever public. The database did not hand out single sessions, device names, program paths or e-mail addresses to anyone else. The database functions enforced that themselves, not just the website.

## Where it got tricky

**Xbox games were invisible.** The package folder of an Xbox game is only a link to the real installation folder, for example under `C:\XboxGames`. The running process therefore matched no known game until the app resolved the link.

**A second PC ended someone else's session.** During a sync, another PC could pick up a session that was still running, take it for abandoned and close it. Since then a session only moves to the account once it has ended.

**Leaderboards were easy to polish.** If you can add sessions by hand, you can also cheat. That is why leaderboards only count time recorded by the tracking itself, and no more than 24 hours per day.

**Covers for games without a Steam ID.** Xbox and EA games have no Steam ID. A small server function looks the name up in the Steam store and serves the cover from my own domain, so the visitor's browser never contacts Steam directly.

## What happens next

The website is taking a break. The Windows app keeps running without it, because tracking never depended on the website. You can get it from the [YFAppstore](https://apps.yfserver.de), and the source code is on [GitHub](https://github.com/YannikFroehlich/YFTimeTracker).
