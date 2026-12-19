// The strip under the flight: the network while it decides. What it senses in plain words on
// the left, the signal running through the weights in the middle, what it does with the
// engine and the turn on the right, and which sense is the main reason for each.

import { WORLD, deg } from "./lander.js";
import { WMAX } from "./net.js";
import { C, fit } from "./render.js";

const FONT = "ui-monospace, Menlo, monospace";

// The six inputs as a person would say them, in the order of INPUTS.
export function senses(f) {
  const dx = f.sc.padX - f.x, alt = f.alt(), tilt = deg(f.ang);
  const side = (v, l, r) => (v < 0 ? l : r);
  return [
    Math.abs(dx) < WORLD.padW / 2 ? "over the pad" : `pad is ${side(dx, "left", "right")}`,
    alt < 25 ? "near ground" : alt < 90 ? "getting low" : "high up",
    Math.abs(f.vx) < 2 ? "no drift" : `drifting ${side(f.vx, "left", "right")}`,
    f.vy < -WORLD.safe.vy ? "falling fast" : f.vy < -1.5 ? "falling slowly" : f.vy > 1.5 ? "rising" : "hovering",
    Math.abs(tilt) < 5 ? "upright" : Math.abs(tilt) > 90 ? "upside down" : `tilted ${side(tilt, "left", "right")}`,
    f.fuel <= 0 ? "no fuel" : `fuel ${Math.max(1, Math.round(f.fuel * 100))}%`,
  ];
}

// How much each input moves each output right now: the output as it is, minus the output with
// that one input put at rest (0; a full tank for fuel). -> { out: [thrust, turn], by: [[dThrust, dTurn], ...] }
const REST = [0, 0, 0, 0, 0, 1];
export function explain(net, x) {
  const probe = Object.create(net); // same weights, its own activations
  probe.acts = net.sizes.map((n) => new Float64Array(n));
  const out = [...probe.forward(x)];
  const by = x.map((_, i) => {
    const y = x.slice();
    y[i] = REST[i];
    const o = probe.forward(y);
    return [out[0] - o[0], out[1] - o[1]];
  });
  return { out, by, acts: (probe.forward(x), probe.acts) };
}

// The input that pushes output k hardest the way it is going (dir: +1 or -1), or -1.
const reason = (by, k, dir) => by.reduce((b, d, i) => (d[k] * dir > (b < 0 ? 0.04 : by[b][k] * dir) ? i : b), -1);

// The words change a few times a second at most, or they can't be read.
let words = null;
function decide(ex, f, now) {
  if (words && words.f === f && now >= words.at && now - words.at < 280) return words;
  const [thrust, turn] = ex.out;
  const e = f.fuel <= 0 ? -1 : reason(ex.by, 0, thrust >= 0.5 ? 1 : -1);
  const t = Math.abs(turn) < 0.08 ? -1 : reason(ex.by, 1, Math.sign(turn));
  return (words = {
    f, at: now, why: [e, t], more: [thrust >= 0.5, true],
    engine: f.fuel <= 0 ? "NO FUEL" : `ENGINE ${Math.round(thrust * 100)}%`,
    turn: Math.abs(turn) < 0.08 ? "NO TURN" : `TURN ${turn < 0 ? "LEFT" : "RIGHT"} ${Math.round(Math.abs(turn) * 100)}%`,
  });
}

