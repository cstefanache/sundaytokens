// Who rewrites the weights between rounds.
//
// QwenEditor: Qwen3.5 in the browser (wllama, llama.cpp compiled to wasm) reads the flight
// log, the history of its own edits and the whole weight table, and answers with one THINK
// line and a few `name = value` lines. A grammar built from the network's own weight
// names makes every answer parse: it can't invent a weight or write a malformed number.
// The prompts are templates (prompts.js) that the visitor can rewrite.

import { QWEN35_08B, QWEN35_2B, hasWebGPU, loadModel } from "../../../shared/llm.js";
import { INPUTS, OUTPUTS, fmt } from "./net.js";
import { WORLD, SCORE, MAX_SCORE, deg } from "./lander.js";
import { DEFAULT_PROMPTS, fill } from "./prompts.js";
import { roundStats, scorecard, summary, flightTable, assessFlight, blockers } from "./scoring.js";

export { hasWebGPU };

export const EDITORS = [
  { ...QWEN35_2B, note: "the experiment: smarter, needs a fast machine" },
  { ...QWEN35_08B, note: "smaller and faster, for slower machines" },
];

function systemVars(net, maxEdits, extra = {}) {
  const S = SCORE;
  return {
    gravity: WORLD.g, thrust: WORLD.thrust, turnRate: WORLD.turnRate,
    safeVy: WORLD.safe.vy, safeVx: WORLD.safe.vx, safeTilt: deg(WORLD.safe.ang),
    maxScore: MAX_SCORE,
    scoring: [
      `- time in the air: up to ${S.air} (full marks for staying up ${WORLD.maxT} s)`,
      `- closest the feet ever came to the middle of the pad: up to ${S.near} (0 at ${S.nearRange} m or more)`,
      `- on touchdown: up to ${S.speed} for touching down slowly and up to ${S.tilt} for being upright`,
      `- a safe landing on the pad: +${S.landed}, plus up to ${S.fuel} for fuel left`,
      `Leaving the screen ends the flight. Hovering until ${WORLD.maxT} s gets the air and closeness points but nothing for touchdown.`,
    ].join("\n"),
    inputs: INPUTS.map((i) => `  ${i.id.padEnd(6)} ${i.desc}`).join("\n"),
    hidden: net.hidden.map((n, k) => `${"abc"[k]}1..${"abc"[k]}${n}`).join(", then "),
    wiring: net.hidden.length > 1
      ? `Layer a reads the inputs; ${net.hidden.slice(1).map((_, k) => `layer ${"bc"[k]} reads layer ${"ab"[k]}`).join(", ")}; the outputs read the last hidden layer.`
      : "Layer a reads the inputs; the outputs read layer a.",
    outputs: OUTPUTS.map((o) => `  ${o.id.padEnd(6)} ${o.desc}`).join("\n"),
    maxEdits,
    ...extra,
  };
}

const signed = (v, d = 1) => (v >= 0 ? "+" : "") + v.toFixed(d);
const rewardWord = (d) => (d > 1 ? "better" : d < -1 ? "worse" : "about the same");

// The reward the last edit earned: the action, the reward before and after, what moved.
function lastEditText(history) {
  const h = [...history].reverse().find((x) => !x.reset && x.edits && x.edits.length);
  if (!h) return "You have not changed any weights yet. This is your first move.";
  const list = h.edits.map((e) => `${e.name} ${fmt(e.from)}→${fmt(e.to)}`).join(", ");
  if (h.after == null) return `Round ${h.round}: you changed ${list}. Its reward is not known yet.`;
  const d = h.after - h.before;
  const dims = h.beforeStats && h.afterStats ? summary(h.beforeStats, h.afterStats, true) : "";
  return `Round ${h.round}: you changed ${list}.
Reward ${h.before.toFixed(1)} → ${h.after.toFixed(1)} (${signed(d)}, ${rewardWord(d)}).${dims ? `\nParts of the reward: ${dims}.` : ""}${h.reverted ? "\nIt scored below the best round, so the weights were put back to the best weights (shown below)." : ""}`;
}

