## The design

This plan came out of a long back-and-forth before any code was written. Each section
below is one decision.

### The model

Decisions come from **Qwen3.5** in Q4_K_M quantisation (Unsloth GGUF files), run through
[wllama](https://github.com/ngxson/wllama) 4.0.0, which is llama.cpp compiled to
WebAssembly:

- **2B** is the default, with **0.8B** for slower machines.
- It uses WebGPU when the browser has it and falls back to the CPU otherwise.
- Models download once and are cached in browser storage (OPFS).
- **At most two castaways think at the same time** (two `n_parallel` slots). Castaways
  queue for the model in turn: the oldest request goes first, and a castaway that just
  got an answer goes to the back of the line.

The model never writes JSON. It answers with the short name of one option, like `drink`,
`eat-berries` or `go-spring-north`:

- A grammar listing only the menu's names makes any other output impossible.
- **It only writes as much of the name as it takes to tell the options apart.** `drink` is
  one token. `go-roots-north` stops after `go-roots-n` when no other option starts that way.
  That cut answers from 4.3 tokens to 2.6 on average.
- The alternatives the model weighed at each token give the probability of every option,
  which the inspector shows.

Writing the answer was never the slow part, though. Reading the prompt is: about 1.5 ms
per token on the 0.8B model with WebGPU. And it can hardly be cached. Qwen3.5 is a hybrid
model, partly recurrent, so llama.cpp can only reuse a prompt that matches exactly. Change
the last line, or add one, and only the shared rules (186 tokens) are reused. Reordering the
prompt so the unchanging parts come first gains nothing.

So the prompt got shorter instead:

- Walking options no longer repeat distance, direction and amounts. The "I remember" list
  has those once, and the option name has the direction (`go-roots-north-east`).
- "This turn so far" lists the option names already picked, not their full labels.
- A menu holds at most 9 options (each costs about 20 tokens), and the prompt lists the 6
  nearest remembered places.

A castaway's part of the prompt now averages about 380 tokens (the earlier prompts I
measured ran 400 to 590), and a decision on the 0.8B model takes about 0.65 s. Two castaways thinking at once each take about twice
as long, because they share the graphics chip.

**One call picks two steps.** Each option on the menu lists the three best things to do
right after it, worked out from where the castaway would be and what it would carry:

```text
- go-pond-north: walk to the pond to drink (quenches thirst) (11 pts); then: drink, rest, gather-flowers
```

The model answers `go-pond-north then drink`, with probabilities for both halves. The first
name is written in full so the follow-up is chosen after a natural phrase. Only the
follow-up is cut short. Most pairs are what you'd expect: walk to the spring then drink,
walk over to Rory then talk. Ending the turn isn't offered as a follow-up. When it was,
the 0.8B model chose "then wait" for almost half of its answers.

On the same island, after warm-up, the clock ran at 1.12 ticks per second instead of 0.72:
0.63 model calls per second planned as many steps as 0.97 calls did before.

The first version answered with a single letter (`A`–`L`). Tested on the 0.8B model, that
failed: it picked "A" about half the time, even with the menu shuffled, and barely changed
its answer when the sim was dying of thirst. With action names it reads the options.

Labels also say what an option is for: "walk to the stream to drink (quenches thirst)",
"eat berries at the berry thicket (fixes hunger)", and a castaway in trouble gets an
`Urgent:` line. Small models bring word bias too: Qwen likes the word "drink" whatever its
thirst. So the menu only offers drinking and eating when they could help, and seawater
only to a very thirsty sim. The options that make the menu are chosen by need and then
shuffled, so their order tells the model nothing.

**A decision model was tried and set aside.** [Liquid d1-2B](https://huggingface.co/LiquidAI/d1-2B-GGUF)
is a "System One" model: it answers a choice question in one pass with a probability per
option and writes no text. It read needs well (94% `drink` for a castaway dying of thirst)
but added a 1.1 GB download, and with Qwen still needed for talking, the two shared the
graphics chip and decisions got slower, not faster. The code for it stays in `llm.js`.

Free text is only used for short spoken lines, the nightly diary, and answers in the Ask
chat.

### Time: turns, budgets and the adaptive clock

- **A turn is a plan of actions.** At the start of a turn a sim gets an action-point
  budget and spends it one LLM pick at a time until it picks *end turn* or runs out. The
  world then plays the plan out tick by tick.
- **The budget is the sim's free roaming time.** Base 25 points (one point is one tick
  of walking or work), then condition: energy −7…+5, injury −7, agility ±5. The range is
  about 12–35. Fit sims plan long chains, while hurt and tired ones live in short,
  anxious bursts.
