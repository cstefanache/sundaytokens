// The reward test: re-fly the round's courses in the background with one weight moved up or
// down, for every weight, and measure the reward each move would earn. The courses are seeded
// and the physics has no noise, so the numbers are exact for that move alone.
// Five sizes per direction (3×, 2×, 1×, 40% and 10% of the step): near a good spot only small
// moves still help, and a network whose throttle is pinned low (falling at 50+ m/s) needs a
// big move to get out of it. With ±0.5 alone, a script that always took the best move stalled
// at an average of 72 over 12 starts; with ±1.5 added it reached 131.
// About half a second for 74 weights × 10 moves × 3 flights.

import { Flight, WORLD } from "./lander.js";

// The tests take a second or two, so they are generators: they yield after every re-flown
// move, with how far they are (0..1). now() runs one to the end; spread() lets the page draw
// in between. MessageChannel rather than setTimeout, which browsers slow down.
function now(it) { for (;;) { const r = it.next(); if (r.done) return r.value; } }

export async function spread(it, onProgress, slice = 10) {
  const ch = new MessageChannel();
  let wake;
  ch.port1.onmessage = () => wake();
  let t0 = performance.now();
  try {
    for (;;) {
      const r = it.next();
      if (r.done) return r.value;
      if (performance.now() - t0 < slice) continue;
      if (onProgress) onProgress(r.value);
      await new Promise((ok) => { wake = ok; ch.port2.postMessage(0); });
      t0 = performance.now();
    }
  } finally { ch.port1.close(); }
}

const MAX_STEPS = Math.ceil(WORLD.maxT / WORLD.dt) + 2;

// -> { avg, landed, scores: [score per course] }
export function flyAll(net, scenarios) {
  let total = 0, landed = 0;
  const scores = [];
  for (const sc of scenarios) {
    const f = new Flight(sc);
    for (let k = 0; k < MAX_STEPS && !f.result; k++) f.step(net);
    total += f.result.score;
    scores.push(f.result.score);
    if (f.result.outcome === "landed") landed++;
  }
  return { avg: total / scenarios.length, landed, scores };
}

export const testSizes = (step) =>
  [step * 3, step * 2, step, step * 0.4, step * 0.1].map((v) => Math.round(v * 100) / 100).filter((v) => v > 0);

// -> { step, sizes, base, landed, scores, n, moves: [{ name, ref, from, to, avg, gain, landed, scores }], pairs }
// moves sorted by gain; pairs: the best measured combinations of two of the top moves.
export const rewardTest = (...a) => now(rewardSteps(...a));
export function* rewardSteps(net, scenarios, step) {
  const sizes = testSizes(step);
  const probe = net.clone();
  const base = flyAll(probe, scenarios);
  const moves = [];
  const refs = probe.all();
  for (const [k, ref] of refs.entries()) {
    const from = probe.get(ref);
    for (const dir of [1, -1]) for (const size of sizes) {
      const to = probe.set(ref, from + dir * size);
      if (to !== from) {
        const r = flyAll(probe, scenarios);
        moves.push({ name: ref.name, ref, from, to, avg: r.avg, gain: r.avg - base.avg, landed: r.landed, scores: r.scores });
      }
      probe.set(ref, from);
      yield k / refs.length;
    }
  }
  moves.sort((a, b) => b.gain - a.gain);
  return { step, sizes, base: base.avg, landed: base.landed, scores: base.scores, n: scenarios.length, moves };
}

// Every pair of the given moves (on different weights), flown together. Moves measured alone
// rarely add up: in a test over 12 starts, 76% of pairs of the six best moves scored below
// the better of the two alone. -> [{ a, b, avg, gain, landed, scores }] (indexes into moves),
// only the pairs that beat both moves alone (or, with floor, that score above it), best first.
export const pairTest = (...a) => now(pairSteps(...a));
export function* pairSteps(net, scenarios, moves, base, floor) {
  const probe = net.clone();
  const out = [];
  for (let i = 0; i < moves.length; i++) for (let j = i + 1; j < moves.length; j++) {
    const A = moves[i], B = moves[j];
    if (A.name === B.name) continue;
    probe.set(A.ref, A.to); probe.set(B.ref, B.to);
    const r = flyAll(probe, scenarios);
    probe.set(A.ref, A.from); probe.set(B.ref, B.from);
    if (r.avg > (floor ?? Math.max(A.avg, B.avg)) + 0.05) out.push({ a: i, b: j, avg: r.avg, gain: r.avg - base, landed: r.landed, scores: r.scores });
    yield i / moves.length;
  }
  return out.sort((x, y) => y.avg - x.avg);
}

// Pairs among the n best moves of any size (two weights, flown together), kept when they raise
// the reward. Near a local best no single move helps, but a pair often does: at a network where
// Qwen 2B had been stuck for 13 rounds (best single move +0.0), 34 pairs of the 40 best moves
// raised the reward, the best by +11.6 with a 4th landing. Offered as picks next to the single
// moves, they took an LLM-like picker from 11 to 24 starts of 48 landing all five courses.
// About 780 re-flights of the round's courses. -> [{ name, edits, avg, gain, landed, scores }]
export const comboTest = (...a) => now(comboSteps(...a));
export function* comboSteps(net, scenarios, test, n = 40, keep = 5) {
  const cand = test.moves.slice(0, n);
  return (yield* pairSteps(net, scenarios, cand, test.base, -Infinity))
    .filter((p) => p.gain > 0.05)
    .slice(0, keep)
    .map((p) => {
      const A = cand[p.a], B = cand[p.b];
      return {
        name: `${A.name} + ${B.name}`, avg: p.avg, gain: p.gain, landed: p.landed, scores: p.scores,
        edits: [A, B].map((m) => ({ name: m.name, ref: m.ref, from: m.from, to: m.to })),
      };
    });
}

// What an answer would score before it is flown: all its lines together, and each line left
// out in turn, so every line gets its own credit. edits: [{ ref, name, from, to }].
// -> { avg, landed, scores, credit: [reward with all lines − reward without this line] }
export function testEdit(net, scenarios, edits) {
  const probe = net.clone();
  for (const e of edits) probe.set(e.ref, e.to);
  const all = flyAll(probe, scenarios);
  const credit = edits.map((e) => {
    if (edits.length === 1) return null;
    probe.set(e.ref, e.from);
    const r = flyAll(probe, scenarios);
    probe.set(e.ref, e.to);
    return all.avg - r.avg;
  });
  return { ...all, credit };
}
