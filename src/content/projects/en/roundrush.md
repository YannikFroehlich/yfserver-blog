RoundRush is a game show for friends in the browser: one person opens a room, everyone else joins with a code, no account needed.

## Games

ABC game, estimation rounds, bluffing, Scattergories, drawing, Battleship, Connect Four, card games and more. Plus daily solo puzzles such as WortRush, a Wordle-style word of the day.

## Tech

- **Frontend:** Angular with TypeScript and SCSS, works on phone and desktop.
- **Backend:** Django with Channels. Game state and rounds run in real time over WebSockets, Redis distributes the messages.
- **Operations:** Docker Compose with Caddy, PostgreSQL, Redis and automatic backups. Accounts are optional via Keycloak.

Try it: open a room and send the link to friends.
