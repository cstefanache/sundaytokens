// A castaway: traits, needs, inventory, memory, and how they are put into words.

import { CONFIG } from "./config.js";
import { GOALS, NAMES, SKIN, TRAITS, TRAIT_WORDS, TOOLS, WEIGHTLESS, backstory } from "./data.js";
import { RES } from "./data.js";

// "07:30" for a tick.
export function clock(engine, tick) {
  const h = engine.hourAt(tick);
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

let nextId = 1;
export function setNextSimId(n) { nextId = Math.max(nextId, n); }

export function createSim(rng, x, y, tick, takenNames) {
  const traits = {};
  for (const t of TRAITS) traits[t] = Math.round((rng.range(1, 10) + rng.range(1, 10)) / 2);
  const free = NAMES.filter((n) => !takenNames.has(n));
  const name = free.length ? rng.pick(free) : `${rng.pick(NAMES)} ${nextId}`;
  const hue = rng.int(0, 359);
  return {
    id: nextId++,
    name,
    alive: true,
    x, y, px: x, py: y,
    colors: {
      head: rng.pick(SKIN),
      body: `hsl(${hue} 70% 55%)`,
      legs: `hsl(${(hue + rng.int(120, 240)) % 360} 35% 32%)`,
    },
    traits,
    goal: rng.pick(GOALS),
    backstory: backstory(rng),
    arrived: tick,
    needs: {
      hunger: rng.range(20, 40),   // 0 = full, 100 = starving
      thirst: rng.range(15, 35),   // 0 = quenched, 100 = dying of thirst
      energy: rng.range(55, 80),   // 100 = rested
      health: rng.range(80, 100),
      warmth: 80,
      social: 50,
      purpose: 50,
    },
    inv: {},
    places: new Map(),             // patchId -> { id, seen, amount }
    everSeen: new Set(),           // patch ids ever found, so "found a …" is logged once
    explored: null,                // Uint8Array of 16px cells, set on first perception
    biomesSeen: new Set(),
    log: [],                       // { tick, text, imp }
    decisions: [],
    turn: null,
    turnNo: 0,
    waitingSince: null,
    status: "arriving",
    flags: {},
    rel: new Map(),                // simId -> { aff -100..100, trust 0..100, met }
    band: null,
    mem: { diary: [], lessons: [], opinions: new Map() },  // kept after sleeping
    lastConsolidated: tick,
    said: [],
    speech: null,
    whisper: null,
    chat: [],
    pace: rng.int(-CONFIG.paceRange, CONFIG.paceRange), // added to the pause between turns
    nextTurnAt: tick + rng.int(0, 4),
  };
}

export function computeBudget(sim) {
  const { energy, health } = sim.needs;
  // Modifiers were tuned for a 10-point turn; they scale with the base budget.
  let m = 0;
  if (energy < 20) m -= 3;
  else if (energy < 40) m -= 2;
  else if (energy < 60) m -= 1;
  else if (energy > 85) m += 2;
  else if (energy > 70) m += 1;
  if (health < 30) m -= 3;
  else if (health < 60) m -= 1;
  m += (sim.traits.agility - 5) / 2.5;
  const b = CONFIG.baseBudget + Math.round(m * CONFIG.baseBudget / 10);
  return Math.max(CONFIG.minBudget, Math.min(CONFIG.maxBudget, b));
}

export function capacity(sim) {
  return 6 + Math.floor(sim.traits.strength / 2) + (sim.inv.basket ? 6 : 0);
}
export function carried(inv) {
  let n = 0;
  for (const [k, v] of Object.entries(inv)) if (!TOOLS.has(k) && !WEIGHTLESS.has(k)) n += v;
  return n;
}

export function traitWords(sim) {
  const out = [];
  for (const t of TRAITS) {
    const v = sim.traits[t];
    if (v <= 3) out.push(TRAIT_WORDS[t][0]);
    else if (v >= 7) out.push(TRAIT_WORDS[t][1]);
  }
  return out.length ? out.join(", ") : "ordinary in every way";
}

const band = (v, words) => words[Math.min(words.length - 1, Math.floor(v / (100 / words.length)))];
export function needWords(n) {
  return {
    hunger: band(n.hunger, ["full", "peckish", "hungry", "very hungry", "starving (critical)"]),
    thirst: band(n.thirst, ["not thirsty", "a bit thirsty", "thirsty", "very thirsty", "desperately thirsty (critical)"]),
    energy: band(n.energy, ["exhausted", "tired", "a bit tired", "rested", "full of energy"]),
    health: band(n.health, ["near death", "badly hurt", "hurt", "bruised", "healthy"]),
    warmth: band(n.warmth, ["freezing", "cold", "chilly", "comfortable", "warm"]),
    social: band(n.social, ["very lonely", "lonely", "fine alone", "content", "socially fulfilled"]),
    purpose: band(n.purpose, ["lost and aimless", "restless", "so-so about my goal", "making progress", "fulfilled"]),
  };
}

const KIND_VALUE = { water: 1.2, flint: 1, berries: 0.7, coconuts: 0.6, shellfish: 0.6, fish: 0.6, roots: 0.5, eggs: 0.5, herbs: 0.6, wood: 0.5, fibre: 0.5, stone: 0.4, mushrooms: 0.4, flowers: 0.3, garden: 0.8 };

export function remember(sim, patch, tick, engine) {
  const known = sim.places.get(patch.id);
  // Arriving at a place someone lied about gives the lie away.
  if (known && known.lie && Math.floor(patch.amount) <= 1 && engine.lieDiscovered) engine.lieDiscovered(sim, known.toldBy, patch);
  sim.places.set(patch.id, { id: patch.id, seen: tick, amount: Math.floor(patch.amount) });
  if (!known && !sim.everSeen.has(patch.id)) {
    sim.everSeen.add(patch.id);
    const imp = (KIND_VALUE[patch.kind] || 0.3) * (patch.kind === "flint" ? 0.9 : 0.5);
    // One stream has many access points; only the first one is news.
    const again = patch.kind === "water" && [...sim.everSeen].some((id) => id !== patch.id && engine.world.patches[id].label === patch.label);
    if (!again) addLog(sim, tick, `found ${/s$/.test(patch.label) ? "" : "a "}${patch.label}`, imp);
    if (engine.onFind) engine.onFind(sim, patch);
    if (patch.kind === "flint" && !engine.flintFound) {
      engine.flintFound = true;
      engine.emit("discovery", `${sim.name} found the island's flint`, sim);
    }
  }
  if (sim.places.size > CONFIG.memoryPlaces) {
    let worst = null, ws = Infinity;
    // A kind remembered many times over (a long stream has many spots) is worth less each
    // time, so the water doesn't crowd out every food and material.
    const count = {};
    for (const m of sim.places.values()) { const k = engine.world.patches[m.id].kind; count[k] = (count[k] || 0) + 1; }
    for (const m of sim.places.values()) {
      const p = engine.world.patches[m.id];
      // Places in view right now are the last to go, so a crowded view doesn't thrash.
      const s = (KIND_VALUE[p.kind] || 0.3) - (tick - m.seen) / 400 + (m.seen === tick ? 10 : 0) - 0.45 * Math.max(0, count[p.kind] - 2);
      if (s < ws) { ws = s; worst = m.id; }
    }
    sim.places.delete(worst);
  }
}

export function addLog(sim, tick, text, imp = 0.3, extra = null) {
  sim.log.push(extra ? { tick, text, imp, ...extra } : { tick, text, imp });
  if (sim.log.length > CONFIG.historyCap) sim.log.shift();
}

export function ageWords(ticks) {
  const d = CONFIG.dayTicks;
  if (ticks < 6) return "just now";
  if (ticks < d / 6) return "recently";
  if (ticks < d) return "earlier today";
  if (ticks < 2 * d) return "yesterday";
  return `${Math.floor(ticks / d)} days ago`;
}

export { RES };
