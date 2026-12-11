// The LLM decider: Qwen3.5 in the browser through wllama (llama.cpp compiled to wasm).
//
// A decision is a short action name ("drink", "go-spring-north"). A grammar only allows
// the menu's names, so every answer is valid. Small models read the options far better
// when they answer with words than with letters, which they pick largely by position.

import { Wllama, LoggerWithoutDebug } from "@wllama/wllama";
import WasmFromCDN from "@wllama/wllama/esm/wasm-from-cdn.js";
import { CONFIG } from "./config.js";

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

export const MODELS = [
  { ...QWEN_08, note: "for most laptops and phones" },
  { ...QWEN_2, note: "smarter, needs a fast machine" },
];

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
    const params = {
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
      const meant = l.kind === "decide" && out && out.name ? out.name : null;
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
    const { prompt, options, system } = req;
    const names = options.map((o) => o.name);
    // The model only writes as many tokens as it takes to tell the options apart: "drink"
    // is one token, "go-roots-north" stops after "go-roots-n" when that is the only option
    // starting so. The prompt still shows the full names.
    const { short, maxTokens } = await this.shortNames(names);
    const grammar = `root ::= ${short.map((n) => JSON.stringify(n)).join(" | ")}`;
    if (req.live) { req.live.options = names; req.live.short = short; }
    const res = await this.chat({
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
      max_tokens: maxTokens,
      temperature: CONFIG.llmTemperature,
      grammar,
      logprobs: true,
      top_logprobs: 20,
      cache_prompt: true,
    }, req.live, short);
    const choice = res.choices[0];
    const content = choice.message.content || "";
    const steps = choice.logprobs && choice.logprobs.content ? choice.logprobs.content : [];
    const first = content.trim();
    const i = short.indexOf(first);
    const name = i >= 0 ? names[i] : null;
    const p = nameProbs(short, steps, i >= 0 ? first : null);
    return {
      name: name || names[names.length - 1],
      probs: Object.fromEntries(names.map((n, k) => [n, p[short[k]]])),
      raw: content,
      tokens: res.usage ? res.usage.prompt_tokens : null,
      outTokens: res.usage ? res.usage.completion_tokens : null,
      invalidRaw: !name,
    };
  }

  // Each name cut to the fewest whole tokens that no other name on the menu starts with.
  async shortNames(full) {
    this.toks = this.toks || new Map();
    this.pieces = this.pieces || new Map();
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
