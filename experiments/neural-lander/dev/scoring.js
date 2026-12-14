// The score, split into the dimensions the editor needs to tell whether an edit helped:
// a round can score the same while getting closer to the pad and falling faster, and a
// single number hides that. Each dimension has a direction (higher or lower is better),
// a tolerance below which a change counts as "the same", and, when it earns points, the
// part of the score it feeds.

import { WORLD, SCORE, MAX_SCORE, deg } from "./lander.js";

export const DIMS = [
  { id: "score", label: "score", better: "higher", tol: 1, get: (r) => r.score, show: (v) => `${v.toFixed(1)} of ${MAX_SCORE}` },
  { id: "landed", label: "landed on the pad", better: "higher", tol: 0.01, get: (r) => (r.outcome === "landed" ? 1 : 0), share: true },
  { id: "air", label: "time in the air", better: "higher", tol: 0.2, get: (r) => r.t, unit: "s", part: "air" },
  { id: "closest", label: "closest the feet came to the pad", better: "lower", tol: 2, get: (r) => r.closest, unit: "m", part: "near" },
  { id: "endDist", short: "end distance", label: "distance from the pad at the end", better: "lower", tol: 2, get: (r) => r.endDist, unit: "m" },
  { id: "speed", label: "speed at the end", better: "lower", tol: 0.5, get: (r) => r.speed, unit: "m/s", part: "speed", note: "points only on touchdown" },
  { id: "vy", short: "fall speed", label: "falling speed at the end", better: "lower", tol: 0.5, get: (r) => Math.max(0, -r.vy), unit: "m/s", safe: WORLD.safe.vy, sub: true },
  { id: "vx", short: "side speed", label: "sideways speed at the end", better: "lower", tol: 0.5, get: (r) => Math.abs(r.vx), unit: "m/s", safe: WORLD.safe.vx, sub: true },
  { id: "tilt", label: "tilt at the end", better: "lower", tol: 1, get: (r) => Math.abs(deg(r.ang)), unit: "°", part: "tilt", safe: deg(WORLD.safe.ang), note: "points only on touchdown" },
  { id: "fuel", label: "fuel left", better: "higher", tol: 0.03, get: (r) => r.fuel, part: "fuel", note: "points only on a landing", digits: 2 },
];

const PART_MAX = { air: SCORE.air, near: SCORE.near, speed: SCORE.speed, tilt: SCORE.tilt, landed: SCORE.landed, fuel: SCORE.fuel };

// Averages of every dimension and every part of the score over a round's results.
export function roundStats(results) {
  const n = results.length;
  const values = {}, parts = {};
  for (const d of DIMS) values[d.id] = round(results.reduce((a, r) => a + d.get(r), 0) / n, 2);
  for (const k in PART_MAX) parts[k] = round(results.reduce((a, r) => a + ((r.parts && r.parts[k]) || 0), 0) / n, 1);
  return { n, values, parts };
}

const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

export function verdict(d, before, after) {
  if (before == null || after == null) return null;
  const diff = after - before;
  if (Math.abs(diff) < d.tol) return "same";
  return (d.better === "higher") === diff > 0 ? "better" : "worse";
}

function val(d, v, n) {
  if (v == null) return "?";
  if (d.share) return `${Math.round(v * n)} of ${n}`;
  if (d.show) return d.show(v);
  return `${v.toFixed(d.digits ?? (d.unit === "m" || d.unit === "°" ? 0 : 1))}${d.unit ? (d.unit === "°" ? "°" : ` ${d.unit}`) : ""}`;
}

// The scorecard the model reads: each dimension this round, against the round before (the
// weights before your last edit) and the best round so far.
export function scorecard(cur, prev, best, bestRound) {
  const lines = DIMS.map((d) => {
    const v = cur.values[d.id];
    let line = `${d.sub ? "  - " : "- "}${d.label} (${d.better} is better${d.safe != null ? `, safe under ${d.safe}${d.unit === "°" ? "°" : ""}` : ""}): ${val(d, v, cur.n)}`;
    if (d.part) line += `, ${cur.parts[d.part].toFixed(1)} of ${PART_MAX[d.part]} points${d.note ? ` (${d.note})` : ""}`;
    if (prev) {
      const w = verdict(d, prev.values[d.id], v);
      line += `. Last round ${val(d, prev.values[d.id], prev.n)}: ${w === "same" ? "about the same" : w.toUpperCase()}`;
    }
    if (best && best !== prev) line += `. Best round (${bestRound}): ${val(d, best.values[d.id], best.n)}`;
    return `${line}.`;
  });
  lines.push(`- landing bonus: ${cur.parts.landed.toFixed(1)} of ${SCORE.landed} points.`);
  if (prev) {
    const s = summary(prev, cur);
    lines.push(`Compared with last round: ${s || "nothing changed much"}.`);
  } else lines.push("There is no earlier round to compare with yet.");
  return lines.join("\n");
}

// "better: closest 60→55 m, time in the air 4.2→4.5 s; worse: speed at the end 65→70 m/s"
export function summary(before, after, short = false) {
  const better = [], worse = [];
  for (const d of DIMS) {
    if (d.id === "score") continue;
    const w = verdict(d, before.values[d.id], after.values[d.id]);
    if (w !== "better" && w !== "worse") continue;
    const txt = `${short ? d.short || d.id : d.label} ${val(d, before.values[d.id], before.n)}→${val(d, after.values[d.id], after.n)}`;
    (w === "better" ? better : worse).push(txt);
  }
  return [better.length ? `better: ${better.join(", ")}` : "", worse.length ? `worse: ${worse.join(", ")}` : ""].filter(Boolean).join("; ");
}

