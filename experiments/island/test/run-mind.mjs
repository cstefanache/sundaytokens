// Headless island runs with the stub decider, for the stability bars in story.md.
//
//   node experiments/island/test/run-mind.mjs [days=10] [sims=10] [seeds=reef-1,reef-2,reef-3]
//
// Prints survival, deaths, follow-through, flip-flops, instant repeats, which drives win,
// and model calls per castaway per day.

const here = new URL(".", import.meta.url).pathname;
const dev = new URL("../dev/", import.meta.url).href;
const [daysArg = "10", simsArg = "10", seedsArg = "reef-1,reef-2,reef-3"] = process.argv.slice(2);
const days = +daysArg, nSims = +simsArg, seeds = seedsArg.split(",");

const { CONFIG } = await import(dev + "config.js");
const { generateWorld } = await import(dev + "world.js");
const { Engine } = await import(dev + "engine.js");

CONFIG.speechModel = false;

// The stub's softmax pick, answered at once (no timers), so a run is just ticks.
class InstantStub {
  constructor() { this.name = "stub"; this.parallel = 2; this.pending = 0; this.calls = 0; this.twoStep = false; this.freeText = false; }
  decide(req) {
    if (req.isText) return Promise.resolve(req.fallback);
    this.calls++;
    if (/^answering/.test(req.what || "")) this.replies = (this.replies || 0) + 1;
    const { options } = req;
    const temp = 0.45;
    const max = Math.max(...options.map((o) => o.score));
    const ex = options.map((o) => Math.exp((o.score - max) / temp));
    const sum = ex.reduce((a, b) => a + b, 0);
    const probs = {};
    options.forEach((o, i) => { probs[o.name] = ex[i] / sum; });
    let r = this.rng(), name = options[options.length - 1].name;
    for (const o of options) { r -= probs[o.name]; if (r <= 0) { name = o.name; break; } }
    return Promise.resolve({ name, probs, ms: 0 });
  }
  text(req) { return Promise.resolve(req.fallback); }
}

const total = { repeats: 0, repeatKinds: {}, alive: 0, sims: 0, deaths: {}, calls: 0, simDays: 0, intents: { done: 0, failed: 0, dropped: 0, open: 0 }, flip: 0, choices: 0, drives: {}, kinds: {}, failWhy: {}, triggers: {}, ticksMs: 0, ticks: 0 };

