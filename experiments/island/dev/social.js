// Relationships, bands and the social actions: talk, lie, gift, trade, alliances,
// helping, stealing and fights. Menus offer these; code resolves what happens.

import { CONFIG, D } from "./config.js";
import { FOOD, TOOLS, RES, itemName } from "./data.js";
import { dirName } from "./world.js";
import { addLog } from "./sim.js";
import { patchLabel } from "./actions.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const u = (v) => clamp(v, 0, 100) / 100;

// --- relationships ------------------------------------------------------------------
export function rel(sim, other) {
  const id = typeof other === "number" ? other : other.id;
  let r = sim.rel.get(id);
  if (!r) { r = { aff: 0, trust: 50, met: null }; sim.rel.set(id, r); }
  return r;
}

export function feel(sim, other, dAff, dTrust = 0) {
  const r = rel(sim, other);
  r.aff = clamp(r.aff + dAff, -100, 100);
  r.trust = clamp(r.trust + dTrust, 0, 100);
  return r;
}

export function relWords(sim, other) {
  const r = sim.rel.get(other.id);
  if (!r) return "a stranger";
  const a = r.aff;
  let w = a >= 60 ? "a close friend" : a >= 25 ? "a friend" : a >= 5 ? "someone I like" : a > -10 ? "someone I barely know" : a > -40 ? "someone I dislike" : "my enemy";
  if (r.trust < 25) w += " I don't trust";
  else if (r.trust > 75 && a > 0) w += " I trust";
  return w;
}

// --- bands --------------------------------------------------------------------------
const BAND_A = ["Driftwood", "Salt", "Coral", "Lantern", "Gull", "Tide", "Ember", "Reef", "Palm", "Shell", "Storm", "Flint"];
const BAND_B = ["Crew", "Band", "Circle", "Kin", "Camp", "Company", "Watch", "Clan"];

export function bandOf(engine, sim) {
  return sim.band != null ? engine.bands.find((b) => b.id === sim.band) || null : null;
}

export function sameBand(a, b) {
  return a.band != null && a.band === b.band;
}

export function bandMembers(engine, band) {
  return engine.sims.filter((s) => s.alive && s.band === band.id);
}

function newBand(engine) {
  const taken = new Set(engine.bands.map((b) => b.name));
  let name;
  for (let i = 0; i < 40; i++) {
    name = `the ${engine.rng.pick(BAND_A)} ${engine.rng.pick(BAND_B)}`;
    if (!taken.has(name)) break;
  }
  const band = { id: engine.nextBandId++, name, leader: null, founded: engine.tick };
  engine.bands.push(band);
  return band;
}

// The leader is the member the others like most.
export function electLeader(engine, band) {
  const members = bandMembers(engine, band);
  if (!members.length) { band.leader = null; return; }
  let best = members[0], bestScore = -Infinity;
  for (const m of members) {
    let s = 0;
    for (const o of members) if (o !== m) s += rel(o, m).aff;
    if (s > bestScore) { bestScore = s; best = m; }
  }
  if (band.leader !== best.id) {
    const was = band.leader;
    band.leader = best.id;
    if (was != null && members.length > 1) engine.emit("band", `${best.name} now leads ${band.name}`, best);
  }
}

export function joinBand(engine, a, b) {
  // a proposed, b accepted. Whoever already has a band brings the other in.
  let band = bandOf(engine, a) || bandOf(engine, b);
  const fresh = !band;
  if (!band) {
    band = newBand(engine);
    band.leader = a.id;
  }
  for (const s of [a, b]) {
    if (s.band !== band.id) {
      const old = bandOf(engine, s);
      if (old) leaveBand(engine, s, "joined another band");
      s.band = band.id;
    }
  }
  for (const p of engine.world.patches) {
    if (p.claim && p.claim.band == null && (p.claim.sim === a.id || p.claim.sim === b.id)) p.claim.band = band.id;
  }
  for (const m of bandMembers(engine, band)) {
    if (m.goal.id === "leader" && m.id === band.leader) m.needs.purpose = Math.min(100, m.needs.purpose + 30);
  }
  electLeader(engine, band);
  return { band, fresh };
}

