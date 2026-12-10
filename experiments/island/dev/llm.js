// The LLM decider: Qwen3.5 in the browser through wllama (llama.cpp compiled to wasm).
//
// A decision is a short action name ("drink", "go-spring-north"). A grammar only allows
// the menu's names, so every answer is valid. Small models read the options far better
// when they answer with words than with letters, which they pick largely by position.

import { Wllama, LoggerWithoutDebug } from "@wllama/wllama";
import WasmFromCDN from "@wllama/wllama/esm/wasm-from-cdn.js";
import { CONFIG } from "./config.js";
import { SYSTEM } from "./prompt.js";

// The decision model's instructions: the same rules of thumb, without the answer format.
const SYSTEM_ONE_RULES = SYSTEM.split("\n").filter((l) => !/^Answer with/.test(l)).join("\n");

const QWEN_08 = {
  id: "qwen3.5-0.8b",
  name: "Qwen3.5 0.8B",
  repo: "unsloth/Qwen3.5-0.8B-GGUF",
  file: "Qwen3.5-0.8B-Q4_K_M.gguf",
  sizeMB: 533,
};
const QWEN_2 = {
  id: "qwen3.5-2b",
  name: "Qwen3.5 2B",
  repo: "unsloth/Qwen3.5-2B-GGUF",
  file: "Qwen3.5-2B-Q4_K_M.gguf",
  sizeMB: 1281,
};
// A decision model ("System One"): answers a typed choice question over a state in one
// forward pass, with a probability for every option. It never writes text.
const D1_2B = {
  id: "d1-2b",
  name: "Liquid d1 2B",
  repo: "LiquidAI/d1-2B-GGUF",
  file: "d1-2B-Q4_K_M.gguf",
  sizeMB: 1100,
  systemOne: true,
};

// The d1 pairing (decision model + Qwen for talk) is off the menu for now; the code for
// it (D1_2B, PairDecider, runSystemOne) stays so it can come back as a MODELS entry:
// { id: "d1-2b+qwen3.5-0.8b", name: "d1 2B + Qwen3.5 0.8B", parts: { decide: D1_2B, voice: QWEN_08 }, … }
export const MODELS = [
  { ...QWEN_08, note: "for most laptops and phones" },
  { ...QWEN_2, note: "smarter, needs a fast machine" },
];

export const modelFiles = (m) => (m.parts ? Object.values(m.parts) : [m]).map((p) => p.file);

export function hasWebGPU() {
  return typeof navigator !== "undefined" && !!navigator.gpu;
}

export class LlmDecider {
  constructor(model, parallel = CONFIG.llmParallel) {
    this.model = model;
    this.name = model.id;
    this.label = model.name;
    this.parallel = parallel;
    this.busy = 0;
    this.queue = [];
    this.active = new Map();   // simId -> jobs in flight
    this.done = 0;
    this.totalMs = 0;
    this.errors = 0;
    this.lastError = null;
    this.wllama = null;
    this.twoStep = !model.systemOne;   // can answer "option then follow-up" in one call
    // What the Live tab shows: every request from queued to done, and the latest answers.
    this.live = new Map();
    this.feed = [];
    this.history = new Map();   // simId -> the last few outputs
    this.liveId = 0;
  }

  get pending() { return this.queue.length + this.busy; }
  textBusy() { return this.pending > this.parallel * 2; }

