// The intent mind (?mind=intent): the model chooses what a castaway wants, code works out how.
//
// At a trigger (an intent done or failed, an interrupt, something new, dawn, nightfall, or
// every few turns) code offers one candidate per drive (body, life goal, social, unfinished
// business, safety) plus "keep going" on the current intent, each with a one-line reason
// built from needs, traits and facts (facts.js). The model picks one name. Between triggers
// there is no model call: each turn, the intent's small fixed plan turns the budget into
// steps, reusing the actions of actions.js.

import { CONFIG, D } from "./config.js";
import { FOOD, RECIPES, BUILDINGS, itemName } from "./data.js";
import { buildMenu, applyOption, opt, slug, siteWant, isExplored, patchLabel, newPlanCtx } from "./actions.js";
import { dijkstra, pathTo, truncatePath } from "./path.js";
import { dirName, isPassable } from "./world.js";
import { needWords, traitWords, capacity, carried, clock } from "./sim.js";
import { rel, bandOf, bandMembers, sameBand, contested, tradeDeal, ownsClaim, power } from "./social.js";
import { campsOf, campAt, buildingsIn, missing, storeOf, storeFood, campLabel, holds, intruding, friendlyTo, depositable } from "./camps.js";
import { factsOf, factWords, blocked, findFact } from "./facts.js";

const u = (v) => Math.max(0, Math.min(100, v)) / 100;
const DONE = { done: true };
const stuck = (why) => ({ blocked: true, why });

export const REPLY_SYSTEM = `You are the inner voice of one castaway on a small island. Someone has just asked them something, and you choose how they answer.
- Be the person described: their traits, what they owe, who they like and the wrongs they remember.
Answer with the name of one option, exactly as written before the colon.`;

export const INTENT_SYSTEM = `You are the inner voice of one castaway on a small island. You choose what they want to do next; how to do it is worked out for them over the next hours.
- A need marked urgent comes first: a castaway who doesn't drink or eat dies.
- Otherwise, be the person described: their traits, their life goal, the people they like and the wrongs they remember.
- Finishing what you started is usually wise, but you may change your mind.
Answer with the name of one option, exactly as written before the colon.`;

export function mindOf(sim) {
  if (!sim.mind) sim.mind = { intent: null, trigger: null, turnsSince: 0, lastChoice: null, choiceDay: null, nightDay: null, urgent: {}, history: [] };
  return sim.mind;
}

// --- small helpers -----------------------------------------------------------------------
const dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);
const patchOf = (engine, o) => (o.step && o.step.patch != null ? engine.world.patches[o.step.patch] : null);
const byCost = (a, b) => a.cost - b.cost;
const night = (engine, tick) => engine.isNightAt(tick);

// Remembered patches, nearest first, as { p, m, d }.
function known(engine, sim, x, y, pred) {
  const out = [];
  for (const m of sim.places.values()) {
    const p = engine.world.patches[m.id];
    if (pred(p, m)) out.push({ p, m, d: Math.hypot(p.ax - x, p.ay - y) });
  }
  return out.sort((a, b) => a.d - b.d);
}
const goodFood = (sim, p) => FOOD[p.item] && p.item !== "toadstools" && !(p.poisonous && (sim.traits.wits >= 6 || blocked(sim, "toadstools") || findFact(sim, "belief", null, "toadstools")));
const fineLand = (engine, sim, p) => !p.claim || ownsClaim(sim, p) || friendlyTo(engine, sim, p.claim);

// A walk to any spot, as a menu option: the whole way, or as far as the points go.
export function gotoOption(engine, sim, ctx, x, y, label, name = "go-there") {
  const field = dijkstra(engine.world, ctx.x, ctx.y, CONFIG.maxTripPoints * CONFIG.pxPerPoint);
  const path = pathTo(field, x, y);
  if (!path || path.cost <= 0) return null;
  if (path.cost <= ctx.left) return opt("move", name, label, path.cost, 0, { path: path.points }, (c) => { c.x = x; c.y = y; });
  if (ctx.left < 2) return null;
  const part = truncatePath(path, ctx.left);
  if (!part || part.cost < 1) return null;
  const [ex, ey] = part.end;
  return opt("move", name, `${label} (part of the way)`, part.cost, 0, { path: part.points }, (c) => { c.x = ex; c.y = ey; });
}

// Where I last saw someone: right now if they're in view, else my memory of it.
function whereIs(engine, sim, ctx, o) {
  if (Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.viewRadius || Math.hypot(o.x - sim.x, o.y - sim.y) <= CONFIG.viewRadius) return { x: o.x, y: o.y, now: true };
  const s = sim.seenAt && sim.seenAt[o.id];
  if (s && engine.tick - s.tick < CONFIG.dayTicks) return { x: s.x, y: s.y, now: false };
  return null;
}

// Walk over to someone (or where I last saw them). Returns an option, DONE-like null, or stuck.
function reach(engine, sim, ctx, M, it, o) {
  const ap = M.find((x) => x.type === "approach" && x.step.target === o.id);
  if (ap) return ap;
  const at = whereIs(engine, sim, ctx, o);
  if (!at) return stuck(`I don't know where ${o.name} is`);
  if (Math.hypot(at.x - ctx.x, at.y - ctx.y) <= CONFIG.talkRange) {
    if (at.now) return null;   // already beside them
    return stuck(`${o.name} wasn't where I last saw them`);
  }
  return gotoOption(engine, sim, ctx, at.x, at.y, `walk to where ${o.name} was`, `go-to-${o.name.toLowerCase()}`) || stuck(`I couldn't reach ${o.name}`);
}

// Get some of an item: gather it here, or walk to the nearest place I know that has it.
function fetch(engine, sim, ctx, M, item) {
  const here = M.filter((o) => o.type === "gather" && patchOf(engine, o) && patchOf(engine, o).item === item)
    .sort((a, b) => b.score - a.score)[0];
  if (here) return here;
  const moves = M.filter((o) => o.type === "move" && patchOf(engine, o) && patchOf(engine, o).item === item && fineLand(engine, sim, patchOf(engine, o)))
    .filter((o) => { const m = sim.places.get(o.step.patch); return m && m.amount > 0; })
    .sort(byCost);
  return moves[0] || null;
}

// Some food, or flowers, to give away.
function fetchGift(engine, sim, ctx, M) {
  const food = M.filter((o) => o.type === "gather" && patchOf(engine, o) && (goodFood(sim, patchOf(engine, o)) || patchOf(engine, o).item === "flowers"))
    .sort((a, b) => b.score - a.score)[0];
  if (food) return food;
  return M.filter((o) => o.type === "move" && patchOf(engine, o) && (goodFood(sim, patchOf(engine, o)) || patchOf(engine, o).item === "flowers") && fineLand(engine, sim, patchOf(engine, o)))
    .sort(byCost)[0] || null;
}
const giftable = (inv) => Object.keys(inv).find((k) => inv[k] > 0 && (k === "flowers" || (FOOD[k] && k !== "toadstools"))) || null;

// A social step the menu doesn't offer: asking for something, demanding it back, asking for help.
function askOption(type, o, label, step) {
  return opt(type, `${type}-${o.name.toLowerCase()}`, label, type === "helpme" ? 2 : 1, 0, { target: o.id, ...step });
}
function giveOption(o, item) {
  return opt("gift", `give-${o.name.toLowerCase()}`, `give ${o.name} 1 ${item}`, 1, 0, { target: o.id, item }, (c) => { c.inv[item]--; });
}
const nearNow = (sim, ctx, o) => Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.talkRange && Math.hypot(o.x - sim.x, o.y - sim.y) <= CONFIG.viewRadius + CONFIG.talkRange;

function siteOf(engine, it) {
  return it.building != null ? engine.world.buildings.find((b) => b.id === it.building) || null : null;
}

