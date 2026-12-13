---
title: "Island of Small Minds"
date: 2026-12-13
description: "A tiny island where every castaway is steered by a small LLM running in your browser. Watch them forage, ally, lie and fight, then ask them why."
tags: ["simulation", "llm", "agents", "wasm", "webgpu"]
popularity: 0
aspect: "16/10"
# Screenshot for thumb.png (npm run shot -- island): no-download stub mind, 60 s of play.
thumbQuery: "?model=stub&seed=reef-1234&sims=10"
thumbWait: 60
intro: |
  Every castaway on this island is steered by **Qwen3.5**, a small language model that runs **in your browser**.

  1. Pick a model (**2B** for fast machines, **0.8B** for slower ones) and wait for it to download once.
  2. Add castaways, then watch. Click a sim to see its decisions, memories and diary.
  3. Use **Ask** to question a sim, or **Whisper** to plant a thought in its head.
motivation: >
  Can a model under a gigabyte run a whole society? Every move a castaway makes, every
  step, trade, lie and punch, is picked by a small LLM in the browser. Nothing is scripted
  and nothing runs on a server.
---

Castaways wash up on a small island with scarce fresh water, food that grows back slowly
and very little flint. There isn't enough to go round, so castaways set up camps, claim the
land around them, and drive outsiders off. Bands build their camps up together (shelters,
a store, a garden, a palisade, a watchtower), make pacts with other bands, and raid the
ones they don't trust. Each sim has traits, needs and a life goal. At the start of every turn
it gets a budget of action points, and the model picks actions from a short menu, an
action and what to do right after it, until the budget runs out.

- **Scroll** to zoom, **drag** to pan, and click the minimap to jump.
- **Click a sim** to open the inspector:
  - **Decisions:** each menu the sim saw, with the model's probability for every option.
  - **Memory:** the raw day log next to what the sim kept after sleeping.
  - **Ask:** chat with the sim in character.
- The **Live** tab has a fixed card for each castaway: a running log of exactly what the
  model wrote for it (its picks, spoken lines and diary), with the line being written
  now streaming in at the bottom.
- The **Story** tab is the island's chronicle. At each dawn the model writes a short
  chapter about the day that just ended, from its events, what castaways did and said,
  and their diaries. Chapters are kept for good, and **download** saves the whole story
  as a Markdown file.
- **Whisper** plants a thought. The sim may believe it, doubt it or forget it overnight.
- **Add castaway** or **Shipwreck** brings new sims ashore.
- **Your island is saved in this browser.** Come back later and it carries on where you
  left it, castaways, memories and all.
- **New island** rolls a fresh seed and replaces the saved one. The seed is in the URL, so
  you can share an island: whoever opens it gets that island fresh.
