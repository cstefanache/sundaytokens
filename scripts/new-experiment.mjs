// npm run new -- <slug> "Title of the experiment"
// Creates experiments/<slug>/ dated next Sunday, with a dev/ skeleton.

import fs from "node:fs";
import path from "node:path";

const [slug, ...titleParts] = process.argv.slice(2);
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('usage: npm run new -- <slug-with-dashes> "Title"');
  process.exit(1);
}
const title = titleParts.join(" ") || slug.replace(/-/g, " ");
const dir = path.resolve(import.meta.dirname, "..", "experiments", slug);
if (fs.existsSync(dir)) {
  console.error(`experiments/${slug} already exists`);
  process.exit(1);
}

const d = new Date();
d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7 || 7)); // next Sunday
const date = d.toISOString().slice(0, 10);

const files = {
  "index.md": `---
title: "${title}"
date: ${date}
description: "One line that makes people want to click."
tags: []
# Higher number = shows up in "most popular" on the home page.
popularity: 0
# Aspect ratio of the player window on the site.
aspect: "16/10"
# Optional: short instructions shown over the game on the first visit ([help] reopens them).
# intro: |
#   What to do, in two or three lines.
# Why this experiment? Shown at the top of the Story tab.
motivation: >
  What made you want to build this.
---

How to play: controls, goal, anything a first-time visitor needs.
`,
  "dev/index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <canvas id="c"></canvas>
  <script type="module" src="main.js"></script>
</body>
</html>
`,
  "dev/style.css": `html, body { margin: 0; height: 100%; background: #000; overflow: hidden; }
canvas { display: block; width: 100%; height: 100%; }
`,
  "dev/main.js": `const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}
addEventListener("resize", resize);
resize();

function frame(t) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffb000";
  ctx.font = \`\${32 * devicePixelRatio}px monospace\`;
  ctx.fillText("${title}", 40, canvas.height / 2 + Math.sin(t / 400) * 20);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
`,
};

for (const [rel, body] of Object.entries(files)) {
  const out = path.join(dir, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, body);
}
console.log(`created experiments/${slug} (date ${date})
optional tabs: add story.md, source/ or prompts.md next to index.md
next: edit dev/, run "npm run build -- ${slug}", drop a thumb.png in experiments/${slug}/`);