  async load(onProgress) {
    this.wllama = new Wllama(WasmFromCDN, { logger: LoggerWithoutDebug, parallelDownloads: 3 });
    const params = this.model.systemOne
      ? {
        n_ctx: CONFIG.llmContext,
        n_parallel: this.parallel,
        // A question's whole state must fit in one batch.
        n_batch: CONFIG.d1Batch,
        n_ubatch: CONFIG.d1Batch,
      }
      : {
        n_ctx: CONFIG.llmContext,
        n_parallel: this.parallel,
        reasoning: false,          // Qwen3.5 thinks by default; a decision is a few tokens
        cache_idle_slots: true,
      };
    await this.wllama.loadModelFromHF(
      { repo: this.model.repo, file: this.model.file },
      { ...params, progressCallback: ({ loaded, total }) => onProgress && onProgress(loaded, total) },
    );
    const multi = this.wllama.isMultithread();
    const gpu = hasWebGPU();
    this.backend = gpu ? "WebGPU" : multi ? "CPU, multi-thread" : "CPU, single thread";
    this.label = `${this.model.name} · ${this.backend}`;
  }

  decide(req, priority = false) {
    return new Promise((resolve) => {
      const job = { req, resolve, t0: performance.now() };
      req.live = { id: ++this.liveId, simId: req.simId, kind: req.isText ? "text" : "decide", what: req.what || "",
        state: "queued", t0: job.t0, read: 0, total: 0, text: "", probs: null, priority };
      this.live.set(req.live.id, req.live);
      if (priority) this.queue.unshift(job);
      else this.queue.push(job);
      this.pump();
    });
  }

  text(req, priority = false) {
    // The same object goes in, so the caller can watch req.live as the text streams.
    req.isText = true;
    return this.decide(req, priority);
  }

  // Next job, oldest first, skipping castaways that already have one in flight, so at most
  // `parallel` different castaways think at once and each waits its turn in the line.
  take() {
    const i = this.queue.findIndex((j) => j.req.simId == null || !this.active.has(j.req.simId));
    if (i < 0) return null;
    const job = this.queue.splice(i, 1)[0];
    if (job.req.simId != null) this.active.set(job.req.simId, (this.active.get(job.req.simId) || 0) + 1);
    return job;
  }

  release(job) {
    const id = job.req.simId;
    if (id == null) return;
    const n = (this.active.get(id) || 1) - 1;
    if (n > 0) this.active.set(id, n); else this.active.delete(id);
  }

  pump() {
    while (this.busy < this.parallel && this.queue.length) {
      const job = this.take();
      if (!job) break;
      this.busy++;
      job.req.live.state = "reading";
      job.req.live.started = performance.now();
      if (job.req.isText) {
        this.generate(job.req.messages, job.req.maxTokens, job.req.live)
          .catch((err) => {
            this.errors++;
            this.lastError = String(err && err.message ? err.message : err);
            console.warn("text generation failed, using the fallback:", err);
            return job.req.fallback;
          })
          .then((text) => {
            this.release(job);
            this.busy--;
            this.texts = (this.texts || 0) + 1;
            this.finishLive(job, { text: text || job.req.fallback });
            job.resolve(text || job.req.fallback);
            this.pump();
          });
        continue;
      }
      const started = performance.now();
      this.run(job.req)
        .catch((err) => {
          this.errors++;
          this.lastError = String(err && err.message ? err.message : err);
          console.warn("decision failed, falling back to the end-turn option:", err);
          const last = job.req.options[job.req.options.length - 1].name;
          return { name: last, probs: {}, error: this.lastError };
        })
        .then((out) => {
          out.ms = Math.round(performance.now() - job.t0);
          out.waitMs = Math.round(started - job.t0);
          this.release(job);
          this.busy--;
          this.done++;
          this.totalMs += out.ms;
          this.finishLive(job, out);
          job.resolve(out);
          this.pump();
        });
    }
  }

  finishLive(job, out) {
    const l = job.req.live;
    this.live.delete(l.id);
    const done = { ...l, state: "done", out, ms: Math.round(performance.now() - l.t0), endedAt: performance.now() };
    this.feed.unshift(done);
    if (this.feed.length > 30) this.feed.pop();
    // What the model wrote for each castaway, exactly as generated, for its Live card.
    if (l.simId != null) {
      const h = this.history.get(l.simId) || [];
      const meant = l.kind === "decide" && out && out.name ? out.name + (out.then ? ` then ${out.then}` : "") : null;
      h.push({ kind: l.kind, what: l.what, raw: l.text || (out && out.raw) || "", meant, ms: done.ms, error: !!(out && out.error) });
      if (h.length > 8) h.shift();
      this.history.set(l.simId, h);
    }
  }