- **Interrupts cut a plan short** and start a new turn with a fresh budget:
  - an attack, or catching a thief
  - the target resource is gone, or the person walked off
  - a need becomes critical
- **Every action is an LLM call.** There are no hard-coded reflexes. Instead, reflex rules
  live in the system prompt ("if thirst is critical and water is visible, drink first").
  Whether a small model follows them is part of the experiment.
- **The clock adapts.** Sim time runs at a target speed. If the decision queue backs up,
  ticks slow down so that no sim is frozen waiting for the model. More sims means a slower
  world, never a broken one. The HUD shows effective ticks/s and how many sims are
  thinking.

Turns are staggered across sims, and sims start acting on the first steps of a plan
while the rest is still being decided, so the model always has a steady queue.

### The island

- **128×128 pixels, one pixel per tile.** The size is one config value (`?size=` in the
  URL). Sight, walking cost and "nearby" distances follow it.
- **Seeded procedural:**
  - noise with an island-shaped falloff gives the terrain
  - height bands: sea → beach → grass → forest → rocky hill
  - a swamp in a low area
  - one spring feeding a stream to the sea
- The **seed is in the URL**, so a link reproduces the same island. *New island* rolls a
  new one.
- **Day and night, plus weather.** Rain fills puddles. Nights are cold and are when sims
  sleep and consolidate memory.

### Resources

Resources come in **patches** (a berry thicket, a flint outcrop), so menus can say "berry
thicket, 35 px north".

| Kind | Resource | Behaviour |
|---|---|---|
| Water | Spring, stream | Unlimited, but only in 2–3 places. Conflict hotspots |
| | Rain puddles | Temporary |
| | Seawater | Quenches thirst, hurts health. A trap for low wits |
| Food, plentiful | Berries | The most common food, and the first to be claimed |
| | Roots, grass seeds | Low nutrition |
| Food, slow | Coconuts | Beach only |
| | Shellfish | Low tide only |
| Food, scarce | Fish | Needs a spear |
| | Rabbits | Move around |
| | Bird eggs | Cliffs, with a fall risk |
| | Mushrooms | Some are poisonous; wits help |
| Materials | Wood | Trees regrow very slowly, so deforestation is possible |
| | Stone | Plenty |
| | Fibre/vines | Regrows |
| | Flint | Rare, 1–2 outcrops. A status resource |
| Special | Flowers, herbs | Heal. Flowers raise affinity when given as gifts |
| | Shipwreck crate | Washes up once with a knife |

**Scarcity.** Each patch regrows at 6.5% of its natural rate (`regenScale`), and a patch
picked bare rests half a day before it starts again (`fallowTicks`). Fresh water stays
unlimited. Headless runs with the need-based stub decider, 10 castaways and 10 days on
three islands:

| Regrowth | Survived 10 days | Starved | Fights | Food left |
|---|---|---|---|---|
| Old rate (×1) | all, over 4 days | 0 | 2 in 4 days | about 100% |
| ×0.035 | 13 of 30 | 14 | 21 | 23–53% |
| ×0.05 | 15 of 30 | 10, all loners | 41 | 47–57% |
| ×0.05, desperate loners | 17 of 30 | 5, all loners | 29 | 32–59% |
| **×0.065 (chosen)** | **25 of 30** | 1 | 13 | 52–63% |

At the old rate food never ran low and there was nothing to fight over. With slower
regrowth, starvation followed the claims: no band member starved, only loners kept off the
claimed patches. So starving castaways now stop caring whose food it is, and the more of the
island they find claimed, the harder they push to join a band (and bands to take them in).

**Crafting** has four recipes:
- spear = wood + flint (fishing, hunting, fighting)
- basket = fibre (doubles how much a sim can carry)
- fire = wood + flint (cooks food, gives warmth)
- shelter = wood + fibre, built at a place (better sleep, a home base, shareable with allies)

**Movement** costs 1 point per 3 px, times a terrain factor (sand and grass ×1,
forest ×1.5, rocks and swamp ×2). Crossing the island takes most of a budget. Sims see **20 px**
around themselves. Everything else they know from memory or from what other sims tell
them.

