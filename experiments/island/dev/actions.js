// Builds the flat decision menu for a sim's next action, projects each pick onto the
// plan context, and scores options by need (used to order the menu and by the stub decider).

import { CONFIG, D } from "./config.js";
import { RES, FOOD, RECIPES, itemName } from "./data.js";
import { dijkstra, pathTo, truncatePath } from "./path.js";
import { nearFresh, nearSea, dirName, isPassable } from "./world.js";
import { capacity, carried, ageWords } from "./sim.js";
import { socialOptions, homeFor, ownsClaim, claimOwners, claimWho, claimsOf } from "./social.js";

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

function gatherScore(sim, kind, n) {
  const g = sim.goal.id;
  switch (kind) {
    case "wood": return 0.45 + (g === "builder" ? 1 : 0) + (g === "firekeeper" ? 0.7 : 0) + (sim.home ? -0.2 : 0);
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
  const myClaims = claimsOf(engine, sim).length;
  const our = sim.band != null ? "our" : "my";
  for (const { p, m } of here) {
    if (p.kind === "water") continue;
    const def = RES[p.kind];
    const amt = Math.floor(m.amount);
    const name = itemName(p.item, sim);
    const mine = ownsClaim(sim, p);

    // Claims: take an unclaimed patch, or stand guard over one of ours.
    const worth = FOOD[p.item] || ["flint", "wood", "fibre"].includes(p.kind);
    if (worth && !p.poisonous && !p.claim && myClaims < CONFIG.claimsPerBand) {
      const band = sim.band != null ? engine.bands.find((b) => b.id === sim.band) : null;
      const rivals = engine.sims.some((o) => o !== sim && o.alive && !(sim.band != null && o.band === sim.band) && Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.viewRadius);
      opts.push(opt("claim", `claim-${name}`, `claim the ${patchLabel(p, sim)} for ${band ? band.name : "myself"} (others must keep off)`, 2,
        0.15 + (FOOD[p.item] ? 0.35 : 0) + (g === "leader" || g === "hoarder" || g === "protector" ? 0.4 : 0) + (10 - tr.generosity) * 0.04 +
        (band ? 0.3 : 0) + (m.amount < p.max / 2 ? 0.3 : 0) + (rivals ? 0.25 : 0) + u(n.hunger) * 0.3 - myClaims * 0.2,
        { patch: p.id }));
    }
    if (mine) {
      const intruder = engine.sims.find((o) => o.alive && !ownsClaim(o, p) && Math.hypot(o.x - p.ax, o.y - p.ay) <= CONFIG.viewRadius);
      const cost = Math.min(ctx.left, 6);
      if (cost >= 2) opts.push(opt("guard", `guard-${name}`, `guard ${our} ${patchLabel(p, sim)}${intruder ? ` (${intruder.name} is close)` : ""}`, cost,
        0.05 + (intruder ? 0.9 : 0) + (g === "protector" ? 0.5 : 0) + tr.courage * 0.03 + (amt < p.max / 3 ? 0.2 : 0), { patch: p.id }));
    }

    if (amt <= 0) continue;
    if (def.needs && !ctx.inv[def.needs]) continue;
    // Taking from someone else's claim: worse if they're watching or already drove me off.
    let tag = "", penalty = 0;
    if (p.claim && !mine) {
      const watcher = claimOwners(engine, p).find((o) => Math.hypot(o.x - ctx.x, o.y - ctx.y) <= CONFIG.viewRadius &&
        !(o.turn && o.turn.cur && o.turn.cur.st.type === "sleep"));
      const warned = sim.flags.warned && engine.tick - (sim.flags.warned[p.id] ?? -1e9) < CONFIG.dayTicks / 2;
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
      const got = Math.min(def.yield, amt, space);
      opts.push(opt("gather", `gather-${name}`, `gather ${name} at the ${pl} (+${got})`, def.cost,
        gatherScore(sim, p.kind, n) - (p.poisonous && tr.wits >= 6 ? 2 : 0) - penalty * 1.5, { patch: p.id },
        (c) => { c.inv[p.item] = (c.inv[p.item] || 0) + got; }));
    }
  }

  // --- things to do with what I carry ------------------------------------
  const fireNear = world.fires.some((f) => f.ticks > 0 && Math.hypot(f.x - ctx.x, f.y - ctx.y) < D(12));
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
  if (ctx.inv.herbs && n.health < 90) {
    opts.push(opt("herbs", "chew-herbs", "chew healing herbs (heals wounds)", 1, (100 - n.health) / 40, {},
      (c) => { c.inv.herbs--; c.needs.health = Math.min(100, c.needs.health + 20); }));
  }
  for (const [id, r] of Object.entries(RECIPES)) {
    if (!Object.entries(r.needs).every(([k, v]) => (ctx.inv[k] || 0) >= v)) continue;
    if (r.requires && !ctx.inv[r.requires]) continue;
    if (r.tool && ctx.inv[id]) continue;
    if (id === "fire" && fireNear) continue;
    if (id === "shelter" && (sim.home || world.shelters.some((s) => Math.hypot(s.x - ctx.x, s.y - ctx.y) < D(25)))) continue;
    let score = 0.8;
    if (id === "spear") score += (g === "toolmaker" ? 1.2 : 0) + (g === "fisher" ? 1.3 : 0);
    if (id === "basket") score += g === "toolmaker" ? 0.8 : -0.1;
    if (id === "fire") score = (dusk ? 1.6 : 0.3) + (g === "firekeeper" ? 1.3 : 0) + (n.warmth < 50 ? 1 : 0);
    if (id === "shelter") score = 1.4 + (g === "builder" ? 2 : 0);
    const what = r.place ? `build a ${r.label} here` : `make a ${r.label}`;
    const uses = Object.entries(r.needs).map(([k, v]) => `${v} ${k}`).join(", ");
    opts.push(opt("craft", r.place ? `build-${id}` : `make-${id}`, `${what} (uses ${uses})`, r.cost, score, { recipe: id },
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
    else base = gatherScore(sim, p.kind, n) * (empty ? 0.2 : 0.7);
    if (def && def.needs && !ctx.inv[def.needs]) base *= 0.2;
    const theirs = p.claim && !ownsClaim(sim, p);
    if (theirs && n.hunger < 70) {
      base *= 0.6 + 0.4 * u(n.hunger);
      if (sim.flags.warned && engine.tick - (sim.flags.warned[p.id] ?? -1e9) < CONFIG.dayTicks / 2) base *= 0.3;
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
      const whose = home.owner === sim.id ? "my shelter" : `${home.ownerName}'s shelter (my band's)`;
      moves.push({
        kind: "home",
        o: opt("move", "go-home", `walk home to ${whose}, ${dirName(home.x - ctx.x, home.y - ctx.y)}`, path.cost,
          (dusk ? 1.8 : 0.3) / (1 + path.cost / 10), { path: path.points },
          (c) => { c.x = home.x; c.y = home.y; }),
      });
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
