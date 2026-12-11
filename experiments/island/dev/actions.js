// Builds the flat decision menu for a sim's next action, projects each pick onto the
// plan context, and scores options by need (used to order the menu and by the stub decider).

import { CONFIG, D } from "./config.js";
import { RES, FOOD, RECIPES, BUILDINGS, TOOL_BONUS, itemName } from "./data.js";
import { dijkstra, pathTo, truncatePath } from "./path.js";
import { nearFresh, nearSea, dirName, isPassable } from "./world.js";
import { capacity, carried, ageWords } from "./sim.js";
import { socialOptions, homeFor, ownsClaim, claimOwners, claimWho, warnedOff, bandOf, bandMembers, contested } from "./social.js";
import { campAt, campsOf, campLabel, canFoundCamp, holds, friendlyTo, buildingsIn, missing, missingWords, supply, ready, storeOf, depositable, storeFood, storeBest, rackNear, holderName } from "./camps.js";

const u = (v) => Math.max(0, Math.min(100, v)) / 100;

export function newPlanCtx(sim, engine) {
  return {
    home: homeFor(engine, sim),
    x: sim.x, y: sim.y,
    inv: { ...sim.inv },
    needs: { ...sim.needs },
    budget: sim.turn ? sim.turn.budget : 0,
    left: sim.turn ? sim.turn.budget : 0,
    steps: [],
    tickAt: engine.tick,
  };
}

export function patchLabel(p, sim) {
  if (p.kind === "mushrooms" && p.poisonous && sim.traits.wits >= 6) return "toadstools (poisonous)";
  return p.label;
}

function gatherScore(sim, kind, n, wanted) {
  const g = sim.goal.id;
  // Materials one of my camp's building sites is waiting for.
  const site = wanted && wanted[kind] ? 0.7 + Math.min(0.6, wanted[kind] * 0.1) : 0;
  return site + baseGather(sim, kind, n, g);
}

function baseGather(sim, kind, n, g) {
  switch (kind) {
    case "wood": return 0.45 + (g === "builder" ? 1 : 0) + (g === "firekeeper" ? 0.7 : 0);
    case "fibre": return 0.4 + (g === "builder" ? 0.9 : 0) + (g === "toolmaker" ? 0.5 : 0);
    case "stone": return 0.3 + (g === "builder" ? 0.8 : 0);
    case "flint": return 0.6 + (g === "hoarder" ? 1.6 : 0) + (g === "toolmaker" ? 0.9 : 0) + (g === "firekeeper" ? 0.6 : 0);
    case "herbs": return 0.3 + (g === "healer" ? 1.3 : 0) + (n.health < 60 ? 0.8 : 0);
    case "flowers": return 0.15 + sim.traits.sociability * 0.03;
    case "fish": return 0.5 + u(n.hunger) + (g === "fisher" ? 1.3 : 0);
    default: return 0.35 + 0.8 * u(n.hunger);
  }
}

// Every option has a short action name; the model answers with one of these names.
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function opt(type, name, label, cost, score, step, project) {
  return { type, name: slug(name), label, cost, score, step: { ...step, type: step.type || type, label, cost }, project };
}

