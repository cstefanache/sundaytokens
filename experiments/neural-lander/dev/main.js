// Neural Lander: a tiny feed-forward network flies the lander; every round a language
// model reads how the flights went and rewrites a few weights.
// The weights are kept from crash to crash and between visits (localStorage).

import { Net, fmt, INPUTS, OUTPUTS } from "./net.js";
import { Flight, makeScenario, rng, WORLD } from "./lander.js";
import { rewardTest, comboTest, rewardSteps, comboSteps, spread, testEdit } from "./probe.js";
import { EDITORS, QwenEditor, hasWebGPU, buildPrompt, topMoves } from "./editor.js";
import { DEMO, DEMO_SEED, DemoEditor } from "./demo.js";
import { roundStats, changes } from "./scoring.js";
import { DEFAULT_PROMPTS, PLACEHOLDERS, loadPrompts, savePrompts, isDefault } from "./prompts.js";
import { drawGame, drawChart } from "./render.js";
import { drawStrip, hitNet } from "./strip.js";
import { cachedFiles, isCached } from "../../../shared/llm.js";
import { loadModels, recordBest, deleteModel } from "./models.js";
import { cleanCfg, makeShare, readShare, shareLink, fromLink } from "./share.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const KEY = "neural-lander:v1";
const EDITOR_KEY = "neural-lander:editor";
const params = new URLSearchParams(location.search);

// maxStep: the most one weight may move in one edit (0 = no limit).
const DEFAULT_CFG = { hidden: [4], perRound: 5, maxEdits: 4, maxStep: 1, revert: true, vary: false, v: 2 };

const newRunId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const randomSeed = () => (Math.random() * 1e9) | 0;

// levels: the seed of the training courses (level k is makeScenario(levels + k)).
function freshState(cfg = DEFAULT_CFG, seed = randomSeed()) {
  return {
    cfg: { ...cfg }, seed, run: newRunId(), levels: seed,
    net: new Net(cfg.hidden, rng(seed)).toJSON(),
    round: 1, flightNo: 0, history: [], scores: [], rounds: [], best: null,
  };
}

// The editor chosen last time, or null on a first visit.
const remembered = () => { try { return localStorage.getItem(EDITOR_KEY); } catch { return null; } };
const isModel = (id) => EDITORS.some((m) => m.id === id);
const preset = params.get("editor");
// Nobody has chosen a language model: the demo coach starts by itself.
const demoFirst = preset ? preset === DEMO.id : !isModel(remembered());

function loadState() {
  if (params.has("fresh")) return null;
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.net && s.cfg) { Net.fromJSON(s.net); return s; }
  } catch { /* none or broken */ }
  return null;
}

let S = loadState() || freshState(DEFAULT_CFG, params.has("seed") ? Number(params.get("seed")) : demoFirst ? DEMO_SEED : undefined); // ?seed=N: the same net and courses, to compare editors
S.history = S.history.filter((h) => !h.mid); // saved by a short-lived mid-flight version
// Saved before the reinforcement-learning defaults (4 edits, small steps, keep the best): adopt them.
if (!S.cfg.v) S.cfg = { ...S.cfg, maxEdits: 4, maxStep: 0.5, revert: true, v: 2 };
if (!S.run) S.run = newRunId();
if (S.levels == null) S.levels = S.seed;
delete S.skip; // a short-lived choice of training levels
// A run from before past models were saved: keep its best too.
if (S.best && S.best.net && !loadModels().some((m) => m.id.startsWith(`${S.run}:`))) {
  const r = S.rounds.find((x) => x.round === S.best.round);
  recordBest({
    id: `${S.run}:${S.levels}:${S.cfg.perRound}:${S.cfg.vary ? 1 : 0}`,
    saved: Date.now(), avg: S.best.avg, landed: r ? r.landed : 0, n: r ? r.n : S.cfg.perRound, round: S.best.round,
    editor: (S.history.find((h) => h.editor) || {}).editor || "unknown", hidden: S.cfg.hidden, net: S.best.net,
    levels: S.levels, perRound: S.cfg.perRound, vary: S.cfg.vary,
  });
}
let net = Net.fromJSON(S.net);
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    S.net = net.toJSON();
    S.history = S.history.slice(-80);
    S.scores = S.scores.slice(-400);
    S.rounds = S.rounds.slice(-200);
    const out = { ...S, history: S.history.map(({ prompt, ...h }) => h) };
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch { /* full or private */ }
  }, 200);
}

// --- rounds -------------------------------------------------------------------------

let phase = "flying"; // flying | thinking | waiting
let R = null;         // this round: { scenarios, flights, cur, from }
let banner = null, bannerUntil = 0, holdUntil = 0;
let hot = new Set(lastEdit() ? lastEdit().edits.map((e) => e.name) : []);
let live = null;      // the editor's answer while it is being written
let gen = 0;
let busy = null;      // the model's answer being written, if any          // run generation: bumped by start over, so a late edit is dropped
let editor = null, editorLoading = null;
// The very first flight goes at 1×, slow enough to follow the network under it; then 3×.
let easeIn = demoFirst && !params.has("speed") && S.flightNo === 0;
let speed = Number(params.get("speed") ?? (easeIn ? 1 : 3));
let paused = false;
let prompts = loadPrompts();
let lastFlights = null;
let heldNote = ""; // what the last ask tried, when none of it was flown
let heldTest = null; // and its reward test, still valid since nothing changed
// Rounds held in a row on the same flights before the courses change. With no single move that
// helps (a local optimum) the model could be asked forever. Holding and then flying the best
// answer anyway (known to score lower, so undone the round after) cost 9 asks a round: Qwen 2B
// spent 13 rounds and 115 asks like that without a better round. New courses right away get it
// out: offline, a script taking the best measured move landed all five courses on 38 of 48 starts
// within 90 asks, against 7 of 48 with holds and forced experiments.
let holds = 0;
const MAX_HOLDS = 0;
let bestFlights = null; // { round, flights } of the best round, while this page is open // the last finished round, for the prompt editor's preview
const ghosts = new Map(); // course seed -> the last flight on it, drawn faintly behind this one

function lastEdit() { return [...S.history].reverse().find((h) => h.edits && h.edits.length); }

function startRound() {
  const base = S.cfg.vary ? S.levels + S.round * 101 : S.levels;
  const scenarios = Array.from({ length: S.cfg.perRound }, (_, k) => makeScenario(base + k));
  R = { scenarios, flights: [], cur: new Flight(scenarios[0]), from: S.flightNo };
  phase = "flying";
  hideOverlay(); // the editor's answer box would otherwise stay over the whole round
}

const shownRound = () => (phase === "flying" ? S.round : S.round - 1);

function tick() {
  if (performance.now() < holdUntil) return false;
  // A finished flight waits on screen for the next one. frame() swaps them by the frame's
  // timestamp, which runs a little behind performance.now(): without this the finished flight
  // was stepped again and counted twice, and the round's last flight was never flown.
  if (R.cur.result) {
    if (!R.next) return false;
    R.cur = R.next; R.next = null;
  }
  const f = R.cur;
  f.step(net);
  if (!f.result) return true;
  if (easeIn) { easeIn = false; setSpeed(3); }
  R.flights.push(f);
  S.scores.push({ i: S.flightNo++, s: f.result.score, o: f.result.outcome });
  banner = f.result;
  bannerUntil = performance.now() + (speed && speed <= 3 ? 1800 : 900);
  if (speed && speed <= 10) holdUntil = performance.now() + (speed <= 3 ? 700 : 250);
  if (R.flights.length < R.scenarios.length) {
    R.next = new Flight(R.scenarios[R.flights.length]);
    if (!holdUntil || performance.now() >= holdUntil) { R.cur = R.next; R.next = null; }
  } else endRound();
  return false;
}

