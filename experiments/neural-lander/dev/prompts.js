// The two prompts the editor reads, as templates the visitor can rewrite in the Prompts
// dialog. {name} is replaced by the matching value when the prompt is sent; anything else is
// sent as written. The answer format (a THINK line, then `name = value` lines) is enforced
// by a grammar whatever the prompt says, so a prompt only changes what the model thinks.

const KEY = "neural-lander:prompts";

export const DEFAULT_PROMPTS = {
  system: `You tune the weights of a tiny neural network that flies a lunar lander. Nothing else trains it: after each round of {flightsPerRound} flights you change up to {maxEdits} weights, and the next round shows whether the reward (the average score, up to {maxScore}) went up.

THE SHIP
Gravity pulls it down at {gravity} m/s². Full throttle pushes {thrust} m/s² along the nose, so throttle 0.5 hovers when upright. Angle + means the nose is tilted right, and thrusting while tilted pushes the ship that way. Turn ±1 rotates it at {turnRate} rad/s. A safe landing is on the pad, falling slower than {safeVy} m/s, sideways slower than {safeVx} m/s, tilted less than {safeTilt}°.

THE NETWORK
Inputs:
{inputs}
Hidden: {hidden}, each tanh(bias + sum of weight × input). {wiring}
Outputs:
{outputs}
a3.vy is the weight from input vy into neuron a3, thrust.a3 from a3 into thrust, a3.bias the bias of a3. Weights stay within -4..4.

PRIORITIES (work on the first one that most flights still fail)
1. Stay upright: turn against the tilt.
2. Don't fall like a rock: thrust against the falling speed.
3. Get over the pad: steer toward dx so the ship comes down above the pad.
4. Touch down slowly: more thrust as alt gets small, falling slower than {safeVy} m/s.
5. Land clean: little sideways speed and upright at touchdown, then save fuel.

HOW TO WORK
Find what the network does wrong for that priority, and which weights carry the signal (for example ang → a hidden neuron → turn). The reward test lists moves that were measured to help, of one weight or two together: use them, or try your own idea. Moves that each help alone often hurt together; a move of two weights was flown with both. Bold changes are fine while the ship is far from landing; small ones when it is close.

ANSWER
THINK: the priority you work on, what is wrong, and what you change, in one or two sentences.
Then 1 to {maxEdits} lines, each a move from the reward test like  M2  or a weight like  name = value  with two decimals.`,

  round: `ROUND {round}: reward {avg} of {maxScore}, landed {landed}/{flights}{prevReward}{best}.
What stopped a landing: {blockers}.

LAST EDIT
{lastEdit}

ROUND FLIGHTS
{results}

WEIGHTS
{weights}

REWARD TEST
{rewardTest}`,
};

// What each placeholder holds, shown under the editors.
export const PLACEHOLDERS = {
  system: {
    flightsPerRound: "flights per round", maxEdits: "edits allowed", maxStep: "largest change per weight",
    revertRule: "whether worse rounds are undone for the model",
    testRule: "whether answers are tested on the same courses before they are flown",
    gravity: "gravity, m/s²", thrust: "full-throttle push, m/s²", turnRate: "rad/s at turn ±1",
    safeVy: "safe falling speed", safeVx: "safe sideways speed", safeTilt: "safe tilt, degrees",
    maxScore: "best possible score", scoring: "how the score is made, one line per part",
    inputs: "the inputs and what they mean", hidden: "hidden neuron names, e.g. a1..a8",
    wiring: "which layer reads which", outputs: "the outputs and what they do",
  },
  round: {
    round: "round number", flights: "flights in the round", avg: "average score (the reward)", maxScore: "best possible score",
    landed: "safe landings", prevReward: "last round's reward and the change (with a leading ;), or nothing",
    best: "best average so far (with a leading ;), or nothing",
    lastEdit: "the last edit, the reward before and after, and which parts moved",
    ledger: "every weight changed so far, the reward change after each change, and which direction paid off",
    rewardTest: "every weight moved alone (up and down, five sizes), the courses re-flown: the reward each move earns and on how many flights it is better or worse, best first, with the best pairs of moves flown together",
    effects: "which weights to raise or lower to change thrust or turn, strongest first",
    scorecard: "each dimension (air time, closest approach, end distance, speeds, tilt, fuel, points) vs last and best round",
    flightTable: "one row per flight with every dimension and its points",
    blockers: "how many flights each safe limit stopped (tilt, falling, pad, sideways), in priority order",
    scores: "each flight's score on one line: #1 31, #2 17, ...",
    results: "one line per flight: outcome, score, and what blocked a landing against the safe limits",
    worst: "number of the worst flight", trace: "the worst flight's inputs and outputs, once a second",
    sensitivity: "how each output moves when each input rises by 0.1", history: "your last six edits, the score after each and which dimensions got better or worse",
    weights: "the full weight table", maxEdits: "edits allowed", maxStep: "largest change per weight",
  },
};

export function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function loadPrompts() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY));
    if (p && typeof p.system === "string" && typeof p.round === "string") return p;
  } catch { /* none */ }
  return { ...DEFAULT_PROMPTS };
}

export function savePrompts(p) {
  try {
    if (p.system === DEFAULT_PROMPTS.system && p.round === DEFAULT_PROMPTS.round) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(p));
  } catch { /* private mode */ }
}

export const isDefault = (p) => p.system === DEFAULT_PROMPTS.system && p.round === DEFAULT_PROMPTS.round;
