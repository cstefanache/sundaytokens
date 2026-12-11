// The simulation: ticks, needs, perception, turns, plan execution and the adaptive clock.
//
// A turn: the sim gets a budget, then asks the decider for one action at a time (planning
// ahead on a projected copy of itself) while it already carries out the steps picked so far.
// If the plan runs dry while the decider is still thinking, the sim waits; if any sim waits
// longer than CONFIG.maxWaitTicks, the world clock stalls until it gets its answer.

import { CONFIG, D } from "./config.js";
import { RES, FOOD, RECIPES, BUILDINGS, TOOL_BONUS, itemName, T } from "./data.js";
import { createSim, computeBudget, remember, addLog, capacity, carried } from "./sim.js";
import { buildMenu, followUps, applyOption, newPlanCtx, exploredIndex, patchLabel, toolBonus } from "./actions.js";
import { buildPrompt, buildReplyPrompt } from "./prompt.js";
import { alongPath, dijkstra, pathTo } from "./path.js";
import { rel, feel, fight, steal, joinBand, leaveBand, bandOf, sameBand, homeFor, itemValue, ownsClaim, claimOwners, claimWho, poached, driveOff, contested } from "./social.js";
import { holds, allied, intruding, campAt, campLabel, canFoundCamp, foundCamp, lapseCamps, refreshLand, holderName, startSite, work, missing, missingWords, storeOf, depositable, makePact, pactBetween, holders } from "./camps.js";
import { speak, consolidate, whisper, ask, chronicle } from "./mind.js";
import { nearFresh, nearSea, isPassable } from "./world.js";
import { makeRng } from "./rng.js";

export class Engine {
  constructor(world, decider) {
    this.world = world;
    this.decider = decider;
    this.rng = makeRng("sims:" + world.seed);
    this.sims = [];
    this.tick = Math.round(CONFIG.dayTicks * 0.04);
    this.events = [];
    this.speed = 1;
    this.paused = false;
    this.acc = 0;
    this.stalled = false;
    this.tickStamps = [];
    this.flintFound = false;
    this.onEvent = null;
    this.onTick = null;
    this.bands = [];
    this.nextBandId = 1;
    this.nextOfferId = 1;
    this.story = [];           // { day, text, by: "model" | "notes" }, one chapter per day
    this.camps = [];           // { id, band, sim, x, y, r, founded, seen }
    this.pacts = [];           // { a, b, tick }: two band ids
    this.nextCampId = 1;
    this.nextBuildingId = 1;
    this.onStory = null;
  }

  // Chapters whose writing was cut off (the page closed) are written again.
  resumeStory() {
    for (const c of this.story.filter((c) => !c.text)) chronicle(this, c.day);
  }

  simById(id) { return this.sims.find((s) => s.id === id) || null; }
  whisper(sim, text) { whisper(this, sim, text); }
  ask(sim, question) { return ask(this, sim, question); }

  // --- time -----------------------------------------------------------------
  hourAt(tick) { return (6 + ((tick % CONFIG.dayTicks) / CONFIG.dayTicks) * 24) % 24; }
  dayAt(tick) { return Math.floor(tick / CONFIG.dayTicks) + 1; }
  isNightAt(tick) { const h = this.hourAt(tick); return h >= 20 || h < 6; }
  get hour() { return this.hourAt(this.tick); }
  get night() { return this.isNightAt(this.tick); }

  get tps() {
    const now = performance.now();
    while (this.tickStamps.length && now - this.tickStamps[0] > 3000) this.tickStamps.shift();
    return this.tickStamps.length / 3;
  }
  get alpha() { return this.stalled || this.paused ? 1 : Math.min(1, this.acc / CONFIG.tickMs); }
  get thinking() { return this.sims.filter((s) => s.alive && s.turn && s.turn.pending).length; }
  get alive() { return this.sims.filter((s) => s.alive).length; }

  emit(type, text, sim) {
    const e = { tick: this.tick, type, text, simId: sim ? sim.id : null, x: sim ? sim.x : null, y: sim ? sim.y : null };
    this.events.push(e);
    if (this.events.length > CONFIG.historyCap) this.events.shift();
    if (this.onEvent) this.onEvent(e);
  }

  // --- population -------------------------------------------------------------
  addCastaway(x, y, quiet = false) {
    const w = this.world;
    if (x == null) {
      const i = this.rng.pick(w.beaches);
      x = i % w.N; y = (i / w.N) | 0;
    }
    const taken = new Set(this.sims.filter((s) => s.alive).map((s) => s.name));
    const sim = createSim(this.rng, x + 0.5, y + 0.5, this.tick, taken);
    sim.explored = new Uint8Array(Math.ceil(w.N / CONFIG.exploreCell) ** 2);
    this.sims.push(sim);
    addLog(sim, this.tick, "washed ashore", 0.9);
    if (!quiet) this.emit("castaway", `${sim.name} washed ashore`, sim);
    this.perceive(sim);
    return sim;
  }

  shipwreck() {
    const w = this.world;
    const i = this.rng.pick(w.beaches);
    const bx = i % w.N, by = (i / w.N) | 0;
    const n = this.rng.int(3, 5);
    const names = [];
    for (let k = 0; k < n; k++) {
      let x = bx, y = by;
      for (let t = 0; t < 30; t++) {
        const cx = bx + this.rng.int(-8, 8), cy = by + this.rng.int(-8, 8);
        if (isPassable(w, cx, cy)) { x = cx; y = cy; break; }
      }
      names.push(this.addCastaway(x, y, true).name);
    }
    // Survivors of the same wreck start out on good terms.
    const crew = this.sims.slice(-n);
    for (const a of crew) for (const b of crew) if (a !== b) { feel(a, b, 15, 10); rel(a, b).met = this.tick; }
    this.emit("castaway", `Shipwreck! ${names.join(", ")} washed ashore together`, this.sims[this.sims.length - 1]);
  }

  // --- clock --------------------------------------------------------------------
  update(dtMs) {
    if (this.paused) { this.stalled = false; return; }
    this.acc += Math.min(dtMs, 1000) * this.speed;
    let n = 0;
    while (this.acc >= CONFIG.tickMs && n < 8) {
      if (this.isStalled()) { this.stalled = true; this.acc = CONFIG.tickMs; return; }
      this.stalled = false;
      this.step();
      this.acc -= CONFIG.tickMs;
      n++;
    }
    if (n >= 8) this.acc = 0;
    if (!this.isStalled()) this.stalled = false;
  }

