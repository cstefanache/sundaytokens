## The question

A neural network normally learns by gradient descent: a loss, a derivative for every weight,
thousands of tiny steps. Here there is none of that. The network is small enough to print on
one screen, and the only thing that ever changes its weights is a language model reading that
screen. It's closer to a person with a pencil than to training: look at the crash, look at the
numbers, guess which ones to change.

## The design

### The lander

Classic rules: gravity of 10 m/s², a main engine along the nose that gives up to 20 m/s²
(so half throttle hovers), turning at up to 2 rad/s, a tank of fuel, and 40 seconds before a
flight counts as hovering forever. A safe landing is on the pad, falling slower than 8 m/s,
sliding slower than 5 m/s and tilted less than 15°. Each course is seeded: terrain, pad and
start position. By default every round flies the same five courses, so the score of one set of
weights can be compared exactly with the next, and a new set comes once every flight of a round
lands; switched on, **New landing courses every round** makes the network learn landing itself
rather than a few known courses.

### The score

Up to 200 per flight. Up to 30 for time in the air, full marks at 40 s. Up to 40 for the
closest the feet ever came to the middle of the pad, falling to nothing at 200 m. If the ship
touches down, up to 40 for touching down slowly and up to 20 for being upright, and a real
landing on the pad adds 50 plus up to 20 for fuel left. The first version scored where the
flight ended, and gave almost nothing to a ship that hovered or flew off. Most flights from
random weights crash within seconds anyway, so there was little to tell a better network from
a worse one. Rewarding air time and the closest approach gives credit for staying up and for
heading the right way long before the first landing.

A total still hides what changed: an edit can bring the ship 100 m closer to the pad and make
it fall twice as fast, and score the same. So the earlier prompts gave the model a scorecard (now `{scorecard}`), one line per
dimension, each saying which way is better, the round's average, the points it earned, the
value in the round before its last edit with BETTER or WORSE, and the best round's value:

- time in the air, the closest approach to the pad, the distance from the pad at the end;
- the speed at the end, split into falling and sideways speed against the safe limits;
- the tilt at the end, fuel left, and the landing bonus.

It ends with a one-line summary ("better: tilt 119°→65°; worse: closest 188 m→194 m"), and the
same summary follows each of its earlier edits in the history, so it can see which change
moved which dimension. A table gives every flight's dimensions and points too. Small changes
(under 2 m, half a m/s, a degree) count as "the same", so noise doesn't read as progress.

### The network

Plain JavaScript, no framework: six inputs, tanh hidden layers (one layer of 4 by default, up
to three of 12), a sigmoid throttle and a tanh turn. Every input is divided by its largest
useful value and clamped to -1..1: distance to the pad by 350 m (the widest the course
allows), height by 300 m, speeds by 30 m/s, tilt by 180°; fuel is already 0..1. At first they
were only scaled to "about" -1..1, and a falling ship's vertical speed reached nearly 4 and a
spun-over ship's tilt 3.14, so those two inputs drowned out the rest whenever the ship was in
trouble. A network saved with the old scales is converted when it loads: its first-layer
weights are multiplied by the change in scale, so it flies the same way. The default
network has 38 weights. Every weight has a name that reads like what it is: `a3.vy` is the
weight from vertical speed into hidden neuron a3, `thrust.a3` from a3 into the throttle.

The strip under the flight draws it deciding. The first version was a small diagram in the
side panel that coloured each line by its weight, so it looked the same all flight long, and
an untrained network's small weights were almost invisible. Now each line shows the signal in
it, weight × input, the inputs are named in words ("falling fast" instead of `vy`), and a
reason stands next to the engine and the turn: the input that changes that output the most
when it is put at rest.

### The editor

