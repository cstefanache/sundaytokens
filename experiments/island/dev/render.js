// Pixel-art canvas: terrain bitmap, resource overlay, sims, night tint, camera and minimap.

import { CONFIG, D } from "./config.js";
import { RES, TERRAIN_COLOR, T } from "./data.js";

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
    this.overlay.width = this.overlay.height = N;
    this.octx = this.overlay.getContext("2d");
    this.resize();
    this.fit();
  }

  buildTerrain() {
    const { N, terrain, height } = this.world;
    const c = document.createElement("canvas");
    c.width = c.height = N;
    const g = c.getContext("2d");
    const img = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const t = terrain[i];
      const [r, gr, b] = TERRAIN_COLOR[t];
      // Flat colours, no per-tile noise: water only darkens smoothly with depth.
      const jitter = t === T.DEEP || t === T.SHALLOW ? Math.round((height[i] - 0.3) * 30) : 0;
      img.data[i * 4] = Math.max(0, Math.min(255, r + jitter));
      img.data[i * 4 + 1] = Math.max(0, Math.min(255, gr + jitter));
      img.data[i * 4 + 2] = Math.max(0, Math.min(255, b + jitter));
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    this.terrain = c;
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

  drawOverlay() {
    const g = this.octx, w = this.world;
    g.clearRect(0, 0, w.N, w.N);
    for (const p of w.patches) {
      if (p.kind === "water") continue;
      const def = RES[p.kind];
      const show = Math.ceil((p.amount / p.max) * p.dots.length);
      g.fillStyle = p.poisonous ? "#c9b6ff" : def.color;
      for (let i = 0; i < show; i++) g.fillRect(p.dots[i][0], p.dots[i][1], 1, 1);
    }
    // Claimed patches carry a small flag in the colour of the claimant (the band's leader).
    for (const p of w.patches) {
      if (!p.claim) continue;
      const band = p.claim.band != null ? this.engine.bands.find((b) => b.id === p.claim.band) : null;
      const owner = this.engine.sims.find((s) => s.id === (band && band.leader != null ? band.leader : p.claim.sim));
      const fx = p.x + p.r + 1, fy = p.y - p.r;
      g.fillStyle = "#3a2a18";
      g.fillRect(fx, fy, 1, 4);
      g.fillStyle = owner ? owner.colors.body : "#ffffff";
      g.fillRect(fx + 1, fy, 2, 2);
    }
    for (const s of w.shelters) {
      g.fillStyle = "#5a3b1c";
      g.fillRect(s.x - 3, s.y - 2, 7, 3);
      g.fillStyle = "#8a6a3a";
      g.fillRect(s.x - 2, s.y - 3, 5, 1);
      g.fillRect(s.x - 1, s.y - 4, 3, 1);
      g.fillStyle = "#1c120a";
      g.fillRect(s.x, s.y - 1, 1, 2);
    }
    for (const b of w.bodies) {
      g.fillStyle = "#d8d2c4";
      g.fillRect(Math.round(b.x) - 1, Math.round(b.y), 3, 1);
      g.fillStyle = "#6b6458";
      g.fillRect(Math.round(b.x), Math.round(b.y) - 2, 1, 2);
    }
    this.overlayDirty = false;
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
    c.drawImage(this.terrain, 0, 0);
    c.drawImage(this.overlay, 0, 0);

    // campfires flicker
    for (const f of this.world.fires) {
      const fl = (time / 120 + f.x) % 3 | 0;
      c.fillStyle = "#ff6a00"; c.fillRect(Math.round(f.x) - 1, Math.round(f.y), 3, 1);
      c.fillStyle = fl ? "#ffd000" : "#ff9a00"; c.fillRect(Math.round(f.x), Math.round(f.y) - 1 - (fl === 2 ? 1 : 0), 1, 1);
    }

    // sims, 2 px wide × 4 px tall: head, two body rows, legs
    for (const s of e.sims) {
      if (!s.alive) continue;
      const x = Math.round(s.px + (s.x - s.px) * a), y = Math.round(s.py + (s.y - s.py) * a);
      const st = s.turn && s.turn.cur ? s.turn.cur.st.type : null;
      if (st === "sleep") {
        c.fillStyle = s.colors.head; c.fillRect(x - 2, y, 1, 1);
        c.fillStyle = s.colors.body; c.fillRect(x - 1, y, 2, 1);
        c.fillStyle = s.colors.legs; c.fillRect(x + 1, y, 1, 1);
        continue;
      }
      c.fillStyle = s.colors.head; c.fillRect(x - 1, y - 3, 2, 1);
      c.fillStyle = s.colors.body; c.fillRect(x - 1, y - 2, 2, 2);
      c.fillStyle = s.colors.legs;
      const walking = st === "move" || st === "explore";
      const phase = walking ? ((time / 160) | 0) % 2 : 2;
      if (phase === 2) c.fillRect(x - 1, y, 2, 1);
      else c.fillRect(x - 1 + phase, y, 1, 1);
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

    // labels and markers in screen space
    c.font = `${10 * dpr}px ui-monospace, Menlo, monospace`;
    c.textAlign = "center";
    for (const s of e.sims) {
      if (!s.alive) continue;
      const [sx, sy] = this.toScreen(s.px + (s.x - s.px) * a + 0, s.py + (s.y - s.py) * a - 3);
      const X = sx * dpr, Y = sy * dpr;
      const thinking = s.turn && s.turn.pending;
      if (z >= 3) {
        c.fillStyle = "rgba(0,0,0,0.6)";
        c.fillText(s.name, X + dpr, Y - 5 * dpr + dpr);
        c.fillStyle = s === this.selected ? "#ffb000" : "#eadfc4";
        c.fillText(s.name, X, Y - 5 * dpr);
        if (thinking) {
          const n = ((time / 250) | 0) % 4;
          c.fillStyle = "#ffb000";
          c.fillText(".".repeat(n), X, Y - 15 * dpr);
        }
      } else if (thinking && ((time / 300) | 0) % 2) {
        c.fillStyle = "#ffb000";
        c.fillRect(X - dpr, Y - 3 * dpr, 2 * dpr, 2 * dpr);
      }
      // Speech bubble: a short line said to someone, shown for a few seconds.
      if (s.speech && z >= 2) {
        let text = s.speech.text;
        if (text.length > 48) text = text.slice(0, 46) + "…";
        const by = Y - (z >= 3 ? 22 : 10) * dpr;
        const tw = c.measureText(text).width;
        const pad = 4 * dpr;
        c.fillStyle = "rgba(234, 223, 196, 0.92)";
        c.fillRect(X - tw / 2 - pad, by - 11 * dpr, tw + pad * 2, 15 * dpr);
        c.fillRect(X - dpr, by + 4 * dpr, 2 * dpr, 3 * dpr);
        c.fillStyle = "#1a1712";
        c.fillText(text, X, by);
      }
      if (s === this.selected) {
        const r = Math.max(5, 4 * z) * dpr;
        c.strokeStyle = "#ffb000";
        c.lineWidth = dpr;
        c.strokeRect(X - r, Y - r * 0.6, r * 2, r * 2);
      }
    }
    this.drawMini();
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

export { ZOOMS };