  isStalled() {
    // Only sims still waiting on an answer hold the clock; one that already has its
    // answer picks it up on the next tick, so stalling for it would deadlock.
    return this.sims.some((s) => s.alive && s.waitingSince != null && s.turn && s.turn.pending &&
      this.tick - s.waitingSince >= CONFIG.maxWaitTicks);
  }

  // History (decisions, day logs, events, spoken lines, the Ask chat) covers the last
  // CONFIG.historyDays days. What a castaway kept after sleeping is memory, not history.
  pruneHistory() {
    const from = this.tick - CONFIG.historyDays * CONFIG.dayTicks;
    const keep = (list) => { let i = 0; while (i < list.length && list[i].tick < from) i++; if (i) list.splice(0, i); };
    keep(this.events);
    for (const s of this.sims) { keep(s.decisions); keep(s.log); keep(s.said); keep(s.chat); }
    // Camps lapse when their holders are gone or haven't been back for a while.
    lapseCamps(this);
  }

  step() {
    this.tick++;
    if (this.tick % 30 === 0) this.pruneHistory();
    // Dawn: the day that just ended gets its chapter.
    if (this.tick % CONFIG.dayTicks === 0) chronicle(this, this.dayAt(this.tick) - 1);
    this.tickStamps.push(performance.now());
    const w = this.world;
    // Regrowth is slow, and a patch picked bare rests before it starts again.
    // Gardens grow at their own pace.
    for (const p of w.patches) {
      const grow = p.growth != null ? p.growth : p.regen * (FOOD[p.item] ? CONFIG.regenScale : CONFIG.materialRegenScale);
      if (grow && p.amount < p.max && !(p.fallow > this.tick)) p.amount = Math.min(p.max, p.amount + grow);
    }
    if (this.tick % 5 === 0) this.watch();
    for (const f of w.fires) if (f.ticks > 0) f.ticks--;
    w.fires = w.fires.filter((f) => f.ticks > 0);
    for (const sim of this.sims) {
      if (!sim.alive) continue;
      sim.px = sim.x; sim.py = sim.y;
      this.updateNeeds(sim);
      if (!sim.alive) continue;
      this.perceive(sim);
      this.runTurn(sim);
    }
    if (this.onTick) this.onTick();
  }

  // --- needs and perception -------------------------------------------------------
  updateNeeds(sim) {
    const n = sim.needs;
    const cur = sim.turn && sim.turn.cur;
    const moving = cur && (cur.st.type === "move" || cur.st.type === "explore");
    const sleeping = cur && cur.st.type === "sleep";
    const night = this.night;
    const before = { thirst: n.thirst, hunger: n.hunger };

    n.thirst += sleeping ? 0.15 : 0.32;
    n.hunger += sleeping ? 0.1 : 0.22;
    n.energy += sleeping ? (cur.st.atHome ? 0.9 : 0.6) : -(0.12 + (moving ? 0.12 : 0));
    const fire = this.world.fires.some((f) => Math.hypot(f.x - sim.x, f.y - sim.y) < D(12));
    if (fire) n.warmth += 1;
    else if (sleeping && cur.st.atHome) n.warmth += 0.3;
    if (sim.speech && this.tick - sim.speech.tick > 16) sim.speech = null;
    else n.warmth += night ? -0.35 : 0.4;
    const company = this.sims.some((o) => o !== sim && o.alive && Math.hypot(o.x - sim.x, o.y - sim.y) < D(15));
    n.social += company ? 0.2 : -0.05;
    n.purpose -= sim.goal.social ? 0.02 : 0.06;

    let dmg = 0, cause = null;
    if (n.thirst >= 100) { dmg += 0.6; cause = "thirst"; }
    if (n.hunger >= 100) { dmg += 0.3; cause = cause || "hunger"; }
    if (n.warmth <= 0) { dmg += 0.3; cause = cause || "cold"; }
    if (n.energy <= 0) { dmg += 0.2; cause = cause || "exhaustion"; }
    if (dmg) { n.health -= dmg; sim.lastHarm = cause; }
    else if (n.hunger < 70 && n.thirst < 70) n.health += 0.04;

    for (const k of Object.keys(n)) n[k] = Math.max(0, Math.min(100, n[k]));

    if (n.health <= 0) { this.kill(sim, sim.lastHarm || "injuries"); return; }

    // A need turning critical interrupts a plan that doesn't deal with it.
    if (sim.turn && !sleeping) {
      const rest = sim.turn.steps.slice(sim.turn.execIndex);
      if (before.thirst < 85 && n.thirst >= 85 && !rest.some((s) => s.type === "drink" || s.type === "drinkSea")) {
        this.interrupt(sim, "thirst became urgent");
      } else if (before.hunger < 85 && n.hunger >= 85 && !rest.some((s) => s.type === "eat" || s.type === "forage")) {
        this.interrupt(sim, "hunger became urgent");
      }
    }
  }

  perceive(sim) {
    const w = this.world, R = CONFIG.viewRadius;
    if (sim.turn && sim.turn.cur && sim.turn.cur.st.type === "sleep") return;
    for (const p of w.patches) {
      // Fresh water glints from twice as far as anything else.
      const reach = (p.kind === "water" ? 2 * R : R) + p.r;
      if (Math.abs(p.x - sim.x) > reach || Math.abs(p.y - sim.y) > reach) continue;
      if (Math.hypot(p.x - sim.x, p.y - sim.y) <= reach) remember(sim, p, this.tick, this);
    }
    const camp = campAt(this, sim.x, sim.y);
    if (camp && holds(sim, camp)) camp.seen = this.tick;
    let fresh = 0;
    for (let dy = -R; dy <= R; dy += 16) for (let dx = -R; dx <= R; dx += 16) {
      if (dx * dx + dy * dy > R * R) continue;
      const i = exploredIndex(w, sim.x + dx, sim.y + dy);
      if (!sim.explored[i]) { sim.explored[i] = 1; fresh++; }
    }
    if (fresh && sim.goal.id === "explorer") sim.needs.purpose = Math.min(100, sim.needs.purpose + fresh * 0.6);
    const t = w.at(Math.round(sim.x), Math.round(sim.y));
    if (t !== T.DEEP && t !== T.SHALLOW && !sim.biomesSeen.has(t)) {
      sim.biomesSeen.add(t);
      if (sim.goal.id === "explorer" && sim.biomesSeen.size > 1) {
        sim.needs.purpose = Math.min(100, sim.needs.purpose + 15);
        addLog(sim, this.tick, "reached new kind of land", 0.4);
      }
    }
  }