function endRound() {
  for (const f of R.flights) ghosts.set(f.sc.seed, f);
  const res = R.flights.map((f) => f.result);
  const avg = res.reduce((a, r) => a + r.score, 0) / res.length;
  const landed = res.filter((r) => r.outcome === "landed").length;
  const pend = S.history.length && S.history[S.history.length - 1].after == null && S.history[S.history.length - 1].edits.length
    ? S.history[S.history.length - 1] : null;
  const stats = roundStats(res);
  const rec = { round: S.round, from: R.from, to: S.flightNo - 1, avg, landed, n: res.length, edited: !!pend, reverted: false, stats };
  if (pend) { pend.after = avg; pend.afterStats = stats; }
  let reverted = false;
  if (S.cfg.revert && pend && S.best && avg < S.best.avg - 0.01) {
    net = Net.fromJSON(S.best.net);
    pend.reverted = rec.reverted = reverted = true;
    hot = new Set();
  } else if (!S.best || avg > S.best.avg) {
    S.best = { round: S.round, avg, net: net.toJSON(), stats };
    bestFlights = { round: S.round, flights: R.flights };
    recordBest({
      id: `${S.run}:${S.levels}:${S.cfg.perRound}:${S.cfg.vary ? 1 : 0}`,
      saved: Date.now(), avg, landed, n: res.length, round: S.round,
      editor: editor ? editor.label : "nobody", hidden: S.cfg.hidden, net: net.toJSON(),
      levels: S.levels, perRound: S.cfg.perRound, vary: S.cfg.vary,
    });
  }
  S.rounds.push(rec);
  S.round++;
  save();
  renderLog();
  lastFlights = R.flights;
  if (reverted) {
    // Same courses every round: the best weights would fly exactly as they did, so the editor
    // reads those flights again instead of spending a round on them.
    if (!S.cfg.vary && bestFlights && bestFlights.round === S.best.round) {
      askEditor(bestFlights.flights, S.best.avg, rec.round);
      return;
    }
    startRound(); // otherwise fly the best weights again first
    return;
  }
  askEditor(R.flights, avg, rec.round);
}

// What the editor reads about a finished round: its flights, the round before it, the best one.
function promptCtx(flights, round, p) {
  const prev = S.rounds.filter((r) => r.round < round && r.stats).pop();
  return {
    net, round, flights, history: S.history, best: S.best, prevStats: prev ? prev.stats : null, prevAvg: prev ? prev.avg : null,
    maxEdits: S.cfg.maxEdits, maxStep: S.cfg.maxStep, revert: S.cfg.revert, prompts: p,
    tested: !S.cfg.vary, // same courses next round: an answer can be flown in advance
  };
}

// A new set of fixed courses, made from the old seed (so a replay of the seed does the same).
// Scores on them don't compare with the old best, so it starts over.
function newCourses() {
  S.levels = (S.levels + 1000003) % 2 ** 31;
  S.best = null;
  bestFlights = null;
  ghosts.clear();
}

