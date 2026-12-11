// Camps, buildings, stores and pacts: the land a band holds and what it builds on it.
//
// A camp is a marker a band (or a loner) plants. Everything within its radius is theirs:
// the patches inside count as claimed, and outsiders there can be driven off. Finished
// buildings make the camp's land grow. Buildings are shared sites: anyone of the band
// brings materials and labour over several visits. Two bands can make a pact: they share
// land and count as allies in a fight.

import { CONFIG, D } from "./config.js";
import { BUILDINGS, FOOD, RES, TOOLS } from "./data.js";
import { addLog } from "./sim.js";

// --- who owns what ---------------------------------------------------------------------
// A camp, a claim or a building is held by a band (band id) or by one castaway (sim id).
export function holds(sim, h) {
  return !!h && (h.band != null ? sim.band === h.band : h.sim === sim.id);
}

export function pactBetween(engine, a, b) {
  if (a == null || b == null || a === b) return null;
  return (engine.pacts || []).find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a)) || null;
}

// Same band, or bands with a pact.
export function allied(engine, a, b) {
  if (a.band != null && a.band === b.band) return true;
  return !!pactBetween(engine, a.band, b.band);
}

// I hold it, or my band has a pact with the band that does.
export function friendlyTo(engine, sim, h) {
  if (!h) return false;
  if (holds(sim, h)) return true;
  return h.band != null && !!pactBetween(engine, sim.band, h.band);
}

export function holderName(engine, h) {
  if (!h) return "nobody";
  if (h.band != null) {
    const b = engine.bands.find((x) => x.id === h.band);
    if (b) return b.name;
  }
  const s = engine.sims.find((x) => x.id === h.sim);
  return s ? s.name : "someone";
}

export function holders(engine, h) {
  return h ? engine.sims.filter((s) => s.alive && holds(s, h)) : [];
}

// --- camps -----------------------------------------------------------------------------
export function campRadius(engine, camp) {
  let grow = 0;
  for (const b of engine.world.buildings) if (b.camp === camp.id && b.done) grow += BUILDINGS[b.kind].grow;
  return Math.round(Math.min(D(CONFIG.campMaxR), D(CONFIG.campBaseR) + D(grow, 0)));
}

export function campsOf(engine, sim) {
  return engine.camps.filter((c) => holds(sim, c));
}

// The camp whose land this point is on (the nearest centre wins where two overlap).
export function campAt(engine, x, y) {
  let best = null, bd = Infinity;
  for (const c of engine.camps) {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d <= c.r && d < bd) { bd = d; best = c; }
  }
  return best;
}

export function campLabel(engine, camp, sim) {
  if (sim && holds(sim, camp)) return sim.band != null ? "our camp" : "my camp";
  return `${holderName(engine, camp)}'s camp`;
}

// Can a camp go here? Not on anyone's land, and not crowding another camp.
export function canFoundCamp(engine, sim, x, y) {
  if (campAt(engine, x, y)) return false;
  const base = D(CONFIG.campBaseR);
  if (engine.camps.some((c) => Math.hypot(c.x - x, c.y - y) < c.r + base * 0.6)) return false;
  const cap = sim.band != null ? CONFIG.campsPerBand : 1;
  return campsOf(engine, sim).length < cap;
}

export function foundCamp(engine, sim) {
  const t = engine.tick;
  const camp = { id: engine.nextCampId++, band: sim.band, sim: sim.id, x: Math.round(sim.x), y: Math.round(sim.y), founded: t, seen: t, r: D(CONFIG.campBaseR) };
  engine.camps.push(camp);
  // Abandoned buildings on the new land are taken over.
  for (const b of engine.world.buildings) {
    if (b.camp == null && Math.hypot(b.x - camp.x, b.y - camp.y) <= camp.r) {
      b.camp = camp.id; b.band = camp.band; b.sim = camp.sim;
    }
  }
  refreshLand(engine);
  return camp;
}

export function abandonCamp(engine, camp, why) {
  engine.camps = engine.camps.filter((c) => c !== camp);
  for (const b of engine.world.buildings) {
    if (b.camp !== camp.id) continue;
    b.camp = null; b.band = null; b.sim = null;
    if (!b.done) b.ruined = true;
  }
  // Unfinished sites with nothing delivered just disappear.
  engine.world.buildings = engine.world.buildings.filter((b) => !(b.ruined && !Object.keys(b.got).length));
  const who = holderName(engine, camp);
  engine.emit("camp", `${who}${/s$/.test(who) ? "'" : "'s"} camp was abandoned (${why})`, null);
  refreshLand(engine);
}