// --- the catalogue ------------------------------------------------------------------------
// Each kind: done(engine, sim, it) → true | "why it failed" | false, checked at the start of
// a turn on the real state; step(engine, sim, ctx, it, M, pl) → the next option, DONE, or
// stuck(why), on the projected state while a turn is planned. `pl.did` lists the options
// already planned this turn.
const didType = (pl, type, target) => pl.did.some((o) => o.type === type && (target == null || o.step.target === target));
const personGone = (engine, it) => { const o = engine.simById(it.who); return !o || !o.alive ? "they are gone" : null; };

export const KINDS = {
  quench: {
    drive: "body", maxTurns: 6,
    done: (e, s) => s.needs.thirst <= 15,
    step(e, sim, ctx, it, M) {
      if (ctx.needs.thirst <= 15) return DONE;
      const here = M.find((o) => o.type === "drink") || M.find((o) => o.type === "sip");
      if (here) return here;
      const moves = M.filter((o) => o.type === "move" && patchOf(e, o) && patchOf(e, o).kind === "water").sort(byCost);
      const target = moves.find((o) => o.step.patch === it.patch) || moves[0];
      if (target) return target;
      const ex = M.filter((o) => o.type === "explore").sort((a, b) => b.score - a.score)[0];
      if (ex) return ex;
      if (ctx.needs.thirst >= 85) { const sea = M.find((o) => o.type === "drinkSea"); if (sea) return sea; }
      return stuck("I couldn't find fresh water");
    },
  },
  feed: {
    drive: "body", maxTurns: 6,
    done: (e, s) => s.needs.hunger <= 15,
    step(e, sim, ctx, it, M) {
      if (ctx.needs.hunger <= 15) return DONE;
      const eat = M.filter((o) => (o.type === "eat" && o.step.item !== "toadstools") || o.type === "storeEat" ||
        (o.type === "forage" && goodFood(sim, patchOf(e, o)))).sort((a, b) => b.score - a.score)[0];
      if (eat) return eat;
      const moves = M.filter((o) => o.type === "move" && ((patchOf(e, o) && goodFood(sim, patchOf(e, o)) && sim.places.get(o.step.patch)?.amount > 0) || /to eat from the store/.test(o.label)))
        .sort((a, b) => b.score - a.score);
      const target = moves.find((o) => o.step.patch === it.patch) || moves[0];
      if (target) return target;
      const ex = M.filter((o) => o.type === "explore").sort((a, b) => b.score - a.score)[0];
      return ex || stuck("I couldn't find anything to eat");
    },
  },
  sleep: {
    drive: "body", maxTurns: 3,
    done: (e, s) => s.needs.energy >= 85 && !e.night,
    step(e, sim, ctx, it, M, pl) {
      if (ctx.needs.energy >= 90 && !night(e, ctx.tickAt)) return DONE;
      const sl = M.find((o) => o.type === "sleep");
      if (sl) {
        const home = M.find((o) => o.name === "go-home");
        if (home && !sl.step.atHome && night(e, ctx.tickAt) && !didType(pl, "move")) return home;
        return sl;
      }
      return M.find((o) => o.type === "rest") || DONE;
    },
  },
  build: {
    drive: "goal", maxTurns: 10,
    done(e, sim, it) {
      const b = siteOf(e, it);
      if (it.building != null) return !b ? "the site was gone" : b.done ? true : b.ruined ? "the site was ruined" : false;
      const camp = e.camps.find((c) => c.id === it.camp);
      if (!camp || !holds(sim, camp)) return "the camp was no longer ours";
      return false;
    },
    step(e, sim, ctx, it, M, pl) {
      const camp = e.camps.find((c) => c.id === it.camp);
      if (!camp) return stuck("the camp was gone");
      let b = siteOf(e, it);
      if (!b) {
        // Not started yet: mark out the site, from inside the camp.
        const open = buildingsIn(e, camp).find((x) => !x.done && !x.ruined);
        if (open) { it.building = open.id; it.kind2 = open.kind; b = open; }
        else {
          if (didType(pl, "site")) return DONE;
          const site = M.find((o) => o.type === "site" && o.step.kind === it.what);
          if (site) { site.stop = true; return site; }
          const go = M.filter((o) => o.type === "move" && o.step.camp === camp.id).sort(byCost)[0];
          if (go) return go;
          return gotoOption(e, sim, ctx, camp.x, camp.y, `walk back to ${campLabel(e, camp, sim)}`, "go-camp") || stuck(`I couldn't start the ${BUILDINGS[it.what].label}`);
        }
      }
      if (b.done) return DONE;
      const work = M.find((o) => o.type === "build" && o.step.building === b.id);
      if (work) return work;
      const store = storeOf(e, camp);
      const lacks = missing(b);
      const carrying = Object.keys(lacks).some((k) => (ctx.inv[k] || 0) > 0);
      const after = {};
      for (const [k, v] of Object.entries(lacks)) {
        const left = v - (ctx.inv[k] || 0) - ((store && store.items[k]) || 0);
        if (left > 0) after[k] = left;
      }
      const full = carried(ctx.inv) >= capacity(sim);
      if (carrying && (full || !Object.keys(after).length || Object.keys(after).every((k) => !fetch(e, sim, ctx, M, k)))) {
        return M.filter((o) => o.type === "move" && o.step.camp === camp.id).sort(byCost)[0] ||
          gotoOption(e, sim, ctx, b.x, b.y, `walk to the ${BUILDINGS[b.kind].label} site`, "go-site") || stuck("I couldn't reach the site");
      }
      if (!Object.keys(after).length) {
        return gotoOption(e, sim, ctx, b.x, b.y, `walk to the ${BUILDINGS[b.kind].label} site`, "go-site") || stuck("I couldn't reach the site");
      }
      for (const k of Object.keys(after).sort((a, b) => after[b] - after[a])) {
        const f = fetch(e, sim, ctx, M, k);
        if (f) return f;
      }
      return stuck(`the ${BUILDINGS[b.kind].label} needs ${Object.keys(after).join(" and ")}, and I know of none`);
    },
    progress(e, sim, it) {
      const b = siteOf(e, it);
      if (!b) return "not started";
      const lacks = Object.keys(missing(b));
      return lacks.length ? `needs ${lacks.join(", ")}` : `${Math.floor(b.work)}/${BUILDINGS[b.kind].work} work done`;
    },
  },
  craft: {
    drive: "goal", maxTurns: 6,
    done(e, sim, it) {
      const r = RECIPES[it.what];
      if (r.tool) return !!sim.inv[it.what];
      return e.world.fires.some((f) => f.owner === sim.id && f.ticks > 150);
    },
    step(e, sim, ctx, it, M, pl) {
      const r = RECIPES[it.what];
      if (didType(pl, "craft")) return DONE;
      if (r.tool && ctx.inv[it.what]) return DONE;
      const make = M.find((o) => o.type === "craft" && o.step.recipe === it.what);
      if (make) return make;
      const need = { ...r.needs };
      if (r.requires) need[r.requires] = 1;
      for (const [k, v] of Object.entries(need)) {
        if ((ctx.inv[k] || 0) >= v) continue;
        const f = fetch(e, sim, ctx, M, k);
        if (f) return f;
        return stuck(`a ${r.label} needs ${k}, and I know of none`);
      }
      return stuck(`I couldn't make the ${r.label} here`);
    },
  },
  gather: {
    drive: "goal", maxTurns: 8,
    done: (e, sim, it) => (sim.inv[it.what] || 0) >= it.count,
    step(e, sim, ctx, it, M, pl) {
      if ((ctx.inv[it.what] || 0) >= it.count) return DONE;
      if (carried(ctx.inv) >= capacity(sim)) {
        // Hands full: into our store with it, then carry on; with no store, that's all I can hold.
        if (didType(pl, "deposit")) return DONE;
        const dep = M.find((o) => o.type === "deposit");
        if (dep) return dep;
        const store = campsOf(e, sim).map((c) => storeOf(e, c)).find(Boolean);
        if (store) return gotoOption(e, sim, ctx, store.x, store.y, "walk back to our store", "go-store") || DONE;
        return DONE;
      }
      return fetch(e, sim, ctx, M, it.what) || stuck(`I know of no ${it.what} left`);
    },
  },
  stock: {
    drive: "safety", maxTurns: 6,
    done(e, sim, it) {
      const store = storeOf(e, e.camps.find((c) => c.id === it.camp));
      if (!store) return "the store was gone";
      return foodIn(store) >= 10;
    },
    step(e, sim, ctx, it, M, pl) {
      const camp = e.camps.find((c) => c.id === it.camp);
      const store = storeOf(e, camp);
      if (!store) return stuck("we have no store");
      if (didType(pl, "deposit")) return DONE;
      const dep = M.find((o) => o.type === "deposit");
      const load = Object.values(depositable(ctx.inv)).reduce((a, v) => a + v, 0);
      if (dep && load >= 2) return dep;
      if (load >= 5 || carried(ctx.inv) >= capacity(sim) - 1) {
        return gotoOption(e, sim, ctx, store.x, store.y, "walk back to our store", "go-store") || stuck("I couldn't reach the store");
      }
      const here = M.filter((o) => o.type === "gather" && goodFood(sim, patchOf(e, o)) && fineLand(e, sim, patchOf(e, o))).sort((a, b) => b.score - a.score)[0];
      if (here) return here;
      const go = M.filter((o) => o.type === "move" && patchOf(e, o) && goodFood(sim, patchOf(e, o)) && fineLand(e, sim, patchOf(e, o)) && sim.places.get(o.step.patch)?.amount > 1).sort(byCost)[0];
      if (go) return go;
      if (load >= 2) return gotoOption(e, sim, ctx, store.x, store.y, "walk back to our store", "go-store") || stuck("I couldn't reach the store");
      return stuck("I know of no food to bring in");
    },
  },
  explore: {
    drive: "goal", maxTurns: 2,
    done: (e, sim, it) => it.turns >= 2,
    step(e, sim, ctx, it, M, pl) {
      if (pl.did.filter((o) => o.type === "explore").length >= 4) return DONE;
      const ex = M.filter((o) => o.type === "explore");
      return ex.find((o) => o.name === `explore-${it.what}`) || ex.sort((a, b) => b.score - a.score)[0] || stuck("there was nowhere new to go");
    },
  },
  settle: {
    drive: "goal", maxTurns: 4,
    done: (e, sim) => campsOf(e, sim).length > 0,
    step(e, sim, ctx, it, M, pl) {
      if (didType(pl, "camp")) return DONE;
      const c = M.find((o) => o.type === "camp");
      if (c) return c;
      // Somewhere with food and no owner, nearest first.
      const spot = known(e, sim, ctx.x, ctx.y, (p, m) => goodFood(sim, p) && !p.claim && m.amount > 0 && !campAt(e, p.ax, p.ay))
        .find((x) => x.d > 3);
      if (!spot) return stuck("I know of no free land with food");
      return M.find((o) => o.type === "move" && o.step.patch === spot.p.id) || stuck("I couldn't reach free land");
    },
  },
  bond: {
    drive: "social", maxTurns: 4,
    done(e, sim, it) {
      const r = rel(sim, it.who);
      return personGone(e, it) || (r.lastTalk ?? -1) >= it.since || (r.lastGift ?? -1) >= it.since;
    },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (!o || !o.alive) return stuck("they were gone");
      if (didType(pl, "talk", o.id)) {
        const item = giftable(ctx.inv);
        if (item && !didType(pl, "gift", o.id) && (o.needs.hunger > 50 || item === "flowers")) return giveOption(o, item);
        return DONE;
      }
      const talk = M.find((x) => x.type === "talk" && x.step.target === o.id);
      if (talk) return talk;
      const r = reach(e, sim, ctx, M, it, o);
      if (r) return r;
      // Beside them, but too soon to talk again: a gift will do, or just being there.
      const item = giftable(ctx.inv);
      if (item && !didType(pl, "gift", o.id)) return giveOption(o, item);
      return DONE;
    },
  },
  recruit: {
    drive: "social", maxTurns: 4,
    done(e, sim, it) { return personGone(e, it) || ((rel(sim, it.who).lastOffer ?? -1) >= it.since) || (sim.band != null && sim.band === e.simById(it.who)?.band); },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, "ally", o.id)) return DONE;
      const ask = M.find((x) => x.type === "ally" && x.step.target === o.id);
      if (ask) return ask;
      const r = reach(e, sim, ctx, M, it, o);
      if (r) return r;
      return stuck(`${o.name} wasn't ready to hear it`);
    },
  },
  trade: {
    drive: "goal", maxTurns: 3,
    done(e, sim, it) { return personGone(e, it) || ((rel(sim, it.who).lastOffer ?? -1) >= it.since); },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, "trade", o.id)) return DONE;
      const t = M.find((x) => x.type === "trade" && x.step.target === o.id);
      if (t) return t;
      const r = reach(e, sim, ctx, M, it, o);
      if (r) return r;
      return stuck(`${o.name} had nothing to trade`);
    },
  },
  // Ask for an item (seek help), demand it back, or ask someone to help with a building.
  ask: {
    drive: "social", maxTurns: 4,
    done(e, sim, it) { return personGone(e, it) || ((rel(sim, it.who).lastAsk ?? -1) >= it.since); },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, it.how, o.id)) return DONE;
      if (nearNow(sim, ctx, o)) {
        const asleep = o.turn && o.turn.cur && o.turn.cur.st.type === "sleep";
        if (asleep) return stuck(`${o.name} was asleep`);
        if (it.how === "helpme") return askOption("helpme", o, `ask ${o.name} to help build the ${BUILDINGS[it.what]?.label || "building"}`, { building: it.building });
        if (it.how === "demand") return askOption("demand", o, `demand ${o.name} give back my ${it.what}`, { item: it.what });
        return askOption("askfor", o, `ask ${o.name} for ${it.what}`, { item: it.what });
      }
      return reach(e, sim, ctx, M, it, o) || stuck(`I couldn't get to ${o.name}`);
    },
  },
  repay: {
    drive: "memory", maxTurns: 5,
    done(e, sim, it) { return personGone(e, it) || ((rel(sim, it.who).lastGift ?? -1) >= it.since); },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, "gift", o.id)) return DONE;
      const item = it.what && (ctx.inv[it.what] || 0) > 0 ? it.what : it.what ? null : giftable(ctx.inv);
      if (!item) {
        const f = it.what ? fetch(e, sim, ctx, M, it.what) : fetchGift(e, sim, ctx, M);
        return f || stuck(it.what ? `I know of no ${it.what} to bring` : "I had nothing to give");
      }
      if (nearNow(sim, ctx, o)) {
        if (o.turn && o.turn.cur && o.turn.cur.st.type === "sleep") return stuck(`${o.name} was asleep`);
        return giveOption(o, item);
      }
      return reach(e, sim, ctx, M, it, o) || stuck(`I couldn't get to ${o.name}`);
    },
  },
  confront: {
    drive: "memory", maxTurns: 4,
    done(e, sim, it) {
      const r = rel(sim, it.who);
      return personGone(e, it) || ((r.lastAttack ?? -1) >= it.since) || ((r.lastTalk ?? -1) >= it.since);
    },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, "attack", o.id) || didType(pl, "talk", o.id) || didType(pl, "driveoff", o.id)) return DONE;
      // Only a fight intent comes to blows (and only while fit enough); the rest talk.
      const fists = it.how === "fight" && ctx.needs.health >= 45;
      const hit = (fists && M.find((x) => x.type === "attack" && x.step.target === o.id)) || M.find((x) => x.type === "driveoff" && x.step.target === o.id);
      if (hit) return hit;
      const talk = M.find((x) => x.type === "talk" && x.step.target === o.id);
      if (talk) return talk;
      const r = reach(e, sim, ctx, M, it, o);
      if (r) return r;
      return stuck(`${o.name} wouldn't face me`);
    },
  },
  avoid: {
    drive: "memory", maxTurns: 2,
    done(e, sim, it) { const o = e.simById(it.who); return !o || !o.alive || dist(o, sim.x, sim.y) > CONFIG.viewRadius * 1.3; },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (!o || Math.hypot(o.x - ctx.x, o.y - ctx.y) > CONFIG.viewRadius * 1.3 || didType(pl, "move")) return DONE;
      const home = M.find((x) => x.name === "go-home" && Math.hypot(o.x - ctx.home.x, o.y - ctx.home.y) > CONFIG.viewRadius);
      if (home) return home;
      const dx = ctx.x - o.x, dy = ctx.y - o.y, l = Math.hypot(dx, dy) || 1;
      for (const k of [1.6, 1.2, 0.8]) {
        const x = ctx.x + (dx / l) * CONFIG.viewRadius * k, y = ctx.y + (dy / l) * CONFIG.viewRadius * k;
        if (!isPassable(e.world, x, y)) continue;
        const g = gotoOption(e, sim, ctx, x, y, `get away from ${o.name}`, `away-from-${o.name.toLowerCase()}`);
        if (g) return g;
      }
      return stuck(`I couldn't get away from ${o.name}`);
    },
  },
  guard: {
    drive: "safety", maxTurns: 2,
    done(e, sim, it) { const o = e.simById(it.who); return !o || !o.alive || !intruding(e, sim, o); },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (didType(pl, "driveoff", o.id) || didType(pl, "attack", o.id)) return DONE;
      const d = M.find((x) => x.type === "driveoff" && x.step.target === o.id);
      if (d) return d;
      return reach(e, sim, ctx, M, it, o) || stuck(`${o.name} slipped away`);
    },
  },
  help: {
    drive: "social", maxTurns: 3,
    done(e, sim, it) {
      const gone = personGone(e, it);
      if (gone) return gone;
      const b = siteOf(e, it);
      if (b && b.done) return true;
      return (rel(sim, it.who).lastHelp ?? -1) >= it.since && it.turns >= 1;
    },
    step(e, sim, ctx, it, M, pl) {
      const o = e.simById(it.who);
      if (pl.did.filter((x) => x.type === "help" || x.type === "build").length >= 2) return DONE;
      const h = M.find((x) => x.type === "help" && x.step.target === o.id);
      if (h) return h;
      const b = siteOf(e, it);
      if (b && !b.done) {
        const w = M.find((x) => x.type === "build" && x.step.building === b.id);
        if (w) return w;
        if (holds(sim, b)) {
          const lacks = Object.keys(missing(b));
          for (const k of lacks) { const f = (ctx.inv[k] || 0) > 0 ? null : fetch(e, sim, ctx, M, k); if (f) return f; }
          return gotoOption(e, sim, ctx, b.x, b.y, `walk to the ${BUILDINGS[b.kind].label} site`, "go-site") || stuck("I couldn't reach the site");
        }
      }
      const r = reach(e, sim, ctx, M, it, o);
      if (r) return r;
      return didType(pl, "help") ? DONE : stuck(`${o.name} had nothing for me to help with`);
    },
  },
  rest: {
    drive: "body", maxTurns: 2,
    done: (e, sim, it) => (it.name === "idle" ? it.turns >= 2 : sim.needs.energy >= 60),
    step(e, sim, ctx, it, M, pl) {
      if (it.name === "idle") return pl.did.length >= 3 ? DONE : M.find((o) => o.type === "rest") || DONE;
      return ctx.needs.energy >= 60 ? DONE : M.find((o) => o.type === "rest") || DONE;
    },
  },
};