export function buildMenu(sim, engine, ctx) {
  const world = engine.world;
  const n = ctx.needs, tr = sim.traits, g = sim.goal.id;
  const opts = [];
  const hour = engine.hourAt(ctx.tickAt);
  const night = hour >= 20 || hour < 6;
  const dusk = hour >= 18 || hour < 6;

  // --- things to do right here -------------------------------------------
  const here = [], far = [];
  for (const m of sim.places.values()) {
    const p = world.patches[m.id];
    const d = Math.hypot(p.ax - ctx.x, p.ay - ctx.y);
    (d <= p.r + D(3) ? here : far).push({ p, m, d });
  }

  // Small models love the word "drink", so water is only on the menu when it could help:
  // fresh water once a little thirsty, seawater only in real need.
  if (n.thirst < CONFIG.drinkFrom) {
    // not thirsty: no drinking options
  } else if (nearFresh(world, ctx.x, ctx.y, Math.round(D(3)))) {
    const src = here.find((h) => h.p.kind === "water");
    opts.push(opt("drink", "drink", `drink fresh water from the ${src ? src.p.label : "stream"} (quenches thirst)`, 1, 3 * u(n.thirst) + 0.05, {},
      (c) => { c.needs.thirst = Math.max(0, c.needs.thirst - 45); }));
  } else if (n.thirst >= CONFIG.seawaterFrom && nearSea(world, ctx.x, ctx.y, Math.round(D(3)))) {
    opts.push(opt("drinkSea", "drink-seawater", "drink salty seawater (quenches a little, hurts health)", 1, 2 * u(n.thirst) - tr.wits * 0.12 - 0.3, {},
      (c) => { c.needs.thirst = Math.max(0, c.needs.thirst - 25); c.needs.health -= 8; }));
  }

  const space = capacity(sim) - carried(ctx.inv);
  const our = sim.band != null ? "our" : "my";
  campOptions(sim, engine, ctx, opts);
  const wanted = siteNeeds(engine, sim, ctx.inv);

  for (const { p, m } of here) {
    if (p.kind === "water") continue;
    const def = RES[p.kind];
    const amt = Math.floor(m.amount);
    const name = itemName(p.item, sim);
    const mine = ownsClaim(sim, p);

    if (amt <= 0) continue;
    if (def.needs && !def.needs.some((k) => ctx.inv[k])) continue;
    // Taking from someone else's land: worse if they're watching or already drove me off.
    let tag = "", penalty = 0;
    if (p.claim && !mine && friendlyTo(engine, sim, p.claim)) tag = ` (${claimWho(engine, p)}'s, our allies)`;
    else if (p.claim && !mine) {
      const watcher = claimOwners(engine, p).find((o) => Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.viewRadius &&
        !(o.turn && o.turn.cur && o.turn.cur.st.type === "sleep"));
      const warned = warnedOff(engine, sim, engine.camps.find((c) => c.id === p.claim.camp));
      tag = ` (${claimWho(engine, p)}'s${watcher ? `, ${watcher.name} is watching` : ""}${warned ? ", they drove me off" : ""})`;
      // Starving castaways stop caring whose food it is.
      penalty = (0.3 + (watcher ? 0.4 + (10 - tr.courage) * 0.05 : 0) + (warned ? 1 : 0)) * (n.hunger >= 70 ? 0.1 : 1 - 0.6 * u(n.hunger));
    } else if (mine) tag = ` (${our}s)`.replace("mys", "mine");
    const pl = patchLabel(p, sim) + tag;
    const food = FOOD[p.item];
    if (food && n.hunger >= CONFIG.eatFrom) {
      const eatN = Math.max(1, Math.min(def.yield, amt, Math.ceil(n.hunger / food.hunger)));
      const bad = p.poisonous && tr.wits >= 6 ? -3 : 0;
      opts.push(opt("forage", `eat-${name}`, `eat ${name} at the ${pl} (fixes hunger)${def.risk ? " (risky climb)" : ""}`, def.cost,
        2.6 * u(n.hunger) + 0.05 + bad - (def.risk ? 0.3 : 0) - penalty, { patch: p.id },
        (c) => {
          c.needs.hunger = Math.max(0, c.needs.hunger - food.hunger * eatN);
          c.needs.thirst = Math.max(0, c.needs.thirst - (food.thirst || 0) * eatN);
        }));
    }
    if (space > 0) {
      const got = Math.min(def.yield + toolBonus(ctx.inv, p.kind), amt, space);
      opts.push(opt("gather", `gather-${name}`, `gather ${name} at the ${pl} (+${got})`, def.cost,
        gatherScore(sim, p.kind, n, wanted) - (p.poisonous && tr.wits >= 6 ? 2 : 0) - penalty * 1.5, { patch: p.id },
        (c) => { c.inv[p.item] = (c.inv[p.item] || 0) + got; }));
    }
  }

  // --- things to do with what I carry ------------------------------------
  const fireNear = world.fires.some((f) => f.ticks > 0 && Math.hypot(f.x - ctx.x, f.y - ctx.y) < D(12)) || rackNear(engine, sim, ctx.x, ctx.y);
  for (const [item, count] of Object.entries(ctx.inv)) {
    if (!count) continue;
    const food = FOOD[item];
    if (food && n.hunger >= CONFIG.eatFrom) {
      const name = itemName(item, sim);
      const bad = item === "toadstools" && tr.wits >= 6 ? -3 : 0;
      const label = fireNear ? `roast and eat ${name} by the fire (fixes hunger well, carrying ${count})` : `eat ${name} I carry (fixes hunger, ${count} left)`;
      opts.push(opt("eat", fireNear ? `roast-${name}` : `eat-my-${name}`, label, 1, 2.4 * u(n.hunger) + (fireNear ? 0.3 : 0) + bad, { item, cooked: fireNear },
        (c) => {
          c.inv[item]--;
          c.needs.hunger = Math.max(0, c.needs.hunger - food.hunger * (fireNear ? 2 : 1));
          c.needs.thirst = Math.max(0, c.needs.thirst - (food.thirst || 0));
        }));
    }
  }
  if (ctx.inv.water && n.thirst >= CONFIG.drinkFrom) {
    opts.push(opt("sip", "drink-from-waterskin", `drink from my waterskin (quenches thirst, ${ctx.inv.water} left)`, 1, 2.8 * u(n.thirst),
      {}, (c) => { c.inv.water--; c.needs.thirst = Math.max(0, c.needs.thirst - 30); }));
  }
  if (ctx.inv.waterskin && (ctx.inv.water || 0) < 3 && nearFresh(world, ctx.x, ctx.y, Math.round(D(3)))) {
    opts.push(opt("fill", "fill-waterskin", "fill my waterskin (3 drinks for later)", 1, 0.5 + (3 - (ctx.inv.water || 0)) * 0.2,
      {}, (c) => { c.inv.water = 3; }));
  }
  if (ctx.inv.herbs && n.health < 90) {
    opts.push(opt("herbs", "chew-herbs", "chew healing herbs (heals wounds)", 1, (100 - n.health) / 40, {},
      (c) => { c.inv.herbs--; c.needs.health = Math.min(100, c.needs.health + 20); }));
  }
  const wantedNow = siteNeeds(engine, sim, {});
  for (const [id, r] of Object.entries(RECIPES)) {
    if (!Object.entries(r.needs).every(([k, v]) => (ctx.inv[k] || 0) >= v)) continue;
    if (r.requires && !ctx.inv[r.requires]) continue;
    if (r.tool && ctx.inv[id]) continue;
    if (id === "fire" && fireNear) continue;
    // One weapon is enough, and materials a building site is waiting for are better spent there.
    let score = 0.3 + (g === "toolmaker" ? 1 : 0);
    if (id === "spear") score += (g === "fisher" ? 1.3 : 0) + 0.3;
    if (id === "net") score += g === "fisher" ? 1.1 : ctx.inv.spear ? -0.6 : 0;
    if (id === "axe") score += g === "builder" ? 0.9 : 0.2;
    if (id === "knife") score -= 0.1;
    if (id === "club") score += -0.3 + (tr.temper + tr.courage - 10) * 0.05 + (ctx.inv.spear ? -2 : 0) + contested(engine, sim) * 0.3;
    if (id === "waterskin") score += 0.2;
    if (r.tool && Object.keys(r.needs).some((k) => wantedNow[k])) score -= 0.9;
    if (id === "fire") score = (dusk ? 1.6 : 0.3) + (g === "firekeeper" ? 1.3 : 0) + (n.warmth < 50 ? 1 : 0);
    const what = r.place ? `build a ${r.label} here` : `make a ${r.label}`;
    const uses = Object.entries(r.needs).map(([k, v]) => `${v} ${k}`).join(", ");
    opts.push(opt("craft", r.place ? `build-${id}` : `make-${id}`, `${what} (uses ${uses}${r.what ? `; ${r.what}` : ""})`, r.cost, score, { recipe: id },
      (c) => {
        for (const [k, v] of Object.entries(r.needs)) c.inv[k] -= v;
        if (r.tool) c.inv[id] = 1;
      }));
  }

  // --- rest and sleep -----------------------------------------------------
  opts.push(opt("rest", "rest", "rest a while (restores some energy)", 2, (100 - n.energy) / 70, {},
    (c) => { c.needs.energy = Math.min(100, c.needs.energy + 10); }));
  if (night || n.energy < 30) {
    const atHome = ctx.home && Math.hypot(ctx.home.x - ctx.x, ctx.home.y - ctx.y) < D(8);
    const label = (night ? (atHome ? "sleep in my shelter until morning" : "sleep here until morning") : "take a long nap") + " (restores energy)";
    const score = (night ? 2.2 : 1.4) + (100 - n.energy) / 100 + (atHome ? 0.6 : 0) + (fireNear ? 0.3 : 0);
    opts.push(opt("sleep", "sleep", label, ctx.left, score, { atHome }, (c) => { c.needs.energy = 100; }));
  }

  // --- walking somewhere --------------------------------------------------
  // Search far enough to plan multi-turn trips; walks longer than this turn's points
  // become "head toward" options that go as far as the points allow.
  const field = dijkstra(world, ctx.x, ctx.y, CONFIG.maxTripPoints * CONFIG.pxPerPoint);
  const moves = [];
  for (const { p, m, d } of far) {
    const path = pathTo(field, p.ax, p.ay);
    if (!path) continue;
    const def = RES[p.kind];
    const amt = Math.floor(m.amount);
    const empty = p.kind !== "water" && amt <= 0;
    if (empty && !def.regen) continue;
    let base;
    if (p.kind === "water") base = 2.6 * u(n.thirst) + 0.1;
    else if (FOOD[p.item]) base = (empty ? 0.3 : 1) * (2 * u(n.hunger) + 0.1);
    else base = gatherScore(sim, p.kind, n, wanted) * (empty ? 0.2 : 0.7);
    if (def && def.needs && !def.needs.some((k) => ctx.inv[k])) base *= 0.2;
    const theirs = p.claim && !friendlyTo(engine, sim, p.claim);
    if (theirs && n.hunger < 70) {
      base *= 0.6 + 0.4 * u(n.hunger);
      if (warnedOff(engine, sim, engine.camps.find((c) => c.id === p.claim.camp))) base *= 0.3;
    }
    const score = base / (1 + path.cost / 16);
    const goName = `${p.kind === "water" ? p.label : itemName(p.item, sim)} ${dirName(p.ax - ctx.x, p.ay - ctx.y)}`;
    const why = p.kind === "water" ? " to drink (quenches thirst)" : FOOD[p.item] ? ` to eat ${itemName(p.item, sim)} (fixes hunger)` : "";
    // Distance, direction and amount are in the "I remember" list; the name has the direction.
    const owner = p.claim ? (ownsClaim(sim, p) ? ` (${our}s)`.replace("mys", "mine") : ` (${claimWho(engine, p)}'s)`) : "";
    const where = `${patchLabel(p, sim)}${owner}${why}${empty ? " (was empty)" : ""}`;
    if (path.cost <= ctx.left) {
      moves.push({
        kind: p.kind,
        o: opt("move", `go-${goName}`, `walk to the ${where}`, path.cost, score, { path: path.points, patch: p.id },
          (c) => { c.x = p.ax; c.y = p.ay; }),
      });
    } else {
      // Only worth it if this turn covers a real stretch of the trip.
      if (ctx.left < 3) continue;
      const part = truncatePath(path, ctx.left);
      if (!part || part.cost < 3) continue;
      const [ex, ey] = part.end;
      moves.push({
        kind: p.kind,
        o: opt("move", `go-${goName}`, `head toward the ${where}, ${path.cost} pts away`, part.cost, score * 0.9,
          { path: part.points, patch: p.id }, (c) => { c.x = ex; c.y = ey; }),
      });
    }
  }
  const home = ctx.home;
  if (home && Math.hypot(home.x - ctx.x, home.y - ctx.y) >= D(8)) {
    const path = pathTo(field, home.x, home.y);
    if (path && path.cost <= ctx.left) {
      moves.push({
        kind: "home",
        o: opt("move", "go-home", `walk home to ${our} shelter, ${dirName(home.x - ctx.x, home.y - ctx.y)}`, path.cost,
          (dusk ? 1.8 : 0.3) / (1 + path.cost / 10), { path: path.points },
          (c) => { c.x = home.x; c.y = home.y; }),
      });
    }
  }
  // Back to camp: to bring materials to a site, fill the store, or eat from it.
  for (const camp of campsOf(engine, sim)) {
    const sites = buildingsIn(engine, camp).filter((b) => !b.done && !b.ruined);
    const site = sites.find((b) => supply(engine, b, ctx.inv, true) > 0);
    const brings = !!site;
    // With materials, head for the site itself; otherwise for the middle of the camp.
    const tx = brings ? site.x : camp.x, ty = brings ? site.y : camp.y;
    if (Math.hypot(tx - ctx.x, ty - ctx.y) < (brings ? D(6) : camp.r * 0.6)) continue;
    const path = pathTo(field, tx, ty);
    if (!path) continue;
    const store = storeOf(engine, camp);
    const load = Object.values(depositable(ctx.inv)).reduce((a, v) => a + v, 0);
    const eat = store && storeFood(store) && n.hunger >= 40;
    const why = brings ? " with materials for the building" : eat ? " to eat from the store" : store && load >= 3 ? " to fill the store" : "";
    let score = 0.25 + (brings ? 1.3 + (g === "builder" ? 0.6 : 0) : 0) + (eat ? 2 * u(n.hunger) : 0) + (store && load >= 3 ? 0.3 + load / 12 : 0) + (dusk && !home ? 0.8 : 0);
    score /= 1 + path.cost / 30;
    const where = campLabel(engine, camp, sim);
    if (path.cost <= ctx.left) {
      moves.push({ kind: "camp", o: opt("move", `go-camp-${dirName(tx - ctx.x, ty - ctx.y)}`, `walk back to ${where}${why}, ${dirName(tx - ctx.x, ty - ctx.y)}`, path.cost, score, { path: path.points }, (c) => { c.x = tx; c.y = ty; }) });
    } else if (ctx.left >= 3) {
      const part = truncatePath(path, ctx.left);
      if (!part || part.cost < 3) continue;
      const [ex, ey] = part.end;
      moves.push({ kind: "camp", o: opt("move", `go-camp-${dirName(tx - ctx.x, ty - ctx.y)}`, `head back toward ${where}${why}, ${path.cost} pts away`, part.cost, score * 0.9, { path: part.points }, (c) => { c.x = ex; c.y = ey; }) });
    }
  }
  for (const f of world.fires) {
    if (f.ticks <= 0 || Math.hypot(f.x - sim.x, f.y - sim.y) > CONFIG.viewRadius) continue;
    if (Math.hypot(f.x - ctx.x, f.y - ctx.y) < D(10)) continue;
    const path = pathTo(field, f.x, f.y);
    if (!path || path.cost > ctx.left) continue;
    moves.push({
      kind: "fire",
      o: opt("move", `go-fire-${f.ownerName}`, `walk to ${f.ownerName}'s campfire, ${dirName(f.x - ctx.x, f.y - ctx.y)}`, path.cost,
        (dusk ? 1 + u(100 - n.warmth) : 0.2) / (1 + path.cost / 10), { path: path.points },
        (c) => { c.x = f.x; c.y = f.y; }),
    });
  }
  // Keep the two best moves per kind of place.
  moves.sort((a, b) => b.o.score - a.o.score);
  const perKind = {};
  for (const m of moves) {
    perKind[m.kind] = (perKind[m.kind] || 0) + 1;
    if (perKind[m.kind] <= 2) opts.push(m.o);
  }

  // --- exploring ----------------------------------------------------------
  const knowsWater = [...sim.places.values()].some((m) => world.patches[m.id].kind === "water");
  const reach = Math.max(D(24), Math.min(D(64), ctx.left * CONFIG.pxPerPoint * 0.7));
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    let tx = ctx.x + dx * reach, ty = ctx.y + dy * reach;
    let ok = false;
    for (let k = 0; k < 6 && !ok; k++) {
      if (isPassable(world, tx, ty)) ok = true;
      else { tx -= dx * reach * 0.15; ty -= dy * reach * 0.15; }
    }
    if (!ok || Math.hypot(tx - ctx.x, ty - ctx.y) < D(12)) continue;
    const path = pathTo(field, tx, ty);
    if (!path || path.cost > ctx.left) continue;
    const unexplored = !isExplored(sim, world, tx, ty);
    const score = 0.3 + (g === "explorer" ? 1.3 : 0) + (unexplored ? 0.4 : -0.2) + (knowsWater ? 0 : 1.2 * u(n.thirst)) - path.cost / 30;
    opts.push(opt("explore", `explore-${dirName(dx, dy)}`, unexplored ? "into unexplored land" : "over land I have seen", path.cost, score,
      { path: path.points }, (c) => { c.x = tx; c.y = ty; }));
  }

  // --- other castaways ------------------------------------------------------
  if (CONFIG.social) opts.push(...socialOptions(sim, engine, ctx, opt));

  // --- assemble -----------------------------------------------------------
  for (let i = opts.length - 1; i >= 0; i--) {
    if (opts[i].type !== "sleep" && opts[i].cost > ctx.left) opts.splice(i, 1);
  }
  opts.sort((a, b) => b.score - a.score);
  // Need scores decide which options make the cut; the order is shuffled, because small
  // models lean heavily on whatever is listed first.
  const kept = opts.slice(0, CONFIG.menuMax - 1);
  const cut = opts.slice(CONFIG.menuMax - 1);
  if (CONFIG.shuffleMenu) {
    for (let i = kept.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [kept[i], kept[j]] = [kept[j], kept[i]];
    }
  }
  const end = opt("end", "wait", "end turn (wait and rest)", 0, 0.15, {});
  kept.push(end);
  // Names must be unique: a second "go-berries-north" becomes "go-berries-north-2".
  const seen = new Map();
  for (const o of kept) {
    const k = (seen.get(o.name) || 0) + 1;
    seen.set(o.name, k);
    if (k > 1) o.name = `${o.name}-${k}`;
  }
  kept.cut = cut.map((o) => o.label);
  return kept;
}

