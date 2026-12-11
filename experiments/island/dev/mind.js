// The free-text side of a castaway's mind: spoken lines, the nightly memory
// consolidation (diary, lessons, opinions), whispers, and the Ask chat.
//
// Each goes through the decider's text queue. The stub decider answers with the
// fallback text built here, so every feature also works without a model.

import { CONFIG, D } from "./config.js";
import { itemName, TRAIT_WORDS } from "./data.js";
import { addLog, traitWords, needWords, clock } from "./sim.js";
import { rel, relWords, bandOf, bandMembers, leaveBand, homeFor } from "./social.js";
import { fadeFacts, nightFacts, applyNightMove, parseNightMove, fallbackNightMove, factWords } from "./facts.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function cleanLine(s, maxWords = 20) {
  let t = String(s || "").split("\n").map((x) => x.trim()).find((x) => x) || "";
  t = t.replace(/^[A-Z][a-z]+:\s*/, "").replace(/^["'“”‘’\s]+|["'“”‘’\s]+$/g, "").replace(/\*+/g, "");
  const words = t.split(/\s+/);
  if (words.length > maxWords) t = words.slice(0, maxWords).join(" ") + "…";
  return t;
}

function textBusy(engine) {
  const d = engine.decider;
  if (!d) return true;
  return d.textBusy ? d.textBusy() : d.pending > d.parallel * 2;
}

// --- spoken lines --------------------------------------------------------------------
// The model gets the scene in the second person ("You are starving. Mara is a friend.")
// and a tone, never the castaway's own name or trait list: small models tend to copy
// whatever they are shown about the speaker into the line ("Teo, quick on my feet").
// The examples are given as earlier turns of the chat, in exactly the same format.
const SPEECH_RULES = `You write one line of dialogue for a castaway on a desert island, spoken out loud to another castaway right now.
- At most 15 words of plain, everyday speech, like a tired, real person.
- Talk about what you are doing, what you need or what you want from them.
- Call them by their name or "you". Never say your own name, never describe yourself or your character.
- Reply with the spoken line only: no quotes, no labels, no narration.`;

const SPEECH_EXAMPLES = [
  ["Scene: You are thirsty. Ambrose is a friend. You are telling Ambrose about the spring.\nTone: warm", "Ambrose, there's fresh water up at the spring. Go before dark."],
  ["Scene: Thessaly is someone you like. You are giving Thessaly 2 berries.\nTone: shy", "I picked too many berries. Here, Thessaly, take some."],
  ["Scene: You are starving. Quill is a stranger. You are offering Quill 2 wood for 1 fish.\nTone: blunt", "I need food, Quill. Two logs for one fish. Deal?"],
  ["Scene: Barnaby is your enemy you don't trust. You are attacking Barnaby.\nTone: hot-headed", "You stole from me, Barnaby. Never again!"],
  ["Scene: Lucan is someone you barely know. You are chatting with Lucan.\nTone: plain", "Still alive, Lucan? Found anything to eat around here?"],
];
const EXAMPLE_NAMES = /\b(Ambrose|Thessaly|Quill|Barnaby|Lucan)\b/g;

// One or two words for how a castaway talks, from its strongest traits.
function tone(sim) {
  const t = sim.traits, out = [];
  if (t.temper >= 7) out.push("hot-headed");
  else if (t.temper <= 3) out.push("calm");
  if (t.sociability >= 7) out.push("chatty");
  else if (t.sociability <= 3) out.push("curt");
  if (t.courage <= 3) out.push("nervous");
  if (t.generosity >= 7) out.push("kind");
  else if (t.generosity <= 3) out.push("guarded");
  return out.slice(0, 2).join(", ") || "plain";
}

function needLine(sim) {
  const n = sim.needs, out = [];
  if (n.thirst >= 80) out.push("You are desperately thirsty.");
  else if (n.thirst >= 60) out.push("You are thirsty.");
  if (n.hunger >= 80) out.push("You are starving.");
  else if (n.hunger >= 60) out.push("You are hungry.");
  if (n.health < 30) out.push("You are badly hurt.");
  return out.join(" ");
}

const CANNED = {
  talk: ["Hey {t}. How are you holding up?", "{t}! There's a {place} that way, worth a look.", "Hard day, {t}. Have you found water?", "Seen anything to eat, {t}?"],
  hungry: ["{t}, got any food to spare? I'm starving.", "Have you eaten today, {t}? I haven't."],
  thirsty: ["{t}, where's fresh water? I'm parched.", "Any water near here, {t}? My throat's dry."],
  lie: ["The {place}? Full of food, {t}. Go see.", "Trust me, {t}, the {place} is loaded."],
  gift: ["Here, {t}. Have some {item}.", "Some {item} for you, {t}. No strings."],
  trade: ["{t}, a fair swap: my {item} for yours?", "Let's trade, {t}."],
  ally: ["Stick with me, {t}. We'll last longer together.", "{t}, join us. Safer in numbers."],
  pact: ["Our bands should stand together, {t}.", "Share the land with us, {t}, and we'll have your back."],
  attack: ["Get away from me, {t}!", "You had this coming, {t}!"],
  accept: ["Deal, {t}.", "All right, {t}. I'm in."],
  refuse: ["No thanks, {t}.", "Not a chance, {t}."],
  help: ["Let me give you a hand, {t}.", "Two pairs of hands are better, {t}."],
  driveoff: ["This {place} is ours, {t}. Move along.", "Off our {place}, {t}. Now.", "Find your own food, {t}."],
  askfor: ["{t}, could you spare some {item}?", "Any {item} to spare, {t}? I'd owe you."],
  demand: ["{t}, give me back my {item}. I know it was you.", "That's my {item}, {t}. Hand it over."],
  helpme: ["{t}, give me a hand with the building?", "Help me finish this, {t}. It's for all of us."],
};

// Throws out lines that talk about the speaker instead of to the other person, or that
// copy the prompt back. Returns the cleaned line or null.
function checkLine(text, sim, target, scene) {
  if (!text) return null;
  text = text.replace(EXAMPLE_NAMES, target.name).replace(/^(Line|Reply|Answer|Scene|Tone)\s*:\s*/i, "");
  const low = text.toLowerCase();
  if (new RegExp(`\\b${sim.name}\\b`, "i").test(text)) return null;
  if (/\b(scene|tone)\s*:|^you are\b/i.test(text)) return null;
  if (Object.values(TRAIT_WORDS).flat().filter((w) => low.includes(w)).length >= 2) return null;
  // five words in a row taken from the scene: it is echoing, not speaking
  const words = scene.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);
  for (let k = 0; k + 5 <= words.length; k++) if (low.includes(words.slice(k, k + 5).join(" "))) return null;
  return text;
}