### The castaways

Sims are 4 px tall: 1 head, 2 body, 1 legs, each in its own colour.

- **Traits, fixed at 0–10:**
  - strength
  - agility
  - wits
  - temper
  - generosity
  - sociability
  - courage
- **Needs, live at 0–100:**
  - hunger
  - thirst
  - energy
  - health
  - warmth
  - social
  - **purpose**
- **Life goal:** one of about 10 (leader, builder, hoarder, explorer, protector …). Moving
  toward it fills purpose; idling drains it.
- **Relationships, per pair:** affinity −100…100, trust, and memorable events.
- **Identity:** a name, colours, and a one-line backstory.

In prompts, numbers become words ("quick-tempered, very generous"), because small models
follow descriptions better than scores.

### Interactions

Social actions appear on the menu when another castaway is within 4 px. Someone farther
away but in sight gets a *walk over to* option.

| Action | Cost | What happens |
|---|---|---|
| Talk | 1 | Raises affinity on both sides and passes on a place the listener doesn't know |
| Lie | 1 | Only toward people the sim doesn't like. Sends them to a place the liar knows is picked clean. Arriving there gives the lie away and costs a lot of trust |
| Give | 1 | Hands over one item. Flowers count most, food counts more to someone hungry |
| Trade | 1 | An offer of one item for another, proposed only when it's a clear gain |
| Alliance | 2 | An offer to form a band, or to join the asker's band. The member the others like most leads it |
| Help | 2 | Joins someone's gathering or building and speeds it up |
| Steal | 2 | Takes an item, best from a sleeper. Whether they notice depends on their wits |
| Claim, guard | 2, up to 6 | See *Claims* below |
| Drive off | 2 | Tells an outsider to leave a claimed patch; they back off or it's a fight |
| Attack | 3 | Only with a grudge or a very short temper. Code decides it from strength, a spear, health, nearby band mates and dice. Witnesses remember it |

**Offers wait for an answer.** Trades and alliances go to the other sim as a small menu
of its own (*accept*, *refuse*, sometimes *attack*), answered by the model with the
other sim's own memories and feelings. The asker waits a few ticks for the reply.

**Claims.** Standing at a food, wood, fibre or flint patch, a castaway can *claim* it, for
their band or for themselves (two claims each). The patch gets a small flag in the
claimant's colour, prompts and menus show whose it is ("the coconut palms (the Salt
Camp's)"), and a claim lapses when none of its owners comes back for two days. Owners get
two more options:

- **Guard** stays at the patch for a few points, and scores high when an outsider is close.
- **Drive off** an outsider standing on the patch. Code settles it: they back off (more
  likely if the owner is stronger, has band mates near or the outsider is timid), or
  they refuse and it's a fight, with a home-turf bonus for the owner. Someone driven off
  avoids that patch for half a day, unless they're starving.

Taking from someone else's claim works, but owners who see it lose trust in the taker
and drop what they were doing, and the event feed reports it. A loner's claims pass to
the band they join.

**Bands** share shelters, so a band mate's shelter counts as home. Members don't steal
from or attack each other, and a member who falls out with the leader walks away at
night.

**Spoken lines.** Talking, giving, trading, proposing, helping, attacking and answering
an offer come with one short line from the model, shown as a speech bubble and kept in
both sims' logs. When the model is busy, a stock line is used instead.

**Death is permanent.** The body stays as a marker, and nearby sims remember it. New sims
only arrive as **castaways**: one at a time on a timer, when you click, or 3–5 at once in
a *shipwreck*.

### Memory and sleep

- **During the day** each sim keeps a raw log of events, each scored for importance.
- **At night, when a sim falls asleep:**
  - **code** works out sleep quality from warmth, hunger, thirst, a shelter and a fire
  - **code** keeps the day's 3–8 most important events: better sleep keeps more
  - **code** may make a poorly rested, dull-witted sim forget a place
  - **the model** reads what was kept and writes plain lines: `DIARY:`, `LESSON:`,
    `OPINION <name>:`
- **Long-term memory has a fixed size:** 12 places, 5 opinions, 3 lessons and the last
  5 diary lines. Lessons, the latest diary line and opinions of whoever is nearby go into
  every decision prompt.

### The decision prompt