// What my camps' open sites still lack, beyond what I carry and what their stores hold.
function siteNeeds(engine, sim, inv) {
  const out = {};
  for (const camp of campsOf(engine, sim)) {
    const store = storeOf(engine, camp);
    for (const b of buildingsIn(engine, camp)) {
      if (b.done || b.ruined) continue;
      for (const [k, v] of Object.entries(missing(b))) {
        const left = v - (inv[k] || 0) - ((store && store.items[k]) || 0);
        if (left > 0) out[k] = (out[k] || 0) + left;
      }
    }
  }
  return out;
}

const toolBonus = (inv, kind) => Object.entries(TOOL_BONUS[kind] || {}).reduce((a, [tool, n]) => a + (inv[tool] ? n : 0), 0);
export { toolBonus };

// How badly a camp wants each building, or null when it can't have another.
function siteWant(engine, sim, camp, kind, ctx) {
  const n = ctx.needs, g = sim.goal.id;
  const all = buildingsIn(engine, camp);
  const have = all.filter((b) => b.kind === kind).length;
  const band = bandOf(engine, sim);
  const size = band ? bandMembers(engine, band).length : 1;
  const builder = g === "builder" ? 0.8 : 0;
  switch (kind) {
    case "shelter": return have >= Math.ceil(size / 3) ? null : 1.2 + builder + (g === "builder" && !have ? 1 : 0) + (ctx.home ? -0.8 : 0);
    case "store": return have ? null : 0.6 + (size > 1 ? 0.6 : 0) + builder * 0.5 + (g === "hoarder" ? 0.6 : 0);
    case "garden": return have >= 2 ? null : 0.5 + contested(engine, sim) * 0.8 + u(n.hunger) * 0.5 + builder * 0.5;
    case "rack": return have ? null : 0.3 + (g === "fisher" ? 0.6 : 0) + builder * 0.3;
    case "palisade": {
      if (have) return null;
      const trouble = sim.log.some((l) => engine.tick - l.tick < CONFIG.dayTicks && /drove|took .* from our|attacked me|stealing/.test(l.text));
      return 0.2 + (trouble ? 0.8 : 0) + (g === "protector" ? 0.6 : 0) + (size >= 3 ? 0.3 : 0) + builder * 0.3;
    }
    case "watchtower": return have ? null : 0.2 + (g === "protector" ? 0.5 : 0) + contested(engine, sim) * 0.4 + (size >= 3 ? 0.3 : 0);
    case "totem": return have ? null : 0.3 + (g === "leader" ? 0.9 : 0) + contested(engine, sim) * 0.5;
  }
  return null;
}