  // A chat completion, streamed when the Live tab is watching it: prompt reading progress,
  // then each token as it is written, with the options' probabilities so far.
  async chat(params, live, names) {
    if (!live) return this.wllama.createChatCompletion(params);
    let content = "", usage = null, timings = null;
    const lp = [];
    await this.wllama.createChatCompletion({
      ...params,
      stream: true,
      return_progress: true,
      onData: (ch) => {
        if (ch.prompt_progress) {
          const pp = ch.prompt_progress;
          live.total = pp.total; live.cached = pp.cache; live.read = pp.processed;
        }
        if (ch.usage) usage = ch.usage;
        if (ch.timings) timings = ch.timings;
        const c = ch.choices && ch.choices[0];
        if (!c) return;
        if (c.logprobs && c.logprobs.content) lp.push(...c.logprobs.content);
        if (c.delta && c.delta.content) {
          content += c.delta.content;
          live.state = "writing";
          live.text = content;
          if (!live.firstToken) live.firstToken = performance.now();
          if (names) live.probs = nameProbs(names, lp, null);
        }
      },
    });
    return { choices: [{ message: { content }, logprobs: { content: lp } }], usage, timings };
  }

  // One action name from the model, with a probability for every option on the menu.
  async run(req) {
    if (this.model.systemOne) return this.runSystemOne(req);
    const { prompt, options } = req;
    const names = options.map((o) => o.name);
    const two = options.some((o) => o.then && o.then.length);
    // The model only writes as many tokens as it takes to tell the options apart: "drink"
    // is one token, "go-roots-north" stops after "go-roots-n" when that is the only option
    // starting so. The prompt still shows the full names. In two-step answers the first
    // name is written in full ("go-pond-north then drink"), so the follow-up is chosen
    // after a natural phrase; only the follow-up is cut short.
    const { short, maxTokens } = two ? { short: names, maxTokens: 0 } : await this.shortNames(names);
    let grammar, maxTok = maxTokens;
    const thenShort = new Map();
    if (two) {
      await this.shortNames(names);
      const alts = [];
      for (const o of options) {
        const head = JSON.stringify(o.name);
        let len = this.toks.get(o.name).length;
        if (o.then && o.then.length) {
          const t = await this.shortNames(o.then, " ");
          thenShort.set(o.name, t.short);
          alts.push(`${head} " then" (${t.short.map((x) => JSON.stringify(x)).join(" | ")})`);
          len += 1 + t.maxTokens;
        } else alts.push(head);
        maxTok = Math.max(maxTok, len + 1);
      }
      grammar = `root ::= ${alts.join(" | ")}`;
    } else grammar = `root ::= ${short.map((n) => JSON.stringify(n)).join(" | ")}`;
    if (req.live) { req.live.options = names; req.live.short = short; }
    const res = await this.chat({
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTok,
      temperature: CONFIG.llmTemperature,
      grammar,
      logprobs: true,
      top_logprobs: 20,
      cache_prompt: true,
    }, req.live, short);
    const choice = res.choices[0];
    const content = choice.message.content || "";
    const steps = choice.logprobs && choice.logprobs.content ? choice.logprobs.content : [];
    const [first, second] = content.trim().split(" then");
    const i = short.indexOf(first);
    const name = i >= 0 ? names[i] : null;
    const p = nameProbs(short, steps, i >= 0 ? first : null);
    const out = {
      name: name || names[names.length - 1],
      probs: Object.fromEntries(names.map((n, k) => [n, p[short[k]]])),
      raw: content,
      tokens: res.usage ? res.usage.prompt_tokens : null,
      outTokens: res.usage ? res.usage.completion_tokens : null,
      invalidRaw: !name,
    };
    // The follow-up: its probabilities come from the tokens after " then".
    if (name && second != null && thenShort.has(name)) {
      const list = options.find((o) => o.name === name).then;
      const cut = thenShort.get(name).map((x) => x.trimStart());
      const j = cut.indexOf(second.trim());
      let text = "", k = 0;
      while (k < steps.length && !text.trimStart().endsWith(`${name} then`)) text += steps[k++].token;
      const q = nameProbs(cut, steps.slice(k), j >= 0 ? cut[j] : null);
      if (j >= 0) {
        out.then = list[j];
        out.thenProbs = Object.fromEntries(list.map((n, m) => [n, q[cut[m]]]));
      }
    }
    return out;
  }

