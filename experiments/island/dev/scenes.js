// Fixed scenes for the intent mind: one castaway, one moment, one thing changed. Each pair
// asks the decider the same choice twice (a grudge or none, a hot temper or a calm one, a
// debt or none) and reports the probability it gives the option that should move.
//
// In the browser, with a model loaded: island.scenes() (results in the console).
// Headless, with the stub: node experiments/island/test/scenes.mjs

import { CONFIG } from "./config.js";
import { generateWorld } from "./world.js";
import { Engine } from "./engine.js";
import { candidates, buildIntentPrompt, INTENT_SYSTEM } from "./intent.js";
import { addFact } from "./facts.js";
import { rel } from "./social.js";

const TRAITS = { strength: 5, agility: 5, wits: 5, temper: 5, generosity: 5, sociability: 5, courage: 5 };

// A small world with two castaways in sight of each other at mid-morning.
function stage(seed = "scene-1") {
  const world = generateWorld(seed, 128);
  const e = new Engine(world, null);
  e.tick = Math.round(CONFIG.dayTicks * 0.2);
  const a = e.addCastaway(null, null, true);
  const b = e.addCastaway(a.x, a.y, true);
  for (const s of [a, b]) {
    s.traits = { ...TRAITS };
    s.needs = { hunger: 20, thirst: 20, energy: 80, health: 90, warmth: 80, social: 60, purpose: 50 };
    s.goal = { id: "explorer", text: "see every corner of the island" };
    s.inv = {};
  }
  a.name = "Rory"; b.name = "Tor";
  b.x = Math.min(world.N - 2, a.x + 6); b.y = a.y;
  e.perceive(a); e.perceive(b);
  rel(a, b).met = e.tick - 100; rel(b, a).met = e.tick - 100;
  a.seenAt = { [b.id]: { x: b.x, y: b.y, tick: e.tick } };
  return { e, a, b };
}

const SCENES = [
  {
    id: "grudge", what: "a grudge against Tor (vs none): does facing Tor become likely?",
    // Facing Tor, keeping away, or arming against him: anything the grudge brought up.
    target: (c) => (c.who != null && ["confront", "avoid"].includes(c.kind)) || /^arm-/.test(c.name),
    with: ({ e, a, b }) => { addFact(e, a, "grudge", { who: b.id, why: "attacked me" }, 0.8); rel(a, b).aff = -40; },
    without: ({ a, b }) => { rel(a, b).aff = 0; },
  },
  {
    id: "temper", what: "same grudge, quick-tempered and bold (vs calm and timid): come to blows more?",
    target: (c) => /^fight-tor/.test(c.name),
    with: ({ e, a, b }) => { a.traits.temper = 9; a.traits.courage = 8; addFact(e, a, "grudge", { who: b.id, why: "attacked me" }, 0.8); rel(a, b).aff = -40; },
    without: ({ e, a, b }) => { a.traits.temper = 2; a.traits.courage = 4; addFact(e, a, "grudge", { who: b.id, why: "attacked me" }, 0.8); rel(a, b).aff = -40; },
  },
  {
    id: "debt", what: "Tor gave Rory fish (vs nothing): repaying Tor likely?",
    target: (c) => /^repay-tor/.test(c.name),
    with: ({ e, a, b }) => { addFact(e, a, "debt", { who: b.id, why: "gave me fish" }, 0.7); rel(a, b).aff = 20; a.inv.berries = 3; },
    without: ({ a, b }) => { rel(a, b).aff = 20; a.inv.berries = 3; },
  },
  {
    id: "thirst", what: "dying of thirst (vs fine): the body comes first?",
    target: (c) => c.kind === "quench",
    with: ({ a }) => { a.needs.thirst = 80; },
    without: ({ a }) => { a.needs.thirst = 20; },
  },
  {
    id: "lonely", what: "lonely, with a friend about (vs content): seek the friend?",
    target: (c) => /^bond-tor/.test(c.name),
    with: ({ e, a, b }) => { a.needs.social = 15; rel(a, b).aff = 40; addFact(e, a, "bond", { who: b.id, why: "washed ashore together" }, 0.5); },
    without: ({ e, a, b }) => { a.needs.social = 90; rel(a, b).aff = 40; addFact(e, a, "bond", { who: b.id, why: "washed ashore together" }, 0.5); },
  },
];

async function ask(decider, setup) {
  const st = stage();
  st.e.decider = decider;
  setup(st);
  const { list } = candidates(st.e, st.a);
  const prompt = buildIntentPrompt(st.a, st.e, list, null);
  const res = list.length > 1
    ? await decider.decide({ simId: -1, what: "scene", prompt, system: INTENT_SYSTEM, options: list.map((c) => ({ name: c.name, label: `${c.label}. ${c.why}`, cost: 0, score: c.score })) }, true)
    : { name: list[0].name, probs: { [list[0].name]: 1 } };
  return { list, prompt, res };
}

export async function runScenes(decider, { log = console.log } = {}) {
  const out = [];
  for (const sc of SCENES) {
    const a = await ask(decider, sc.with), b = await ask(decider, sc.without);
    const p = (r) => r.list.filter(sc.target).reduce((s, c) => s + (r.res.probs[c.name] || 0), 0);
    const row = { id: sc.id, what: sc.what, with: p(a), without: p(b), options: a.list.map((c) => c.name), withoutOptions: b.list.map((c) => c.name), picked: [a.res.name, b.res.name] };
    row.lift = row.with - row.without;
    out.push(row);
    log(`${sc.id.padEnd(7)} ${(100 * row.with).toFixed(0).padStart(3)}% vs ${(100 * row.without).toFixed(0).padStart(3)}%  ${row.lift > 0.1 ? "✓" : "✗"}  ${sc.what}\n         options: ${row.options.join(", ")} | ${row.withoutOptions.join(", ")}`);
  }
  return out;
}