// Credit for every weight that has been changed: each change, the reward change that
// followed (shared with the other weights changed at the same time), and what that says.
function ledgerText(history, net, limit = 14) {
  const m = new Map();
  for (const h of history) {
    if (h.reset) { m.clear(); continue; }
    if (!h.edits || !h.edits.length || h.after == null) continue;
    const dr = h.after - h.before;
    for (const e of h.edits) {
      if (!m.has(e.name)) m.set(e.name, []);
      // A tested answer gives each line its own credit (the reward lost without it); otherwise
      // the reward change is shared by the lines changed together.
      m.get(e.name).push({ round: h.round, from: e.from, to: e.to, dr, k: h.edits.length, own: e.credit, undone: !!h.reverted });
    }
  }
  if (!m.size) return "Empty: no change has been scored yet.";
  // Moves that cost reward, so the model stops trying them again.
  const failed = new Map();
  for (const h of history) {
    if (h.reset) { failed.clear(); continue; }
    if (!h.edits || h.after == null || h.after >= h.before - 1) continue;
    for (const e of h.edits) {
      if (e.credit > 0.05) continue; // this line itself helped; the others cost the reward
      const key = `${e.name} → ${fmt(e.to)}`;
      failed.set(key, (failed.get(key) || 0) + 1);
    }
  }
  const rows = [...m.entries()]
    .sort((a, b) => b[1][b[1].length - 1].round - a[1][a[1].length - 1].round)
    .slice(0, limit)
    .map(([name, ev]) => {
      const credit = ev.reduce((a, e) => a + Math.sign(e.to - e.from) * (e.own != null ? e.own : e.dr / e.k), 0);
      const verdict = credit > 2 ? "raising it has paid off" : credit < -2 ? "lowering it has paid off" : "no clear effect yet";
      const ref = net.find(name);
      const now = ref ? fmt(net.get(ref)) : "?";
      const steps = ev.slice(-3).map((e) =>
        `round ${e.round} ${fmt(e.from)}→${fmt(e.to)}: reward ${signed(e.dr)}${e.k > 1 ? ` (with ${e.k - 1} other${e.k > 2 ? "s" : ""}${e.own != null ? `; this line's own share ${signed(e.own)}` : ""})` : ""}${e.undone ? ", undone" : ""}`).join("; ");
      return `${name} (now ${now}): ${steps} → ${verdict}`;
    });
  const fails = [...failed.entries()].slice(-12).map(([k, n]) => `${k}${n > 1 ? ` (${n} times)` : ""}`);
  return rows.join("\n") + (fails.length ? `\nChanges that lowered the reward, don't repeat them: ${fails.join(", ")}.` : "");
}

// The reward test (probe.js), written as moves the model can copy: the exact line to write
// and the reward that line earned when the courses were re-flown with it alone.
// One line per weight: the move of any size that earned the most (or lost the most).
const firstPer = (list) => list.filter((m, k) => list.findIndex((x) => x.name === m.name) === k);
// The numbered moves M1..Mn the model can pick by number: the five best, singles one per
// weight and measured pairs (t.combos, probe.js comboTest) ranked together.
export const PICKS = 5;
export const topMoves = (t, limit = PICKS) => (t
  ? [...firstPer(t.moves.filter((m) => m.gain > 0.05)), ...(t.combos || [])].sort((a, b) => b.gain - a.gain).slice(0, limit)
  : []);

// Per flight, how a move changes each course's score: "#1 +80 #2 +5 #3 -12". Only when
// there is more than one flight; a move that raises the average can still break a flight.
const perFlight = (scores, base) => {
  if (scores.length < 2) return "";
  const up = scores.filter((v, k) => v > base[k] + 0.5).length, down = scores.filter((v, k) => v < base[k] - 0.5).length;
  return `, better on ${up} flights, worse on ${down}`;
};

export function rewardTestText(t, limit = PICKS) {
  if (!t) return "(not measured)";
  const what = (m) => (m.edits
    ? `${m.edits.map((e) => `${e.name} = ${e.to.toFixed(2)}`).join(" and ")} (now ${m.edits.map((e) => fmt(e.from)).join(", ")})`
    : `${`${m.name} = ${m.to.toFixed(2)}`.padEnd(18)} (now ${fmt(m.from)})`);
  const line = (m, k) => `  ${`M${k + 1}`.padEnd(3)} ${what(m)}: reward ${m.avg.toFixed(1)} (${signed(m.gain)}), landed ${m.landed}/${t.n}${perFlight(m.scores, t.scores)}`;
  const up = topMoves(t, limit);
  const big = Math.max(...t.sizes);
  return [
    `Each move changed one weight, or two together, and re-flew the same ${t.n} courses (now ${t.base.toFixed(1)}, landed ${t.landed}/${t.n}).`,
    up.length ? up.map((m, k) => line(m, k)).join("\n")
      : `No move of one or two weights of up to ${big.toFixed(2)} raises the reward: try your own idea.`,
  ].join("\n");
}

