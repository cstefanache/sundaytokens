// The text a sim's decision is made from. The stub decider ignores it; the model reads
// exactly this. The inspector shows it for every decision.

import { CONFIG } from "./config.js";
import { itemName } from "./data.js";
import { needWords, traitWords, ageWords } from "./sim.js";
import { dirName } from "./world.js";
import { patchLabel } from "./actions.js";
import { bandOf, bandMembers, relWords, sameBand, ownsClaim, claimWho } from "./social.js";
import { BUILDINGS } from "./data.js";
import { campsOf, campAt, campLabel, buildingsIn, missing, missingWords, storeOf, pactBetween, friendlyTo, allied } from "./camps.js";

export const SYSTEM = `You control one castaway on a small island. Each turn you pick actions one at a time from a menu until your action points run out.
Rules of thumb:
- Urgent needs (critical thirst or hunger) come before the life goal.
- If you are desperately thirsty and fresh water is here, drink first.
- If you are starving and food is here, eat first.
- Seawater quenches thirst but hurts your health.
- At night, sleep, ideally in a shelter or by a fire.
- Places you only remember may have changed since you saw them.
- Other castaways remember how you treat them. Friends share, help and defend each other.
- A camp makes the land around it yours. Building it up and filling its store keeps the whole band alive.
- Act like your character: your traits, your life goal and your feelings about people matter.
Answer with the name of one option, exactly as written before the colon. If that option lists "then:" choices, add " then " and one of them: what you will do right after it.`;

export function clock(engine, tick) {
  const h = engine.hourAt(tick);
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// Who I am, how I am, what I remember and who is around: shared by every prompt.
function describe(sim, engine, ctx) {
  const world = engine.world;
  const w = needWords(ctx.needs);
  const night = engine.isNightAt(ctx.tickAt);
  const lines = [];

  lines.push(`I am ${sim.name}. ${sim.backstory} I am ${traitWords(sim)}. My life goal: ${sim.goal.text}.`);
  const band = bandOf(engine, sim);
  if (band) {
    const others = bandMembers(engine, band).filter((s) => s !== sim).map((s) => s.name);
    lines.push(`I belong to ${band.name}${others.length ? ` with ${others.join(", ")}` : ""}.${band.leader === sim.id ? " I lead it." : ""}`);
    const pacts = engine.bands.filter((b) => pactBetween(engine, band.id, b.id)).map((b) => b.name);
    if (pacts.length) lines.push(`We have a pact with ${pacts.join(" and ")}: we share land and stand together.`);
  }
  lines.push(...campLines(sim, engine, ctx));
  lines.push("");
  lines.push(`Now: day ${engine.dayAt(ctx.tickAt)}, ${clock(engine, ctx.tickAt)} (${night ? "night" : "day"}).`);
  lines.push(`I am ${w.thirst}, ${w.hunger}, ${w.energy}, ${w.health}, ${w.warmth}, ${w.social}, ${w.purpose}.`);
  const n = ctx.needs, urgent = [];
  if (n.thirst >= 80) urgent.push("I am dying of thirst and must drink");
  if (n.hunger >= 80) urgent.push("I am starving and must eat");
  if (n.health < 30) urgent.push("I am badly hurt");
  if (n.energy < 15) urgent.push("I am exhausted and must rest");
  if (urgent.length) lines.push(`Urgent: ${urgent.join("; ")}.`);
  const inv = Object.entries(ctx.inv).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${itemName(k, sim)}`);
  lines.push(`Carrying: ${inv.length ? inv.join(", ") : "nothing"}.`);
  if (!ctx.reply) lines.push(`Points left this turn: ${ctx.left} of ${ctx.budget}.`);

  // What stayed with me after sleeping, and what just happened.
  const m = sim.mem;
  if (m.lessons.length) {
    lines.push("");
    lines.push("What I have learned:");
    for (const l of m.lessons) lines.push(`- ${l.text}`);
  }
  if (m.diary.length) lines.push(`Last night I wrote: "${m.diary[m.diary.length - 1].text}"`);
  if (sim.whisper) lines.push(`A voice in my head told me: "${sim.whisper.text}"`);
  const recent = sim.log.filter((l) => l.imp >= 0.7 && engine.tick - l.tick < CONFIG.dayTicks / 4 && !l.whisper).slice(-3);
  if (recent.length) lines.push(`Just happened: ${recent.map((l) => l.text).join("; ")}.`);

  const mem = [...sim.places.values()]
    .map((pm) => ({ m: pm, p: world.patches[pm.id] }))
    .sort((a, b) => Math.hypot(a.p.ax - ctx.x, a.p.ay - ctx.y) - Math.hypot(b.p.ax - ctx.x, b.p.ay - ctx.y))
    .slice(0, CONFIG.promptPlaces);
  lines.push("");
  lines.push("I remember:");
  if (!mem.length) lines.push("- nothing yet, this place is new to me");
  for (const { m: pm, p } of mem) {
    const d = Math.round(Math.hypot(p.ax - ctx.x, p.ay - ctx.y));
    const told = pm.toldBy != null ? `, ${engine.sims.find((o) => o.id === pm.toldBy)?.name || "someone"} told me` : "";
    const age = engine.tick - pm.seen, amt = Math.floor(pm.amount);
    const left = p.kind === "water" ? "" : amt <= 0 ? ", empty" : `, ${amt} left`;
    const seen = age < 6 ? "" : `, seen ${ageWords(age)}`;
    const claim = p.claim ? (ownsClaim(sim, p) ? (sim.band != null ? ", ours" : ", mine") : `, on ${claimWho(engine, p)}'s land${friendlyTo(engine, sim, p.claim) ? " (allies)" : ""}`) : "";
    lines.push(`- ${patchLabel(p, sim)} ${d} px ${dirName(p.ax - ctx.x, p.ay - ctx.y)}${left}${claim}${seen}${told}`);
  }

  const near = engine.sims.filter((o) => o !== sim && o.alive && Math.hypot(o.x - sim.x, o.y - sim.y) <= CONFIG.viewRadius);
  lines.push("");
  lines.push("Nearby:");
  if (!near.length) lines.push("- no one");
  for (const o of near) {
    const inCamp = campAt(engine, o.x, o.y);
    const mate = sameBand(sim, o) ? ", in my band" : allied(engine, sim, o) ? ", our ally" : inCamp && ownsClaimCamp(sim, inCamp) ? ", inside our camp" : "";
    const op = m.opinions.get(o.name);
    lines.push(`- ${o.name}, ${Math.round(Math.hypot(o.x - sim.x, o.y - sim.y))} px ${dirName(o.x - sim.x, o.y - sim.y)}, ${o.status}; ${relWords(sim, o)}${mate}${op ? `. I think: ${op.text}` : ""}`);
  }
  return lines;
}

