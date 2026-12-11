// HUD, side panel (sim list, inspector, events, legend), input and minimap clicks.

import { CONFIG } from "./config.js";
import { RES, RECIPES, BUILDINGS, itemName, TRAITS, TERRAIN_NAME } from "./data.js";
import { needWords, computeBudget, ageWords, clock } from "./sim.js";
import { patchLabel } from "./actions.js";
import { randomSeed } from "./rng.js";
import { relWords, bandOf, homeFor, claimWho } from "./social.js";
import { campsOf, campLabel, holderName, missing, missingWords } from "./camps.js";
import { clearSave } from "./save.js";
import { INTENT_SYSTEM, REPLY_SYSTEM, intentSummary } from "./intent.js";
import { factsOf, factWords } from "./facts.js";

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
      // Only one island is kept, so a new one replaces the saved one.
      if (e.sims.length && !confirm("Start a new island? This one, and its castaways, will be gone.")) return;
      e.noSave = true;
      clearSave();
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
        // Follows the fingers, slowed to CONFIG.zoomSpeed.
        if (d > 0 && pinch.d > 0) r.zoomBy((d / pinch.d) ** CONFIG.zoomSpeed, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pinch.d = d;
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
    // Hovering: a small card naming what is under the pointer, kept fresh as things move.
    const tip = document.createElement("div");
    tip.id = "hover";
    tip.hidden = true;
    cv.parentElement.appendChild(tip);
    let hoverAt = null;
    const showHover = () => {
      if (!hoverAt) { tip.hidden = true; return; }
      const html = this.hoverHtml(r.thingsAt(hoverAt[0], hoverAt[1]));
      if (!html) { tip.hidden = true; return; }
      if (tip.innerHTML !== html) tip.innerHTML = html;
      tip.hidden = false;
      const W = cv.clientWidth, H = cv.clientHeight;
      const x = hoverAt[0] + 14 + tip.offsetWidth > W ? hoverAt[0] - 14 - tip.offsetWidth : hoverAt[0] + 14;
      const y = Math.min(H - tip.offsetHeight - 4, hoverAt[1] + 14);
      tip.style.left = `${Math.max(4, x)}px`; tip.style.top = `${Math.max(4, y)}px`;
    };
    cv.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse" || ev.buttons) { hoverAt = null; tip.hidden = true; return; }
      hoverAt = [ev.offsetX, ev.offsetY];
      showHover();
    });
    cv.addEventListener("pointerleave", () => { hoverAt = null; tip.hidden = true; });
    setInterval(() => { if (hoverAt) showHover(); }, 250);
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
      // Smooth: a mouse-wheel notch (~100 px) zooms CONFIG.zoomSpeed of a step, and a
      // trackpad's many small events add up to the same.
      const px = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1);
      r.zoomBy(1.4 ** ((-px / 100) * CONFIG.zoomSpeed), ev.offsetX, ev.offsetY);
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
    if (this.tab === "story" && now - (this.lastStory || 0) > 150) {
      this.lastStory = now;
      this.renderStory();
    }
    if (this.tab === "live" && now - (this.lastLive || 0) > 100) {
      this.lastLive = now;
      this.renderLive();
    }
    if (now - this.lastSlow > 400) {
      this.lastSlow = now;
      if (this.tab === "sim") this.renderSimTab(false);
    }
  }

  // --- Story: one chapter per day, written by the model at each dawn ------------------
  renderStory() {
    const root = $("#tab-story");
    const e = this.e;
    if (!root.dataset.wired) {
      root.dataset.wired = "1";
      root.innerHTML = `<div class="st-top"><p class="hint st-sum"></p><button class="st-dl">download</button></div><div class="st-chapters"></div>`;
      this.storyEls = new Map();
      root.querySelector(".st-dl").onclick = () => {
        const title = `# The island ${e.world.seed}\n\n`;
        const text = title + e.story.filter((c) => c.text).map((c) => `## Day ${c.day}\n\n${c.text}\n`).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
        a.download = `island-${e.world.seed}-story.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
    }
    const day = e.dayAt(e.tick);
    root.querySelector(".st-sum").textContent = e.story.length
      ? `${e.story.length} day${e.story.length > 1 ? "s" : ""} so far. Day ${day}'s chapter is written at dawn.`
      : `The first chapter is written at dawn, when day ${day} ends.`;
    root.querySelector(".st-dl").hidden = !e.story.some((c) => c.text);
    const box = root.querySelector(".st-chapters");
    for (const c of e.story) {
      let body;
      if (c.text) body = c.text.split(/\n\s*\n|\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim())}</p>`).join("");
      else {
        const live = c.req && c.req.live;
        body = live && live.text
          ? `<p class="st-live">${esc(live.text)}<span class="caret">▌</span></p>`
          : `<p class="hint">${live && live.state === "queued" ? "waiting for the model…" : "being written…"}</p>`;
      }
      const html = `<h4>Day ${c.day}${c.by === "notes" ? ` <small>(from the notes, no model)</small>` : ""}</h4>${body}`;
      let el = this.storyEls.get(c.day);
      if (!el) {
        el = document.createElement("article");
        el.className = "chapter";
        this.storyEls.set(c.day, el);
        box.appendChild(el);
      }
      if (el._html !== html) { el._html = html; el.innerHTML = html; }
    }
    if (!e.story.length && !box.innerHTML) box.innerHTML = "";
  }

  // --- Live: one steady card per castaway ----------------------------------------------
  // Each card shows what the model is doing for that castaway right now, and keeps its last
  // decision and last spoken line until newer ones are done, so there is time to read them.
  // Only cards whose content changed are redrawn.
  renderLive() {
    const root = $("#tab-live");
    const d = this.e.decider;
    if (!root.dataset.wired) {
      root.dataset.wired = "1";
      root.innerHTML = `<p class="hint lv-sum"></p><div class="lv-cards"></div>`;
      this.liveCards = new Map();
      root.onclick = (ev) => {
        const el = ev.target.closest("[data-sim]");
        const s = el && this.e.simById(+el.dataset.sim);
        if (s) { this.select(s); if (s.alive) { this.r.cam.x = s.x; this.r.cam.y = s.y; } }
      };
    }
    const sum = root.querySelector(".lv-sum"), box = root.querySelector(".lv-cards");
    if (!d || !d.live) {
      sum.textContent = "Pick a model to watch the castaways think. Without one they choose by need, instantly.";
      box.innerHTML = "";
      this.liveCards.clear();
      return;
    }
    const now = performance.now();
    const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;
    // A short label for what a line was: "step 3", "to Rory", "diary"…
    const tagOf = (what) => {
      let m;
      if ((m = /step (\d+)/.exec(what))) return `step ${m[1]}`;
      if ((m = /^answering (.+)'s offer/.exec(what))) return `reply to ${m[1]}`;
      if ((m = /^speaking (to .+)/.exec(what))) return m[1];
      if (/diary/.test(what)) return "diary";
      if (/question/.test(what)) return "to you";
      return what;
    };
    const jobs = new Map();
    for (const l of d.live.values()) {
      const cur = jobs.get(l.simId);
      // Show the job being worked on; otherwise the one that has waited longest.
      if (!cur || (cur.state === "queued" && (l.state !== "queued" || l.t0 < cur.t0))) jobs.set(l.simId, l);
    }
    const thinking = [...d.live.values()].filter((l) => l.state !== "queued").length;
    const waiting = [...d.live.values()].filter((l) => l.state === "queued").length;
    sum.textContent = `${thinking} of ${d.parallel} thinking · ${waiting} waiting in line${this.e.paused ? " · paused" : ""}. Click a card to follow that castaway.`;

    const sims = this.e.sims.slice().sort((a, b) => (b.alive - a.alive) || a.name.localeCompare(b.name));
    for (const sim of sims) {
      const l = jobs.get(sim.id);
      // The card is a fixed-height log of what the model wrote for this castaway, newest
      // at the bottom; the line being written now streams in with a caret.
      const lines = (d.history.get(sim.id) || []).map((h) => {
        const tag = esc(tagOf(h.what));
        const meant = h.meant && h.meant !== h.raw ? ` <span class="lv-meant">= ${esc(h.meant)}</span>` : "";
        return `<div class="lv-line ${h.kind}"><span class="lv-tag">${tag}</span><span class="lv-txt">${esc(h.raw) || "<i>(nothing)</i>"}${meant}</span></div>`;
      });
      let state;
      if (!sim.alive) state = `died of ${sim.diedOf}`;
      else if (!l) state = sim.status;
      else if (l.state === "queued") state = `waiting in line · ${secs(now - l.t0)}`;
      else {
        const tag = esc(tagOf(l.what));
        if (l.state === "reading") {
          state = `reading its prompt${l.total ? ` · ${Math.round((100 * l.read) / l.total)}%` : ""}`;
          lines.push(`<div class="lv-line ${l.kind} now"><span class="lv-tag">${tag}</span><span class="lv-txt"><span class="caret">▌</span></span></div>`);
        } else {
          state = `writing · ${secs(now - l.started)}`;
          lines.push(`<div class="lv-line ${l.kind} now"><span class="lv-tag">${tag}</span><span class="lv-txt">${esc(l.text)}<span class="caret">▌</span></span></div>`);
        }
      }
      if (!lines.length) lines.push(`<div class="lv-line"><span class="lv-tag"></span><span class="lv-txt"><i>nothing generated yet</i></span></div>`);
      const busy = l && l.state !== "queued" ? " busy" : "";
      const html = `<div class="lv-h"><i class="sw" style="background:${sim.colors.body}"></i><b>${esc(sim.name)}</b><span>${esc(state)}</span></div><div class="lv-log">${lines.join("")}</div>`;

      let el = this.liveCards.get(sim.id);
      if (!el) {
        el = document.createElement("div");
        el.dataset.sim = sim.id;
        this.liveCards.set(sim.id, el);
      }
      const cls = `lv${busy}${sim.alive ? "" : " dead"}`;
      if (el.className !== cls) el.className = cls;
      if (el._html !== html) { el._html = html; el.innerHTML = html; }
    }
    // Keep the cards in order without rebuilding them.
    sims.forEach((sim, i) => {
      const el = this.liveCards.get(sim.id);
      if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null);
    });
  }

  // One short line under a castaway in the list: condition, how long it pauses between
  // turns, and how many ticks its recent decisions took from asking to answer.
  simStats(s) {
    const n = s.needs;
    const v = (label, x, bad) => `<b class="${bad ? "warn" : ""}">${label} ${Math.round(x)}</b>`;
    const recent = s.decisions.filter((d) => d.asked != null && d.step !== "reply").slice(-10);
    const took = recent.length ? recent.reduce((a, d) => a + (d.tick - d.asked), 0) / recent.length : null;
    const gap = Math.max(1, CONFIG.turnGap + (s.pace ?? 0));
    return `<small>${v("hp", n.health, n.health < 30)} · ${v("hunger", n.hunger, n.hunger >= 80)} · ${v("thirst", n.thirst, n.thirst >= 80)}</small>` +
      `<small>pause <b>${gap}t</b> · decision <b>${took == null ? "–" : `${took < 1 ? "<1" : took.toFixed(1)}t`}</b> · <b>${s.decisions.length}</b> made</small>`;
  }

  renderSimTab(full) {
    const root = $("#tab-sim");
    const sim = this.sim;
    if (!sim) {
      const rows = this.e.sims
        .slice()
        .sort((a, b) => (b.alive - a.alive) || a.name.localeCompare(b.name))
        .map((s) => `<li data-id="${s.id}" class="${s.alive ? "" : "dead"}"><i style="background:${s.colors.body}"></i>${esc(s.name)}<span>${esc(s.alive ? s.status : `died of ${s.diedOf}`)}</span>${s.alive ? this.simStats(s) : ""}</li>`)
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
    root.querySelector(".inv").innerHTML = `<span class="lbl">carrying</span> ${inv.length ? inv.join(", ") : "nothing"}${campsOf(this.e, sim).length ? ` · ${campLabel(this.e, campsOf(this.e, sim)[0], sim)}${homeFor(this.e, sim) ? " with a shelter" : ""}` : homeFor(this.e, sim) ? " · has a shelter" : ""}${bandTxt}${said}`;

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
    // The intent mind: what this castaway wants right now, and why.
    const it = sim.alive && intentSummary(this.e, sim);
    if (it) plan = `<p class="intent"><span class="lbl">wants (${esc(it.drive)})</span> <b>${esc(it.label)}</b>${it.progress ? ` <small>· ${esc(it.progress)}</small>` : ""}<br><small>${esc(it.why)} · ${it.turns} turn${it.turns === 1 ? "" : "s"} on it so far</small></p>` + plan;
    root.querySelector(".plan").innerHTML = plan;
  }

  renderDecisions(root, sim) {
    const box = root.querySelector(".decs");
    if (!box) return;
    const list = sim.decisions;
    // Old decisions drop off the front of the list, so new ones are found after the last
    // one drawn rather than by count. Decisions dropped from history leave the panel too.
    if (this.renderedDecisions === 0) this.lastDrawnDec = null;
    let start = this.lastDrawnDec ? list.lastIndexOf(this.lastDrawnDec) + 1 : 0;
    if (this.lastDrawnDec && start === 0) { box.innerHTML = ""; start = 0; }
    if (!list.length && !box.innerHTML) box.innerHTML = `<p class="hint empty">No decisions yet.</p>`;
    const frag = [];
    for (let i = start; i < list.length; i++) frag.push(this.decisionHtml(list[i]));
    if (frag.length) {
      const empty = box.querySelector(".empty");
      if (empty) empty.remove();
      box.insertAdjacentHTML("afterbegin", frag.reverse().join(""));
      this.lastDrawnDec = list[list.length - 1];
      this.renderedDecisions = list.length;
    }
    while (box.children.length > list.length && box.children.length > 1) box.lastElementChild.remove();
  }

  // The hover card: the castaway, building, fire, grave or patch under the pointer, then the
  // ground and whose camp it is.
  hoverHtml(t) {
    const e = this.e, rows = [];
    const who = (h) => esc(holderName(e, h));
    if (t.sim) {
      const s = t.sim, it = s.mind && s.mind.intent && !s.mind.intent.over ? s.mind.intent : null;
      rows.push(`<b>${esc(s.name)}</b> · ${esc(s.status)}`);
      if (it) rows.push(`wants to ${esc(it.label)}`);
      rows.push(`<small>hp ${Math.round(s.needs.health)} · hunger ${Math.round(s.needs.hunger)} · thirst ${Math.round(s.needs.thirst)} · ${esc(s.goal.id)}</small>`);
    } else if (t.building) {
      const b = t.building, def = BUILDINGS[b.kind];
      if (b.done) {
        rows.push(`<b>${esc(def.label)}</b> of ${who(b)}`);
        rows.push(`<small>${esc(def.what)}</small>`);
        if (b.kind === "store") {
          const items = Object.entries(b.items || {}).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${esc(k)}`);
          rows.push(`holds ${items.length ? items.join(", ") : "nothing"}`);
        }
        if (b.kind === "garden" && b.patch != null) { const p = e.world.patches[b.patch]; if (p) rows.push(`${Math.floor(p.amount)} of ${p.max} vegetables ready`); }
      } else if (b.ruined) {
        rows.push(`<b>abandoned ${esc(def.label)} site</b>`);
      } else {
        const m = missing(b);
        rows.push(`<b>${esc(def.label)}</b> being built by ${who(b)}`);
        rows.push(Object.keys(m).length ? `needs ${esc(missingWords(m))}` : `needs ${Math.ceil(def.work - b.work)} more work`);
      }
    } else if (t.fire) {
      const f = t.fire;
      rows.push(`<b>campfire</b>${f.ownerName ? ` lit by ${esc(f.ownerName)}` : ""}`);
      if (f.ticks != null) rows.push(`<small>burns about ${Math.max(1, Math.round((f.ticks / CONFIG.dayTicks) * 24))} more hours</small>`);
    } else if (t.body) {
      rows.push(`<b>grave of ${esc(t.body.name)}</b>`);
      rows.push(`<small>died on day ${e.dayAt(t.body.tick)}</small>`);
    } else if (t.patch) {
      const p = t.patch;
      const poison = p.poisonous ? " <small>(poisonous)</small>" : "";
      rows.push(`<b>${esc(p.label)}</b>${poison}`);
      if (p.kind !== "water") rows.push(Math.floor(p.amount) > 0 ? `${Math.floor(p.amount)} of ${p.max} ${esc(itemName(p.item))} left` : "picked bare, regrowing");
      if (p.claim) rows.push(`<small>on ${esc(claimWho(e, p))}'s land</small>`);
    }
    if (t.terrain == null) return rows.join("<br>");
    const ground = [TERRAIN_NAME[t.terrain]];
    if (t.camp) ground.push(`${esc(holderName(e, t.camp))}'s camp`);
    rows.push(`<small class="dim">${ground.join(" · ")}</small>`);
    return rows.join("<br>");
  }

  // One decision: what the model was told, what it answered, and what that became.
  decisionHtml(d) {
    const e = this.e;
    const model = d.decider && d.decider !== "stub" && d.decider !== "code";
    const response = model
      ? `<div class="dec-out">${d.raw ? esc(d.raw) : "<i>(empty answer)</i>"}</div>`
      : d.decider === "code" ? `<div class="dec-out stub">only one option (no model call)</div>`
      : `<div class="dec-out stub">stub, no model: picked by need</div>`;
    const did = `<span>${esc(d.name)}</span>`;
    // Decisions in saves from before the intent mind have no trigger and no system prompt.
    const where = d.reply ? `reply to an offer` : d.intent ? `choice · ${d.trigger}` : `turn ${d.turn}`;
    const system = d.sys === "intent" ? INTENT_SYSTEM : d.sys === "reply" ? REPLY_SYSTEM : "";
    // Each option with its drive, reason and probability.
    const opts = d.menu
      ? `<ul class="dec-opts">${d.menu.map((m) => {
        const p = d.probs && d.probs[m.name] != null ? Math.round(d.probs[m.name] * 100) : null;
        return `<li class="${m.name === d.name ? "pick" : ""}"><span class="pb"><i style="width:${p ?? 0}%"></i></span><b>${esc(m.name)}</b>${m.drive ? ` <small class="drv">${esc(m.drive)}</small>` : ""}${p != null ? ` <small>${p}%</small>` : ""}<br><small>${esc(m.label)}${m.why ? `. ${esc(m.why)}` : ""}</small></li>`;
      }).join("")}</ul>` : "";
    return `<div class="dec${d.invalid ? " bad" : ""}">
      <div class="dec-h">day ${e.dayAt(d.tick)} ${clock(e, d.tick)} · ${where}${d.ms != null ? ` · ${d.ms} ms` : ""}</div>
      ${d.reply ? `<div class="dec-r">${esc(d.reply)}</div>` : ""}
      ${response}
      ${opts}
      <div class="dec-did">→ ${did}${d.invalid ? ` <b>(invalid answer)</b>` : ""}</div>
      ${d.prompt ? `<details class="dec-p"><summary>prompt</summary><pre class="sys">${esc(system)}</pre><pre>${esc(d.prompt)}</pre></details>` : ""}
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
    const facts = factsOf(sim).slice().sort((a, b) => b.str - a.str)
      .map((f) => `<li><small class="fk">${esc(f.kind)}${f.held ? " · held" : ""}</small> ${esc(factWords(e, sim, f))} <small>· ${Math.round(f.str * 100)}%</small></li>`).join("");
    const mind = sim.mind && sim.mind.history.length ? sim.mind.history.slice(-8).reverse()
      .map((h) => `<li><small>day ${e.dayAt(h.tick)} ${clock(e, h.tick)}</small> ${esc(h.name)} <small>(${esc(h.drive)}) ← ${esc(h.trigger)}${h.outcome ? ` → ${esc(h.outcome)}` : ""}${h.why ? `: ${esc(h.why)}` : ""}</small></li>`).join("") : "";
    const night = sim.lastNightMove ? ` <small>· last night: ${esc(sim.lastNightMove.verb.toLowerCase())} ${esc(sim.lastNightMove.name)}</small>` : "";
    const html = `
      ${facts ? `<h4>On their mind (facts)${night}</h4><ul class="mem facts">${facts}</ul>` : ""}
      ${mind ? `<h4>What they set out to do</h4><ul class="mem">${mind}</ul>` : ""}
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
      `<li><i style="background:${d.color}"></i>${esc(d.label)} <small>${d.cost} pts → ${d.yield} ${esc(d.item)}${k === "garden" ? `, grows about ${Math.round(CONFIG.gardenGrowth * CONFIG.dayTicks)} a day, only in a camp's garden` : d.regen ? `, regrows in ${d.regen} ticks` : ", never regrows"}${d.needs ? `, needs a ${d.needs.join(" or ")}` : ""}</small></li>`).join("");
    const recipes = Object.values(RECIPES).map((r) =>
      `<li>${esc(r.label)} <small>${Object.entries(r.needs).map(([k, v]) => `${v} ${k}`).join(" + ")}${r.requires ? ` (holding ${r.requires})` : ""}, ${r.cost} pts${r.what ? `: ${esc(r.what)}` : ""}</small></li>`).join("");
    const buildings = Object.values(BUILDINGS).map((b) =>
      `<li>${esc(b.label)} <small>${Object.entries(b.needs).map(([k, v]) => `${v} ${k}`).join(" + ")}, ${b.work} work: ${esc(b.what)}</small></li>`).join("");
    $("#tab-island").innerHTML = `
      <p class="hint">Seed <b>${esc(this.e.world.seed)}</b>. The seed is in the URL, so a link brings back the same island.</p>
      <h4>Resources</h4><ul class="legend"><li><i style="background:#4ec3ff"></i>fresh water <small>spring, pond, stream: 1 pt to drink</small></li>${rows}<li><i style="background:#c9b6ff"></i>toadstools <small>look like mushrooms to most</small></li></ul>
      <h4>Crafting</h4><ul class="legend">${recipes}</ul>
      <h4>Camp buildings</h4><p class="hint">Built together inside a camp: anyone of the band brings materials (from their hands or the camp's store), then labour. Each finished one makes the camp's land bigger.</p><ul class="legend">${buildings}</ul>
      <h4>Keys</h4><p class="hint">drag pan · wheel zoom · space pause · f follow · esc deselect</p>`;
  }
}

export { computeBudget };
