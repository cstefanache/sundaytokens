## The design

### The model

Decisions come from **Qwen3.5** (2B, or 0.8B for slower machines, Q4_K_M), run in the
browser through [wllama](https://github.com/ngxson/wllama) 4.0.0, which is llama.cpp
compiled to WebAssembly. It uses WebGPU when there is one and the CPU otherwise, and the
model is downloaded once and cached. At most two castaways think at once; the rest queue,
oldest first.

The model never writes JSON. It answers with the short name of one option (`quench-spring`,
`bond-mara`), under a grammar that allows only those names, and it writes only as many tokens
as it takes to tell them apart. The alternatives it weighed at each token give a probability
for every option, which the inspector shows. Answering with letters failed: the 0.8B
model picked "A" about half the time. Reading the prompt is the slow part (about 1.5 ms a
token on 0.8B), and Qwen3.5 can reuse a cached prompt only when it matches exactly, so
prompts are kept short.

Free text is used only for spoken lines, the nightly diary, the daily story and the Ask chat.

### The island

- **128×128 tiles, seeded.** Noise with an island falloff gives sea, beach, grass, forest and
  rocky hills, plus a swamp, and one spring feeding a stream. The seed is in the URL, and
  `?size=` changes the map size. The picture is painted at 4 pixels a tile.
- **Day, night and weather.** Rain fills puddles. Nights are cold and are when castaways
  sleep and sort their memories.
- **Resources come in patches** (a berry thicket, a flint outcrop): fresh water in 2–3
  places, seawater that hurts, a dozen kinds of food (fish need a spear or net, some
  mushrooms are poisonous), wood, stone, fibre, rare flint, herbs and flowers.
- **Scarcity.** Food regrows at 6.5% of its natural rate (`regenScale`), and a patch picked
  bare rests half a day. Materials regrow at 30%. At the natural rate there was nothing to
  fight over; at 6.5%, about 25 of 30 survive 10 days with the stub.
- **Crafting** (alone): spear, fishing net, basket, stone axe, stone knife, waterskin,
  club, campfire. **Building** (together, in a camp): shelter, store, drying rack, garden,
  palisade, watchtower, totem.
- **Movement** costs 1 point per 2 px, more in forest, rocks and swamp. A castaway sees about
  14 px around; the rest they know from memory or from what others tell them.

### The castaways

Each has seven traits (strength, agility, wits, temper, generosity, sociability, courage,
0–10), seven needs (hunger, thirst, energy, health, warmth, social, purpose, 0–100), one life
goal out of ten (builder, leader, fisher, explorer, protector…), a backstory, and per person
an affinity and a trust. In prompts numbers become words ("quick-tempered, very generous").
Someone who never drinks lasts about 2.5 days, never eats about 4.

**With each other** they talk (passing on places), lie, give, trade, ask, steal, help, drive
off, fight, form **bands**, and join bands in **pacts**. A **camp** makes the land around it
theirs, and grows with its buildings. Fights are settled by code from strength, weapons,
health, allies, a palisade and dice, and witnesses remember them. Most social acts come with
one short spoken line from the model. Death is permanent; newcomers wash ashore one at a
time, on a click, or 3–5 at once in a shipwreck.

### Turns

A turn gives a castaway a **budget** of action points (one point is one tick of walking or
work): 25, more when rested and agile, less when tired or hurt, so 12–35. The current intent
(below) turns the budget into steps, and the world plays them out tick by tick. After a turn
each castaway pauses 3–11 ticks, its own pace, so they don't all think at once. An attack, a
need turning urgent, or a target gone cuts a plan short. **The clock adapts**: if a castaway
waits too long for the model, the world slows down rather than leave it frozen.

### The mind: castaways choose intents

The first mind asked the model for every step, from a menu of up to 9 options. Hand-tuned
scores chose what made the menu, and the model broke ties close to random; memory was written
every night but never changed what a castaway did. It took 31–35 model calls per castaway a
day. It was replaced by this design, worked out in an interview and built in `intent.js`,
`facts.js` and the turn code in `engine.js`:

1. **The model chooses what a castaway wants; code works out how.** An intent kind
   (`quench`, `feed`, `sleep`, `rest`, `build`, `craft`, `gather`, `explore`, `settle`,
   `trade`, `stock`, `guard`, `bond`, `recruit`, `ask`, `help`, `repay`, `confront`, `avoid`)
   has a target, a "done when", and a small fixed plan that picks its next step from the
   actions possible right now (`buildMenu` in `actions.js`). Thirst or hunger on the way is
   fitted in without a change of mind.
2. **It commits until something changes.** A new choice comes only on a trigger: the intent
   is done or fails, an interrupt, something new (a stranger, a first water or flint), dawn,
   nightfall, or 4 turns. The current intent is always an option (`keep-…`). A failed intent
   isn't offered again for half a day, and "I know of no flint" becomes a belief.
3. **One option per drive**: body, life goal, social, unfinished business, safety. Code picks
   the best intent *within* a drive; the model picks *between* drives. An option is offered
   only if its plan can take a first step now. Past thirst or hunger 90 the body option is the
   only one, and with one option there is no model call.
4. **Memory has two layers.** Code writes *facts* as things happen (grudge, debt, promise,
   loss, bond, belief), each with a strength that fades at night; facts the day touched are
   kept. The model writes *text* at night (diary, lessons, opinions) and can mark one person
   `HOLD` or `FORGIVE`. Facts put options on the menu: a debt brings `repay-mara`, a grudge
   `have-it-out-with-tor`, or `fight-tor` for the hot-headed and fit, or `avoid` when hurt.
5. **Asking someone is their choice.** Requests and offers go to the one asked as a small menu
   (`give`, `promise`, `refuse`, `accept`, sometimes `attack`), each with a reason from their
   own debts, bonds, grudges and needs. Agreeing to help switches their intent to `help`.
6. **The prompt is short and made of reasons**, next to the option they support:

```text
I am Rory: quick-tempered, very generous. My life goal: build a home that lasts.
Now: day 3, 16:40 (day). I am thirsty, lonely.

What I could do next:
- keep-shelter: keep building the shelter (4/8 done). It's what I came here to do.
- quench-spring: walk to the spring and drink. I'm getting thirsty.
- bond-mara: find Mara and talk. She stood by me, and I'm lonely.
- have-it-out-with-tor: Tor took my spear. I'm sure of it.
```

**What building it taught.** Memory full of one long stream made castaways forget food;
places of a kind already remembered twice now count for less. When every grudge meant a
fight, 9 of 30 died of wounds; now only the hot-headed fight. "Go fishing" with full hands was
done before it started and came back over and over, hence the first-step check. And on 0.8B
an option's name moves the answer more than its reason, so a fight is named a fight.

### How well it works

Headless, with the stub decider (`node test/run-mind.mjs 10 10`: 3 islands × 10 castaways ×
10 days):

| Measure | Bar | Result |
|---|---|---|
| Survival | ≥ 23 of 30 | 28–30 of 30 (the step mind: 24–25) |
| Model calls per castaway-day | ≥ 5× fewer than 31–35 | about 4 |
| Intents ending done | ≥ 60% | 83–85% |
| Dropped within a turn | < 10% | 8% |
| Each drive's share of choices | ≥ 8% | body 41%, goal 39%, social 10%, memory 6%, safety 4% |

Variety fails: memory and safety only offer something when there is a strong fact or an
intruder. Fixed scenes (`island.scenes()` in the browser with a model loaded, or
`node test/scenes.mjs` with the stub) change one thing and compare the probability of the
option that should move. On Qwen3.5 0.8B:

| Scene | With | Without |
|---|---|---|
| Dying of thirst → drink | 88% | 0% |
| Lonely, a friend near → seek them | 74% | 0% |
| Tor gave me fish → repay Tor | 39% | 0% |
| Tor attacked me → face Tor | 7% (it chose to make a club) | 0% |
| Hot-headed vs calm → fight Tor | 14% | 0% |

Memory now changes what castaways do, because a fact puts an option on the menu. Given the
same options, though, the 0.8B model barely shifts with traits or the wording of reasons:
most of the character still comes from what code offers and how it is named.

### Watching and questioning

- **Canvas:** pixel art from 1× to 8× zoom with a minimap, name tags, speech bubbles and the
  model's pick over each castaway, and a follow mode. Buildings are drawn back to front: a
  thatched hut, a granary on stilts, a rack of hanging fish, a watchtower flying the band's
  colour, a carved totem, a tilled garden bed, and a palisade of stakes along the camp's
  edge, on land only.
- **Hover** anything for a card: a castaway's state and intent, a building and what it does
  or still needs, a store's contents, a fire, a grave, a patch and how much is left, and
  the ground and camp beneath.
- **Castaways tab:** needs, the current intent and why, and inspector tabs: **Decisions**
  (each choice with its trigger, options, drives, reasons, probabilities and prompt),
  **Memory** (facts, recent intents, diary, lessons, people, places, the raw log) and **Ask**
  (an in-character chat that jumps the queue).
- **Live tab:** what the model is writing for each castaway, streamed token by token.
- **Story tab:** at dawn the model writes a chapter about the day from its events, actions,
  spoken lines and diaries. **Download** gives the story as Markdown.
- **Events:** bands, pacts, camps, fights, deaths, lies found out. Click to jump.
- **Whisper** plants "a voice told me…" in a castaway's head until they sleep; that night it
  sticks as a lesson or fades.

### Saving

The island is saved to `localStorage` every 10 seconds and when the page is hidden; opening
it without a seed resumes it. Terrain comes back from the seed; the save holds what changed
and every castaway whole, but not plans in progress. History (decisions, logs, events, spoken
lines, Ask) covers two in-game days; memories and the story's chapters are kept. Prompts are
saved only on each castaway's latest three decisions. **New island** asks first, then
replaces the one save. `?nosave=1` opens an island that never writes the save.

### Hosting note

GitHub Pages can't send the COOP/COEP headers that multi-threaded WASM needs, so a small
service worker (`coi-serviceworker`) adds them. WebGPU doesn't need them; they only matter
for the CPU fallback.