  // Each name cut to the fewest whole tokens that no other name on the menu starts with.
  async shortNames(names, lead = "") {
    this.toks = this.toks || new Map();
    this.pieces = this.pieces || new Map();
    const full = names.map((n) => lead + n);   // a follow-up is tokenized after a space
    for (const n of full) {
      if (this.toks.has(n)) continue;
      const ids = await this.wllama.tokenize(n);
      for (const id of ids) if (!this.pieces.has(id)) this.pieces.set(id, await this.wllama.detokenize([id]));
      this.toks.set(n, ids);
    }
    let maxTokens = 1;
    const short = full.map((n) => {
      const ids = this.toks.get(n);
      for (let k = 1; k <= ids.length; k++) {
        const head = ids.slice(0, k).join(",");
        const shared = full.some((m) => m !== n && this.toks.get(m).slice(0, k).join(",") === head);
        if (!shared || k === ids.length) {
          maxTokens = Math.max(maxTokens, k);
          return ids.slice(0, k).map((id) => this.pieces.get(id)).join("");
        }
      }
      return n;
    });
    // Two cut names must not be equal; fall back to the full names if they are.
    if (new Set(short).size < short.length || short.some((s, k) => !full[k].startsWith(s)))
      return { short: full, maxTokens: Math.max(...full.map((n) => this.toks.get(n).length)) + 1 };
    return { short, maxTokens };
  }


  // The decision model gets the castaway's state and one choice question whose options are
  // the menu. It returns a probability per option; the pick is sampled from them so that
  // castaways don't all act identically.
  async runSystemOne({ prompt, options }) {
    const cut = prompt.lastIndexOf("\nOptions:\n");
    const state = cut >= 0 ? prompt.slice(0, cut) : prompt;
    const criteria = {};
    for (const o of options) criteria[o.name] = `${o.label}${o.cost ? ` (${o.cost} pts)` : ""}`;
    const res = await this.wllama.createSystemOne({
      state,
      questions: {
        action: { type: "choice", instructions: `${SYSTEM_ONE_RULES}\nWhich of these should I do next?`, criteria },
      },
    });
    const a = res.answers && res.answers.action;
    const names = options.map((o) => o.name);
    const raw = {};
    let sum = 0;
    for (const n of names) {
      const p = a && a.probabilities ? Math.max(0, a.probabilities[n] || 0) : 0;
      raw[n] = p;
      sum += p;
    }
    if (sum <= 0) {
      const pick = a && names.includes(a.choice) ? a.choice : names[names.length - 1];
      return { name: pick, probs: { [pick]: 1 }, raw: a ? a.choice : null, invalidRaw: !(a && names.includes(a.choice)), tokens: res.usage ? res.usage.input_tokens : null };
    }
    for (const n of names) raw[n] /= sum;
    // Sample with a temperature: below 1 sharpens towards the model's favourite.
    const T = CONFIG.d1Temperature;
    const w = names.map((n) => Math.pow(raw[n], 1 / T));
    const ws = w.reduce((x, y) => x + y, 0);
    let r = Math.random() * ws, name = a && names.includes(a.choice) ? a.choice : names[0];
    for (let i = 0; i < names.length; i++) { r -= w[i]; if (r <= 0) { name = names[i]; break; } }
    return {
      name,
      probs: raw,
      raw: a ? `${a.choice} (confidence ${Math.round((a.confidence || 0) * 100)}%)` : null,
      tokens: res.usage ? res.usage.input_tokens : null,
    };
  }