  // Watchtowers: outsiders anywhere on a camp's land are spotted, and the band is warned.
  watch() {
    for (const camp of this.camps) {
      if (!this.world.buildings.some((b) => b.camp === camp.id && b.kind === "watchtower" && b.done)) continue;
      const band = this.sims.filter((s) => s.alive && holds(s, camp) && !(s.turn && s.turn.cur && s.turn.cur.st.type === "sleep") &&
        Math.hypot(s.x - camp.x, s.y - camp.y) <= camp.r * 1.5);
      if (!band.length) continue;
      for (const o of this.sims) {
        if (!o.alive || Math.hypot(o.x - camp.x, o.y - camp.y) > camp.r || allied(this, o, band[0])) continue;
        camp.spotted = camp.spotted || {};
        if (this.tick - (camp.spotted[o.id] ?? -1e9) < 60) continue;
        camp.spotted[o.id] = this.tick;
        this.emit("camp", `The watchtower spotted ${o.name} in ${campLabel(this, camp)}`, o);
        for (const s of band) {
          addLog(s, this.tick, `the watchtower spotted ${o.name} in our camp`, 0.8);
          const busy = s.turn && s.turn.cur && ["attack", "driveoff", "approach"].includes(s.turn.cur.st.type);
          if (!busy) this.interrupt(s, `${o.name} is in our camp`);
        }
      }
    }
  }

  kill(sim, cause, killer = null) {
    if (!sim.alive) return;
    sim.alive = false;
    sim.status = "dead";
    sim.diedOf = cause;
    sim.diedAt = this.tick;
    sim.turn = null;
    sim.waitingSince = null;
    sim.speech = null;
    addLog(sim, this.tick, `died of ${cause}`, 1);
    this.world.bodies.push({ x: sim.x, y: sim.y, name: sim.name, tick: this.tick, simId: sim.id });
    this.emit("death", `${sim.name} died of ${cause}`, sim);
    if (sim.band != null) leaveBand(this, sim, "died");
    if (killer) addLog(killer, this.tick, `killed ${sim.name}`, 1);
    for (const o of this.sims) {
      if (!o.alive || o === sim || o === killer) continue;
      const close = Math.hypot(o.x - sim.x, o.y - sim.y) <= CONFIG.viewRadius;
      const fond = sim.rel.has(o.id) && rel(o, sim).aff > 20;
      if (close) addLog(o, this.tick, killer ? `saw ${killer.name} kill ${sim.name}` : `saw ${sim.name} die of ${cause}`, 1);
      if (killer && (close || fond)) feel(o, killer, fond ? -70 : -40, -40);
    }
  }

  lieDiscovered(sim, liarId, patch) {
    const liar = this.simById(liarId);
    if (!liar) return;
    feel(sim, liar, -35, -45);
    addLog(sim, this.tick, `the ${patch.label} was picked clean: ${liar.name} lied to me`, 0.95);
    this.emit("lie", `${sim.name} found out ${liar.name} lied about the ${patch.label}`, sim);
  }

  // --- turns ------------------------------------------------------------------------
  runTurn(sim) {
    if (!sim.turn) {
      if (this.tick < sim.nextTurnAt) { sim.status = "idle"; return; }
      this.startTurn(sim);
    }
    const tr = sim.turn;
    if (!tr.cur && !this.nextStep(sim)) return;
    const c = sim.turn && sim.turn.cur;
    if (!c) return;
    c.elapsed++;
    this.progressStep(sim, c);
    if (c.elapsed >= c.dur) {
      this.finishStep(sim, c.st);
      if (sim.turn === tr && sim.alive) {
        tr.cur = null;
        this.nextStep(sim);
      }
    }
  }

  // Begins the next planned step. Returns false if there is none to begin.
  nextStep(sim) {
    const tr = sim.turn;
    if (tr.execIndex < tr.steps.length) {
      const st = tr.steps[tr.execIndex++];
      if (!this.beginStep(sim, st)) return false;
      if (st.type !== "wait") this.actionCaption(sim, st.type === "explore" || !st.label ? sim.status : shortLabel(st.label));
      tr.cur = { st, elapsed: 0, dur: st.dur ?? st.cost };
      sim.waitingSince = null;
      return true;
    }
    if (tr.planning) {
      if (sim.waitingSince == null) sim.waitingSince = this.tick;
      sim.status = "thinking";
      return false;
    }
    this.endTurn(sim);
    return false;
  }

  startTurn(sim) {
    const budget = computeBudget(sim);
    sim.turnNo++;
    sim.turn = {
      id: `${sim.id}:${sim.turnNo}`,
      no: sim.turnNo,
      budget,
      steps: [],
      execIndex: 0,
      cur: null,
      planning: true,
      pending: false,
      startTick: this.tick,
    };
    sim.turn.ctx = newPlanCtx(sim, this);
    sim.waitingSince = this.tick;
    sim.status = "thinking";
    this.plan(sim);
  }

  // The next turn comes after a pause of the castaway's own length (an interrupted plan
  // is thought over again at once).
  endTurn(sim) {
    sim.turn = null;
    sim.nextTurnAt = this.tick + Math.max(1, CONFIG.turnGap + sim.pace);
    sim.status = "idle";
  }

  interrupt(sim, reason) {
    if (!sim.turn) return;
    addLog(sim, this.tick, `plan interrupted: ${reason}`, 0.5);
    sim.lastInterrupt = { tick: this.tick, reason };
    sim.turn = null;
    sim.waitingSince = null;
    sim.nextTurnAt = this.tick + 1;
  }

  plan(sim) {
    const tr = sim.turn;
    if (!tr || !tr.planning) return;
    const ctx = tr.ctx;
    if (ctx.left <= 0) { tr.planning = false; return; }
    const menu = buildMenu(sim, this, ctx);
    if (CONFIG.twoStep && this.decider.twoStep) for (const o of menu) o.next = followUps(sim, this, ctx, o);
    const prompt = buildPrompt(sim, this, ctx, menu);
    tr.pending = true;
    const id = tr.id;
    const asked = this.tick;
    this.decider.decide({ simId: sim.id, what: `turn ${tr.no}, step ${ctx.steps.length + 1} · ${ctx.left}/${ctx.budget} pts`, prompt, options: menu.map((o) => ({ name: o.name, label: o.label, cost: o.cost, score: o.score, then: o.next ? o.next.map((n) => n.name) : null })) })
      .then((res) => {
        if (!sim.alive || !sim.turn || sim.turn.id !== id) return;
        this.onDecision(sim, menu, prompt, res, asked);
      });
  }

