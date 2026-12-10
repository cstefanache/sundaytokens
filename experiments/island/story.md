## The design

This plan came out of a long back-and-forth before any code was written. Each section
below is one decision.

### The model

Everything runs through [wllama](https://github.com/ngxson/wllama) 4.0.0, which is
llama.cpp compiled to WebAssembly. It uses WebGPU when the browser has it and falls back
to the CPU otherwise. Models download once and are cached in browser storage (OPFS).

**Decisions come from a decision model.** [Liquid d1-2B](https://huggingface.co/LiquidAI/d1-2B-GGUF)
(Q4_K_M, 1.1 GB) is a "System One" model: it answers a typed question about a state in
one forward pass and never writes text. Each decision is one *choice* question:

- the **state** is the castaway's situation in words: who they are, their needs, an
  `Urgent:` line when a need is critical, what they carry, remember and see
- the **options** are the menu, keyed by short names like `drink`, `eat-berries` or
  `go-spring-north`
- the answer is a **probability for every option**, which the inspector shows. The pick is
  sampled from those probabilities, sharpened a little, so castaways don't all act alike

Labels say what an option is for: "walk to the stream to drink (quenches thirst)",
"eat berries at the berry thicket (fixes hunger)". That made the difference. On the same
menu, d1 chose `drink` 94% of the time for a castaway dying of thirst, and the berries 84%
of the time for a starving one. Without those hints, it mostly followed the castaway's life
goal and ignored hunger.

**Qwen3.5 0.8B does the talking** (spoken lines, the nightly diary, Ask). It has its own
queue, so talking never holds up a decision. The two models share the graphics chip, so a
long Ask answer can take a minute.

**At most two castaways decide at the same time.** Castaways queue for the decision model
in turn: the oldest request goes first, and a castaway that just got an answer goes to the
back of the line.

**Qwen3.5 alone** (0.8B, or 2B for fast machines) is the lighter choice, at 533 MB. It
decides by answering with an option name. A grammar listing only the menu's names makes
any other output impossible, and the probabilities of each token give every option a
probability. The first version answered with a letter (`A`–`L`). The 0.8B model then
picked "A" about half the time and barely reacted to thirst, so it answers with names.

Small models also bring word bias: Qwen likes the word "drink" whatever its thirst. So the
menu only offers drinking and eating when they could help, and seawater only to a very
thirsty sim. The options that make the menu are chosen by need and then shuffled, so their
order tells the model nothing.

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
| Food, plentiful | Berries | Regrow in about 40 ticks |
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
| Attack | 3 | Only with a grudge or a very short temper. Code decides it from strength, a spear, health, nearby band mates and dice. Witnesses remember it |

**Offers wait for an answer.** Trades and alliances go to the other sim as a small menu
of its own (*accept*, *refuse*, sometimes *attack*), answered by the model with the
other sim's own memories and feelings. The asker waits a few ticks for the reply.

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

It's capped at about 12 options. If more are possible, the ones tied to the most urgent
need stay, and anything cut is shown in the inspector.

### Watching and questioning

- **Canvas:**
  - pixel art from 1× to 8× zoom, with a minimap
  - name tags and speech bubbles from 3× up
  - a day/night tint
  - campfire glow
- **Follow mode** keeps the camera on one sim.
- **Event feed:** alliances, fights, deaths, castaways, discovered lies. Click an event to jump to it.
- **Inspector tabs:**
  - **Decisions:** every menu with its probabilities and any interrupt
  - **Memory:** raw log next to consolidated memory
  - **Ask:** an in-character chat that jumps the model queue
- **Whisper** plants "a voice told me…" in a sim's head. It shows up in their prompts
  until they sleep. That night it either sticks as a lesson or fades; trusting,
  dull-witted and well-rested minds keep it more often. Whispers are marked as yours in
  the inspector.

### Hosting note

GitHub Pages can't send the cross-origin isolation headers (COOP/COEP) that
multi-threaded WASM needs. A small service worker (`coi-serviceworker`) adds them, both
for the experiment and for the page that frames it. WebGPU doesn't need them; they only
matter for the CPU fallback.
