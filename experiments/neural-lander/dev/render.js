// Drawing: the landing scene, the network diagram and the score chart.

import { WORLD, MAX_SCORE, deg, rng } from "./lander.js";
import { WMAX } from "./net.js";

const C = { amber: "#ffb000", green: "#7cff6b", pink: "#ff5c8a", ink: "#eadfc4", dim: "#9c927b", line: "#3a362d" };
export const OUTCOME_COLOR = { landed: C.green, "off-pad": C.amber, crashed: C.pink, lost: "#7a8cff", timeout: C.dim };

export function fit(canvas) {
  const dpr = devicePixelRatio || 1;
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return dpr;
}

const STARS = (() => { const r = rng(42); return Array.from({ length: 90 }, () => [r(), r(), r()]); })();

// The scene. view: { flight, past: [flights of this round], banner, round, index, perRound }
export function drawGame(canvas, v) {
  const dpr = fit(canvas);
  const c = canvas.getContext("2d");
  const cw = canvas.width, ch = canvas.height;
  c.fillStyle = "#07080c";
  c.fillRect(0, 0, cw, ch);
  for (const [x, y, b] of STARS) { c.fillStyle = `rgba(234,223,196,${0.15 + b * 0.4})`; c.fillRect(x * cw, y * ch * 0.8, dpr, dpr); }

  const f = v.flight;
  if (!f) return;
  const sc = f.sc;
  const top = WORLD.H + 15;
  const s = Math.min(cw / WORLD.W, ch / top);
  const ox = (cw - WORLD.W * s) / 2, oy = ch - (ch - top * s) / 2;
  const X = (x) => ox + x * s, Y = (y) => oy - y * s;

  // Ground.
  c.beginPath();
  c.moveTo(X(0), ch);
  for (const [x, y] of sc.pts) c.lineTo(X(x), Y(y));
  c.lineTo(X(WORLD.W), ch);
  c.closePath();
  c.fillStyle = "#1d1b17";
  c.fill();
  c.strokeStyle = C.dim;
  c.lineWidth = dpr;
  c.beginPath();
  sc.pts.forEach(([x, y], k) => (k ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
  c.stroke();
  // Pad.
  const pl = sc.padX - WORLD.padW / 2, pr = sc.padX + WORLD.padW / 2;
  c.strokeStyle = C.amber;
  c.lineWidth = 3 * dpr;
  c.beginPath(); c.moveTo(X(pl), Y(sc.padY)); c.lineTo(X(pr), Y(sc.padY)); c.stroke();
  const blink = (performance.now() / 500) % 2 < 1;
  c.fillStyle = blink ? C.amber : "#5a4310";
  for (const px of [pl, pr]) { c.fillRect(X(px) - 1.5 * dpr, Y(sc.padY + 6), 3 * dpr, 6 * s); }

  // Paths of this round's earlier flights, then this one.
  c.lineWidth = 1.2 * dpr;
  for (const p of v.past) {
    c.strokeStyle = OUTCOME_COLOR[p.result.outcome] + "66";
    path(c, p.path, X, Y);
  }
  c.strokeStyle = "rgba(255,176,0,0.35)";
  path(c, f.path, X, Y);

  drawShip(c, X(f.x), Y(f.y), f.ang, s, f.result ? 0 : f.thrust, f.result ? 0 : f.turn, f.result && f.result.outcome === "crashed", dpr);

  // Readouts.
  c.font = `${11 * dpr}px ui-monospace, Menlo, monospace`;
  c.textBaseline = "top";
  const lx = 10 * dpr; let ly = 8 * dpr; const lh = 15 * dpr;
  c.fillStyle = C.amber;
  c.fillText(v.title || `ROUND ${v.round} · FLIGHT ${v.index}/${v.perRound}`, lx, ly); ly += lh;
  c.fillStyle = C.ink;
  c.fillText(`t ${f.t.toFixed(1).padStart(4)} s   alt ${Math.max(0, f.alt()).toFixed(0).padStart(3)} m`, lx, ly); ly += lh;
  c.fillText(`vx ${sgn(f.vx)}  vy ${sgn(f.vy)}  tilt ${deg(f.ang)}°`, lx, ly); ly += lh;
  ly += 2 * dpr;
  meter(c, lx, ly, "fuel", f.fuel, C.ink, dpr); ly += lh;
  meter(c, lx, ly, "thrust", f.thrust, C.amber, dpr); ly += lh;
  meter(c, lx, ly, "turn", f.turn, C.green, dpr, true);

  if (v.banner) {
    const r = v.banner;
    const title = { landed: "LANDED", "off-pad": "MISSED THE PAD", crashed: "CRASHED", lost: "LOST", timeout: "TIME OUT" }[r.outcome];
    c.font = `${11 * dpr}px ui-monospace, Menlo, monospace`;
    const maxW = Math.min(cw * 0.6, 420 * dpr);
    const lines = wrapText(c, r.why, maxW);
    const bw = Math.max(...lines.map((l) => c.measureText(l).width), 160 * dpr) + 24 * dpr;
    const bh = (30 + lines.length * 15) * dpr;
    const bx = cw / 2 - bw / 2, by = ch * 0.16;
    c.fillStyle = "rgba(12,11,9,0.85)";
    c.fillRect(bx, by, bw, bh);
    c.strokeStyle = OUTCOME_COLOR[r.outcome];
    c.lineWidth = dpr;
    c.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    c.textAlign = "center";
    c.fillStyle = C.ink;
    lines.forEach((l, k) => c.fillText(l, cw / 2, by + (28 + k * 15) * dpr));
    c.font = `bold ${15 * dpr}px ui-monospace, Menlo, monospace`;
    c.fillStyle = OUTCOME_COLOR[r.outcome];
    c.fillText(`${title}  ${r.score}`, cw / 2, by + 7 * dpr);
    c.textAlign = "left";
  }
}

function wrapText(c, text, maxW) {
  const out = [];
  let line = "";
  for (const word of text.split(" ")) {
    const t = line ? `${line} ${word}` : word;
    if (line && c.measureText(t).width > maxW) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

const sgn = (v) => (v >= 0 ? "+" : "") + v.toFixed(1).padStart(4);

function path(c, pts, X, Y) {
  if (pts.length < 2) return;
  c.beginPath();
  c.moveTo(X(pts[0][0]), Y(pts[0][1]));
  for (let k = 1; k < pts.length; k++) c.lineTo(X(pts[k][0]), Y(pts[k][1]));
  c.stroke();
}

function meter(c, x, y, label, v, color, dpr, centered = false) {
  const w = 80 * dpr, h = 6 * dpr, bx = x + 48 * dpr;
  c.fillStyle = C.dim;
  c.fillText(label, x, y - 2 * dpr);
  c.fillStyle = "#2a2720";
  c.fillRect(bx, y, w, h);
  c.fillStyle = color;
  if (centered) {
    const m = bx + w / 2;
    c.fillRect(Math.min(m, m + (v * w) / 2), y, Math.abs((v * w) / 2), h);
    c.fillStyle = C.dim; c.fillRect(m, y - dpr, dpr, h + 2 * dpr);
  } else c.fillRect(bx, y, Math.max(0, Math.min(1, v)) * w, h);
}

function drawShip(c, x, y, ang, s, thrust, turn, wrecked, dpr) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  const u = s; // one metre
  if (thrust > 0.02) {
    const len = (4 + thrust * 14) * u * (0.85 + Math.random() * 0.3);
    c.fillStyle = "rgba(255,176,0,0.85)";
    c.beginPath(); c.moveTo(-2.2 * u, 3 * u); c.lineTo(2.2 * u, 3 * u); c.lineTo(0, 3 * u + len); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,240,200,0.9)";
    c.beginPath(); c.moveTo(-1 * u, 3 * u); c.lineTo(1 * u, 3 * u); c.lineTo(0, 3 * u + len * 0.5); c.closePath(); c.fill();
  }
  if (Math.abs(turn) > 0.15) {
    // Side jets: turning right (clockwise) fires the upper left jet, and the other way round.
    const sd = turn > 0 ? -1 : 1;
    c.fillStyle = `rgba(234,223,196,${Math.min(0.9, Math.abs(turn))})`;
    c.beginPath(); c.arc(sd * 5.5 * u, -4 * u, (1 + Math.abs(turn) * 1.6) * u, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = wrecked ? C.pink : C.ink;
  c.fillStyle = "#0c0b09";
  c.lineWidth = Math.max(1, 1.2 * dpr);
  c.beginPath();
  c.moveTo(-4 * u, 2 * u); c.lineTo(-4.5 * u, -2.5 * u); c.lineTo(-2 * u, -6 * u); c.lineTo(2 * u, -6 * u); c.lineTo(4.5 * u, -2.5 * u); c.lineTo(4 * u, 2 * u); c.closePath();
  c.fill(); c.stroke();
  c.beginPath();
  c.moveTo(-3 * u, 2 * u); c.lineTo(-5.5 * u, 6 * u); c.moveTo(-7 * u, 6 * u); c.lineTo(-4 * u, 6 * u);
  c.moveTo(3 * u, 2 * u); c.lineTo(5.5 * u, 6 * u); c.moveTo(4 * u, 6 * u); c.lineTo(7 * u, 6 * u);
  c.stroke();
  c.fillStyle = wrecked ? C.pink : C.amber;
  c.fillRect(-1 * u, -4.5 * u, 2 * u, 2 * u);
  c.restore();
}

// Network diagram. Returns the geometry so hover can find edges and nodes.
export function drawNet(canvas, net, hot) {
  const dpr = fit(canvas);
  const c = canvas.getContext("2d");
  const cw = canvas.width, ch = canvas.height;
  c.clearRect(0, 0, cw, ch);
  const L = net.sizes.length;
  const padL = 34 * dpr, padR = 46 * dpr, padY = 10 * dpr;
  const colX = (l) => padL + (l * (cw - padL - padR)) / (L - 1);
  const nodes = net.sizes.map((n, l) => Array.from({ length: n }, (_, k) => ({
    x: colX(l), y: padY + ((k + 0.5) * (ch - 2 * padY)) / n, l, k,
  })));
  const edges = [];
  net.layers.forEach((layer, l) => {
    for (let o = 0; o < layer.nOut; o++) for (let i = 0; i < layer.nIn; i++) {
      edges.push({ a: nodes[l][i], b: nodes[l + 1][o], w: layer.w[o * layer.nIn + i], name: `${net.names(l + 1)[o]}.${net.names(l)[i]}` });
    }
  });
  const drawEdge = (e, hotOne) => {
    const m = Math.min(1, Math.abs(e.w) / WMAX);
    c.strokeStyle = hotOne ? C.amber : e.w >= 0 ? `rgba(124,255,107,${0.08 + 0.8 * m})` : `rgba(255,92,138,${0.08 + 0.8 * m})`;
    c.lineWidth = (0.4 + 2.8 * m + (hotOne ? 1 : 0)) * dpr;
    c.beginPath(); c.moveTo(e.a.x, e.a.y); c.lineTo(e.b.x, e.b.y); c.stroke();
  };
  for (const e of edges) if (!hot.has(e.name)) drawEdge(e, false);
  for (const e of edges) if (hot.has(e.name)) drawEdge(e, true);

  const r = Math.max(3, Math.min(7, (ch - 2 * padY) / Math.max(...net.sizes) / 2.6)) * dpr;
  c.font = `${10 * dpr}px ui-monospace, Menlo, monospace`;
  c.textBaseline = "middle";
  nodes.forEach((col, l) => col.forEach((n) => {
    const a = net.acts[l][n.k];
    const v = Math.max(-1, Math.min(1, l === L - 1 && n.k === 0 ? a * 2 - 1 : a));
    c.fillStyle = v >= 0 ? `rgba(255,176,0,${0.15 + 0.85 * v})` : `rgba(122,140,255,${0.15 - 0.85 * v})`;
    c.strokeStyle = [...hot].some((h) => h.startsWith(net.names(l)[n.k] + ".bias")) ? C.amber : C.dim;
    c.lineWidth = dpr;
    c.beginPath(); c.arc(n.x, n.y, r, 0, Math.PI * 2); c.fill(); c.stroke();
    n.name = net.names(l)[n.k];
    n.r = r;
    if (l === 0) { c.fillStyle = C.dim; c.textAlign = "right"; c.fillText(n.name, n.x - r - 3 * dpr, n.y); }
    if (l === L - 1) { c.fillStyle = C.ink; c.textAlign = "left"; c.fillText(n.name, n.x + r + 3 * dpr, n.y); }
  }));
  c.textAlign = "left";
  return { nodes: nodes.flat(), edges, dpr };
}

export function hitNet(geo, px, py) {
  let best = null, bd = 6 * geo.dpr;
  for (const n of geo.nodes) {
    const d = Math.hypot(n.x - px, n.y - py) - n.r;
    if (d < bd) { bd = d; best = { node: n }; }
  }
  if (best) return best;
  bd = 4 * geo.dpr;
  for (const e of geo.edges) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
    const t = Math.max(0, Math.min(1, ((px - e.a.x) * dx + (py - e.a.y) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(e.a.x + t * dx - px, e.a.y + t * dy - py);
    if (d < bd) { bd = d; best = { edge: e }; }
  }
  return best;
}

// Score of every flight (dots by outcome), each round's average (line), and edit marks.
export function drawChart(canvas, scores, rounds, best) {
  const dpr = fit(canvas);
  const c = canvas.getContext("2d");
  const cw = canvas.width, ch = canvas.height;
  c.clearRect(0, 0, cw, ch);
  const padL = 26 * dpr, padB = 4 * dpr, padT = 4 * dpr;
  const n = Math.max(scores.length, 30);
  const first = scores.length ? scores[0].i : 0;
  const X = (i) => padL + ((i - first + 0.5) / n) * (cw - padL - 4 * dpr);
  const Y = (v) => ch - padB - (Math.max(0, v) / MAX_SCORE) * (ch - padB - padT);
  c.font = `${9 * dpr}px ui-monospace, Menlo, monospace`;
  c.textBaseline = "middle";
  for (const v of [0, 50, 100, 150, 200]) {
    c.strokeStyle = C.line; c.lineWidth = dpr;
    c.beginPath(); c.moveTo(padL, Y(v)); c.lineTo(cw, Y(v)); c.stroke();
    c.fillStyle = C.dim; c.fillText(String(v), 2 * dpr, Y(v));
  }
  if (best) {
    c.setLineDash([3 * dpr, 3 * dpr]); c.strokeStyle = C.green + "88";
    c.beginPath(); c.moveTo(padL, Y(best.avg)); c.lineTo(cw, Y(best.avg)); c.stroke(); c.setLineDash([]);
  }
  // Round averages as steps, and a tick where an edit landed.
  c.strokeStyle = C.amber; c.lineWidth = 1.5 * dpr;
  c.beginPath();
  let started = false;
  for (const r of rounds) {
    if (r.to < first) continue;
    const x0 = X(Math.max(first, r.from) - 0.5), x1 = X(r.to + 0.5);
    if (!started) { c.moveTo(x0, Y(r.avg)); started = true; } else c.lineTo(x0, Y(r.avg));
    c.lineTo(x1, Y(r.avg));
  }
  c.stroke();
  for (const r of rounds) {
    if (r.from <= first || !r.edited) continue;
    c.fillStyle = r.reverted ? C.pink : C.amber;
    c.fillRect(X(r.from - 0.5) - dpr / 2, ch - padB - 6 * dpr, dpr, 6 * dpr);
  }
  const rad = Math.max(1.5, Math.min(3, (cw / n) / 3)) * dpr;
  for (const s of scores) {
    c.fillStyle = OUTCOME_COLOR[s.o];
    c.beginPath(); c.arc(X(s.i), Y(s.s), rad, 0, Math.PI * 2); c.fill();
  }
}