// What each weight does right now: add 0.5 to it and see how thrust and turn move over a
// flight's samples. The weights with the biggest effect first.
function effectsText(net, flight, limit = 14) {
  const probe = net.clone();
  const samples = flight.trace;
  const base = samples.map((s) => [...probe.forward(s.inp)]);
  const rows = [];
  for (const ref of probe.all()) {
    const w0 = probe.get(ref);
    const L = probe.layers[ref.l];
    const set = (v) => { if (ref.i < 0) L.b[ref.o] = v; else L.w[ref.o * L.nIn + ref.i] = v; };
    set(w0 + 0.5);
    const d = [0, 0];
    samples.forEach((s, k) => { const o = probe.forward(s.inp); d[0] += (o[0] - base[k][0]) / samples.length; d[1] += (o[1] - base[k][1]) / samples.length; });
    set(w0);
    rows.push({ name: ref.name, w0, d });
  }
  // Written as directions ("to raise thrust: raise X, lower Y"): the 2B model read signed
  // numbers and still moved weights the wrong way. Thrust (a sigmoid) moves less than turn
  // (a tanh), so each output gets its own list.
  const n = Math.max(3, Math.ceil(limit / 4));
  const how = (k, up) => [...rows]
    .sort((a, b) => Math.abs(b.d[k]) - Math.abs(a.d[k]))
    .slice(0, n)
    .map((r) => `${(r.d[k] > 0) === up ? "raise" : "lower"} ${r.name} (strength ${Math.abs(r.d[k]).toFixed(3)})`)
    .join(", ");
  return [
    `To RAISE thrust: ${how(0, true)}.`,
    `To LOWER thrust: ${how(0, false)}.`,
    `To turn more RIGHT (+): ${how(1, true)}.`,
    `To turn more LEFT (-): ${how(1, false)}.`,
  ].join("\n");
}

function resultLine(r, k) {
  return assessFlight(r, k);
}

function traceTable(flight) {
  const rows = flight.trace;
  const pick = rows.length <= 10 ? rows : Array.from({ length: 10 }, (_, k) => rows[Math.round((k * (rows.length - 1)) / 9)]);
  const head = `${"t".padStart(4)} ${INPUTS.map((i) => i.id.padStart(5)).join(" ")} | thrust  turn`;
  const lines = pick.map((s) =>
    `${s.t.toFixed(0).padStart(4)} ${s.inp.map((v) => fmt(v).padStart(5)).join(" ")} | ${s.thrust.toFixed(2).padStart(6)} ${fmt(s.turn).padStart(5)}`);
  const r = flight.result;
  lines.push(`end: ${r.outcome} at ${r.t.toFixed(1)} s, vx ${r.vx.toFixed(1)}, vy ${r.vy.toFixed(1)}, angle ${deg(r.ang)}°, fuel ${r.fuel.toFixed(2)}`);
  return [head, ...lines].join("\n");
}

// Finite differences on a copy of the network, so the diagram's activations stay put.
function sensitivity(net, flight) {
  const probe = net.clone();
  const lines = [`  input  ${OUTPUTS.map((o) => o.id.padStart(7)).join(" ")}`];
  INPUTS.forEach((inp, i) => {
    const d = OUTPUTS.map(() => 0);
    for (const s of flight.trace) {
      const base = [...probe.forward(s.inp)];
      const x = s.inp.slice();
      x[i] += 0.1;
      const out = probe.forward(x);
      out.forEach((v, k) => { d[k] += (v - base[k]) / flight.trace.length; });
    }
    lines.push(`  ${inp.id.padEnd(6)} ${d.map((v) => (v >= 0 ? "+" : "") + v.toFixed(3)).map((t) => t.padStart(7)).join(" ")}`);
  });
  return lines.join("\n");
}