  onDecision(sim, menu, prompt, res, asked) {
    const tr = sim.turn;
    const ctx = tr.ctx;
    tr.pending = false;
    let o = menu.find((m) => m.name === res.name);
    const invalid = !o;
    if (!o) o = menu[menu.length - 1];
    sim.decisions.push({
      tick: this.tick,
      asked,
      turn: tr.no,
      step: ctx.steps.length + 1,
      budget: ctx.budget,
      left: ctx.left,
      menu: menu.map((m) => ({ name: m.name, label: m.label, cost: m.cost })),
      cut: menu.cut,
      probs: res.probs || {},
      name: o.name,
      then: null,
      raw: res.raw || null,
      invalid,
      ms: res.ms, waitMs: res.waitMs,
      decider: this.decider.name,
      prompt,
    });
    if (sim.decisions.length > CONFIG.historyCap) sim.decisions.shift();

    const o2 = res.then && o.next ? o.next.find((n) => n.name === res.then) : null;
    const say = (x) => (x.type === "explore" ? x.name.replace(/-/g, " ") : shortLabel(x.label));
    if (!invalid) this.modelCaption(sim, say(o) + (o2 && o2.type !== "end" ? ` → ${say(o2)}` : ""));
    if (o.type === "end") {
      if (ctx.left > 0) tr.steps.push({ type: "wait", label: "wait and rest", cost: ctx.left });
      applyOption(o, ctx);
      tr.planning = false;
      return;
    }
    applyOption(o, ctx);
    tr.steps.push(o.step);
    // The step chosen to follow it, in the same answer.
    if (o2 && ctx.left > 0) {
      const d = sim.decisions[sim.decisions.length - 1];
      d.then = o2.name;
      d.thenMenu = o.next.map((n) => ({ name: n.name, label: n.label, cost: n.cost }));
      d.thenProbs = res.thenProbs || {};
      if (o2.type === "end") {
        if (ctx.left > 0) tr.steps.push({ type: "wait", label: "wait and rest", cost: ctx.left });
        applyOption(o2, ctx);
        tr.planning = false;
        return;
      }
      applyOption(o2, ctx);
      tr.steps.push(o2.step);
      if (o2.type === "sleep") { tr.planning = false; return; }
    }
    if (o.type === "sleep" || ctx.left <= 0) tr.planning = false;
    else this.plan(sim);
  }

  // --- captions over a castaway's head --------------------------------------------------
  // The model's pick stays a while; any other action as it starts gets a short floating
  // label, unless a model pick is still showing.
  modelCaption(sim, text) {
    if (this.decider.name === "stub") return;
    sim.caption = { text, at: performance.now(), ms: CONFIG.captionModelMs, model: true };
  }
  actionCaption(sim, text) {
    const c = sim.caption, now = performance.now();
    if (c && c.model && now - c.at < c.ms) return;
    sim.caption = { text, at: now, ms: CONFIG.captionMs, model: false };
  }

  // --- executing steps ---------------------------------------------------------------
  beginStep(sim, st) {
    const w = this.world;
    const fail = (why) => { this.interrupt(sim, why); return false; };
    switch (st.type) {
      case "move": case "explore":
        sim.status = st.type === "move" ? "walking" : "exploring";
        st.from = [sim.x, sim.y];
        if (Math.hypot(st.path[0][0] - sim.x, st.path[0][1] - sim.y) > 2) st.path = [[sim.x, sim.y], ...st.path.slice(1)];
        return true;
      case "drink":
        if (!nearFresh(w, sim.x, sim.y, Math.round(D(4, 3)))) return fail("there was no fresh water here");
        sim.status = "drinking"; return true;
      case "drinkSea":
        if (!nearSea(w, sim.x, sim.y, Math.round(D(4, 3)))) return fail("the sea was out of reach");
        sim.status = "drinking seawater"; return true;
      case "forage": case "gather": {
        const p = w.patches[st.patch];
        if (Math.hypot(p.ax - sim.x, p.ay - sim.y) > p.r + D(5, 3)) return fail(`the ${p.label} was out of reach`);
        if (Math.floor(p.amount) <= 0) {
          remember(sim, p, this.tick, this);
          return fail(`the ${p.label} had been picked clean`);
        }
        if (st.type === "gather" && carried(sim.inv) >= capacity(sim)) return fail("my hands were full");
        sim.status = st.type === "forage" ? "eating" : "gathering";
        return true;
      }
      case "eat":
        if (!sim.inv[st.item]) return fail(`I had no ${st.item} left`);
        sim.status = "eating"; return true;
      case "herbs":
        if (!sim.inv.herbs) return fail("I had no herbs left");
        sim.status = "treating wounds"; return true;
      case "craft": {
        const r = RECIPES[st.recipe];
        if (!Object.entries(r.needs).every(([k, v]) => (sim.inv[k] || 0) >= v)) return fail(`I lacked materials for a ${r.label}`);
        sim.status = `building a ${r.label}`; return true;
      }
      case "approach": {
        const o = this.simById(st.target);
        if (!o || !o.alive) return fail("the one I was walking to was gone");
        const field = dijkstra(w, sim.x, sim.y, (st.cost + 2) * CONFIG.pxPerPoint);
        const path = pathTo(field, o.x, o.y);
        if (!path) return fail(`I could not reach ${o.name}`);
        st.path = path.points.length > 1 ? path.points : [[sim.x, sim.y], [o.x, o.y]];
        st.from = [sim.x, sim.y];
        sim.status = `walking to ${o.name}`;
        return true;
      }
      case "talk": case "lie": case "gift": case "trade": case "ally": case "pact": case "help": case "steal": case "attack": case "driveoff": {
        const o = this.simById(st.target);
        if (!o || !o.alive) return fail("they were gone");
        if (Math.hypot(o.x - sim.x, o.y - sim.y) > CONFIG.talkRange + 4) return fail(`${o.name} had walked off`);
        const asleep = o.turn && o.turn.cur && o.turn.cur.st.type === "sleep";
        if (asleep && !["steal", "attack"].includes(st.type)) return fail(`${o.name} was asleep`);
        if (st.type === "driveoff" && !intruding(this, sim, o)) return fail(`${o.name} had already left`);
        if ((st.type === "gift") && !sim.inv[st.item]) return fail(`I had no ${st.item} left to give`);
        if (st.type === "trade" && (sim.inv[st.deal.give] || 0) < st.deal.giveN) return fail("I no longer had what I offered");
        const verbs = { talk: "talking", lie: "talking", gift: "giving a gift", trade: "trading", ally: "proposing an alliance", pact: "proposing a pact", help: "helping", steal: "sneaking", attack: "fighting", driveoff: "driving off" };
        sim.status = `${verbs[st.type]} with ${o.name}`.replace("sneaking with", "sneaking up on").replace("fighting with", "fighting");
        if (st.type === "trade" || st.type === "ally" || st.type === "pact") st.offer = this.makeOffer(sim, o, st);
        const place = st.place != null ? w.patches[st.place].label : st.patch != null ? w.patches[st.patch].label : null;
        const acts = {
          talk: place ? `telling ${o.name} about the ${place}` : `chatting with ${o.name}`,
          lie: `telling ${o.name} the ${place} is full of food, which is a lie`,
          gift: `giving ${o.name} ${st.item}`,
          trade: st.deal && `offering ${o.name} ${st.deal.giveN} ${st.deal.give} for 1 ${st.deal.get}`,
          ally: `asking ${o.name} to join forces with me`,
          pact: `asking ${o.name} for a pact between our two bands`,
          help: `helping ${o.name} with their work`,
          attack: `attacking ${o.name}`,
          driveoff: `telling ${o.name} to get out of ${sim.band != null ? "our" : "my"} camp`,
        };
        if (acts[st.type]) speak(this, sim, o, st.type, acts[st.type], { place: st.type === "driveoff" ? "camp" : place, item: st.item || (st.deal && st.deal.give) });
        return true;
      }
      case "sip":
        if (!sim.inv.water) return fail("my waterskin was empty");
        sim.status = "drinking"; return true;
      case "fill":
        if (!sim.inv.waterskin || !nearFresh(w, sim.x, sim.y, Math.round(D(4, 3)))) return fail("there was no fresh water here");
        sim.status = "filling a waterskin"; return true;
      case "camp":
        if (!canFoundCamp(this, sim, sim.x, sim.y)) return fail("this land was taken");
        sim.status = "setting up camp"; return true;
      case "site": {
        const camp = this.camps.find((c) => c.id === st.camp);
        if (!camp || !holds(sim, camp)) return fail("the camp was no longer ours");
        if (this.world.buildings.some((b) => b.camp === camp.id && !b.done && !b.ruined)) return fail("a building was already started here");
        sim.status = `marking out a ${BUILDINGS[st.kind].label}`; return true;
      }
      case "build": {
        const b = w.buildings.find((x) => x.id === st.building);
        if (!b || b.done || !holds(sim, b)) return fail("the building site was gone");
        if (Math.hypot(b.x - sim.x, b.y - sim.y) > D(10) && b.kind !== "palisade") return fail("the site was out of reach");
        sim.status = `building a ${BUILDINGS[b.kind].label}`; return true;
      }
      case "deposit": case "storeEat": case "raid": {
        const b = w.buildings.find((x) => x.id === st.building);
        if (!b || !b.done || Math.hypot(b.x - sim.x, b.y - sim.y) > D(8)) return fail("the store was out of reach");
        if (st.type !== "deposit" && !(b.items[st.item] > 0)) return fail(`the store had no ${st.item} left`);
        sim.status = st.type === "deposit" ? "filling the store" : st.type === "storeEat" ? "eating" : `taking ${st.item} from a store`;
        return true;
      }
      case "rest": sim.status = "resting"; return true;
      case "wait": sim.status = "waiting"; return true;
      case "sleep": {
        const toDawn = (CONFIG.dayTicks - (this.tick % CONFIG.dayTicks)) % CONFIG.dayTicks;
        st.dur = this.night ? Math.max(1, toDawn) : 40;
        sim.status = "sleeping";
        sim.turn.planning = false;
        sim.speech = null;
        // Night sleep is when the day's memories are sorted.
        if (this.night && this.tick - (sim.lastConsolidated ?? -Infinity) > CONFIG.dayTicks / 3) consolidate(this, sim);
        return true;
      }
    }
    return true;
  }

