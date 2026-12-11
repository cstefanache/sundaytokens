// Pixel-art canvas: terrain bitmap, resource overlay, sims, night tint, camera and minimap.

import { CONFIG, D } from "./config.js";
import { BUILDINGS, T } from "./data.js";
import { paintIsland, icon, simSprite, heldTool } from "./art.js";

// Where each finished building is drawn, in tiles around its own tile (x0, y0, x1, y1).
const FOOTPRINT = {
  shelter: [-3.6, -5.1, 4.6, 1.3], store: [-3.1, -4.75, 3.1, 1], rack: [-3.2, -3.6, 3.4, 1],
  watchtower: [-2.7, -9, 2.7, 1.2], totem: [-2.4, -6.3, 2.4, 1], garden: [-2.75, -2.6, 3.5, 3.2],
  site: [-2.1, -2.4, 2.4, 1.8],
};

const ZOOMS = [0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24];

export class Renderer {
  constructor(canvas, mini, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mini = mini;
    this.mctx = mini.getContext("2d");
    this.engine = engine;
    this.world = engine.world;
    const N = this.world.N;
    this.cam = { x: N / 2, y: N / 2, zoom: 1 };
    this.selected = null;
    this.follow = false;
    this.overlayDirty = true;
    this.buildTerrain();
    this.overlay = document.createElement("canvas");
    this.overlay.width = this.overlay.height = N * this.S;
    this.octx = this.overlay.getContext("2d");
    this.resize();
    this.fit();
  }

  // The island painted at S pixels per tile (see art.js), and a mask of the sea.
  buildTerrain() {
    const art = paintIsland(this.world);
    this.terrain = art.canvas;
    this.seaMask = art.sea;
    this.S = art.S;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.dpr = dpr;
    this.canvas.width = Math.round(this.canvas.clientWidth * dpr);
    this.canvas.height = Math.round(this.canvas.clientHeight * dpr);
  }

  fit() {
    const N = this.world.N;
    const want = Math.min(this.canvas.clientWidth, this.canvas.clientHeight) / (N * 0.8);
    let z = ZOOMS[0];
    for (const s of ZOOMS) if (s <= want) z = s;
    this.cam.zoom = z;
    this.cam.x = N / 2; this.cam.y = N / 2;
  }

  // One zoom step in or out (keyboard), from wherever the zoom is now.
  zoomAt(dir, sx, sy) {
    const z = this.cam.zoom;
    const next = dir > 0 ? ZOOMS.find((s) => s > z + 1e-6) : [...ZOOMS].reverse().find((s) => s < z - 1e-6);
    if (next) this.zoomTo(next, sx, sy);
  }

  // Smooth zoom by a factor, keeping the point under (sx, sy) in place.
  zoomBy(factor, sx, sy) {
    this.zoomTo(this.cam.zoom * factor, sx, sy);
  }

  zoomTo(zoom, sx, sy) {
    const before = this.toWorld(sx, sy);
    this.cam.zoom = Math.max(ZOOMS[0], Math.min(ZOOMS[ZOOMS.length - 1], zoom));
    const after = this.toWorld(sx, sy);
    this.cam.x += before[0] - after[0];
    this.cam.y += before[1] - after[1];
    this.clampCam();
  }

  clampCam() {
    const N = this.world.N;
    this.cam.x = Math.max(0, Math.min(N, this.cam.x));
    this.cam.y = Math.max(0, Math.min(N, this.cam.y));
  }

  // CSS pixels <-> world pixels
  toWorld(sx, sy) {
    const z = this.cam.zoom;
    return [(sx - this.canvas.clientWidth / 2) / z + this.cam.x, (sy - this.canvas.clientHeight / 2) / z + this.cam.y];
  }
  toScreen(wx, wy) {
    const z = this.cam.zoom;
    return [(wx - this.cam.x) * z + this.canvas.clientWidth / 2, (wy - this.cam.y) * z + this.canvas.clientHeight / 2];
  }

  simAt(sx, sy) {
    const [wx, wy] = this.toWorld(sx, sy);
    const tol = Math.max(3, 8 / this.cam.zoom);
    let best = null, bd = Infinity;
    for (const s of this.engine.sims) {
      if (!s.alive) continue;
      const d = Math.hypot(s.x - wx, s.y - 1.5 - wy);
      if (d < tol && d < bd) { bd = d; best = s; }
    }
    return best;
  }

