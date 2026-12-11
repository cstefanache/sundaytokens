// Deciders turn a request { prompt, options } into { name, probs, ms }, and a text
// request { messages, maxTokens, fallback } into a string (speech, diaries, Ask).
// The stub stands in for the LLM: it samples from a softmax over the need-based scores,
// with the same queue, parallelism and latency shape the real model will have.

import { CONFIG } from "./config.js";

export class StubDecider {
  constructor() {
    this.name = "stub";
    this.label = "Stub (picks by need, no LLM)";
    this.parallel = CONFIG.parallel;
    this.busy = 0;
    this.queue = [];
    this.active = new Map();   // simId -> jobs in flight
    this.done = 0;
    this.totalMs = 0;
  }

  get pending() { return this.queue.length + this.busy; }

  decide(req, priority = false) {
    return new Promise((resolve) => {
      const job = { req, resolve, t0: performance.now() };
      if (priority) this.queue.unshift(job);
      else this.queue.push(job);
      this.pump();
    });
  }

  text(req, priority = false) {
    return this.decide({ ...req, isText: true }, priority);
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
      const [lo, hi] = CONFIG.stubLatencyMs;
      setTimeout(() => {
        this.release(job);
        if (job.req.isText) {
          this.busy--;
          job.resolve(job.req.fallback);
          this.pump();
          return;
        }
        const out = this.pick(job.req);
        out.ms = Math.round(performance.now() - job.t0);
        this.busy--;
        this.done++;
        this.totalMs += out.ms;
        job.resolve(out);
        this.pump();
      }, lo + Math.random() * (hi - lo));
    }
  }

  pick({ options }) {
    const temp = 0.45 * CONFIG.llmTemperature / 0.4;   // follows the island's "decisions" setting
    const max = Math.max(...options.map((o) => o.score));
    const ex = options.map((o) => Math.exp((o.score - max) / temp));
    const sum = ex.reduce((a, b) => a + b, 0);
    const probs = {};
    options.forEach((o, i) => { probs[o.name] = ex[i] / sum; });
    let r = Math.random(), name = options[options.length - 1].name;
    for (const o of options) {
      r -= probs[o.name];
      if (r <= 0) { name = o.name; break; }
    }
    return { name, probs };
  }
}
