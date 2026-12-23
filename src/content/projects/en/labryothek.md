Labryothek is a first-person horror maze. You search a haunted library for the golden book, with a torch in your hand and a ghost at your back. The name mixes the German words for labyrinth and library.

## What you do in the game

- **Search:** every maze is generated anew, in three difficulties. Coloured keys open the matching doors; a minimap and a hint path help when you are stuck.
- **Guard your light:** the torch burns down after two minutes, and then you have to find a lighter. In return, the ghost sees you less well in the dark.
- **Hide:** on a straight way the ghost is faster. You only shake it off round corners, in a wardrobe or under a table.
- **Climb towers:** three or four floors with stairs and galleries around an open reading hall.
- **Build your own:** the level editor makes mazes with furniture, doors, stairs and floors.
- **Chase times:** best times per difficulty, with and without the ghost apart.

The first start asks for language, brightness, graphics and volume, and offers a short tutorial. There are seven languages, and every key can be changed, for controllers too.

## How it is built

- **Real geometry from code:** the game itself assembles bookcases with single books, masonry, wardrobes and wooden ceilings. Scripts also make the player, the torch and the ghost.
- **Rules apart from graphics:** mazes, keys and the ghost run in a library of their own without graphics and are tested automatically.
- **For fast and slow computers:** four graphics levels and upscaling with FSR. What the bookcases hide is not drawn.

## Tech

Godot 4.7 with C#. Tests, the finished Windows version and the release are made in GitHub Actions. The game began as a trainee project in WPF; the whole story is in the [blog post](/en/blog/labryothek/).
