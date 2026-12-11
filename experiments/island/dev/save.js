// Keeps the island in localStorage so a returning visitor carries on where they left off.
//
// One slot: the island being played. The world's terrain and patch layout come back from
// its seed; what changed since (amounts left, fires, camps, buildings, gardens, bodies,
// bands, pacts) and every
// castaway's state are stored. Plans in progress are not: castaways start a fresh turn.

import { CONFIG } from "./config.js";
import { makeRng } from "./rng.js";
import { setNextSimId } from "./sim.js";
import { BUILDINGS } from "./data.js";
import { refreshLand } from "./camps.js";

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

// `keep.days` = how many days of decisions to store (the engine already holds no more
// than CONFIG.historyDays), `keep.prompts` = how many of the latest keep their prompt.
function snapshot(engine, keep) {
  const from = engine.tick - keep.days * CONFIG.dayTicks;
  const w = engine.world;
  const sims = engine.sims.map((s) => {
    const { turn, ...rest } = s;
    return {
      ...rest,
      status: s.alive ? "idle" : s.status,
      waitingSince: null,
      speech: null,
      caption: null,
      chat: s.chat.filter((c) => !c.pending),
      // Decision history is most of a save (menus, odds, prompts): prompts are kept only on
      // the latest few, and the options left off each menu are not kept.
      decisions: s.decisions.filter((d) => d.tick >= from).map((d, i, a) => ({ ...d, cut: null, prompt: i >= a.length - keep.prompts ? d.prompt : null })),
    };
  });
  return {
    v: VERSION,
    seed: w.seed,
    N: w.N,
    savedAt: Date.now(),
    tick: engine.tick,
    events: engine.events,
    flintFound: engine.flintFound,
    bands: engine.bands,
    story: engine.story.map(({ day, text, by, at }) => ({ day, text, by, at })),
    nextBandId: engine.nextBandId,
    camps: engine.camps,
    pacts: engine.pacts,
    nextCampId: engine.nextCampId,
    nextBuildingId: engine.nextBuildingId,
    nextOfferId: engine.nextOfferId,
    nextSimId: Math.max(0, ...engine.sims.map((s) => s.id)) + 1,
    world: {
      amounts: w.patches.map((p) => p.amount),
      fallow: w.patches.map((p) => p.fallow || 0),
      gardens: w.patches.filter((p) => p.garden != null),
      fires: w.fires,
      buildings: w.buildings,
      bodies: w.bodies,
    },
    sims,
  };
}

// Saves the whole history (CONFIG.historyDays); if the browser's storage is full, tries
// again with fewer days of decisions.
export function writeSave(engine) {
  const D = CONFIG.historyDays;
  for (const keep of [{ days: D, prompts: 3 }, { days: D / 2, prompts: 1 }, { days: D / 8, prompts: 0 }, { days: 0, prompts: 0 }]) {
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
  engine.story = s.story || [];
  engine.nextBandId = s.nextBandId || 1;
  engine.nextOfferId = s.nextOfferId || 1;
  engine.rng = makeRng(`sims:${w.seed}:${s.tick}`);
  // Gardens are patches the island didn't place; they go back at the same ids.
  for (const g of s.world.gardens || []) { if (g.id === w.patches.length) w.patches.push(g); }
  s.world.amounts.forEach((a, i) => { if (w.patches[i]) w.patches[i].amount = a; });
  (s.world.fallow || []).forEach((f, i) => { if (w.patches[i] && f) w.patches[i].fallow = f; });
  w.fires = s.world.fires || [];
  w.bodies = s.world.bodies || [];
  engine.camps = s.camps || [];
  engine.pacts = s.pacts || [];
  engine.nextCampId = s.nextCampId || 1;
  engine.nextBuildingId = s.nextBuildingId || 1;
  w.buildings = s.world.buildings || [];
  // Saves from before camps: shelters stand on their own, still home to whoever built them.
  for (const old of s.world.shelters || []) {
    w.buildings.push({ id: engine.nextBuildingId++, kind: "shelter", x: Math.round(old.x), y: Math.round(old.y), camp: null, band: null, sim: null,
      by: old.owner, got: { ...BUILDINGS.shelter.needs }, work: BUILDINGS.shelter.work, done: true, tick: 0 });
  }
  engine.sims = s.sims.map((x) => ({
    ...x,
    home: undefined,
    turn: null,
    explored: x.explored || new Uint8Array(Math.ceil(w.N / CONFIG.exploreCell) ** 2),
    nextTurnAt: s.tick + 1,
    // Castaways from saves made before paces get one from their id.
    pace: x.pace ?? ((x.id * 7) % (2 * CONFIG.paceRange + 1)) - CONFIG.paceRange,
  }));
  for (const x of engine.sims) delete x.home;
  setNextSimId(s.nextSimId);
  refreshLand(engine);
  return true;
}