export function leaveBand(engine, sim, why) {
  const band = bandOf(engine, sim);
  if (!band) return;
  sim.band = null;
  addLog(sim, engine.tick, `left ${band.name} (${why})`, 0.8);
  engine.emit("band", `${sim.name} left ${band.name}`, sim);
  const rest = bandMembers(engine, band);
  if (rest.length <= 1) {
    for (const r of rest) { r.band = null; addLog(r, engine.tick, `${band.name} broke up`, 0.7); }
    engine.bands = engine.bands.filter((b) => b !== band);
    engine.emit("band", `${band.name} broke up`, sim);
  } else electLeader(engine, band);
}

// --- claims: a band (or a loner) says a patch is theirs ---------------------------------
export function ownsClaim(sim, p) {
  return !!p.claim && (p.claim.band != null ? sim.band === p.claim.band : p.claim.sim === sim.id);
}

export function claimOwners(engine, p) {
  return p.claim ? engine.sims.filter((s) => s.alive && ownsClaim(s, p)) : [];
}

// "the Salt Crew" or "Gus"
export function claimWho(engine, p) {
  if (!p.claim) return null;
  if (p.claim.band != null) {
    const b = engine.bands.find((x) => x.id === p.claim.band);
    if (b) return b.name;
  }
  const s = engine.sims.find((x) => x.id === p.claim.sim);
  return s ? s.name : "someone";
}

export function claimsOf(engine, sim) {
  return engine.world.patches.filter((p) => ownsClaim(sim, p));
}

// Patches of mine (or my band's) that this other castaway is standing on.
export function intrudedClaim(engine, sim, o) {
  return engine.world.patches.find((p) => p.claim && ownsClaim(sim, p) && !ownsClaim(o, p) &&
    Math.hypot(o.x - p.ax, o.y - p.ay) <= p.r + D(4)) || null;
}

const awake = (s) => !(s.turn && s.turn.cur && s.turn.cur.st.type === "sleep");

// Someone took from a claimed patch: owners who see it take it badly.
export function poached(engine, sim, p, item, n) {
  const t = engine.tick, who = claimWho(engine, p);
  const watchers = claimOwners(engine, p).filter((o) => awake(o) && Math.hypot(o.x - sim.x, o.y - sim.y) <= CONFIG.viewRadius);
  addLog(sim, t, `took ${n} ${item} from ${who}'s ${p.label}${watchers.length ? ` while ${watchers[0].name} watched` : ""}`, watchers.length ? 0.7 : 0.5);
  for (const o of watchers) {
    feel(o, sim, -12, -10);
    o.flags.sawPoach = o.flags.sawPoach || {};
    const last = o.flags.sawPoach[sim.id] ?? -1e9;
    o.flags.sawPoach[sim.id] = t;
    if (t - last < 40) continue;
    addLog(o, t, `saw ${sim.name} take ${item} from our ${p.label}`, 0.8);
    if (o.turn && o.turn.cur && !["attack", "driveoff", "steal"].includes(o.turn.cur.st.type)) engine.interrupt(o, `${sim.name} is taking from our ${p.label}`);
  }
  if (watchers.length && t - (p.claim.lastPoachEvent ?? -1e9) > 60) {
    p.claim.lastPoachEvent = t;
    engine.emit("claim", `${sim.name} took ${item} from ${who}'s ${p.label} under ${watchers[0].name}'s nose`, sim);
  }
}

// An owner tells an intruder to leave. They back off, or stand their ground and it's a fight.
export function driveOff(engine, sim, o, p) {
  const t = engine.tick, rng = engine.rng;
  const allies = (s) => engine.sims.filter((x) => x !== s && x.alive && sameBand(x, s) && Math.hypot(x.x - s.x, x.y - s.y) < D(15)).length;
  const power = (s) => s.traits.strength + (s.inv.spear ? 3 : 0) + allies(s) * 2 + s.needs.health / 25;
  const backP = clamp(0.5 + (power(sim) + 2 - power(o)) * 0.07 - (o.traits.courage - 5) * 0.06 - (o.needs.hunger > 80 ? 0.25 : 0) + (rel(o, sim).aff > 20 ? 0.2 : 0), 0.1, 0.92);
  const who = claimWho(engine, p);
  if (rng.chance(backP)) {
    o.flags.warned = o.flags.warned || {};
    o.flags.warned[p.id] = t;
    feel(o, sim, -15, -10); feel(sim, o, -5);
    addLog(sim, t, `drove ${o.name} off our ${p.label}`, 0.8);
    addLog(o, t, `${sim.name} drove me off ${who}'s ${p.label}`, 0.9);
    engine.emit("claim", `${sim.name} drove ${o.name} off ${who}'s ${p.label}`, sim);
    if (o.turn) engine.interrupt(o, `${sim.name} drove me off the ${p.label}`);
    return { left: true };
  }
  addLog(sim, t, `${o.name} refused to leave our ${p.label}`, 0.8);
  addLog(o, t, `refused to leave the ${p.label} when ${sim.name} told me to`, 0.85);
  engine.emit("claim", `${o.name} refused to leave ${who}'s ${p.label}, and ${sim.name} fought for it`, sim);
  fight(engine, sim, o, 2);
  return { left: false };
}