export function speak(engine, sim, target, kind, act, vars = {}) {
  if (!CONFIG.speech || !sim.alive) return;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const n = sim.needs;
  const pool = kind === "talk" && n.thirst >= 80 ? CANNED.thirsty : kind === "talk" && n.hunger >= 80 ? CANNED.hungry : CANNED[kind] || CANNED.talk;
  const fallback = pick(pool)
    .replace("{t}", target.name).replace("{place}", vars.place || "spot").replace("{item}", vars.item || "things");
  const rel = relWords(sim, target).replace(/\bmy enemy\b/, "your enemy").replace(/\bI (don't )?trust\b/, (m, no) => `you ${no || ""}trust`);
  const doing = act.replace(/\bme\b/g, "you").replace(/\bmy\b/g, "your").replace(/\bour\b/g, "your");
  const scene = `${needLine(sim)} ${target.name} is ${rel}. You are ${doing}.`.trim();
  const messages = [{ role: "system", content: SPEECH_RULES }];
  for (const [u, a] of SPEECH_EXAMPLES) messages.push({ role: "user", content: u }, { role: "assistant", content: a });
  messages.push({ role: "user", content: `Scene: ${scene}\nTone: ${tone(sim)}` });
  const deliver = (text) => {
    text = checkLine(cleanLine(text, 18), sim, target, scene) || fallback;
    text = text[0].toUpperCase() + text.slice(1);
    if (!sim.alive) return;
    sim.speech = { text, tick: engine.tick, to: target.id };
    sim.said.push({ tick: engine.tick, to: target.name, text });
    if (sim.said.length > CONFIG.historyCap) sim.said.shift();
    addLog(sim, engine.tick, `said to ${target.name}: "${text}"`, 0.3);
    if (target.alive) addLog(target, engine.tick, `${sim.name} said: "${text}"`, 0.35);
  };
  if (!CONFIG.speechModel || (textBusy(engine) && !CONFIG.speechAlways) || !engine.decider.text) { deliver(fallback); return; }
  engine.decider.text({ simId: sim.id, what: `speaking to ${target.name}`, messages, maxTokens: CONFIG.speechTokens, fallback }).then(deliver);
}

// --- whispers --------------------------------------------------------------------------
export function whisper(engine, sim, text) {
  text = String(text).trim().slice(0, 200);
  if (!text || !sim.alive) return;
  sim.whisper = { text, tick: engine.tick };
  addLog(sim, engine.tick, `a voice told me: "${text}"`, 0.85, { whisper: true });
  engine.emit("whisper", `You whispered to ${sim.name}`, sim);
}

// --- nightly consolidation -----------------------------------------------------------
export function sleepQuality(engine, sim) {
  const n = sim.needs;
  const home = homeFor(engine, sim);
  const atHome = home && Math.hypot(home.x - sim.x, home.y - sim.y) < D(8);
  const fire = engine.world.fires.some((f) => Math.hypot(f.x - sim.x, f.y - sim.y) < D(12));
  let q = 0.35 * (n.warmth / 100) + 0.3 * ((100 - n.hunger) / 100) + 0.15 * ((100 - n.thirst) / 100) + (atHome ? 0.25 : 0.05) + (fire ? 0.1 : 0);
  return clamp(q, 0, 1);
}

const LESSONS = [
  [/seawater/, "Seawater makes me sick. Find fresh water."],
  [/toadstools/, "Some mushrooms are poison. Be careful what I eat."],
  [/fell while climbing/, "The cliffs are dangerous."],
  [/picked clean/, "Places change. Food runs out."],
  [/attacked me/, "Not everyone here is a friend."],
  [/stealing|went missing/, "Keep an eye on my things."],
  [/made a spear/, "A spear lets me fish."],
];

export function consolidate(engine, sim) {
  const t = engine.tick, rng = engine.rng;
  const day = engine.dayAt(t);
  const since = sim.lastConsolidated ?? -Infinity;
  const today = sim.log.filter((l) => l.tick > since && !/^said to /.test(l.text));
  const q = sleepQuality(engine, sim);
  sim.lastConsolidated = t;
  sim.lastSleep = { tick: t, q };
  // Facts the day didn't touch fade; the ones still on my mind can be held or let go below.
  fadeFacts(engine, sim, since);
  const onMind = nightFacts(engine, sim);
  const moveFb = fallbackNightMove(engine, sim);

  // Better sleep keeps more of the day.
  const keepN = 3 + Math.round(5 * q);
  const top = today.slice().sort((a, b) => b.imp - a.imp).slice(0, keepN).sort((a, b) => a.tick - b.tick);

  // Poor sleep blurs memory: a dull, cold, hungry sim may forget a place.
  const forgetP = (1 - q) * (sim.traits.wits <= 3 ? 0.6 : 0.2);
  if (sim.places.size > 3 && rng.chance(forgetP)) {
    const ids = [...sim.places.keys()].filter((id) => engine.world.patches[id].kind !== "water");
    if (ids.length) {
      const id = rng.pick(ids);
      sim.places.delete(id);
      addLog(sim, t, `forgot where the ${engine.world.patches[id].label} was`, 0.4);
    }
  }

  // A whisper sticks or fades overnight; gullible and well-rested minds keep it.
  let whisperKept = null;
  if (sim.whisper) {
    const p = clamp(0.25 + (10 - sim.traits.wits) * 0.06 + 0.25 * q, 0.1, 0.95);
    if (rng.chance(p)) {
      whisperKept = sim.whisper.text;
      sim.mem.lessons.unshift({ day, text: `A voice told me: ${whisperKept}`, whisper: true });
      sim.mem.lessons = sim.mem.lessons.slice(0, CONFIG.lessonsKept);
      addLog(sim, t, "the voice's words stayed with me", 0.5);
    } else {
      addLog(sim, t, "forgot what the voice said", 0.3);
    }
    sim.whisper = null;
  }

  // Bands: walk away from a leader I've come to hate.
  const band = bandOf(engine, sim);
  if (band && band.leader !== sim.id) {
    const leader = engine.sims.find((s) => s.id === band.leader);
    if (leader && rel(sim, leader).aff < -30) leaveBand(engine, sim, `fell out with ${leader.name}`);
  }

  // People who mattered today.
  const people = engine.sims
    .filter((o) => o !== sim && sim.rel.has(o.id) && today.some((l) => l.text.includes(o.name)))
    .slice(0, 4);

  // Code fallback for diary, lesson and opinions.
  const diaryFb = top.length
    ? `${top.slice(-3).map((l) => l.text.replace(/^I /, "")).join("; ")}.`
    : "A quiet day.";
  let lessonFb = null;
  for (const l of top) for (const [re, lesson] of LESSONS) if (!lessonFb && re.test(l.text)) lessonFb = lesson;
  const opinionsFb = people.filter((o) => Math.abs(rel(sim, o).aff) >= 20)
    .map((o) => [o.name, rel(sim, o).aff > 0 ? `${o.name} has been good to me.` : `I don't like ${o.name}.`]);
  const fallbackText = [`DIARY: ${diaryFb}`, lessonFb ? `LESSON: ${lessonFb}` : "", ...opinionsFb.map(([nm, s]) => `OPINION ${nm}: ${s}`), moveFb ? `${moveFb.verb} ${moveFb.name}` : ""].filter(Boolean).join("\n");

  const lines = [
    `I am ${sim.name}, ${traitWords(sim)}. My life goal: ${sim.goal.text}.`,
    `Day ${day} is over. What I remember of it:`,
    ...(top.length ? top.map((l) => `- ${l.text}`) : ["- nothing much"]),
  ];
  if (whisperKept) lines.push(`- a voice in my head told me: "${whisperKept}"`);
  if (people.length) lines.push(`People today: ${people.map((o) => `${o.name} (${relWords(sim, o)})`).join(", ")}.`);
  if (onMind.length) lines.push(`On my mind: ${onMind.map((f) => factWords(engine, sim, f)).join("; ")}.`);
  lines.push("", "Write my notes for tonight.");
  const messages = [
    { role: "system", content: "You write a castaway's private notes before sleep, in first person. Write exactly one line starting with DIARY: (what happened and how I feel). Then at most one line starting with LESSON: (something to remember for survival). Then at most two lines like OPINION Name: (what I think of a person named above). Each line under 20 words." +
      (onMind.length ? " Last, if someone is on my mind, you may add one line: HOLD Name (I won't let it go) or FORGIVE Name (I let it go)." : "") },
    { role: "user", content: lines.join("\n") },
  ];

  const apply = (text) => {
    const parsed = parseNotes(text || "");
    if (!parsed.diary) {
      const fb = parseNotes(fallbackText);
      parsed.diary = fb.diary;
      if (!parsed.lesson) parsed.lesson = fb.lesson;
      if (!parsed.opinions.length) parsed.opinions = fb.opinions;
    }
    const m = sim.mem;
    m.diary.push({ day, text: parsed.diary, q });
    if (m.diary.length > CONFIG.diaryKept) m.diary.shift();
    if (parsed.lesson && !m.lessons.some((l) => l.text === parsed.lesson)) {
      m.lessons.unshift({ day, text: parsed.lesson });
      m.lessons = m.lessons.slice(0, CONFIG.lessonsKept);
    }
    for (const [name, op] of parsed.opinions) {
      if (!engine.sims.some((o) => o.name === name && o !== sim)) continue;
      m.opinions.delete(name);
      m.opinions.set(name, { day, text: op });
      while (m.opinions.size > CONFIG.opinionsKept) m.opinions.delete(m.opinions.keys().next().value);
    }
    // The one move the night gets on facts: hold on to someone, or forgive them.
    const move = parseNightMove(text || fallbackText);
    const allowed = move && onMind.some((f) => engine.simById(f.who)?.name.toLowerCase() === move.name.toLowerCase());
    sim.lastNightMove = allowed ? applyNightMove(engine, sim, move) : null;
    addLog(sim, engine.tick, `slept and sorted my memories (sleep ${Math.round(q * 100)}%)`, 0.1);
  };
  if (!engine.decider.text) { apply(fallbackText); return; }
  engine.decider.text({ simId: sim.id, what: "writing the night's diary", messages, maxTokens: CONFIG.notesTokens, fallback: fallbackText }).then(apply);
}

export function parseNotes(text) {
  const out = { diary: null, lesson: null, opinions: [] };
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^[-*\s]+/, "").replace(/\*\*/g, "").trim();
    let m;
    if (!out.diary && (m = line.match(/^DIARY\s*:\s*(.+)/i))) out.diary = cleanLine(m[1], 30);
    else if (!out.lesson && (m = line.match(/^LESSON\s*:\s*(.+)/i))) out.lesson = cleanLine(m[1], 25);
    else if ((m = line.match(/^OPINION\s*(?:of|about)?\s*([A-Z][a-z]+)\s*:\s*(.+)/i)) && out.opinions.length < 2) {
      const name = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase();
      out.opinions.push([name, cleanLine(m[2], 25)]);
    }
  }
  return out;
}

