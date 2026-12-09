// Sandie4K: a port of my Java4K 2011 entry (originally a 4 KB Java applet).
//
// The original simulated everything inside a BufferedImage: a particle "sees" walls,
// lines, fans and other grains by reading pixel colours around it. Anything that is not
// white is solid. This port keeps that trick with a software framebuffer (Uint32Array),
// so the physics behaves like the applet did, quirks included.

import { LEVELS } from "./levels.js";
import { createModern } from "./modern.js";

// ---------- skins ----------
// "classic" is the applet as it was; "modern" only changes how the same state is drawn
// and adds sound and feedback. The physics never knows which one is on.
const SKIN_KEY = "skin:sandie4k";
let skin = "classic";
try { skin = localStorage.getItem(SKIN_KEY) || skin; } catch {}
skin = new URLSearchParams(location.search).get("skin") || skin;
const modern = createModern();
const emit = (type, data = {}) => { if (skin === "modern") modern.event(type, data); };
addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data && typeof e.data.skin === "string") skin = e.data.skin;
});

const W = 300, H = 250;
const BW = W + 3, BH = H + 60; // buffer size, as in the applet

// Colours in the framebuffer (little-endian ABGR)
const BLACK = 0xff000000, WHITE = 0xffffffff, BLUE = 0xffff0000;
const DARK = 0xff404040, GREEN = 0xff00ff00, RED = 0xff0000ff, LIGHT = 0xffc0c0c0;

const STEP_MS = 3;       // one simulation tick, like the applet's 3 ms frame
const SLOWMO_MS = 60;    // the last grain falls in slow motion

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const off = document.createElement("canvas");
off.width = BW; off.height = BH;
const offCtx = off.getContext("2d");
const img = offCtx.createImageData(BW, BH);
const buf = new Uint32Array(img.data.buffer);

// Background template: black frame, white playfield. Copied in every tick.
const bg = new Uint32Array(BW * BH).fill(BLACK);
for (let y = 10; y < H - 10; y++) bg.fill(WHITE, y * BW + 10, y * BW + W - 10);

// ---------- state ----------
const MAX = 3000;
const px = new Int32Array(MAX), py = new Int32Array(MAX);
// per grain: [energy, direction, timer] on each axis
const vx = new Float32Array(MAX * 3), vy = new Float32Array(MAX * 3);

const s = {
  level: 0,
  cmd: -1,        // -1 reset level, 0 idle, 2 fan tool, 3 line tool, 4 drawing a line
  running: 0,     // 0 edit, 1 running, 5 stop requested
  spawned: 0, saved: 0, spawnTimer: 0,
  src: [0, 0], goal: [0, 0], total: 0, need: 0, delay: 0, fansMax: 0, linesMax: 0,
  lines: [], fans: [],
  lineStart: null, mouse: [0, 0], downAt: null,
};

function resetLevel() {
  const [sx, sy, gx, gy, total, need, delay, fans, lines] = LEVELS[s.level][0];
  Object.assign(s, {
    running: 0, spawned: 0, saved: 0, spawnTimer: 0, cmd: 0,
    src: [sx, sy], goal: [gx, gy], total, need, delay, fansMax: fans, linesMax: lines,
    lineStart: null,
  });
  s.lines = [];
  const l = LEVELS[s.level][1];
  for (let i = 0; i < l.length; i += 4) s.lines.push(l.slice(i, i + 4));
  s.fans = [];
  const f = LEVELS[s.level][2];
  for (let i = 0; i < f.length; i += 3) s.fans.push(f.slice(i, i + 3));
}

// ---------- tiny rasteriser ----------
const get = (x, y) => (x < 0 || y < 0 || x >= BW || y >= BH ? BLACK : buf[y * BW + x]);
const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < BW && y < BH) buf[y * BW + x] = c; };

