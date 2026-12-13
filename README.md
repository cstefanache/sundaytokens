# Sunday Tokens

Leftover AI tokens from the week → one small JavaScript experiment, published every Sunday at
[sundaytokens.com](https://sundaytokens.com). Static site built with Hugo, deployed by GitHub Actions.

## About me

I'm Cornel Stefanache, and I make these experiments. I love hearing from people who play
them: if you have an idea for a future Sunday, found a bug, or just want to say hi, write to me.

- Email: [cornel.stefanache@gmail.com](mailto:cornel.stefanache@gmail.com)
- GitHub: [cstefanache](https://github.com/cstefanache)

## Why

During the week I use AI for real work, and some of the tokens I pay for go unused. Sunday Tokens
spends them on something small and playful: one self-contained experiment a week (a simulation, a
game, a visual toy) that runs entirely in the browser. Each one is a quick test of an idea, made to
be finished in a weekend and played with in a few minutes, with the source and the story of how it
was made published next to it.

## Experiments

Newest first. Each entry is a short note of what came out that Sunday.

### 2026-12-13: Island of Small Minds ([play](https://sundaytokens.com/experiments/island/))

A small island with scarce water, slow-growing food and almost no flint, where every castaway is
steered by Qwen3.5 (2B or 0.8B) running in the browser through llama.cpp compiled to WebAssembly.
Castaways forage, set up camps, form bands and pacts, lie, steal and raid, write a diary each night,
and the model writes a chapter of the island's story at each dawn. You can inspect every decision
with the model's probability for each option, ask a castaway why it did something, or whisper a
thought into its head. The island is saved in your browser and the seed in the URL lets you share it.

### 2026-12-04: Sandie4K ([play](https://sundaytokens.com/experiments/sandie4k/))

My 2011 Java4K entry, ported to JavaScript. Guide falling sand from the blue spout into the red
goal using a limited number of lines and fans. There is no physics engine: each grain reads the
colours of the pixels around it, and anything that isn't white is a wall. Comes in two looks,
Classic and Remastered.
