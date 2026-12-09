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

Sandie4K was my entry for **2011**. That's why the [original source](#source) looks the way it does: one class
named `a`, every variable in a single `int[] a` array, colours compared against `-1`
(white), and mouse handling that leans on the fact that AWT sends press, release and
click events for every click.

## About the port

The JavaScript version keeps the original approach. Collision checks read pixels from a
software framebuffer, the level data is copied byte for byte, and the simulation still
runs at the applet's fixed 3 ms tick. I made a few small changes. Only five of the
original twelve levels are kept, starting with the gentlest three. Lines are drawn by
dragging, where the original relied on that event-ordering trick. The last level loops
back to the first instead of crashing. There's a level counter in the corner. And sand
now flows down slopes a little shallower than 45°: the applet only checked the pixel
diagonally below a resting grain, so one grain stopping on a 2-pixel step of a drawn
line would make everything behind it pile up.
