---
title: "Neural Lander"
date: 2026-12-20
description: "A tiny neural net flies a lunar lander, and a small LLM in your browser rewrites its weights by hand after every round. Can it learn to land?"
tags: ["game", "neural-network", "llm", "wasm", "webgpu"]
popularity: 0
aspect: "16/10"
aspectPhone: "3/4"
# Screenshot for thumb.png (npm run shot -- neural-lander): the demo coach, no download.
thumbQuery: "?editor=demo&speed=3&fresh=1"
thumbWait: 25
intro: |
  A tiny neural network is learning to land on the moon. It starts out hopeless.

  Watch the strip under the flight: what it **senses**, the **signals** through its network, and
  what it **does**. After every five flights a coach changes a few of its connections.

  It starts with a simple demo coach. Then press **editor** to let a small **AI model** running
  in your browser try the same job, or **manual** to fly it yourself.
motivation: >
  Gradient descent is how every network learns. I wanted to know what happens without it:
  could a small language model look at a lander crashing, read the weight table, and decide
  by itself which numbers to change? Is it any better than changing them at random?
---

A lunar lander is flown by a plain feed-forward neural network: six inputs (distance to the
pad, height, sideways and vertical speed, tilt, fuel, each normalized to -1..1), one or more tanh hidden layers, and two
outputs, the main engine throttle and the turn. There is no training loop and no gradient.

The first visit starts with the **demo coach**, which needs no download. It is a script, not an
AI: after every round it tries about a thousand changes of one or two weights on the same
courses and keeps the one that scores best. Its first run always begins from the same untrained
network (seed 30, picked because it gets its first landing in round 2); **start over** gives you
a random one. Press **editor** to hand the job to a language model. It then starts from the
same untrained network as the demo, so you can compare the two.

Every round the network flies a few landings. Then the **editor** treats it as reinforcement
learning by hand: the round's average score is the reward. Before it answers, the page runs a
**reward test**: it re-flies the same courses in the background with each weight moved up or
down on its own, then flies pairs of the 40 best of those moves together, and lists the five
best moves of one weight or two as M1 to M5, with how many flights each helps and hurts. The model also reads how many flights each safe limit stopped (tilted, falling too
fast, off the pad, sliding), one line per flight with its outcome, distance from the pad, score,
speeds and tilt, its last edit and the reward that followed, and the full weight
table, and it has a list of priorities: stay upright, stop falling like a rock, get over the
pad, touch down slowly, land clean. The moves are hints: it can take them or write its own
values. It answers with one line of
reasoning and up to four lines, each a move number (`M2`) or a `name = value`. With the same
courses every round (New landing courses off), the page flies each answer in the background
before using it; if it wouldn't raise
the reward, the model sees what it would score, on how many flights it helps or hurts, and what each line adds, and tries again with a
single line. If none of its three answers would help, nothing is flown and the next round flies
a new set of courses with the same weights: a dead end on one set of courses is rarely one on
the next. Lines
that write a weight's current value, or (with the same courses every round) repeat a change that
lowered the reward before, are refused and it is asked again. When every flight of a round lands, the model isn't asked and
the weights stay as they are; with the same courses every round, the next round then flies a
new set of courses, so there is always something left to learn. The weights are kept from crash to crash, and in your browser
between visits.

- **The strip under the flight** shows the network deciding, live:
  - **What it senses**: its six inputs in plain words. Amber marks the main reason for what it
    is doing now.
  - **The network**: each moving line is a signal, the weight times what comes in. Green pushes
    the next neuron up, pink pushes it down, thicker is stronger. The thin lines behind are the
    weights themselves, amber where the last edit was. Hover a line or a neuron for its name
    and value.
  - **What it does**: the engine and the turn, and why. The reason is the sense that makes the
    most difference: the page asks what the network would do with that one sense at rest (a full
    tank, for fuel) and compares. Half throttle holds the ship up, so below that the strip says
    what is holding the engine back.
  - In **manual** it shows what the network would do in your place.
- **Score per flight**: a dot per landing (green landed, pink crashed, blue lost, grey timed out),
  the line is each round's average, the dashed line the best round so far. A score is up to
  200: up to 30 for time in the air, up to 40 for how close the ship ever came to the pad, up
  to 60 for touching down slowly and upright, and 50 plus up to 20 for fuel for a real landing.
  So a ship that stays up longer and gets nearer the pad scores more, even before it lands.
  The model doesn't only see the total: one line counts what stopped the landings (tilt,
  falling speed, missing the pad, sideways speed), in the order of its priorities, and one
  line per flight says what blocked its landing.
  A **scorecard** of every dimension against the last and best round, and a weight **ledger**,
  are there as `{scorecard}` and `{ledger}` for your own prompts.
- **Edits**: each round's reasoning, the weights it changed (old → new), whether the next
  round got better or worse overall and in each dimension (▲ closest 60→40 m, ▼ speed
  50→65 m/s…), and exactly what the model read and wrote.
- **Speed**: 1×, 3×, 10× or as fast as the browser can. **Space** pauses.
- **Settings** has four tabs. **Apply** keeps the changes on every tab, **cancel** drops
  them, and **start over** begins a fresh run from round 1 from the seed in Runtime (empty =
  a random one); past models stay saved.
  - **Neural Net**:
    - **Hidden layers**: `4` (default), or up to three layers like `10,6`. A new shape starts
      a new network.
    - **Edits per round**, at most (4 by default).
    - **Largest change per weight**: how far one edit may move a weight; bigger requests are
      cut to it (marked `*`). 1 by default; 0 means no limit.
    - **Keep the best weights** (on by default): a round that scores below the best round is
      undone, so a bad experiment costs one round. Off, the model lives with its mistakes.
  - **Runtime**:
    - **Seed**: the number that makes the starting weights and the landing courses (with new
      courses every round, the whole sequence of them). **Start over** with the same seed to
      try a prompt change from exactly the same start, or share the number so others can;
      **random** picks a new one. Changing it and pressing apply also starts over.
    - **New landing courses every round** (off by default): off, every round flies the same
      courses, so scores compare fairly and each answer is tested on them before it is flown;
      once every flight of a round lands, the next round flies a new set. On, the network has
      to learn to land rather than a few known courses.
    - **Flights per round** (5 by default, each on its own course).
  - **Prompts** (a `*` on Settings and on this tab means your own prompts are in use): the two prompts the model reads, the
    instructions (the same every round) and the round report (rebuilt every round). Rewrite
    them however you like; `{results}`, `{weights}` and the other names in braces are filled
    in when the prompt is sent, and a preview shows the result with your last round. The
    answer is still held to one `THINK:` line and a few edit lines. Your prompts are saved in
    this browser, and each edit made with them is marked *your prompt*. **Built-in prompts**
    puts the originals back.
  - **Share**: **download file** saves this run's settings, its landing courses and its best
    weights (and your prompts, if you rewrote them) as a `.json` file; **copy link** puts the
    same in a link. **load file…**, or opening a shared link, starts a new run from those
    weights on those courses, so you can watch them, keep training them with your own
    editor, or try to beat their score.
- **Play** lists past models: the best network of every training run, saved in this browser as
  soon as it sets a best round. Pick one to watch it fly a newly made level every flight, with
  nothing editing it, and a running count of landings. **Back to training** carries on where
  training stopped.
- **Manual** lets you fly it yourself, in real time on a new level every flight, with the
  same two controls as the network: <kbd>↑</kbd> or <kbd>W</kbd> fires the engine, <kbd>←</kbd>
  <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> turn. On a touch screen, hold the buttons under
  the bar. Press **manual** again or **back to training** to hand the ship back.