function foodIn(store) {
  return Object.entries(store.items || {}).filter(([k]) => FOOD[k] && k !== "toadstools").reduce((a, [, v]) => a + v, 0);
}

// --- planning a turn -----------------------------------------------------------------------
// Turns the intent into steps until the budget runs out, the intent is done (projected), or
// nothing serves it. A side need on the way (thirsty and water right here) is fitted in once.
export function planIntent(engine, sim, ctx, it) {
  const kind = KINDS[it.kind];
  const steps = [], pl = { did: [], side: {} };
  let outcome = null, why = null;
  for (let i = 0; i < 16 && ctx.left > 0; i++) {
    const M = buildMenu(sim, engine, ctx);
    let o = sideNeed(engine, sim, ctx, it, M, pl);
    if (!o) {
      const r = kind.step(engine, sim, ctx, it, M, pl);
      if (r === DONE) { outcome = "done"; break; }
      if (!r || r.blocked) { outcome = "blocked"; why = (r && r.why) || "nothing I could do served it"; break; }
      o = r;
    }
    if (o.type !== "sleep" && o.cost > ctx.left) { outcome = "out of points"; break; }
    applyOption(o, ctx);
    const label = o.type === "explore" ? `explore ${o.name.replace(/^explore-/, "").replace(/-/g, " ")}, ${o.label}` : o.label;
    steps.push({ ...o.step, label, cost: o.cost });
    pl.did.push(o);
    if (o.type === "sleep" || o.stop) break;
  }
  return { steps, outcome, why, did: pl.did.map((o) => o.name) };
}

