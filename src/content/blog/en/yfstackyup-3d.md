---
title: From 2D to 3D – How YFStackyUp Was Rebuilt
description: My tower building game worked but looked too flat to me. Since version 2.0 the tower stands in a real 3D world. What changed, what was allowed to stay and how a bot tests the levels.
date: 2026-12-26T10:00:00Z
cover: ../../../assets/blog/yfstackyup-3d/cover.webp
project: yfstackyup
tags: [Godot, Android, AI]
---

In **YFStackyUp** a block glides across the tower, you tap, and whatever sticks out falls off. The first version for Android was made on two days in early October 2026, with levels, missions and a shop. It ran well but looked too flat to me. Version 2.0 arrived on Christmas Eve, and for that the entire presentation was rebuilt.

![Version 1 with a flat tower on the left, version 2.0 with tower and landscape in 3D on the right](../../../assets/blog/yfstackyup-3d/vorher-nachher.webp)

## Version 1: painted 3D

The first version was a 2D game that was meant to look 3D. The blocks had a painted top, the city behind them was a flat picture. New blocks only ever came from the left or right.

That worked, but you were always looking at a wall from the front. There was only one direction, for the blocks as well as for the camera.

## Version 2.0: a real world

Now the tower stands in a 3D scene in Godot 4. That changes the game as well:

- **Two directions.** Blocks come from two sides in turn, and the overhang is cut off on both axes. So the tower gets not only narrower but also shorter.
- **Real physics.** Pieces that are cut off and towers that topple fall by the rules of the physics engine.
- **New rules.** In the third world with 30 new levels, the camera goes round the tower, or the block vanishes now and then.
- **18 landscapes.** From a rooftop to a crystal cave. Further up come clouds and balloons, then satellites and planets.

![Four sceneries from version 2.0: beach, crystal cave, clouds and thunderstorm](../../../assets/blog/yfstackyup-3d/kulissen.webp)

The models are not files in the project. All sceneries are built in code from simple shapes. The 22 pieces of music and the sounds are made by scripts too. Every piece has a calm and a driving track, and the second one fades in the higher and better you play.

## What was allowed to stay

The rules still work the way they did before, just with a second axis. The 3D world shows the result at a scale of 1:100. So not everything had to start from scratch, and old saves remain valid: records, coins, stars and purchased items are all still there.

What disappeared is the ghost tower that showed your own record in version 1. Now a golden ring floats at the height of the record.

## A bot plays every level

I cannot play through 90 levels myself after every change. So there is a bot that plays all of them, plus the changing weekly rules. It does so at three skill levels, from normal to pro, and like a human it sometimes taps a little too early or too late. That way it shows when a level is too hard. A second script takes pictures of every screen, so overlapping buttons stand out.

The new version was built with Claude Opus 5.6. How that works for me is described in [21 projects in one year](/en/blog/bauen-mit-ki/).

## What I learned

- **Keep rules and picture apart.** That already made the move to a new engine possible for [Labryothek](/en/blog/labryothek/). It was the same here.
- **The save file is sacred.** A prettier game is no use if your record is gone after the update.
- **A second axis changes more than the looks.** It started because the game looked too flat to me. New rules like the turning camera only became possible because of it.

YFStackyUp is free in [YFAppstore](https://apps.yfserver.de/#/de.yfserver.stackyup).