// Java's BasicStroke(2): approximate with a 2x2 pen along a Bresenham line
function line(x0, y0, x1, y1, c) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    set(x0 - 1, y0 - 1, c); set(x0, y0 - 1, c); set(x0 - 1, y0, c); set(x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function rect(x, y, w, h, c) {
  line(x, y, x + w, y, c); line(x + w, y, x + w, y + h, c);
  line(x + w, y + h, x, y + h, c); line(x, y + h, x, y, c);
}
// Two 90° blades of an 8px disc, angles counter-clockwise from 3 o'clock like Java's fillArc
function fan(fx, fy, a) {
  for (let y = fy - 4; y < fy + 4; y++) for (let x = fx - 4; x < fx + 4; x++) {
    const dx = x + 0.5 - fx, dy = y + 0.5 - fy;
    if (dx * dx + dy * dy > 16) continue;
    const t = ((Math.atan2(-dy, dx) * 180) / Math.PI + 360) % 360;
    const r = (t - a + 720) % 360;
    if (r <= 90 || (r >= 180 && r <= 270)) set(x, y, DARK);
  }
}

// ---------- one tick of the applet's loop ----------
function step() {
  if (s.cmd === -1) resetLevel();

  buf.set(bg);
  for (const l of s.lines) line(l[0], l[1], l[2], l[3], DARK);
  for (const f of s.fans) {
    f[2] = (f[2] += 10) > 360 ? 0 : f[2];
    fan(f[0], f[1], f[2]);
  }

  if (s.running === 5) {
    s.running = 0; s.spawned = 0; s.saved = 0;
  } else if (s.running === 1) {
    if (s.spawned < s.total && s.spawnTimer++ > s.delay) {
      s.spawnTimer = 0;
      const n = s.spawned++;
      px[n] = s.src[0]; py[n] = s.src[1];
      vx[n * 3] = vy[n * 3] = 0;
      emit("spawn");
    }
    for (let i = 0; i < s.spawned; i++) if (grain(i)) break;
  } else if (s.cmd === 4 && s.lineStart) {
    line(s.lineStart[0], s.lineStart[1], s.mouse[0], s.mouse[1], LIGHT);
  }

  rect(s.src[0] - 1, s.src[1] - 3, 3, 1, BLUE);
  rect(s.goal[0], s.goal[1], 3, 1, RED);
}

// Straight from the applet: a[33]..a[39] are the neighbour pixels, -1 meant white.
function grain(i) {
  const k = i * 3;
  let x = px[i], y = py[i];
  set(x, y, WHITE);
  const below = get(x, y + 1) === WHITE;
  const ahead = get(x, (y + vy[k + 1]) | 0) === WHITE;
  const side = get((x + vx[k + 1]) | 0, y) === WHITE;
  const left = get(x - 1, y) === WHITE, right = get(x + 1, y) === WHITE;
  const dl = get(x - 1, y + 1) === WHITE, dr = get(x + 1, y + 1) === WHITE;

  if (vy[k] <= 0 && below) { // no energy, nothing under it: start falling
    vy[k] = 3; vy[k + 1] = 1; vy[k + 2] = 1;
  } else if (!left && !right) { // wedged
    vx[k] = 0; vy[k] = 0;
  } else {
    vy[k] += vy[k + 1] >= 0 ? 0.2 : -0.2;
    if (vy[k] < 0.8) {
      vy[k] = 0;
    } else if (!ahead) { // bounce
      vy[k + 1] *= -1; vy[k] *= 0.5; vx[k] *= 0.6;
      if (!left || !right) {
        vx[k] = 1.4 * vy[k];
        vx[k + 1] = !right ? -1 : 1;
      }
    } else if ((vy[k + 2] -= 0.1) <= 0) {
      vy[k + 2] = 4 / vy[k];
      y += vy[k + 1];
    }
  }

  if (!below && !dl && !dr) vx[k] *= 0.95; // friction on a flat floor

  if (vx[k] < 3) {
    vx[k] = 0;
  } else if (!side) {
    vx[k + 1] *= -1; vx[k] *= 0.7;
  } else if ((vx[k + 2] -= 0.1) <= 0) {
    vx[k + 2] = 10 / vx[k];
    x += vx[k + 1];
  }

  // Resting: try to slide off a slope. The applet only looked one pixel down-left/right,
  // so on any line a bit shallower than 45° a grain could stop on a 2-pixel flat step and
  // every grain after it piled up behind. Also looking two pixels out lets sand flow down
  // slopes to about 27° while flat floors still hold their piles.
  if (!below && vx[k] <= 0 && vy[k] <= 0) {
    const X = px[i], Y = py[i];
    const canL = left && (dl || (get(X - 2, Y) === WHITE && get(X - 2, Y + 1) === WHITE));
    const canR = right && (dr || (get(X + 2, Y) === WHITE && get(X + 2, Y + 1) === WHITE));
    if (canL || canR) {
      vx[k] = 5;
      vx[k + 1] = canL && canR ? (Math.random() > 0.5 ? 1 : -1) : canL ? -1 : 1;
    }
  }

  for (const f of s.fans) { // fans push grains away from their hub
    const ux = x - f[0], uy = y - f[1];
    if (Math.abs(ux) < 15 && Math.abs(uy) < 15) {
      vx[k] += 20 - Math.abs(ux);
      vy[k] += Math.abs(uy < 0 ? uy * 0.2 : 0);
      vx[k + 1] = ux < 0 ? -1 : 1;
      vy[k + 1] = uy < 0 ? -1 : 1;
    }
  }

  const [gx, gy] = s.goal;
  if (x >= gx - 1 && x <= gx + 3 && y >= gy - 1 && y <= gy + 3) {
    x = 1; y = 1; s.saved++;
    emit("saved", { n: s.saved, need: s.need });
  }
  px[i] = x; py[i] = y;

  if (s.need - s.saved === 0) { // level done
    s.cmd = -1;
    s.level = (s.level + 1) % LEVELS.length;
    emit("level", { level: s.level, goal: s.goal });
    return true;
  }
  set(x, y, BLUE);
  return false;
}

// ---------- debug hook (?debug): drive the simulation from the console ----------
if (new URLSearchParams(location.search).has("debug")) {
  globalThis.__sandie = {
    s, px, py, step,
    // grains sitting inside a wall pixel (they can never move again)
    embedded() {
      const save = buf.slice();
      buf.set(bg);
      for (const l of s.lines) line(l[0], l[1], l[2], l[3], DARK);
      let n = 0;
      for (let i = 0; i < s.spawned; i++) {
        if (px[i] === 1 && py[i] === 1) continue;
        if (buf[py[i] * BW + px[i]] !== WHITE) n++;
      }
      buf.set(save);
      return n;
    },
  };
}

// ---------- display ----------
let scale = 1, ox = 0, oy = 0;
function resize() {
  const dpr = devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  scale = Math.min(canvas.width / W, canvas.height / (H + 55));
  ox = (canvas.width - W * scale) / 2;
  oy = (canvas.height - (H + 55) * scale) / 2;
}
addEventListener("resize", resize);
resize();

function text(str, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillText(str, ox + x * scale, oy + y * scale);
}

function draw() {
  if (skin === "modern") {
    modern.draw({ ctx, canvas, s, px, py, k: scale, ox, oy, W, H, levels: LEVELS.length });
    canvas.style.cursor = modern.cursor(s);
    return;
  }
  canvas.style.cursor = "crosshair";
  // The modern look leaves its own transform, alpha and glow on the shared context; the
  // classic look draws in raw canvas pixels, so start from a clean state.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
  ctx.filter = "none";
  offCtx.putImageData(img, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, W, H + 55, ox, oy, W * scale, (H + 55) * scale);

  ctx.font = `${11 * scale}px "SF Mono", Menlo, Consolas, monospace`;
  ctx.textBaseline = "alphabetic";
  const left = s.need - s.saved;
  text(`Needed: ${left} left: ${s.total - s.spawned}`, 10, 295, "#fff");
  text("Clear", 10, 255, "#0f0");
  text("Stop", 10, 270, "#0f0");
  ctx.textAlign = "right";
  text(`Level ${s.level + 1}/${LEVELS.length}`, 290, 295, "#666");
  ctx.textAlign = "left";
  if (s.running !== 1) {
    text("Start", 265, 255, "#0f0");
    text(`Fan ${s.fansMax - s.fans.length}`, 155, 255, "#fff");
    text(`Line ${s.linesMax - s.lines.length}`, 155, 270, "#fff");
    const sel = s.cmd === 2 ? 250 : s.cmd === 3 || s.cmd === 4 ? 265 : 0;
    if (sel) { ctx.strokeStyle = "#fff"; ctx.lineWidth = scale; ctx.strokeRect(ox + 150 * scale, oy + sel * scale, 2 * scale, 2 * scale); }
  }
  if (left === 1) text("Last one!", 130, 50, "#0a0");
}

// ---------- input ----------
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const dpr = canvas.width / r.width;
  return [
    Math.floor(((e.clientX - r.left) * dpr - ox) / scale),
    Math.floor(((e.clientY - r.top) * dpr - oy) / scale),
  ];
}
const inField = (x, y) => x > 10 && x < W && y > 10 && y < H - 10;