for (const seed of seeds) {
  let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const world = generateWorld(seed, 128);
  const dec = new InstantStub(); dec.rng = rnd;
  const e = new Engine(world, dec);
  for (let i = 0; i < nSims; i++) e.addCastaway(null, null, true);
  const t0 = performance.now();
  const end = e.tick + days * CONFIG.dayTicks;
  const log = [];
  // Every intent set, ended or kept, in order, whatever the history cap.
  const set = e.setIntent.bind(e), endI = e.endIntent.bind(e);
  e.setIntent = (sim, c, why) => {
    const prev = sim.mind && sim.mind.intent && !sim.mind.intent.over ? sim.mind.intent : null;
    if (prev) { log.push({ ev: "end", outcome: "dropped", kind: prev.kind, turns: prev.turns, why }); }
    log.push({ ev: "set", kind: c.kind, drive: c.drive, why });
    // The same intent again within a few ticks: an intent that ended without doing anything.
    const last = sim._lastSet;
    if (last && last.name === c.name && e.tick - last.tick <= 3) { total.repeats = (total.repeats || 0) + 1; total.repeatKinds[c.name.replace(/-.*/, "")] = (total.repeatKinds[c.name.replace(/-.*/, "")] || 0) + 1; }
    sim._lastSet = { name: c.name, tick: e.tick };
    return set(sim, c, why);
  };
  e.endIntent = (sim, outcome, trigger, why) => { log.push({ ev: "end", outcome, kind: sim.mind.intent.kind, why }); return endI(sim, outcome, trigger, why); };
  while (e.tick < end && e.alive > 0) {
    e.step();
    await null; await null; await null;
  }
  total.ticksMs += performance.now() - t0;
  total.ticks += days * CONFIG.dayTicks;
  total.alive += e.alive;
  total.sims += e.sims.length;
  for (const x of e.sims.filter((x) => !x.alive)) total.deaths[x.diedOf] = (total.deaths[x.diedOf] || 0) + 1;
  const decs = e.sims.flatMap((x) => x.decisions);
  total.calls += dec.calls;
  total.replies = (total.replies || 0) + (dec.replies || 0);
  total.simDays += e.sims.reduce((a, x) => a + ((x.alive ? e.tick : x.diedAt) - x.arrived) / CONFIG.dayTicks, 0);
  for (const l of log) {
    if (l.ev === "end") {
      total.intents[l.outcome]++;
      if (l.outcome === "dropped" && l.turns <= 1) total.flip++;
      if (l.outcome === "failed") { const k = `${l.kind}: ${String(l.why).replace(/[A-Z][a-z]+/g, "X").slice(0, 60)}`; total.failWhy[k] = (total.failWhy[k] || 0) + 1; }
    } else {
      total.choices++;
      total.drives[l.drive] = (total.drives[l.drive] || 0) + 1;
      total.kinds[l.kind] = (total.kinds[l.kind] || 0) + 1;
      const t = String(l.why).replace(/[A-Z][a-z]+/g, "X").replace(/:.*/, "").slice(0, 40);
      total.triggers[t] = (total.triggers[t] || 0) + 1;
    }
  }
  if (process.env.DIAG) for (const x of e.sims.filter((x) => !x.alive)) {
    console.log(`  † ${x.name} (${x.goal.id}) died of ${x.diedOf} day ${e.dayAt(x.diedAt)}; band ${x.band}; places ${[...x.places.values()].map((m) => world.patches[m.id].kind).join(",")}`);
    for (const h of (x.mind ? x.mind.history : []).slice(-8)) console.log(`     ${e.dayAt(h.tick)} ${Math.round(e.hourAt(h.tick))}h ${h.name} [${h.drive}] ← ${h.trigger} → ${h.outcome || "open"} ${h.why || ""}`);
    for (const l of x.log.slice(-6)) console.log(`     · ${l.text}`);
  }
  console.log(`${seed}: ${e.alive}/${e.sims.length} alive after ${days} days, ${dec.calls} decisions, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}

const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : "–");
console.log(`\n${seeds.length} islands × ${nSims} castaways × ${days} days`);
console.log(`survived: ${total.alive}/${total.sims}   deaths: ${JSON.stringify(total.deaths)}`);
console.log(`model calls per castaway-day: ${(total.calls / total.simDays).toFixed(1)} (choices ${((total.calls - (total.replies || 0)) / total.simDays).toFixed(1)}, replies to offers ${((total.replies || 0) / total.simDays).toFixed(1)})`);
{
  const ended = total.intents.done + total.intents.failed + total.intents.dropped;
  console.log(`intents ended: ${ended}  done ${pct(total.intents.done, ended)}  failed ${pct(total.intents.failed, ended)}  dropped ${pct(total.intents.dropped, ended)}`);
  console.log(`instant repeats (same intent again within 3 ticks): ${total.repeats} ${JSON.stringify(total.repeatKinds)}`);
  console.log(`flip-flops (dropped within a turn): ${pct(total.flip, total.choices)} of ${total.choices} new intents`);
  console.log(`drives chosen: ${Object.entries(total.drives).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v, total.choices)}`).join(", ")}`);
  console.log(`kinds: ${Object.entries(total.kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  console.log(`triggers: ${Object.entries(total.triggers).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${v}`).join("; ")}`);
  console.log(`top failures:\n  ${Object.entries(total.failWhy).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${v} × ${k}`).join("\n  ")}`);
}
console.log(`ms per tick: ${(total.ticksMs / total.ticks).toFixed(2)}`);