function historyLines(history) {
  const done = history.filter((h) => !h.reset && (h.edits.length || h.asked)).slice(-6);
  if (!done.length) return "None yet. This is your first edit.";
  return done.map((h) => {
    if (!h.edits.length) return `round ${h.round}: every value you wrote was already the current value, so nothing changed`;
    const ed = h.edits.map((e) => `${e.name} ${fmt(e.from)}→${fmt(e.to)}`).join(", ");
    const dims = h.beforeStats && h.afterStats ? summary(h.beforeStats, h.afterStats, true) : "";
    const then = h.after == null ? "not flown yet"
      : `average score ${h.before.toFixed(0)} → ${h.after.toFixed(0)} (${h.after > h.before + 1 ? "better" : h.after < h.before - 1 ? "worse" : "about the same"})${dims ? `; ${dims}` : ""}${h.reverted ? ", so it was undone" : ""}`;
    return `round ${h.round}: ${ed}${h.note ? ` ("${h.note.slice(0, 90)}")` : ""} → ${then}`;
  }).join("\n");
}

// ctx: { net, round, flights, history, best, prevStats, prevAvg, maxEdits, maxStep, revert, prompts }
// best: { round, avg, stats }; prevStats: the round before this one (the weights before the last edit).
export function buildPrompt(ctx) {
  const { net, round, flights, history, best, maxEdits } = ctx;
  const prompts = ctx.prompts || DEFAULT_PROMPTS;
  const res = flights.map((f) => f.result);
  const avg = res.reduce((a, r) => a + r.score, 0) / res.length;
  const stats = roundStats(res);
  const bestShown = best && best.stats && best.round !== round ? best : null;
  // The worst flight is usually the most telling one; show what the network did in it.
  const worst = flights.reduce((a, f) => (f.result.score < a.result.score ? f : a), flights[0]);
  const vars = {
    round, flights: res.length, avg: avg.toFixed(1), maxScore: MAX_SCORE,
    landed: res.filter((r) => r.outcome === "landed").length,
    best: best ? `; best average so far ${best.avg.toFixed(1)} in round ${best.round}` : "",
    results: res.map(resultLine).join("\n"),
    blockers: blockers(res),
    scores: res.map((r, k) => `#${k + 1} ${r.score}`).join(", "),
    scorecard: scorecard(stats, ctx.prevStats || null, bestShown && bestShown.stats, bestShown && bestShown.round)
      + (best && best.round === round ? "\nThis round is the best so far." : ""),
    flightTable: flightTable(res),
    worst: flights.indexOf(worst) + 1,
    trace: traceTable(worst),
    sensitivity: sensitivity(net, worst),
    history: historyLines(history),
    lastEdit: lastEditText(history),
    ledger: ledgerText(history, net),
    effects: effectsText(net, worst),
    rewardTest: rewardTestText(ctx.rewardTest),
    prevReward: ctx.prevAvg == null ? "" : `; last round ${ctx.prevAvg.toFixed(1)}, so ${signed(avg - ctx.prevAvg)} (${rewardWord(avg - ctx.prevAvg)})`,
    weights: net.table(),
    maxEdits,
    maxStep: ctx.maxStep > 0 ? ctx.maxStep.toFixed(2) : "any amount",
  };
  const sys = systemVars(net, maxEdits, {
    flightsPerRound: res.length,
    maxStep: vars.maxStep,
    revertRule: ctx.revert
      ? "When a round scores below the best round, the weights are put back to the best weights for you, so a bad experiment costs only one round."
      : "Changes that make things worse are not undone for you: undo one yourself by writing its old value from the ledger.",
    testRule: ctx.tested
      ? "Your answer is tested on the same courses before it is flown. If it would not raise the reward, you are told what it would score, per flight and per line, and asked again."
      : "New courses are flown every round, so your answer is not tested in advance: the reward test is measured on this round's courses only.",
  });
  let user = fill(prompts.round, vars);
  if (ctx.retryNote) user += `\n\n${ctx.retryNote}`;
  return { system: fill(prompts.system, sys), user, avg, stats };
}

