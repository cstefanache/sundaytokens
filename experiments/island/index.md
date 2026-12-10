---
title: "Island of Small Minds"
date: 2026-12-13
description: "A tiny island where every castaway is steered by a small LLM running in your browser. Watch them forage, ally, lie and fight, then ask them why."
tags: ["simulation", "llm", "agents", "wasm", "webgpu"]
popularity: 0
aspect: "16/10"
intro: |
  Every castaway on this island is steered by small models that run **in your browser**: **Liquid d1**, a decision model, picks every action, and **Qwen3.5** does the talking.

  1. Pick a mind (**d1 + Qwen3.5** for machines with WebGPU, **Qwen3.5 0.8B** alone for slower ones) and wait for it to download once.
  2. Add castaways, then watch. Click a sim to see its decisions, memories and diary.
  3. Use **Ask** to question a sim, or **Whisper** to plant a thought in its head.
motivation: >
  Can a model under a gigabyte run a whole society? Every move a castaway makes, every
  step, trade, lie and punch, is picked by a small LLM in the browser. Nothing is scripted
  and nothing runs on a server.
---

Castaways wash up on a small island with scarce fresh water, berries that grow back and
very little flint. Each sim has traits, needs and a life goal. At the start of every turn
it gets a budget of action points, and the model picks one action at a time from a short
menu until the budget runs out.

- **Scroll** to zoom, **drag** to pan, and click the minimap to jump.
- **Click a sim** to open the inspector:
  - **Decisions:** each menu the sim saw, with the model's probability for every option.
  - **Memory:** the raw day log next to what the sim kept after sleeping.
  - **Ask:** chat with the sim in character.
- **Whisper** plants a thought. The sim may believe it, doubt it or forget it overnight.
- **Add castaway** or **Shipwreck** brings new sims ashore.
- **New island** rolls a fresh seed. The seed is in the URL, so you can share an island.
