// Every tunable number in one place. A few can be overridden from the URL
// (?size=256&sims=12&seed=reef-42), see main.js.

export const CONFIG = {
  size: 128,            // island map is size × size pixels, one pixel = one tile
  // Distances below are set from the size by applySize() at the bottom of this file.
  cell: 2,              // pathfinding grid cell, in pixels
  viewRadius: 14,       // how far a sim sees, in pixels
  pxPerPoint: 2,        // walking this many pixels on easy ground costs 1 action point
  exploreCell: 8,       // explored-area grid, in pixels
  dist: 0.35,           // scale for "nearby" distances tuned on a 512 map (fire warmth, home…)

  baseBudget: 25,       // action points (ticks of free roaming) per turn before condition modifiers
  minBudget: 12,
  maxBudget: 35,
  zoomSpeed: 0.3,       // wheel and pinch zoom, as a share of one zoom step (about x1.4) per mouse-wheel notch
  saveEveryMs: 10000,   // how often the island is saved to localStorage
  maxTripPoints: 60,    // how far (in points) a sim plans "head toward" trips to remembered places

  tickMs: 500,          // target time per tick at 1× speed
  dayTicks: 240,        // one in-game day; 06:00 is tick 0 of a day
  turnGap: 7,           // ticks a castaway pauses between turns, plus its own pace (3…11)…
  paceRange: 4,         // …a fixed −4…+4 per castaway, so they don't all think at once
  maxWaitTicks: 2,      // the clock stalls rather than let a sim wait longer than this for a decision

  startSims: 8,
  memoryPlaces: 12,     // places a sim can hold in memory
  historyDays: 2,       // decisions, day logs, events and spoken lines older than this are dropped
  historyCap: 3000,     // and no list grows past this many entries, whatever the days

  parallel: 2,          // castaways deciding at once (stub)
  stubLatencyMs: [40, 160],

  llmParallel: 2,       // wllama slots: at most this many castaways decide at the same time
  llmContext: 8192,     // KV cache shared by all slots (a decision prompt is ~600 tokens)
  llmTemperature: 0.4,  // sampling temperature for the action-name pick (0.8 made a 0.8B model near-random)

  // needs, per tick (240 a day): a castaway who never drinks lasts about 2.5 days, one who
  // never eats about 4. Faster than this and one bad morning of picks killed them on day 2.
  thirstRate: 0.22, thirstSleep: 0.1,   // about 50 a day awake, 10 a night asleep
  hungerRate: 0.16, hungerSleep: 0.07,
  thirstDamage: 0.4,    // health lost per tick at full thirst (about 225 ticks from healthy to dead)
  hungerDamage: 0.2,
  // Survival menu: past these, only options that deal with the need are offered (when there
  // are any), so a small model can't wander off to gather flowers while dying of thirst.
  urgentThirst: 65,
  urgentHunger: 75,

  // Set from the start screen (setup.js); these are the "normal" choices.
  needScale: 1,         // thirst and hunger rise this much faster ("food and water")
  chatBias: 0,          // added to the need score of talking, trading, gifts, alliances
  conflictBias: 0,      // added to lying, stealing, raiding and fighting
  speechModel: true,    // spoken lines written by the model (false: canned lines)
  speechAlways: false,  // write lines even when the model's queue is busy
  wreckEveryDays: 0,    // a shipwreck brings newcomers every this many dawns (0: never)

  // scarcity: food is meant to run short, so castaways compete for it
  regenScale: 0.09,     // food patches regrow at this share of their natural speed (RES regen)
  materialRegenScale: 0.3, // wood, vines, herbs and flowers regrow faster than food
  fallowTicks: 120,     // a patch picked bare rests this long before it starts to regrow


  // camps and buildings
  campsPerBand: 2,      // camps a band can hold (a loner holds one)
  campLapseDays: 3,     // a camp that none of its holders visits for this long is abandoned
  campBaseR: 18,        // a new camp's land: this radius, on the 512 map (scaled like other distances)
  campMaxR: 40,         // how far it can grow as buildings are finished
  gardenGrowth: 0.035,  // vegetables a finished garden grows per tick (about 8 a day)

  // social life
  social: true,         // offer social actions (talk, trade, ally, steal, attack…)
  talkRange: 4,         // px: close enough to talk, trade, steal or fight
  offerWaitTicks: 8,    // how long a sim waits for an answer to an offer
  speech: true,         // short spoken lines on social actions
  speechTokens: 28,
  captionModelMs: 7000, // how long the model's pick stays over a castaway's head (real time)
  captionMs: 2200,      // a floating label for any other action as it starts
  captionWidth: 120,    // caption text wraps at this many CSS pixels
  storyTokens: 240,     // one chapter of the island's story, written at each dawn
  notesTokens: 120,     // nightly diary, lesson and opinions
  askTokens: 110,
  diaryKept: 5,
  lessonsKept: 3,
  opinionsKept: 5,
};

// Pixel distances follow the map size. Sight and "nearby" shrink with the square root of
// the size (a 64 px island still needs room to see a neighbour), walking cost linearly.
export function applySize(N) {
  const s = N / 512;
  CONFIG.size = N;
  CONFIG.dist = Math.min(1, Math.max(0.35, Math.sqrt(s)));
  CONFIG.viewRadius = Math.round(40 * CONFIG.dist);
  CONFIG.talkRange = Math.max(4, Math.round(8 * CONFIG.dist));
  CONFIG.pxPerPoint = Math.max(2, Math.round(12 * s));
  CONFIG.cell = Math.max(2, Math.round(4 * s));
  CONFIG.exploreCell = Math.max(8, Math.round(16 * s));
}

// A "nearby" distance tuned on the 512 map, scaled to this one.
export const D = (px, min = 2) => Math.max(min, px * CONFIG.dist);

applySize(CONFIG.size);
