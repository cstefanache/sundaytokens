// Detailed drawing: the island painted at several pixels per tile, resource icons and
// castaway sprites. Only the picture changes: one tile is still one unit of the game.

import { T, TERRAIN_COLOR } from "./data.js";

// Pixels per tile for the painted island: 4 on the usual 128-tile island, fewer on big ones.
export const artScale = (N) => Math.max(1, Math.min(4, Math.floor(512 / N)));

function hash(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function strSeed(str) {
  let h = 2166136261;
  for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0) % 100000;
}
// Distance to the nearest of a jittered grid of points (cell size `cell`), and where it is.
function nearest(u, v, cell, s) {
  const cx = Math.floor(u / cell), cy = Math.floor(v / cell);
  let bd = Infinity, bx = 0, by = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const px = (cx + i + 0.15 + hash(cx + i, cy + j, s) * 0.7) * cell;
    const py = (cy + j + 0.15 + hash(cx + i, cy + j, s + 1) * 0.7) * cell;
    const d = Math.hypot(u - px, v - py);
    if (d < bd) { bd = d; bx = u - px; by = v - py; }
  }
  return [bd, bx, by];
}

const isWater = (t) => t === T.DEEP || t === T.SHALLOW || t === T.FRESH;

// The island as a canvas of N·S pixels. Borders between kinds of ground follow smooth,
// wavy lines instead of the tile steps; hills are lit from the top left; forests are
// drawn as tree crowns, rocky hills as boulders; the sea foams along the shore.
// Also returns a mask of the sea, used to keep camp tints off the water.
export function paintIsland(world) {
  const { N, terrain, height } = world;
  const S = artScale(N), M = N * S, seed = strSeed(world.seed);
  const out = document.createElement("canvas");
  out.width = out.height = M;
  const g = out.getContext("2d");
  const img = g.createImageData(M, M), px = img.data;
  const mask = document.createElement("canvas");
  mask.width = mask.height = M;
  const mg = mask.getContext("2d");
  const mimg = mg.createImageData(M, M), mp = mimg.data;

  const tAt = (x, y) => terrain[Math.max(0, Math.min(N - 1, y)) * N + Math.max(0, Math.min(N - 1, x))];
  const hAt = (u, v) => {
    const x = Math.max(0, Math.min(N - 1.001, u - 0.5)), y = Math.max(0, Math.min(N - 1.001, v - 0.5));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * N + xi;
    return height[i] * (1 - fx) * (1 - fy) + height[i + 1] * fx * (1 - fy) + height[i + N] * (1 - fx) * fy + height[i + N + 1] * fx * fy;
  };
  // Which ground a point of the picture shows: the kind with the most weight among the four
  // nearest tile centres (bilinear weights), sampled a little off along a smooth wobble.
  // This rounds the tile steps into curves while keeping thin streams joined up.
  const wsum = new Float32Array(8);
  const ground = (u, v) => {
    const a = u + (noise(u * 0.6, v * 0.6, seed) - 0.5) * 0.6 - 0.5;
    const b = v + (noise(u * 0.6, v * 0.6, seed + 7) - 0.5) * 0.6 - 0.5;
    const x0 = Math.floor(a), y0 = Math.floor(b), fx = a - x0, fy = b - y0;
    wsum.fill(0);
    wsum[tAt(x0, y0)] += (1 - fx) * (1 - fy);
    wsum[tAt(x0 + 1, y0)] += fx * (1 - fy);
    wsum[tAt(x0, y0 + 1)] += (1 - fx) * fy;
    wsum[tAt(x0 + 1, y0 + 1)] += fx * fy;
    // thin features (streams) win ties so they stay unbroken
    wsum[T.FRESH] *= 1.6;
    let best = 0;
    for (let t = 1; t < 8; t++) if (wsum[t] > wsum[best]) best = t;
    return best;
  };

  for (let py = 0; py < M; py++) {
    for (let pxl = 0; pxl < M; pxl++) {
      const u = (pxl + 0.5) / S, v = (py + 0.5) / S;
      const t = ground(u, v);
      let [r, gg, b] = TERRAIN_COLOR[t];
      let k = 1;
      const near = (d) => [ground(u + d, v), ground(u - d, v), ground(u, v + d), ground(u, v - d)];
      if (t === T.DEEP || t === T.SHALLOW) {
        const j = (hAt(u, v) - 0.3) * 30;
        r += j; gg += j; b += j;
        if (t === T.SHALLOW && near(0.4).some((n) => !isWater(n))) { r = 196; gg = 228; b = 236; }
        else if (t === T.DEEP && noise(u * 0.35, v * 1.6, seed + 3) > 0.78) k = 1.12;
        mp[(py * M + pxl) * 4 + 3] = 255;
      } else {
        if (t !== T.FRESH) {
          // light from the top left on slopes
          const sl = (hAt(u + 0.75, v + 0.75) - hAt(u - 0.75, v - 0.75)) * 4;
          k = 1 - Math.max(-0.16, Math.min(0.16, sl));
        }
        if (S > 1) {
          if (t === T.FOREST) {
            const [d, ox, oy] = nearest(u, v, 0.95, seed + 11);
            if (d < 0.58) k *= 1.04 - (ox + oy) * 0.28;
            else k *= 0.74;
          } else if (t === T.ROCK) {
            const [d, ox, oy] = nearest(u, v, 1.3, seed + 21);
            if (d < 0.6) k *= 1.06 - (ox + oy) * 0.16;
            else k *= 0.9;
          } else if (t === T.SWAMP) {
            if (noise(u * 0.9, v * 0.9, seed + 31) > 0.6) { r = 58; gg = 84; b = 78; }
          } else if (t === T.GRASS) {
            if (hash(pxl, py, seed + 41) < 0.035) k *= 1.13;
          } else if (t === T.BEACH) {
            if (near(0.35).some((n) => n === T.SHALLOW)) k *= 0.88;
          } else if (t === T.FRESH) {
            if (near(0.3).some((n) => !isWater(n))) k = 0.82;
            else if (noise(u * 1.2, v * 1.2, seed + 51) > 0.7) k = 1.1;
          }
        }
      }
      const o = (py * M + pxl) * 4;
      px[o] = Math.max(0, Math.min(255, r * k));
      px[o + 1] = Math.max(0, Math.min(255, gg * k));
      px[o + 2] = Math.max(0, Math.min(255, b * k));
      px[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  mg.putImageData(mimg, 0, 0);
  return { canvas: out, sea: mask, S };
}

// Little 4×4 pictures for what grows or lies in a patch, one per dot of it.
const ICONS = {
  berries:   [["..g.", ".rgr", "rr.r", ".r.."], { r: "#d0306a", g: "#2e6a2a" }],
  roots:     [["..g.", ".gg.", ".bb.", "bbb."], { b: "#b07a3e", g: "#5f9a3c" }],
  coconuts:  [["....", ".cc.", "cccC", ".cc."], { c: "#7a4a22", C: "#a8743e" }],
  shellfish: [["....", "....", ".ss.", "sSSs"], { s: "#f6d2b0", S: "#c99a78" }],
  mushrooms: [["....", "mmm.", "mdmm", ".s.."], { m: "#efe6cf", d: "#b08a68", s: "#c8b89a" }],
  eggs:      [["....", ".e..", "eEe.", "nnnn"], { e: "#ffffff", E: "#dcd6c8", n: "#8a6a3a" }],
  wood:      [["....", "wwwL", "wwwL", "...."], { w: "#6b4524", L: "#b08a58" }],
  stone:     [["....", ".ss.", "sSs.", "...."], { s: "#c9c3b8", S: "#8f8a80" }],
  fibre:     [["v...", ".v.v", "v.v.", ".v.."], { v: "#9fd45a" }],
  flint:     [["....", ".kK.", "kkk.", "...."], { k: "#2b2f3a", K: "#6b7080" }],
  flowers:   [[".y..", "yoy.", ".y.y", "...."], { y: "#ffd84a", o: "#ff7a3a" }],
  herbs:     [["....", ".h.h", "hhh.", ".h.."], { h: "#3fe0a0" }],
  fish:      [["....", ".ww.", "w..w", ".ww."], { w: "#d8f2ff" }],
  garden:    [["....", "g.g.", "gGgG", "bbbb"], { g: "#7fdc4a", G: "#4f9a2a", b: "#5a3b1c" }],
};
const iconCache = new Map();
export function icon(kind, poisonous, flip) {
  const key = `${kind}|${poisonous ? 1 : 0}|${flip ? 1 : 0}`;
  let cv = iconCache.get(key);
  if (cv) return cv;
  const [rows, pal] = ICONS[kind] || [["....", ".xx.", ".xx.", "...."], { x: "#ffffff" }];
  cv = document.createElement("canvas");
  cv.width = cv.height = 4;
  const g = cv.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    g.fillStyle = poisonous && ch !== "n" && ch !== "b" ? (ch === ch.toUpperCase() ? "#9a86d8" : "#c9b6ff") : pal[ch];
    g.fillRect(flip ? 3 - x : x, y, 1, 1);
  }));
  iconCache.set(key, cv);
  return cv;
}

