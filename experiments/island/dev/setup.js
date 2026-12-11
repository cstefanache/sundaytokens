// Island settings, chosen on the start screen for a new island. Each one sets a few CONFIG
// numbers. The choice is kept with the island's save (a resumed island keeps its own) and
// as the default for the next new island.

import { CONFIG, applySize } from "./config.js";

const KEY = "island:setup";

// Each setting: a label, a hint, and choices; `set` applies a choice to CONFIG.
export const SETTINGS = [
  {
    id: "sims", label: "Castaways", hint: "how many wash ashore at the start",
    choices: [
      { v: 4, label: "4" }, { v: 8, label: "8" }, { v: 12, label: "12" }, { v: 16, label: "16", note: "slow with a model" },
    ],
    def: 8,
    set: (v) => { CONFIG.startSims = v; },
  },
  {
    id: "size", label: "Island", hint: "a bigger island has more food and water, and more walking",
    choices: [{ v: 96, label: "small" }, { v: 128, label: "medium" }, { v: 192, label: "large" }],
    def: 128,
    set: (v) => applySize(v),
  },
  {
    id: "chat", label: "Chattiness", hint: "how often they talk, trade, give gifts and team up",
    choices: [
      { v: 0, label: "quiet", note: "canned lines, the model only decides" },
      { v: 1, label: "normal" },
      { v: 2, label: "chatty", note: "more talk, every line written by the model" },
    ],
    def: 1,
    set: (v) => {
      CONFIG.chatBias = [-0.6, 0, 0.7][v];
      CONFIG.speechModel = v > 0;
      CONFIG.speechAlways = v === 2;
    },
  },
  {
    id: "conflict", label: "Temper", hint: "how ready they are to lie, steal, raid and fight",
    choices: [{ v: 0, label: "peaceful" }, { v: 1, label: "normal" }, { v: 2, label: "cutthroat" }],
    def: 1,
    set: (v) => { CONFIG.conflictBias = [-2, 0, 0.8][v]; },
  },
  {
    id: "scarcity", label: "Food and water", hint: "how fast food grows back and needs rise",
    choices: [{ v: 0, label: "plenty" }, { v: 1, label: "scarce" }, { v: 2, label: "harsh" }],
    def: 1,
    set: (v) => {
      CONFIG.regenScale = [0.15, 0.09, 0.06][v];
      CONFIG.needScale = [0.8, 1, 1.2][v];
    },
  },
  {
    id: "wild", label: "Decisions", hint: "how freely the model samples its picks",
    choices: [{ v: 0, label: "steady" }, { v: 1, label: "normal" }, { v: 2, label: "wild" }],
    def: 1,
    set: (v) => { CONFIG.llmTemperature = [0.2, 0.4, 0.8][v]; },
  },
  {
    id: "wrecks", label: "Newcomers", hint: "a shipwreck brings 3 to 5 more castaways at dawn",
    choices: [{ v: 0, label: "never" }, { v: 2, label: "every 2 days" }, { v: 1, label: "every day" }],
    def: 0,
    set: (v) => { CONFIG.wreckEveryDays = v; },
  },
];

export function defaults() {
  return Object.fromEntries(SETTINGS.map((s) => [s.id, s.def]));
}

// Fills in anything missing or no longer offered with the default.
export function normalize(setup) {
  const out = defaults();
  for (const s of SETTINGS) {
    const v = setup && setup[s.id];
    if (s.choices.some((c) => c.v === v)) out[s.id] = v;
  }
  return out;
}

export function applySetup(setup) {
  const s = normalize(setup);
  for (const def of SETTINGS) def.set(s[def.id]);
  CONFIG.setup = s;
  return s;
}

export function lastSetup() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch { return defaults(); }
}
export function rememberSetup(setup) {
  try { localStorage.setItem(KEY, JSON.stringify(normalize(setup))); } catch { /* private mode */ }
}

// A short line for the inspector: what this island was set up with.
export function setupWords(setup) {
  const s = normalize(setup);
  return SETTINGS.map((d) => `${d.label.toLowerCase()} ${d.choices.find((c) => c.v === s[d.id]).label}`).join(" · ");
}