  // Free text: spoken lines, nightly notes and the Ask chat.
  async generate(messages, maxTokens = 60, live = null) {
    const res = await this.chat({
      messages,
      max_tokens: maxTokens,
      temperature: 0.8,
      cache_prompt: true,
    }, live);
    return (res.choices[0].message.content || "").trim();
  }
}

// Probability of each name from the alternatives the model saw at every token of its answer.
// Along the answer the split is exact; a branch the model did not take is shared evenly by
// the names that start with it (they only differ after a token we never saw scored).
export function nameProbs(names, steps, chosen) {
  const probs = Object.fromEntries(names.map((n) => [n, 0]));
  let live = names.slice(), prefix = "", mass = 1;
  for (const step of steps) {
    if (live.length <= 1) break;
    const groups = new Map();
    for (const t of step.top_logprobs || []) {
      const tok = prefix ? t.token : t.token.replace(/^\s+/, "");
      if (!tok) continue;
      const members = live.filter((n) => n.startsWith(prefix + tok));
      if (!members.length || groups.has(tok)) continue;
      groups.set(tok, { p: Math.exp(t.logprob), members });
    }
    const tok = prefix ? step.token : step.token.replace(/^\s+/, "");
    if (!groups.has(tok)) break;
    const sum = [...groups.values()].reduce((a, g) => a + g.p, 0);
    for (const [k, g] of groups) {
      if (k === tok) continue;
      for (const n of g.members) probs[n] += (mass * g.p) / sum / g.members.length;
    }
    mass *= groups.get(tok).p / sum;
    prefix += tok;
    live = groups.get(tok).members;
  }
  const rest = chosen && live.includes(chosen) ? [chosen] : live;
  for (const n of rest) probs[n] += mass / rest.length;
  return probs;
}

// Two models: a decision model picks actions, a small LLM writes speech, diaries and Ask
// answers. Each has its own queue, so talking never holds up a decision.
export class PairDecider {
  constructor(model) {
    this.model = model;
    this.name = model.id;
    this.label = model.name;
    this.dec = new LlmDecider(model.parts.decide, CONFIG.llmParallel);
    this.voice = new LlmDecider(model.parts.voice, CONFIG.voiceParallel);
  }

  get parallel() { return this.dec.parallel; }
  get pending() { return this.dec.pending; }
  get queue() { return this.dec.queue; }
  get active() { return this.dec.active; }
  get done() { return this.dec.done; }
  get totalMs() { return this.dec.totalMs; }
  get texts() { return this.voice.texts || 0; }
  get errors() { return this.dec.errors + this.voice.errors; }
  get lastError() { return this.dec.lastError || this.voice.lastError; }
  textBusy() { return this.voice.textBusy(); }

  async load(onProgress, onStage) {
    const a = this.model.parts.decide, b = this.model.parts.voice;
    const total = (a.sizeMB + b.sizeMB) * 1e6;
    const part = (offset) => (loaded, t) => onProgress && onProgress(offset + loaded, Math.max(total, offset + t));
    if (onStage) onStage(a.name);
    await this.dec.load(part(0));
    if (onStage) onStage(b.name);
    await this.voice.load(part(a.sizeMB * 1e6));
    this.label = `${a.name} decides · ${b.name} talks · ${this.dec.backend}`;
  }

  decide(req, priority = false) { return this.dec.decide(req, priority); }
  text(req, priority = false) { return this.voice.text(req, priority); }
}