// Castaway sprites, 10×16 pixels drawn over 2.5×4 tiles: outline, hair, face, shirt in the
// castaway's colour, trousers, and the best tool it carries in its hand.
const BODY = [
  "...oooo...",
  "..oHHHHo..",
  "..oHhhho..",
  "..oheheo..",
  "..ohhhho..",
  "...ohho...",
  "..obbbbo..",
  ".obbbbbBo.",
  ".obbbbbBo.",
  ".obbbbbBo.",
  ".ohbbbBho.",
  "..olllLo..",
];
const LEGS = {
  stand: ["..oloolo..", "..oloolo..", "..ofoofo.."],
  walk1: ["..oloolo..", ".olo.olo..", ".ofo.ofo.."],
  walk2: ["..oloolo..", "..olo.olo.", "..ofo.ofo."],
};
const HAIR = ["#2b1d12", "#5a3a1e", "#c9a25a", "#1a1a1a", "#8a3b1e", "#d8d2c4", "#6b4a2e"];
const TOOL_ART = {
  spear: (put) => { for (let y = 2; y < 15; y++) put(8, y, "#c9b38a"); put(8, 0, "#e8e8f0"); put(8, 1, "#b8b8c8"); },
  axe:   (put) => { for (let y = 6; y < 12; y++) put(8, y, "#8a6a3a"); put(9, 6, "#b8b8c8"); put(9, 7, "#b8b8c8"); put(7, 6, "#d8d8e0"); },
  club:  (put) => { for (let y = 7; y < 12; y++) put(8, y, "#6b4524"); put(9, 6, "#5a3b1c"); put(8, 6, "#5a3b1c"); },
  knife: (put) => { put(8, 9, "#d8d8e0"); put(8, 10, "#6b4524"); },
};
export const heldTool = (s) => ["spear", "axe", "club", "knife"].find((t) => s.inv[t] > 0) || null;
const spriteCache = new Map();
export function simSprite(s, frame, tool) {
  const key = `${s.id}|${frame}|${tool}`;
  let cv = spriteCache.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = 10; cv.height = 16;
  const g = cv.getContext("2d");
  const pal = { o: "rgba(14, 11, 8, 0.85)", H: HAIR[s.id % HAIR.length], h: s.colors.head, e: "#1a1410", b: s.colors.body, B: s.colors.body, l: s.colors.legs, L: s.colors.legs, f: "#2a1d12" };
  const put = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  [...BODY, ...LEGS[frame]].forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    put(x, y, pal[ch]);
    if (ch === "B" || ch === "L") put(x, y, "rgba(0, 0, 0, 0.28)");
  }));
  put(4, 7, "rgba(255, 255, 255, 0.22)"); put(4, 8, "rgba(255, 255, 255, 0.12)");
  if (tool && TOOL_ART[tool]) TOOL_ART[tool](put);
  spriteCache.set(key, cv);
  return cv;
}
