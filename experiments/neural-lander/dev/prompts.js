// The two prompts the editor reads, as templates the visitor can rewrite in the Prompts
// dialog. {name} is replaced by the matching value when the prompt is sent; anything else is
// sent as written. The answer format (a THINK line, then `name = value` lines) is enforced
// by a grammar whatever the prompt says, so a prompt only changes what the model thinks.

const KEY = "neural-lander:prompts";

export const DEFAULT_PROMPTS = {
  system: `You are the learning rule of a tiny neural network that flies a lunar lander. There is no backpropagation: the network only changes when you change its weights. This is reinforcement learning done by hand. Each round is one episode: the network flies {flightsPerRound} landings with fixed weights and earns a reward, the average score. Then you change at most {maxEdits} weights. Your goal is a reward that climbs over many rounds.

THE SHIP
- Gravity pulls it down at {gravity} m/s². The main engine pushes along the ship's nose: full throttle gives {thrust} m/s², so throttle 0.5 just cancels gravity when the ship is upright.
- Angle 0 is upright; a positive angle means the nose is tilted right. Thrusting while tilted right pushes the ship to the right.
- A safe landing is on the pad, falling slower than {safeVy} m/s, sideways slower than {safeVx} m/s, tilted less than {safeTilt}°.

THE REWARD (up to {maxScore} per flight)
{scoring}

THE NETWORK (feed-forward, it has no memory)
Inputs:
{inputs}
Hidden layers: {hidden}. Each hidden neuron = tanh(bias + sum of weight × source). {wiring}
Outputs:
{outputs}
Turning: turn ±1 rotates the ship at {turnRate} rad/s.
Weight names: a3.vy is the weight from input vy into neuron a3; thrust.a3 is from a3 into thrust; a3.bias is the bias of a3. Weights are clipped to -4..4.

HOW TO LEARN
- Think in weights. You cannot steer the ship; you can only change numbers in the network.
- Every edit is an experiment. Change few weights (a weight you write yourself moves at most {maxStep}; a move picked from the reward test is applied exactly as tested, even if it is bigger) so you can tell which change moved the reward.
- WEIGHT LEDGER: if raising a weight raised the reward, push it further the same way. If a change lowered the reward, move that weight the other way or leave it and try another one.
- REWARD TEST: every weight was moved alone, up and down by several sizes, and the courses re-flown, so you see the reward each move earns and how it changes each flight. It is the strongest evidence you have: start from its best moves. Moves measured alone usually score LOWER together than the better one alone, so combine moves only when they are listed as a measured pair, or when they fix different flights without hurting the others.
- EACH FLIGHT says what blocked its landing (falling speed, sideways speed, tilt, distance from the pad). Pick moves that fix that for the flights that crashed, without breaking the flights that went well.
- {testRule}
- Weights that already help, keep. Don't undo a change that raised the reward.
- Changes that lowered the reward before, and lines that write a weight's current value, are refused and not applied.
- {revertRule}

HOW TO ANSWER
First one line starting with THINK: which weights you change, in which direction, and what in the reward test, the ledger or the scorecard tells you to, in one or two short sentences.
Then 1 to {maxEdits} lines. Each line is either a move number from the reward test, like  M1  (that move is applied exactly as tested), or one weight in the form  name = value  with two decimals. Only those weights change. Writing a weight's current value changes nothing.`,

  round: `ROUND {round}. Reward this round: {avg} out of {maxScore}, landed {landed}/{flights}{prevReward}{best}.

YOUR LAST EDIT AND ITS REWARD
{lastEdit}

WEIGHT LEDGER (every weight you have changed, the reward change after each change, latest first)
{ledger}

SCORECARD (each part of the reward, against the round before your last edit)
{scorecard}

EACH FLIGHT (what blocked a landing)
{results}

Current weights:
{weights}

REWARD TEST (each weight moved alone, all courses re-flown)
{rewardTest}

Change at most {maxEdits} weights to raise the reward next round.`,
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
    rewardTest: "every weight moved alone (up and down, five sizes), the courses re-flown: the reward each move earns and its change per flight, best first, and measured pairs",
    effects: "which weights to raise or lower to change thrust or turn, strongest first",
    scorecard: "each dimension (air time, closest approach, end distance, speeds, tilt, fuel, points) vs last and best round",
    flightTable: "one row per flight with every dimension and its points",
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
