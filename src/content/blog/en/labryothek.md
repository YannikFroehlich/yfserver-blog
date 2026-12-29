---
title: Labryothek – From Trainee Project to 3D Horror Maze
description: How a maze game for new trainees turned into a 3D game set in a haunted library – with Godot, Claude Opus 5.6 and a lot of playtesting. With screenshots from the first version to today.
date: 2026-12-23T02:00:00Z
cover: ../../../assets/blog/labryothek/cover.webp
project: labryothek
tags: [Godot, C#, Windows, Android, AI]
---

**Labryothek** started out as a project for new trainees at my company: a maze inside a library where you have to find the golden book. The name mixes the German words for labyrinth and library. Today it is a first-person horror game with a torch, towers several floors high and a ghost that hunts you.

This post is about how it got there and how I worked with Claude along the way.

## The beginning: a trainee project

As a trainee I built the game on my own. It began in September 2025 with C# and WPF, a technology usually used for windows and forms on Windows. At first there was only the level builder, where you paint walls, paths, start and goal onto a grid. Two days later the maze was playable in 2D.

![Version 1.0 in 2D: the maze from above, with the hint path to the golden book marked in yellow](../../../assets/blog/labryothek/wpf-2d.webp)

Music, sounds and settings followed, and in October a 3D view. You moved through it cell by cell and turned in steps of 90 degrees. Version 1.0 was finished on 19 November 2025.

![Version 1.0 in 3D: a corridor of bookshelves with compass and timer](../../../assets/blog/labryothek/wpf-3d.webp)

## New ideas, old technology

The library idea stuck with me. In August 2026 I cleaned up the code with Claude, and in December things really took off: free movement with mouse and keyboard, a lantern as the only light, random mazes, keys and doors in three colours, wardrobes to hide in and a ghost that hears footsteps.

![The WPF version in December 2026: darker, with a minimap and new bookshelves](../../../assets/blog/labryothek/wpf-dezember.webp)

That was as far as WPF would go. It can display 3D, but it is not a game engine. I would have had to build real shadows, fog and animations all by myself. So I asked Claude whether the game could be rebuilt with a proper engine.

## Starting over with Godot

The first prototype in **Godot 4** was up on 22 December. Godot supports C#, so the rules of the old version could move along: generating mazes, finding paths, keys and doors, and the ghost's hearing and field of view. Everything you see is new.

![The golden book on its altar, with candles, busts and paintings around it](../../../assets/blog/labryothek/altarraum.webp)

The library is now real geometry built by the code itself, down to single books on the shelves. On top of that there are candles, cobwebs, mist on the floor and windows the moon shines through.

![View through a window of the moon, mountains and fir trees](../../../assets/blog/labryothek/fenster.webp)

The torch is more than decoration: it burns down after two minutes, and then you have to find a lighter. On the other hand, the ghost has a harder time seeing you in the dark.

### Player and ghost

You play the keeper of the library, with a hood and a mended porcelain mask. Look down and you see your body and your feet as you walk. Hunting you is the archivist, who has been reading here for far too long. He has four arms and antlers, and from a distance he comes at you on all fours.

![The player with the torch on the left, the ghost on the right](../../../assets/blog/labryothek/figuren.webp)

On a straight stretch he is slightly faster than you. You can only shake him off around corners, or by hiding in a wardrobe or under a table. As he gets closer the colours fade, and ink runs in from the edges of the screen.

![The ghost hunting down the corridor while ink runs in from the edges](../../../assets/blog/labryothek/geist-im-gang.webp)

### Towers and the level builder

Besides normal mazes there are towers with three or four floors. Each has a ground plan of its own, wide stairs join them, and the golden book lies at the very top.

![Wide stairs leading up to the next floor of a tower](../../../assets/blog/labryothek/turm.webp)

The level builder that started it all is still there, too. You draw rooms in seven shapes and the corridors between them, and place the start, the golden book, keys and doors yourself.

![The level builder with round and square rooms, a key and a door (German interface)](../../../assets/blog/labryothek/level-editor.webp)

### Setup and tutorial

Since version 1.0.12 the first start no longer drops you straight into the main menu. The game first asks for the language, then brightness, graphics and volumes. Brightness matters most here: if the picture is too bright nothing is scary any more, and if it is too dark you do not see the ghost coming.

![The setup on the first start: adjusting the brightness, with candles showing the progress (German interface)](../../../assets/blog/labryothek/einrichtung.webp)

After that you can go on to a short tutorial. It is a small maze of its own where you do everything once yourself: relight the torch, fetch a key, unlock a door and hide in a wardrobe while the ghost walks past. Instead of long texts there is never more than one sentence on the screen.

![The tutorial: the ghost appears at the end of the corridor, and you are told to hide in the wardrobe (German interface)](../../../assets/blog/labryothek/tutorial.webp)

## How I worked with Claude

The entire Godot version was made with **Claude Opus 5.6** in Claude Code. Older models had worked on the WPF version before: Sonnet 5 on the clean-up in August and Opus 5.5 on the new features in December.

Claude wrote the code, and that includes the characters: they were not modelled in Blender but are generated by scripts. The ideas, the decisions and the playtests came from me. It usually went like this:

- **Saying what I want.** Often I simply dictated what I had noticed while playing, sometimes eight points at once.
- **Tickets.** Claude turned that into tickets in [Lunora](/en/projects/lunora/) and worked through them one by one, so nothing got lost even on long lists.
- **Letting it test itself.** The game has a check mode in which it walks through the maze to the goal on its own, takes screenshots and measures the frame rate. Claude looked at those pictures and fixed things before I got to see them. There are also 79 unit tests for the rules of the game.
- **Approving.** Every change came as a pull request and only went live once I agreed.

Getting from the first Godot prototype to the current version 1.0.12 took two days.

## Where it got stuck

**WPF was too slow.** The old 3D view was made of thousands of separate cubes and ran accordingly. Merging the walls and drawing fewer blocks helped, but every new idea hit the same limit again. In the end that was the main reason for starting over with Godot.

**A library has a lot of books.** Even in Godot it costs performance when every book is real geometry. So the game does not draw what is hidden behind the shelves, and only books nearby cast shadows. On my RTX 3080 it now runs at around 360 frames per second, and there are lower graphics levels for weaker computers.

**Characters and animations felt stiff.** This took the most attempts. The first ghost moved in jerks like an animatronic, and the player stood around rigidly in the main menu. Both characters are now in their third version. They breathe, shift their weight, and their feet stay on the ground as they walk.

**The ghost was no threat.** At first he was slower than you, so you could simply run away and the tension was gone. Just making him faster would have been unfair. Now he catches up with you on a straight stretch but loses your trail after two or three corners.

**Every floor of a tower looked the same.** In the first version each floor had the same plan, only turned. Now there are different kinds of floors, and no two in a tower are built alike.

**The key did not sound like a key.** Almost all sounds in the game are computed. That did not work for unlocking a door: at first you could hear next to nothing, then it was loud but still not a key. Claude can only measure sounds, not hear them, so it took me playing the game to notice. Now it is a real, freely usable [recording of a big key](https://bigsoundbank.com/lock-and-big-key-s0378.html) in a wooden door.

## What I learned

- **Playing it yourself still matters.** The tests notice whether you can reach the goal. Whether a torch feels real or a ghost is scary is something you only notice by playing.
- **Keeping rules and graphics apart pays off.** The game logic was already a separate project in the WPF version, so it could move to the new engine.
- **Precise feedback helps the most.** "Make it prettier" works too, but "the torch jerks while walking" gets you there much faster.

## Update: version 1.2

*As of 24 December 2026, pictures from 28 December (version 1.10). The text above describes version 1.0.12; only the section on towers and the level builder is up to date. A lot has changed since:*

- **New mazes.** The maps are no longer made of cells of the same size but of free ground plans, with winding corridors and round or square rooms. The towers are built that way, too.
- **Furnished rooms.** There is a room with a fireplace, an archive, a winter garden and more, with furniture and plants from Blender. Characters and furniture are still made by scripts.
- **Tilda.** The second ghost is blind but hears much farther.
- **More to discover.** Daily mazes, map codes to play a maze again and a diary of twelve pages.
- **Intro and music.** The game starts with a short intro, and the main menu has music of its own.
- **A livelier player.** In the main menu the player looks around, shifts their weight and tugs at the scarf.

![A room with a fireplace, leather armchairs and bookshelves](../../../assets/blog/labryothek/kaminzimmer.webp)

![Moonlight falling through a window into a long corridor of books](../../../assets/blog/labryothek/mondlicht.webp)

The level builder was hidden in version 1.2 because it still worked in cells. Since version 1.3 it is back for the new maps.

## Update: version 1.12

*As of 29 December 2026. A lot more has been added since version 1.2:*

- **Android.** Since version 1.8 Labryothek also runs on phones and tablets, with a joystick and buttons on the screen. PC and phone get every new version at the same time.
- **A story.** Eight chapters tell of Ansgar and Tilda, the two ghosts, and of Balthasar, the star counter. There are 21 achievements as well.
- **The nightmare.** Ansgar and Tilda are both awake in the same maze, and there are no hints.
- **New places.** In the flooded cellar every step is louder, in the attic the boards creak. In some mazes three books open a secret way.
- **The observatory and Balthasar.** New in version 1.12: a maze under a glass roof with a starry sky. Balthasar waits there, made of brass, and only moves while nobody looks at him.
- **Together.** Two players look for the book together, over the internet with a short room code or in the same network. Since version 1.11 this works for the whole story, too, and a sign shows the other one a place.
- **Going on later.** Since version 1.11 you can leave a maze in the middle and continue from the same place.
- **Subtitles for sounds.** An arrow shows where something comes from. There are larger texts as well.
- **Mods.** Mazes, sounds and whole interfaces can be installed right in the game. The [guide](https://github.com/YannikFroehlich/Labryothek-Godot/blob/main/Mods/README.md) explains how to make a mod yourself.

![A hall of the observatory: moonlight falls through a window, with the stars above the glass roof](../../../assets/blog/labryothek/sternwarte.webp)

![Balthasar of brass standing in the corridor with a raised arm](../../../assets/blog/labryothek/balthasar.webp)

## Download

Labryothek is free, in seven languages:

- **Windows:** in the [app store](https://apps.yfserver.de/#/win/labryothek) or directly from [GitHub](https://github.com/YannikFroehlich/Labryothek-Godot/releases/latest)
- **Android:** in [YFAppstore](https://apps.yfserver.de/#/de.yfserver.labryothek), for Android 7 or later on 64-bit devices with Vulkan