// A band mate's shelter counts as home.
export function homeFor(engine, sim) {
  if (sim.home) return sim.home;
  if (sim.band == null) return null;
  return engine.world.shelters.find((s) => {
    const o = engine.sims.find((x) => x.id === s.owner);
    return o && o.band === sim.band;
  }) || null;
}

// --- what to offer -----------------------------------------------------------------
const VALUE = { flint: 6, spear: 8, basket: 6, fish: 3, eggs: 3, coconuts: 3, shellfish: 2, berries: 2, mushrooms: 2, roots: 1, herbs: 3, flowers: 1, wood: 1, fibre: 1, stone: 1, toadstools: 0 };
export const itemValue = (k) => VALUE[k] ?? 1;

function giftItem(inv) {
  if (inv.flowers) return "flowers";
  const food = Object.keys(inv).filter((k) => inv[k] > 0 && FOOD[k] && k !== "toadstools");
  if (food.length) return food.sort((a, b) => itemValue(b) - itemValue(a))[0];
  const any = Object.keys(inv).filter((k) => inv[k] > 0 && !TOOLS.has(k));
  return any[0] || null;
}

// I give what I have most of, for something they have that I want.
function tradeDeal(sim, other, needs) {
  const mine = Object.entries(sim.inv).filter(([k, v]) => v > 0 && !TOOLS.has(k)).sort((a, b) => b[1] - a[1]);
  if (!mine.length) return null;
  const theirs = Object.entries(other.inv).filter(([k, v]) => v > 0 && !TOOLS.has(k) && !sim.inv[k]);
  if (!theirs.length) return null;
  const want = (k) => itemValue(k) + (FOOD[k] && k !== "toadstools" ? needs.hunger / 25 : 0) + (k === "flint" && sim.goal.id === "hoarder" ? 5 : 0);
  theirs.sort((a, b) => want(b[0]) - want(a[0]));
  const [getK] = theirs[0];
  const [giveK, giveHave] = mine[0];
  if (giveK === getK || giveHave < 2) return null;
  const giveN = Math.min(giveHave - 1, Math.max(1, Math.round(itemValue(getK) / Math.max(1, itemValue(giveK)))));
  // Only worth proposing if I clearly gain from it.
  if (want(getK) < itemValue(giveK) * giveN + 1) return null;
  return { give: giveK, giveN, get: getK, getN: 1 };
}

// Something I remember that they don't, chosen by what would help them most.
function placeToShare(engine, sim, other) {
  const w = engine.world;
  let best = null, bs = -Infinity;
  for (const m of sim.places.values()) {
    if (other.places.has(m.id)) continue;
    const p = w.patches[m.id];
    if (p.kind !== "water" && m.amount <= 0) continue;
    let s = p.kind === "water" ? 2 + other.needs.thirst / 30 : RES[p.kind] && FOOD[p.item] ? 1 + other.needs.hunger / 40 : p.kind === "flint" ? 1.5 : 0.5;
    s -= (engine.tick - m.seen) / 400;
    if (s > bs) { bs = s; best = m; }
  }
  return best;
}

// A place I know is picked clean, to send them there for nothing.
function placeToLieAbout(engine, sim, other) {
  for (const m of sim.places.values()) {
    const p = engine.world.patches[m.id];
    if (p.kind === "water" || other.places.has(m.id)) continue;
    if (m.amount <= 1 && FOOD[p.item]) return m;
  }
  return null;
}