// GBNF: THINK line, then 1..maxEdits edits of weights that exist, values -4.00..4.00.
function grammarFor(net, maxEdits, picks = 0) {
  const rules = [];
  const alts = [];
  for (let l = 0; l < net.layers.length; l++) {
    const to = net.names(l + 1).map((n) => JSON.stringify(n)).join(" | ");
    const from = [...net.names(l), "bias"].map((n) => JSON.stringify(n)).join(" | ");
    rules.push(`to${l} ::= ${to}`, `from${l} ::= ${from}`);
    alts.push(`to${l} "." from${l}`);
  }
  const edits = Array.from({ length: maxEdits }, (_, k) => (k === 0 ? "edit" : "edit?")).join(" ");
  return [
    `root ::= "THINK: " note "\\n" ${edits}`,
    `note ::= [^\\n=]{8,400}`,
    picks ? `edit ::= (pick | name " = " num) "\\n"` : `edit ::= name " = " num "\\n"`,
    ...(picks ? [`pick ::= ${Array.from({ length: picks }, (_, k) => `"M${k + 1}"`).join(" | ")}`] : []),
    `name ::= ${alts.join(" | ")}`,
    `num ::= "-"? [0-3] "." [0-9] [0-9] | "-"? "4.00"`,
    ...rules,
  ].join("\n");
}

export function parseAnswer(text, net, picks = []) {
  const note = (text.match(/THINK:\s*(.*)/) || [, ""])[1].trim();
  const edits = [];
  const seen = new Set();
  // Picks by number: M3 is the third measured move, applied exactly as it was tested.
  for (const m of text.matchAll(/^\s*M(\d+)\s*$/gm)) {
    const mv = picks[Number(m[1]) - 1];
    if (!mv) continue;
    // A measured pair is two lines, applied together exactly as they were flown.
    for (const e of mv.edits || [mv]) {
      if (seen.has(e.name)) continue;
      seen.add(e.name);
      edits.push({ ref: net.find(e.name), name: e.name, to: e.to, pick: Number(m[1]) });
    }
  }
  for (const m of text.matchAll(/^\s*([a-z]+\d*\.[a-z]+\d*)\s*=\s*(-?\d+(?:\.\d+)?)/gm)) {
    const ref = net.find(m[1]);
    if (!ref || seen.has(m[1])) continue;
    seen.add(m[1]);
    edits.push({ ref, name: m[1], to: Number(m[2]) });
  }
  return { note, edits };
}

export class QwenEditor {
  constructor(model) {
    this.model = model;
    this.id = model.id;
    this.label = model.name;
    this.wllama = null;
  }

  async load(onProgress) {
    this.wllama = await loadModel(this.model, { n_ctx: 8192, reasoning: false }, onProgress);
    const backend = hasWebGPU() ? "WebGPU" : this.wllama.isMultithread() ? "CPU" : "CPU, 1 thread";
    this.label = `${this.model.name} · ${backend}`;
  }

  // live: { state, text, read, total } updated as the prompt is read and the answer streams.
  async propose(ctx, live) {
    const { system, user } = buildPrompt(ctx);
    // A retry (ctx.oneLine) may write a single line, sampled hotter: after a stack of moves
    // failed, the 2B model kept answering with the same stack. The prompt itself is unchanged,
    // so the cached prompt is reused and only the note at the end is read.
    const lines = ctx.oneLine ? 1 : ctx.maxEdits;
    live.prompt = `${system}\n\n---\n\n${user}`;
    let content = "";
    await this.wllama.createChatCompletion({
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_tokens: 150 + lines * 14, // a THINK line of up to 400 characters, then the edits
      temperature: ctx.oneLine ? 1.0 : 0.8, // some exploration: at 0.6 it kept retrying the same failed change
      grammar: grammarFor(ctx.net, lines, topMoves(ctx.rewardTest).length),
      cache_prompt: true,
      stream: true,
      return_progress: true,
      onData: (ch) => {
        if (ch.prompt_progress) {
          live.state = "reading";
          live.read = ch.prompt_progress.processed;
          live.total = ch.prompt_progress.total;
        }
        const d = ch.choices && ch.choices[0] && ch.choices[0].delta;
        if (d && d.content) {
          content += d.content;
          live.state = "writing";
          live.text = content;
        }
      },
    });
    live.text = content;
    return { raw: content, ...parseAnswer(content, ctx.net, topMoves(ctx.rewardTest)) };
  }
}