function sideNeed(engine, sim, ctx, it, M, pl) {
  if (["quench", "feed", "sleep"].includes(it.kind)) return null;
  const n = ctx.needs;
  if (n.thirst >= 40 && !pl.side.drink) {
    const o = M.find((x) => x.type === "drink") || M.find((x) => x.type === "sip") ||
      M.filter((x) => x.type === "move" && patchOf(engine, x) && patchOf(engine, x).kind === "water" && x.cost <= 5).sort(byCost)[0];
    if (o) { if (o.type !== "move") pl.side.drink = true; return o; }
  }
  if (n.hunger >= 45 && !pl.side.eat) {
    const o = M.filter((x) => (x.type === "eat" && x.step.item !== "toadstools") || x.type === "storeEat" || (x.type === "forage" && goodFood(sim, patchOf(engine, x)) && fineLand(engine, sim, patchOf(engine, x))))
      .sort((a, b) => b.score - a.score)[0];
    if (o) { pl.side.eat = true; return o; }
  }
  return null;
}

// --- candidates, one per drive ---------------------------------------------------------------
export function makeIntent(kind, fields, label, why, score, drive) {
  const it = { kind, label, why, score, drive: drive || KINDS[kind].drive, ...fields };
  it.name = slug(fields.name || `${kind}-${fields.tag || ""}`);
  delete it.tag;
  return it;
}