// --- menu options ------------------------------------------------------------------
// opt(type, name, label, cost, score, step, project) comes from actions.js.
export function socialOptions(sim, engine, ctx, opt) {
  const out = [];
  const n = ctx.needs, tr = sim.traits, g = sim.goal.id;
  const lonely = (100 - n.social) / 60;
  const others = engine.sims
    .filter((o) => o !== sim && o.alive)
    .map((o) => ({ o, d: Math.hypot(o.x - ctx.x, o.y - ctx.y) }))
    .filter((x) => x.d <= CONFIG.viewRadius)
    .sort((a, b) => a.d - b.d);

  const near = others.filter((x) => x.d <= CONFIG.talkRange).slice(0, 2);
  for (const { o } of near) {
    const r = rel(sim, o);
    const asleep = o.turn && o.turn.cur && o.turn.cur.st.type === "sleep";
    const nm = o.name.toLowerCase();
    const mate = sameBand(sim, o);
    const like = r.aff / 100;

    const sinceTalk = engine.tick - (r.lastTalk ?? -1e9);
    if (!asleep && sinceTalk > 12) {
      const share = placeToShare(engine, sim, o);
      const what = share ? ` and tell them about the ${patchLabel(engine.world.patches[share.id], sim)}` : "";
      out.push(opt("talk", `talk-${nm}`, `talk with ${o.name}${what}`, 1,
        0.35 + tr.sociability * 0.07 + lonely + (g === "leader" ? 0.3 : 0) + (r.met == null ? 0.4 : 0) + (share ? 0.3 : 0) - (sinceTalk < 60 ? 0.6 : 0),
        { target: o.id, place: share ? share.id : null }, (c) => { c.needs.social = Math.min(100, c.needs.social + 15); }));

      const lie = !mate && r.aff <= 0 && tr.generosity <= 5 ? placeToLieAbout(engine, sim, o) : null;
      if (lie) {
        const p = engine.world.patches[lie.id];
        out.push(opt("lie", `lie-${nm}`, `lie to ${o.name}: say the ${patchLabel(p, sim)} (picked clean) is full`, 1,
          0.1 + (10 - tr.generosity) * 0.05 - like + (tr.temper >= 7 ? 0.2 : 0), { target: o.id, place: lie.id }));
      }

      const item = giftItem(ctx.inv);
      if (item && !(FOOD[item] && n.hunger > 60)) {
        out.push(opt("gift", `give-${nm}`, `give ${o.name} 1 ${itemName(item, sim)}`, 1,
          0.15 + tr.generosity * 0.06 + (item === "flowers" ? 0.3 : 0) + (g === "protector" && mate ? 0.5 : 0) + (g === "leader" ? 0.2 : 0) + (r.aff < -30 ? -1 : 0) + (FOOD[item] && o.needs.hunger > 70 ? 0.6 : 0),
          { target: o.id, item }, (c) => { c.inv[item]--; }));
      }

      const deal = engine.tick - (r.lastOffer ?? -1e9) > CONFIG.dayTicks / 4 ? tradeDeal(sim, o, n) : null;
      if (deal) {
        out.push(opt("trade", `trade-${nm}`, `offer ${o.name} ${deal.giveN} ${itemName(deal.give, sim)} for 1 ${itemName(deal.get, sim)}`, 1,
          0.3 + (g === "trader" ? 1.2 : 0) + (FOOD[deal.get] ? n.hunger / 100 : 0) + (deal.get === "flint" && g === "hoarder" ? 1 : 0) + (r.trust - 50) / 100,
          { target: o.id, deal }, (c) => { c.inv[deal.give] -= deal.giveN; c.inv[deal.get] = (c.inv[deal.get] || 0) + 1; }));
      }

      if (!mate && !(sim.band != null && o.band != null) && engine.tick - (r.lastOffer ?? -1e9) > CONFIG.dayTicks / 4) {
        const band = bandOf(engine, sim);
        out.push(opt("ally", `ally-${nm}`, band ? `ask ${o.name} to join ${band.name}` : `propose an alliance with ${o.name}`, 2,
          0.2 + contested(engine, sim) * (0.5 + u(n.hunger)) + (g === "leader" ? 1.2 : 0) + (g === "protector" ? 0.6 : 0) + Math.max(0, r.aff) / 60 + (tr.sociability - 5) * 0.06,
          { target: o.id }));
      }

      const busy = o.turn && o.turn.cur && ["craft", "gather"].includes(o.turn.cur.st.type);
      if (busy) {
        const what = o.turn.cur.st.type === "craft" ? "with their building" : "gather";
        out.push(opt("help", `help-${nm}`, `help ${o.name} ${what}`, 2,
          0.3 + like + (mate ? 0.5 : 0) + (g === "protector" ? 0.4 : 0) + tr.generosity * 0.03,
          { target: o.id }, (c) => { c.needs.social = Math.min(100, c.needs.social + 10); }));
      }
    }

    const claimed = !mate ? intrudedClaim(engine, sim, o) : null;
    if (claimed && !asleep) {
      const our = sim.band != null ? "our" : "my";
      out.push(opt("driveoff", `drive-off-${nm}`, `drive ${o.name} off ${our} ${patchLabel(claimed, sim)}`, 2,
        0.5 + tr.courage * 0.05 + tr.temper * 0.04 + (FOOD[claimed.item] ? 0.4 : 0) + (g === "protector" || g === "leader" || g === "hoarder" ? 0.3 : 0) - Math.max(0, like) * 1.2,
        { target: o.id, patch: claimed.id }));
    }

    if (!mate) {
      const loot = Object.keys(o.inv).filter((k) => o.inv[k] > 0).sort((a, b) => itemValue(b) - itemValue(a))[0];
      if (loot && r.aff <= 10) {
        out.push(opt("steal", `steal-${nm}`, `steal ${itemName(loot, sim)} from ${o.name}${asleep ? " while they sleep" : ""}`, 2,
          -0.1 + (10 - tr.generosity) * 0.05 + (g === "hoarder" ? 0.4 : 0) + (asleep ? 0.5 : 0) - like - (tr.courage < 4 ? 0.3 : 0),
          { target: o.id, item: loot }));
      }
      // Fights need a grudge, or a very short fuse.
      if (r.aff < -15 || r.trust < 20 || (tr.temper >= 8 && r.aff <= 5)) out.push(opt("attack", `attack-${nm}`, `attack ${o.name}${ctx.inv.spear ? " with my spear" : ""}`, 3,
        -0.6 + tr.temper * 0.08 + tr.courage * 0.03 + (r.aff < -40 ? 0.9 : 0) + (r.trust < 20 ? 0.3 : 0) - (asleep ? 0.2 : 0) - Math.max(0, like),
        { target: o.id }));
    }
  }

  // Walk over to someone in sight (one or two, people I like or need first).
  const far = others.filter((x) => x.d > CONFIG.talkRange)
    .map((x) => {
      const intruding = intrudedClaim(engine, sim, x.o);
      return { ...x, intruding, s: lonely + (g === "leader" || g === "trader" ? 0.3 : 0) + rel(sim, x.o).aff / 80 - x.d / 80 + (intruding ? 1 + tr.courage * 0.05 : 0) };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, 2);
  for (const { o, d, s, intruding } of far) {
    const cost = Math.max(1, Math.ceil(d / CONFIG.pxPerPoint));
    if (cost > ctx.left) continue;
    const why = intruding ? `, who is at ${sim.band != null ? "our" : "my"} ${patchLabel(intruding, sim)}` : "";
    out.push(opt("approach", `go-to-${o.name.toLowerCase()}`, `walk over to ${o.name}${why}, ${Math.round(d)} px ${dirName(o.x - ctx.x, o.y - ctx.y)} (${relWords(sim, o)})`, cost,
      0.1 + s, { target: o.id }, (c) => { c.x = o.x; c.y = o.y; }));
  }
  return out;
}

// How much of the island I know is held by others (0..1): a reason to band together.
export function contested(engine, sim) {
  let all = 0, theirs = 0;
  for (const m of sim.places.values()) {
    const p = engine.world.patches[m.id];
    if (p.kind === "water") continue;
    all++;
    if (p.claim && !ownsClaim(sim, p)) theirs++;
  }
  const driven = sim.flags.warned && Object.values(sim.flags.warned).some((t) => engine.tick - t < CONFIG.dayTicks) ? 0.5 : 0;
  return Math.min(1, (all ? (theirs / all) * 2 : 0) + driven);
}

// --- fights --------------------------------------------------------------------------
export function fight(engine, attacker, defender, bonus = 0) {
  const rng = engine.rng, t = engine.tick;
  const allies = (s) => engine.sims.filter((o) => o !== s && o.alive && sameBand(o, s) && Math.hypot(o.x - s.x, o.y - s.y) < D(15)).length;
  const power = (s, def) => s.traits.strength + (s.inv.spear ? 3 : 0) + allies(s) * 2 + s.needs.health / 25 + (def && s.turn && s.turn.cur && s.turn.cur.st.type === "sleep" ? -4 : 0) + rng.range(0, 6);
  const pa = power(attacker, false) + bonus, pd = power(defender, true);
  const [win, lose] = pa >= pd ? [attacker, defender] : [defender, attacker];
  const dmg = 12 + rng.range(0, 14) + (win.inv.spear ? 10 : 0);
  lose.needs.health -= dmg;
  win.needs.health -= rng.range(0, 6);
  lose.lastHarm = `a fight with ${win.name}`;

  feel(defender, attacker, -60, -50);
  feel(attacker, defender, -15);
  addLog(attacker, t, `attacked ${defender.name} and ${win === attacker ? "won" : "lost"}`, 0.95);
  addLog(defender, t, `${attacker.name} attacked me; I ${win === defender ? "fought them off" : "was beaten"}`, 1);
  if (sameBand(attacker, defender)) leaveBand(engine, defender, `${attacker.name} attacked me`);

  let loot = null;
  if (win === attacker) {
    loot = Object.keys(defender.inv).filter((k) => defender.inv[k] > 0).sort((a, b) => itemValue(b) - itemValue(a))[0] || null;
    if (loot) {
      defender.inv[loot]--; if (!defender.inv[loot]) delete defender.inv[loot];
      attacker.inv[loot] = (attacker.inv[loot] || 0) + 1;
    }
  }
  // Witnesses remember it.
  for (const w of engine.sims) {
    if (!w.alive || w === attacker || w === defender) continue;
    if (Math.hypot(w.x - attacker.x, w.y - attacker.y) > CONFIG.viewRadius) continue;
    if (w.turn && w.turn.cur && w.turn.cur.st.type === "sleep") continue;
    feel(w, attacker, sameBand(w, attacker) ? -5 : -20, -15);
    feel(w, defender, 5);
    addLog(w, t, `saw ${attacker.name} attack ${defender.name}`, 0.8);
  }
  engine.emit("fight", `${attacker.name} attacked ${defender.name}${win === attacker ? (loot ? ` and took ${loot}` : " and won") : `, who fought back and won`}`, attacker);
  if (lose.needs.health <= 0) engine.kill(lose, `wounds from ${win.name}`, win);
  if (defender.alive && defender.turn && !(defender.turn.cur && defender.turn.cur.st.type === "sleep")) engine.interrupt(defender, `${attacker.name} attacked me`);
  if (defender.alive && defender.turn && defender.turn.cur && defender.turn.cur.st.type === "sleep") engine.interrupt(defender, `woke up: ${attacker.name} attacked me`);
  return { win, lose, loot };
}

export function steal(engine, thief, victim, item) {
  const t = engine.tick, rng = engine.rng;
  if (!victim.inv[item]) return { ok: false, why: `${victim.name} no longer had any ${item}` };
  const asleep = victim.turn && victim.turn.cur && victim.turn.cur.st.type === "sleep";
  const caughtP = clamp((asleep ? 0.05 : 0.35) + victim.traits.wits * (asleep ? 0.02 : 0.05) - thief.traits.agility * 0.03, 0.03, 0.9);
  const n = Math.min(victim.inv[item], item === "flint" || TOOLS.has(item) ? 1 : 2);
  victim.inv[item] -= n; if (!victim.inv[item]) delete victim.inv[item];
  thief.inv[item] = (thief.inv[item] || 0) + n;
  addLog(thief, t, `stole ${n} ${item} from ${victim.name}`, 0.8);
  const caught = rng.chance(caughtP);
  if (caught) {
    feel(victim, thief, -45, -50);
    addLog(victim, t, `caught ${thief.name} stealing my ${item}`, 0.95);
    engine.emit("theft", `${victim.name} caught ${thief.name} stealing ${item}`, thief);
    if (asleep) engine.interrupt(victim, `woke up: ${thief.name} was stealing from me`);
  } else {
    victim.flags.missing = { item, tick: t };
    addLog(victim, t, `some of my ${item} went missing`, 0.6);
  }
  return { ok: true, caught, n };
}