After each round, **Qwen3.5** (2B, or 0.8B) runs in the browser through
[wllama](https://github.com/ngxson/wllama), llama.cpp compiled to WebAssembly, on WebGPU when
there is one. It shares the downloaded model with the other experiments on this site.

The instructions are short: the ship, the network and its weight names, and a list of
priorities to work through in order:

1. stay upright: turn against the tilt;
2. don't fall like a rock: thrust against the falling speed;
3. get over the pad: steer toward it so the ship comes down above it;
4. touch down slowly: more thrust as the ground gets close;
5. land clean: little sideways speed, upright, then save fuel.

The model works out from the flights which one it is on. A ship that tumbles or drops at
60 m/s can't steer to anything, so survival comes before the pad. The rest is left to it: the
measured moves are offered as hints, and it can write its own values instead. The round report
has:

- **its last edit and the reward it earned**;
- **a reward test**: before each prompt, the page re-flies the round's courses in the
  background with one weight moved on its own, up and down by five sizes (1.5, 1.0, 0.5, 0.2,
  0.05), for every weight. That is 38 weights × 10 moves × 5 flights (the default round), a fraction of a second, because
  the courses are seeded and the physics has no noise. The prompt lists the five best moves
  with how many flights each helps and hurts, as
  `M1  a6.vy = -1.50 (now +0.00): reward 104.0 (+11.0), landed 1/10, better on 6 flights, worse on 2`.
  Pairs are measured too: the 40 best moves of any size, every two on different weights flown
  together (about 780 more re-flights, a second or so). The pairs that raise the reward are
  ranked with the single moves, and a pair is one pick:
  `M1  a4.vy = 0.10 and a3.dx = 1.26 (now +0.20, +0.26): reward 149.0 (+11.6), landed 4/5`.
  That one is from a network Qwen 2B had been stuck on for 13 rounds, where the best single
  move was worth +0.0 and 34 pairs raised the reward. Earlier the page only paired the five
  best single moves, which near a local best is none at all;
- one line counting what stopped the landings, in the order of the priorities ("tilted over
  15° 10/10, falling faster than 8 m/s 9/10, off the pad 6/10");
- the full weight table.

The previous prompt was almost twice as long (9,400 characters against 5,500 with ten
flights): it told the model how to learn step by step (push a weight that paid off further,
combine only measured pairs, keep what helps) and added a weight ledger and a scorecard. The
short one leaves the how to the model and gives it a goal order instead. The ledger and the
scorecard are still there as `{ledger}` and `{scorecard}` for anyone's own prompt.

The reward test says on how many flights each move helps and hurts instead of listing every
flight's change, and one line counts what stopped the landings. The flights themselves stay in
full under ROUND FLIGHTS: outcome, where it ended against the pad, time, score, and the speeds
and tilt against the safe limits. A shorter `{scores}` (only each flight's score, on one line)
is there for anyone's own prompt.

By default it changes **at most 4 weights a round**. A weight it writes itself moves at most
1; a bigger request is cut to 1 and marked with `*`. A move it picks from the reward test is
applied exactly as measured, up to 1.5. **Keep the best weights** is on by default: a round that
scores below the best round is undone. Switched off, the model lives with its mistakes. On the
same courses every round, the best weights would fly exactly as before, so the model
reads the best round's flights again instead of spending a round re-flying them. The sampling temperature is 0.8; at 0.6 it kept retrying the same failed
change.

Two kinds of line are refused in code, not just discouraged in the prompt: one that writes a
weight's current value, and one that repeats a change that was followed by a lower reward
(with fixed courses it would score exactly the same again), unless the reward test has just
measured that same move as better from the current weights. If nothing usable is left, the
model is told which lines were refused and why, and asked again, up to three times. The Edits
list shows what was refused. With new courses every round only the first kind is refused: a
change that lowered the reward there may only have been unlucky on those courses, and refusing
it made the model write another answer.

On the same courses every round, a round is fully determined by the weights, so the page
doesn't have to fly an answer to know its reward. It flies it in the background first, all
lines together and each line left out in turn, which gives every line its own share of the
reward. If the answer wouldn't raise the reward, the model reads what it would score, per
flight and per line, and answers again; the prompt is the same up to that note, so a retry
only reads the note. A retry may write only one line, sampled at temperature 1.0 instead of
0.8: in a run with the short prompt, Qwen 2B answered a failed stack of four moves with the
same four moves, twice. If none of three answers would raise the reward, nothing is flown,
since on the same courses it would only cost a round that is then undone. Instead the next round
flies a new set of courses, with the same weights.

That used to be different. The model was asked again from the same flights, told what it tried,
and after two such held rounds the best answer tried was flown anyway as an experiment, and undone
the round after. Near a local best, where no single move raises the reward, that is nine asks a
round for nothing: in one run Qwen 2B reached 137 (three of five landed) by round 8 and then
spent 13 rounds and 115 asks without a better round. A script that replays the page's loop
offline, on 48 starts with 90 asks each, showed how much the dead end costs. Always taking the
best measured move, it landed all five courses on 7 starts with holds and experiments, on 21
when the experiment was kept instead of undone, and on 38 when it moved to new courses at once.
A noisier picker, closer to how the model answers, went from 11 to 20. A dead end on one set of
courses is rarely one on the next, and a network that then lands a fresh set has learned more
than one set of courses. The Edits list shows each line's share and the predicted average. With
new courses every round, answers are not tested: the next round's courses aren't
known yet.

Its THINK line may run to 400 characters. At 240 it was cut off mid-sentence in every answer of a
logged round, and then had four edit lines left to fill.

Both prompts are templates you can rewrite in the **Prompts** tab of Settings: the instructions and the
round report, with names like `{results}`, `{trace}` and `{weights}` filled in when they are
sent. The defaults are the ones described here.

It answers with a `THINK:` line and up to four lines, each either a move number from the reward
test (`M3`, applied exactly as tested) or a `name = value`. A grammar built from the network's
own weight names and the listed move numbers constrains the answer, so it can only name weights
and moves that exist and write numbers between -4 and 4. Everything else stays as it was.

When every flight of a round lands, the model isn't asked at all: there is nothing left to fix,
and on the same courses any edit could only lose a landing or some fuel. Instead the next round
flies a new set of courses, made from the old seed so a replay of the same seed switches the same
way. The best score starts over, since it was set on other courses, and so does the list of
changes that lowered the reward. With new courses every round it is asked again after the first
miss.

### Keeping the best, and playing it

**Keep the best weights** (on by default) rolls a worse round back to the best weights so far.
Off, the editor lives with its mistakes, which is the harder test.

The best network of every training run is saved in the browser as soon as it sets a best
round. **Play** flies one of them with nothing editing it, on a newly made level every flight,
so you see whether it learned to land or only learned three courses.

A run can be shared from the **Share** tab of Settings: a `.json` file or a link with its settings, its landing
courses (one seed), its best weights and the prompts if they were rewritten. The link holds the
same JSON, deflated and base64-encoded after `#share=`, so it never reaches a server; the
74 weights of a layer of 8 make a link of about half a kilobyte. Loading one starts a new run from those weights.

## First notes

- With a numeric example in the instructions (`a2.vy = -1.50`), the 0.8B model set six
  weights to -1.50 three rounds in a row. Without the example it has to pick values itself.
- The 2B model describes the crash correctly ("falling too fast", "turning left") much more
  often than it picks weights that fix it. The sensitivity table was added so it could see
  which way a change pushes the throttle, instead of guessing through the hidden layer.
- The 2B model sometimes copies a row of the weight table back as its edit, values and all,
  so nothing changes. The next prompt now tells it so, and the Edits list marks it.
- With the first prompt (six edits, any size, no undo, a sensitivity table of inputs), Qwen 2B
  rarely improved for long. After the reinforcement-learning prompt, small steps and keeping
  the best weights, a run went 31 → 36 → 40 → 42 in five rounds, then stalled: most later
  experiments scored lower and were undone. It still sometimes moved a thrust weight the
  wrong way right after writing that the ship needs more thrust.
- The model could tell how a weight moves thrust and turn (a "weight effects" table, written
  as "To RAISE thrust: raise thrust.a3…"), but not how that changes the score: getting from
  "more thrust" to "a higher reward" means simulating the whole flight in its head. In one
  31-round run, 20 rounds were undone, 6 changed nothing, and one failed change was tried four
  times, even though it was listed as "don't repeat".
- Measuring the reward of each single move, numbering the moves so the model can pick one by
  writing `M2`, and refusing no-op and repeated lines changed that. In the first run with them,
  Qwen 2B went 26 → 52 → 64 → 81 → 87 → 132 (2 landed) in ten rounds and landed all three
  courses (average 164) in round 13. About 40% of its edits were picked moves; the rest it
  wrote itself, and about half of all rounds still had a line refused.
- To check what the model adds beyond the table, I ran a script that always took M1, the best
  single measured move, on the same network and courses as that run. It went 26 → 72 → 77 →
  102 → 103 (1 landed) in five rounds and then no single move helped; Qwen 2B reached 166 with
  all three landed. On three other starts the script stopped at 119, 149 and 44. So the model's
  combinations, and the moves it writes itself, do more than read off the top line.
- Measured offline on 12 random starts with the script that always takes M1: when M1 raised
  the average, it lowered at least one flight's score 36% of the time, and 76% of pairs of the
  six best moves scored below the better of the two alone. The prompt had said two good moves
  "usually help"; it now says the opposite, lists the pairs that were measured to work, and
  shows on how many flights each move helps and hurts.
- Most of those scripted runs stalled with every flight falling at 50 to 80 m/s: the throttle
  was pinned low and no single move of 0.5 could free it. Adding moves of 1.0 and 1.5 to the
  reward test raised the script's average after stalling from 72 to 131, and 4 of 12 starts
  landed all three courses. That makes the script a stronger baseline for Qwen too.
- As a reference point, a plain hill climber (random nudges, keep only improvements) needed
  about 1,800 tries to land two of three fixed courses. A model gets a few hundred rounds in
  an evening, so each edit has to be a lot better than random to get there.
- Offline, the dead ends mattered more than the model. A script replaying the page's loop
  stalled at about the same score whether it always took M1, picked one of the five at random,
  or wrote its own values 60% of the time the way the model does. A stronger optimizer, an
  evolution strategy with thousands of tries, landed all five courses on only half the starts.
  More neurons, other input scales, bigger moves, a curriculum of 1 to 5 courses and moves of a
  whole neuron at once changed little. Two things did: new courses as soon as no answer helps,
  and measured pairs of moves as picks. Over 48 starts and 90 asks each, the noisy picker landed
  all five courses on 11 starts before, 20 with new courses, and 46 with pairs too; always
  taking M1 went from 7 to 38 to 48.
- With both, Qwen 2B on the same three starts as the version before them: seed 7 landed all
  five courses in round 11 after 12 asks (before: stuck at 137 after 121 asks), seed 11 after
  13 asks (before: 26), seed 23 after 11 asks (before: a best of 110 after 44 asks). About 70%
  of its edits were a picked pair. After its first full landing most new sets of courses
  landed on their first round too, so it had learned to land, not five courses.
