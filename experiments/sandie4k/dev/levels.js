// Level data copied verbatim from the 2011 applet.
// Each level: [settings, lines, fans]
//   settings = [sourceX, sourceY, goalX, goalY, grains, needed, spawnDelay, fansAllowed, linesAllowed]
//   lines    = flat list of x0, y0, x1, y1
//   fans     = flat list of x, y, angle
// The port keeps five of the applet's twelve levels, in this order: its levels 2, 3 and 4
// (they teach one tool at a time), then its level 1, then its level 5. After the last one
// the game loops back to the first.
export const LEVELS = [
  [[89, 49, 202, 190, 50, 20, 25, 0, 2], [], []],
  [[52, 48, 234, 191, 50, 40, 25, 1, 4], [11, 87, 169, 87, 169, 87, 169, 238], []],
  [[78, 46, 234, 206, 70, 30, 25, 1, 8], [157, 114, 157, 11, 157, 129, 157, 239, 11, 171, 78, 238, 210, 12, 288, 90], []],
  [[89, 49, 59, 211, 100, 30, 25, 2, 7], [11, 96, 167, 96, 167, 96, 192, 45, 131, 133, 131, 239, 166, 95, 166, 128, 211, 238, 288, 161], [153, 156, 0]],
  [[143, 25, 144, 149, 100, 20, 25, 2, 7], [95, 171, 95, 111, 95, 111, 193, 111, 193, 111, 193, 167, 224, 238, 288, 174, 72, 237, 11, 176], []],
];