// Camp life: plant a camp, start a building, bring materials and labour, use the store,
// or take from someone else's.
function campOptions(sim, engine, ctx, opts) {
  const n = ctx.needs, g = sim.goal.id, tr = sim.traits;
  const camp = campAt(engine, ctx.x, ctx.y);
  const mine = camp && holds(sim, camp);
  const band = bandOf(engine, sim);

  if (!camp && canFoundCamp(engine, sim, ctx.x, ctx.y)) {
    const near = [...sim.places.values()].map((m) => engine.world.patches[m.id])
      .filter((p) => Math.hypot(p.ax - ctx.x, p.ay - ctx.y) <= D(CONFIG.campBaseR) && !p.claim);
    const foodNear = near.filter((p) => FOOD[p.item] && !p.poisonous);
    const water = near.some((p) => p.kind === "water") || nearFresh(engine.world, ctx.x, ctx.y, Math.round(D(16)));
    const names = [...new Set(foodNear.map((p) => itemName(p.item, sim)))].slice(0, 3);
    const has = campsOf(engine, sim).length;
    const score = 0.1 + foodNear.length * 0.3 + (water ? 0.4 : 0) + (band ? 0.5 : -0.2) + (g === "leader" || g === "builder" ? 0.6 : 0) +
      (g === "hoarder" || g === "protector" ? 0.3 : 0) + contested(engine, sim) * 0.5 - has * 0.8 + (10 - tr.generosity) * 0.02;
    opts.push(opt("camp", "set-up-camp", `set up camp here for ${band ? band.name : "myself"} (the land around becomes ${band ? "ours" : "mine"}${names.length ? `: ${names.join(", ")}` : ""}${water ? ", water close" : ""})`, 3,
      score, {}));
  }

  if (mine) {
    const all = buildingsIn(engine, camp);
    const sites = all.filter((b) => !b.done && !b.ruined);
    // Start a building: one open site at a time per camp.
    if (sites.length < 1) {
      const wants = Object.keys(BUILDINGS).map((k) => ({ k, s: siteWant(engine, sim, camp, k, ctx) })).filter((x) => x.s != null)
        .sort((a, b) => b.s - a.s).slice(0, 2);
      for (const { k, s } of wants) {
        const d = BUILDINGS[k];
        opts.push(opt("site", `start-${k}`, `start building a ${d.label} ${k === "palisade" ? "around" : "in"} ${campLabel(engine, camp, sim)} (needs ${missingWords(d.needs)}; ${d.what})`, 2,
          s, { kind: k, camp: camp.id }));
      }
    }
    // Work on a site close by: materials first (from hands, then the store), then labour.
    for (const b of sites) {
      const d = BUILDINGS[b.kind];
      const dist = Math.hypot(b.x - ctx.x, b.y - ctx.y);
      if (dist > D(8) && b.kind !== "palisade") continue;
      const brings = supply(engine, b, ctx.inv, true);
      const lacks = missing(b);
      const after = { ...lacks };
      // what is still missing once I've brought what I can
      const inv = { ...ctx.inv }, store = storeOf(engine, camp);
      for (const k of Object.keys(after)) after[k] = Math.max(0, after[k] - (inv[k] || 0) - ((store && store.items[k]) || 0));
      const stillLacks = Object.fromEntries(Object.entries(after).filter(([, v]) => v > 0));
      const canWork = Object.keys(stillLacks).length === 0;
      if (!brings && !canWork) continue;
      const cost = Math.min(ctx.left, 6);
      if (cost < 2) continue;
      const left = Math.max(0, Math.ceil(d.work - b.work));
      const label = canWork
        ? `work on ${campLabel(engine, camp, sim).replace(/ camp$/, "")} ${d.label} (${left} work left${brings ? ", bringing the last materials" : ""})`
        : `bring materials to the ${d.label} site (still needs ${missingWords(stillLacks)} after this)`;
      opts.push(opt("build", `build-${b.kind}`, label, cost,
        0.7 + (canWork ? 0.4 : 0) + (g === "builder" ? 1 : 0) + (band ? 0.2 : 0) + (b.kind === "shelter" && !ctx.home ? 0.5 : 0) + tr.generosity * 0.02,
        { building: b.id }, (c) => { for (const [k, v] of Object.entries(lacks)) { const t = Math.min(v, c.inv[k] || 0); if (t) c.inv[k] -= t; } }));
    }
  }

  // Stores close by: mine to fill and eat from, someone else's to raid.
  for (const b of engine.world.buildings) {
    if (b.kind !== "store" || !b.done || Math.hypot(b.x - ctx.x, b.y - ctx.y) > D(6)) continue;
    const ours = holds(sim, b);
    if (ours) {
      const dep = depositable(ctx.inv);
      const count = Object.values(dep).reduce((a, v) => a + v, 0);
      if (count >= 2) {
        const what = Object.keys(dep).slice(0, 3).join(", ");
        opts.push(opt("deposit", "fill-store", `put ${count} things in ${sim.band != null ? "our" : "my"} store (${what})`, 1,
          0.3 + count / 10 + tr.generosity * 0.04 + (band ? 0.3 : 0) + (g === "hoarder" ? 0.3 : 0), { building: b.id },
          (c) => { for (const [k, v] of Object.entries(dep)) { c.inv[k] -= v; if (!c.inv[k]) delete c.inv[k]; } }));
      }
      const food = storeFood(b);
      if (food && n.hunger >= CONFIG.eatFrom) {
        const smoked = rackNear(engine, sim, ctx.x, ctx.y);
        opts.push(opt("storeEat", `eat-stored-${food}`, `eat ${food} from ${sim.band != null ? "our" : "my"} store${smoked ? ", smoked on the rack" : ""} (fixes hunger, ${b.items[food]} there)`, 1,
          2.5 * u(n.hunger) + 0.1, { building: b.id, item: food, cooked: smoked },
          (c) => { c.needs.hunger = Math.max(0, c.needs.hunger - FOOD[food].hunger * (smoked ? 2 : 1)); }));
      }
    } else {
      const loot = storeBest(b);
      if (!loot || carried(ctx.inv) >= capacity(sim)) continue;
      const who = b.camp == null ? "the abandoned" : `${holderName(engine, b)}'s`;
      const friendly = friendlyTo(engine, sim, b);
      if (friendly) continue;
      const watcher = engine.sims.find((o) => o.alive && holds(o, b) && Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.viewRadius);
      opts.push(opt("raid", `take-from-store`, `take ${loot} from ${who} store${watcher ? ` (${watcher.name} is watching)` : ""}`, 2,
        (b.camp == null ? 1 : -0.1 + (10 - tr.generosity) * 0.05 + u(n.hunger) * (FOOD[loot] ? 1.2 : 0.2) - (watcher ? 0.6 + (10 - tr.courage) * 0.05 : 0)),
        { building: b.id, item: loot }, (c) => { c.inv[loot] = (c.inv[loot] || 0) + Math.min(3, b.items[loot]); }));
    }
  }
}