async function askEditor(flights, avg, round) {
  // Every flight landed: there is nothing left to fix, so the editor isn't asked and the
  // weights stay as they are. On fixed courses the network has learned these courses, so the
  // next round flies a new set (made from the old seed, so a replay of the seed does the same).
  // Scores on new courses don't compare with the old best, and changes that failed on the old
  // courses may work on the new ones, so both start fresh. With new courses every round the
  // editor is asked again after the first miss.
  if (flights.every((f) => f.result.outcome === "landed")) {
    const last = S.history[S.history.length - 1];
    if (!S.cfg.vary) {
      newCourses();
      S.history.push({ round, solved: true, reset: true, edits: [], before: avg, after: null, note: `every flight landed (avg ${avg.toFixed(0)}): the weights are left alone and the next round flies new landing courses` });
      save();
      renderLog();
      offerModel(round);
    } else if (!last || !last.solved) {
      S.history.push({ round, solved: true, edits: [], before: avg, after: null, note: `every flight landed (avg ${avg.toFixed(0)}), so the weights are left alone` });
      save();
      renderLog();
    }
    startRound();
    return;
  }
  if (!editor && !editorLoading) { startRound(); return; } // nobody edits: fly the same weights again
  if (!editor) {
    phase = "waiting";
    R.waiting = { flights, avg, round };
    showOverlay();
    return;
  }
  phase = "thinking";
  const g = gen;
  const ed = editor; // another one may be chosen while this one works
  const L = live = { state: "testing", pct: 0, read: 0, total: 0, text: "", t0: performance.now(), round, editor: ed.label, script: ed.script };
  renderLog();
  const ctx = promptCtx(flights, round, prompts);
  const scs = flights.map((f) => f.sc);
  // After a hold nothing changed, so the reward test from that ask still holds.
  let test = heldTest;
  heldTest = null;
  if (!test) {
    // Spread over many frames, so the page keeps drawing and taking clicks.
    test = await spread(rewardSteps(net, scs, S.cfg.maxStep > 0 ? S.cfg.maxStep : 0.5), (p) => { L.pct = p * 0.4; });
    if (g !== gen) return;
    test.combos = await spread(comboSteps(net, scs, test), (p) => { L.pct = 0.4 + p * 0.6; });
    if (g !== gen) return;
    const top = test.moves.slice(0, 40);
    test.tried = test.moves.length + top.reduce((n, a, k) => n + top.slice(k + 1).filter((b) => b.name !== a.name).length, 0);
  }
  ctx.rewardTest = test;
  L.state = "reading";
  let out, error = null, refused = [], raws = [], best = null;
  const tries = []; // answers tested on this round's courses: { out, r, key }
  try {
    // Refused lines are never applied. With the same courses every round, an answer is flown
    // in the background before it is used (it would score exactly that next round); if it
    // doesn't raise the reward, the model is shown the result and asked again. The prompt is
    // the same up to the note at the end, so a retry only reads the note. Three answers at most.
    for (let ask = 0; ask < (ed.script ? 1 : 3); ask++) {
      // After a start over the old run's answer may still be streaming: one at a time.
      while (busy) await busy.catch(() => {});
      // The first ask carries what was tried last time, if nothing was flown then; a retry
      // carries what this ask's answers would score, and may write only one line.
      const note = ask === 0 ? heldNote : [
        refused.length ? refusedNote(refused) : "", tries.length ? testedNote(tries, test) : "",
        "This time write ONE line: your single best change.",
      ].filter(Boolean).join("\n\n");
      busy = ed.propose(note ? { ...ctx, retryNote: note, oneLine: ask > 0 } : ctx, L);
      try { out = await busy; } finally { busy = null; }
      raws.push(out.raw);
      ({ ok: out.ok, refused } = vet(out.edits, test));
      const key = out.ok.map((e) => `${e.name}|${e.to.toFixed(2)}`).sort().join(",");
      const again = tries.find((t) => t.key === key);
      if (again && out.ok.length) {
        refused = out.ok.map((e) => ({ name: e.name, to: e.to, why: `was part of an answer you just tried, which would score ${again.r.avg.toFixed(1)}` }));
        out.ok = [];
      }
      if (!out.ok.length) {
        raws.push(`(nothing usable: ${refused.map((r) => `${r.name} = ${r.to.toFixed(2)} ${r.why}`).join("; ")}; asked again)`);
        continue;
      }
      if (!ctx.tested) break;
      const r = testEdit(net, scs, out.ok);
      out.ok.forEach((e, k) => { e.credit = r.credit[k]; });
      const t = { out, r, key };
      tries.push(t);
      if (!best || r.avg > best.r.avg) best = t;
      if (r.avg > test.base + 0.05) break;
      if (ask < 2) raws.push(`(tested before flying: reward ${test.base.toFixed(1)} → ${r.avg.toFixed(1)}; asked again)`);
    }
    if (best) out = best.out; // the best answer tested, even if a later one was refused
  } catch (e) {
    console.error(e);
    error = String(e && e.message ? e.message : e);
    out = { note: "", edits: [], ok: [], raw: L.text };
  }
  // Leave the demo coach's explanation up long enough to read, unless flying fast.
  if (ed.script && speed && speed <= 3 && g === gen) await new Promise((ok) => setTimeout(ok, 2600));
  if (g !== gen) return; // started over while it was writing: this edit belongs to the old run
  heldNote = "";
  // Every answer would lower the reward (or none was usable): on the same courses, flying one
  // would only cost a round that is then undone. Nothing is flown. With MAX_HOLDS above 0 the
  // model is asked again from the same flights first, told what it tried.
  const noGain = ctx.tested && !error && !(best && best.r.avg > test.base + 0.05);
  const stuck = noGain && holds >= MAX_HOLDS;
  if (stuck) {
    // No answer would raise the reward on these courses: new courses give the model something
    // new to read, and the weights carry over to them.
    holds = 0;
    newCourses();
    const tried = best ? `; its best answer would have scored ${best.r.avg.toFixed(1)}` : "";
    S.history.push({ round, solved: false, reset: true, edits: [], before: avg, after: null, note: ed.script ? "stuck: no small change helps on these courses, so the next round flies new ones"
      : `stuck: none of ${raws.filter((r) => !r.startsWith("(")).length} answers would raise the reward on these courses${tried}, so the next round flies new landing courses` });
    live = null;
    save();
    renderLog();
    startRound();
    return;
  }
  if (noGain && !stuck) {
    holds++;
    S.history.push({
      round, editor: ed.label, demo: ed.script, custom: !ed.script && !isDefault(prompts), note: out.note, raw: raws.join("\n"), edits: [], held: true,
      tried: tries.map((t) => ({ avg: t.r.avg, edits: t.out.ok.map((e) => ({ name: e.name, from: e.from, to: e.to, credit: e.credit ?? undefined, pick: e.pick })) })),
      refused: refused.length ? refused : undefined, asks: raws.filter((r) => !r.startsWith("(")).length,
      before: avg, after: null, ms: Math.round(performance.now() - L.t0), prompt: L.prompt,
    });
    heldNote = [
      tries.length ? testedNote(tries, test, "Last time none of your answers would have raised the reward, so nothing was flown") : "",
      !tries.length && refused.length ? refusedNote(refused) : "",
    ].filter(Boolean).join("\n\n");
    heldTest = test;
    live = null;
    save();
    renderLog();
    // Let the page draw and take input before the next ask.
    setTimeout(() => { if (g === gen && phase === "thinking") askEditor(flights, avg, round); }, 400);
    return;
  }
  holds = 0;
  const edits = [];
  for (const e of out.ok) {
    const to = net.set(e.ref, e.to);
    edits.push({ name: e.name, from: e.from, to, cut: e.cut, pick: ed.script ? undefined : e.pick, credit: e.credit ?? undefined });
  }
  S.history.push({
    round, editor: ed.label, demo: ed.script, custom: !ed.script && !isDefault(prompts), note: out.note, raw: raws.join("\n") || out.raw, edits, asked: out.edits.length,
    refused: refused.length ? refused : undefined, asks: raws.filter((r) => !r.startsWith("(")).length,
    before: avg, after: null, beforeStats: roundStats(flights.map((f) => f.result)),
    ms: Math.round(performance.now() - L.t0), prompt: L.prompt, error,
    tries: ed.script ? undefined : tries.length || undefined, predicted: best ? best.r.avg : undefined,
  });
  hot = new Set(edits.map((e) => e.name));
  live = null;
  save();
  renderLog();
  startRound();
}

// Every change that was followed by a lower reward since the last reset: "name|value" -> rounds.
function failedMoves() {
  const m = new Map();
  const add = (e, round) => {
    if (e.credit > 0.05) return; // this line itself helped; the others cost the reward
    const k = `${e.name}|${e.to.toFixed(2)}`;
    m.set(k, [...(m.get(k) || []), round]);
  };
  for (const h of S.history) {
    if (h.reset) { m.clear(); continue; }
    // Answers tested and not flown: the lines that would have cost reward.
    for (const t of h.tried || []) if (t.avg < h.before - 1) t.edits.forEach((e) => add(e, h.round));
    if (!h.edits || h.after == null || h.after >= h.before - 1) continue;
    h.edits.forEach((e) => add(e, h.round));
  }
  return m;
}

// Split an answer into lines to apply (cut to the step limit) and lines refused: a line that
// writes the current value, or, on fixed courses, repeats a change that lowered the reward
// before: there a repeated experiment would score exactly the same, so it is a wasted round.
function vet(asked, test) {
  // With new courses every round a change that lowered the reward may only have been unlucky
  // on those courses, so it may be tried again; only fixed courses repeat a score exactly.
  const failed = S.cfg.vary ? new Map() : failedMoves();
  // A move the reward test just measured as better is allowed even if it failed before:
  // that was from other weights, this measurement is from these.
  const good = new Set((test ? [...test.moves.filter((m) => m.gain > 0.05), ...(test.combos || []).flatMap((c) => c.edits)] : [])
    .map((m) => `${m.name}|${m.to.toFixed(2)}`));
  const ok = [], refused = [];
  const step = S.cfg.maxStep;
  // At most maxEdits lines; a picked pair is one line of two weights.
  const lineOf = (e, k) => (e.pick ? `M${e.pick}` : `#${k}`);
  const lines = [...new Set(asked.map(lineOf))].slice(0, S.cfg.maxEdits);
  for (const e of asked.filter((e, k) => lines.includes(lineOf(e, k)))) {
    const from = net.get(e.ref);
    // A move picked from the reward test was measured as it is: apply it exactly, even past the step limit.
    const want = step > 0 && !e.pick ? Math.max(from - step, Math.min(from + step, e.to)) : e.to;
    const to = Math.round(Math.max(-4, Math.min(4, want)) * 100) / 100;
    const cut = Math.abs(want - e.to) > 0.005 ? e.to : undefined;
    const before = failed.get(`${e.name}|${to.toFixed(2)}`);
    if (Math.abs(to - from) < 0.005) refused.push({ name: e.name, to: e.to, why: "is already the current value" });
    else if (before && !good.has(`${e.name}|${to.toFixed(2)}`)) refused.push({ name: e.name, to, why: `lowered the reward before (round ${before.join(", ")})` });
    else ok.push({ ref: e.ref, name: e.name, from, to, cut, pick: e.pick });
  }
  return { ok, refused };
}