// Patches on a camp's land are claimed by its holder. Called whenever camps change.
export function refreshLand(engine) {
  for (const c of engine.camps) c.r = campRadius(engine, c);
  for (const p of engine.world.patches) {
    if (p.kind === "water") continue;
    const c = p.camp != null ? engine.camps.find((x) => x.id === p.camp) || campAt(engine, p.ax, p.ay) : campAt(engine, p.ax, p.ay);
    if (!c) { p.claim = null; continue; }
    if (p.claim && p.claim.camp === c.id) { p.claim.band = c.band; p.claim.sim = c.sim; continue; }
    p.claim = { band: c.band, sim: c.sim, camp: c.id, tick: engine.tick };
  }
}

// A band forms or grows: the loner camps of its new members become the band's.
export function campsJoinBand(engine, simIds, band) {
  for (const c of engine.camps) {
    if (c.band == null && simIds.includes(c.sim)) { c.band = band.id; }
  }
  for (const b of engine.world.buildings) if (b.band == null && simIds.includes(b.sim)) b.band = band.id;
  // Too many camps: the band keeps the ones it has built up most (the oldest, on a tie).
  const worth = (c) => engine.world.buildings.reduce((a, b) => a + (b.camp === c.id ? (b.done ? 10 : 1) : 0), 0) - c.founded / 1e6;
  const mine = engine.camps.filter((c) => c.band === band.id).sort((a, b) => worth(a) - worth(b));
  while (mine.length > CONFIG.campsPerBand) abandonCamp(engine, mine.shift(), "the band kept its other camps");
  refreshLand(engine);
}

// A band broke up: its camps go to the one who is left, or are abandoned.
export function campsBandGone(engine, bandId, heir) {
  for (const c of engine.camps.filter((x) => x.band === bandId)) {
    if (heir && campsOf(engine, heir).length === 0) {
      c.band = null; c.sim = heir.id;
      for (const b of engine.world.buildings) if (b.camp === c.id) { b.band = null; b.sim = heir.id; }
    } else abandonCamp(engine, c, "its band broke up");
  }
  engine.pacts = (engine.pacts || []).filter((p) => p.a !== bandId && p.b !== bandId);
  refreshLand(engine);
}

// A camp nobody comes back to lapses.
export function lapseCamps(engine) {
  for (const c of engine.camps.slice()) {
    const owners = holders(engine, c);
    if (!owners.length) abandonCamp(engine, c, "everyone was gone");
    else if (engine.tick - c.seen > CONFIG.campLapseDays * CONFIG.dayTicks) abandonCamp(engine, c, "nobody came back to it");
  }
}

// An outsider (not of the band, nor of a pact) standing on a camp of mine.
export function intruding(engine, sim, o) {
  if (allied(engine, sim, o)) return null;
  const c = campAt(engine, o.x, o.y);
  return c && holds(sim, c) ? c : null;
}

// --- buildings ---------------------------------------------------------------------------
export function buildingsIn(engine, camp) {
  return engine.world.buildings.filter((b) => b.camp === camp.id);
}

export function startSite(engine, sim, camp, kind) {
  const b = { id: engine.nextBuildingId++, kind, x: Math.round(sim.x), y: Math.round(sim.y), camp: camp.id, band: camp.band, sim: camp.sim, by: sim.id, got: {}, work: 0, done: false, tick: engine.tick };
  if (kind === "palisade") { b.x = camp.x; b.y = camp.y; }
  engine.world.buildings.push(b);
  return b;
}

// What a site still lacks, as { item: n }.
export function missing(b) {
  const out = {};
  for (const [k, v] of Object.entries(BUILDINGS[b.kind].needs)) if ((b.got[k] || 0) < v) out[k] = v - (b.got[k] || 0);
  return out;
}
export const missingWords = (m) => Object.entries(m).map(([k, v]) => `${v} ${k}`).join(", ");

export function storeOf(engine, camp) {
  return camp ? engine.world.buildings.find((b) => b.camp === camp.id && b.kind === "store" && b.done) || null : null;
}

// Materials for a site, from my hands and then from the camp's store. `inv` may be a
// planning copy; `dry` only counts.
export function supply(engine, b, inv, dry = false) {
  const camp = engine.camps.find((c) => c.id === b.camp);
  const store = storeOf(engine, camp);
  let brought = 0;
  for (const [k, need] of Object.entries(missing(b))) {
    let left = need;
    for (const src of [inv, store && store.items]) {
      if (!src || !left) continue;
      const n = Math.min(left, src[k] || 0);
      if (!n) continue;
      left -= n; brought += n;
      if (!dry) {
        src[k] -= n; if (!src[k]) delete src[k];
        b.got[k] = (b.got[k] || 0) + n;
      }
    }
  }
  return brought;
}

export const ready = (b) => Object.keys(missing(b)).length === 0;

// Labour on a site. Returns true when the building is finished.
export function work(engine, sim, b, points) {
  supply(engine, b, sim.inv);
  if (!ready(b)) return false;
  b.work += points * (sim.inv.axe ? 1.5 : 1);
  if (b.work < BUILDINGS[b.kind].work) return false;
  finishBuilding(engine, sim, b);
  return true;
}

