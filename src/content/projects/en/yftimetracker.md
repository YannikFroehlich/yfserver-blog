YFTimeTracker automatically records how long you play each game on Windows 11. The app works locally, and you don't need an account.

## Features

- **Automatic detection:** the app notices when a game starts and ends. It knows the installations of Steam, Epic Games, GOG, Xbox, Battle.net, Ubisoft Connect, EA app, Riot, Rockstar, Amazon Games, itch.io and Humble App. You can add your own programs by hand.
- **Dashboard:** running game, play time today, this week and overall.
- **Statistics:** any period, comparisons, times of day and a calendar heatmap for every year.
- **Year in review:** monthly trend, records and top games, exportable as an image.
- **Library:** tags, favorites, your own covers and play time from before tracking began.
- **Limits:** an optional daily or weekly limit per game with a notification.
- **Sessions:** search, add, edit and export as CSV.

## Data

Play times stay on your own PC and are backed up daily. If you use several PCs, you can choose to sync them through an account, with optional two-factor sign-in. The companion website with leaderboards has been on a break since December 2026; the Windows app keeps working as usual.

## Technology

C# and WinUI. Launchers are detected through local installation data, not web APIs. The optional sync uses PostgreSQL on Supabase. New versions install through the app itself.

A look back at the app and the website is in the [blog post](/en/blog/yftimetracker/).