// What the answers tried this round would score, per flight and per line, for the next ask.
function testedNote(tries, test, lead = "Your answer was flown on the same courses before it was used, and it would not raise the reward") {
  const sg = (v, d = 1) => (v >= 0 ? "+" : "") + v.toFixed(d);
  const lines = tries.map((t, k) => {
    const up = t.r.scores.filter((v, i) => v > test.scores[i] + 0.5).length, down = t.r.scores.filter((v, i) => v < test.scores[i] - 0.5).length;
    const flights = t.r.scores.length > 1 ? `, better on ${up} flights, worse on ${down}` : "";
    const shares = t.out.ok.some((e) => e.credit != null)
      ? `; each line's share: ${t.out.ok.map((e) => `${e.name} ${sg(e.credit)}`).join(", ")}` : "";
    return `- answer ${k + 1}: ${t.out.ok.map((e) => `${e.name} = ${e.to.toFixed(2)}`).join(", ")} → reward ${t.r.avg.toFixed(1)} (${sg(t.r.avg - test.base)}), landed ${t.r.landed}/${t.r.scores.length}${flights}${shares}`;
  });
  return `${lead} (now ${test.base.toFixed(1)}):\n${lines.join("\n")}\nWrite a different answer: keep lines with a positive share, drop the others, or pick other moves from the REWARD TEST. One good move alone is often better than several together.`;
}

function refusedNote(refused) {
  return `Your answer was refused, nothing was applied:\n${refused.map((r) => `- ${r.name} = ${r.to.toFixed(2)} ${r.why}`).join("\n")}\nWrite different changes. Each line must change a weight to a NEW value (at most ${S.cfg.maxStep > 0 ? S.cfg.maxStep : "any amount"} away from its current value). The REWARD TEST lists moves that work.`;
}

// --- editor choice ------------------------------------------------------------------

async function chooseEditor(id, progress) {
  const meta = EDITORS.find((m) => m.id === id);
  if (!meta) return;
  const ed = new QwenEditor(meta);
  editorLoading = { label: meta.name, pct: 0 };
  updateEditorBtn();
  try {
    await ed.load((loaded, total) => {
      editorLoading.pct = total ? Math.round((loaded / total) * 100) : 0;
      if (progress) progress(loaded, total);
    });
  } catch (e) {
    editorLoading = null;
    updateEditorBtn();
    throw e;
  }
  try { localStorage.setItem(EDITOR_KEY, id); } catch { /* private mode */ }
  editorLoading = null;
  // Taking over from the demo coach: the same untrained network and courses again, so the
  // two can be compared. The demo's best network stays in Play.
  if (onlyDemo()) restart(freshState(S.cfg, S.seed), true);
  setEditor(ed);
}

// Every edit of this run was the demo coach's, on a network that started from its seed.
function onlyDemo() {
  const edits = S.history.filter((h) => h.edits && h.edits.length);
  return !S.shared && edits.length > 0 && edits.every((h) => h.demo);
}

function setEditor(ed) {
  editor = ed;
  $("#offer").hidden = true;
  updateEditorBtn();
  if (phase === "waiting" && R.waiting) {
    const w = R.waiting;
    R.waiting = null;
    hideOverlay();
    askEditor(w.flights, w.avg, w.round);
  }
}

// The demo coach landed a whole round: the moment to show what the experiment is about.
function offerModel(round) {
  if (!editor || !editor.script || editorLoading || S.history.filter((h) => h.solved).length > 1) return;
  const o = $("#offer");
  o.innerHTML = `<b>It landed all ${S.cfg.perRound} courses in round ${round}.</b> Now it gets new ones. A simple script taught it, by trying every change. Can a small AI model in your browser do it too?
    <div><button class="primary" id="offer-yes">let an AI try</button> <button id="offer-no">keep watching</button></div>`;
  o.hidden = false;
  $("#offer-yes").onclick = () => { o.hidden = true; openPicker(); };
  $("#offer-no").onclick = () => { o.hidden = true; };
}

function updateEditorBtn() {
  $("#editor-btn").textContent = editorLoading
    ? `editor: loading ${editorLoading.label} ${editorLoading.pct}%`
    : `editor: ${editor ? editor.label : "none"}`;
}

async function openPicker() {
  const root = $("#picker");
  const cached = await cachedFiles();
  const last = remembered();
  const gpu = hasWebGPU();
  const threads = navigator.hardwareConcurrency || 1;
  const suggest = isModel(last) ? last : gpu || threads >= 8 ? EDITORS[0].id : EDITORS[1].id;
  const cards = (await Promise.all(EDITORS.map(async (m) => {
    const sub = (await isCached(m, cached)) ? "downloaded, loads in seconds" : `${m.sizeMB} MB download, once`;
    return `<button class="model ${m.id === suggest ? "suggested" : ""}" data-id="${m.id}"><b>${esc(m.name)}</b><span>${sub}</span><small>${esc(m.note)}</small></button>`;
  }))).join("") + (editor && editor.script ? "" : `<button class="model" data-id="${DEMO.id}"><b>${DEMO.name}</b><span>no download, starts now</span><small>${DEMO.note}</small></button>`);
  root.innerHTML = `<div class="picker-box">
    <h2>Who rewrites the network's weights?</h2>
    <p>After every round of flights, a small AI model reads how they went and changes a few of the network's weights (its dials). Nothing else trains the network.${onlyDemo() ? " It starts over from the same untrained network as the demo coach, so you can compare them." : ""}</p>
    <div class="models">${cards}</div>
    <p>${gpu ? "WebGPU available: the model runs on your graphics chip." : "No WebGPU: the model runs on the CPU (slower)."}
    ${!gpu && !self.crossOriginIsolated ? " Open it in full screen to use more CPU threads." : ""} The model runs in this browser; nothing is sent to a server.</p>
    <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
    <p class="err" hidden></p>
    ${editor ? `<button class="close">keep ${esc(editor.label)}</button>` : `<button class="close">just watch for now</button>`}
  </div>`;
  root.hidden = false;
  const bar = root.querySelector(".bar i"), msg = root.querySelector(".msg"), err = root.querySelector(".err");
  root.querySelector(".close").onclick = () => { root.hidden = true; };
  root.querySelectorAll(".model").forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.id;
      if (id === DEMO.id) {
        try { localStorage.setItem(EDITOR_KEY, id); } catch { /* private mode */ }
        root.hidden = true;
        setEditor(new DemoEditor());
        return;
      }
      const meta = EDITORS.find((m) => m.id === id);
      root.querySelectorAll("button").forEach((x) => { x.disabled = true; });
      root.querySelector(".progress").hidden = false;
      err.hidden = true;
      msg.textContent = `Loading ${meta.name}…`;
      // The download goes on behind the picker; close it and watch the lander meanwhile.
      const close = root.querySelector(".close");
      close.disabled = false;
      close.textContent = "watch while it loads";
      try {
        await chooseEditor(id, (loaded, total) => {
          const pct = total ? Math.round((loaded / total) * 100) : 0;
          bar.style.width = `${pct}%`;
          msg.textContent = pct >= 100 ? `Starting ${meta.name}…` : `Downloading ${meta.name}: ${Math.round(loaded / 1e6)} / ${Math.round(total / 1e6)} MB`;
        });
        root.hidden = true;
      } catch (e) {
        console.error(e);
        err.hidden = false;
        err.textContent = `Could not load ${meta.name}: ${e && e.message ? e.message : e}. Try the smaller model.`;
        root.querySelector(".progress").hidden = true;
        root.querySelectorAll("button").forEach((x) => { x.disabled = false; });
      }
    };
  });
}

