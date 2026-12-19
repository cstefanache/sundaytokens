// The demo coach: an editor with nothing to download, so a visitor sees the network learn
// before deciding on a 500 MB model. It is a script, not an AI: it takes the best move of the
// reward test (probe.js), the same test the language model gets to read, and says in plain
// words what went wrong and what it changed.

import { WORLD } from "./lander.js";
import { topMoves } from "./editor.js";

export const DEMO = { id: "demo", name: "Demo coach", note: "a simple script, not an AI: it tries every change and keeps the best" };

// The first visit starts from this seed: its untrained network never lands, gets its first
// landing in round 2 and lands all five courses in round 4. Start over picks a random one.
export const DEMO_SEED = 30;

// What stopped most flights, in words.
function problem(results) {
  const { safe, padW } = WORLD;
  const touched = results.filter((r) => r.outcome === "crashed" || r.outcome === "off-pad");
  const causes = [
    ["flew away", results.filter((r) => r.outcome === "lost").length],
    ["never came down", results.filter((r) => r.outcome === "timeout").length],
    ["fell too fast", touched.filter((r) => r.vy < -safe.vy).length],
    ["came down tilted", touched.filter((r) => Math.abs(r.ang) > safe.ang).length],
    ["missed the pad", touched.filter((r) => Math.abs(r.off) > padW / 2).length],
    ["slid sideways", touched.filter((r) => Math.abs(r.vx) > safe.vx).length],
  ].sort((a, b) => b[1] - a[1]);
  const [what, n] = causes[0];
  return `${n} of ${results.length} flights ${what}.`;
}

export class DemoEditor {
  constructor() {
    this.id = DEMO.id;
    this.label = DEMO.name;
    this.script = true; // its answer never changes, so asking again is pointless
  }

  async propose(ctx, live) {
    const t = ctx.rewardTest;
    const best = topMoves(t, 1)[0];
    const why = problem(ctx.flights.map((f) => f.result));
    live.state = "writing";
    if (!best) {
      const note = `${why} None of the ${t.tried} changes I tried helps on these courses.`;
      live.text = note;
      return { raw: "", note, edits: [] };
    }
    const edits = (best.edits || [best]).map((e) => ({ ref: ctx.net.find(e.name), name: e.name, to: e.to, pick: 1 }));
    const note = `${why} I tried ${t.tried} changes and kept the best: average score ${t.base.toFixed(0)} → ${best.avg.toFixed(0)}.`;
    live.text = note;
    return { raw: "", note, edits };
  }
}
