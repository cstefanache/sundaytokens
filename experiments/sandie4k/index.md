---
title: "Sandie4K"
date: 2026-12-13
description: "Guide falling sand into the red goal with lines and fans. A 2011 Java4K entry, brought back to the browser."
tags: ["game", "puzzle", "falling-sand", "java4k", "port"]
popularity: 10
aspect: "1/1"
# Looks the player can switch between; the first one is the default.
skins: ["classic", "modern"]
motivation: >
  In 2011 I wanted to see how much physics I could squeeze into 4 KB of Java.
  Sandie4K was the answer: falling-sand grains that bounce, slide and get blown
  around, with no physics engine at all. Every grain just reads the colours of the pixels
  around it, and anything that isn't white is a wall. Applets are long dead, so the game
  had been unplayable for years. Porting it to JavaScript felt like a good first Sunday:
  bring an old toy back and see if the trick still holds up.
---

## How to play

Sand pours from the **blue** spout. Get enough grains into the **red** goal before the
spout runs dry.

- Click **Fan**, then click in the field to place a fan. Fans blow nearby grains away from their hub.
- Click **Line**, then drag (or click twice) to draw a wall.
- **Start** releases the sand. **Stop** resets the grains and keeps your build. **Clear**
  resets the whole level.
- The counters show how many fans and lines you have left, how many grains you still
  need, and how many are left in the spout.
- When one grain is left to save, the game drops into slow motion.

## The Java4K contest

The [Java 4K Game Programming Contest](https://en.wikipedia.org/wiki/Java_4K_Game_Programming_Contest)
had a single rule that mattered: the whole game, packaged as a JAR, had to fit in
**4096 bytes**. No libraries beyond the JDK, no external assets. Graphics, levels, sound and
logic all had to come out of code.

It started in **August 2002** on the JavaGaming.org forums. Someone suggested the idea in
a thread, and someone else had it organised by the next day. It then ran roughly once a
year, with entries usually built over the winter and judged in spring. In December 2007,
Arni Arent (appel) and Joakim Johnsson (jojoh) relaunched **java4k.com** as its home. Each
year brought dozens of entries: shooters, racers, roguelikes, even 3D engines, all
shrunk with obfuscators, pack200 and hand-tuned compressors.

The contest faded around **2014**. Java 7 tightened browser security so much that unsigned
applets barely ran, and without applets there was nowhere to play the entries. Many of
them only survive as source code now.

Sandie4K was my entry for **2011**. That's why the source looks the way it does: one class
named `a`, every variable in a single `int[] a` array, colours compared against `-1`
(white), and mouse handling that leans on the fact that AWT sends press, release and
click events for every click.

## About the port

The JavaScript version keeps the original approach. Collision checks read pixels from a
software framebuffer, the level data is copied byte for byte, and the simulation still
runs at the applet's fixed 3 ms tick. I made three small changes. Lines are drawn by
dragging, where the original relied on that event-ordering trick. The last level loops
back to the first instead of crashing. And there's a level counter in the corner.

## Classic or modern

Use the **classic / modern** switch under the game to change its look. **Classic** looks
like the 2011 applet. **Modern** shows the exact same simulation as a neon CRT toy, with
glowing walls, spinning fans with visible airflow, and sand-coloured grains. It also adds
feedback the original never had:

- a ghost fan under your cursor that shows its reach, and turns pink when you have none left
- a shake and a hint when an action isn't allowed
- sparks and a "+1" for every saved grain, plus a celebration when you clear a level
- progress bars for saved grains and sand left
- a nudge to press STOP once the spout is empty
- small chiptune sounds (mute with ♪)

Only the drawing changes. Collisions still come from the hidden pixel buffer, so a
level plays exactly the same in both looks.