  progressStep(sim, c) {
    const st = c.st;
    if (st.type === "move" || st.type === "explore" || st.type === "approach") {
      const [x, y] = alongPath(st.path, c.elapsed / c.dur);
      sim.x = x; sim.y = y;
    }
    // Wait for an answer to an offer, but not forever.
    if (st.offer && st.offer.pending && c.elapsed >= c.dur && c.elapsed < c.dur + CONFIG.offerWaitTicks) {
      c.elapsed = c.dur - 1;
      st.waited = (st.waited || 0) + 1;
      if (st.waited >= CONFIG.offerWaitTicks) c.elapsed = c.dur;
      else sim.status = `waiting for an answer`;
    }
    if (st.type === "sleep" && !this.night && c.elapsed > 4 && c.dur > 40) c.dur = c.elapsed; // woke at dawn
  }

  finishStep(sim, st) {
    const w = this.world, n = sim.needs, t = this.tick;
    const g = sim.goal.id;
    switch (st.type) {
      case "move": case "explore": case "approach": {
        const end = st.path[st.path.length - 1];
        sim.x = end[0]; sim.y = end[1];
        break;
      }
      case "talk": case "lie": case "gift": case "help": case "steal": case "attack": case "trade": case "ally": case "pact": case "driveoff":
        this.finishSocial(sim, st);
        break;
      case "sip":
        if (!sim.inv.water) break;
        sim.inv.water--; if (!sim.inv.water) delete sim.inv.water;
        n.thirst = Math.max(0, n.thirst - 30);
        break;
      case "fill":
        sim.inv.water = 3;
        break;
      case "camp": {
        if (!canFoundCamp(this, sim, sim.x, sim.y)) break;
        const camp = foundCamp(this, sim);
        const who = holderName(this, camp);
        addLog(sim, t, `set up camp for ${sim.band != null ? who : "myself"}`, 0.9);
        this.emit("camp", `${sim.name} set up a camp${sim.band != null ? ` for ${who}` : ""}`, sim);
        if (g === "leader" || g === "builder" || g === "hoarder") n.purpose = Math.min(100, n.purpose + 15);
        for (const o of holders(this, camp)) if (o !== sim) addLog(o, t, `${sim.name} set up a camp for us`, 0.7);
        // Those who saw it, and lost land they used, don't like it much.
        for (const o of this.sims) {
          if (!o.alive || o === sim || holds(o, camp) || allied(this, o, sim) || Math.hypot(o.x - sim.x, o.y - sim.y) > CONFIG.viewRadius) continue;
          feel(o, sim, -6, -4);
          addLog(o, t, `saw ${sim.name} set up camp and claim the land around it`, 0.6);
        }
        break;
      }
      case "site": {
        const camp = this.camps.find((c) => c.id === st.camp);
        if (!camp || this.world.buildings.some((b) => b.camp === camp.id && !b.done && !b.ruined)) break;
        const b = startSite(this, sim, camp, st.kind);
        const d = BUILDINGS[st.kind];
        addLog(sim, t, `started building a ${d.label}: it needs ${missingWords(missing(b))}`, 0.7);
        this.emit("build", `${sim.name} started a ${d.label} for ${holderName(this, camp)}`, sim);
        for (const o of holders(this, camp)) if (o !== sim) addLog(o, t, `${sim.name} started a ${d.label} in our camp; it needs ${missingWords(missing(b))}`, 0.6);
        work(this, sim, b, 0);
        break;
      }
      case "build": {
        const b = w.buildings.find((x) => x.id === st.building);
        if (!b || b.done) break;
        const before = Object.values(b.got).reduce((a, v) => a + v, 0);
        const done = work(this, sim, b, st.cost);
        const brought = Object.values(b.got).reduce((a, v) => a + v, 0) - before;
        if (!done) addLog(sim, t, brought ? `brought ${brought} materials to the ${BUILDINGS[b.kind].label}` : `worked on the ${BUILDINGS[b.kind].label}`, 0.3);
        if (g === "builder") n.purpose = Math.min(100, n.purpose + 5);
        break;
      }
      case "deposit": {
        const b = w.buildings.find((x) => x.id === st.building);
        const dep = depositable(sim.inv);
        let count = 0;
        for (const [k, v] of Object.entries(dep)) {
          b.items[k] = (b.items[k] || 0) + v;
          sim.inv[k] -= v; if (!sim.inv[k]) delete sim.inv[k];
          count += v;
        }
        if (count) addLog(sim, t, `put ${count} things in our store`, 0.3);
        if (g === "hoarder") n.purpose = Math.min(100, n.purpose + count);
        break;
      }
      case "storeEat": {
        const b = w.buildings.find((x) => x.id === st.building);
        if (!(b.items[st.item] > 0)) break;
        b.items[st.item]--; if (!b.items[st.item]) delete b.items[st.item];
        this.eatEffect(sim, st.item, 1, st.cooked);
        break;
      }
      case "raid": {
        const b = w.buildings.find((x) => x.id === st.building);
        const got = Math.min(3, b.items[st.item] || 0, capacity(sim) - carried(sim.inv));
        if (got <= 0) break;
        b.items[st.item] -= got; if (!b.items[st.item]) delete b.items[st.item];
        sim.inv[st.item] = (sim.inv[st.item] || 0) + got;
        if (b.camp == null) addLog(sim, t, `took ${got} ${st.item} from an abandoned store`, 0.4);
        else poached(this, sim, b, "store", st.item, got);
        break;
      }
      case "drink":
        n.thirst = Math.max(0, n.thirst - 45);
        break;
      case "drinkSea":
        n.thirst = Math.max(0, n.thirst - 25);
        n.health -= 8;
        sim.lastHarm = "drinking seawater";
        addLog(sim, t, "drank seawater and felt sick", 0.7);
        if (!sim.flags.seawater) { sim.flags.seawater = true; this.emit("mishap", `${sim.name} drank seawater`, sim); }
        break;
      case "forage": case "gather": {
        const p = w.patches[st.patch];
        const def = RES[p.kind];
        let got = Math.min(def.yield + (st.type === "gather" ? toolBonus(sim.inv, p.kind) : 0), Math.floor(p.amount));
        if (st.type === "gather") got = Math.min(got, capacity(sim) - carried(sim.inv));
        if (got <= 0) break;
        if (def.risk && this.rng.chance(def.risk)) {
          n.health -= 12;
          sim.lastHarm = "a fall";
          addLog(sim, t, `fell while climbing to the ${p.label}`, 0.8);
          this.emit("mishap", `${sim.name} fell from the cliffs`, sim);
        }
        if (st.type === "forage") {
          const food = FOOD[p.item];
          const eat = Math.max(1, Math.min(got, Math.ceil(n.hunger / food.hunger)));
          p.amount -= eat;
          this.eatEffect(sim, p.item, eat, false);
          if (p.claim && !ownsClaim(sim, p)) poached(this, sim, p.claim, p.label, p.item, eat);
        } else {
          p.amount -= got;
          sim.inv[p.item] = (sim.inv[p.item] || 0) + got;
          if (p.claim && !ownsClaim(sim, p)) poached(this, sim, p.claim, p.label, p.item, got);
          addLog(sim, t, `gathered ${got} ${itemName(p.item, sim)}`, p.kind === "flint" ? 0.7 : 0.15);
          if (p.kind === "flint" && g === "hoarder") n.purpose = Math.min(100, n.purpose + 20 * got);
          if (p.kind === "herbs" && g === "healer") n.purpose = Math.min(100, n.purpose + 10);
          if (p.kind === "fish" && g === "fisher") n.purpose = Math.min(100, n.purpose + 15);
        }
        if (p.regen && Math.floor(p.amount) <= 0) { p.amount = 0; p.fallow = t + CONFIG.fallowTicks; }
        remember(sim, p, t, this);
        break;
      }
      case "eat":
        sim.inv[st.item]--;
        if (!sim.inv[st.item]) delete sim.inv[st.item];
        this.eatEffect(sim, st.item, 1, st.cooked);
        break;
      case "herbs":
        sim.inv.herbs--;
        if (!sim.inv.herbs) delete sim.inv.herbs;
        n.health = Math.min(100, n.health + 20);
        if (g === "healer") n.purpose = Math.min(100, n.purpose + 15);
        addLog(sim, t, "chewed healing herbs", 0.3);
        break;
      case "craft": {
        const r = RECIPES[st.recipe];
        for (const [k, v] of Object.entries(r.needs)) {
          sim.inv[k] -= v;
          if (!sim.inv[k]) delete sim.inv[k];
        }
        if (r.tool) sim.inv[st.recipe] = 1;
        if (st.recipe === "fire") {
          w.fires.push({ x: sim.x, y: sim.y, ticks: 200, owner: sim.id, ownerName: sim.name });
          if (g === "firekeeper") n.purpose = Math.min(100, n.purpose + 25);
        }
        if (r.tool && g === "toolmaker") n.purpose = Math.min(100, n.purpose + 30);
        addLog(sim, t, `made a ${r.label}`, 0.8);
        this.emit("craft", `${sim.name} made a ${r.label}`, sim);
        break;
      }
      case "rest":
        n.energy = Math.min(100, n.energy + 5 * st.cost);
        break;
      case "wait":
        n.energy = Math.min(100, n.energy + 1.5 * st.cost);
        break;
      case "sleep":
        addLog(sim, t, st.atHome ? "slept in my shelter" : "slept in the open", 0.2);
        break;
    }
  }

