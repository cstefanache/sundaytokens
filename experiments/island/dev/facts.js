// Facts: the part of a castaway's memory that code can read and act on.
//
// Facts are written by code as things happen (Tor attacked me, Mara gave me fish, my spear
// went missing). Each has a strength from 0 to 1 that fades over the days, unless the day's
// events touch it again or the castaway decides at night to hold on to it. The intent mind
// (intent.js) turns strong facts into things to do: a grudge into confronting someone, a
// debt into repaying it, a promise into keeping it. The diary, lessons and opinions the
// model writes at night stay as text, for speech, Ask and the story.
//
//   grudge(who, why)     Tor attacked me           → confront, or avoid when timid
//   debt(who, why)       Mara gave me fish         → repay
//   promise(who, item)   I said I'd bring Rory wood → keep it; breaking it angers Rory
//   loss(item, who?)     my spear went missing     → demand it back, or replace it
//   bond(who)            we stood together         → the social drive leans toward them
//   belief(about)        no flint anywhere I know  → stops intents that can't work, for a while

import { CONFIG } from "./config.js";
import { addLog } from "./sim.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Share of strength kept per night, when the day didn't touch the fact.
const KEEP = { grudge: 0.75, debt: 0.7, promise: 0.8, loss: 0.6, bond: 0.9, belief: 0.55 };
const MAX_FACTS = 14;
const DROP_BELOW = 0.12;

export function factsOf(sim) {
  if (!sim.facts) sim.facts = [];
  return sim.facts;
}

const same = (f, kind, who, what) => f.kind === kind && (f.who ?? null) === (who ?? null) && (f.what ?? null) === (what ?? null);

// Adds a fact, or makes an existing one stronger. `who` is a sim id, `what` an item or a
// short key ("flint", "seawater"), `why` the words used in reasons ("attacked me").
export function addFact(engine, sim, kind, { who = null, what = null, why = "" } = {}, str = 0.5) {
  if (!sim || !sim.alive) return null;
  const list = factsOf(sim);
  let f = list.find((x) => same(x, kind, who, what));
  if (f) {
    f.str = clamp(Math.max(f.str, str) + str * 0.35, 0, 1);
    if (why) f.why = why;
    f.tick = engine.tick;
  } else {
    f = { kind, who, what, why, str: clamp(str, 0, 1), tick: engine.tick, since: engine.tick };
    list.push(f);
    if (list.length > MAX_FACTS) {
      // Beliefs go first: grudges, debts and promises are what a castaway acts on.
      const keep = (x) => x.str - (x.kind === "belief" ? 0.5 : 0);
      list.sort((a, b) => keep(b) - keep(a));
      list.length = MAX_FACTS;
    }
  }
  return f;
}

export function findFact(sim, kind, who = null, what = null) {
  return factsOf(sim).find((f) => same(f, kind, who, what)) || null;
}

// Facts of a kind about a person (any `what`).
export function factsAbout(sim, kind, who) {
  return factsOf(sim).filter((f) => f.kind === kind && f.who === who);
}

export function dropFact(sim, f) {
  const list = factsOf(sim);
  const i = list.indexOf(f);
  if (i >= 0) list.splice(i, 1);
}

export function weaken(sim, kind, who, by, what) {
  for (const f of factsOf(sim)) {
    if (f.kind !== kind || f.who !== who || (what !== undefined && f.what !== what)) continue;
    f.str -= by;
  }
  sim.facts = factsOf(sim).filter((f) => f.str >= DROP_BELOW);
}

// A belief that something can't be done right now ("no flint anywhere I know").
export function blocked(sim, what) {
  const f = findFact(sim, "belief", null, `lack:${what}`);
  return !!f && f.str >= 0.25;
}