canvas.addEventListener("pointermove", (e) => { s.mouse = toGame(e); });

canvas.addEventListener("pointerdown", (e) => {
  const [x, y] = (s.mouse = toGame(e));
  canvas.setPointerCapture(e.pointerId);
  if (skin === "modern" && modern.pointer(x, y)) return;
  if (x > 260 && x < 295 && y > 240 && y < 255) {
    if (s.running !== 1) { s.running = 1; emit("start"); }
    return;
  }
  if (x > 10 && x < 40 && y > 240 && y < 255) { s.cmd = -1; emit("clear"); return; }
  if (x > 10 && x < 40 && y > 255 && y < 270) { s.running = 5; emit("stop"); return; }
  if (x > 150 && x < 185 && y > 240 && y < 255) { s.cmd = 2; emit("tool", { tool: "fan" }); return; }
  if (x > 150 && x < 185 && y > 255 && y < 270) { s.cmd = 3; emit("tool", { tool: "line" }); return; }
  if (!inField(x, y)) return;
  if (s.running === 1) return void emit("deny", { what: "running" });

  if (s.cmd === 4) { // second click of a click-click line
    commitLine(x, y);
  } else if (s.cmd === 2) {
    if (s.fans.length < s.fansMax) { s.fans.push([x, y, 0]); emit("fan", { x, y }); }
    else emit("deny", { what: "fan" });
  } else if (s.cmd === 3) {
    if (s.lines.length < s.linesMax) { s.lineStart = [x, y]; s.cmd = 4; s.downAt = [x, y]; }
    else emit("deny", { what: "line" });
  } else {
    emit("deny", { what: "tool" });
  }
});

canvas.addEventListener("pointerup", (e) => {
  const [x, y] = (s.mouse = toGame(e));
  const d = s.downAt; s.downAt = null;
  // drag-to-draw; a plain click leaves the rubber band up for a second click
  if (s.cmd === 4 && d && Math.hypot(x - d[0], y - d[1]) > 2 && inField(x, y)) commitLine(x, y);
});

function commitLine(x, y) {
  const [x0, y0] = s.lineStart;
  if (x !== x0 || y !== y0) { s.lines.push([x0, y0, x, y]); emit("line", { x0, y0, x1: x, y1: y }); }
  s.lineStart = null; s.cmd = 3;
}

// ---------- loop: fixed 3 ms ticks, slow motion for the last grain ----------
let acc = 0, last = performance.now();
function frame(now) {
  acc += Math.min(now - last, 250);
  last = now;
  let n = 0;
  for (;;) {
    const dt = s.running === 1 && s.need - s.saved === 1 ? SLOWMO_MS : STEP_MS;
    if (acc < dt || n++ > 200) break;
    acc -= dt;
    step();
  }
  if (n > 200) acc = 0;
  draw();
  requestAnimationFrame(frame);
}
step();
requestAnimationFrame(frame);