  // --- social steps -------------------------------------------------------------------
  finishSocial(sim, st) {
    const o = this.simById(st.target);
    const t = this.tick, w = this.world;
    if (!o || !o.alive) return;
    if (Math.hypot(o.x - sim.x, o.y - sim.y) > CONFIG.talkRange + 6 && !["trade", "ally", "pact"].includes(st.type)) {
      addLog(sim, t, `${o.name} walked off before I could finish`, 0.2);
      return;
    }
    const first = rel(sim, o).met == null;
    if (["talk", "lie"].includes(st.type)) { rel(sim, o).lastTalk = t; rel(o, sim).lastTalk = t; }
    rel(sim, o).met = rel(sim, o).met ?? t;
    rel(o, sim).met = rel(o, sim).met ?? t;
    switch (st.type) {
      case "talk": {
        const warm = 4 + (sim.traits.sociability + o.traits.sociability) / 4;
        feel(sim, o, warm, 2); feel(o, sim, warm, 2);
        sim.needs.social = Math.min(100, sim.needs.social + 15);
        o.needs.social = Math.min(100, o.needs.social + 12);
        if (st.place != null) {
          const m = sim.places.get(st.place);
          if (m && !o.places.has(st.place)) {
            o.places.set(st.place, { id: st.place, seen: m.seen, amount: m.amount, toldBy: sim.id });
            addLog(o, t, `${sim.name} told me about a ${w.patches[st.place].label}`, 0.5);
          }
          addLog(sim, t, `told ${o.name} about the ${w.patches[st.place].label}`, 0.3);
        } else addLog(sim, t, `talked with ${o.name}`, first ? 0.5 : 0.2);
        if (first) {
          addLog(o, t, `met ${sim.name}`, 0.5);
          this.emit("social", `${sim.name} and ${o.name} met`, sim);
        }
        if (sim.goal.id === "leader" || sim.goal.id === "trader") sim.needs.purpose = Math.min(100, sim.needs.purpose + 4);
        break;
      }
      case "lie": {
        const p = w.patches[st.place];
        if (!o.places.has(st.place)) o.places.set(st.place, { id: st.place, seen: t, amount: p.max, toldBy: sim.id, lie: true });
        feel(o, sim, 4, 2);
        sim.needs.social = Math.min(100, sim.needs.social + 8);
        addLog(sim, t, `lied to ${o.name} that the ${p.label} was full`, 0.7);
        addLog(o, t, `${sim.name} told me the ${p.label} is full of food`, 0.5);
        break;
      }
      case "gift": {
        if (!sim.inv[st.item]) break;
        sim.inv[st.item]--; if (!sim.inv[st.item]) delete sim.inv[st.item];
        o.inv[st.item] = (o.inv[st.item] || 0) + 1;
        const warmth = (st.item === "flowers" ? 20 : 10) + (o.needs.hunger > 60 && FOOD[st.item] ? 10 : 0);
        feel(o, sim, warmth, 8); feel(sim, o, 4);
        o.needs.social = Math.min(100, o.needs.social + 10);
        sim.needs.social = Math.min(100, sim.needs.social + 8);
        if (["protector", "leader", "healer"].includes(sim.goal.id)) sim.needs.purpose = Math.min(100, sim.needs.purpose + 8);
        addLog(sim, t, `gave ${o.name} ${st.item}`, 0.5);
        addLog(o, t, `${sim.name} gave me ${st.item}`, 0.6);
        break;
      }
      case "help": {
        const cur = o.turn && o.turn.cur;
        if (cur && ["craft", "gather"].includes(cur.st.type)) cur.elapsed = Math.min(cur.dur - 1, cur.elapsed + 2);
        if (cur && cur.st.type === "build") {
          const b = w.buildings.find((x) => x.id === cur.st.building);
          if (b && !b.done && Object.keys(missing(b)).length === 0) b.work += 2;
        }
        feel(o, sim, 12, 8); feel(sim, o, 4);
        sim.needs.social = Math.min(100, sim.needs.social + 10);
        if (sim.goal.id === "protector") sim.needs.purpose = Math.min(100, sim.needs.purpose + 10);
        addLog(sim, t, `helped ${o.name}`, 0.4);
        addLog(o, t, `${sim.name} helped me`, 0.6);
        break;
      }
      case "steal": {
        const r = steal(this, sim, o, st.item);
        if (!r.ok) addLog(sim, t, `tried to steal from ${o.name}, but ${r.why}`, 0.3);
        break;
      }
      case "attack":
        fight(this, sim, o);
        break;
      case "driveoff": {
        const camp = intruding(this, sim, o);
        if (camp) driveOff(this, sim, o, camp);
        break;
      }
      case "trade": case "ally": case "pact":
        if (st.offer && st.offer.pending) {
          st.offer.pending = false;
          st.offer.expired = true;
          addLog(sim, t, `${o.name} never answered my offer`, 0.3);
        }
        break;
    }
  }