// --- overlay while the editor works ---------------------------------------------------

function showOverlay() { $("#overlay").hidden = false; updateOverlay(); }
function hideOverlay() { $("#overlay").hidden = true; }

function updateOverlay() {
  const o = $("#overlay");
  if (phase === "waiting") {
    o.hidden = false;
    o.innerHTML = editorLoading
      ? `<span class="who">Round done.</span> Waiting for ${esc(editorLoading.label)} to load (${editorLoading.pct}%) before it edits the weights.`
      : `<span class="who">Round done.</span> Nobody is editing the weights. <button id="pick-now">choose an editor</button> <button id="fly-on">fly the same weights again</button>`;
    const p = o.querySelector("#pick-now");
    if (p) p.onclick = openPicker;
    const f = o.querySelector("#fly-on");
    if (f) f.onclick = () => { R.waiting = null; hideOverlay(); startRound(); };
    return;
  }
  if (phase !== "thinking" || !live) { o.hidden = true; return; }
  o.hidden = false;
  const secs = ((performance.now() - live.t0) / 1000).toFixed(0);
  const pct = live.total ? Math.round((live.read / live.total) * 100) : 0;
  if (live.state === "testing" || live.script) {
    const done = live.state !== "testing";
    o.innerHTML = `<span class="who">${esc(live.editor)}</span> ${done ? "" : `${live.script ? "is trying" : "will read a test of"} changes to the network… ${Math.round(live.pct * 100)}%`}
      <div class="bar"><i style="width:${done ? 100 : Math.round(live.pct * 100)}%"></i></div>
      <pre>${esc(live.text || "")}</pre>`;
    return;
  }
  const what = live.state === "writing" ? "is rewriting weights" : `is reading the flight log${live.total ? ` (${live.read}/${live.total} tokens)` : ""}`;
  o.innerHTML = `<span class="who">${esc(live.editor)}</span> ${what} · ${secs} s
    <div class="bar"><i style="width:${live.state === "writing" ? 100 : pct}%"></i></div>
    <pre>${esc(live.text || "")}</pre>`;
  o.scrollTop = o.scrollHeight;
}

// --- side panel -----------------------------------------------------------------------

function renderLog() {
  const el = $("#log");
  const entries = [...S.history].reverse().slice(0, 40);
  let html = "";
  if (live) {
    html += `<div class="entry live"><div class="eh"><b>Round ${live.round}</b><small>${esc(live.editor)} is ${live.script ? "trying changes" : "thinking"}…</small></div></div>`;
  }
  if (!entries.length && !live) html += `<p class="hint">No edits yet. After each round of ${S.cfg.perRound} flights the editor rewrites a few weights; every edit shows up here with what happened next.</p>`;
  for (const h of entries) {
    if (h.reset || h.solved) { html += `<div class="entry${h.solved ? " better" : ""}"><div class="eh"><b>Round ${h.round}</b><small>${esc(h.note)}</small></div></div>`; continue; }
    const delta = h.after == null ? "" : h.after - h.before;
    const cls = h.after == null ? "" : delta > 1 ? "better" : delta < -1 ? "worse" : "";
    const dtxt = !h.edits.length ? `<span class="delta">avg ${h.before.toFixed(0)} · ${h.held ? "nothing flown" : "no change"}</span>`
      : h.after == null ? `<span class="delta">avg ${h.before.toFixed(0)} → flying…</span>`
      : `<span class="delta ${delta > 1 ? "up" : delta < -1 ? "down" : ""}">avg ${h.before.toFixed(0)} → ${h.after.toFixed(0)} ${delta > 1 ? "▲" : delta < -1 ? "▼" : "="}${h.reverted ? " undone" : ""}</span>`;
    html += `<div class="entry ${cls}">
      <div class="eh"><b>Round ${h.round}</b>${dtxt}</div>
      <small>${esc(h.editor)}${h.ms ? ` · ${(h.ms / 1000).toFixed(1)} s` : ""}${h.custom ? " · your prompt" : ""}</small>
      ${h.error ? `<p class="err">${esc(h.error)}</p>` : ""}
      ${h.beforeStats && h.afterStats ? dimLine(h.beforeStats, h.afterStats) : ""}
      ${h.note ? `<p class="note">${esc(h.note)}</p>` : ""}
      ${h.edits.length ? `<ul>${h.edits.map((e) => `<li${e.cut != null ? ` title="asked for ${fmt(e.cut)}, cut to the step limit"` : ""}>${e.pick ? `<b title="move M${e.pick} from the reward test">M${e.pick}</b> ` : ""}${esc(e.name)} <s>${fmt(e.from)}</s> → ${fmt(e.to)}${e.cut != null ? "*" : ""}${e.credit != null ? ` <small title="this line's own share of the reward: the answer with it minus without it">${e.credit >= 0 ? "+" : ""}${e.credit.toFixed(1)}</small>` : ""}</li>`).join("")}</ul>${h.edits.some((e) => e.cut != null) ? `<small>* asked for a bigger move, cut to the ±${S.cfg.maxStep} step limit</small>` : ""}` : `<small>${h.refused ? "no weights changed" : h.asked ? `no weights changed: all ${h.asked} values it wrote were already the current ones` : "no weights changed"}</small>`}${h.refused ? `<small class="refused">${h.asks > 1 ? `asked ${h.asks} times; ` : ""}refused: ${h.refused.map((r) => `${esc(r.name)} = ${fmt(r.to)} (${esc(r.why)})`).join("; ")}</small>` : ""}
      ${h.held && h.tried && h.tried.length ? `<small class="refused">not flown, each would lower the reward: ${h.tried.map((t) => `${t.edits.map((e) => `${e.pick ? `M${e.pick} ` : ""}${esc(e.name)} = ${fmt(e.to)}`).join(", ")} → ${t.avg.toFixed(0)}`).join("; ")}. Asked again.</small>` : ""}
      ${h.tries ? `<small>tested before flying: ${h.tries > 1 ? `${h.tries} answers, kept the best, ` : ""}predicted avg ${h.predicted.toFixed(0)}${h.explore ? ` (no better than now, flown anyway as an experiment)` : ""}</small>` : ""}
      ${h.prompt ? `<details><summary>what it read</summary><pre>${esc(h.prompt)}</pre></details>` : ""}
      ${h.raw ? `<details><summary>what it wrote</summary><pre>${esc(h.raw)}</pre></details>` : ""}
    </div>`;
  }
  el.innerHTML = html;
  const edits = S.history.filter((h) => h.edits && h.edits.length).length;
  $("#net-info").textContent = `${net.sizes.join("-")} · ${net.all().length} weights · ${edits} edit${edits === 1 ? "" : "s"}`;
}

function dimLine(a, b) {
  const c = changes(a, b);
  if (!c.length) return `<p class="dims">every dimension about the same</p>`;
  return `<p class="dims">${c.map((x) => `<span class="${x.w}">${x.w === "better" ? "▲" : "▼"} ${esc(x.text)}</span>`).join(" ")}</p>`;
}

