# Sunday Tokens

Leftover AI tokens from the week → one small JavaScript experiment, published every Sunday at
[sundaytokens.com](https://sundaytokens.com). Static site built with Hugo, deployed by GitHub Actions.

## Layout

```
experiments/<slug>/
  index.md     page: title, date, description, tags, popularity, aspect, motivation, intro;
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
```

## Weekly routine

```bash
npm install                                  # once
npm run new -- falling-sand "Falling Sand"   # dated next Sunday
# hack in experiments/falling-sand/dev/
npm run build -- falling-sand                # dev -> prod (minified)
npm run dev                                  # preview at localhost:1313, shows future-dated work
git add . && git commit -m "Falling Sand" && git push
```

Experiments dated in the future stay hidden. The workflow rebuilds every Sunday at 00:05 UTC,
so you can push on Wednesday and it appears on Sunday by itself.

**Home page:** the newest experiment plays at the top with the same tabs as its page, then the 3 before it, then the 3 with the
highest `popularity` in front matter (not counting the ones already shown).

**Custom build:** if `dev/` has its own `package.json` with a `build` script (Vite, etc.),
`npm run build` runs that instead; make it output to `../prod`.

## Hosting setup (once)

1. GitHub → this repo → **Settings → Pages → Source: GitHub Actions**.
2. Same page → **Custom domain:** `sundaytokens.com` → Save. After DNS works, tick **Enforce HTTPS**.
3. At your domain registrar, DNS records:

   | Type  | Host | Value |
   |-------|------|-------|
   | A     | @    | 185.199.108.153 |
   | A     | @    | 185.199.109.153 |
   | A     | @    | 185.199.110.153 |
   | A     | @    | 185.199.111.153 |
   | AAAA  | @    | 2606:50c0:8000::153 |
   | AAAA  | @    | 2606:50c0:8001::153 |
   | AAAA  | @    | 2606:50c0:8002::153 |
   | AAAA  | @    | 2606:50c0:8003::153 |
   | CNAME | www  | cstefanache.github.io |

4. Recommended: GitHub → your profile **Settings → Pages → Add a verified domain** to stop anyone
   else's repo from claiming `sundaytokens.com`.
