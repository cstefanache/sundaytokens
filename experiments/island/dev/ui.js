// HUD, side panel (sim list, inspector, events, legend), input and minimap clicks.

import { CONFIG } from "./config.js";
import { RES, RECIPES, itemName, TRAITS, TERRAIN_NAME } from "./data.js";
import { needWords, computeBudget, ageWords } from "./sim.js";
import { clock } from "./prompt.js";
import { patchLabel } from "./actions.js";
import { randomSeed } from "./rng.js";
import { relWords, bandOf } from "./social.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const $ = (sel, root = document) => root.querySelector(sel);

const NEED_ORDER = ["thirst", "hunger", "energy", "health", "warmth", "social", "purpose"];
const BAD_HIGH = new Set(["thirst", "hunger"]);

export class UI {
  constructor(engine, renderer) {
    this.e = engine;
    this.r = renderer;
    this.tab = "sim";
    this.subtab = "decisions";
    this.selectedId = null;
    this.renderedDecisions = 0;
    this.lastSlow = 0;
    this.bind();
    this.renderLegend();
    engine.onEvent = (ev) => this.addEvent(ev);
  }

  bind() {
    const e = this.e, r = this.r;
    $("#pause").onclick = () => this.togglePause();
    document.querySelectorAll("[data-speed]").forEach((b) => {
      b.onclick = () => { e.speed = +b.dataset.speed; e.paused = false; this.syncButtons(); };
    });
    $("#add").onclick = () => { if (!e.decider) return; const s = e.addCastaway(); this.select(s); };
    $("#wreck").onclick = () => { if (e.decider) e.shipwreck(); };
    $("#newisle").onclick = () => {
      const q = new URLSearchParams(location.search);
      q.set("seed", randomSeed());
      location.search = q.toString();
    };
    $("#follow").onclick = () => { r.follow = !r.follow; this.syncButtons(); };
    document.querySelectorAll("#side nav button").forEach((b) => {
      b.onclick = () => { this.tab = b.dataset.tab; this.showTab(); };
    });
    $("#side-toggle").onclick = () => document.body.classList.toggle("side-closed");

    // canvas: drag to pan, click to select, wheel to zoom
    const cv = r.canvas;
    let down = null;
    const pointers = new Map();
    let pinch = null;
    cv.addEventListener("pointerdown", (ev) => {
      cv.setPointerCapture(ev.pointerId);
      pointers.set(ev.pointerId, [ev.offsetX, ev.offsetY]);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
        down = null;
      } else down = { x: ev.offsetX, y: ev.offsetY, cx: r.cam.x, cy: r.cam.y, moved: false };
    });
    cv.addEventListener("pointermove", (ev) => {
      if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, [ev.offsetX, ev.offsetY]);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (Math.abs(d - pinch.d) > 40) {
          r.zoomAt(d > pinch.d ? 1 : -1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
          pinch.d = d;
        }
        return;
      }
      if (!down) return;
      const dx = ev.offsetX - down.x, dy = ev.offsetY - down.y;
      if (!down.moved && Math.hypot(dx, dy) > 4) { down.moved = true; r.follow = false; this.syncButtons(); }
      if (down.moved) {
        r.cam.x = down.cx - dx / r.cam.zoom;
        r.cam.y = down.cy - dy / r.cam.zoom;
        r.clampCam();
      }
    });
    const up = (ev) => {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) pinch = null;
      if (down && !down.moved) {
        const s = r.simAt(ev.offsetX, ev.offsetY);
        this.select(s);
      }
      down = null;
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", (ev) => { pointers.delete(ev.pointerId); down = null; pinch = null; });
    cv.addEventListener("wheel", (ev) => {
      ev.preventDefault();
      r.zoomAt(ev.deltaY < 0 ? 1 : -1, ev.offsetX, ev.offsetY);
    }, { passive: false });

    const mini = r.mini;
    const miniGo = (ev) => {
      const rect = mini.getBoundingClientRect();
      r.cam.x = ((ev.clientX - rect.left) / rect.width) * e.world.N;
      r.cam.y = ((ev.clientY - rect.top) / rect.height) * e.world.N;
      r.follow = false;
      this.syncButtons();
    };
    mini.addEventListener("pointerdown", (ev) => { miniGo(ev); mini.setPointerCapture(ev.pointerId); });
    mini.addEventListener("pointermove", (ev) => { if (ev.buttons) miniGo(ev); });

    addEventListener("keydown", (ev) => {
      if (ev.target.closest && ev.target.closest("input, textarea")) return;
      const step = 40 / r.cam.zoom;
      if (ev.key === " ") { ev.preventDefault(); this.togglePause(); }
      else if (ev.key === "f") { r.follow = !r.follow; this.syncButtons(); }
      else if (ev.key === "+" || ev.key === "=") r.zoomAt(1, r.canvas.clientWidth / 2, r.canvas.clientHeight / 2);
      else if (ev.key === "-") r.zoomAt(-1, r.canvas.clientWidth / 2, r.canvas.clientHeight / 2);
      else if (ev.key === "ArrowLeft") r.cam.x -= step;
      else if (ev.key === "ArrowRight") r.cam.x += step;
      else if (ev.key === "ArrowUp") r.cam.y -= step;
      else if (ev.key === "ArrowDown") r.cam.y += step;
      else if (ev.key === "Escape") this.select(null);
      else return;
      r.clampCam();
    });
    this.syncButtons();
    this.showTab();
  }

  togglePause() {
    if (!this.e.decider) return;
    this.e.paused = !this.e.paused;
    this.syncButtons();
  }

  syncButtons() {
    $("#pause").textContent = this.e.paused ? "▶ play" : "❚❚ pause";
    document.querySelectorAll("[data-speed]").forEach((b) => b.classList.toggle("on", !this.e.paused && +b.dataset.speed === this.e.speed));
    $("#follow").classList.toggle("on", this.r.follow);
  }

  showTab() {
    document.querySelectorAll("#side nav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === this.tab));
    document.querySelectorAll("#side section").forEach((s) => { s.hidden = s.id !== `tab-${this.tab}`; });
    if (this.tab === "sim") this.renderSimTab(true);
  }

  select(sim) {
    this.selectedId = sim ? sim.id : null;
    this.r.selected = sim || null;
    if (!sim) this.r.follow = false;
    this.renderedDecisions = 0;
    this.tab = "sim";
    document.body.classList.remove("side-closed");
    this.showTab();
    this.syncButtons();
  }

  get sim() { return this.e.sims.find((s) => s.id === this.selectedId) || null; }

  // --- per-frame / periodic updates -------------------------------------------------
  update(now) {
    const e = this.e;
    const night = e.night ? "☾" : "☀";
    $("#clock").textContent = `day ${e.dayAt(e.tick)} ${clock(e, e.tick)} ${night}`;
    const tps = e.tps.toFixed(1);
    const stall = e.stalled ? " · waiting on decider" : "";
    $("#stats").textContent = `${e.alive} alive · ${e.thinking} thinking · ${tps} ticks/s${stall}`;
    $("#stats").classList.toggle("warn", e.stalled);
    const d = e.decider;
    $("#decider").textContent = d
      ? `mind: ${d.label} · ${d.pending} queued · avg ${d.done ? Math.round(d.totalMs / d.done) : 0} ms${d.errors ? ` · ${d.errors} errors` : ""}`
      : "mind: not chosen yet";
    if (now - this.lastSlow > 400) {
      this.lastSlow = now;
      if (this.tab === "sim") this.renderSimTab(false);
    }
  }

  renderSimTab(full) {
    const root = $("#tab-sim");
    const sim = this.sim;
    if (!sim) {
      const rows = this.e.sims
        .slice()
        .sort((a, b) => (b.alive - a.alive) || a.name.localeCompare(b.name))
        .map((s) => `<li data-id="${s.id}" class="${s.alive ? "" : "dead"}"><i style="background:${s.colors.body}"></i>${esc(s.name)}<span>${esc(s.alive ? s.status : `died of ${s.diedOf}`)}</span></li>`)
        .join("");
      root.innerHTML = `<p class="hint">Click a castaway on the island, or pick one:</p><ul class="simlist">${rows}</ul>`;
      root.querySelectorAll("li").forEach((li) => {
        li.onclick = () => {
          const s = this.e.sims.find((x) => x.id === +li.dataset.id);
          this.select(s);
          if (s.alive) { this.r.cam.x = s.x; this.r.cam.y = s.y; if (this.r.cam.zoom < 3) this.r.cam.zoom = 3; }
        };
      });
      return;
    }
    if (full || !root.querySelector(".insp")) {
      root.innerHTML = `
        <div class="insp">
          <div class="insp-head">
            <button class="back" title="all castaways">◂</button>
            <i class="swatch" style="background:${sim.colors.body}"></i>
            <b>${esc(sim.name)}</b>
            <span class="goal">${esc(sim.goal.id)}</span>
          </div>
          <p class="story">${esc(sim.backstory)} <em>Goal: ${esc(sim.goal.text)}.</em></p>
          <div class="traits">${TRAITS.map((t) => `<span title="${t}">${t.slice(0, 3)} <b>${sim.traits[t]}</b></span>`).join("")}</div>
          <div class="needs"></div>
          <div class="inv"></div>
          <div class="plan"></div>
          <form class="whisper" autocomplete="off">
            <input name="w" maxlength="200" placeholder="whisper a thought into ${esc(sim.name)}'s head…" ${sim.alive ? "" : "disabled"}>
            <button ${sim.alive ? "" : "disabled"}>whisper</button>
          </form>
          <nav class="sub">
            <button data-sub="decisions">Decisions</button>
            <button data-sub="memory">Memory</button>
            <button data-sub="ask">Ask</button>
          </nav>
          <div class="subbody" data-body="decisions"><div class="decs"></div></div>
          <div class="subbody" data-body="memory"></div>
          <div class="subbody" data-body="ask">
            <div class="chat"></div>
            <form class="askf" autocomplete="off">
              <input name="q" maxlength="300" placeholder="ask ${esc(sim.name)} something…" ${sim.alive ? "" : "disabled"}>
              <button ${sim.alive ? "" : "disabled"}>ask</button>
            </form>
            <p class="hint">${esc(sim.name)} answers in character from what they know. Questions jump the model's queue.</p>
          </div>
        </div>`;
      root.querySelector(".back").onclick = () => this.select(null);
      root.querySelector(".whisper").onsubmit = (ev) => {
        ev.preventDefault();
        const input = ev.target.elements.w;
        if (!input.value.trim()) return;
        this.e.whisper(sim, input.value);
        input.value = "";
        input.placeholder = "whispered. It may stick, or fade overnight.";
      };
      root.querySelector(".askf").onsubmit = (ev) => {
        ev.preventDefault();
        const input = ev.target.elements.q;
        if (!input.value.trim()) return;
        this.e.ask(sim, input.value).then(() => this.renderChat(root, sim));
        input.value = "";
        this.renderChat(root, sim);
      };
      root.querySelectorAll(".sub button").forEach((b) => {
        b.onclick = () => { this.subtab = b.dataset.sub; this.syncSub(root); this.renderMemory(root, sim); };
      });
      this.renderedDecisions = 0;
      this.syncSub(root);
    }
    this.renderNeeds(root, sim);
    this.renderDecisions(root, sim);
    if (this.subtab === "memory") this.renderMemory(root, sim);
    if (this.subtab === "ask") this.renderChat(root, sim);
  }

  renderChat(root, sim) {
    const box = root.querySelector(".chat");
    if (!box) return;
    const key = sim.chat.map((c) => (c.pending ? "…" : c.text)).join("|");
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.innerHTML = sim.chat.length
      ? sim.chat.map((c) => `<p class="${c.who === "you" ? "you" : "them"}"><b>${esc(c.who)}</b> ${c.pending ? "<i>thinking…</i>" : esc(c.text)}</p>`).join("")
      : `<p class="hint">Ask why they did something, who they trust, or what they plan.</p>`;
    box.scrollTop = box.scrollHeight;
  }

  syncSub(root) {
    root.querySelectorAll(".sub button").forEach((b) => b.classList.toggle("on", b.dataset.sub === this.subtab));
    root.querySelectorAll(".subbody").forEach((b) => { b.hidden = b.dataset.body !== this.subtab; });
  }

  renderNeeds(root, sim) {
    const n = sim.needs, w = needWords(n);
    root.querySelector(".needs").innerHTML = NEED_ORDER.map((k) => {
      const v = Math.round(n[k]);
      const good = BAD_HIGH.has(k) ? 100 - v : v;
      const cls = good < 20 ? "crit" : good < 45 ? "low" : "";
      return `<div class="need ${cls}"><span class="k">${k}</span><span class="bar"><i style="width:${v}%"></i></span><span class="w">${esc(w[k])}</span></div>`;
    }).join("") + (sim.alive ? "" : `<p class="dead-note">Died of ${esc(sim.diedOf)}.</p>`);

    const inv = Object.entries(sim.inv).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${esc(itemName(k, sim))}`);
    const band = bandOf(this.e, sim);
    const bandTxt = band ? ` · ${band.leader === sim.id ? "leads" : "in"} <b>${esc(band.name)}</b>` : "";
    const said = sim.speech ? `<p class="said">“${esc(sim.speech.text)}”</p>` : "";
    root.querySelector(".inv").innerHTML = `<span class="lbl">carrying</span> ${inv.length ? inv.join(", ") : "nothing"}${sim.home ? " · has a shelter" : ""}${bandTxt}${said}`;

    const tr = sim.turn;
    let plan = "";
    if (!sim.alive) plan = "";
    else if (!tr) plan = `<span class="lbl">status</span> ${esc(sim.status)}`;
    else {
      const steps = tr.steps.map((s, i) => {
        const cls = i < tr.execIndex - 1 || (i === tr.execIndex - 1 && !tr.cur) ? "done" : i === tr.execIndex - 1 ? "now" : "next";
        return `<li class="${cls}">${esc(s.label)} <small>(${s.cost})</small></li>`;
      }).join("");
      const thinking = tr.pending ? `<li class="think">thinking…</li>` : "";
      plan = `<span class="lbl">turn ${tr.no} · budget ${tr.budget} · ${tr.ctx.left} left to plan</span><ol>${steps}${thinking}</ol>`;
    }
    if (sim.lastInterrupt && this.e.tick - sim.lastInterrupt.tick < 30) {
      plan += `<p class="interrupt">interrupted: ${esc(sim.lastInterrupt.reason)}</p>`;
    }
    root.querySelector(".plan").innerHTML = plan;
  }

  renderDecisions(root, sim) {
    const box = root.querySelector(".decs");
    if (!box) return;
    const list = sim.decisions;
    if (this.renderedDecisions > list.length) { box.innerHTML = ""; this.renderedDecisions = 0; }
    if (!list.length && !box.innerHTML) box.innerHTML = `<p class="hint empty">No decisions yet.</p>`;
    const frag = [];
    for (let i = this.renderedDecisions; i < list.length; i++) frag.push(this.decisionHtml(list[i]));
    if (frag.length) {
      const empty = box.querySelector(".empty");
      if (empty) empty.remove();
      box.insertAdjacentHTML("afterbegin", frag.reverse().join(""));
      while (box.children.length > 80) box.lastElementChild.remove();
      this.renderedDecisions = list.length;
    }
  }

  decisionHtml(d) {
    const e = this.e;
    const opts = d.menu.map((m) => {
      const p = d.probs[m.name] || 0;
      const pct = Math.round(p * 100);
      return `<div class="opt ${m.name === d.name ? "chosen" : ""}"><span class="bar"><i style="width:${Math.max(1, pct)}%"></i></span><span class="p">${pct}%</span><span class="t"><b>${esc(m.name)}</b> ${esc(m.label)}${m.cost ? ` <small>(${m.cost})</small>` : ""}</span></div>`;
    }).join("");
    const cut = d.cut && d.cut.length ? `<details><summary>${d.cut.length} option(s) left off the menu</summary><ul>${d.cut.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></details>` : "";
    return `<div class="dec">
      ${d.reply ? `<div class="dec-r">reply: ${esc(d.reply)}</div>` : ""}
      <div class="dec-h">day ${e.dayAt(d.tick)} ${clock(e, d.tick)} · ${d.reply ? "answer to an offer" : `turn ${d.turn} step ${d.step} · ${d.left}/${d.budget} pts`} · ${d.ms} ms${d.invalid ? ` · <b>invalid answer${d.raw ? `: ${esc(d.raw)}` : ""}</b>` : ""}</div>
      ${opts}${cut}
      <details><summary>prompt</summary><pre>${esc(d.prompt)}</pre></details>
    </div>`;
  }

  renderMemory(root, sim) {
    const body = root.querySelector('[data-body="memory"]');
    if (!body || body.hidden) return;
    const e = this.e, w = e.world, m = sim.mem;
    const sleep = sim.lastSleep ? ` <small>· last sleep ${Math.round(sim.lastSleep.q * 100)}%</small>` : "";
    const diary = m.diary.slice().reverse().map((d) => `<li><small>day ${d.day}</small> ${esc(d.text)}</li>`).join("");
    const lessons = m.lessons.map((l) => `<li class="${l.whisper ? "whisper" : ""}">${esc(l.text)}${l.whisper ? " <small>(your whisper)</small>" : ""}</li>`).join("");
    const opinions = [...m.opinions.entries()].reverse().map(([nm, o]) => `<li><b>${esc(nm)}</b> ${esc(o.text)}</li>`).join("");
    const people = [...sim.rel.entries()]
      .map(([id, r]) => ({ o: e.simById(id), r }))
      .filter((x) => x.o)
      .sort((a, b) => b.r.aff - a.r.aff)
      .map(({ o, r }) => `<li class="${o.alive ? "" : "dead"}"><i style="background:${o.colors.body}"></i>${esc(o.name)} <small>${esc(relWords(sim, o))} · affinity ${Math.round(r.aff)} · trust ${Math.round(r.trust)}${o.alive ? "" : " · dead"}</small></li>`).join("");
    const places = [...sim.places.values()]
      .sort((a, b) => b.seen - a.seen)
      .map((pm) => {
        const p = w.patches[pm.id];
        const amt = p.kind === "water" ? "" : ` · ${pm.amount} left`;
        const teller = pm.toldBy != null ? ` · told by ${esc(e.simById(pm.toldBy)?.name || "someone")}${pm.lie ? " <b class='lie'>(a lie)</b>" : ""}` : "";
        return `<li>${esc(patchLabel(p, sim))} <small>(${Math.round(p.ax)}, ${Math.round(p.ay)}) · seen ${esc(ageWords(e.tick - pm.seen))}${amt}${teller}</small></li>`;
      }).join("");
    const log = sim.log.slice(-40).reverse()
      .map((l) => `<li class="${l.whisper ? "whisper" : l.imp >= 0.7 ? "imp" : ""}"><small>day ${e.dayAt(l.tick)} ${clock(e, l.tick)}</small> ${esc(l.text)}</li>`).join("");
    const biomes = [...sim.biomesSeen].map((t) => TERRAIN_NAME[t]).join(", ");
    const html = `
      <h4>Kept after sleeping${sleep}</h4>
      ${sim.whisper ? `<p class="whisper">On their mind: “${esc(sim.whisper.text)}” <small>(your whisper, decided tonight)</small></p>` : ""}
      <h5>Diary</h5><ul class="mem">${diary || "<li class='hint'>Nothing yet. Notes are written when they sleep at night.</li>"}</ul>
      ${lessons ? `<h5>Lessons</h5><ul class="mem">${lessons}</ul>` : ""}
      ${opinions ? `<h5>Opinions</h5><ul class="mem">${opinions}</ul>` : ""}
      <h4>People</h4><ul class="mem people">${people || "<li class='hint'>Hasn't met anyone yet.</li>"}</ul>
      <h4>Places remembered (${sim.places.size}/${CONFIG.memoryPlaces})</h4><ul class="mem">${places || "<li>none</li>"}</ul>
      <h4>Raw log, newest first</h4><ul class="mem log">${log}</ul>
      <p class="hint">Land seen: ${esc(biomes || "none")}.</p>`;
    if (body._html !== html) { body._html = html; body.innerHTML = html; }
  }

  addEvent(ev) {
    const box = $("#tab-events");
    const e = this.e;
    const li = document.createElement("li");
    li.className = `ev ev-${ev.type}`;
    li.innerHTML = `<small>day ${e.dayAt(ev.tick)} ${clock(e, ev.tick)}</small> ${esc(ev.text)}`;
    li.onclick = () => {
      const s = e.sims.find((x) => x.id === ev.simId);
      if (ev.x != null) { this.r.cam.x = ev.x; this.r.cam.y = ev.y; if (this.r.cam.zoom < 3) this.r.cam.zoom = 3; }
      if (s) this.select(s);
    };
    let ul = box.querySelector("ul");
    if (!ul) { box.innerHTML = "<ul class='events'></ul>"; ul = box.querySelector("ul"); }
    ul.prepend(li);
    while (ul.children.length > 200) ul.lastElementChild.remove();
    const tabBtn = document.querySelector('#side nav [data-tab="events"]');
    if (this.tab !== "events") tabBtn.classList.add("ping");
    if (this.tab === "events") tabBtn.classList.remove("ping");
  }

  renderLegend() {
    const rows = Object.entries(RES).map(([k, d]) =>
      `<li><i style="background:${d.color}"></i>${esc(d.label)} <small>${d.cost} pts → ${d.yield} ${esc(d.item)}${d.regen ? `, regrows in ${d.regen} ticks` : ", never regrows"}${d.needs ? `, needs a ${d.needs}` : ""}</small></li>`).join("");
    const recipes = Object.values(RECIPES).map((r) =>
      `<li>${esc(r.label)} <small>${Object.entries(r.needs).map(([k, v]) => `${v} ${k}`).join(" + ")}${r.requires ? ` (holding ${r.requires})` : ""}, ${r.cost} pts</small></li>`).join("");
    $("#tab-island").innerHTML = `
      <p class="hint">Seed <b>${esc(this.e.world.seed)}</b>. The seed is in the URL, so a link brings back the same island.</p>
      <h4>Resources</h4><ul class="legend"><li><i style="background:#4ec3ff"></i>fresh water <small>spring, pond, stream: 1 pt to drink</small></li>${rows}<li><i style="background:#c9b6ff"></i>toadstools <small>look like mushrooms to most</small></li></ul>
      <h4>Crafting</h4><ul class="legend">${recipes}</ul>
      <h4>Keys</h4><p class="hint">drag pan · wheel zoom · space pause · f follow · esc deselect</p>`;
  }
}

export { computeBudget };