function bodySlot(engine, sim) {
  const n = sim.needs, out = [];
  const pos = { x: sim.x, y: sim.y };
  if (n.thirst >= 30) {
    const w = known(engine, sim, pos.x, pos.y, (p) => p.kind === "water")[0];
    const why = n.thirst >= CONFIG.urgentThirst ? "I'm dying of thirst." : n.thirst >= 50 ? "I'm thirsty." : "I'm getting thirsty.";
    out.push(makeIntent("quench", { patch: w ? w.p.id : null, tag: w ? w.p.label : "water" },
      w ? `walk to the ${w.p.label} and drink` : "look for fresh water", w ? why : `${why} I don't know where water is.`, 0.3 + 3 * u(n.thirst)));
  }
  if (n.hunger >= 35) {
    const f = known(engine, sim, pos.x, pos.y, (p, m) => goodFood(sim, p) && m.amount > 0 && fineLand(engine, sim, p))[0];
    const carry = Object.keys(sim.inv).some((k) => FOOD[k] && k !== "toadstools" && sim.inv[k] > 0);
    const store = campsOf(engine, sim).map((c) => storeOf(engine, c)).find((s) => s && storeFood(s));
    const where = carry ? "eat what I carry" : store ? "eat from our store" : f ? `eat at the ${patchLabel(f.p, sim)}` : "look for food";
    const why = n.hunger >= CONFIG.urgentHunger ? "I'm starving." : n.hunger >= 55 ? "I'm hungry." : "I'm getting hungry.";
    out.push(makeIntent("feed", { patch: f ? f.p.id : null, tag: f ? itemName(f.p.item, sim) : "food" }, where, why, 0.25 + 2.6 * u(n.hunger)));
  }
  const nt = engine.night;
  if (nt || n.energy < 20) {
    out.push(makeIntent("sleep", { tag: "" , name: "sleep" }, nt ? "sleep until morning" : "lie down and sleep",
      nt ? (n.energy < 40 ? "It's dark and I'm worn out." : "It's dark.") : "I'm exhausted.", (nt ? 1.6 : 1.1) + (100 - n.energy) / 100));
  } else if (n.energy < 30) {
    out.push(makeIntent("rest", { name: "rest" }, "rest a while", "I'm tired.", 0.4 + (100 - n.energy) / 120));
  }
  return out.sort((a, b) => b.score - a.score)[0] || null;
}

const PURPOSE = (sim) => sim.needs.purpose < 30 ? " I feel aimless." : "";

// The life goal, made concrete.
function goalSlot(engine, sim) {
  const g = sim.goal.id, out = [];
  const camps = campsOf(engine, sim);
  const camp = camps[0];
  const why0 = `It's what I came here to do: ${sim.goal.text}.${PURPOSE(sim)}`;
  const tools = Object.keys(RECIPES).filter((k) => RECIPES[k].tool);
  const canSee = (item) => known(engine, sim, sim.x, sim.y, (p, m) => p.item === item && m.amount > 0).length > 0;
  const craftable = (k) => Object.keys(RECIPES[k].needs).every((m) => (sim.inv[m] || 0) >= RECIPES[k].needs[m] || canSee(m)) && (!RECIPES[k].requires || sim.inv[RECIPES[k].requires] || canSee(RECIPES[k].requires));

  // A camp's open building site, or the next building it wants.
  const buildCand = (bias, why) => {
    for (const c of camps) {
      const open = buildingsIn(engine, c).find((b) => !b.done && !b.ruined);
      if (open) return makeIntent("build", { camp: c.id, building: open.id, what: open.kind, tag: open.kind }, `work on the ${BUILDINGS[open.kind].label}`, why, 1 + bias);
      const want = Object.keys(BUILDINGS).map((k) => ({ k, s: siteWant(engine, sim, c, k, { needs: sim.needs, home: null }) })).filter((x) => x.s != null).sort((a, b) => b.s - a.s)[0];
      if (want) return makeIntent("build", { camp: c.id, building: null, what: want.k, tag: want.k }, `start building a ${BUILDINGS[want.k].label}`, why, 0.8 + bias + want.s * 0.2);
    }
    return null;
  };
  const settleCand = (why, s) => makeIntent("settle", { name: "settle" }, "find free land and set up camp", why, s);

  switch (g) {
    case "builder":
      out.push(camp ? buildCand(0.6, why0) : settleCand(`${why0} I need a camp to build in.`, 1.2));
      break;
    case "leader": {
      const band = bandOf(engine, sim);
      if (!band || bandMembers(engine, band).length < 3) {
        const pick = peopleKnown(engine, sim).filter((x) => !sameBand(sim, x.o) && x.r.aff >= 0).sort((a, b) => b.r.aff - a.r.aff)[0];
        if (pick) out.push(makeIntent("recruit", { who: pick.o.id, tag: pick.o.name }, `ask ${pick.o.name} to ${band ? `join ${band.name}` : "band together"}`, `${why0} ${pick.o.name} ${pick.r.aff >= 25 ? "likes me" : "might follow me"}.`, 1.1));
      }
      if (camp) out.push(buildCand(0.2, `${why0} A strong camp draws people in.`));
      else out.push(settleCand(`${why0} A leader needs a camp.`, 0.9));
      break;
    }
    case "hoarder":
      if (canSee("flint") && !blocked(sim, "flint")) out.push(makeIntent("gather", { what: "flint", count: (sim.inv.flint || 0) + 3, tag: "flint" }, "gather more flint", why0, 1.3));
      else out.push(makeIntent("explore", { what: leastSeen(engine, sim), tag: leastSeen(engine, sim) }, "search for flint", `${why0} I know of no flint yet.`, 1));
      break;
    case "fisher":
      if (!sim.inv.spear && !sim.inv.net) {
        const k = craftable("spear") ? "spear" : "net";
        out.push(makeIntent("craft", { what: k, tag: k }, `make a ${RECIPES[k].label}`, `${why0} I can't fish without one.`, 1.2));
      } else if (canSee("fish")) out.push(makeIntent("gather", { what: "fish", count: (sim.inv.fish || 0) + 5, tag: "fish" }, "go fishing", why0, 1.3));
      else out.push(makeIntent("explore", { what: leastSeen(engine, sim), tag: "coast" }, "look for a fishing spot", why0, 1));
      break;
    case "healer":
      out.push(canSee("herbs") ? makeIntent("gather", { what: "herbs", count: (sim.inv.herbs || 0) + 4, tag: "herbs" }, "gather healing herbs", why0, 1.2)
        : makeIntent("explore", { what: leastSeen(engine, sim), tag: "herbs" }, "look for healing herbs", why0, 0.9));
      break;
    case "toolmaker": {
      const next = ["knife", "axe", "basket", "spear", "net", "club", "waterskin"].find((k) => !sim.inv[k] && craftable(k) && !blocked(sim, k));
      if (next) out.push(makeIntent("craft", { what: next, tag: next }, `make a ${RECIPES[next].label}`, why0, 1.3));
      else out.push(makeIntent("explore", { what: leastSeen(engine, sim), tag: "materials" }, "look for stone and flint", why0, 0.8));
      break;
    }
    case "firekeeper": {
      const h = engine.hour;
      const fire = engine.world.fires.some((f) => f.ticks > 40 && Math.hypot(f.x - sim.x, f.y - sim.y) < D(20));
      if ((h >= 16 || h < 4) && !fire && craftable("fire")) out.push(makeIntent("craft", { what: "fire", tag: "fire" }, "light a campfire for the night", `${why0} Night is coming.`, 1.5));
      else if (!sim.inv.flint && canSee("flint")) out.push(makeIntent("gather", { what: "flint", count: 1, tag: "flint" }, "get a piece of flint", `${why0} No fire without flint.`, 1.1));
      else out.push(makeIntent("gather", { what: "wood", count: Math.min(8, (sim.inv.wood || 0) + 5), tag: "wood" }, "gather firewood", why0, 1));
      break;
    }
    case "explorer":
      out.push(makeIntent("explore", { what: leastSeen(engine, sim), tag: leastSeen(engine, sim) }, `explore to the ${leastSeen(engine, sim)}`, why0, 1.3));
      break;
    case "protector": {
      const hurt = peopleKnown(engine, sim).filter((x) => (x.r.aff >= 20 || sameBand(sim, x.o)) && x.o.needs.health < 60)[0];
      if (hurt) out.push(makeIntent("repay", { who: hurt.o.id, what: sim.inv.herbs ? "herbs" : null, tag: `care-${hurt.o.name}`, name: `care-for-${hurt.o.name}` }, `look after ${hurt.o.name}`, `${why0} ${hurt.o.name} is hurt.`, 1.3, "goal"));
      if (camp) out.push(buildCand(0, `${why0} A safe camp keeps my friends alive.`));
      break;
    }
    case "trader": {
      const deal = peopleInView(engine, sim).map((o) => ({ o, d: tradeDeal(sim, o, sim.needs) })).find((x) => x.d);
      if (deal) out.push(makeIntent("trade", { who: deal.o.id, tag: deal.o.name }, `trade with ${deal.o.name}: my ${deal.d.give} for their ${deal.d.get}`, why0, 1.4));
      else out.push(makeIntent("gather", { what: canSee("herbs") ? "herbs" : "fibre", count: (sim.inv[canSee("herbs") ? "herbs" : "fibre"] || 0) + 5, tag: "goods" }, "gather goods to trade", why0, 0.9));
      break;
    }
  }
  // Anyone may lend a hand on the camp's open site.
  if (!out.filter(Boolean).length && camp) out.push(buildCand(0, "The camp needs it."));
  return out.filter((c) => c && !failedLately(engine, sim, c.name)).sort((a, b) => b.score - a.score)[0] || null;
}