// --- the night ------------------------------------------------------------------------
// Facts the day touched keep their strength; the rest fade. Held facts fade at half speed.
// A promise left too long is broken: the one it was made to takes it badly.
export function fadeFacts(engine, sim, since) {
  const list = factsOf(sim);
  for (const f of list) {
    const touched = f.tick > since;
    if (touched) continue;
    const keep = KEEP[f.kind] ?? 0.7;
    f.str *= f.held ? 1 - (1 - keep) / 2 : keep;
  }
  for (const f of list.filter((x) => x.kind === "promise" && engine.tick - x.since > 2 * CONFIG.dayTicks)) {
    const o = engine.simById(f.who);
    if (o && o.alive) {
      addFact(engine, o, "grudge", { who: sim.id, why: `broke a promise to bring me ${f.what}` }, 0.4);
      addLog(o, engine.tick, `${sim.name} never brought the ${f.what} they promised`, 0.6);
    }
    addLog(sim, engine.tick, `never kept my promise to bring ${o ? o.name : "someone"} ${f.what}`, 0.5);
    f.str = 0;
  }
  sim.facts = list.filter((f) => f.str >= DROP_BELOW);
}

// The facts a castaway could choose to hold on to or let go of tonight: grudges and
// debts about named people, strongest first.
export function nightFacts(engine, sim) {
  return factsOf(sim)
    .filter((f) => (f.kind === "grudge" || f.kind === "bond") && f.who != null && engine.simById(f.who))
    .sort((a, b) => b.str - a.str)
    .slice(0, 3);
}

// The model's one move at night: HOLD <name> keeps a grudge (or a bond) strong and slow to
// fade; FORGIVE <name> lets a grudge go and warms the castaway to that person a little.
export function applyNightMove(engine, sim, move) {
  if (!move) return null;
  const o = engine.sims.find((x) => x.name.toLowerCase() === move.name.toLowerCase() && x !== sim);
  if (!o) return null;
  if (move.verb === "FORGIVE") {
    const g = factsAbout(sim, "grudge", o.id);
    if (!g.length) return null;
    for (const f of g) f.str *= 0.3;
    sim.facts = factsOf(sim).filter((f) => f.str >= DROP_BELOW);
    const r = sim.rel.get(o.id);
    if (r) { r.aff = clamp(r.aff + 15, -100, 100); r.trust = clamp(r.trust + 5, 0, 100); }
    addLog(sim, engine.tick, `decided to forgive ${o.name}`, 0.6);
    return { verb: "FORGIVE", name: o.name };
  }
  const f = factsAbout(sim, "grudge", o.id)[0] || factsAbout(sim, "bond", o.id)[0];
  if (!f) return null;
  f.held = true;
  f.str = clamp(f.str + 0.2, 0, 1);
  addLog(sim, engine.tick, f.kind === "grudge" ? `swore not to forget what ${o.name} did` : `promised myself to stand by ${o.name}`, 0.5);
  return { verb: "HOLD", name: o.name };
}

export function parseNightMove(text) {
  const m = String(text || "").match(/^\s*[-*]?\s*\**\s*(HOLD|FORGIVE)\s*:?\s*([A-Z][a-z]+)/im);
  return m ? { verb: m[1].toUpperCase(), name: m[2] } : null;
}

// The code fallback for the night move: a forgiving, generous castaway lets a weak grudge go;
// a hot-headed one holds a strong one.
export function fallbackNightMove(engine, sim) {
  const g = factsOf(sim).filter((f) => f.kind === "grudge" && f.who != null && engine.simById(f.who)).sort((a, b) => b.str - a.str)[0];
  if (!g) return null;
  const name = engine.simById(g.who).name;
  if (sim.traits.temper >= 7 && g.str >= 0.5) return { verb: "HOLD", name };
  if (sim.traits.generosity >= 6 && sim.traits.temper <= 5 && g.str < 0.6) return { verb: "FORGIVE", name };
  return null;
}

// "Tor attacked me" in words for reasons and the inspector.
export function factWords(engine, sim, f) {
  const o = f.who != null ? engine.simById(f.who) : null;
  const nm = o ? o.name : "someone";
  switch (f.kind) {
    case "grudge": return `${nm} ${f.why || "wronged me"}`;
    case "debt": return `${nm} ${f.why || "did me a good turn"}`;
    case "promise": return `I promised to bring ${nm} ${f.what}`;
    case "loss": return `my ${f.what} went missing${o ? `; I think ${nm} took it` : ""}`;
    case "bond": return `${nm} and I ${f.why || "stand together"}`;
    case "belief": return f.why || String(f.what);
  }
  return f.why || f.kind;
}