const ownsClaimCamp = (sim, c) => (c.band != null ? sim.band === c.band : c.sim === sim.id);

// My camp: where it is, what stands there, what the store holds, what is being built.
function campLines(sim, engine, ctx) {
  const out = [];
  for (const camp of campsOf(engine, sim)) {
    const d = Math.round(Math.hypot(camp.x - ctx.x, camp.y - ctx.y));
    const where = d <= camp.r ? "here, I am on its land" : `${d} px ${dirName(camp.x - ctx.x, camp.y - ctx.y)}`;
    const all = buildingsIn(engine, camp);
    const done = all.filter((b) => b.done).map((b) => BUILDINGS[b.kind].label);
    const site = all.find((b) => !b.done && !b.ruined);
    const store = storeOf(engine, camp);
    const items = store ? Object.entries(store.items).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`) : [];
    let line = `${campLabel(engine, camp, sim).replace(/^./, (c) => c.toUpperCase())}, ${where}:`;
    line += done.length ? ` it has a ${done.join(", a ")}` : " nothing built yet";
    if (store) line += `; the store holds ${items.length ? items.join(", ") : "nothing"}`;
    if (site) {
      const m = missing(site);
      line += Object.keys(m).length ? `; the ${BUILDINGS[site.kind].label} being built needs ${missingWords(m)}` : `; the ${BUILDINGS[site.kind].label} being built needs ${Math.ceil(BUILDINGS[site.kind].work - site.work)} more work`;
    }
    out.push(line + ".");
  }
  return out;
}

function optionLines(menu) {
  return menu.map((o) => `- ${o.name}: ${o.label}${o.cost ? ` (${o.cost} pts)` : ""}${o.next && o.next.length ? `; then: ${o.next.map((n) => n.name).join(", ")}` : ""}`);
}

export function buildPrompt(sim, engine, ctx, menu) {
  const lines = describe(sim, engine, ctx);
  lines.push("");
  lines.push(`This turn so far: ${ctx.steps.length ? ctx.steps.join(" → ") : "nothing yet"}.`);
  lines.push("");
  lines.push("Options:");
  lines.push(...optionLines(menu));
  return lines.join("\n");
}

// Someone made me an offer; I answer from a small menu.
export function buildReplyPrompt(sim, engine, ctx, offerText, menu) {
  const lines = describe(sim, engine, { ...ctx, reply: true });
  lines.push("");
  lines.push(offerText);
  lines.push("");
  lines.push("Options:");
  lines.push(...optionLines(menu));
  return lines.join("\n");
}