function peopleKnown(engine, sim) {
  return [...sim.rel.entries()].map(([id, r]) => ({ o: engine.simById(id), r }))
    .filter((x) => x.o && x.o.alive && (whereIs(engine, sim, sim, x.o)));
}
function peopleInView(engine, sim) {
  return engine.sims.filter((o) => o !== sim && o.alive && dist(o, sim.x, sim.y) <= CONFIG.viewRadius);
}

// The direction I know least about.
function leastSeen(engine, sim) {
  let best = "north", bs = Infinity;
  const R = D(40);
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    let seen = 0, n = 0;
    for (let k = 1; k <= 4; k++) {
      const x = sim.x + dx * R * k / 2, y = sim.y + dy * R * k / 2;
      if (x < 0 || y < 0 || x >= engine.world.N || y >= engine.world.N || !isPassable(engine.world, x, y)) continue;
      n++;
      if (isExplored(sim, engine.world, x, y)) seen++;
    }
    if (!n) continue;
    const s = seen / n;
    if (s < bs) { bs = s; best = dirName(dx, dy); }
  }
  return best;
}

function socialSlot(engine, sim, skip = null) {
  const n = sim.needs, tr = sim.traits;
  const lonely = (100 - n.social) / 100;
  const out = [];
  const bondStr = (o) => factsOf(sim).filter((f) => f.kind === "bond" && f.who === o.id).reduce((a, f) => a + f.str, 0);
  const lonelyWords = n.social < 30 ? ", and I'm lonely" : n.social < 50 ? ", and I'd like company" : "";
  // Content castaways have no social pull, beyond meeting a stranger or banding together.
  const wantsCompany = n.social < 70;
  for (const { o, r } of wantsCompany ? peopleKnown(engine, sim) : []) {
    const b = bondStr(o);
    if (r.aff < 10 && b < 0.2) continue;
    // Just spent time together: not again so soon, unless I'm really lonely.
    if (engine.tick - (r.lastTalk ?? -1e9) < CONFIG.dayTicks / 3 && n.social >= 30) continue;
    const f = factsOf(sim).filter((x) => x.kind === "bond" && x.who === o.id).sort((a, b2) => b2.str - a.str)[0];
    const reason = f ? `${o.name} and I ${f.why}` : r.aff >= 50 ? `${o.name} is a close friend` : `${o.name} is a friend`;
    const where = whereIs(engine, sim, sim, o);
    const far = where ? Math.hypot(where.x - sim.x, where.y - sim.y) : 99;
    out.push(makeIntent("bond", { who: o.id, tag: o.name }, `find ${o.name} and spend time together`, `${reason}${lonelyWords}.`,
      0.3 + lonely * 1.2 + r.aff / 120 + b * 0.5 + tr.sociability * 0.04 - far / 150));
  }
  for (const o of peopleInView(engine, sim)) {
    if (sim.rel.has(o.id) && rel(sim, o).met != null) continue;
    out.push(makeIntent("bond", { who: o.id, tag: o.name }, `go and meet ${o.name}`, `I haven't met ${o.name} yet${lonelyWords}.`, 0.5 + lonely + tr.sociability * 0.06));
  }
  // Banding together when the land is being taken.
  if (sim.band == null && (contested(engine, sim) > 0.3 || tr.sociability >= 7 || sim.goal.social)) {
    const pick = peopleKnown(engine, sim).filter((x) => x.r.aff >= 10 && x.r.trust >= 40).sort((a, b) => b.r.aff - a.r.aff)[0];
    if (pick && sim.goal.id !== "leader") out.push(makeIntent("recruit", { who: pick.o.id, tag: pick.o.name }, `ask ${pick.o.name} to band together`,
      contested(engine, sim) > 0.3 ? `Others are taking the land, and ${pick.o.name} is someone I trust.` : `${pick.o.name} is someone I trust.`, 0.5 + contested(engine, sim) + lonely * 0.5));
  }
  // Hungry and with nothing near: ask a friend who carries food.
  if (n.hunger >= 55) {
    const giver = peopleInView(engine, sim).filter((o) => rel(sim, o).aff >= 0 && Object.keys(o.inv).some((k) => FOOD[k] && k !== "toadstools" && o.inv[k] >= 2))[0];
    if (giver) {
      const item = Object.keys(giver.inv).find((k) => FOOD[k] && k !== "toadstools" && giver.inv[k] >= 2);
      out.push(makeIntent("ask", { who: giver.id, how: "askfor", what: item, tag: `food-${giver.name}`, name: `ask-${giver.name}-for-food` }, `ask ${giver.name} for some ${item}`, `I'm hungry, and ${giver.name} carries ${item}.`, 0.6 + u(n.hunger)));
    }
  }
  // A builder asks a bandmate for a hand.
  for (const c of campsOf(engine, sim)) {
    const site = buildingsIn(engine, c).find((b) => !b.done && !b.ruined && !Object.keys(missing(b)).length);
    if (!site) continue;
    const mate = peopleInView(engine, sim).find((o) => sameBand(sim, o) && !(o.mind && o.mind.intent && o.mind.intent.kind === "help"));
    if (mate) out.push(makeIntent("ask", { who: mate.id, how: "helpme", what: site.kind, building: site.id, tag: `help-${mate.name}`, name: `ask-${mate.name}-to-help` }, `ask ${mate.name} to help build the ${BUILDINGS[site.kind].label}`, `The ${BUILDINGS[site.kind].label} only needs work now, and ${mate.name} is close.`, 0.6 + tr.sociability * 0.03));
  }
  return out.filter((c) => !failedLately(engine, sim, c.name) && !(skip != null && c.who === skip)).sort((a, b) => b.score - a.score)[0] || null;
}