let geo = null;
const tip = $("#tip");
$("#netc").addEventListener("mousemove", (ev) => {
  if (!geo) return;
  const rect = ev.target.getBoundingClientRect();
  const hit = hitNet(geo, ev.clientX - rect.left, ev.clientY - rect.top);
  if (!hit) { tip.hidden = true; return; }
  let text;
  if (hit.edge) {
    const e = hit.edge;
    const last = [...S.history].reverse().find((h) => h.edits && h.edits.some((x) => x.name === e.name));
    const ch = last && last.edits.find((x) => x.name === e.name);
    text = `${e.name} = ${fmt(e.w)}${ch ? ` · round ${last.round}: ${fmt(ch.from)} → ${fmt(ch.to)}` : " · never edited"}`;
  } else {
    const n = hit.node;
    const inp = n.l === 0 && INPUTS[n.k], out = n.l === net.sizes.length - 1 && OUTPUTS[n.k];
    const act = n.act;
    const bias = n.l > 0 ? ` · bias ${fmt(net.get({ l: n.l - 1, o: n.k, i: -1 }))}` : "";
    text = `${n.name} = ${act.toFixed(2)}${bias}${inp ? ` · ${inp.desc}` : out ? ` · ${out.desc}` : ""}`;
  }
  tip.textContent = text;
  tip.hidden = false;
  const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
  tip.style.left = `${Math.min(x + 10, rect.width - tip.offsetWidth - 2)}px`;
  tip.style.top = `${y - tip.offsetHeight - 8}px`; // the strip is at the bottom of the window
});
$("#netc").addEventListener("mouseleave", () => { tip.hidden = true; });

// --- controls ---------------------------------------------------------------------------

function setSpeed(v) {
  speed = v;
  document.querySelectorAll("[data-speed]").forEach((b) => b.classList.toggle("on", Number(b.dataset.speed) === v));
}
document.querySelectorAll("[data-speed]").forEach((b) => { b.onclick = () => { easeIn = false; setSpeed(Number(b.dataset.speed)); }; });
function setPaused(p) { paused = p; $("#pause").textContent = p ? "play" : "pause"; $("#pause").classList.toggle("on", p); }
$("#pause").onclick = () => setPaused(!paused);
addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.target.closest?.("input, textarea, dialog")) { e.preventDefault(); setPaused(!paused); }
});
$("#editor-btn").onclick = openPicker;

// Settings: one dialog with four tabs (Neural Net, Runtime, Prompts, Share). Apply saves the
// settings and the prompts together; cancel drops both.
const dlg = $("#settings");
let tab = "net";
function showTab(name) {
  tab = name;
  for (const b of dlg.querySelectorAll("[data-tab]")) b.setAttribute("aria-selected", String(b.dataset.tab === name));
  for (const p of dlg.querySelectorAll("[data-panel]")) p.hidden = p.dataset.panel !== name;
  dlg.classList.toggle("wide", name === "prompts"); // room for the editors and the preview side by side
  if (name === "prompts") renderPreview(); // runs the reward test once, so only when it is seen
}
for (const b of dlg.querySelectorAll("[data-tab]")) b.onclick = () => showTab(b.dataset.tab);

function openSettings(name = tab) {
  const f = dlg.querySelector("form");
  f.hidden.value = S.cfg.hidden.join(",");
  f.perRound.value = S.cfg.perRound;
  f.maxEdits.value = S.cfg.maxEdits;
  f.maxStep.value = S.cfg.maxStep;
  f.revert.checked = S.cfg.revert;
  f.vary.checked = S.cfg.vary;
  f.seed.value = S.seed;
  previewTest = null; // the weights may have changed since it was last opened
  f.system.value = prompts.system;
  f.round.value = prompts.round;
  renderPlaceholders();
  shareMsg("");
  showTab(name);
  dlg.showModal();
}
$("#settings-btn").onclick = () => openSettings();

$("#seed-random").onclick = () => { dlg.querySelector("form").seed.value = randomSeed(); };

// The seed field: a whole number, or null when empty (a random seed); NaN when it isn't one.
function formSeed(f) {
  const t = f.seed.value.trim();
  if (!t) return null;
  return /^\d{1,10}$/.test(t) && Number(t) < 2 ** 31 ? Number(t) : NaN;
}

dlg.addEventListener("close", () => {
  const f = dlg.querySelector("form");
  const v = dlg.returnValue;
  if (v !== "apply" && v !== "wipe") return;
  if (f.system.value !== prompts.system || f.round.value !== prompts.round) {
    prompts = { system: f.system.value, round: f.round.value };
    savePrompts(prompts);
    markPromptsBtn();
  }
  const cfg = cleanCfg({
    hidden: f.hidden.value, perRound: f.perRound.value, maxEdits: f.maxEdits.value, maxStep: f.maxStep.value,
    revert: f.revert.checked, vary: f.vary.checked,
  });
  if (!cfg) { alert("Hidden layers: 1 to 3 numbers between 2 and 12, like 8 or 10,6."); return; }
  const seed = formSeed(f);
  if (Number.isNaN(seed)) { alert("Seed: a whole number from 0 to 2147483647, or empty for a random one."); return; }
  if (v === "apply") {
    const hidden = cfg.hidden;
    if (hidden.join() !== S.cfg.hidden.join()) {
      if (!confirm("A new shape means a new network with random weights and an empty history. Go ahead?")) return;
      restart(freshState(cfg, seed ?? randomSeed()));
      return;
    }
    if (seed != null && seed !== S.seed) {
      if (!confirm(`Seed ${seed} means new starting weights and courses: start over from round 1? Past models stay saved.`)) return;
      restart(freshState(cfg, seed));
      return;
    }
    if (cfg.perRound !== S.cfg.perRound || cfg.vary !== S.cfg.vary) S.best = null; // scores no longer compare
    S.cfg = cfg;
    save();
    renderLog();
  } else {
    const what = seed == null ? "new random weights and courses" : seed === S.seed
      ? `the same starting weights and courses as this run (seed ${seed})` : `the weights and courses of seed ${seed}`;
    if (!confirm(`Start over from round 1 with ${what}, forgetting every round and edit? Past models stay saved.`)) return;
    restart(freshState(cfg, seed ?? randomSeed()));
  }
});

// --- sharing ---------------------------------------------------------------------------
// A run's settings, courses and best weights, as a file or a link (share.js).

function currentShare() {
  const r = S.best ? S.rounds.find((x) => x.round === S.best.round) : null;
  return makeShare({
    cfg: S.cfg, levels: S.levels, net: S.best ? S.best.net : net.toJSON(),
    avg: S.best ? S.best.avg : null, landed: r ? r.landed : 0, n: r ? r.n : S.cfg.perRound, round: S.best ? S.best.round : null,
    editor: (S.history.findLast((h) => h.editor) || {}).editor,
    prompts: isDefault(prompts) ? null : prompts,
  });
}

const shareMsg = (t) => { $("#share-msg").textContent = t; };
const shareName = () => `neural-lander-${S.cfg.hidden.join("x")}${S.best ? `-avg${Math.round(S.best.avg)}` : ""}.json`;

// Start a new run from shared weights, on the shared courses.
function loadShared(o, from) {
  const sh = readShare(o);
  const st = freshState(sh.cfg, sh.levels ?? randomSeed());
  st.net = sh.net;
  st.shared = true; // it didn't start from its seed
  const sc = sh.score && sh.score.avg != null ? ` (avg ${sh.score.avg}, landed ${sh.score.landed}/${sh.score.n}${sh.score.editor ? `, by ${sh.score.editor}` : ""})` : "";
  st.history.push({ round: 1, reset: true, edits: [], note: `loaded shared weights from ${from}${sc}${sh.prompts ? ", with their prompts" : ""}` });
  if (sh.prompts) { prompts = sh.prompts; savePrompts(prompts); markPromptsBtn(); }
  restart(st);
}