  // What is under a point of the map, most specific first: buildings by their drawn shape,
  // fires, graves, a patch's dots, and the camp and ground beneath. `sx, sy` in CSS pixels.
  thingsAt(sx, sy) {
    const [wx, wy] = this.toWorld(sx, sy);
    const w = this.world, e = this.engine, N = w.N;
    const out = { sim: this.simAt(sx, sy), building: null, fire: null, body: null, patch: null, camp: null, terrain: null };
    const tx = Math.floor(wx), ty = Math.floor(wy);
    if (tx < 0 || ty < 0 || tx >= N || ty >= N) return out;
    out.terrain = w.terrain[ty * N + tx];
    const inBox = (b, [x0, y0, x1, y1]) => wx >= b.x + x0 && wx <= b.x + x1 && wy >= b.y + y0 && wy <= b.y + y1;
    // Front to back: the last drawn (lowest on screen) is the one on top.
    const order = w.buildings.slice().sort((a, b) => b.y - a.y);
    for (const b of order) {
      if (b.kind === "palisade" && b.done) {
        const camp = e.camps.find((c) => c.id === b.camp);
        const r = camp ? Math.max(4, camp.r * 0.85) : 4;
        const d = Math.hypot(wx - (camp ? camp.x : b.x) - 0.5, wy + 0.4 - (camp ? camp.y : b.y) - 0.5);
        if (Math.abs(d - r) < 0.7) { out.building = b; break; }
        continue;
      }
      if (inBox(b, b.done ? FOOTPRINT[b.kind] || FOOTPRINT.site : FOOTPRINT.site)) { out.building = b; break; }
    }
    out.fire = w.fires.find((f) => Math.abs(wx - f.x) < 1.6 && wy > f.y - 1.6 && wy < f.y + 1) || null;
    out.body = w.bodies.find((b) => Math.abs(wx - b.x) < 1.4 && wy > b.y - 2 && wy < b.y + 1.2) || null;
    for (const p of w.patches) {
      if (p.kind === "water") {
        if (out.terrain === T.FRESH && Math.hypot(wx - p.ax, wy - p.ay) <= p.r + 1 && !out.patch) out.patch = p;
        continue;
      }
      const show = Math.ceil((p.amount / p.max) * p.dots.length);
      const dots = show > 0 ? p.dots.slice(0, show) : p.dots;
      if (dots.some(([dx, dy]) => tx === dx && ty === dy) || (show <= 0 && Math.hypot(wx - p.ax - 0.5, wy - p.ay - 0.5) <= Math.max(1, p.r))) { out.patch = p; break; }
    }
    let bd = Infinity;
    for (const c of e.camps) { const d = Math.hypot(c.x + 0.5 - wx, c.y + 0.5 - wy); if (d <= c.r && d < bd) { bd = d; out.camp = c; } }
    return out;
  }