// Unfinished business: the strongest fact that asks for something to be done.
function memorySlot(engine, sim) {
  const tr = sim.traits, out = [];
  for (const f of factsOf(sim)) {
    if (f.str < 0.3) continue;
    const o = f.who != null ? engine.simById(f.who) : null;
    if (f.who != null && (!o || !o.alive)) continue;
    const words = factWords(engine, sim, f);
    const sure = f.str >= 0.6 ? "" : " (it still bothers me)";
    if (f.kind === "grudge") {
      const nerve = tr.temper + tr.courage;
      const outmatched = power(engine, sim) < power(engine, o) - 2 && tr.courage < 8;
      if (sim.needs.health < 45 || outmatched) {
        if (dist(o, sim.x, sim.y) <= CONFIG.viewRadius) out.push(makeIntent("avoid", { who: o.id, tag: o.name }, `keep away from ${o.name}`, `${words}, and I can't take them on${sim.needs.health < 45 ? " hurt as I am" : ""}.`.replace(/^./, (c) => c.toUpperCase()), 0.5 + f.str));
        continue;
      }
      // The temper is in the reason itself: a small model reads the line next to the option.
      const hot = tr.temper >= 7, calm = tr.temper <= 3;
      const feel = hot ? `I'm furious: ${words}. I want to settle it now` : calm ? `${words}. I'd rather not make it worse, but it should be said` : `${words}${sure}`;
      // How: the hot-headed (and fit) fight, everyone else has it out in words. The name says
      // which, because a small model reads option names more than reasons.
      const fists = (hot || f.str >= 0.9) && sim.needs.health >= 55;
      if (nerve >= 10 || f.str >= 0.75) out.push(makeIntent("confront", { who: o.id, how: fists ? "fight" : "words", tag: o.name, name: fists ? `fight-${o.name}` : `have-it-out-with-${o.name}` },
        fists ? `go and fight ${o.name}` : `have it out with ${o.name}, in words`, `${feel}.`.replace(/^./, (c) => c.toUpperCase()), 0.4 + f.str * 1.4 + (tr.temper - 5) * 0.08));
      else if (dist(o, sim.x, sim.y) <= CONFIG.viewRadius) out.push(makeIntent("avoid", { who: o.id, tag: o.name }, `keep away from ${o.name}`, `${words}, and I don't want trouble.`.replace(/^./, (c) => c.toUpperCase()), 0.4 + f.str + (5 - tr.courage) * 0.08));
    } else if (f.kind === "debt") {
      const gen = tr.generosity >= 7 ? "I always pay back kindness: " : tr.generosity <= 3 ? "I don't like owing anyone: " : "";
      out.push(makeIntent("repay", { who: o.id, what: null, tag: o.name }, `give ${o.name} something in return`, `${gen}${words}.`.replace(/^./, (c) => c.toUpperCase()), 0.3 + f.str * 1.2 + (tr.generosity - 5) * 0.06));
    } else if (f.kind === "promise") {
      out.push(makeIntent("repay", { who: o.id, what: f.what, tag: `promise-${o.name}`, name: `keep-promise-to-${o.name}` }, `bring ${o.name} the ${f.what} I promised`, `${words}.`.replace(/^./, (c) => c.toUpperCase()), 0.6 + f.str * 1.2));
    } else if (f.kind === "loss") {
      if (o) out.push(makeIntent("ask", { who: o.id, how: "demand", what: f.what, tag: `back-${o.name}`, name: `get-my-${f.what}-back` }, `make ${o.name} give back my ${f.what}`, `${words}.`.replace(/^./, (c) => c.toUpperCase()), 0.4 + f.str * 1.2 + (tr.courage - 5) * 0.05));
      else if (RECIPES[f.what] && RECIPES[f.what].tool) out.push(makeIntent("craft", { what: f.what, tag: f.what, name: `replace-${f.what}` }, `make a new ${RECIPES[f.what].label}`, `${words}.`.replace(/^./, (c) => c.toUpperCase()), 0.3 + f.str, "memory"));
    }
  }
  return out.filter((c) => !failedLately(engine, sim, c.name)).sort((a, b) => b.score - a.score)[0] || null;
}

function safetySlot(engine, sim) {
  const out = [], tr = sim.traits;
  for (const o of peopleInView(engine, sim)) {
    const camp = intruding(engine, sim, o);
    if (!camp) continue;
    const r = rel(sim, o);
    if (r.aff >= 30 || sim.needs.health < 50 || power(engine, sim, true) < power(engine, o) - 3) continue;
    out.push(makeIntent("guard", { who: o.id, tag: o.name }, `make ${o.name} leave ${campLabel(engine, camp, sim)}`, `${o.name} is on our land${r.aff < -10 ? ", and I don't like them" : ""}.`, 0.8 + tr.courage * 0.08 + (sim.goal.id === "protector" ? 0.5 : 0) - r.aff / 100));
  }
  for (const c of campsOf(engine, sim)) {
    const store = storeOf(engine, c);
    if (!store || foodIn(store) >= 6) continue;
    const band = bandOf(engine, sim);
    out.push(makeIntent("stock", { camp: c.id, tag: "store" }, "bring food into our store", `Our store is ${foodIn(store) ? "nearly" : ""} empty${band ? " and the band relies on it" : ""}.`.replace("is  empty", "is empty"), 0.6 + (band ? 0.3 : 0) + (sim.goal.id === "hoarder" ? 0.3 : 0) + tr.generosity * 0.03));
  }
  // Someone hurt me lately and I have nothing to fight with.
  const threat = factsOf(sim).filter((f) => f.kind === "grudge" && f.str >= 0.5 && /attacked|beat me|killed/.test(f.why)).sort((a, b) => b.str - a.str)[0];
  if (threat && !sim.inv.spear && !sim.inv.club && engine.simById(threat.who)?.alive) {
    const k = sim.inv.flint || known(engine, sim, sim.x, sim.y, (p, m) => p.item === "flint" && m.amount > 0).length ? "spear" : "club";
    if (!blocked(sim, k)) out.push(makeIntent("craft", { what: k, tag: k, name: `arm-${k}` }, `make a ${RECIPES[k].label} to defend myself`, `${factWords(engine, sim, threat)}; next time I want to be ready.`.replace(/^./, (c) => c.toUpperCase()), 0.6 + threat.str * 0.6 + (10 - tr.courage) * 0.03, "safety"));
  }
  // Cold nights: a fire, if I can make one.
  const h = engine.hour;
  if ((h >= 17 || h < 3) && sim.needs.warmth < 45 && sim.inv.flint && sim.goal.id !== "firekeeper" && !engine.world.fires.some((f) => f.ticks > 40 && Math.hypot(f.x - sim.x, f.y - sim.y) < D(20))) {
    out.push(makeIntent("craft", { what: "fire", tag: "fire" }, "light a campfire", "Night is coming and I'm cold.", 0.9, "safety"));
  }
  return out.filter((c) => !failedLately(engine, sim, c.name)).sort((a, b) => b.score - a.score)[0] || null;
}

// An intent that just failed isn't offered again for half a day.
function failedLately(engine, sim, name) {
  const t = sim.mind && sim.mind.failed && sim.mind.failed[name];
  return t != null && engine.tick - t < CONFIG.dayTicks / 2;
}

// Can this intent take its first step right now? An intent that would end at once (hands
// already full, nothing left to do) or is stuck is not worth offering: picked, it ends with
// nothing done and the same choice comes straight back.
function viable(engine, sim, c, M, ctx) {
  const k = KINDS[c.kind];
  if (!k) return false;
  const probe = { ...c, since: engine.tick, turns: 0 };
  if (k.done(engine, sim, probe) === true) return false;
  const cx = { ...ctx, inv: { ...ctx.inv }, needs: { ...ctx.needs }, steps: [] };
  const r = k.step(engine, sim, cx, probe, M, { did: [], side: {} });
  return !!r && r !== DONE && !r.blocked;
}