  // An offer (trade or alliance) asks the other sim for an answer from a small menu.
  makeOffer(from, to, st) {
    const offer = { id: this.nextOfferId++, kind: st.type, from: from.id, to: to.id, deal: st.deal || null, tick: this.tick, pending: true };
    rel(from, to).lastOffer = this.tick;
    const nm = from.name.toLowerCase();
    const r = rel(to, from);
    const menu = [];
    const o = (name, label, score) => menu.push({ name, label, score, cost: 0 });
    let text;
    if (st.type === "trade") {
      const d = st.deal;
      text = `${from.name} offers me ${d.giveN} ${itemName(d.give, to)} for 1 of my ${itemName(d.get, to)}.`;
      const gain = itemValue(d.give) * d.giveN - itemValue(d.get) + (FOOD[d.give] ? to.needs.hunger / 30 : 0);
      o("accept", `accept: give 1 ${itemName(d.get, to)}, get ${d.giveN} ${itemName(d.give, to)}`, 0.4 + gain / 3 + r.aff / 60 + (r.trust - 50) / 100 + (to.goal.id === "trader" ? 0.8 : 0));
      o("refuse", `refuse the trade`, 0.5 - gain / 6);
    } else if (st.type === "pact") {
      const a = bandOf(this, from), b = bandOf(this, to);
      text = `${from.name} of ${a.name} proposes a pact with ${b.name}: we share our land and stand together in a fight.`;
      const lead = b.leader === to.id;
      o("accept", `agree to the pact with ${a.name}`, 0.2 + r.aff / 50 + (r.trust - 50) / 100 + contested(this, to) * 0.6 + (lead ? 0.2 : 0) + to.traits.sociability * 0.03);
      o("refuse", "say no", 0.45 - r.aff / 100 + (to.goal.id === "hoarder" ? 0.3 : 0));
    } else {
      const band = bandOf(this, from);
      text = band ? `${from.name} asks me to join ${band.name}.` : `${from.name} proposes an alliance with me.`;
      const mine = bandOf(this, to);
      o("accept", band ? `join ${band.name}` : `form a band with ${from.name}`, 0.25 + r.aff / 50 + (r.trust - 50) / 100 + to.traits.sociability * 0.05 + (to.goal.social ? 0.4 : 0) - (mine ? 0.6 : 0) + contested(this, to) * 0.6);
      o("refuse", "say no", 0.5 - r.aff / 100);
    }
    if (to.traits.temper >= 6 || r.aff < -30) o(`attack-${nm}`, `attack ${from.name}`, -0.6 + to.traits.temper * 0.07 + (r.aff < -30 ? 0.8 : 0));
    for (let i = menu.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [menu[i], menu[j]] = [menu[j], menu[i]];
    }
    const ctx = { ...newPlanCtx(to, this), reply: true };
    const prompt = buildReplyPrompt(to, this, ctx, text, menu);
    const asked = this.tick;
    this.decider.decide({ simId: to.id, what: `answering ${from.name}'s offer`, prompt, options: menu.map((m) => ({ name: m.name, label: m.label, cost: 0, score: m.score })) }, true)
      .then((res) => this.onReply(offer, from, to, menu, prompt, text, res, asked));
    return offer;
  }