// For the Edits list: [{ id, text, w }] of the dimensions that moved.
export function changes(before, after) {
  const out = [];
  for (const d of DIMS) {
    if (d.id === "score" || d.sub) continue;
    const w = verdict(d, before.values[d.id], after.values[d.id]);
    if (w === "better" || w === "worse") out.push({ id: d.id, w, text: `${d.short || d.id} ${val(d, before.values[d.id], before.n)}→${val(d, after.values[d.id], after.n)}` });
  }
  return out;
}

// One row per flight, every dimension and the points it earned.
export function flightTable(results) {
  const head = "flight  outcome    air_s closest_m end_m speed  fall  side tilt  fuel | pts: air near speed tilt land fuel = score";
  const rows = results.map((r, k) => {
    const p = r.parts;
    return [
      `#${k + 1}`.padEnd(7), r.outcome.padEnd(9),
      r.t.toFixed(1).padStart(6), String(r.closest).padStart(9), String(r.endDist).padStart(5),
      r.speed.toFixed(1).padStart(5), Math.max(0, -r.vy).toFixed(1).padStart(5), Math.abs(r.vx).toFixed(1).padStart(5),
      `${Math.abs(deg(r.ang))}°`.padStart(4), r.fuel.toFixed(2).padStart(5),
      "|     ", p.air.toFixed(1).padStart(4), p.near.toFixed(1).padStart(4), p.speed.toFixed(1).padStart(5),
      p.tilt.toFixed(1).padStart(4), String(p.landed).padStart(4), p.fuel.toFixed(1).padStart(4), `= ${r.score}`,
    ].join(" ");
  });
  return [head, ...rows].join("\n");
}

// One line per flight saying what stood between it and a landing, against the safe limits:
// "#2 crashed on the pad at 11.2 s, score 107: only falling speed blocked a landing (11.2 m/s,
// limit 8); sideways 2.1 ok, tilt 4° ok". Averages over a round hide that one flight needs a
// slower fall and another a different heading, and a small model reads one line per flight
// better than a table.
// One line for the whole round: how many flights each safe limit stopped, in the order of the
// priorities (upright, fall, pad, side), so the model can see which step most flights fail.
export function blockers(results) {
  const n = results.length, count = (f) => results.filter(f).length;
  const touched = (r) => r.outcome !== "landed" && r.outcome !== "lost" && r.outcome !== "timeout";
  const parts = [
    [count((r) => touched(r) && Math.abs(r.ang) > WORLD.safe.ang), `tilted over ${deg(WORLD.safe.ang)}°`],
    [count((r) => touched(r) && -r.vy > WORLD.safe.vy), `falling faster than ${WORLD.safe.vy} m/s`],
    [count((r) => touched(r) && Math.abs(r.off) > WORLD.padW / 2), "off the pad"],
    [count((r) => touched(r) && Math.abs(r.vx) > WORLD.safe.vx), `sideways faster than ${WORLD.safe.vx} m/s`],
    [count((r) => r.outcome === "lost"), "flew off the screen"],
    [count((r) => r.outcome === "timeout"), "never touched down"],
  ].filter(([c]) => c > 0).map(([c, t]) => `${t} ${c}/${n}`);
  return parts.length ? parts.join(", ") : "nothing, every flight landed";
}

export function assessFlight(r, k) {
  const head = `#${k + 1} ${r.outcome}`;
  const end = `${r.t.toFixed(1)} s, score ${r.score}`;
  if (r.outcome === "landed") return `${head} at ${end}: a safe landing, fuel left ${r.fuel.toFixed(2)}.`;
  if (r.outcome === "lost" || r.outcome === "timeout") {
    const what = r.outcome === "lost" ? r.why : `hovered until the time ran out`;
    return `${head} at ${end}: ${what}; it came within ${r.closest} m of the pad and never touched down, so no touchdown points.`;
  }
  const onPad = Math.abs(r.off) <= WORLD.padW / 2;
  const fall = Math.max(0, -r.vy), side = Math.abs(r.vx), tilt = Math.abs(deg(r.ang)), safeTilt = deg(WORLD.safe.ang);
  const checks = [
    { bad: fall > WORLD.safe.vy, text: `falling speed ${fall.toFixed(1)} m/s (limit ${WORLD.safe.vy})`, ok: `falling ${fall.toFixed(1)} ok` },
    { bad: side > WORLD.safe.vx, text: `sideways speed ${side.toFixed(1)} m/s (limit ${WORLD.safe.vx})`, ok: `sideways ${side.toFixed(1)} ok` },
    { bad: Math.abs(r.ang) > WORLD.safe.ang, text: `tilt ${tilt}° (limit ${safeTilt}°)`, ok: `tilt ${tilt}° ok` },
    { bad: !onPad, text: `${Math.abs(r.off)} m ${r.off < 0 ? "left" : "right"} of the pad`, ok: "on the pad" },
  ];
  const bad = checks.filter((c) => c.bad), ok = checks.filter((c) => !c.bad);
  const where = onPad ? "on the pad" : `${Math.abs(r.off)} m ${r.off < 0 ? "left" : "right"} of the pad`;
  return `${head} ${where} at ${end}: ${bad.length === 1 ? "only " : ""}${bad.map((c) => c.text).join(", ")} blocked a landing${ok.length ? `; ${ok.map((c) => c.ok).join(", ")}` : ""}.`;
}