function finishBuilding(engine, sim, b) {
  const t = engine.tick, def = BUILDINGS[b.kind];
  b.done = true; b.work = def.work; b.doneAt = t;
  if (b.kind === "store") b.items = b.items || {};
  if (b.kind === "garden") {
    const r = Math.max(1, Math.round(D(6)));
    const dots = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if ((dx + dy) % 2 === 0 && dx * dx + dy * dy <= r * r) dots.push([b.x + dx, b.y + dy]);
    const g = RES.garden;
    const p = { kind: "garden", label: g.label, item: g.item, x: b.x, y: b.y, ax: b.x, ay: b.y, r, amount: 2, max: g.max, regen: 0, growth: CONFIG.gardenGrowth, dots: dots.slice(0, 12), camp: b.camp, garden: b.id };
    p.id = engine.world.patches.length;
    engine.world.patches.push(p);
    b.patch = p.id;
  }
  const camp = engine.camps.find((c) => c.id === b.camp);
  const who = camp ? holderName(engine, camp) : sim.name;
  addLog(sim, t, `finished the ${def.label} of ${who}`, 0.9);
  engine.emit("build", `${sim.name} finished a ${def.label} for ${who}`, sim);
  for (const o of holders(engine, b)) {
    if (o.goal.id === "builder") o.needs.purpose = Math.min(100, o.needs.purpose + (b.kind === "shelter" ? 40 : 20));
    if (o !== sim) addLog(o, t, `our ${def.label} is finished`, 0.6);
  }
  refreshLand(engine);
}

// The nearest finished shelter on a camp I hold (or one I built before camps existed).
export function shelterFor(engine, sim) {
  let best = null, bd = Infinity;
  for (const b of engine.world.buildings) {
    if (b.kind !== "shelter" || !b.done) continue;
    if (!(holds(sim, b) || (b.camp == null && b.sim == null && b.by === sim.id))) continue;
    const d = Math.hypot(b.x - sim.x, b.y - sim.y);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

// Inside a camp of mine that has a finished palisade.
export function behindPalisade(engine, sim) {
  const c = campAt(engine, sim.x, sim.y);
  return !!c && holds(sim, c) && engine.world.buildings.some((b) => b.camp === c.id && b.kind === "palisade" && b.done);
}

// A drying rack on a friendly camp nearby: food is smoked there, like by a fire.
export function rackNear(engine, sim, x, y) {
  return engine.world.buildings.some((b) => b.kind === "rack" && b.done && friendlyTo(engine, sim, b) && Math.hypot(b.x - x, b.y - y) < D(10));
}

// --- stores ------------------------------------------------------------------------------
// What goes into the store: everything but tools and water, keeping 2 food to eat on the way.
export function depositable(inv) {
  const out = {};
  let food = 0;
  for (const [k, v] of Object.entries(inv)) {
    if (!v || TOOLS.has(k) || k === "water" || k === "toadstools") continue;
    if (FOOD[k]) {
      const keep = Math.max(0, Math.min(v, 2 - food));
      food += keep;
      if (v - keep > 0) out[k] = v - keep;
    } else out[k] = v;
  }
  return out;
}

export function storeFood(store) {
  if (!store || !store.items) return null;
  return Object.keys(store.items).filter((k) => store.items[k] > 0 && FOOD[k] && k !== "toadstools")
    .sort((a, b) => FOOD[b].hunger - FOOD[a].hunger)[0] || null;
}

export function storeBest(store) {
  if (!store || !store.items) return null;
  const val = (k) => (FOOD[k] ? 2 + FOOD[k].hunger / 10 : k === "flint" ? 6 : 1);
  return Object.keys(store.items).filter((k) => store.items[k] > 0 && k !== "toadstools").sort((a, b) => val(b) - val(a))[0] || null;
}

// --- pacts ---------------------------------------------------------------------------------
export function makePact(engine, a, b) {
  if (pactBetween(engine, a, b)) return;
  engine.pacts.push({ a, b, tick: engine.tick });
  refreshLand(engine);
}

// Violence or theft between two pact bands ends the pact.
export function breakPact(engine, x, y, why) {
  const p = pactBetween(engine, x.band, y.band);
  if (!p) return;
  engine.pacts = engine.pacts.filter((q) => q !== p);
  const an = holderName(engine, { band: p.a }), bn = holderName(engine, { band: p.b });
  engine.emit("band", `The pact between ${an} and ${bn} is broken: ${why}`, x);
  for (const s of engine.sims) if (s.alive && (s.band === p.a || s.band === p.b)) addLog(s, engine.tick, `our pact with ${s.band === p.a ? bn : an} is broken: ${why}`, 0.9);
}
