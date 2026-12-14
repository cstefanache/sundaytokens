// The lander: seeded moon terrain with one flat pad, simple rigid-body physics, and the
// score of a flight. Units are metres and seconds; y is height, up is +.

import { INPUTS } from "./net.js";

export const WORLD = {
  W: 400, H: 260,
  g: 10,           // gravity, m/s²
  thrust: 20,      // full-throttle acceleration along the nose
  turnRate: 2,     // rad/s at turn = ±1
  burn: 0.06,      // fuel per second at full throttle (1 = full tank)
  maxT: 40,        // seconds before a flight counts as hovering forever
  legH: 6,         // centre of the ship to the feet
  padW: 50,
  safe: { vy: 8, vx: 5, ang: 0.26 },
  dt: 1 / 60,
};
// A flight's score: time in the air, how close it came to the pad, and (when it touches
// down) how slow and upright, plus a bonus for a real landing. See SCORE.
export const SCORE = { air: 30, near: 40, nearRange: 200, speed: 40, tilt: 20, landed: 50, fuel: 20 };
export const MAX_SCORE = Object.entries(SCORE).reduce((a, [k, v]) => a + (k === "nearRange" ? 0 : v), 0);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A landing course: terrain, pad and where the ship starts. Same seed, same course.
export function makeScenario(seed) {
  const r = rng(seed * 7919 + 13);
  const { W, padW } = WORLD;
  const padX = 50 + r() * (W - 100);
  const padY = 25 + r() * 55;
  // Rough terrain every 20 m, with the pad cut in as a flat segment.
  const pts = [];
  let h = 30 + r() * 60;
  for (let x = 0; x <= W; x += 20) {
    h = Math.max(12, Math.min(120, h + (r() - 0.5) * 40));
    if (Math.abs(x - padX) > padW / 2 + 4) pts.push([x, h]);
  }
  pts.push([padX - padW / 2, padY], [padX + padW / 2, padY]);
  pts.sort((a, b) => a[0] - b[0]);
  let sx;
  do sx = 30 + r() * (W - 60); while (Math.abs(sx - padX) < 60);
  const start = { x: sx, y: 215 + r() * 20, vx: (r() - 0.5) * 16, vy: -r() * 4, ang: (r() - 0.5) * 0.6 };
  return { seed, padX, padY, pts, start };
}

export function groundAt(sc, x) {
  const p = sc.pts;
  if (x <= p[0][0]) return p[0][1];
  for (let k = 1; k < p.length; k++) {
    if (x <= p[k][0]) {
      const [x0, y0] = p[k - 1], [x1, y1] = p[k];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return p[p.length - 1][1];
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Flight {
  constructor(sc) {
    this.sc = sc;
    Object.assign(this, sc.start);
    this.fuel = 1;
    this.t = 0;
    this.steps = 0;
    this.thrust = 0;
    this.turn = 0;
    this.result = null;
    this.path = [[this.x, this.y]];
    this.minD = this.padDist();
    this.trace = [];
  }

  // Distance from the feet to the middle of the pad.
  padDist() {
    return Math.hypot(this.x - this.sc.padX, Math.max(0, this.y - WORLD.legH - this.sc.padY));
  }

  alt() { return this.y - WORLD.legH - groundAt(this.sc, this.x); }

  // What the network sees, each divided by its scale in INPUTS and clamped to -1..1.
  inputs() {
    const raw = [this.sc.padX - this.x, this.alt(), this.vx, this.vy, this.ang, this.fuel];
    return raw.map((v, i) => Math.max(-1, Math.min(1, v / INPUTS[i].scale)));
  }

  step(net) {
    if (this.result) return;
    const W = WORLD, dt = W.dt;
    const inp = this.inputs();
    const out = net.forward(inp);
    this.thrust = this.fuel > 0 ? out[0] : 0;
    this.turn = out[1];
    if (this.steps % 60 === 0) this.trace.push({ t: this.t, inp, thrust: out[0], turn: out[1] });

    this.ang = wrap(this.ang + this.turn * W.turnRate * dt);
    const a = this.thrust * W.thrust;
    this.vx += Math.sin(this.ang) * a * dt;
    this.vy += (Math.cos(this.ang) * a - W.g) * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.fuel = Math.max(0, this.fuel - W.burn * this.thrust * dt);
    this.t += dt;
    this.steps++;
    if (this.steps % 3 === 0) this.path.push([this.x, this.y]);
    this.minD = Math.min(this.minD, this.padDist());

    if (this.alt() <= 0) this.touchdown();
    else if (this.x < 0 || this.x > W.W) this.end("lost", `flew off the ${this.x < 0 ? "left" : "right"} edge`);
    else if (this.y > W.H + 120) this.end("lost", "flew off into space");
    else if (this.t >= W.maxT) this.end("timeout", `still hovering after ${W.maxT} s`);
  }

  touchdown() {
    const { safe, padW } = WORLD;
    this.y = groundAt(this.sc, this.x) + WORLD.legH;
    this.path.push([this.x, this.y]);
    const off = this.x - this.sc.padX;
    const onPad = Math.abs(off) <= padW / 2;
    const why = [];
    if (this.vy < -safe.vy) why.push(`fell too fast (vy ${this.vy.toFixed(1)} m/s, limit ${safe.vy})`);
    if (Math.abs(this.vx) > safe.vx) why.push(`sliding sideways (vx ${this.vx.toFixed(1)} m/s, limit ${safe.vx})`);
    if (Math.abs(this.ang) > safe.ang) why.push(`tilted ${deg(this.ang)}° (limit ${deg(safe.ang)}°)`);
    if (!why.length && onPad) return this.end("landed", "landed on the pad");
    if (!onPad) why.push(`${Math.abs(off).toFixed(0)} m ${off < 0 ? "left" : "right"} of the pad`);
    if (why.length === 1 && !onPad) return this.end("off-pad", `landed softly but ${why[0]}`);
    this.end("crashed", why.join(", "));
  }

  end(outcome, why) {
    this.minD = Math.min(this.minD, this.padDist());
    const S = SCORE;
    const touched = outcome !== "lost" && outcome !== "timeout";
    const speed = Math.hypot(this.vx, this.vy);
    // Points per dimension; speed and tilt only count when the ship touches down.
    const parts = {
      air: S.air * Math.min(1, this.t / WORLD.maxT),
      near: S.near * Math.max(0, 1 - this.minD / S.nearRange),
      speed: touched ? S.speed * Math.max(0, 1 - speed / 40) : 0,
      tilt: touched ? S.tilt * Math.max(0, 1 - Math.abs(this.ang) / 1.2) : 0,
      landed: outcome === "landed" ? S.landed : 0,
      fuel: outcome === "landed" ? S.fuel * this.fuel : 0,
    };
    for (const k in parts) parts[k] = Math.round(parts[k] * 10) / 10;
    const score = Object.values(parts).reduce((a, v) => a + v, 0);
    this.result = {
      outcome, why, score: Math.round(score), parts,
      closest: Math.round(this.minD), endDist: Math.round(this.padDist()),
      off: Math.round(this.x - this.sc.padX), vx: this.vx, vy: this.vy, speed, ang: this.ang,
      fuel: this.fuel, t: this.t,
    };
  }

}

export const deg = (a) => Math.round((a * 180) / Math.PI);