// --- the Ask chat -----------------------------------------------------------------------
export function personaText(engine, sim) {
  const w = needWords(sim.needs);
  const inv = Object.entries(sim.inv).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${itemName(k, sim)}`);
  const band = bandOf(engine, sim);
  const lines = [
    `You are ${sim.name}, a castaway on a small island. ${sim.backstory} You are ${traitWords(sim)}. Your life goal: ${sim.goal.text}.`,
    `It is day ${engine.dayAt(engine.tick)}, ${clock(engine, engine.tick)}. You are ${w.thirst}, ${w.hunger}, ${w.energy}, ${w.health}, ${w.social}, ${w.purpose}.`,
    `You carry ${inv.length ? inv.join(", ") : "nothing"}. Right now you are ${sim.status}.`,
  ];
  if (band) {
    const others = bandMembers(engine, band).filter((s) => s !== sim).map((s) => s.name);
    lines.push(`You belong to ${band.name}${others.length ? ` with ${others.join(", ")}` : ""}.${band.leader === sim.id ? " You lead it." : ""}`);
  }
  const people = engine.sims.filter((o) => o !== sim && sim.rel.has(o.id)).slice(0, 6);
  if (people.length) lines.push(`People: ${people.map((o) => `${o.name} is ${relWords(sim, o)}${o.alive ? "" : " (dead)"}`).join("; ")}.`);
  const m = sim.mem;
  if (m.diary.length) lines.push(`Your diary: ${m.diary.slice(-3).map((d) => `day ${d.day}: ${d.text}`).join(" ")}`);
  if (m.lessons.length) lines.push(`Lessons: ${m.lessons.map((l) => l.text).join(" ")}`);
  if (m.opinions.size) lines.push(`Opinions: ${[...m.opinions.values()].map((o) => o.text).join(" ")}`);
  const recent = sim.log.slice(-10).map((l) => l.text).join("; ");
  if (recent) lines.push(`Recently: ${recent}.`);
  if (sim.whisper) lines.push(`A voice in your head said: "${sim.whisper.text}".`);
  lines.push("Stay in character. Answer in one to three short sentences, in first person, using only what you know above. If you don't know, say so.");
  return lines.join("\n");
}

export function ask(engine, sim, question) {
  question = String(question).trim().slice(0, 300);
  if (!question) return Promise.resolve(null);
  sim.chat.push({ who: "you", text: question, tick: engine.tick });
  const history = sim.chat.slice(-7, -1).map((c) => ({ role: c.who === "you" ? "user" : "assistant", content: c.text }));
  const messages = [{ role: "system", content: personaText(engine, sim) }, ...history, { role: "user", content: question }];
  const last = sim.log.filter((l) => !/^said to /.test(l.text)).slice(-1)[0];
  const w = needWords(sim.needs);
  const fallback = sim.alive
    ? `Right now I'm ${sim.status}. I'm ${w.thirst} and ${w.hunger}.${last ? ` Last thing that happened: ${last.text}.` : ""}`
    : "…";
  const pending = { who: sim.name, text: null, tick: engine.tick, pending: true };
  sim.chat.push(pending);
  const done = (text) => {
    pending.text = (String(text || "").trim() || fallback).slice(0, 600);
    pending.pending = false;
    addLog(sim, engine.tick, `a voice asked me: "${question}"`, 0.2);
    return pending;
  };
  if (!sim.alive) return Promise.resolve(done("…"));
  if (!engine.decider || !engine.decider.text) return Promise.resolve(done(fallback));
  return engine.decider.text({ simId: sim.id, what: "answering your question", messages, maxTokens: CONFIG.askTokens, fallback }, true).then(done);
}

// --- the island's chronicle ------------------------------------------------------------
// At each dawn the model writes the story of the day that just ended, from the day's
// events, a few things people said and the diaries written that night. The chapters are
// kept for good (not pruned with the rest of the history) so the whole story can be read.

const STORY_RULES = `You are the chronicler of a small island where castaways try to survive. Write the story of one day as a short chapter in past tense and plain words: two short paragraphs, or one if little happened. Use only what the notes say: never invent trades, objects, deaths, fights, alliances or discoveries. Call castaways by name or "they", never "he" or "she". No title, no headings, no lists.`;

const STORY_ORDER = ["death", "fight", "claim", "theft", "lie", "band", "camp", "build", "castaway", "discovery", "craft", "mishap", "trade", "whisper", "social"];

export function chronicle(engine, day) {
  const from = (day - 1) * CONFIG.dayTicks, to = day * CONFIG.dayTicks;
  const inDay = (t) => t >= from && t < to;
  let events = engine.events.filter((e) => inDay(e.tick));
  if (events.length > 30) {
    const rank = (e) => { const i = STORY_ORDER.indexOf(e.type); return i < 0 ? STORY_ORDER.length : i; };
    const keep = new Set(events.slice().sort((a, b) => rank(a) - rank(b)).slice(0, 30));
    events = events.filter((e) => keep.has(e));
  }
  const cast = engine.sims.filter((s) => s.arrived < to && (s.alive || (s.diedAt != null && s.diedAt >= from)));
  const said = [];
  for (const s of cast) {
    const line = s.said.filter((x) => inDay(x.tick)).pop();
    if (line) said.push(`${s.name} to ${line.to}: "${line.text}"`);
  }
  // What each castaway did that mattered, from their own day log.
  const deeds = [];
  for (const s of cast) {
    const seen = new Set();
    const mine = s.log.filter((l) => inDay(l.tick) && !/^(plan interrupted|slept and sorted)|said(:| to )/.test(l.text))
      .map((l) => l.text).filter((t) => !seen.has(t) && seen.add(t)).slice(-6);
    if (mine.length) deeds.push(`${s.name}: ${mine.join("; ")}`);
  }
  const diaries = cast.map((s) => [s, s.mem.diary.find((d) => d.day === day)]).filter(([, d]) => d)
    .map(([s, d]) => `${s.name}: ${d.text}`);

  const lines = [
    `Day ${day} on the island.`,
    `Castaways: ${cast.map((s) => `${s.name} (${s.alive ? s.goal.text : `died of ${s.diedOf}`})`).join("; ") || "none"}.`,
    "",
    "What happened, in order:",
    ...(events.length ? events.map((e) => `- ${clock(engine, e.tick)} ${e.text}`) : ["- nothing that the whole island noticed"]),
  ];
  if (deeds.length) lines.push("", "What each of them did:", ...deeds.map((s) => `- ${s}`));
  if (said.length) lines.push("", "Things they said:", ...said.slice(0, 6).map((s) => `- ${s}`));
  if (diaries.length) lines.push("", "What they wrote in their diaries that night:", ...diaries.slice(0, 6).map((s) => `- ${s}`));
  lines.push("", `Write the chapter for day ${day}.`);

  const fallback = events.length
    ? `Day ${day}. ${events.map((e) => e.text.replace(/\.$/, "")).join(". ")}.`
    : `Day ${day} passed quietly on the island.`;
  const chapter = { day, text: null, by: null, at: engine.tick };
  engine.story = engine.story.filter((c) => c.day !== day);
  engine.story.push(chapter);
  engine.story.sort((a, b) => a.day - b.day);
  const done = (text, by) => {
    chapter.text = text;
    chapter.by = by;
    chapter.req = null;
    if (engine.onStory) engine.onStory(chapter);
  };
  if (!engine.decider || !engine.decider.text) { done(fallback, "notes"); return chapter; }
  const req = { simId: null, what: `writing the story of day ${day}`, messages: [
    { role: "system", content: STORY_RULES },
    { role: "user", content: lines.join("\n") },
  ], maxTokens: CONFIG.storyTokens, fallback };
  chapter.req = req;   // the Live view of it, for streaming into the Story tab
  engine.decider.text(req).then((text) => {
    // The stub decider, a busy model or a failed call hand back the fallback itself.
    if (!text || text === fallback) { done(fallback, "notes"); return; }
    let clean = String(text).replace(/[*#_]+/g, "").replace(/^\s*(chapter|day)\s*\d+\s*[:.\-–]\s*/i, "").trim();
    // A chapter that ran out of tokens ends at its last full sentence.
    if (!/[.!?]["”’)]?$/.test(clean)) {
      const cut = Math.max(...[". ", "! ", "? ", ".\n", "!\n", "?\n"].map((m) => clean.lastIndexOf(m)));
      if (cut > clean.length / 3) clean = clean.slice(0, cut + 1).trim();
    }
    done(clean || fallback, clean ? "model" : "notes");
  });
  return chapter;
}