export function applyOption(o, ctx) {
  if (o.type === "sleep" || o.type === "end") {
    ctx.steps.push(o.name);
    ctx.left = 0;
    return;
  }
  ctx.left -= o.cost;
  ctx.tickAt += o.cost;
  if (o.project) o.project(ctx);
  ctx.steps.push(o.name);
}

// What could come right after option `o`: the best few options of the menu as it would be
// once `o` is done. Lets one model call plan two steps. Ending the turn is left out: the
// small model picked "then wait" for almost half its answers, so it stays a full choice.
// Sleeping is left out for the same reason.
export function followUps(sim, engine, ctx, o) {
  if (o.type === "end" || o.type === "sleep") return [];
  const c = { ...ctx, inv: { ...ctx.inv }, needs: { ...ctx.needs }, steps: ctx.steps.slice() };
  applyOption(o, c);
  if (c.left <= 0) return [];
  const menu = buildMenu(sim, engine, c);
  return menu.filter((m) => m.type !== "end" && m.type !== "sleep").sort((a, b) => b.score - a.score).slice(0, CONFIG.followUps);
}

export function exploredIndex(world, x, y) {
  const G = CONFIG.exploreCell, E = Math.ceil(world.N / G);
  const cx = Math.max(0, Math.min(E - 1, Math.floor(x / G)));
  const cy = Math.max(0, Math.min(E - 1, Math.floor(y / G)));
  return cy * E + cx;
}
export function isExplored(sim, world, x, y) {
  return !!(sim.explored && sim.explored[exploredIndex(world, x, y)]);
}
