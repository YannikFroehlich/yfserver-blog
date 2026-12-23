YFTownTycoon is a city builder set in the Middle Ages. You start with a town hall in a green meadow and lead the place through nine ranks up to an imperial city. With version 24 the isometric 2D game became a complete 3D world. The game itself is in German.

## What you do in the game

- **Build:** 100 different things to build, from a road to the world wonder, the Sky Tower. Houses grow through six levels when their people get what they need.
- **Economy:** 37 goods in production chains such as wheat, flour, bread. Carts bring them to the nearest storehouse, ships and neighbouring towns buy and sell.
- **Town quarters:** many buildings of one kind side by side form a quarter with its own name and bonus.
- **Politics:** people, clergy and crown make requests and grant privileges. Add taxes, laws, council elections and, if things go badly, revolts.
- **Dangers:** fires, plagues, floods, bandits, sieges, pirates and a dragon.
- **Minigames:** bell casting, skittles, a shooting contest and a maze.
- **Legacy:** every rank earns fame, which buys heirlooms that give all later towns a better start.
- **Photo mode:** choose the hour and the season, or watch the town grow again as a time lapse.

There is free play on six landscapes, 14 scenarios, a creative mode and 148 achievements. The game runs offline, without ads and without purchases.

## How it is built

- **Everything from code:** no model comes from a 3D program. A small construction kit assembles houses, citizens, animals and ships in GDScript at startup; my own tools paint the textures and icons.
- **Fast enough for tablets:** custom shaders for light, shadows, water and snow, three graphics levels, and a resolution that drops by itself on slow devices.
- **Music:** six pieces written as note text. A Python tool with its own instruments and hall turns them into seamless loops.
- **Simulation apart from display:** the whole economy runs without graphics, so it can be tested automatically.

## Tech

Godot 4.7 with GDScript and the OpenGL renderer. Tests, the signed APK and the release are made in GitHub Actions, and the YFAppstore picks up every new version by itself.
