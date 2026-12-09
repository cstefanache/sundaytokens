This is the original **Java4K 2011** source of Sandie4K, unchanged. It's a single applet
class named `a`. It was obfuscated and compressed to fit in 4096 bytes, so it was written
to be small rather than readable. A few clues:

- `ls` holds the levels as triples: settings, lines, fans. The settings are source x/y,
  goal x/y, grains, needed, spawn delay, fans allowed and lines allowed.
- `a[]` is every other variable. `a[0]` is the level, `a[1]` the current tool, `a[4]` the
  run state, `a[5]` the grains spawned and `a[7]` the grains saved.
- The physics never stores walls. Each grain reads the colours of nearby pixels from the
  `BufferedImage` `q`, and anything that isn't white (`-1`) is solid.
- `a[71]` counts mouse events. AWT sends press, release and click for every click, and
  this counter makes sure a fan is placed only once.
