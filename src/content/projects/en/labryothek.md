Labryothek is a first-person horror maze. You search a haunted library for the golden book, with a torch in your hand and a ghost at your back. The name mixes the German words for labyrinth and library.

## What you do in the game

- **Search:** every maze is generated anew, with winding and wide corridors, in three difficulties. Coloured keys open the matching doors; a minimap and a hint path help when you are stuck.
- **Discover rooms:** reading room, room with a fireplace, archive, winter garden, study and hall of statues, each with furniture of its own.
- **Guard your light:** the torch burns down after two minutes, and then you have to find a lighter. In return, the ghost sees you less well in the dark.
- **Hide:** on a straight way the ghost is faster. You only shake it off round corners, in a wardrobe or under a table.
- **Be quiet:** Tilda, the second ghost, is blind. She hears much farther instead and hunts every noise.
- **Keep an eye on Balthasar:** the star counter of brass only moves while nobody looks at him. Looking at him makes his spring run down. After that he winds himself up again.
- **Survive the nightmare:** if you like, the archivist and Tilda are both awake in the same maze. There are no hints then.
- **Climb towers:** three or four floors, each with a ground plan of its own, joined by wide stairs. The golden book lies at the very top.
- **Explore cellar and attic:** water stands in the cellar, and every step is louder there. In the attic some boards creak.
- **Look up in the observatory:** there is a starry sky above its glass roof. About once a minute a star falls and lights up the whole maze for a moment.
- **Follow the story:** eight chapters tell of the two ghosts and the star counter. There are 21 achievements as well.
- **Play together:** two players search the same maze or go through the whole story together, over the internet with a room code or in the same network. A sign shows the other one a place.
- **Go on later:** leave a maze in the middle and continue from the same place.
- **Compare:** every day there are three mazes that are the same for everybody. A map code lets you play any maze again.
- **Find the diary:** twelve pages by the archivist are scattered across the shelves.
- **Change it:** build your own mazes in the level builder on a PC. Mods bring new sounds, mazes and interfaces and are installed right in the game.

Labryothek runs on Windows and on phones and tablets with Android 7 or later (64 bit, with Vulkan). There you walk with your left thumb and look around with your right.

The first start asks for language, brightness, graphics and volume, and offers a short tutorial. There are seven languages, and every key can be changed, for controllers too. If you like, subtitles show what can be heard and where it comes from, and the texts come in three sizes.

## How it is built

- **Real geometry from code:** the game itself assembles bookcases with single books, masonry, wardrobes and wooden ceilings. Scripts also make the player, the torch, the ghost and the furniture, partly with Blender.
- **Calculated sound:** the music in the main menu and almost all sounds come from code; only the footsteps and the key are real recordings.
- **Rules apart from graphics:** mazes, keys and the ghost run in a library of their own without graphics and are tested automatically.
- **For fast and slow computers:** four graphics levels and upscaling with FSR. What the bookcases hide is not drawn.

## Tech

Godot 4.7 with C#. Tests, the finished versions for Windows and Android and the release are made in GitHub Actions. The game began as a trainee project in WPF; the whole story is in the [blog post](/en/blog/labryothek/).
