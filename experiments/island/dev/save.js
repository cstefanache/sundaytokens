// Keeps the island in localStorage so a returning visitor carries on where they left off.
//
// One slot: the island being played. The world's terrain and patch layout come back from
// its seed; what changed since (amounts left, fires, shelters, bodies, bands) and every
// castaway's state are stored. Plans in progress are not: castaways start a fresh turn.

import { CONFIG } from "./config.js";
import { makeRng } from "./rng.js";
import { setNextSimId } from "./sim.js";

const KEY = "island:save";
const VERSION = 1;

// JSON with Maps, Sets, typed arrays and Infinity.
function replacer(_k, v) {
  if (v instanceof Map) return { $map: [...v.entries()] };
  if (v instanceof Set) return { $set: [...v] };
  if (v instanceof Uint8Array) return { $u8: Array.from(v) };
  if (v === Infinity) return { $inf: 1 };
  return v;
}
function reviver(_k, v) {
  if (v && typeof v === "object") {
    if (v.$map) return new Map(v.$map);
    if (v.$set) return new Set(v.$set);
    if (v.$u8) return Uint8Array.from(v.$u8);
    if (v.$inf) return Infinity;
  }
  return v;
}

export function readSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw, reviver);
    return s && s.v === VERSION ? s : null;
  } catch (err) {
    console.warn("could not read the saved island:", err);
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}

// `keep` = how many decisions per castaway to store, and how many of those keep their prompt.
function snapshot(engine, keep) {
  const w = engine.world;
  const sims = engine.sims.map((s) => {
    const { turn, ...rest } = s;
    return {
      ...rest,
      home: s.home ? w.shelters.indexOf(s.home) : -1,
      status: s.alive ? "idle" : s.status,
      waitingSince: null,
      speech: null,
      chat: s.chat.filter((c) => !c.pending),
      // Decision history is most of a save (menus, odds, prompts), so only the latest is kept.
      decisions: s.decisions.slice(-keep.decisions).map((d, i, a) => ({ ...d, cut: null, prompt: i >= a.length - keep.prompts ? d.prompt : null })),
    };
  });
  return {
    v: VERSION,
    seed: w.seed,
    N: w.N,
    savedAt: Date.now(),
    tick: engine.tick,
    events: engine.events.slice(-200),
    flintFound: engine.flintFound,
    bands: engine.bands,
    nextBandId: engine.nextBandId,
    nextOfferId: engine.nextOfferId,
    nextSimId: Math.max(0, ...engine.sims.map((s) => s.id)) + 1,
    world: {
      amounts: w.patches.map((p) => p.amount),
      fires: w.fires,
      shelters: w.shelters,
      bodies: w.bodies,
    },
    sims,
  };
}

// Saves; if the browser's storage is full, tries again with less decision history.
export function writeSave(engine) {
  for (const keep of [{ decisions: 20, prompts: 3 }, { decisions: 6, prompts: 1 }, { decisions: 0, prompts: 0 }]) {
    try {
      localStorage.setItem(KEY, JSON.stringify(snapshot(engine, keep), replacer));
      return true;
    } catch (err) {
      if (!(err && (err.name === "QuotaExceededError" || err.code === 22))) {
        console.warn("could not save the island:", err);
        return false;
      }
    }
  }
  console.warn("the island is too big to save in this browser's storage");
  return false;
}

// Puts a saved island back into a freshly built engine for the same seed and size.
export function restore(engine, s) {
  const w = engine.world;
  if (s.seed !== w.seed || s.N !== w.N) return false;
  engine.tick = s.tick;
  engine.events = s.events || [];
  engine.flintFound = s.flintFound;
  engine.bands = s.bands || [];
  engine.nextBandId = s.nextBandId || 1;
  engine.nextOfferId = s.nextOfferId || 1;
  engine.rng = makeRng(`sims:${w.seed}:${s.tick}`);
  s.world.amounts.forEach((a, i) => { if (w.patches[i]) w.patches[i].amount = a; });
  w.fires = s.world.fires || [];
  w.shelters = s.world.shelters || [];
  w.bodies = s.world.bodies || [];
  engine.sims = s.sims.map((x) => ({
    ...x,
    home: x.home >= 0 ? w.shelters[x.home] || null : null,
    turn: null,
    explored: x.explored || new Uint8Array(Math.ceil(w.N / CONFIG.exploreCell) ** 2),
    nextTurnAt: s.tick + 1,
  }));
  setNextSimId(s.nextSimId);
  return true;
}