  // Everything on the ground that changes as the island is played: camps, patches,
  // buildings and graves. Drawn in tile units at S pixels per tile.
  drawOverlay() {
    const g = this.octx, w = this.world, S = this.S, M = w.N * S;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, M, M);
    g.imageSmoothingEnabled = false;
    g.setTransform(S, 0, 0, S, 0, 0);
    // Camps: their land faintly tinted with a dashed border, in the colour of whoever holds
    // them (the band's leader). The sea is cut out of the tint afterwards.
    const colour = (h) => {
      const band = h.band != null ? this.engine.bands.find((b) => b.id === h.band) : null;
      const owner = this.engine.sims.find((s) => s.id === (band && band.leader != null ? band.leader : h.sim));
      return owner ? owner.colors.body : "#d8d2c4";
    };
    for (const c of this.engine.camps) {
      const col = colour(c);
      g.beginPath();
      g.arc(c.x + 0.5, c.y + 0.5, c.r, 0, Math.PI * 2);
      g.globalAlpha = 0.16;
      g.fillStyle = col;
      g.fill();
      g.globalAlpha = 0.9;
      g.strokeStyle = col;
      g.lineWidth = 0.45;
      g.setLineDash([1.5, 1]);
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 1;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "destination-out";
    g.drawImage(this.seaMask, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.setTransform(S, 0, 0, S, 0, 0);
    for (const c of this.engine.camps) {
      g.fillStyle = "rgba(14, 11, 8, 0.8)"; g.fillRect(c.x + 0.3, c.y - 4.1, 0.45, 5.2);
      g.fillStyle = "#8a6a3a"; g.fillRect(c.x + 0.4, c.y - 4, 0.25, 5);
      g.fillStyle = colour(c);
      g.beginPath(); g.moveTo(c.x + 0.65, c.y - 4); g.lineTo(c.x + 3, c.y - 3.25); g.lineTo(c.x + 0.65, c.y - 2.5); g.closePath(); g.fill();
    }
    // Garden beds lie under the vegetables growing in them.
    for (const b of w.buildings) if (b.kind === "garden" && b.done) this.drawGardenBed(g, b);
    for (const p of w.patches) {
      if (p.kind === "water") continue;
      const show = Math.ceil((p.amount / p.max) * p.dots.length);
      for (let i = 0; i < show; i++) {
        const [dx, dy] = p.dots[i];
        g.drawImage(icon(p.kind, p.poisonous, (dx * 7 + dy * 3) % 2), dx, dy, 1, 1);
      }
    }
    // Back to front, so a tall building in front covers the one behind; walls go first.
    const order = w.buildings.slice().sort((a, b) => (a.kind === "palisade" && a.done ? -1e6 : a.y) - (b.kind === "palisade" && b.done ? -1e6 : b.y));
    for (const b of order) this.drawBuilding(g, b, colour);
    for (const b of w.bodies) {
      const bx = Math.round(b.x), by = Math.round(b.y);
      g.fillStyle = "#5a4a38"; g.fillRect(bx - 1.25, by + 0.25, 2.5, 0.75);
      g.fillStyle = "#d8d2c4"; g.fillRect(bx - 1, by + 0.4, 2, 0.25);
      g.fillStyle = "#8a6a3a"; g.fillRect(bx - 0.12, by - 1.75, 0.25, 2); g.fillRect(bx - 0.62, by - 1.25, 1.25, 0.25);
    }
    this.overlayDirty = false;
  }

  // Buildings in tile units, with quarter-tile detail.
  drawBuilding(g, b, colour) {
    const { x, y } = b;
    const R = (c, dx, dy, w, h) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
    const P = (c, pts) => {
      g.fillStyle = c; g.beginPath();
      pts.forEach(([a, bb], i) => (i ? g.lineTo(x + a, y + bb) : g.moveTo(x + a, y + bb)));
      g.closePath(); g.fill();
    };
    const dark = "rgba(14, 11, 8, 0.8)", shadow = "rgba(0, 0, 0, 0.25)";
    if (!b.done) {
      // A marked-out site: stakes with a string between them, and logs piling up as
      // materials are brought.
      const col = b.ruined ? "#4a4438" : "#c8b898";
      if (!b.ruined) { g.strokeStyle = "rgba(232, 220, 190, 0.55)"; g.lineWidth = 0.12; g.strokeRect(x - 1.88, y - 1.75, 4, 3); }
      for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 1], [2, 1]]) { R(dark, dx - 0.06, dy - 0.31, 0.37, 1.12); R(col, dx, dy - 0.25, 0.25, 1); }
      const need = Object.values(BUILDINGS[b.kind].needs).reduce((a, v) => a + v, 0);
      const got = Object.values(b.got).reduce((a, v) => a + v, 0);
      const logs = Math.round((got / need) * 6);
      for (let i = 0; i < logs; i++) R(i % 2 ? "#a07a48" : "#7a5530", -1.25 + (i % 3) * 0.75, 0.25 - Math.floor(i / 3) * 0.4, 0.7, 0.35);
      return;
    }
    switch (b.kind) {
      case "shelter": {
        // A plank hut under a steep thatched roof, the right side of the roof in shade.
        R(shadow, -3, 0.75, 7.5, 0.6);
        R(dark, -2.75, -2, 5.5, 3);
        R("#6b4524", -2.5, -1.75, 5, 2.5);
        R("#57381c", 1.25, -1.75, 1.25, 2.5);
        for (let i = 1; i < 4; i++) R("#4a2e14", -2.5 + i * 1.25, -1.75, 0.12, 2.5);
        P(dark, [[-3.6, -1.4], [0.5, -5.1], [4.6, -1.4]]);
        P("#a07a3a", [[-3.1, -1.75], [0.5, -4.6], [4.1, -1.75]]);
        P("#86642e", [[0.5, -4.6], [4.1, -1.75], [0.5, -1.75]]);
        for (const yy of [-2.5, -3.4]) { const half = ((yy + 4.6) / 2.85) * 3.6; R("#6e5226", 0.5 - half, yy, half * 2, 0.15); }
        R("#c49a52", 0.25, -4.75, 0.5, 0.3);
        R("#1c120a", 0, -1, 1, 1.75);
        R("#3a2612", -0.06, -1.06, 1.12, 0.12);
        break;
      }
      case "store": {
        // A granary on stilts, safe from rats and damp, with sacks and a pot by the ladder.
        R(shadow, -2.5, 0.75, 5.5, 0.5);
        for (const dx of [-2, 1.75]) { R(dark, dx - 0.06, -0.6, 0.37, 1.6); R("#5a3b1c", dx, -0.5, 0.25, 1.5); }
        R(dark, -2.35, -3, 4.7, 2.6);
        R("#8a6238", -2.1, -2.75, 4.2, 2.2);
        R("#6e4c2a", -2.1, -1.9, 4.2, 0.15); R("#6e4c2a", -2.1, -1.2, 4.2, 0.15);
        R("#2a1d12", -0.4, -2.4, 0.8, 0.9);
        P(dark, [[-2.9, -2.8], [0, -4.75], [2.9, -2.8]]);
        P("#b08a48", [[-2.5, -3], [0, -4.45], [2.5, -3]]);
        P("#94723a", [[0, -4.45], [2.5, -3], [0, -3]]);
        R("#c9b38a", 2.35, -0.25, 0.75, 0.9); R("#a8925e", 2.35, -0.25, 0.75, 0.2);
        R("#8a4a2a", -3.1, 0, 0.75, 0.75); R("#b0623a", -3.1, 0, 0.75, 0.2);
        for (let k = 0; k < 3; k++) R("#5a3b1c", -0.85 + k * 0.6, -0.4 + k * 0.4, 0.4, 0.12);
        break;
      }
      case "rack": {
        // Two crossed-pole frames with a beam, fish hanging to smoke over a low fire.
        R(shadow, -2.75, 0.75, 6, 0.4);
        for (const dx of [-2.25, 2.25]) {
          g.strokeStyle = dark; g.lineWidth = 0.4;
          g.beginPath(); g.moveTo(x + dx - 0.9, y + 1); g.lineTo(x + dx + 0.6, y - 3.5); g.moveTo(x + dx + 0.9, y + 1); g.lineTo(x + dx - 0.6, y - 3.5); g.stroke();
          g.strokeStyle = "#6b4524"; g.lineWidth = 0.22;
          g.beginPath(); g.moveTo(x + dx - 0.9, y + 1); g.lineTo(x + dx + 0.6, y - 3.5); g.moveTo(x + dx + 0.9, y + 1); g.lineTo(x + dx - 0.6, y - 3.5); g.stroke();
        }
        R(dark, -2.9, -3.1, 6.3, 0.5); R("#8a6a3a", -2.8, -3, 6.1, 0.3);
        for (let i = 0; i < 5; i++) {
          const fx = -1.6 + i * 0.85;
          R("#3a2a18", fx + 0.1, -2.7, 0.08, 0.3);
          R(dark, fx - 0.06, -2.45, 0.42, 1.25);
          R(i % 2 ? "#c98a4a" : "#b8c4c8", fx, -2.4, 0.3, 0.9);
          R(i % 2 ? "#e0a868" : "#dfe8ea", fx, -2.4, 0.12, 0.9);
          R(i % 2 ? "#a06a32" : "#8a9aa0", fx - 0.06, -1.55, 0.42, 0.25);
        }
        R("#8f8a80", -0.75, 0.5, 0.5, 0.35); R("#8f8a80", 0.75, 0.5, 0.5, 0.35);
        R("#3a2a18", -0.3, 0.45, 1, 0.3); R("#ff7a1a", -0.1, 0.25, 0.6, 0.25);
        break;
      }
      case "palisade": {
        // Sharpened stakes along the camp's edge, only on land, with four gates.
        const camp = this.engine.camps.find((c) => c.id === b.camp);
        const r = camp ? Math.max(4, camp.r * 0.85) : 4;
        const cx = (camp ? camp.x : x) + 0.5, cy = (camp ? camp.y : y) + 0.5;
        const N = this.world.N, ter = this.world.terrain;
        const land = (px, py) => { const tx = Math.floor(px), ty = Math.floor(py); if (tx < 0 || ty < 0 || tx >= N || ty >= N) return false; const t = ter[ty * N + tx]; return t !== T.DEEP && t !== T.SHALLOW && t !== T.FRESH; };
        const steps = Math.round((r * 2 * Math.PI) / 0.6);
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          if (Math.abs(Math.sin(2 * a)) < 0.07) continue; // gates at north, east, south and west
          const sx = cx + Math.cos(a) * r - 0.25, sy = cy + Math.sin(a) * r;
          if (!land(sx + 0.25, sy)) continue;
          g.fillStyle = dark; g.fillRect(sx - 0.06, sy - 1.1, 0.62, 1.35);
          g.fillStyle = i % 2 ? "#6b4524" : "#8a6a3a"; g.fillRect(sx, sy - 0.75, 0.5, 0.95);
          g.fillRect(sx + 0.12, sy - 1, 0.25, 0.25);
        }
        break;
      }
      case "watchtower":
        R(shadow, -2, 0.75, 4.5, 0.5);
        R(dark, -1.6, -5.1, 0.5, 6.1); R("#5a3b1c", -1.5, -5, 0.3, 6);
        R(dark, 1.15, -5.1, 0.5, 6.1); R("#5a3b1c", 1.25, -5, 0.3, 6);
        g.strokeStyle = "#4a2e14"; g.lineWidth = 0.2;
        g.beginPath(); g.moveTo(x - 1.3, y - 0.5); g.lineTo(x + 1.3, y - 4.5); g.moveTo(x + 1.3, y - 0.5); g.lineTo(x - 1.3, y - 4.5); g.stroke();
        R(dark, -2.35, -5.65, 4.7, 0.95); R("#8a6a3a", -2.25, -5.55, 4.5, 0.75);
        R("#5a3b1c", -2, -6.5, 0.25, 1); R("#5a3b1c", 1.75, -6.5, 0.25, 1);
        P(dark, [[-2.7, -6.3], [0, -8.2], [2.7, -6.3]]);
        P("#a07a3a", [[-2.3, -6.5], [0, -7.9], [2.3, -6.5]]);
        P("#86642e", [[0, -7.9], [2.3, -6.5], [0, -6.5]]);
        R(colour(b), 0.25, -9, 1, 0.5); R("#5a3b1c", 0.12, -9, 0.15, 1.2);
        break;
      case "totem": {
        // A carved pole on a cairn: two faces, and wings painted in the band's colour.
        const col = colour(b);
        R(shadow, -1.5, 0.75, 3.5, 0.4);
        R("#8f8a80", -1.25, 0.25, 1, 0.6); R("#a8a296", 0.25, 0.25, 1, 0.6); R("#77726a", -0.5, -0.1, 1, 0.5);
        R(dark, -0.62, -6.12, 1.25, 6.4); R("#8a6a3a", -0.5, -6, 1, 6.2); R("#6e5226", 0.25, -6, 0.25, 6.2);
        P(dark, [[-0.6, -5.4], [-2.4, -6.3], [-2.2, -5], [-0.6, -4.8]]);
        P(dark, [[0.6, -5.4], [2.4, -6.3], [2.2, -5], [0.6, -4.8]]);
        P(col, [[-0.5, -5.3], [-2.15, -6], [-2, -5.1], [-0.5, -4.95]]);
        P(col, [[0.5, -5.3], [2.15, -6], [2, -5.1], [0.5, -4.95]]);
        for (const fy of [-4.4, -2.2]) {
          R(col, -0.5, fy - 0.35, 1, 0.25);
          R("#1c120a", -0.35, fy, 0.25, 0.25); R("#1c120a", 0.1, fy, 0.25, 0.25);
          R("#ffd84a", -0.29, fy + 0.06, 0.12, 0.12); R("#ffd84a", 0.16, fy + 0.06, 0.12, 0.12);
          R("#5a3b1c", -0.12, fy + 0.35, 0.25, 0.4);
          R("#1c120a", -0.35, fy + 0.9, 0.7, 0.2);
        }
        break;
      }
      case "garden":
        // The bed is drawn under the crops (drawGardenBed); here, its corner posts.
        for (const [dx, dy] of [[-2.75, -1.75], [3.25, -1.75], [-2.75, 3], [3.25, 3]]) { R(dark, dx - 0.06, dy - 0.81, 0.37, 1.12); R("#8a6a3a", dx, dy - 0.75, 0.25, 1); }
        break;
    }
  }

  // A garden's tilled bed: dark soil in furrows, the size of the patch that grows on it.
  drawGardenBed(g, b) {
    const { x, y } = b;
    g.fillStyle = "rgba(14, 11, 8, 0.6)"; g.fillRect(x - 2.62, y - 2.37, 6, 5.5);
    g.fillStyle = "#5a3b1c"; g.fillRect(x - 2.5, y - 2.25, 5.75, 5.25);
    g.fillStyle = "#3e2812";
    for (let r = 0; r < 5; r++) g.fillRect(x - 2.5, y - 2 + r, 5.75, 0.3);
  }

  nightAmount() {
    const h = this.engine.hourAt(this.engine.tick + this.engine.alpha);
    if (h >= 6 && h < 18) return 0;
    if (h >= 18 && h < 20.5) return (h - 18) / 2.5;
    if (h >= 4.5 && h < 6) return (6 - h) / 1.5;
    return 1;
  }

  draw(time) {
    const c = this.ctx, dpr = this.dpr, z = this.cam.zoom, e = this.engine, a = e.alpha;
    const W = this.canvas.width, H = this.canvas.height;
    if (this.overlayDirty) this.drawOverlay();

    if (this.follow && this.selected && this.selected.alive) {
      const s = this.selected;
      this.cam.x += (s.px + (s.x - s.px) * a - this.cam.x) * 0.2;
      this.cam.y += (s.py + (s.y - s.py) * a - this.cam.y) * 0.2;
    }

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#0b2a4a";
    c.fillRect(0, 0, W, H);
    c.imageSmoothingEnabled = false;
    const k = z * dpr;
    const ox = W / 2 - this.cam.x * k, oy = H / 2 - this.cam.y * k;
    c.setTransform(k, 0, 0, k, ox, oy);
    const N = this.world.N;
    c.drawImage(this.terrain, 0, 0, N, N);
    c.drawImage(this.overlay, 0, 0, N, N);

    // campfires: stones, logs and flames that flicker
    for (const f of this.world.fires) {
      const fx = Math.round(f.x), fy = Math.round(f.y), t = time / 90;
      c.fillStyle = "#8f8a80"; c.fillRect(fx - 1.5, fy + 0.4, 0.5, 0.4); c.fillRect(fx + 1, fy + 0.4, 0.5, 0.4);
      c.fillStyle = "#3a2a18"; c.fillRect(fx - 1.12, fy + 0.25, 2.25, 0.5);
      c.fillStyle = "#6b4524"; c.fillRect(fx - 1, fy + 0.25, 2, 0.25);
      for (let i = 0; i < 5; i++) {
        const h = 0.5 + 0.9 * Math.abs(Math.sin(t * 1.3 + i * 1.7 + fx));
        c.fillStyle = i % 2 ? "#ff9a00" : "#ff6a00";
        c.fillRect(fx - 0.94 + i * 0.375, fy + 0.25 - h, 0.375, h);
      }
      const hy = 0.5 + 0.4 * Math.abs(Math.sin(t * 2 + fy));
      c.fillStyle = "#ffd84a"; c.fillRect(fx - 0.25, fy + 0.25 - hy, 0.5, hy);
    }

    // castaways: a 10×16 sprite over 2.5×4 tiles (art.js), with a shadow at the feet
    for (const s of e.sims) {
      if (!s.alive) continue;
      const x = Math.round((s.px + (s.x - s.px) * a) * 4) / 4, y = Math.round((s.py + (s.y - s.py) * a) * 4) / 4;
      const st = s.turn && s.turn.cur ? s.turn.cur.st.type : null;
      c.fillStyle = "rgba(0, 0, 0, 0.28)";
      c.beginPath(); c.ellipse(x, y + 0.9, st === "sleep" ? 2 : 1.1, 0.4, 0, 0, Math.PI * 2); c.fill();
      if (st === "sleep") {
        c.save();
        c.translate(x, y + 0.4);
        c.rotate(-Math.PI / 2);
        c.drawImage(simSprite(s, "stand", null), -1.25, -2, 2.5, 4);
        c.restore();
        continue;
      }
      const walking = st === "move" || st === "explore";
      const frame = walking ? (((time / 160) | 0) % 2 ? "walk1" : "walk2") : "stand";
      c.drawImage(simSprite(s, frame, heldTool(s)), x - 1.25, y - 3, 2.5, 4);
    }

    // night
    c.setTransform(1, 0, 0, 1, 0, 0);
    const night = this.nightAmount();
    if (night > 0) {
      c.fillStyle = `rgba(8, 14, 48, ${night * 0.6})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = "lighter";
      for (const f of this.world.fires) {
        const [sx, sy] = this.toScreen(f.x, f.y);
        const r = D(14, 4) * z * dpr;
        const grd = c.createRadialGradient(sx * dpr, sy * dpr, 0, sx * dpr, sy * dpr, r);
        grd.addColorStop(0, `rgba(255, 140, 30, ${0.35 * night})`);
        grd.addColorStop(1, "rgba(255, 140, 30, 0)");
        c.fillStyle = grd;
        c.fillRect(sx * dpr - r, sy * dpr - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = "source-over";
    }

    // lines between castaways doing something together, then one tag per castaway
    this.drawLinks(c, a, dpr);
    this.drawTags(c, time, a, z, dpr);
    this.drawMini();
  }

  // Who is doing something with whom: a line between them, coloured by what it is.
  drawLinks(c, a, dpr) {
    const KIND = { attack: "#ff5c8a", driveoff: "#ff5c8a", steal: "#ff5c8a", help: "#7fdc4a", gift: "#7fdc4a", ally: "#7fdc4a", pact: "#7fdc4a",
      talk: "#8fd3ff", lie: "#8fd3ff", trade: "#8fd3ff", approach: "rgba(234, 223, 196, 0.6)" };
    const pos = (s) => this.toScreen(s.px + (s.x - s.px) * a, s.py + (s.y - s.py) * a - 1.5).map((v) => v * dpr);
    c.save();
    c.lineWidth = 1.5 * dpr;
    for (const s of this.engine.sims) {
      const st = s.alive && s.turn && s.turn.cur ? s.turn.cur.st : null;
      if (!st || !KIND[st.type] || st.target == null) continue;
      const o = this.engine.simById(st.target);
      if (!o || !o.alive) continue;
      const [x1, y1] = pos(s), [x2, y2] = pos(o);
      c.strokeStyle = KIND[st.type];
      c.globalAlpha = 0.85;
      c.setLineDash(st.type === "approach" ? [3 * dpr, 3 * dpr] : []);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      // a dot on the one it is aimed at
      c.setLineDash([]);
      c.fillStyle = KIND[st.type];
      c.beginPath(); c.arc(x2, y2, 2 * dpr, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  // One tag per castaway: its name in its own colour, and under it what it says (speech),
  // what the model just picked (amber) or what it is doing (dim). Tags are placed so they
  // don't cover each other; a tag pushed away from its castaway gets a thin line back to it.
  drawTags(c, time, a, z, dpr) {
    const e = this.engine, W = this.canvas.width, now = performance.now();
    const tags = [];
    for (const s of e.sims) {
      if (!s.alive) continue;
      const [sx, sy] = this.toScreen(s.px + (s.x - s.px) * a, s.py + (s.y - s.py) * a - 4);
      const X = sx * dpr, Y = sy * dpr;
      const thinking = s.turn && s.turn.pending;
      const cap = s.caption && now - s.caption.at <= s.caption.ms ? s.caption : null;
      if (s.caption && !cap) s.caption = null;
      let kind = "name", text = null, fade = 1;
      if (s.speech) { kind = "speech"; text = `“${s.speech.text}”`; }
      else if (cap) { kind = cap.model ? "model" : "action"; text = cap.model ? `› ${cap.text}` : cap.text; fade = Math.min(1, (cap.ms - (now - cap.at)) / (cap.model ? 1200 : 700)); }
      const sel = s === this.selected;
      // Zoomed out: only castaways with something to say, and the selected one.
      if (z < 2 || (z < 3 && kind === "name" && !sel)) {
        if (thinking && ((time / 300) | 0) % 2) { c.fillStyle = "#ffb000"; c.fillRect(X - dpr, Y - 2 * dpr, 2 * dpr, 2 * dpr); }
        if (!sel) continue;
      }
      const prio = (sel ? 100 : 0) + { speech: 40, model: 30, action: 10, name: 0 }[kind];
      tags.push({ s, X, Y, kind, text, fade, thinking, sel, prio });
    }
    tags.sort((p, q) => q.prio - p.prio);

    const fs = 9 * dpr, lh = fs + 2 * dpr, pad = 3 * dpr, maxW = CONFIG.captionWidth * dpr;
    const placed = [];
    const hit = (r) => placed.some((p) => r.x < p.x + p.w && r.x + r.w > p.x && r.y < p.y + p.h && r.y + r.h > p.y);
    for (const t of tags) {
      c.font = `bold ${fs}px ui-monospace, Menlo, monospace`;
      const dots = t.thinking ? " " + ".".repeat(((time / 250) | 0) % 4).padEnd(3, " ") : "";
      const head = t.s.name + dots;
      let w = c.measureText(head).width;
      c.font = `${fs}px ui-monospace, Menlo, monospace`;
      const lines = t.text ? wrapText(c, t.text, maxW, t.kind === "speech" ? 3 : 2) : [];
      for (const l of lines) w = Math.max(w, c.measureText(l).width);
      const bw = w + pad * 2, bh = (1 + lines.length) * lh + pad;
      // Try right above the castaway, then higher, then to either side.
      const gap = 3 * dpr;
      const spots = [];
      for (let k = 0; k < 5; k++) for (const dx of [0, -(bw / 2 + 4 * dpr), bw / 2 + 4 * dpr]) spots.push([dx, -k * (bh / 2 + gap)]);
      let r = null;
      for (const [dx, dy] of spots) {
        const cand = { x: Math.max(2, Math.min(W - bw - 2, t.X - bw / 2 + dx)), y: t.Y - bh - gap + dy, w: bw, h: bh };
        if (!hit(cand)) { r = cand; break; }
      }
      // No room: name-only tags and plain actions give way; the rest overlap at the top spot.
      if (!r) {
        if (t.kind === "name" || t.kind === "action") continue;
        r = { x: Math.max(2, Math.min(W - bw - 2, t.X - bw / 2)), y: t.Y - bh - gap, w: bw, h: bh };
      }
      placed.push(r);
      c.save();
      c.globalAlpha = t.fade;
      const col = t.s.colors.body;
      // leader line when the tag is not right above its castaway
      const bx = r.x + r.w / 2, by = r.y + r.h;
      if (Math.abs(bx - t.X) > 2 * dpr || t.Y - by > gap + dpr) {
        c.strokeStyle = col; c.lineWidth = dpr;
        c.beginPath(); c.moveTo(Math.max(r.x, Math.min(r.x + r.w, t.X)), by); c.lineTo(t.X, t.Y - dpr); c.stroke();
      }
      c.fillStyle = t.kind === "speech" ? "rgba(234, 223, 196, 0.95)" : "rgba(16, 14, 11, 0.86)";
      c.fillRect(r.x, r.y, r.w, r.h);
      // a strip in the castaway's colour, and a frame that says what kind of tag it is
      c.fillStyle = col;
      c.fillRect(r.x, r.y, 2 * dpr, r.h);
      c.strokeStyle = t.sel ? "#ffb000" : t.kind === "model" ? "rgba(255, 176, 0, 0.75)" : t.kind === "speech" ? col : "rgba(234, 223, 196, 0.18)";
      c.lineWidth = (t.sel ? 2 : 1) * dpr;
      c.strokeRect(r.x + c.lineWidth / 2, r.y + c.lineWidth / 2, r.w - c.lineWidth, r.h - c.lineWidth);
      c.textAlign = "left";
      c.font = `bold ${fs}px ui-monospace, Menlo, monospace`;
      c.fillStyle = t.kind === "speech" ? "#1a1712" : col;
      c.fillText(head, r.x + pad + dpr, r.y + pad / 2 + fs);
      c.font = `${fs}px ui-monospace, Menlo, monospace`;
      c.fillStyle = t.kind === "speech" ? "#1a1712" : t.kind === "model" ? "#ffb000" : "#c9d8b8";
      lines.forEach((l, i) => c.fillText(l, r.x + pad + dpr, r.y + pad / 2 + fs + (i + 1) * lh));
      c.restore();
      if (t.sel) {
        const rr = Math.max(5, 4 * z) * dpr;
        c.strokeStyle = "#ffb000"; c.lineWidth = dpr;
        c.strokeRect(t.X - rr, t.Y - rr * 0.2, rr * 2, rr * 2);
      }
    }
    c.textAlign = "center";
  }

  drawMini() {
    const m = this.mctx, N = this.world.N, S = this.mini.width;
    const k = S / N;
    m.imageSmoothingEnabled = true;
    m.drawImage(this.terrain, 0, 0, S, S);
    m.drawImage(this.overlay, 0, 0, S, S);
    for (const s of this.engine.sims) {
      if (!s.alive) continue;
      m.fillStyle = s === this.selected ? "#ffb000" : s.colors.body;
      m.fillRect(Math.round(s.x * k) - 1, Math.round(s.y * k) - 1, 3, 3);
    }
    for (const b of this.world.bodies) {
      m.fillStyle = "#fff";
      m.fillRect(Math.round(b.x * k), Math.round(b.y * k), 1, 1);
    }
    const [x0, y0] = this.toWorld(0, 0);
    const [x1, y1] = this.toWorld(this.canvas.clientWidth, this.canvas.clientHeight);
    m.strokeStyle = "#ffb000";
    m.lineWidth = 1;
    m.strokeRect(x0 * k + 0.5, y0 * k + 0.5, (x1 - x0) * k, (y1 - y0) * k);
  }
}

// Splits text into lines no wider than `max` (at most `maxLines`, the last one cut with …).
// A "→" always starts a new line.
function wrapText(c, text, max, maxLines) {
  const out = [];
  for (const part of text.split(/ (?=→)/)) {
    let line = "";
    for (const word of part.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && c.measureText(next).width > max) { out.push(line); line = word; }
      else line = next;
    }
    if (line) out.push(line);
  }
  if (out.length > maxLines) {
    out.length = maxLines;
    out[maxLines - 1] = out[maxLines - 1].replace(/\s*\S*$/, "") + " …";
  }
  return out;
}

export { ZOOMS };