```
[shared rules + reflex guidance]          ← processed once, reused by every sim
[who I am: name, traits, purpose, backstory]
[now: needs in words, health, budget left 16/27, time of day]
[memory: places, opinions, lessons, last diary lines]
[nearby ≤20px: patches, sims (+affinity, what they carry), items]
[this turn so far: walked to stream → drank]
[menu]
- drink: drink from the stream (1 pts)
- gather-fibre: gather fibre at the reeds (+2) (2 pts)
- talk-mara: talk to Mara (1 pts)
- attack-tor: attack Tor (3 pts)
- go-berries-north-east: walk to the berry thicket, 18 px north-east (6 pts) …
- wait: end turn (wait and rest)
```

The menu is **flat**:
- every action possible on what's nearby
- moves to places the sim remembers
- *end turn*

It's capped at 9 options. If more are possible, the ones tied to the most urgent
need stay, and anything cut is shown in the inspector.

### Watching and questioning

- **Canvas:**
  - pixel art from 1× to 8× zoom, with a minimap
  - name tags and speech bubbles from 3× up
  - a day/night tint
  - campfire glow
- **Follow mode** keeps the camera on one sim.
- **Live tab:** a fixed-height card for each castaway, showing exactly what the model
  wrote for it: the last eight outputs (picks like `go-wood-east then gather`, spoken
  lines, diary entries), newest at the bottom. Answers are streamed, so the line being
  written appears token by token. When an answer was cut short, the card also shows what
  it stood for (`= go-wood-east then gather-wood`). Cards never change size, and only cards
  that changed are redrawn. Streaming costs nothing measurable: the chunks come from the
  same llama.cpp loop.
- **Story tab:** at each dawn the model writes a chapter about the day just ended
  (up to 240 tokens, about 10 s on 0.8B). Its notes are the day's events (the 30 most
  important when there are more), up to six things each castaway did from their day log,
  one spoken line each, and the diaries written that night. The rules tell it not to
  invent deaths, fights or finds, and to say "they" rather than guess a castaway's
  gender; the small model still slips on both now and then. A chapter that runs out of
  tokens ends at its last full sentence. Without a model, the chapter is the day's events
  strung together. Chapters are not cut by the two-day history: they are the one record
  of the whole island, saved with it, and rewritten if the page closed mid-chapter.
  **Download** gives the story as Markdown.
- **Event feed:** alliances, claims, fights, deaths, castaways, discovered lies. Click an event to jump to it.
- **Inspector tabs:**
  - **Decisions:** every menu with its probabilities and any interrupt
  - **Memory:** raw log next to consolidated memory
  - **Ask:** an in-character chat that jumps the model queue
- **Whisper** plants "a voice told me…" in a sim's head. It shows up in their prompts
  until they sleep. That night it either sticks as a lesson or fades; trusting,
  dull-witted and well-rested minds keep it more often. Whispers are marked as yours in
  the inspector.

### Saving the island

The island is saved in `localStorage` every 10 seconds and when the page is hidden or
closed. Opening the page again without a seed in the URL resumes it.

- The terrain and the resource layout come back from the seed. The save holds what changed:
  amounts left, fires, shelters, bodies and bands.
- Every castaway is saved whole: needs, inventory, remembered places, relationships, diary,
  lessons, opinions and logs. Only plans in progress are dropped, so each castaway starts a
  fresh turn.
- **History covers the last two in-game days** (the Story tab's chapters are the exception): decisions, day logs, events, spoken lines
  and the Ask chat. Anything older is dropped, in the running game and in the save. What a
  castaway kept after sleeping (diary, lessons, opinions, places) is memory, not history,
  and stays.
- Decisions are most of a save (each menu with its odds), so prompts are kept only on each
  castaway's latest three, and the options left off each menu aren't saved. Two days for 13
  castaways comes to about 1.2 MB. If the browser's storage is full, it saves fewer days of
  decisions.
- There is one save. **New island** asks first, then replaces it. A shared link with a
  different seed starts that island fresh, and it becomes the saved one.

### Hosting note

GitHub Pages can't send the cross-origin isolation headers (COOP/COEP) that
multi-threaded WASM needs. A small service worker (`coi-serviceworker`) adds them, both
for the experiment and for the page that frames it. WebGPU doesn't need them; they only
matter for the CPU fallback.