// The menu for a choice: one candidate per drive, plus "keep going" on the current intent.
// Past the death line, only the body's candidate is offered.
export function candidates(engine, sim) {
  const m = mindOf(sim), n = sim.needs;
  const body = bodySlot(engine, sim);
  const urgent = n.thirst >= CONFIG.urgentThirst || n.hunger >= CONFIG.urgentHunger;
  const dying = n.thirst > 90 || n.hunger > 90;
  if (dying && body && (body.kind === "quench" || body.kind === "feed")) return { list: [body], urgent: true, dying: true };
  const list = [];
  const cur = m.intent && !m.intent.over ? m.intent : null;
  if (cur) {
    const k = KINDS[cur.kind];
    const prog = k.progress ? k.progress(engine, sim, cur) : null;
    list.push({ ...cur, keep: true, name: `keep-${cur.name}`.slice(0, 40), label: `keep going: ${cur.label}${prog ? ` (${prog})` : ""}`, score: (cur.score || 0.8) + 0.3, drive: cur.drive });
  }
  // One option per person: unfinished business with someone outranks just seeing them.
  const memory = memorySlot(engine, sim);
  // One menu of actions for the viability check, shared by every candidate.
  const ctx = newPlanCtx(sim, engine);
  ctx.left = ctx.budget = CONFIG.baseBudget;
  const M = buildMenu(sim, engine, ctx);
  for (const c of [body, goalSlot(engine, sim), socialSlot(engine, sim, memory ? memory.who : null), memory, safetySlot(engine, sim)]) {
    if (!c) continue;
    if (!viable(engine, sim, c, M, ctx)) continue;
    if (cur && c.name === cur.name) continue;
    if (list.some((x) => x.name === c.name)) continue;
    list.push(c);
  }
  if (urgent && body) {
    // The body's option goes first and says so.
    const i = list.indexOf(body);
    if (i > 0) { list.splice(i, 1); list.unshift(body); }
    body.urgent = true;
  }
  if (!list.length) {
    // Nothing presses: look around. New places and people give every drive something to do.
    const dir = leastSeen(engine, sim);
    if (!failedLately(engine, sim, `wander-${dir}`)) list.push(makeIntent("explore", { what: dir, tag: dir, name: `wander-${dir}` }, `look around to the ${dir}`, "Nothing presses on me right now.", 0.3, "goal"));
    else list.push(makeIntent("rest", { name: "idle" }, "take it easy for a while", "Nothing presses on me right now.", 0.3));
  }
  return { list, urgent, dying: false };
}

// --- the prompt ------------------------------------------------------------------------------
export function buildIntentPrompt(sim, engine, cands, trigger) {
  const w = needWords(sim.needs), n = sim.needs;
  const lines = [];
  lines.push(`I am ${sim.name}: ${traitWords(sim)}. My life goal: ${sim.goal.text}.`);
  const band = bandOf(engine, sim);
  if (band) lines.push(`I belong to ${band.name}${band.leader === sim.id ? ", and I lead it" : ""}.`);
  const feel = [w.thirst, w.hunger, w.energy, w.health, w.social].filter((x) => !/^(not thirsty|full|rested|full of energy|healthy|content|socially fulfilled|fine alone)$/.test(x));
  lines.push(`Now: day ${engine.dayAt(engine.tick)}, ${clock(engine, engine.tick)} (${engine.night ? "night" : "day"}). ${feel.length ? `I am ${feel.join(", ")}.` : "I feel fine."}`);
  const urgent = [];
  if (n.thirst >= CONFIG.urgentThirst) urgent.push("I am dying of thirst");
  if (n.hunger >= CONFIG.urgentHunger) urgent.push("I am starving");
  if (urgent.length) lines.push(`Urgent: ${urgent.join("; ")}.`);
  const m = sim.mem;
  if (m.diary.length) lines.push(`Last night I wrote: "${m.diary[m.diary.length - 1].text}"`);
  if (sim.whisper) lines.push(`A voice in my head told me: "${sim.whisper.text}"`);
  else if (m.lessons.length && m.lessons[0].whisper) lines.push(`I remember: ${m.lessons[0].text}`);
  if (trigger) lines.push(`Just now: ${trigger}.`);
  lines.push("");
  lines.push("What I could do next:");
  for (const c of cands) lines.push(`- ${c.name}: ${c.label}. ${c.why}`);
  return lines.join("\n");
}

// --- answering an offer ---------------------------------------------------------------------
// Each reply option gets a reason from the one asked: what they owe, who they like, what
// they hold against the asker, what they are busy with. The scores lean the same way (they
// drive the stub, and the inspector shows them).
export function replyReasons(engine, to, from, menu, kind) {
  const r = rel(to, from);
  const debt = factsOf(to).filter((f) => f.kind === "debt" && f.who === from.id).sort((a, b) => b.str - a.str)[0];
  const grudge = factsOf(to).filter((f) => f.kind === "grudge" && f.who === from.id).sort((a, b) => b.str - a.str)[0];
  const bond = factsOf(to).filter((f) => f.kind === "bond" && f.who === from.id).sort((a, b) => b.str - a.str)[0];
  const band = bandOf(engine, to);
  const mate = sameBand(to, from);
  const leads = mate && band && band.leader === from.id;
  const busy = to.mind && to.mind.intent && !to.mind.intent.over ? to.mind.intent : null;
  const yes = [], no = [];
  let yesS = 0, noS = 0;
  if (debt) { yes.push(`${from.name} ${debt.why}, I owe them`); yesS += debt.str; }
  if (bond) { yes.push(`${from.name} and I ${bond.why}`); yesS += bond.str * 0.6; }
  if (leads) { yes.push(`${from.name} leads my band`); yesS += 0.6; }
  else if (mate) { yes.push(`${from.name} is in my band`); yesS += 0.35; }
  if (!debt && !bond && !mate && r.aff >= 25) { yes.push(`${from.name} is a friend`); yesS += 0.3; }
  if (kind === "ally" && to.needs.social < 40) { yes.push("I'm lonely"); yesS += 0.2; }
  if (grudge) { no.push(`${from.name} ${grudge.why}`); noS += grudge.str; }
  else if (r.trust < 30) { no.push(`I don't trust ${from.name}`); noS += 0.3; }
  if (busy && (kind === "helpme" || kind === "askfor")) { no.push(`I'm busy: ${busy.label}`); noS += 0.2; }
  for (const o of menu) {
    const positive = ["accept", "give", "promise", "giveback"].includes(o.name);
    const negative = ["refuse", "deny"].includes(o.name);
    if (positive && yes.length) { o.why = `${yes.slice(0, 2).join("; ")}.`.replace(/^./, (c) => c.toUpperCase()); o.score += yesS; }
    if (negative && no.length) { o.why = `${no.slice(0, 2).join("; ")}.`.replace(/^./, (c) => c.toUpperCase()); o.score += noS; }
    if (o.name.startsWith("attack") && grudge) { o.why = `${from.name} ${grudge.why}.`; o.score += grudge.str * 0.8; }
  }
}

export function buildReplyIntentPrompt(sim, engine, text, menu) {
  const w = needWords(sim.needs);
  const lines = [`I am ${sim.name}: ${traitWords(sim)}. My life goal: ${sim.goal.text}.`];
  lines.push(`Now: ${clock(engine, engine.tick)}. I am ${w.thirst}, ${w.hunger}.`);
  const busy = sim.mind && sim.mind.intent && !sim.mind.intent.over ? sim.mind.intent : null;
  if (busy) lines.push(`I am busy: ${busy.label}.`);
  lines.push("", text, "", "How I answer:");
  for (const o of menu) lines.push(`- ${o.name}: ${o.label}.${o.why ? ` ${o.why}` : ""}`);
  return lines.join("\n");
}

// --- the inspector ---------------------------------------------------------------------------
export function intentSummary(engine, sim) {
  const m = sim.mind;
  if (!m || !m.intent) return null;
  const it = m.intent, k = KINDS[it.kind];
  return { label: it.label, why: it.why, drive: it.drive, progress: k && k.progress ? k.progress(engine, sim, it) : null, turns: it.turns, since: it.since };
}

export { DONE };