$("#share-file").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(currentShare(), null, 1)], { type: "application/json" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: shareName() });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  shareMsg(`Saved ${shareName()}${S.best ? "" : " (no best round yet, so the current weights)"}.`);
};
$("#share-link").onclick = async () => {
  let link;
  try {
    link = await shareLink(currentShare(), location.href.split("#")[0].split("?")[0]);
    await navigator.clipboard.writeText(link);
    shareMsg(`Link copied (${(link.length / 1024).toFixed(1)} KB). Whoever opens it starts from these weights.`);
  } catch (e) {
    if (!link) { shareMsg(`Couldn't make the link: ${e.message || e}`); return; }
    // No clipboard (not allowed, or not focused): show the link to copy by hand.
    shareMsg("Copy this link:");
    const box = Object.assign(document.createElement("input"), { value: link, readOnly: true });
    box.style.width = "100%";
    $("#share-msg").append(box);
    box.focus();
    box.select();
  }
};
$("#share-load").onclick = () => $("#share-input").click();
$("#share-input").onchange = async (ev) => {
  const file = ev.target.files[0];
  ev.target.value = "";
  if (!file) return;
  try {
    const o = JSON.parse(await file.text());
    readShare(o); // check it before asking
    if (!confirm(`Start a new run from the weights in ${file.name}? This run's best is already kept in Play.`)) return;
    loadShared(o, file.name);
    dlg.close("cancel"); // not "apply": the form still holds the old run's settings and prompts
  } catch (e) {
    shareMsg(`Couldn't load ${file.name}: ${e instanceof SyntaxError ? "it isn't JSON." : e.message}`);
  }
};

// Opened from a shared link: load it, then take it out of the address bar so a reload doesn't
// start over again.
async function openSharedLink() {
  if (!location.hash.startsWith("#share=")) return;
  const hash = location.hash;
  history.replaceState(null, "", location.href.split("#")[0]);
  try {
    const o = await fromLink(hash);
    readShare(o);
    if (S.round > 1 && !confirm("Start a new run from the shared weights in this link? Your current run's best is already kept in Play.")) return;
    loadShared(o, "a link");
  } catch (e) {
    alert(`Couldn't load the shared link: ${e.message || e}`);
  }
}

// --- prompt editor ---------------------------------------------------------------------

const pdlg = dlg;
const pform = dlg.querySelector("form");

// A "*" on the Settings button and the Prompts tab while your own prompts are in use.
function markPromptsBtn() {
  for (const el of [$("#settings-btn"), dlg.querySelector("[data-tab=prompts]")]) el.classList.toggle("custom", !isDefault(prompts));
}

function renderPlaceholders() {
  for (const box of pdlg.querySelectorAll(".ph")) {
    const which = box.dataset.for;
    const text = pform[which].value;
    box.innerHTML = Object.entries(PLACEHOLDERS[which]).map(([k, d]) =>
      `<button type="button" data-k="${k}" title="${esc(d)}" class="${text.includes(`{${k}}`) ? "" : "unused"}">{${k}}</button>`).join("");
    box.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        const ta = pform[which];
        const at = ta.selectionStart ?? ta.value.length;
        ta.setRangeText(`{${b.dataset.k}}`, at, ta.selectionEnd ?? at, "end");
        ta.focus();
        renderPlaceholders();
        renderPreview();
      };
    });
  }
}

let previewTest = null;
function renderPreview() {
  const pre = pdlg.querySelector(".preview pre");
  if (!lastFlights) { pre.textContent = "Fly one round first; the preview fills the prompts in with its flights."; return; }
  const draft = { system: pform.system.value, round: pform.round.value };
  const ctx = promptCtx(lastFlights, S.round - 1, draft);
  // The reward test the model would read; measured once when the dialog opens (about a second).
  if (!previewTest || previewTest.flights !== lastFlights) {
    const scs = lastFlights.map((f) => f.sc);
    const t = rewardTest(net, scs, S.cfg.maxStep > 0 ? S.cfg.maxStep : 0.5);
    t.combos = comboTest(net, scs, t);
    previewTest = { flights: lastFlights, t };
  }
  ctx.rewardTest = previewTest.t;
  const { system, user } = buildPrompt(ctx);
  pre.textContent = `${system}\n\n---\n\n${user}`;
}

for (const name of ["system", "round"]) pform[name].addEventListener("input", () => { renderPlaceholders(); renderPreview(); });
$("#prompts-reset").onclick = () => {
  pform.system.value = DEFAULT_PROMPTS.system;
  pform.round.value = DEFAULT_PROMPTS.round;
  renderPlaceholders();
  renderPreview();
};

// A new run from round 1. An edit still being written belongs to the old run: it is dropped
// when it arrives (see gen in askEditor).
function restart(state, keepPlay = false) {
  gen++;
  S = state;
  net = Net.fromJSON(S.net);
  hot = new Set();
  banner = null;
  live = null;
  bestFlights = null;
  lastFlights = null;
  heldNote = "";
  heldTest = null;
  holds = 0;
  ghosts.clear();
  $("#offer").hidden = true;
  if (play && !keepPlay) stopPlay();
  save();
  renderLog();
  hideOverlay();
  startRound();
}


// --- play: fly a past model, no editing ------------------------------------------------

// Every flight is on a newly made level, so you see whether it can land anywhere, not only on
// the courses it trained on. Nothing edits the weights while it plays.
// Manual mode is the same with you as the pilot: model is null and the keys stand in for the
// network's two outputs.
let play = null; // { model, net, manual, cur, next, results }

const keys = { thrust: false, left: false, right: false };
const KEYMAP = { ArrowUp: "thrust", KeyW: "thrust", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
const pilot = { forward: () => [keys.thrust ? 1 : 0, (keys.right ? 1 : 0) - (keys.left ? 1 : 0)] };
for (const [type, down] of [["keydown", true], ["keyup", false]]) {
  addEventListener(type, (e) => {
    const k = KEYMAP[e.code];
    if (!k || !play?.manual || e.target.closest?.("input, textarea, dialog")) return;
    e.preventDefault();
    keys[k] = down;
  });
}
addEventListener("blur", () => { keys.thrust = keys.left = keys.right = false; });

function startPlay(model) {
  const manual = !model;
  keys.thrust = keys.left = keys.right = false;
  play = {
    model, manual, net: manual ? pilot : Net.fromJSON(model.net),
    cur: new Flight(makeScenario(randomSeed())), next: null, results: [],
  };
  holdUntil = 0;
  banner = null;
  document.body.classList.add("playing");
  $("#manual-btn").classList.toggle("on", manual);
  renderPlaybar();
}

function stopPlay() {
  play = null;
  banner = null;
  document.body.classList.remove("playing");
  $("#manual-btn").classList.remove("on");
  renderPlaybar();
}

function playTick() {
  if (performance.now() < holdUntil) return false;
  if (play.cur.result) { // see tick()
    if (!play.next) return false;
    play.cur = play.next; play.next = null;
  }
  const f = play.cur;
  f.step(play.net);
  if (!f.result) return true;
  play.results.push(f.result);
  banner = f.result;
  const slow = play.manual || (speed && speed <= 3);
  bannerUntil = performance.now() + (slow ? 1800 : 900);
  holdUntil = performance.now() + (play.manual ? 1500 : speed && speed <= 10 ? (speed <= 3 ? 700 : 250) : 0);
  play.next = new Flight(makeScenario(randomSeed()));
  renderPlaybar();
  return false;
}

const modelName = (m) => `best of a run: avg ${m.avg.toFixed(0)}, landed ${m.landed}/${m.n}`;

function renderPlaybar() {
  const bar = $("#playbar");
  if (!play) { bar.hidden = true; return; }
  bar.hidden = false;
  const r = play.results;
  const landed = r.filter((x) => x.outcome === "landed").length;
  const avg = r.length ? r.reduce((a, x) => a + x.score, 0) / r.length : 0;
  bar.innerHTML = play.manual ? `<b>MANUAL</b> you are the pilot · a new level every flight<br>
    <kbd>↑</kbd>/<kbd>W</kbd> thrust · <kbd>←</kbd><kbd>→</kbd>/<kbd>A</kbd><kbd>D</kbd> turn
    <span class="sc">${r.length ? `· flown ${r.length}, landed ${landed}, avg ${avg.toFixed(0)}` : ""}</span>
    <button id="play-stop" class="primary">back to training</button>
    <div class="pad"><button data-key="left">◀</button><button data-key="thrust">▲</button><button data-key="right">▶</button></div>`
  : `<b>PLAYING</b> ${esc(modelName(play.model))} · ${esc(play.model.editor)}<br>
    a new level every flight, no editing
    <span class="sc">${r.length ? `· flown ${r.length}, landed ${landed}, avg ${avg.toFixed(0)}` : ""}</span>
    <button id="play-stop" class="primary">back to training</button>`;
  $("#play-stop").onclick = stopPlay;
  // Touch screens: hold the on-screen buttons.
  bar.querySelectorAll("[data-key]").forEach((b) => {
    const set = (v) => (e) => { e.preventDefault(); keys[b.dataset.key] = v; b.classList.toggle("on", v); };
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); set(true)(e); };
    b.onpointerup = b.onpointercancel = set(false);
  });
}