// v: { net, flight, hot: names of the weights last edited, flow: seconds, for the moving
// dashes (frozen while paused), would: true when a person is flying }
// Returns the geometry, so hover can find lines and neurons.
export function drawStrip(canvas, v) {
  const dpr = fit(canvas), c = canvas.getContext("2d");
  const { net, flight: f, hot } = v;
  const w = canvas.width / dpr, h = canvas.height / dpr;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const ex = explain(net, f.inputs());
  const say = decide(ex, f, performance.now()), label = senses(f);
  const L = net.sizes.length, narrow = w < 430;
  const padL = narrow ? 98 : 122, padR = narrow ? 128 : 206, top = 20, bottom = 4;

  c.font = `${narrow ? 9 : 10}px ${FONT}`;
  c.textBaseline = "middle";
  c.fillStyle = C.amber;
  c.textAlign = "left";
  c.fillText(narrow ? "SENSES" : "WHAT IT SENSES", 10, 10);
  c.fillText(v.would ? "IT WOULD" : narrow ? "DOES" : "WHAT IT DOES", w - padR + 14, 10);
  c.textAlign = "center";
  c.fillText(narrow ? "NETWORK" : "THE NETWORK", (padL + w - padR) / 2, 10);

  const nodes = net.sizes.map((n, l) => {
    const names = net.names(l);
    return Array.from({ length: n }, (_, k) => ({
      x: padL + (l * (w - padL - padR)) / (L - 1),
      y: top + ((k + 0.5) * (h - top - bottom)) / n, l, k, name: names[k],
    }));
  });
  const edges = [];
  net.layers.forEach((layer, l) => {
    for (let o = 0; o < layer.nOut; o++) for (let i = 0; i < layer.nIn; i++) {
      const a = nodes[l][i], b = nodes[l + 1][o], wt = layer.w[o * layer.nIn + i];
      edges.push({ a, b, w: wt, signal: wt * ex.acts[l][i], name: `${b.name}.${a.name}` });
    }
  });
  const line = (e) => { c.beginPath(); c.moveTo(e.a.x, e.a.y); c.lineTo(e.b.x, e.b.y); c.stroke(); };
  // The wiring, faint: thicker for a bigger weight, amber where the last edit was.
  for (const e of edges) {
    const m = Math.min(1, Math.abs(e.w) / WMAX), on = hot.has(e.name);
    c.strokeStyle = on ? "rgba(255,176,0,0.55)" : `rgba(156,146,123,${0.1 + 0.25 * m})`;
    c.lineWidth = 0.5 + 2 * m + (on ? 2.5 : 0);
    line(e);
  }
  // The signal, weight × what comes in: green pushes the next neuron up, pink down.
  c.setLineDash([7, 4]);
  c.lineDashOffset = -v.flow * 45;
  for (const e of edges) {
    const m = Math.min(1, Math.abs(e.signal) / 0.8);
    if (m < 0.04) continue;
    c.strokeStyle = e.signal > 0 ? `rgba(124,255,107,${0.2 + 0.75 * m})` : `rgba(255,92,138,${0.2 + 0.75 * m})`;
    c.lineWidth = 0.6 + 2.6 * m;
    line(e);
  }
  c.setLineDash([]);

  const r = Math.max(3, Math.min(6, (h - top - bottom) / Math.max(...net.sizes) / 2.6));
  for (const n of nodes.flat()) {
    const raw = ex.acts[n.l][n.k];
    const a = Math.max(-1, Math.min(1, n.l === L - 1 && n.k === 0 ? raw * 2 - 1 : raw));
    n.r = r;
    n.act = raw;
    c.fillStyle = "#14130f";
    c.beginPath(); c.arc(n.x, n.y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = a >= 0 ? `rgba(255,176,0,${0.1 + 0.9 * a})` : `rgba(122,140,255,${0.1 - 0.9 * a})`;
    c.strokeStyle = hot.has(`${n.name}.bias`) ? C.amber : C.dim;
    c.lineWidth = hot.has(`${n.name}.bias`) ? 2 : 1;
    c.fill(); c.stroke();
  }

  // Senses: amber when one is the main reason for what the network is doing.
  c.textAlign = "right";
  c.font = `${narrow ? 10 : 11}px ${FONT}`;
  nodes[0].forEach((n, i) => {
    c.fillStyle = say.why.includes(i) ? C.amber : Math.abs(ex.acts[0][i]) > 0.08 ? C.ink : C.dim;
    c.fillText(label[i], n.x - r - 5, n.y);
  });

  // Actions.
  c.textAlign = "left";
  const [thrust, turn] = ex.out;
  const x = w - padR + 14, tx = x + 18;
  const [eng, trn] = nodes[L - 1];
  const len = f.fuel > 0 ? 3 + thrust * 17 : 0;
  c.fillStyle = C.amber;
  c.beginPath(); c.moveTo(x, eng.y - 9); c.lineTo(x + 10, eng.y - 9); c.lineTo(x + 5, eng.y - 9 + len); c.closePath(); c.fill();
  if (Math.abs(turn) >= 0.08) {
    const s = Math.sign(turn), k = 4 + Math.abs(turn) * 5;
    c.fillStyle = C.green;
    c.beginPath(); c.moveTo(x + 5 + s * k, trn.y); c.lineTo(x + 5 - s * k * 0.6, trn.y - k); c.lineTo(x + 5 - s * k * 0.6, trn.y + k); c.closePath(); c.fill();
  }
  [[eng, say.engine, C.amber], [trn, say.turn, C.green]].forEach(([n, text, color], k) => {
    c.font = `bold ${narrow ? 10 : 12}px ${FONT}`;
    c.fillStyle = color;
    c.fillText(text, tx, n.y - 7);
    if (say.why[k] < 0) return;
    c.font = `${narrow ? 9 : 10}px ${FONT}`;
    c.fillStyle = C.ink;
    // Under half throttle the ship falls, so the reason is what keeps the engine low.
    const lead = narrow ? (say.more[k] ? "" : "↓ ") : say.more[k] ? "because: " : "held back by: ";
    c.fillText(lead + label[say.why[k]], tx, n.y + 8);
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
  return { nodes: nodes.flat(), edges };
}

// The neuron or line under a point, in CSS pixels.
export function hitNet(geo, px, py) {
  let best = null, bd = 6;
  for (const n of geo.nodes) {
    const d = Math.hypot(n.x - px, n.y - py) - n.r;
    if (d < bd) { bd = d; best = { node: n }; }
  }
  if (best) return best;
  bd = 4;
  for (const e of geo.edges) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
    const t = Math.max(0, Math.min(1, ((px - e.a.x) * dx + (py - e.a.y) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot(e.a.x + t * dx - px, e.a.y + t * dy - py);
    if (d < bd) { bd = d; best = { edge: e }; }
  }
  return best;
}
