---
title: "Sandie4K"
date: 2026-12-04
description: "Guide falling sand into the red goal with lines and fans. A 2011 Java4K entry, brought back to the browser."
tags: ["game", "puzzle", "falling-sand", "java4k", "port"]
popularity: 10
aspect: "1/1"
# Looks the game can switch between, one Experiment tab each; the first one is the default.
# id is what the game gets (?skin=, postMessage), label names the tab.
skins:
  - { id: classic, label: "Classic" }
  - { id: modern, label: "Remastered" }
# Shown over the game on the first visit (both looks); [help] under the game reopens it.
intro: |
  Get the sand from the **blue spout** into the **red collector**.

  1. Click **Line** or **Fan** at the bottom.
  2. Drag in the field to draw a line, or click to place a fan.
  3. Hit **Start** and catch enough grains before the spout runs dry.
motivation: >
  In 2011 I wanted to see how much physics I could squeeze into 4 KB of Java.
  Sandie4K was the answer: falling-sand grains that bounce, slide and get blown
  around, with no physics engine at all. Every grain just reads the colours of the pixels
  around it, and anything that isn't white is a wall. Applets are long dead, so the game
  had been unplayable for years. Porting it to JavaScript felt like a good first Sunday:
  bring an old toy back and see if the trick still holds up.
---

Sand pours from the **blue** spout. Get enough grains into the **red** goal before the
spout runs dry.

- Click **Fan**, then click in the field to place a fan. Fans blow nearby grains away from their hub.
- Click **Line**, then drag (or click twice) to draw a wall.
- **Start** releases the sand. **Stop** resets the grains and keeps your build. **Clear**
  resets the whole level.
- The counters show how many fans and lines you have left, how many grains you still
  need, and how many are left in the spout.
- When one grain is left to save, the game drops into slow motion.

## Classic or remastered

The two Experiment tabs run the same game in two looks. **Classic** looks like the 2011
applet. **Remastered** shows the exact same simulation as a neon CRT toy, with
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