const mdlg = $("#models");
function renderModels() {
  const list = loadModels().sort((a, b) => b.saved - a.saved);
  const box = mdlg.querySelector(".list");
  if (!list.length) { box.innerHTML = `<p class="hint">Nothing saved yet. The best network of every training run is saved here as soon as it sets a best round.</p>`; return; }
  box.innerHTML = list.map((m, k) => `<div class="model">
      <span><b>avg ${m.avg.toFixed(0)}</b> · landed ${m.landed}/${m.n} · round ${m.round}<br>
      <small>${esc(m.editor)} · ${m.hidden.join("-")} hidden · ${new Date(m.saved).toLocaleString()}</small></span>
      <button data-k="${k}" class="primary">play</button><button data-del="${k}" title="forget this model">×</button></div>`).join("");
  box.querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => { mdlg.close(); startPlay(list[Number(b.dataset.k)]); }; });
  box.querySelectorAll("[data-del]").forEach((b) => { b.onclick = () => { deleteModel(list[Number(b.dataset.del)].id); renderModels(); }; });
}
$("#models-btn").onclick = () => { renderModels(); mdlg.showModal(); };
$("#manual-btn").onclick = () => { if (play?.manual) stopPlay(); else { startPlay(null); setPaused(false); } };

// --- loop -------------------------------------------------------------------------------

const calm = matchMedia("(prefers-reduced-motion: reduce)");
let flow = 0, lastFlow = 0; // the dashes running along the network's lines
let lastSide = -1e9, lastOverlay = 0, lastFrame = 0;
function frame(now) {
  lastFrame = performance.now();
  if (play) {
    const prevNow = play.lastNow ?? now;
    play.lastNow = now;
    if (!paused) {
      if (play.next && now >= holdUntil) { play.cur = play.next; play.next = null; }
      if (play.manual) {
        // Real time, whatever the screen's refresh rate.
        play.acc = Math.min(0.25, (play.acc || 0) + (now - prevNow) / 1000);
        for (; play.acc >= WORLD.dt; play.acc -= WORLD.dt) if (!playTick()) { play.acc = 0; break; }
      }
      else if (speed > 0) { for (let k = 0; k < speed; k++) if (!playTick()) break; }
      else { const t0 = performance.now(); for (let k = 0; k < 20000 && performance.now() - t0 < 12; k++) playTick(); }
    }
  } else if (phase === "flying" && !paused) {
    if (R.next && now >= holdUntil) { R.cur = R.next; R.next = null; }
    if (speed > 0) {
      for (let k = 0; k < speed && phase === "flying"; k++) if (!tick()) break;
    } else {
      // Capped by steps too: under a frozen clock (headless Chrome's virtual time) the 12 ms
      // never pass, and with nobody editing the rounds never pause.
      const t0 = performance.now();
      for (let k = 0; k < 20000 && phase === "flying" && performance.now() - t0 < 12; k++) tick();
    }
  }
  const shown = play ? play.cur : R.cur;
  drawGame($("#game"), play ? {
    flight: shown, past: [], banner: now < bannerUntil ? banner : null,
    title: `${play.manual ? "MANUAL" : "PLAYING"} · FLIGHT ${play.results.length + (shown.result ? 0 : 1)}`,
  } : {
    flight: shown,
    past: [ghosts.get(shown.sc.seed)].filter((f) => f && f !== shown),
    banner: now < bannerUntil ? banner : null,
    round: shownRound(),
    index: Math.min(R.flights.length + (shown.result ? 0 : 1), R.scenarios.length),
    perRound: R.scenarios.length,
  });
  if (!paused && !shown.result && !calm.matches) flow += Math.min(0.1, (now - lastFlow) / 1000);
  lastFlow = now;
  geo = drawStrip($("#netc"), {
    net: play && !play.manual ? play.net : net, flight: shown, flow,
    hot: play ? new Set() : hot, would: !!(play && play.manual),
  });
  if (now - lastSide > 120) {
    lastSide = now;
    drawChart($("#chart"), S.scores.slice(-150), S.rounds, S.best);
    const b = S.best ? ` · best avg ${S.best.avg.toFixed(0)} (round ${S.best.round})` : "";
    const lastR = S.rounds[S.rounds.length - 1];
    $("#status").textContent = `round ${shownRound()} · ${S.flightNo} flights${lastR ? ` · last avg ${lastR.avg.toFixed(0)}, landed ${lastR.landed}/${lastR.n}` : ""}${b}`;
    $("#chart-info").textContent = S.rounds.length ? `line = round average, dashed = best` : "";
    if (editorLoading) updateEditorBtn();
  }
  if (now - lastOverlay > 150) {
    lastOverlay = now;
    if (phase === "thinking") updateOverlay();
    else if (phase === "waiting" && editorLoading) updateOverlay();
  }
}

function onFrame(now) { frame(now); requestAnimationFrame(onFrame); }

// --- start ------------------------------------------------------------------------------

setSpeed(speed);
updateEditorBtn();
markPromptsBtn();
renderLog();
startRound();
requestAnimationFrame(onFrame);
// Animation frames stop in a background tab (and crawl in headless Chrome); keep flying anyway.
setInterval(() => { if (performance.now() - lastFrame > 100) frame(performance.now()); }, 50);

openSharedLink();
addEventListener("hashchange", openSharedLink);
// ?editor=none: nobody edits and no picker.
if (preset === "none") { /* just fly */ }
else if (demoFirst) setEditor(new DemoEditor());
else if (isModel(preset)) chooseEditor(preset).catch((e) => { console.error(e); openPicker(); });
else openPicker();
