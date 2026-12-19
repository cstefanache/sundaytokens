# Sunday Tokens

Hugo site with one small browser experiment published every Sunday. README.md is for readers
(about, why, experiments); the build notes live here.

## Layout

```
experiments/<slug>/
  index.md     page: title, date, description, tags, popularity, aspect, aspectPhone
               (optional, the shape on phones), motivation, intro;
               the body becomes the "How to play" tab, motivation goes on the Story tab,
               intro (optional) is shown over the game on the first visit
  thumb.png    thumbnail (png/jpg/webp/svg), optional
  story.md     optional, Story tab (background, history, what you learned), after the motivation
  source/      optional, adds a Source tab: code files are highlighted, *.md files are shown as text
  prompts.md   optional, adds a Prompts tab (the prompts used to build it)
  dev/         source, never published
  prod/        minified build, served at /experiments/<slug>/prod/ and shown in an iframe
content/       about page, archive intro
layouts/       templates (home, experiment page, archive with search)
assets/css/    the retro theme
shared/        code several experiments import (bundled into each prod/, not published alone)
```

## Weekly routine

```bash
npm install                                  # once
npm run new -- falling-sand "Falling Sand"   # dated next Sunday
# hack in experiments/falling-sand/dev/
npm run build -- falling-sand                # dev -> prod (minified)
npm run shot -- falling-sand                 # prod -> thumb.png (headless Chrome)
npm run dev                                  # preview at localhost:1313, shows future-dated work
git add . && git commit -m "Falling Sand" && git push
```

Experiments dated in the future stay hidden. The workflow rebuilds every Sunday at 00:05 UTC,
so you can push on Wednesday and it appears on Sunday by itself.

**Home page:** the newest experiment plays at the top with the same tabs as its page, then the 3 before it, then the 3 with the
highest `popularity` in front matter (not counting the ones already shown).

**Full screen:** the player's `[full screen]` never navigates to `prod/`. It grows the same
player window over the page (and asks the browser for full screen), keeps the site header on top
with a `[hide header]` toggle (remembered), and `[exit full screen]` / Esc puts it back. The
iframe is never moved, re-parented or given a new `src`, so the game keeps running across the
switch; keep it that way (moving an iframe in the DOM reloads it). Experiments must handle
`resize` of their own window. Without JS the link still opens `prod/` as a fallback.

**Custom build:** if `dev/` has its own `package.json` with a `build` script (Vite, etc.),
`npm run build` runs that instead; make it output to `../prod`.

## In-browser LLMs

Experiments that run a model in the browser get it from `shared/llm.js`, never by naming a
Hugging Face repo or file themselves. Browsers store a downloaded model per site, keyed by its
URL, so when every experiment asks for the same file through the same wllama version, a visitor
downloads each model once for the whole of sundaytokens.com.

- Import from `../../../shared/llm.js`: `MODELS` / `QWEN35_08B` / `QWEN35_2B`, `loadModel(model,
  params, onProgress)` (returns a loaded Wllama and asks the browser to keep the files),
  `cachedFiles()` and `isCached(model)` to show "downloaded" in a picker, `hasWebGPU()`.
- Need another model? Add an entry to `shared/llm.js`. Never change the repo or file of an
  existing entry: every visitor would download it again.
- wllama is pinned exactly in the root package.json. Upgrading it can change the cache, so
  upgrade it for all experiments at once, and update the CDN import maps in each
  `dev/index.html` to the same version.
- To run a dev/ page unbundled, serve the repo root (not the experiment folder) so the
  `../../../shared/` import resolves, e.g. http://localhost:5180/experiments/<slug>/dev/.

## Publishing a new experiment

Every time a new experiment is published, take a screenshot of it as its thumbnail:
run `npm run build -- <slug>`, then `npm run shot -- <slug>`, which writes
`experiments/<slug>/thumb.png` (1280x800, the 16:10 the cards use). If the experiment needs
URL options to show something worth seeing without user input (a stub model, a seed, more
sims), put them in its front matter as `thumbQuery` and `thumbWait` (seconds of play before
the shot). Look at the PNG before committing; if it shows a loading screen or an empty
canvas, raise `thumbWait` or change `thumbQuery`. If the experiment already has another
`thumb.*`, ask before replacing it.

Also update README.md (whenever a new experiment is published or merged into main to go live):
add an entry at the top of the **Experiments** section, newest first, in this form:

```
### YYYY-MM-DD: Title ([play](https://sundaytokens.com/experiments/<slug>/))

A short paragraph (3-5 sentences) like a release note: what it is, what you can do in it, and
the interesting idea or technique behind it. Take the facts from the experiment's index.md and
story.md; don't invent features.
```

The date is the experiment's `date` from its front matter.