  onReply(offer, from, to, menu, prompt, text, res, asked) {
    let pick = menu.find((m) => m.name === res.name);
    const invalid = !pick;
    if (!pick) pick = menu.find((m) => m.name === "refuse");
    to.decisions.push({
      tick: this.tick, asked, turn: to.turnNo, step: "reply", budget: 0, left: 0,
      menu: menu.map((m) => ({ name: m.name, label: m.label, cost: 0 })), cut: [],
      probs: res.probs || {}, name: pick.name, raw: res.raw || null, invalid, ms: res.ms, waitMs: res.waitMs,
      decider: this.decider.name, prompt, reply: text,
    });
    if (to.decisions.length > CONFIG.historyCap) to.decisions.shift();
    if (!invalid) this.modelCaption(to, shortLabel(pick.label));
    if (!offer.pending || !from.alive || !to.alive) { offer.pending = false; return; }
    offer.pending = false;
    offer.answer = pick.name;
    const t = this.tick;
    if (pick.name === "accept") {
      // Offers that crossed: they are already together.
      if (offer.kind === "ally" && from.band != null && from.band === to.band) return;
      if (offer.kind === "pact" && pactBetween(this, from.band, to.band)) return;
      if (offer.kind === "trade") {
        const d = offer.deal;
        if ((from.inv[d.give] || 0) < d.giveN || !(to.inv[d.get] > 0)) {
          addLog(from, t, `${to.name} agreed to trade, but one of us no longer had the goods`, 0.3);
          return;
        }
        from.inv[d.give] -= d.giveN; if (!from.inv[d.give]) delete from.inv[d.give];
        to.inv[d.get] -= 1; if (!to.inv[d.get]) delete to.inv[d.get];
        to.inv[d.give] = (to.inv[d.give] || 0) + d.giveN;
        from.inv[d.get] = (from.inv[d.get] || 0) + 1;
        feel(from, to, 8, 6); feel(to, from, 8, 6);
        for (const s of [from, to]) if (s.goal.id === "trader") s.needs.purpose = Math.min(100, s.needs.purpose + 25);
        addLog(from, t, `traded ${d.giveN} ${d.give} to ${to.name} for 1 ${d.get}`, 0.6);
        addLog(to, t, `traded 1 ${d.get} to ${from.name} for ${d.giveN} ${d.give}`, 0.6);
        this.emit("trade", `${from.name} traded ${d.giveN} ${d.give} to ${to.name} for 1 ${d.get}`, from);
      } else if (offer.kind === "pact") {
        if (from.band == null || to.band == null || from.band === to.band) return;
        makePact(this, from.band, to.band);
        const a = bandOf(this, from), b = bandOf(this, to);
        feel(from, to, 12, 10); feel(to, from, 12, 10);
        for (const s of this.sims) if (s.alive && (s.band === from.band || s.band === to.band)) addLog(s, t, `${a.name} and ${b.name} made a pact: we share land and stand together`, 0.85);
        this.emit("band", `${a.name} and ${b.name} made a pact`, from);
      } else {
        const wasIn = from.band;
        const { band, fresh } = joinBand(this, from, to);
        // Whoever already had the band brought the other in.
        const [host, joiner] = wasIn === band.id ? [from, to] : [to, from];
        feel(from, to, 15, 10); feel(to, from, 15, 10);
        addLog(host, t, fresh ? `formed ${band.name} with ${joiner.name}` : `${joiner.name} joined ${band.name}`, 0.9);
        addLog(joiner, t, fresh ? `formed ${band.name} with ${host.name}` : `joined ${band.name}`, 0.9);
        this.emit("band", fresh ? `${from.name} and ${to.name} formed ${band.name}` : `${joiner.name} joined ${band.name}`, from);
      }
      speak(this, to, from, "accept", `accepting ${from.name}'s offer`);
    } else if (pick.name === "refuse") {
      feel(from, to, -5);
      const what = offer.kind === "ally" ? "alliance" : offer.kind;
      addLog(from, t, `${to.name} turned down my ${what}`, 0.4);
      addLog(to, t, `turned down ${from.name}'s ${what}`, 0.3);
      speak(this, to, from, "refuse", `turning down ${from.name}'s offer`);
    } else {
      speak(this, to, from, "attack", `attacking ${from.name} instead of answering their offer`);
      fight(this, to, from);
    }
  }

  eatEffect(sim, item, count, cooked) {
    const f = FOOD[item], n = sim.needs;
    n.hunger = Math.max(0, n.hunger - f.hunger * count * (cooked ? 2 : 1));
    n.thirst = Math.max(0, n.thirst - (f.thirst || 0) * count);
    if (f.health) {
      n.health += f.health * count;
      sim.lastHarm = "poisonous toadstools";
      addLog(sim, this.tick, "ate toadstools and was violently sick", 0.9);
      this.emit("mishap", `${sim.name} ate poisonous toadstools`, sim);
    } else {
      addLog(sim, this.tick, `ate ${count} ${itemName(item, sim)}${cooked ? ", roasted" : ""}`, 0.1);
    }
  }
}

// "gather wood at the deadwood (+2)" → "gather wood at the deadwood"
function shortLabel(label) {
  let t = String(label).replace(/\s*\([^)]*\)/g, "").replace(/, \d+ (px|pts)[^,]*$/, "").trim();
  if (t.length > 44) t = t.slice(0, 43).replace(/\s+\S*$/, "") + "…";
  return t;
}

export { patchLabel };
