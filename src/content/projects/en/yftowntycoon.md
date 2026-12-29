YFTownTycoon is a building game set in the Middle Ages. You pick a piece of land, place the village centre with its small store, and five settlers start to work. With version 25 it has become a new game: no grid any more, but a village that grows by itself. The game itself is in German.

## What you do in the game

- **Paint districts:** with your finger you decide where people live, fell trees, plant, hunt or pave. In a residential district they build their houses on their own.
- **Build freely:** buildings stand wherever you like, turned any way you like. A path leads to every house, and more appear where people really walk.
- **People:** every villager has a name, a job, a home, needs and a mood. Serfs rise to commoners and citizens, and there are monks, nuns and soldiers.
- **Economy:** 36 goods, all carried by hand: from the wheat field to the windmill, the bakery and the market stall.
- **Monuments:** church, manor, tavern, castle, town wall, monastery and market square are put together part by part.
- **Estates:** splendour brings influence with the people, the crown and the clergy, and influence opens new things. There are 47 steps of progress in all.
- **Beyond the village:** trade with six towns, soldiers on campaigns and new land to buy.
- **Photo mode:** choose the time of day and look at the village in peace.

22 tasks lead through the first weeks, or you build freely at no cost. There are four landscapes, made anew every time, and room for eight villages. The game runs offline, without ads and without purchases.

## How it is built

- **Everything from code:** no model comes from a 3D program. A small construction kit assembles houses, people, animals and trees in GDScript at startup; my own tools paint the textures and icons.
- **Fast enough for tablets:** custom shaders for light, shadows, ground and water, three graphics levels, and a resolution that drops by itself on slow devices.
- **Music:** the pieces are written as note text. A Python tool with its own instruments and hall turns them into seamless loops.
- **Simulation apart from display:** the whole village also runs without graphics. Automatic tests check the economy that way, and a bot builds entire villages to test the balance.

## Tech

Godot 4.7 with GDScript and the OpenGL renderer. Tests, the signed APK and the release are made in GitHub Actions, and the YFAppstore picks up every new version by itself.
